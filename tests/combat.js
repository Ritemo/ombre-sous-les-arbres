// Équilibrage du combat : simulation de milliers d'échanges. node tests/combat.js
// Vérifie que lire le tempérament rapporte, que répéter le même geste est puni, et que les héros restent proches.
const M=require('./charger.js');
const d6=()=>1+Math.floor(Math.random()*6), N=4000, pb=[];
function combat(hab,vig,E,strat,mod=0,allie=0){
  let v=vig, ev=E.vigueur-allie; const hist=[]; const fav=Object.entries(M.TEMPE[E.temperament]).filter(([k])=>k!=='txt').sort((a,b)=>b[1]-a[1])[0][0];
  while(v>0&&ev>0){
    let p; if(strat==='attaque') p='attaque'; else if(strat==='hasard') p=['attaque','ruse','defense'][Math.floor(Math.random()*3)];
    else p = Math.random()<.6 ? M.CONTRE[fav] : ['attaque','ruse','defense'].filter(x=>x!==M.CONTRE[fav])[Math.floor(Math.random()*2)];
    const q=M.choixEnnemi(E,hist); hist.push(p);
    const r=M.resoudre(hab,E.habilete,p,q,[d6(),d6(),d6(),d6()],mod); ev-=r.versEnnemi; v-=r.versHeros;
  }
  return [v>0, vig-Math.max(0,v)];
}
function taux(hab,vig,E,strat,mod,allie){ let w=0,l=0; for(let i=0;i<N;i++){ const [g,p]=combat(hab,vig,E,strat,mod,allie); if(g){w++;l+=p;} } return [w/N, l/Math.max(1,w)]; }
const loup={vigueur:10,habilete:7,temperament:'agressif',bete:true};
const ligne=(t,[w,l])=>`${t} ${(w*100).toFixed(0).padStart(3)} % (-${l.toFixed(1)})`;
for(const [h,H] of Object.entries(M.HEROS)){
  const malin=taux(H.hab,H.vig,loup,'malin',-1,0), att=taux(H.hab,H.vig,loup,'attaque',-1,0), has=taux(H.hab,H.vig,loup,'hasard',-1,0), bon=taux(H.hab,H.vig,loup,'hasard',1,2);
  console.log(`${h.padEnd(7)} loup sans arme :${ligne(' malin',malin)}${ligne(' | attaque',att)}${ligne(' | hasard',has)}   torche+Hilde :${ligne('',bon)}`);
  if(malin[0]<att[0]+.15) pb.push(`${h} : lire le tempérament ne rapporte pas assez`);
  if(malin[0]<.7) pb.push(`${h} : le loup sans arme est trop dur même en jouant bien`);
  if(bon[0]<.85) pb.push(`${h} : le loup avec torche et Hilde est trop dur`);
}
const hab=Object.values(M.HEROS).map(h=>h.hab); if(Math.max(...hab)-Math.min(...hab)>1) pb.push('écart d\'Habileté entre héros supérieur à 1');
if(pb.length){ pb.forEach(p=>console.log('ERREUR : '+p)); process.exit(1); }
console.log('Équilibrage conforme.');
