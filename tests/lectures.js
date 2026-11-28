// 1 000 lectures au hasard par héros : on doit toujours atteindre une fin, jamais rester coincé.
// Mesure aussi la fréquence de mort par chapitre. node tests/lectures.js
const M=require('./charger.js');
const N=+process.argv[2]||1000, pb=[];
const d6=()=>1+Math.floor(Math.random()*6);
for(const ch of Object.values(M.CHAPITRES)){
  for(const h of Object.keys(M.HEROS)){
    let fins=0, morts=0, pas=0;
    for(let i=0;i<N;i++){
      M.S=M.partieNeuve(h); M.S.chapitre=ch.id; M.entrer(ch.debut,[],true);
      let n=0;
      while(n++<400){
        const S=M.S, nd=ch.noeuds[S.noeud];
        if(S.mode==='mort'){ morts++; break; }
        if(nd.fin){ fins++; break; }
        if(nd.test){ const v=S[nd.test.carac.slice(0,3)]+(nd.test.mod||0); M.entrer(d6()+d6()<=v?nd.test.reussite:nd.test.echec,[]); continue; }
        if(nd.combat){
          const c=nd.combat, E=c.ennemi; let ev=E.vigueur; const hist=[];
          if(c.allie && M.verif(c.allie.si)) ev=Math.max(1,ev-c.allie.degats);
          const mod=(E.bete && S.inventaire.includes('torche') && !c.malus ?1:0)-(c.malus||0);
          while(ev>0 && S.vig>0){ const p=['attaque','ruse','defense'][Math.floor(Math.random()*3)], q=M.choixEnnemi(E,hist); hist.push(p);
            const r=M.resoudre(S.hab,E.habilete,p,q,[d6(),d6(),d6(),d6()],mod); ev-=r.versEnnemi; S.vig=Math.max(0,S.vig-r.versHeros); }
          if(S.vig<=0){ morts++; break; }
          M.entrer(c.victoire,[]); continue;
        }
        const ok=M.choixVisibles(nd).filter(c=>M.verif(c.condition));
        if(!ok.length){ pb.push(`${ch.id} ${h} : bloqué en ${S.noeud} (aucun choix possible)`); break; }
        const c=ok[Math.floor(Math.random()*ok.length)];
        M.entrer(c.vers,c.effets||[]);
      }
      if(n>=400) pb.push(`${ch.id} ${h} : boucle sans fin depuis ${M.S.noeud}`);
      pas+=n;
    }
    console.log(`${ch.id} ${h.padEnd(7)} fins ${(fins/N*100).toFixed(0)} %, morts ${(morts/N*100).toFixed(0)} %, ${(pas/N).toFixed(0)} paragraphes en moyenne`);
  }
}
const uniques=[...new Set(pb)];
if(uniques.length){ uniques.slice(0,20).forEach(p=>console.log('ERREUR : '+p)); process.exit(1); }
console.log('Aucune lecture bloquée.');
