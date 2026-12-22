// Vérifie la cohérence d'un chapitre : liens, nœuds orphelins, impasses, objets et indices.
// Usage : node tests/verifier.js (tous les chapitres de histoire/)
const fs = require('fs');
const path = require('path');
let total = 0;
for (const nomF of fs.readdirSync(path.join(__dirname, '..', 'histoire')).filter(f => /^ch\d+\.json$/.test(f))) {
const fichier = nomF;
const ch0 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'histoire', nomF), 'utf8'));
const tousF = fs.readdirSync(path.join(__dirname, '..', 'histoire')).filter(f => /^ch\d+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'histoire', f), 'utf8')));
const ch = Object.assign({}, ch0, { items: Object.assign({}, ...tousF.map(c => c.items || {})), indices: Object.assign({}, ...tousF.map(c => c.indices || {})) });
const noeuds = ch.noeuds;
const erreurs = [];
const avert = [];

const COND = ['coeurClair', 'provisionsMin', 'ombreMin', 'indicesMin', 'tous', 'un', 'heros', 'drapeau', 'pasDrapeau', 'objet', 'pasObjet', 'indice', 'pasIndice', 'visite', 'pasVisite', 'visitesMin', 'carac', 'ombreMax', 'piecesMin'];
const EFF = ['toutesPieces', 'si', 'vigueur', 'habilete', 'espoir', 'ombre', 'pieces', 'objet', 'retirerObjet', 'indice', 'drapeau', 'retirerDrapeau', 'provisions', 'carte', 'soinComplet'];

function verifCond(c, ou) {
  if (!c) return;
  (c.tous || []).concat(c.un || []).forEach(x => verifCond(x, ou));
  for (const k of Object.keys(c)) if (!COND.includes(k)) erreurs.push(`${ou} : condition inconnue « ${k} »`);
  if (c.objet && !ch.items[c.objet]) erreurs.push(`${ou} : objet inconnu ${c.objet}`);
  if (c.pasObjet && !ch.items[c.pasObjet]) erreurs.push(`${ou} : objet inconnu ${c.pasObjet}`);
  for (const k of ['indice', 'pasIndice']) if (c[k] && !ch.indices[c[k]]) erreurs.push(`${ou} : indice inconnu ${c[k]}`);
  for (const k of ['visite', 'pasVisite']) if (c[k] && !noeuds[c[k]]) erreurs.push(`${ou} : nœud inconnu ${c[k]}`);
}
function verifEff(liste, ou) {
  for (const e of liste || []) {
    for (const k of Object.keys(e)) if (!EFF.includes(k)) erreurs.push(`${ou} : effet inconnu « ${k} »`);
    verifCond(e.si, ou);
    if (e.objet && !ch.items[e.objet]) erreurs.push(`${ou} : objet inconnu ${e.objet}`);
    if (e.indice && !ch.indices[e.indice]) erreurs.push(`${ou} : indice inconnu ${e.indice}`);
  }
}
function cibles(n) {
  const t = [];
  for (const c of n.choix || []) t.push(c.vers);
  if (n.test) t.push(n.test.reussite, n.test.echec);
  if (n.combat && n.combat.ennemi.capacite && !['venin','spectre','renforts','mue','charge','fuyard'].includes(n.combat.ennemi.capacite)) erreurs.push(`${n.combat.ennemi.nom} : capacité inconnue`);
  if (n.combat) { t.push(n.combat.victoire); if (n.combat.fuite) t.push(n.combat.fuite); }
  for (const h of n.hasard || []) t.push(h.vers);
  for (const h of n.aiguillage || []) t.push(h.vers);
  return t;
}

if (!noeuds[ch.debut]) erreurs.push(`début inconnu ${ch.debut}`);
for (const [id, n] of Object.entries(noeuds)) {
  const ou = id;
  if (!n.texte || !n.texte.length) erreurs.push(`${ou} : pas de texte`);
  for (const t of n.texte || []) if (typeof t === 'object') verifCond(t.si, ou);
  verifEff(n.effets, ou);
  for (const c of n.choix || []) {
    verifCond(c.condition, ou); verifCond(c.montrer, ou); verifEff(c.effets, ou);
    if (c.condition && !c.raison) avert.push(`${ou} : choix conditionnel sans raison « ${c.t} »`);
  }
  const sorties = cibles(n);
  if (n.fin && !['chapitre', 'histoire'].includes(n.fin)) erreurs.push(`${ou} : fin inconnue ${n.fin}`);
  if (n.fin === 'histoire' && !n.finNom) erreurs.push(`${ou} : fin sans nom`);
  if (n.aiguillage && n.aiguillage[n.aiguillage.length - 1].si) erreurs.push(`${ou} : le dernier aiguillage doit être sans condition`);
  if (!sorties.length && !n.fin) erreurs.push(`${ou} : impasse (ni choix, ni test, ni combat, ni fin)`);
  for (const v of sorties) if (!noeuds[v]) erreurs.push(`${ou} : lien vers un nœud inexistant ${v}`);
  const json = JSON.stringify(n);
  if (json.includes('—')) erreurs.push(`${ou} : tiret cadratin interdit`);
}
// Accessibilité depuis le début
const vus = new Set(); const pile = [ch.debut];
while (pile.length) { const id = pile.pop(); if (vus.has(id) || !noeuds[id]) continue; vus.add(id); pile.push(...cibles(noeuds[id])); }
for (const id of Object.keys(noeuds)) if (!vus.has(id)) erreurs.push(`${id} : nœud orphelin, jamais atteint`);
// Chaque héros a au moins un choix visible partout
const HEROS = ['elfe', 'nain', 'homme', 'rodeur'];
if (ch0.suivant && !tousF.some(c => c.id === ch0.suivant)) erreurs.push(`chapitre suivant inconnu ${ch0.suivant}`);
for (const [id, n] of Object.entries(noeuds)) {
  if (!n.choix) continue;
  for (const h of HEROS) {
    const visibles = n.choix.filter(c => !c.montrer || !c.montrer.heros || c.montrer.heros.includes(h));
    if (!visibles.length) erreurs.push(`${id} : aucun choix visible pour ${h}`);
  }
}
const mots = Object.values(noeuds).map(n => (n.texte || []).map(t => typeof t === 'string' ? t : t.t).join(' ')).join(' ').split(/\s+/).length;
console.log(`${fichier} : ${Object.keys(noeuds).length} nœuds, ${vus.size} atteignables, environ ${mots} mots`);
avert.forEach(a => console.log('Avertissement : ' + a));
if (erreurs.length) { erreurs.forEach(e => console.log('ERREUR : ' + e)); total += erreurs.length; }
}
if (total) process.exit(1);
console.log('Aucune erreur.');
