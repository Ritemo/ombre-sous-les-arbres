/* ---------- Moteur : règles du jeu, sans affichage (utilisé aussi par les tests dans Node) ---------- */
const CHAPITRES = __HISTOIRE__;
const DECORS = __DECORS__;          // décors disponibles (gravures du domaine public), sinon dessins SVG
const VERSION_SAUVEGARDE = 1;

const HEROS = {
  elfe:   { nom:"Elrevan", type:"Elfe de la Forêt Noire", vig:18, hab:8, esp:7, atout:"Voit dans le noir. Les elfes lui ouvrent leurs portes.", phrase:"Sentinelle du roi, envoyé à l'orée occidentale de la forêt." },
  nain:   { nom:"Thekk", type:"Nain d'Erebor, fils de Durlin", vig:22, hab:7, esp:8, atout:"Lit les runes et connaît la pierre. Résiste mieux à l'Ombre.", phrase:"Marchand d'outils en route vers le sud, qui n'aime pas les mains qui tremblent." },
  homme:  { nom:"Leofric", type:"Homme du Nord, de Bréholt", vig:20, hab:7, esp:9, atout:"Connu des villageois : les témoins lui parlent volontiers.", phrase:"Cousin de Berengar, dont la famille a disparu la nuit dernière." },
  rodeur: { nom:"Dagoril", type:"Rôdeur dúnadan", vig:20, hab:8, esp:8, atout:"Pistage. Athelas : soigne 6 Vigueur, une fois par chapitre.", phrase:"Venu de l'Ouest sur la trace de rumeurs que personne ne veut croire." }
};

// Objets et indices de tout le livre (chaque chapitre déclare les siens)
const ITEMS = Object.assign({}, ...Object.values(CHAPITRES).map(c=>c.items||{}));
const INDICES = Object.assign({}, ...Object.values(CHAPITRES).map(c=>c.indices||{}));
const ORDRE = Object.values(CHAPITRES).sort((a,b)=>a.numero-b.numero).map(c=>c.id);

let S = null;   // la partie en cours
const ch = () => CHAPITRES[S.chapitre];
const d6 = () => 1 + Math.floor(Math.random()*6);
const paliers = () => S.heros==='nain' ? [5,8,10] : [4,7,10];
function espMax(){ return HEROS[S.heros].esp - (S.ombre >= paliers()[1] ? 2 : 0); }

function partieNeuve(h){
  const H=HEROS[h];
  return { v:VERSION_SAUVEGARDE, heros:h, chapitre:'ch1', vig:H.vig, vigMax:H.vig, hab:H.hab, esp:H.esp, ombre:0, pieces:5, provisions:3,
    inventaire:[], indices:[], drapeaux:[], visites:[], carte:[], athelas:false, noeud:null, texte:[], puces:[], combat:null, test:null, mode:'lecture', instantane:null };
}

/* ---------- Conditions et effets ---------- */
function verif(c){
  if(!c) return true;
  if(c.heros && !c.heros.includes(S.heros)) return false;
  if(c.drapeau && !S.drapeaux.includes(c.drapeau)) return false;
  if(c.pasDrapeau && S.drapeaux.includes(c.pasDrapeau)) return false;
  if(c.objet && !S.inventaire.includes(c.objet)) return false;
  if(c.pasObjet && S.inventaire.includes(c.pasObjet)) return false;
  if(c.indice && !S.indices.includes(c.indice)) return false;
  if(c.pasIndice && S.indices.includes(c.pasIndice)) return false;
  if(c.visite && !S.visites.includes(c.visite)) return false;
  if(c.pasVisite && S.visites.includes(c.pasVisite)) return false;
  if(c.visitesMin && c.visitesMin.liste.filter(v=>S.visites.includes(v)).length < c.visitesMin.n) return false;
  if(c.carac){ for(const [k,v] of Object.entries(c.carac)) if(S[k.slice(0,3)] < v) return false; }
  if(c.coeurClair && S.ombre >= paliers()[0]) return false;
  if(c.ombreMax!=null && S.ombre > c.ombreMax) return false;
  if(c.ombreMin!=null && S.ombre < c.ombreMin) return false;
  if(c.indicesMin && c.indicesMin.liste.filter(v=>S.indices.includes(v)).length < c.indicesMin.n) return false;
  if(c.tous && !c.tous.every(verif)) return false;
  if(c.un && !c.un.some(verif)) return false;
  if(c.piecesMin!=null && S.pieces < c.piecesMin) return false;
  if(c.provisionsMin!=null && S.provisions < c.provisionsMin) return false;
  return true;
}
function appliquer(liste, puces){
  for(const e of liste||[]){
    if(e.si && !verif(e.si)) continue;
    if(e.vigueur){ const av=S.vig; S.vig=Math.max(0,Math.min(S.vigMax,S.vig+e.vigueur)); if(S.vig!==av) puces.push([ (S.vig>av?'+':'')+(S.vig-av)+' Vigueur', S.vig>av?'bien':'mal']); }
    if(e.espoir){ const av=S.esp; S.esp=Math.max(0,Math.min(espMax(),S.esp+e.espoir)); if(S.esp!==av) puces.push([(S.esp>av?'+':'')+(S.esp-av)+' Espoir', S.esp>av?'bien':'mal']); }
    if(e.habilete){ S.hab+=e.habilete; puces.push([(e.habilete>0?'+':'')+e.habilete+' Habileté', e.habilete>0?'bien':'mal']); }
    if(e.ombre){ const av=S.ombre; S.ombre=Math.max(0,Math.min(10,S.ombre+e.ombre)); if(S.ombre!==av){ puces.push([(S.ombre>av?"L'Ombre grandit":"L'Ombre recule")+' ('+S.ombre+'/10)','ombre']); S.esp=Math.min(S.esp,espMax()); } }
    if(e.toutesPieces && S.pieces){ puces.push(['-'+S.pieces+' pièces','']); S.pieces=0; }
    if(e.pieces){ S.pieces=Math.max(0,S.pieces+e.pieces); puces.push([(e.pieces>0?'+':'')+e.pieces+' pièces', '']); }
    if(e.provisions){ S.provisions+=e.provisions; puces.push(['+'+e.provisions+' provision','bien']); }
    if(e.objet && !S.inventaire.includes(e.objet)){
      if(S.inventaire.length>=8) puces.push(['Inventaire plein','mal']);
      else { S.inventaire.push(e.objet); puces.push(['Objet : '+ITEMS[e.objet].nom,'']); }
    }
    if(e.retirerObjet){ S.inventaire=S.inventaire.filter(o=>o!==e.retirerObjet); }
    if(e.indice && !S.indices.includes(e.indice)){ S.indices.push(e.indice); puces.push(['Indice noté : '+INDICES[e.indice].nom,'indice']); }
    if(e.drapeau && !S.drapeaux.includes(e.drapeau)) S.drapeaux.push(e.drapeau);
    if(e.retirerDrapeau) S.drapeaux=S.drapeaux.filter(d=>d!==e.retirerDrapeau);
    if(e.carte && !S.carte.includes(e.carte)){ S.carte.push(e.carte); puces.push(['Carte : nouveau lieu','']); }
    if(e.soinComplet && S.vig<S.vigMax){ const g=S.vigMax-S.vig; S.vig=S.vigMax; puces.push(['+'+g+' Vigueur','bien']); }
  }
}
function texteDe(n){
  return n.texte.filter(t=>typeof t==='string'||verif(t.si)).map(t=>typeof t==='string'?t:t.t).join('\n\n').split(/\n\n+/);
}
// Entrer dans un nœud : effets du choix, texte figé, effets du nœud. Renvoie l'état d'arrivée.
function entrer(id, effetsChoix, debutChapitre){
  const n=ch().noeuds[id], puces=[];
  appliquer(effetsChoix, puces);
  const texte=texteDe(n);
  appliquer(n.effets, puces);
  if(!S.visites.includes(id)) S.visites.push(id);
  S.noeud=id; S.texte=texte; S.puces=puces; S.test=null;
  if(debutChapitre){ S.instantane=null; S.instantane=JSON.parse(JSON.stringify(S)); if(!S.depart) S.depart=JSON.parse(JSON.stringify(S.instantane)); }
  if(S.ombre>=10){ S.mode='mort'; S.mort='ombre'; }
  else if(S.vig<=0){ S.mode='mort'; S.mort='vigueur'; }
  else S.mode='lecture';
  return puces;
}
// Hasard : un tirage pondéré parmi les issues possibles
function tirer(n, alea=Math.random){
  const l=n.hasard.filter(h=>verif(h.si)); const tot=l.reduce((a,h)=>a+(h.poids||1),0); let r=alea()*tot;
  for(const h of l){ if((r-=(h.poids||1))<0) return h.vers; } return l[l.length-1].vers;
}
// Aiguillage : la première issue dont la condition est remplie (pour les fins)
function aiguiller(n){ const h=n.aiguillage.find(a=>verif(a.si)); return h.vers; }
// Chapitre suivant : on garde la feuille d'aventure, l'athelas revient
function chapitreSuivant(){ const suiv=ch().suivant; S.chapitre=suiv; S.athelas=false; S.mode='lecture'; const repos=S.vigMax-S.vig; S.vig=S.vigMax; const p=entrer(ch().debut, [], true); if(repos>0) S.puces.unshift(['Repos : +'+repos+' Vigueur','bien']); return p; }
function choixVisibles(n){ return (n.choix||[]).filter(c=>verif(c.montrer)); }

/* ---------- Combat ---------- */
const BAT={attaque:'ruse', ruse:'defense', defense:'attaque'};          // A bat B
const CONTRE={ruse:'attaque', defense:'ruse', attaque:'defense'};       // posture qui bat celle-ci
const BASE={attaque:3, ruse:2, defense:1};
const BONUS_POSTURE=3, RIPOSTE=3, RIPOSTE_ENNEMI=2;
const NOMP={attaque:'Attaque', ruse:'Ruse', defense:'Défense'};
const TEMPE={
  agressif:{attaque:.6,ruse:.25,defense:.15,txt:'Agressif : il attaque souvent.'},
  ruse:{attaque:.25,ruse:.5,defense:.25,txt:'Rusé : il feinte souvent.'},
  prudent:{attaque:.3,ruse:.25,defense:.45,txt:'Prudent : il se défend souvent.'}
};
// L'ennemi suit son tempérament, mais lit le joueur qui répète deux fois le même geste
function choixEnnemi(E, hist, alea=Math.random){
  const lit = E.lit!=null ? E.lit : (E.bete ? .4 : .6);
  if(hist.length>=2 && hist[hist.length-1]===hist[hist.length-2] && alea()<lit) return CONTRE[hist[hist.length-1]];
  const w=TEMPE[E.temperament]; let r=alea();
  for(const p of ['attaque','ruse','defense']){ if((r-=w[p])<0) return p; }
  return 'defense';
}
// Un échange : postures p (héros) et q (ennemi), dés [h1,h2,e1,e2], modificateur de Force du héros
function resoudre(hab, ehab, p, q, des, mod){
  const fH=hab+des[0]+des[1]+(BAT[p]===q?BONUS_POSTURE:0)+mod;
  const fE=ehab+des[2]+des[3]+(BAT[q]===p?BONUS_POSTURE:0);
  const r={fH, fE, versEnnemi:0, versHeros:0, riposte:false, decisif:false};
  if(fH>fE){
    const rip = p==='defense' && q==='attaque';
    let d = rip ? RIPOSTE : BASE[p]; if(q==='defense' && p!=='defense') d=Math.max(1,d-1);
    Object.assign(r,{versEnnemi:d, riposte:rip, decisif:BAT[p]===q});
  } else if(fE>fH){
    const rip = q==='defense' && p==='attaque';
    let d = rip ? RIPOSTE_ENNEMI : BASE[q]; if(p==='defense' && q!=='defense') d=Math.max(1,d-1);
    Object.assign(r,{versHeros:d, riposte:rip});
  }
  return r;
}

/* ---------- Capacités des ennemis et objets de combat ---------- */
const CAPACITES={
  venin:   'Venimeuse : chacune de ses morsures coûte 1 Vigueur de plus.',
  spectre: "Spectre : l'acier le traverse mal, ton Attaque fait 1 dégât de moins. La Ruse le touche pleinement.",
  renforts:"Chef : à mi-vie, un de ses guerriers vient le soutenir.",
  mue:     'Changeant : à mi-vie, il change de garde et de tempérament.',
  charge:  'Charge : au premier échange, il frappe avec +2 de Force.',
  fuyard:  "Lâche : quand il est en mauvaise posture, il s'enfuit."
};
// Préparer un combat (état propre au combat, sauvegardé avec la partie)
function preparerCombat(c){
  const allies=(c.allies||[c.allie]).filter(a=>a && verif(a.si));
  const bonus=c.bonus && verif(c.bonus.si) ? c.bonus : null;
  const C={ def:c, ev:c.ennemi.vigueur, evMax:c.ennemi.vigueur, tour:0, hist:[], temper:c.ennemi.temperament,
    allies:allies.map(a=>a.silhouette||'hilde'), bonus:bonus?bonus.mod:0, bonusTxt:bonus?bonus.texte:'',
    torche: !!(c.ennemi.bete && S.inventaire.includes('torche') && !c.malus), objetUtilise:false, etourdi:false, etat:{}, journal:'Le combat commence.' };
  if(allies.length){ const d=allies.reduce((a,x)=>a+x.degats,0); C.ev=Math.max(1,C.ev-d); C.journal=allies.map(a=>a.texte).join(' ')+' (−'+d+')'; }
  return C;
}
// Un échange complet, capacités comprises. Renvoie ce qui s'est passé, pour l'affichage.
function echange(C, p, des, alea=Math.random){
  const E=C.def.ennemi, cap=E.capacite, notes=[];
  const Ecur=Object.assign({}, E, {temperament:C.temper});
  let q = C.etourdi ? null : choixEnnemi(Ecur, C.hist, alea);
  if(C.etourdi){ q=['attaque','ruse','defense'][Math.floor(alea()*3)]; }
  C.hist.push(p);
  let mod=(C.torche?1:0)-(C.def.malus||0)+(C.bonus||0);
  let ehab=E.habilete - (C.etourdi?2:0) + (cap==='charge' && C.tour===0 ? 2 : 0) + (C.etat.renfort?1:0);
  C.etourdi=false;
  const r=resoudre(S.hab, ehab, p, q, des, mod);
  if(r.versEnnemi && cap==='spectre' && p==='attaque'){ r.versEnnemi=Math.max(1,r.versEnnemi-1); notes.push("L'acier le traverse mal."); }
  if(r.versHeros && cap==='venin'){ r.versHeros+=1; notes.push('Le venin brûle (+1).'); }
  C.ev=Math.max(0,C.ev-r.versEnnemi); S.vig=Math.max(0,S.vig-r.versHeros);
  C.tour++;
  if(C.ev>0 && C.ev<=C.evMax/2){
    if(cap==='renforts' && !C.etat.renfort){ C.etat.renfort=true; C.ev+=3; C.evMax+=3; notes.push('Un guerrier vient le soutenir : +3 Vigueur, +1 de Force.'); }
    if(cap==='mue' && !C.etat.mue){ C.etat.mue=true; C.temper = C.temper==='agressif' ? 'ruse' : 'agressif'; notes.push('Il change de garde : le voilà '+(C.temper==='agressif'?'agressif':'rusé')+'.'); }
  }
  if(cap==='fuyard' && C.ev>0 && C.ev<=3){ C.ev=0; C.etat.fui=true; notes.push("Il jette son arme et s'enfuit."); }
  return { q, r, notes, cap };
}
// Objets utilisables en combat (un seul par combat)
function objetsCombat(C){
  const E=C.def.ennemi, l=[];
  if(C.objetUtilise) return l;
  if(S.provisions>0) l.push({id:'provision', nom:'Manger une provision', aide:'+3 Vigueur'});
  if(S.inventaire.includes('lembas')) l.push({id:'lembas', nom:'Pain des elfes', aide:'+5 Vigueur'});
  if(S.heros==='rodeur' && !S.athelas) l.push({id:'athelas', nom:'Athelas', aide:'+6 Vigueur'});
  if(S.inventaire.includes('sifflet_os') && E.bete) l.push({id:'sifflet', nom:"Sifflet d'os", aide:'étourdit la bête'});
  if(S.inventaire.includes('torche') && (E.bete || E.capacite==='mue' || E.capacite==='spectre')) l.push({id:'torche', nom:'Lancer la torche', aide:'3 dégâts, perdue'});
  return l;
}
function utiliserObjet(C, id){
  C.objetUtilise=true; let t='';
  if(id==='provision'){ S.provisions--; const g=Math.min(3,S.vigMax-S.vig); S.vig+=g; t=`Tu avales une galette : +${g} Vigueur.`; }
  if(id==='lembas'){ S.inventaire=S.inventaire.filter(o=>o!=='lembas'); const g=Math.min(5,S.vigMax-S.vig); S.vig+=g; t=`Le pain des elfes te rend des forces : +${g} Vigueur.`; }
  if(id==='athelas'){ S.athelas=true; const g=Math.min(6,S.vigMax-S.vig); S.vig+=g; t=`L'athelas embaume : +${g} Vigueur.`; }
  if(id==='sifflet'){ C.etourdi=true; t="Le cri du sifflet lui vrille les oreilles : la bête est étourdie pour le prochain échange."; }
  if(id==='torche'){ S.inventaire=S.inventaire.filter(o=>o!=='torche'); C.torche=false; C.ev=Math.max(0,C.ev-3); t='La torche le frappe en plein visage : −3.'; }
  C.journal=t; return t;
}

if(typeof module!=='undefined') module.exports={ CAPACITES, preparerCombat, echange, objetsCombat, utiliserObjet, HEROS, CHAPITRES, ITEMS, INDICES, ORDRE, tirer, aiguiller, chapitreSuivant, BAT, CONTRE, BASE, TEMPE, choixEnnemi, resoudre, partieNeuve, verif, appliquer, entrer, choixVisibles, texteDe,
  get S(){return S;}, set S(v){S=v;} };
