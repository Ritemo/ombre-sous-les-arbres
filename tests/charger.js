// Charge le moteur du jeu dans Node, avec toute l'histoire (sans navigateur)
const fs=require('fs'), path=require('path'), Module=require('module');
const R=path.join(__dirname,'..');
const histoire={};
for(const f of fs.readdirSync(path.join(R,'histoire')).filter(f=>/^ch\d+\.json$/.test(f)).sort()){ const c=JSON.parse(fs.readFileSync(path.join(R,'histoire',f),'utf8')); histoire[c.id]=c; }
const src=fs.readFileSync(path.join(R,'src','moteur.js'),'utf8').replace('__HISTOIRE__',JSON.stringify(histoire)).replace('__DECORS__','{}');
const m=new Module('moteur'); m._compile(src,'moteur.js');
module.exports=m.exports;
