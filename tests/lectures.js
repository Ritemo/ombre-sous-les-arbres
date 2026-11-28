// Lectures au hasard du livre entier, chapitre après chapitre, pour chaque héros.
// On ne doit jamais rester bloqué ; on mesure les morts par chapitre et la répartition des fins.
// Comme un joueur, on reprend au début du chapitre après une mort. node tests/lectures.js [nombre]
const M=require('./charger.js');
const N=+process.argv[2]||1000, pb=[];
const d6=()=>1+Math.floor(Math.random()*6);
const clone=o=>JSON.parse(JSON.stringify(o));
function combat(S, c){
  const E=c.ennemi; let ev=E.vigueur; const hist=[];
  if(c.allie && M.verif(c.allie.si)) ev=Math.max(1,ev-c.allie.degats);
  const mod=(E.bete && S.inventaire.includes('torche') && !c.malus ?1:0)-(c.malus||0)+(c.bonus&&M.verif(c.bonus.si)?c.bonus.mod:0);
  const fav=Object.entries(M.TEMPE[E.temperament]).filter(([k])=>k!=='txt').sort((a,b)=>b[1]-a[1])[0][0];
  while(ev>0 && S.vig>0){
    // joueur moyen : lit le tempérament une fois sur deux, sinon joue au hasard
    const p = Math.random()<.5 ? M.CONTRE[fav] : ['attaque','ruse','defense'][Math.floor(Math.random()*3)];
    const q=M.choixEnnemi(E,hist); hist.push(p);
    const r=M.resoudre(S.hab,E.habilete,p,q,[d6(),d6(),d6(),d6()],mod); ev-=r.versEnnemi; S.vig=Math.max(0,S.vig-r.versHeros);
  }
  return S.vig>0;
}
const stats={};
for(const h of Object.keys(M.HEROS)){
  const fins={}, morts={}; let abandons=0;
  for(let i=0;i<N;i++){
    M.S=M.partieNeuve(h); const C0=M.CHAPITRES[M.ORDRE[0]]; M.entrer(C0.debut,[],true);
    let pas=0, vies=0, fini=false;
    while(pas++<3000 && !fini){
      const S=M.S, C=M.CHAPITRES[S.chapitre], nd=C.noeuds[S.noeud];
      if(S.mode==='mort'){ morts[S.chapitre]=(morts[S.chapitre]||0)+1; if(++vies>8){ abandons++; break; } const i=clone(S.instantane); i.instantane=clone(i); i.mode='lecture'; M.S=i; continue; }
      if(nd.fin==='histoire'){ fins[nd.finNom]=(fins[nd.finNom]||0)+1; fini=true; break; }
      if(nd.fin==='chapitre'){ if(!C.suivant){ fins['(suite à écrire)']=(fins['(suite à écrire)']||0)+1; fini=true; break; } M.chapitreSuivant(); continue; }
      if(nd.hasard){ M.entrer(M.tirer(nd),[]); continue; }
      if(nd.aiguillage){ M.entrer(M.aiguiller(nd),[]); continue; }
      if(nd.test){ const v=S[nd.test.carac.slice(0,3)]+(nd.test.mod||0); M.entrer(d6()+d6()<=v?nd.test.reussite:nd.test.echec,[]); continue; }
      if(nd.combat){ if(!combat(S,nd.combat)){ S.mode='mort'; S.mort='vigueur'; continue; } M.entrer(nd.combat.victoire,[]); continue; }
      const ok=M.choixVisibles(nd).filter(c=>M.verif(c.condition));
      if(!ok.length){ pb.push(`${h} : bloqué en ${S.noeud} (aucun choix possible)`); break; }
      const c=ok[Math.floor(Math.random()*ok.length)];
      M.entrer(c.vers,c.effets||[]);
    }
    if(!fini && pas>=3000) pb.push(`${h} : boucle sans fin vers ${M.S.noeud}`);
  }
  const f=Object.entries(fins).map(([k,v])=>`${k} ${(v/N*100).toFixed(0)} %`).join(', ');
  const m=Object.entries(morts).map(([k,v])=>`${k} ${(v/N*100).toFixed(0)} %`).join(', ');
  console.log(`${h.padEnd(7)} fins : ${f}${abandons?` | abandons ${abandons}`:''}\n        morts (pour 100 parties) : ${m||'aucune'}`);
}
const uniques=[...new Set(pb)];
if(uniques.length){ uniques.slice(0,20).forEach(p=>console.log('ERREUR : '+p)); process.exit(1); }
console.log('Aucune lecture bloquée.');
