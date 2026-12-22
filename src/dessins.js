/* ---------- Dessins : gravures ---------- */
function rng(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
let uid=0;
function defs(id, ciel){
  return `<defs>
    <linearGradient id="ciel${id}" x1="0" y1="0" x2="0" y2="1">${ciel.map((c,i)=>`<stop offset="${i/(ciel.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>
    <pattern id="hach${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="5" stroke="#000" stroke-width="1.1" opacity=".5"/></pattern>
    <pattern id="hach2${id}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><line x1="0" y1="0" x2="0" y2="3.2" stroke="#000" stroke-width=".7" opacity=".35"/></pattern>
    <pattern id="ciel-h${id}" width="400" height="7" patternUnits="userSpaceOnUse"><line x1="0" y1="3" x2="400" y2="3" stroke="#000" stroke-width=".4" opacity=".09"/></pattern>
    <filter id="grain${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .08  0 0 0 0 .05  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <radialGradient id="lueur${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f3c77a" stop-opacity=".9"/><stop offset=".4" stop-color="#d8913f" stop-opacity=".35"/><stop offset="1" stop-color="#d8913f" stop-opacity="0"/></radialGradient>
    <radialGradient id="vign${id}" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
  </defs>`;
}
function ligneArbres(r, y, amp, coul, id, pointu){
  let d=`M0 ${y}`; let x=0;
  while(x<=410){ const w=6+r()*12, h=amp*(.5+r()*.7);
    if(pointu) d+=` L${x+w*.5} ${y-h} L${x+w} ${y-h*.15}`;
    else d+=` Q${x+w*.15} ${y-h} ${x+w*.5} ${y-h*.95} Q${x+w*.9} ${y-h} ${x+w} ${y-h*.3}`;
    x+=w; }
  d+=` L410 240 L0 240 Z`;
  return `<path d="${d}" fill="${coul}"/><path d="${d}" fill="url(#hach${id})" opacity=".55"/>`;
}
function maison(x,y,w,h,coul,fenetre,id){
  const t=h*.75;
  return `<path d="M${x} ${y} v${-h} l${w/2} ${-t} l${w/2} ${t} v${h} z" fill="${coul}"/><path d="M${x-3} ${y-h+1} l${w/2+3} ${-t-3} l${w/2+3} ${t+3}" fill="none" stroke="#000" stroke-width="2.4" opacity=".6"/>
    <path d="M${x} ${y} v${-h} l${w/2} ${-t} l${w/2} ${t} v${h} z" fill="url(#hach2${id})"/>
    ${fenetre?`<rect x="${x+w*.38}" y="${y-h*.62}" width="${w*.22}" height="${h*.28}" fill="#f0bf6a"/><circle cx="${x+w*.49}" cy="${y-h*.48}" r="${w*.6}" fill="url(#lueur${id})" opacity=".5"/>`:''}`;
}
function palissade(x0,x1,y,h,coul,id){
  let d=''; for(let x=x0;x<x1;x+=6){ const hh=h*(.9+((x*7)%5)/25); d+=`M${x} ${y} v${-hh} l3 -5 l3 5 v${hh} z `; }
  return `<path d="${d}" fill="${coul}"/><path d="${d}" fill="url(#hach${id})" opacity=".7"/><line x1="${x0}" y1="${y-h*.35}" x2="${x1}" y2="${y-h*.35}" stroke="#000" stroke-width="1.5" opacity=".5"/>`;
}
function lune(x,y,r,coul){ return `<circle cx="${x}" cy="${y}" r="${r*2.6}" fill="${coul}" opacity=".08"/><circle cx="${x}" cy="${y}" r="${r}" fill="${coul}"/><circle cx="${x+r*.35}" cy="${y-r*.2}" r="${r*.9}" fill="#0b1018" opacity=".0"/>`; }
function fumee(x,y,coul){ return `<path d="M${x} ${y} c-6 -10 8 -16 0 -28 c-7 -10 9 -16 2 -30" stroke="${coul}" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>`; }
function tronc(x,y,w,h,coul,id){ return `<path d="M${x} ${y} C${x+w*.1} ${y-h*.4} ${x-w*.1} ${y-h*.8} ${x+w*.2} ${y-h} L${x+w*.8} ${y-h} C${x+w*1.05} ${y-h*.7} ${x+w*.85} ${y-h*.3} ${x+w*1.1} ${y} Z" fill="${coul}"/><path d="M${x} ${y} C${x+w*.1} ${y-h*.4} ${x-w*.1} ${y-h*.8} ${x+w*.2} ${y-h} L${x+w*.8} ${y-h} C${x+w*1.05} ${y-h*.7} ${x+w*.85} ${y-h*.3} ${x+w*1.1} ${y} Z" fill="url(#hach${id})"/>`; }
function personnage(x,y,s,coul,arc){ // petite silhouette debout
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${coul}"><circle cx="0" cy="-30" r="4.2"/><path d="M-5 -25 L5 -25 L7 -8 L4 0 L1 0 L0 -9 L-1 0 L-4 0 L-7 -8 Z"/>${arc?'<path d="M9 -38 Q17 -22 9 -6" stroke="'+coul+'" stroke-width="1.4" fill="none"/>':''}</g>`;
}
const CIELS={
  crepuscule:['#2c2d3c','#5a4d57','#a9785a','#d4a46a'],
  nuit:['#06080d','#0f1724','#1f2c40'],
  aube:['#4a525e','#8a8c8a','#c9bea0','#dcc9a0'],
  interieur:['#1b140e','#2a1e14','#1a130d']
};
function scene(cle, arene){
  const id=++uid, r=rng(cle.length*97+cle.charCodeAt(0)*13);
  const T={route_crepuscule:'crepuscule',colline:'crepuscule',porte:'crepuscule',place:'crepuscule',maison_vide:'crepuscule',halle:'interieur',hutte:'interieur',palissade:'crepuscule',place_nuit:'nuit',hutte_nuit:'interieur',lisiere:'nuit',palissade_nuit:'nuit',bergerie:'nuit',aube:'aube'}[cle]||'nuit';
  const nuit=T==='nuit', loin= nuit?'#121a26':T==='aube'?'#59605f':'#3a3540', mi= nuit?'#0b1119':T==='aube'?'#3c4240':'#26242a', pres= nuit?'#05070a':T==='aube'?'#1e221f':'#141316';
  let s=`<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${defs(id,CIELS[T])}<rect width="400" height="240" fill="url(#ciel${id})"/><rect width="400" height="240" fill="url(#ciel-h${id})"/>`;
  if(T==='interieur'){
    const feu = cle==='hutte_nuit' ? .45 : 1;
    s+=`<rect x="0" y="0" width="400" height="240" fill="#20170f"/>`;
    for(let x=-20;x<420;x+=58) s+=`<rect x="${x}" y="0" width="12" height="240" fill="#120d08"/>`;
    s+=`<rect x="0" y="28" width="400" height="10" fill="#0e0a06"/><rect width="400" height="240" fill="url(#hach2${id})" opacity=".6"/>`;
    s+=`<circle cx="${cle==='halle'?300:90}" cy="170" r="150" fill="url(#lueur${id})" opacity="${.8*feu}"/>`;
    if(cle==='halle'){ s+=`<path d="M270 200 l14 -26 l10 16 l8 -22 l12 32 z" fill="#f2b867" opacity=".9"/><rect x="250" y="198" width="90" height="10" fill="#0c0805"/>
      <path d="M150 210 v-70 q20 -18 40 0 v70 z" fill="#0c0805"/><g fill="#0c0805"><circle cx="170" cy="150" r="9"/><path d="M155 165 q15 -10 30 0 l4 45 h-38 z"/></g>`; }
    else { s+=`<path d="M70 200 l12 -22 l9 14 l7 -18 l10 28 z" fill="#f2b867" opacity="${feu}"/><path d="M55 206 h70 v8 h-70z" fill="#0c0805"/>
      <path d="M150 40 v14 M175 40 v18 M200 40 v12 M230 40 v16" stroke="#3b2b17" stroke-width="5" stroke-linecap="round"/>
      <rect x="230" y="160" width="140" height="8" fill="#0c0805"/><rect x="240" y="168" width="6" height="40" fill="#0c0805"/><rect x="354" y="168" width="6" height="40" fill="#0c0805"/>
      <path d="M260 160 q8 -12 16 0z M290 160 q8 -12 16 0z M320 160 q8 -12 16 0z" fill="#2c2016"/>
      <rect x="250" y="70" width="120" height="5" fill="#0c0805"/><path d="M258 70 v-12 h10 v12 M280 70 v-16 h8 v16 M300 70 v-10 h12 v10 M330 70 v-14 h9 v14" fill="#2c2016"/>`;
      if(cle==='hutte_nuit') s+=`<path d="M60 222 q40 -16 80 0 z" fill="#0c0805"/>`; }
  } else {
    if(nuit) s+=lune(310,50,13,'#e9e2c8'); else if(T==='crepuscule') s+=`<circle cx="70" cy="150" r="26" fill="#f1c27a" opacity=".55"/>`; else s+=`<circle cx="330" cy="150" r="30" fill="#f1e3bd" opacity=".5"/>`;
    if(nuit) for(let i=0;i<26;i++) s+=`<circle cx="${r()*400}" cy="${r()*100}" r="${.4+r()*.7}" fill="#e9e2c8" opacity="${.3+r()*.5}"/>`;
    s+=ligneArbres(r, 128, 26, loin, id, true);
    if(cle==='lisiere'||arene&&nuit&&cle!=='bergerie'){
      s+=ligneArbres(r, 175, 60, mi, id, true);
      for(let i=0;i<5;i++) s+=tronc(20+i*85+r()*20, 245, 18+r()*10, 240, pres, id);
      if(cle==='lisiere'&&!arene) s+=`<g fill="#d9e48a"><circle cx="214" cy="160" r="1.8"/><circle cx="224" cy="160" r="1.8"/></g>`;
      s+=`<rect x="0" y="205" width="400" height="40" fill="${pres}"/>`;
    } else if(cle==='colline'){
      s+=`<path d="M0 240 L0 170 Q120 120 250 150 T400 140 L400 240Z" fill="${mi}"/><path d="M0 240 L0 170 Q120 120 250 150 T400 140 L400 240Z" fill="url(#hach${id})" opacity=".6"/>`;
      s+=palissade(200,330,190,18,pres,id); s+=maison(230,182,22,12,pres,0,id)+maison(270,180,30,15,pres,1,id)+maison(305,183,20,11,pres,0,id);
      s+=`<path d="M0 240 L0 205 Q100 190 200 215 L200 240Z" fill="${pres}"/>`;
    } else if(cle==='route_crepuscule'){
      s+=ligneArbres(r, 150, 22, mi, id, false);
      s+=palissade(120,300,190,24,pres,id)+maison(150,178,26,16,pres,0,id)+maison(190,175,40,22,pres,1,id)+maison(240,178,26,15,pres,0,id)+fumee(210,135,'#cdbfa8');
      s+=`<path d="M0 240 L0 200 Q200 185 400 205 L400 240Z" fill="${pres}"/><path d="M160 240 Q200 205 210 196 L218 196 Q220 210 260 240Z" fill="#3a3437" opacity=".7"/>`;
    } else if(cle==='porte'||cle==='palissade'||cle==='palissade_nuit'){
      s+=palissade(0,400,215,86,pres,id);
      s+=`<rect x="150" y="128" width="100" height="88" fill="#000" opacity=".3"/><path d="M160 215 v-80 h80 v80" fill="${mi}"/><path d="M160 215 v-80 h80 v80" fill="url(#hach2${id})"/><line x1="200" y1="135" x2="200" y2="215" stroke="#000" stroke-width="2"/>`;
      s+=`<rect x="0" y="128" width="400" height="5" fill="#000" opacity=".5"/>`+personnage(cle==='porte'?290:250,128,1.3,pres,true);
      if(cle==='palissade_nuit') s+=personnage(220,128,1.3,pres,false);
      s+=`<rect x="0" y="215" width="400" height="30" fill="${pres}"/>`;
    } else if(cle==='bergerie'){
      s+=ligneArbres(r, 165, 30, mi, id, true);
      s+=`<path d="M40 170 h320 v6 h-320z M40 190 h320 v6 h-320z" fill="${pres}"/>`; for(let x=40;x<=360;x+=40) s+=`<rect x="${x}" y="160" width="6" height="60" fill="${pres}"/>`;
      for(let i=0;i<5;i++){ const x=70+i*62+r()*10; s+=`<ellipse cx="${x}" cy="214" rx="14" ry="9" fill="#2b2f36"/><circle cx="${x+13}" cy="208" r="4.5" fill="#15181d"/>`; }
      s+=`<rect x="0" y="222" width="400" height="20" fill="${pres}"/>`;
    } else if(cle==='aube'){
      s+=ligneArbres(r, 158, 24, mi, id, false);
      s+=palissade(60,340,200,30,pres,id)+maison(110,190,30,18,pres,0,id)+maison(160,186,48,26,pres,0,id)+maison(230,190,30,17,pres,0,id)+fumee(185,138,'#efe6cf')+fumee(245,152,'#efe6cf');
      s+=`<path d="M0 240 L0 208 Q200 196 400 212 L400 240Z" fill="${pres}"/>`;
    } else { // place, place_nuit, maison_vide
      s+=ligneArbres(r, 150, 18, mi, id, false);
      const fen = cle==='place';
      s+=maison(10,215,70,46,pres,0,id)+maison(95,215,60,38,pres,0,id)+maison(170,215,96,62,pres,fen,id)+maison(280,215,58,40,pres,cle==='maison_vide'?0:fen,id)+maison(345,215,62,44,pres,0,id);
      if(cle==='maison_vide') s+=`<rect x="300" y="190" width="16" height="25" fill="#000"/><path d="M316 190 l8 4 v25 l-8 -4z" fill="${mi}"/>`;
      s+=`<rect x="0" y="214" width="400" height="30" fill="${pres}"/>`+(cle==='place'?personnage(130,236,1.3,'#000',false):'');
      s+=`<circle cx="235" cy="226" r="8" fill="none" stroke="#000" stroke-width="3" opacity=".7"/>`;
    }
  }
  s+=`<rect width="400" height="240" filter="url(#grain${id})" opacity=".55"/><rect width="400" height="240" fill="url(#vign${id})"/></svg>`;
  return s;
}
// Fond d'une scène : la gravure du domaine public si le robot Décors l'a téléchargée, sinon le dessin
// Lieux qui empruntent la gravure d'un autre si la leur manque
const PROCHE={dedale:'sentier', toiles:'sentier', ruisseau:'sentier', camp_elfe:'rhosgobel', donjon:'fosses', crypte:'fosses', aube_fin:'aube', route:'route_crepuscule', gue:'place', village_gris:'place', marais:'place'};
function fond(cle, arene){
  if(!DECORS[cle] && PROCHE[cle] && DECORS[PROCHE[cle]]) cle=PROCHE[cle];
  const d=DECORS[cle];
  if(!d) return scene(cle==='accueil'?'route_crepuscule':cle, arene);
  return `<div class="decor ${arene?'arene-fond':''}" data-cle="${cle}"><img src="art/decor/${cle}.jpg" alt="" decoding="async"><svg viewBox="0 0 400 240" preserveAspectRatio="none"><defs><radialGradient id="vg-${cle}" cx=".5" cy=".45" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient></defs><rect width="400" height="240" fill="url(#vg-${cle})"/></svg></div>`;
}
function credits(){
  const vus={}; Object.values(DECORS).forEach(d=>{ vus[d.auteur]=1; });
  const a=Object.keys(vus); return a.length ? ' : '+a.join(', ') : '';
}
function changerGravure(box, cle){
  if(box.dataset.cle===cle) return;
  box.dataset.cle=cle;
  const anciens=[...box.children];
  box.insertAdjacentHTML('beforeend', fond(cle));
  const nv=box.lastElementChild; nv.style.opacity=0;
  requestAnimationFrame(()=>{ nv.style.opacity=1; anciens.forEach(a=>{ a.style.opacity=0; setTimeout(()=>a.remove(),450); }); });
}

/* ---------- Silhouettes ---------- */
// Personnages en ombres chinoises, avec un liseré de lumière lunaire. Un viewBox haut pour les gens, large pour les bêtes.
const SIL={
  elfe:{vb:'0 0 120 200', d:`
    <path d="M57 40 l-7 -3 l-7 36 l7 3z"/><path d="M50 37 l-1 -9 l3 8z M45 39 l-3 -8 l5 7z"/>
    <path d="M60 22 q-7 5 -9 17 q-2 14 -11 27 q9 -2 15 -13 q4 -11 5 -24z"/>
    <path d="M58 44 q-15 40 -23 104 q11 7 25 2 q-2 -40 4 -80z"/>
    <ellipse cx="66" cy="30" rx="7" ry="8.5"/><path d="M71 27 l7 -5 l-5 8z"/>
    <path d="M63 37 h6 v7 h-6z"/>
    <path d="M58 43 q8 -4 16 0 l4 22 q-2 14 -4 26 l-16 0 q-3 -14 -3 -26z"/>
    <path d="M60 90 l-7 50 l-5 52 h9 l6 -50 l5 -52z"/><path d="M70 90 l7 48 l9 54 h-9 l-9 -52 l-5 -48z"/>
    <path d="M72 47 l27 -4 l1 5 l-27 6z"/><circle cx="101" cy="45.5" r="3.2"/>
    <path d="M71 50 l-8 -8 l4 -4 l8 9z"/>
    <path d="M101 12 q15 34 0 68" fill="none" stroke="#06070a" stroke-width="3.4"/>
    <path d="M101 12 L65 44 L101 80" fill="none" stroke="rgba(232,224,203,.55)" stroke-width=".7"/>
    <path d="M63 44 L110 46" fill="none" stroke="#06070a" stroke-width="1.5"/><path d="M110 46 l-6 -3 v6z"/>`},
  nain:{vb:'0 0 120 200', d:`
    <circle cx="34" cy="126" r="17"/>
    <path d="M60 160 L104 62" stroke="#06070a" stroke-width="5" stroke-linecap="round"/>
    <path d="M97 56 q24 -10 27 13 q-15 3 -25 -4z M104 66 q-15 -8 -19 6 q11 2 19 -2z"/>
    <path d="M47 86 q13 -18 28 0 v5 h-28z"/><path d="M59 70 l2 -6 l2 6z"/><rect x="59.5" y="88" width="3" height="11"/>
    <circle cx="61" cy="96" r="11"/>
    <path d="M48 99 q13 5 26 0 q3 30 -13 50 q-16 -20 -13 -50z"/>
    <path d="M33 106 q28 -13 56 0 l6 40 q-2 18 -10 22 h-48 q-8 -4 -10 -22z"/>
    <path d="M36 166 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 v-4 h-60z"/>
    <path d="M42 170 l-4 22 h17 l4 -18 l4 18 h17 l-4 -22z"/>
    <path d="M86 110 q11 -6 15 -24 l6 2 q-2 22 -15 32z"/>`},
  homme:{vb:'0 0 120 200', d:`
    <path d="M28 190 L104 8" stroke="#06070a" stroke-width="3.6"/><path d="M105 2 l-7 15 l9 3z"/>
    <path d="M47 52 q-11 40 -5 92 l9 2 l4 -72z"/>
    <path d="M52 31 q8 -15 16 0 v6 h-16z"/><rect x="58.8" y="33" width="2.4" height="10"/>
    <circle cx="60" cy="39" r="9"/>
    <path d="M46 51 q14 -6 28 0 l8 46 l-8 4 l-2 38 l7 53 h-11 l-9 -49 l-6 49 h-11 l4 -53 l-3 -38 l-6 -4z"/>
    <path d="M74 56 q12 6 18 18 l-6 3 q-5 -10 -14 -15z"/>
    <ellipse cx="40" cy="97" rx="22" ry="24"/><circle cx="40" cy="97" r="4.5" fill="rgba(232,224,203,.35)" stroke="none"/>
    <path d="M22 86 q18 -9 36 0" fill="none" stroke="rgba(232,224,203,.3)" stroke-width="1.2"/>`},
  rodeur:{vb:'0 0 120 200', d:`
    <path d="M47 28 q15 -23 31 -2 l2 21 q-17 8 -33 0z"/>
    <path d="M42 49 q20 -10 40 0 q11 40 19 96 q-11 12 -25 8 l-4 -20 l6 59 h-12 l-10 -53 l-6 53 h-12 l4 -59 l-6 20 q-14 4 -22 -8 q8 -50 18 -96z"/>
    <path d="M80 70 q11 8 13 21 l-5 2 q-4 -11 -11 -17z"/>
    <path d="M91 94 L114 152" stroke="#06070a" stroke-width="3.2" stroke-linecap="round"/><path d="M86 96 l11 -4" stroke="#06070a" stroke-width="3" stroke-linecap="round"/>
    <path d="M92 97 L114 152" stroke="rgba(232,224,203,.6)" stroke-width=".7"/>
    <path d="M55 36 q8 4 16 0" fill="none" stroke="rgba(232,224,203,.25)" stroke-width="1"/>`},
  hilde:{vb:'0 0 120 200', d:`
    <path d="M58 26 q-6 4 -6 14 q-2 12 -6 26 l4 1 q4 -12 6 -26z"/>
    <path d="M57 44 q-12 34 -16 92 q9 5 20 2 q-1 -36 3 -72z"/>
    <ellipse cx="65" cy="31" rx="7" ry="8.5"/>
    <path d="M62 38 h6 v6 h-6z"/>
    <path d="M57 44 q8 -4 16 0 l5 26 q-1 12 -3 22 l-17 0 q-4 -12 -4 -24z"/>
    <path d="M58 91 l-6 50 l-4 51 h9 l5 -50 l5 -51z"/><path d="M69 91 l6 48 l8 53 h-9 l-8 -51 l-5 -50z"/>
    <path d="M72 48 l26 -4 l1 5 l-26 6z"/><circle cx="100" cy="46.5" r="3"/>
    <path d="M70 51 l-8 -8 l4 -4 l8 9z"/>
    <path d="M100 16 q13 31 0 62" fill="none" stroke="#06070a" stroke-width="3.2"/>
    <path d="M100 16 L64 45 L100 78" fill="none" stroke="rgba(232,224,203,.55)" stroke-width=".7"/>
    <path d="M62 45 L108 47" fill="none" stroke="#06070a" stroke-width="1.5"/>`},
  orque:{vb:'0 0 120 200', d:`
    <path d="M44 62 q14 -16 30 -2 l2 8 q-16 -6 -32 0z"/>
    <ellipse cx="60" cy="72" rx="12" ry="11"/>
    <path d="M50 76 l-4 4 l6 -1z M70 76 l4 4 l-6 -1z" fill="#d8d2b8" stroke="none"/>
    <path d="M36 84 q24 -12 50 0 l8 50 q-4 10 -14 10 l2 50 h-13 l-6 -44 l-6 44 h-13 l2 -50 q-14 -2 -16 -12z"/>
    <path d="M38 92 q-14 24 -10 56 l8 0 q-2 -26 8 -46z"/>
    <path d="M84 92 q16 16 16 38 l-7 2 q-2 -18 -14 -30z"/>
    <path d="M96 128 q24 -10 18 -46 q-6 26 -24 40z"/>
    <circle cx="55" cy="70" r="1.8" fill="#e0a040" stroke="none"/><circle cx="65" cy="70" r="1.8" fill="#e0a040" stroke="none"/>`},
  araignee:{vb:'0 0 200 150', bete:true, d:`
    <path d="M118 70 q26 -40 58 -22 l8 30 M122 78 q34 -18 60 8 l10 40 M118 86 q28 2 46 32 l6 28 M108 88 q14 20 20 58" fill="none" stroke="#06070a" stroke-width="5" stroke-linecap="round"/>
    <path d="M96 70 q-28 -40 -60 -20 l-8 30 M92 78 q-36 -20 -64 6 l-10 40 M96 86 q-30 0 -50 30 l-6 30 M104 88 q-14 20 -22 58" fill="none" stroke="#06070a" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="140" cy="66" rx="36" ry="26"/>
    <ellipse cx="102" cy="80" rx="18" ry="15"/>
    <g fill="#d33a2c" stroke="none"><circle cx="90" cy="76" r="2.4"/><circle cx="96" cy="72" r="2.4"/><circle cx="91" cy="83" r="1.8"/><circle cx="97" cy="80" r="1.8"/></g>`},
  ours:{vb:'0 0 200 150', bete:true, d:`
    <path d="M20 96 q2 -18 16 -24 l4 -10 l8 6 q20 -4 34 4 q30 -24 70 -18 q36 6 40 46 q2 18 -6 26 l2 18 h-14 l-6 -20 q-20 6 -40 2 l-4 18 h-14 l2 -20 q-12 -4 -18 -12 l-6 32 h-14 l2 -34 q-8 2 -16 -2 q-10 -4 -8 -10 q-10 0 -14 -6z"/>
    <circle cx="34" cy="86" r="2.2" fill="#d9e48a" stroke="none"/>`},
  esprit:{vb:'0 0 120 200', teinte:'#b9c6c9', d:`
    <path d="M46 34 q14 -18 28 0 l-2 6 h-24z"/>
    <ellipse cx="60" cy="44" rx="10" ry="11"/>
    <path d="M40 58 q20 -10 40 0 l10 70 q-4 30 -30 60 q-26 -30 -30 -60z"/>
    <path d="M86 60 l14 -40 l4 2 l-12 44z"/>
    <ellipse cx="34" cy="96" rx="16" ry="22"/>`},
  gardien:{vb:'0 0 120 200', teinte:'#d6d8d4', d:`
    <path d="M42 26 q18 -26 36 0 l4 30 q-22 10 -44 0z"/>
    <ellipse cx="60" cy="40" rx="9" ry="11" fill="#0c0d10"/>
    <circle cx="56" cy="40" r="1.6" fill="#8fb0d8" stroke="none"/><circle cx="64" cy="40" r="1.6" fill="#8fb0d8" stroke="none"/>
    <path d="M34 56 q26 -12 52 0 l14 130 q-40 10 -80 0z"/>
    <path d="M86 70 l18 -6 l2 4 l-18 8z"/>
    <path d="M104 64 L112 4" stroke="#d6d8d4" stroke-width="3"/>`},
  loup:{vb:'0 0 200 150', bete:true, d:`
    <path d="M16 78 l7 -15 l6 11 l9 -1 l7 -14 l4 15 q9 4 15 14 q32 -8 64 -5 q24 3 36 15 q9 8 22 3 q-3 12 -17 12 l-3 8 q5 20 9 42 h-11 l-11 -36 q-17 5 -32 3 l-6 33 h-11 l2 -35 q-21 -4 -35 -15 q-7 19 -13 47 h-11 l7 -52 q-7 -8 -11 -19 q-11 4 -21 1 q-9 -2 -13 -9 q7 -3 13 -1 q-7 -4 -13 -11z"/>
    <path d="M22 88 l3 4 l3 -4 l3 4 l3 -4" fill="none" stroke="#e8e0cb" stroke-width="1.2" opacity=".85"/>
    <circle cx="37" cy="78" r="2.3" fill="#d9e48a" stroke="none"/>`}
};
function silhouette(k){
  const S_=SIL[k]; if(!S_) return '';
  const ink=S_.teinte||'#06070a', rim=S_.teinte?'rgba(255,255,255,.85)':'rgba(232,224,203,.55)';
  const sol = S_.bete ? `<ellipse cx="100" cy="146" rx="80" ry="5" fill="#000" opacity=".5"/>` : `<ellipse cx="60" cy="196" rx="44" ry="5" fill="#000" opacity=".5"/>`;
  const id='s'+(++uid);
  const hach = S_.teinte ? '' : `<g fill="url(#h${id})" stroke="none">${S_.d}</g><g fill="url(#l${id})" stroke="none">${S_.d}</g>`;
  return `<svg viewBox="${S_.vb}" preserveAspectRatio="xMidYMax meet"><defs>
    <pattern id="h${id}" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><line x1="0" y1="0" x2="0" y2="3.4" stroke="rgba(232,224,203,.13)" stroke-width=".8"/></pattern>
    <linearGradient id="l${id}" x1="1" y1="0" x2="0" y2=".3"><stop offset="0" stop-color="rgba(232,224,203,.22)"/><stop offset=".35" stop-color="rgba(232,224,203,0)"/></linearGradient>
    </defs>${sol}<g class="corps${S_.teinte?' spectre':''}"><g fill="${ink}" stroke="${rim}" stroke-width=".9" stroke-linejoin="round">${S_.d}</g>${hach}</g></svg>`;
}
function portrait(k){
  const id=++uid;
  return `<svg viewBox="0 0 120 126"><defs><radialGradient id="pg${id}" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#5c5040"/><stop offset="1" stop-color="#161612"/></radialGradient></defs><rect width="120" height="126" fill="url(#pg${id})"/><circle cx="60" cy="58" r="40" fill="#b9a27a" opacity=".22"/><g transform="translate(14 8) scale(.78)">${silhouette(k).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g></svg>`;
}

/* ---------- Carte ---------- */
function carte(){
  const lieux=[
    {k:'haldsted',n:'Haldsted',x:118,y:92},{k:'villages',n:'Villages du fleuve',x:96,y:170},{k:'rhosgobel',n:'Rhosgobel',x:150,y:205},
    {k:'tertre',n:'Tertre de Vidugavia',x:190,y:60},{k:'dolguldur',n:'Dol Guldur',x:200,y:262}];
  let s=`<svg class="carte-svg" viewBox="0 0 320 300"><defs><pattern id="cp" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="4" stroke="#5a4a30" stroke-width=".8" opacity=".45"/></pattern></defs>
    <rect width="320" height="300" fill="#e3d8bd"/>
    <path d="M150 10 Q120 40 160 80 Q210 120 180 170 Q160 220 220 290 L320 290 L320 10 Z" fill="url(#cp)"/>
    <path d="M150 10 Q120 40 160 80 Q210 120 180 170 Q160 220 220 290" fill="none" stroke="#3b2f1c" stroke-width="1.2"/>`;
  for(let i=0;i<60;i++){ const x=170+((i*53)%140), y=20+((i*37)%260); s+=`<path d="M${x} ${y} l4 -9 l4 9z" fill="#3b2f1c" opacity=".55"/>`; }
  s+=`<path d="M70 0 Q90 60 70 120 Q50 180 80 240 Q95 270 85 300" fill="none" stroke="#56718a" stroke-width="3"/><text x="30" y="140" font-family="IM Fell English SC,serif" font-size="12" fill="#56718a" transform="rotate(-80 30 140)">Anduin</text>
    <text x="230" y="150" font-family="IM Fell English SC,serif" font-size="15" fill="#3b2f1c" text-anchor="middle">Forêt Noire</text>`;
  for(const l of lieux){ const vu=S.carte.includes(l.k);
    s+= vu ? `<circle cx="${l.x}" cy="${l.y}" r="5" fill="#8a2f25"/><text x="${l.x+9}" y="${l.y+4}" font-family="EB Garamond,serif" font-size="13" fill="#2a2418">${esc(l.n)}</text>`
           : `<text x="${l.x}" y="${l.y+4}" font-family="IM Fell English SC,serif" font-size="13" fill="#3b2f1c" opacity=".35" text-anchor="middle">?</text>`; }
  return s+`<rect width="320" height="300" fill="none" stroke="#3b2f1c" stroke-width="3"/></svg><p style="color:var(--paper2);font-size:15px">Les lieux se dévoilent au fil de tes passages.</p>`;
}

