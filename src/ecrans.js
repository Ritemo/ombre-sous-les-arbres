/* ---------- Écrans : tout ce qui s'affiche ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduit = matchMedia('(prefers-reduced-motion: reduce)');
function haptique(ms){ if(reduit.matches) return; try{ navigator.vibrate && navigator.vibrate(Math.min(ms,20)); }catch(e){} }
function toast(t){ const el=$('toast'); el.textContent=t; el.classList.add('on'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove('on'),2200); }

/* ---------- Sauvegarde (sur le téléphone, plus un code de secours) ---------- */
const CLE='ombre-arbres-v1';
let profil={ fins:[], taille:18, tuto:{} };
let tiroirOnglet='feuille';
function lireStock(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }
function ecrireStock(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function sauver(){ if(S) ecrireStock(CLE, S); ecrireStock(CLE+'-profil', profil); }
profil=Object.assign(profil, lireStock(CLE+'-profil')||{}); profil.tuto=profil.tuto||{};
document.documentElement.style.setProperty('--fs', profil.taille+'px');
// Demande au téléphone de ne jamais effacer la sauvegarde pour faire de la place
function proteger(){ try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){} }
// Une sauvegarde d'une ancienne version de l'histoire : on la ramène au début de son chapitre si son paragraphe n'existe plus
function charger(){
  const x=lireStock(CLE); if(!x || !x.heros) return null;
  if(!CHAPITRES[x.chapitre]) return null;
  if(!CHAPITRES[x.chapitre].noeuds[x.noeud]){
    if(x.instantane && CHAPITRES[x.chapitre].noeuds[x.instantane.noeud]){ const i=x.instantane; i.instantane=JSON.parse(JSON.stringify(i)); i.mode='lecture'; return i; }
    return null;
  }
  return x;
}
const coder = o => 'OMB1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const decoder = t => { t=t.trim(); if(!t.startsWith('OMB1:')) throw 0; return JSON.parse(decodeURIComponent(escape(atob(t.slice(5))))); };

/* ---------- Navigation ---------- */
function nouvellePartie(h){ S=partieNeuve(h); proteger(); allerA(ch().debut, [], true); }
function allerA(id, effetsChoix, debutChapitre){
  const puces=entrer(id, effetsChoix, debutChapitre);
  sauver();
  if(S.mode==='mort') return afficher();
  transition(afficher);
  if(puces.some(p=>/Vigueur/.test(p[0]))) pulse('j-vig');
  if(puces.some(p=>/Espoir/.test(p[0]))) pulse('j-esp');
  if(puces.some(p=>p[1]==='ombre')) pulse('j-ombre');
}
function pulse(id){ setTimeout(()=>{ const el=$(id); if(!el) return; el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); },300); }
function transition(fn){
  const p=$('page');
  if(!$('v-lecture').classList.contains('on') || reduit.matches){ fn(); return; }
  p.classList.add('sort');
  setTimeout(()=>{ fn(); window.scrollTo({top:0}); requestAnimationFrame(()=>p.classList.remove('sort')); },200);
}
function vue(id){ document.querySelectorAll('.vue').forEach(v=>v.classList.toggle('on', v.id===id)); }

/* ---------- Bandeau ---------- */
function bandeau(cible){
  $(cible).innerHTML = `
    <span class="jauge vig" id="j-vig"><span class="k">Vig.</span><b>${S.vig}</b><span class="k">/${S.vigMax}</span></span>
    <span class="jauge esp" id="j-esp"><span class="k">Esp.</span><b>${S.esp}</b></span>
    <span class="jauge ombre" id="j-ombre"><span class="k">Ombre</span><b>${S.ombre}</b></span>
    <span class="esp-flex"></span>
    <button class="ico" data-t="carte" aria-label="Carte"><svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14"/></svg></button>
    <button class="ico" data-t="feuille" aria-label="Feuille d'aventure"><svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z M9 9h6 M9 13h6 M9 17h4"/></svg></button>`;
  $(cible).querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>ouvrirTiroir(b.dataset.t));
}

/* ---------- Affichage principal ---------- */
function afficher(){
  if(!S){ return accueil(); }
  if(S.mode==='mort') return ecranMort();
  if(S.mode==='combat') return afficherCombat();
  if(S.mode==='finChapitre') return ecranFinChapitre();
  if(S.mode==='finHistoire') return ecranFinHistoire();
  vue('v-lecture');
  const n=ch().noeuds[S.noeud];
  bandeau('bandeau');
  changerGravure($('grav'), n.scene);
  const puces=S.puces.map((p,i)=>`<span class="puce ${p[1]}" style="animation-delay:${200+i*50}ms">${esc(p[0])}</span>`).join('');
  $('page').innerHTML = (n.titre?`<p class="titre-noeud">${esc(n.titre)}</p>`:'') +
    `<div class="texte">${S.texte.map(p=>`<p>${esc(p)}</p>`).join('')}</div>` + (puces?`<div class="effets">${puces}</div>`:'');
  const zone=$('choix');
  if(n.test) return afficherTest(n, zone);
  if(n.hasard){ zone.innerHTML=`<button class="btn prim" id="go-h">Continuer</button>`; $('go-h').onclick=()=>allerA(tirer(n), []); return; }
  if(n.aiguillage){ zone.innerHTML=`<button class="btn prim" id="go-a">Continuer</button>`; $('go-a').onclick=()=>allerA(aiguiller(n), []); return; }
  if(n.fin==='histoire'){ zone.innerHTML=`<button class="btn prim" id="go-fh">Fin</button>`; $('go-fh').onclick=()=>{ S.mode='finHistoire'; S.finNom=n.finNom; enregistrerFin(n.finNom); sauver(); afficher(); }; return; }
  if(n.combat){ zone.innerHTML=`<button class="btn prim" id="go-c">Combattre</button>`; $('go-c').onclick=()=>commencerCombat(n.combat); return; }
  if(n.fin==='chapitre'){ zone.innerHTML=`<button class="btn prim" id="go-f">Fin du chapitre</button>`; $('go-f').onclick=()=>{ S.mode='finChapitre'; enregistrerFin('Chapitre '+ch().numero+' : '+ch().titre); sauver(); afficher(); }; return; }
  const visibles=choixVisibles(n);
  zone.innerHTML = visibles.map((c,i)=>{
    const ok=verif(c.condition);
    return `<button class="btn ${ok?'':'lock'}" data-i="${i}" style="animation-delay:${120+i*40}ms" ${ok?'':'aria-disabled="true"'}>
      <span>${esc(c.t)}${ok?'':`<span class="rai">${esc(c.raison||'Pas encore possible')}</span>`}</span>
      <span class="fl">${ok?'›':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</span></button>`;
  }).join('');
  zone.querySelectorAll('.btn').forEach(b=>{
    const c=visibles[+b.dataset.i];
    b.onclick=()=>{ if(!verif(c.condition)){ haptique(8); return; } allerA(c.vers, c.effets||[]); };
  });
}

/* ---------- Tests ---------- */
function deHTML(v){
  const pos={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]}[v];
  return Array.from({length:9},(_,i)=>`<i style="opacity:${pos.includes(i+1)?1:0}"></i>`).join('');
}
function afficherTest(n, zone){
  const t=n.test, nom={habilete:'Habileté',espoir:'Espoir'}[t.carac], val=S[t.carac.slice(0,3)]+(t.mod||0);
  if(S.test){ // test déjà lancé
    const r=S.test;
    zone.innerHTML=`<div class="des"><div class="de">${deHTML(r.a)}</div><div class="de">${deHTML(r.b)}</div></div>
      <p class="verdict ${r.ok?'ok':'ko'}">${r.ok?'Réussite':'Échec'}</p>
      <button class="btn prim" id="suite">Continuer</button>`;
    $('suite').onclick=()=>allerA(r.ok?t.reussite:t.echec, []);
    return;
  }
  aide('test', 'Les tests', 'Lance deux dés : si leur somme est inférieure ou égale à ta caractéristique, tu réussis. Avec 7, tu réussis un peu plus d\'une fois sur deux ; avec 9, plus de huit fois sur dix.');
  zone.innerHTML=`<p class="cible">Test d'${nom} : il faut ${val} ou moins avec deux dés.</p>
    <div class="des"><div class="de" id="dA">${deHTML(3)}</div><div class="de" id="dB">${deHTML(4)}</div></div>
    <button class="btn prim" id="lancer">Lancer les dés</button>`;
  $('lancer').onclick=()=>{
    $('lancer').disabled=true;
    const a=d6(), b=d6();
    roulerDes(['dA','dB'],[a,b],()=>{ S.test={a,b,ok:a+b<=val}; sauver(); afficherTest(n, zone); });
  };
}
function roulerDes(ids, vals, fin){
  let k=0; const it=setInterval(()=>{ ids.forEach(id=>{ const el=$(id); if(el) el.innerHTML=deHTML(d6()); }); if(++k>6){ clearInterval(it); ids.forEach((id,i)=>{ const el=$(id); if(el) el.innerHTML=deHTML(vals[i]); }); setTimeout(fin, 260); } }, 65);
  ids.forEach(id=>{ const el=$(id); if(el){ el.classList.remove('roule'); void el.offsetWidth; el.classList.add('roule'); } });
}

/* ---------- Combat ---------- */
function commencerCombat(c){ S.combat=preparerCombat(c); S.mode='combat'; sauver(); afficher(); }
function afficherCombat(){
  vue('v-combat');
  bandeau('bandeau-c');
  const C=S.combat, E=C.def.ennemi, n=ch().noeuds[S.noeud];
  $('arene').innerHTML = fond(n.scene, true) + (C.allies||[]).slice(0,1).map(a=>`<div class="comb a">${silhouette(a)}</div>`).join('') + `<div class="comb h" id="ch">${silhouette(S.heros)}</div><div class="comb e" id="ce">${silhouette(E.silhouette)}</div><div class="eclair" id="ecl"></div>`;
  aide('combat', 'Le combat', 'À chaque échange, choisis une posture. Attaque bat Ruse, Ruse bat Défense, Défense bat Attaque : la posture gagnante donne +3 de Force. Une Défense qui bloque une Attaque riposte.<br><br>Lis le tempérament de l\'ennemi pour deviner son geste, mais ne répète pas toujours le même : il finit par te lire.');
  majBarres();
  const mods=[]; if(C.bonusTxt) mods.push(C.bonusTxt); if(C.def.malus) mods.push(`${C.def.malusRaison} : −${C.def.malus} de Force`); if(C.torche) mods.push('Torche contre une bête : +1 de Force');
  $('tempe').textContent = TEMPE[C.temper||E.temperament].txt + (E.capacite?' '+CAPACITES[E.capacite]:'') + (mods.length?' '+mods.join('. ')+'.':'');
  $('duel').innerHTML=`<div class="cote"><div class="post" id="pH">${esc(HEROS[S.heros].nom)}</div><div class="des"><div class="de" id="h1">${deHTML(1)}</div><div class="de" id="h2">${deHTML(1)}</div></div><div class="force" id="fH">·</div></div>
    <div class="vs">contre</div>
    <div class="cote"><div class="post" id="pE">${esc(E.nom)}</div><div class="des"><div class="de" id="e1">${deHTML(1)}</div><div class="de" id="e2">${deHTML(1)}</div></div><div class="force" id="fE">·</div></div>`;
  $('journal').textContent=C.journal;
  const icones={attaque:'<path d="M5 19L19 5 M14 5h5v5 M5 15l4 4"/>', ruse:'<path d="M4 12c4-6 12-6 16 0-4 6-12 6-16 0z M12 10v4"/>', defense:'<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>'};
  const aideP={attaque:'3 dégâts', ruse:'2 dégâts', defense:'riposte 3 contre une attaque'};
  $('postures').innerHTML=['attaque','ruse','defense'].map(p=>`<button class="btn" data-p="${p}"><svg viewBox="0 0 24 24">${icones[p]}</svg><span>${NOMP[p]}</span><small>${aideP[p]}</small></button>`).join('');
  $('postures').querySelectorAll('.btn').forEach(b=>b.onclick=()=>tourCombat(b.dataset.p));
  const objs=objetsCombat(C);
  $('combat-extra').innerHTML = (objs.length?`<div class="objets">${objs.map(o=>`<button class="btn obj-c" data-o="${o.id}"><span>${esc(o.nom)}</span><small>${esc(o.aide)}</small></button>`).join('')}</div>`:'') + (C.def.fuite ? `<button class="btn sec" id="fuir">Fuir (test d'Habileté, 2 dégâts si échec)</button>` : '');
  $('combat-extra').querySelectorAll('.obj-c').forEach(b=>b.onclick=()=>{ if(combatOccupe) return; const t=utiliserObjet(C,b.dataset.o); haptique(8); sauver();
    if(C.ev<=0){ const v=C.def.victoire; S.combat=null; S.mode='lecture'; vue('v-lecture'); return allerA(v, []); }
    afficherCombat(); $('journal').textContent=t; });
  if(C.def.fuite) $('fuir').onclick=fuir;
}
function majBarres(){
  const C=S.combat, E=C.def.ennemi;
  $('barres').innerHTML=`<div class="barre"><div class="nm"><span>${esc(HEROS[S.heros].nom)}</span><span>${S.vig}/${S.vigMax}</span></div><div class="fond"><div class="val" style="transform:scaleX(${S.vig/S.vigMax})"></div></div></div>
    <div class="barre e"><div class="nm"><span class="nm-e">${esc(E.nom)}</span><span>${C.ev}/${C.evMax}</span></div><div class="fond"><div class="val" style="transform:scaleX(${C.ev/C.evMax})"></div></div></div>`;
}
let combatOccupe=false;
function tourCombat(p){
  if(combatOccupe) return; combatOccupe=true;
  document.querySelectorAll('#postures .btn').forEach(b=>b.classList.toggle('lock', b.dataset.p!==p));
  const C=S.combat, E=C.def.ennemi; C.hist=C.hist||[]; C.etat=C.etat||{}; C.temper=C.temper||E.temperament;
  const des=[d6(),d6(),d6(),d6()];
  const evAv=C.ev, vigAv=S.vig;
  const {q, r, notes}=echange(C, p, des);
  C.ev=evAv; S.vig=vigAv;   // on rejoue les pertes à l'écran au bon moment
  const evApres=evAv-r.versEnnemi, renfort=notes.some(n=>/soutenir/.test(n));
  $('pH').textContent=NOMP[p]; $('pE').textContent='…';
  roulerDes(['h1','h2','e1','e2'],des,()=>{
    $('pE').textContent=NOMP[q]+(BAT[q]===p?' (+3)':'');
    if(BAT[p]===q) $('pH').textContent=NOMP[p]+' (+3)';
    $('fH').textContent=r.fH; $('fE').textContent=r.fE;
    let txt, final=false;
    if(r.versEnnemi){
      C.ev=Math.max(0,C.ev-r.versEnnemi); if(renfort) C.ev+=3; if(C.etat.fui) C.ev=0; final=C.ev<=0;
      txt=(r.riposte?'Tu pares et ripostes : ':r.decisif?'Coup décisif : ':'Tu touches : ')+`−${r.versEnnemi} pour ${E.nom.toLowerCase()}.`;
      coup('ch','ce','frappe-h',r.versEnnemi,{decisif:r.decisif||r.riposte, final});
    } else if(r.versHeros){
      S.vig=Math.max(0,S.vig-r.versHeros); final=S.vig<=0;
      txt=(r.riposte?'Il pare et riposte : ':'Tu es touché : ')+`−${r.versHeros} Vigueur.`;
      coup('ce','ch','frappe-e',r.versHeros,{final}); haptique(12);
    } else txt='Vos coups se croisent sans effet.';
    if(notes.length) txt+=' '+notes.join(' ');
    C.journal=txt;
    const pause = final && !reduit.matches ? 1500 : 600;
    setTimeout(()=>{
      $('journal').textContent=txt; majBarres(); bandeau('bandeau-c'); sauver();
      setTimeout(()=>{
        combatOccupe=false;
        if(S.vig<=0){ S.mode='mort'; S.mort='vigueur'; S.combat=null; sauver(); return afficher(); }
        if(C.ev<=0){ const v=C.def.victoire; S.combat=null; S.mode='lecture'; vue('v-lecture'); return allerA(v, []); }
        document.querySelectorAll('#postures .btn').forEach(b=>b.classList.remove('lock'));
      }, pause);
    }, 380);
  });
}
// L'attaquant s'élance, la cible encaisse : entaille, éclair, chiffre ; « Coup décisif » quand la posture l'emporte ; ralenti sur le coup final
function coup(att, cib, cls, d, o={}){
  const A=$(att), B=$(cib), ar=$('arene');
  if(o.final && !reduit.matches) ar.classList.add('ralenti');
  A.classList.add(cls);
  setTimeout(()=>{
    A.classList.remove(cls);
    B.classList.remove('touche'); void B.offsetWidth; B.classList.add('touche');
    const ecl=$('ecl'); ecl.classList.remove('on'); void ecl.offsetWidth; ecl.classList.add('on');
    const rb=B.getBoundingClientRect(), ra=ar.getBoundingClientRect();
    const ent=document.createElementNS('http://www.w3.org/2000/svg','svg');
    ent.setAttribute('class','entaille'); ent.setAttribute('viewBox','0 0 100 100');
    ent.style.left=(rb.left-ra.left+rb.width*.1)+'px'; ent.style.top=(rb.top-ra.top+rb.height*.15)+'px'; ent.style.width=rb.width*.8+'px'; ent.style.height=rb.width*.8+'px';
    ent.innerHTML='<path d="M12 18 Q50 46 88 82" /><path d="M20 12 Q56 44 92 70" class="b"/>';
    ar.appendChild(ent); setTimeout(()=>ent.remove(),700);
    const n=document.createElement('div'); n.className='degat'; n.textContent='−'+d;
    n.style.left=(rb.left-ra.left+rb.width*.4)+'px'; n.style.top=(rb.top-ra.top+rb.height*.12)+'px';
    ar.appendChild(n); setTimeout(()=>n.remove(),950);
    if(o.decisif){ const t=document.createElement('div'); t.className='tampon'; t.textContent='Coup décisif'; ar.appendChild(t); setTimeout(()=>t.remove(),1100); }
    if(o.final){ B.classList.add('tombe'); setTimeout(()=>ar.classList.remove('ralenti'),1400); }
  }, o.final && !reduit.matches ? 380 : 200);
}
function fuir(){
  if(combatOccupe) return; combatOccupe=true;
  const a=d6(), b=d6(), ok=a+b<=S.hab;
  $('pH').textContent='Fuite';
  roulerDes(['h1','h2'],[a,b],()=>{
    $('fH').textContent=a+b;
    if(ok){ const f=S.combat.def.fuite; S.combat=null; combatOccupe=false; vue('v-lecture'); return allerA(f, []); }
    S.vig=Math.max(0,S.vig-2); S.combat.journal='Tu trébuches en reculant : −2 Vigueur.';
    coup('ce','ch','frappe-e',2); haptique(12);
    setTimeout(()=>{ combatOccupe=false; $('journal').textContent=S.combat.journal; majBarres(); bandeau('bandeau-c'); sauver();
      if(S.vig<=0){ S.mode='mort'; S.mort='vigueur'; S.combat=null; sauver(); afficher(); } },500);
  });
}

/* ---------- Écrans de fin ---------- */
function enregistrerFin(k){ if(k && !profil.fins.includes(k)) profil.fins.push(k); }
function ecranFinChapitre(){
  vue('v-fin');
  const c=ch(), nb=S.indices.filter(i=>c.indices && c.indices[i]).length, tot=Object.keys(c.indices||{}).length;
  const suiv=c.suivant && CHAPITRES[c.suivant];
  const comp=[S.drapeaux.includes('compagnon_hilde')?'Hilde':null, S.drapeaux.includes('compagnon_faelon')?'Faelon':null].filter(Boolean);
  $('v-fin').innerHTML=`<div class="gravure">${fond('aube')}</div>
    <div class="entete"><p class="coll fell">Fin du chapitre ${c.numero}</p><h2>${esc(c.titre)}</h2></div>
    <div class="bilan">
      ${tot?`<div class="lig"><span>Indices de ce chapitre</span><b>${nb} sur ${tot}</b></div>`:''}
      <div class="lig"><span>Compagnons</span><span>${comp.length?esc(comp.join(' et ')):'Tu vas seul'}</span></div>
      <div class="lig"><span>Ombre</span><span>${S.ombre} sur 10</span></div>
      <div class="lig"><span>Vigueur</span><span>${S.vig} sur ${S.vigMax}</span></div>
    </div>
    ${suiv?'':'<p class="fins-liste">La suite n\'est pas encore écrite. Ta partie est gardée.</p>'}
    <div class="choix">${suiv?`<button class="btn prim" id="suiv">Chapitre ${suiv.numero} : ${esc(suiv.titre)}</button>`:''}<button class="btn sec" id="acc">Retour à l'accueil</button></div>`;
  if(suiv) $('suiv').onclick=()=>{ chapitreSuivant(); sauver(); vue('v-lecture'); afficher(); window.scrollTo({top:0}); };
  $('acc').onclick=accueil;
}
function ecranFinHistoire(){
  vue('v-fin');
  const nbFins=['Vraie fin','Fin glorieuse','Fin amère','Fin sombre'].filter(f=>profil.fins.includes(f)).length;
  $('v-fin').innerHTML=`<div class="gravure">${fond(S.finNom==='Fin sombre'?'lisiere':'aube_fin')}</div>
    <div class="entete"><p class="coll fell">L'Ombre sous les Arbres</p><h2>${esc(S.finNom)}</h2></div>
    <div class="bilan">
      <div class="lig"><span>Héros</span><span>${esc(HEROS[S.heros].nom)}</span></div>
      <div class="lig"><span>Indices trouvés</span><b>${S.indices.length} sur ${Object.keys(INDICES).length}</b></div>
      <div class="lig"><span>Ombre</span><span>${S.ombre} sur 10</span></div>
      <div class="lig"><span>Fins découvertes</span><b>${nbFins} sur 4</b></div>
    </div>
    <div class="choix"><button class="btn prim" id="rej">Recommencer avec un autre héros</button><button class="btn sec" id="acc">Retour à l'accueil</button></div>`;
  $('rej').onclick=()=>{ S=null; try{localStorage.removeItem(CLE);}catch(e){} choixHeros(); };
  $('acc').onclick=accueil;
}
function ecranMort(){
  vue('v-fin');
  const parOmbre=S.mort==='ombre';
  $('v-fin').innerHTML=`<div class="gravure">${fond('lisiere')}</div>
    <div class="entete"><p class="coll fell">${parOmbre?"L'Ombre t'a pris":'Ta Vigueur tombe à zéro'}</p>
    <h2>${parOmbre?'Tu marches vers la forêt, et tu ne reviens pas.':'Ton aventure s\'arrête ici.'}</h2>
    <p>${parOmbre?"Le chant était trop beau. Il ne reste de toi qu'une paire de sabots près d'une porte ouverte.":(S.puriste?'Mode puriste : il faut tout recommencer depuis Haldsted.':'Mais le fil n\'est pas rompu : tu peux reprendre au début du chapitre, avec la feuille d\'aventure de ce moment-là.')}</p></div>
    <div class="choix"><button class="btn prim" id="rep">${S.puriste?'Recommencer le livre au début':'Reprendre au début du chapitre'}</button><button class="btn sec" id="acc">Retour à l'accueil</button></div>`;
  $('rep').onclick=()=>{ const source = S.puriste && S.depart ? S.depart : S.instantane; const dep=S.depart; S=JSON.parse(JSON.stringify(source)); S.instantane=JSON.parse(JSON.stringify(S)); S.depart=dep; S.mode='lecture'; sauver(); afficher(); };
  $('acc').onclick=accueil;
}

/* ---------- Accueil et héros ---------- */
function accueil(){
  vue('v-accueil');
  const g=$('acc-grav'); const cart=g.querySelector('.cartouche'); g.innerHTML=fond('accueil'); g.appendChild(cart);
  if(!S) S=charger();
  $('acc-menu').innerHTML = (S?`<button class="btn prim" id="cont">Continuer avec ${esc(HEROS[S.heros].nom)}</button>`:'') +
    `<button class="btn ${S?'sec':'prim'}" id="nouv">Nouvelle partie</button>`;
  if(S) $('cont').onclick=()=>afficher();
  $('nouv').onclick=()=>{ if(S && !confirmer()) return; choixHeros(); };
  $('acc-fins').innerHTML = profil.fins.length ? `Déjà accompli : ${profil.fins.map(f=>`<b>${esc(f)}</b>`).join(', ')}` : '';
}
let confirmPending=false;
function confirmer(){
  if(confirmPending){ confirmPending=false; return true; }
  confirmPending=true; toast('Ta partie en cours sera effacée. Touche encore pour confirmer.');
  setTimeout(()=>confirmPending=false, 3000); return false;
}
let herosSel=null;
function choixHeros(){
  vue('v-heros'); herosSel=null; window.scrollTo({top:0});
  $('heros-grille').innerHTML=Object.entries(HEROS).map(([k,h])=>`<button class="carte-h" data-h="${k}">${portrait(k)}<div class="nm">${esc(h.nom)}</div><div class="ty">${esc(h.type.split(',')[0])}</div></button>`).join('');
  $('heros-fiche').innerHTML=''; $('heros-go').innerHTML='';
  $('heros-grille').querySelectorAll('.carte-h').forEach(b=>b.onclick=()=>{
    herosSel=b.dataset.h; const h=HEROS[herosSel];
    document.querySelectorAll('.carte-h').forEach(x=>x.classList.toggle('sel',x===b));
    $('heros-fiche').innerHTML=`<div class="fiche"><b class="fell" style="font-size:20px">${esc(h.nom)}</b>, ${esc(h.type)}
      <div class="stats"><span class="jauge vig"><span class="k">Vigueur</span><b>${h.vig}</b></span><span class="jauge"><span class="k">Habileté</span><b>${h.hab}</b></span><span class="jauge esp"><span class="k">Espoir</span><b>${h.esp}</b></span></div>
      <p class="atout">${esc(h.atout)}</p><p>${esc(h.phrase)}</p></div>`;
    $('heros-go').innerHTML=`<label class="option"><input type="checkbox" id="puriste"> <span><b>Mode puriste</b><br><small>Une mort te ramène au tout début du livre, comme dans les vrais livres-jeux.</small></span></label><button class="btn prim" id="part">Commencer avec ${esc(h.nom)}</button>`;
    $('part').onclick=()=>{ const pur=$('puriste').checked; nouvellePartie(herosSel); S.puriste=pur; if(S.instantane) S.instantane.puriste=pur; if(S.depart) S.depart.puriste=pur; sauver(); };
    $('heros-go').scrollIntoView({behavior:reduit.matches?'auto':'smooth',block:'end'});
  });
}

/* ---------- Tiroir : feuille et carte ---------- */
function ouvrirTiroir(t){ tiroirOnglet=t; rendreTiroir(); $('voile').classList.add('on'); $('tiroir').classList.add('on'); $('tiroir').setAttribute('aria-hidden','false'); }
function fermerTiroir(){ $('voile').classList.remove('on'); $('tiroir').classList.remove('on'); $('tiroir').setAttribute('aria-hidden','true'); }
$('voile').onclick=fermerTiroir;
// Glisser vers le bas pour fermer
{ let y0=null, dy=0, t0=0; const T=$('tiroir');
  T.addEventListener('touchstart',e=>{ if(e.touches.length>1) return; if($('corps').scrollTop>0 && !e.target.closest('.poignee,.onglets')) return; y0=e.touches[0].clientY; t0=Date.now(); T.style.transition='none'; },{passive:true});
  T.addEventListener('touchmove',e=>{ if(y0==null||e.touches.length>1) return; dy=Math.max(0,e.touches[0].clientY-y0); T.style.transform=`translateY(${dy<0?dy*.2:dy}px)`; },{passive:true});
  T.addEventListener('touchend',()=>{ if(y0==null) return; T.style.transition=''; T.style.transform=''; const v=dy/(Date.now()-t0); if(dy>110||v>.6) fermerTiroir(); y0=null; dy=0; });
}
function rendreTiroir(){
  const ongl=[['feuille','Feuille'],['inventaire','Sac'],['carnet','Carnet'],['carte','Carte'],['reglages','Réglages']];
  $('onglets').innerHTML=ongl.map(([k,l])=>`<button class="${k===tiroirOnglet?'on':''}" data-o="${k}">${l}</button>`).join('');
  $('onglets').querySelectorAll('button').forEach(b=>b.onclick=()=>{ tiroirOnglet=b.dataset.o; rendreTiroir(); });
  const H=HEROS[S.heros], c=ch(), corps=$('corps'); let h='';
  const enCombat=S.mode==='combat';
  if(tiroirOnglet==='feuille'){
    const pal=paliers();
    h=`<h3>${esc(H.nom)}</h3><p style="margin:0 0 8px;color:var(--paper2)">${esc(H.type)}</p>
      <div class="lig"><span>Vigueur</span><b>${S.vig} / ${S.vigMax}</b></div>
      <div class="lig"><span>Habileté</span><b>${S.hab}</b></div>
      <div class="lig"><span>Espoir</span><b>${S.esp} / ${espMax()}</b></div>
      <div class="lig"><span>Pièces</span><b>${S.pieces}</b></div>
      <div class="lig"><span>Provisions <span class="d">(+4 Vigueur)</span></span><b>${S.provisions}</b></div>
      <div style="padding:10px 0"><div class="lig" style="border:0;padding:0"><span>Ombre</span><b style="color:var(--shadow)">${S.ombre} / 10</b></div>
      <div class="ombre-jauge">${Array.from({length:10},(_,i)=>`<i class="${i<S.ombre?'on':''} ${pal.includes(i+1)?'pal':''}"></i>`).join('')}</div>
      <span class="d" style="color:var(--dim);font-size:14px">${S.ombre>=pal[1]?'Assombri : ton Espoir maximum baisse de 2.':S.ombre>=pal[0]?'Troublé : certains choix lumineux se ferment.':'Ton cœur est encore clair.'} Paliers à ${pal[0]}, ${pal[1]} et ${pal[2]}.</span></div>
      <p style="color:var(--gold);font-size:15.5px;margin:4px 0">${esc(H.atout)}</p>
      <div class="mini">
        <button class="btn" id="manger" ${S.provisions&&!enCombat&&S.vig<S.vigMax?'':'disabled style="opacity:.45"'}>Manger une provision</button>
        ${S.heros==='rodeur'?`<button class="btn" id="athelas" ${!S.athelas&&!enCombat&&S.vig<S.vigMax?'':'disabled style="opacity:.45"'}>Athelas${S.athelas?' (utilisé)':''}</button>`:''}
      </div>`;
  }
  if(tiroirOnglet==='inventaire'){
    h=`<h3>Sac <span style="color:var(--dim);font-size:16px">${S.inventaire.length} sur 8</span></h3>` +
      (S.inventaire.length? S.inventaire.map(o=>`<div class="obj"><b>${esc(ITEMS[o].nom)}</b><p>${esc(ITEMS[o].desc)}</p></div>`).join('') : '<p class="vide">Ton sac est vide, à part tes provisions.</p>');
  }
  if(tiroirOnglet==='carnet'){
    h=`<h3>Carnet d'enquête</h3><div class="carnet">`+(S.indices.length? S.indices.map(i=>`<div class="ind"><b>${esc(INDICES[i].nom)}</b><br>${esc(INDICES[i].desc)}</div>`).join('') : '<div class="ind">Rien encore. Ouvre l\'œil.</div>')+'</div>';
  }
  if(tiroirOnglet==='carte'){ h=`<h3>Le Rhovanion</h3>${carte()}`; }
  if(tiroirOnglet==='reglages'){
    h=`<h3>Réglages</h3>
      <label class="option" style="margin:0 0 8px"><input type="checkbox" id="pur2" ${S.puriste?'checked':''}> <span><b>Mode puriste</b><br><small>Une mort ramène au tout début du livre.</small></span></label>
      <div class="reglages"><span>Taille du texte</span><span style="display:flex;gap:8px"><button class="ico" id="tm" aria-label="Plus petit">A−</button><button class="ico" id="tp" aria-label="Plus grand">A+</button></span></div>
      <p style="color:var(--paper2);font-size:15px;margin:10px 0 6px">Sauvegarde de secours : copie ce texte et garde-le quelque part. Pour restaurer, colle-le puis touche Restaurer.</p>
      <textarea id="exp">${esc(coder(S))}</textarea>
      <div class="mini"><button class="btn" id="copier">Copier</button><button class="btn" id="restaurer">Restaurer</button></div>
      <div class="mini"><button class="btn sec" id="quitter">Retour à l'accueil</button></div>
      <h3 style="margin-top:22px">Crédits</h3><p class="credits">Décors : œuvres du domaine public (Wikimedia Commons)${credits()}. Polices EB Garamond et IM Fell English (licence SIL OFL). D'après l'univers de J.R.R. Tolkien ; projet personnel, non commercial.</p>`;
  }
  corps.innerHTML=h;
  const on=(id,f)=>{ const el=$(id); if(el) el.onclick=f; };
  on('manger',()=>{ if(!S.provisions||S.vig>=S.vigMax) return; S.provisions--; S.vig=Math.min(S.vigMax,S.vig+4); sauver(); rendreTiroir(); majBandeau(); toast('+4 Vigueur'); });
  on('athelas',()=>{ if(S.athelas||S.vig>=S.vigMax) return; S.athelas=true; S.vig=Math.min(S.vigMax,S.vig+6); sauver(); rendreTiroir(); majBandeau(); toast("L'athelas embaume : +6 Vigueur"); });
  { const c=$('pur2'); if(c) c.onchange=()=>{ S.puriste=c.checked; sauver(); toast(c.checked?'Mode puriste activé':'Mode puriste désactivé'); }; }
  on('tm',()=>taille(-1)); on('tp',()=>taille(1));
  on('copier',()=>{ try{ navigator.clipboard.writeText($('exp').value).then(()=>toast('Sauvegarde copiée'),()=>{ $('exp').select(); toast('Sélectionne et copie le texte'); }); }catch(e){ $('exp').select(); } });
  on('restaurer',()=>{ try{ const v=decoder($('exp').value); if(!v.heros||!v.noeud) throw 0; S=v; sauver(); fermerTiroir(); afficher(); toast('Partie restaurée'); }catch(e){ toast('Ce texte ne ressemble pas à une sauvegarde'); } });
  on('quitter',()=>{ fermerTiroir(); accueil(); });
}
function majBandeau(){ if(S.mode==='combat'){ bandeau('bandeau-c'); majBarres(); } else bandeau('bandeau'); }
function taille(d){ profil.taille=Math.max(15,Math.min(23,profil.taille+d)); document.documentElement.style.setProperty('--fs',profil.taille+'px'); sauver(); }

/* ---------- Aides (une seule fois) ---------- */
function aide(cle, titre, html){
  if(profil.tuto[cle]) return;
  const d=document.createElement('div'); d.className='aide';
  d.innerHTML=`<div class="aide-carte"><h3>${titre}</h3><p>${html}</p><button class="btn prim">Compris</button></div>`;
  document.body.appendChild(d); requestAnimationFrame(()=>d.classList.add('on'));
  d.querySelector('button').onclick=()=>{ profil.tuto[cle]=1; sauver(); d.classList.remove('on'); setTimeout(()=>d.remove(),250); };
}

/* ---------- Démarrage ---------- */
if('serviceWorker' in navigator && /github\.io$|^localhost$/.test(location.hostname)){ try{ navigator.serviceWorker.register('sw.js').catch(()=>{}); }catch(e){} }
accueil();
// Accès pour les robots de test (aucun effet sur le jeu)
window.__ombre = { get S(){ return S; }, set S(v){ S=v; }, partieNeuve, entrer, afficher };
