"""Assemble le jeu : docs/index.html (un seul fichier), plus le hors-ligne, l'icône, les polices et les décors.
Lancer : python3 build.py"""
import json, re, os, shutil, hashlib, glob
ICI = os.path.dirname(os.path.abspath(__file__))
lire = lambda *p: open(os.path.join(ICI, *p), encoding='utf-8').read()

# L'histoire : un fichier par chapitre dans histoire/
histoire = {}
for f in sorted(glob.glob(os.path.join(ICI, 'histoire', 'ch*.json'))):
    c = json.load(open(f, encoding='utf-8')); histoire[c['id']] = c
# Les décors téléchargés par le robot (sinon le jeu dessine les scènes lui-même)
decors = {}
cred = os.path.join(ICI, 'art', 'decor', 'credits.json')
if os.path.exists(cred):
    for cle, d in json.load(open(cred, encoding='utf-8')).items():
        if os.path.exists(os.path.join(ICI, 'art', 'decor', cle + '.jpg')): decors[cle] = d

moteur = lire('src', 'moteur.js').replace('__HISTOIRE__', json.dumps(histoire, ensure_ascii=False)).replace('__DECORS__', json.dumps(decors, ensure_ascii=False))
js = '\n'.join([moteur, lire('src', 'dessins.js'), lire('src', 'ecrans.js')])
html = lire('src', 'page.html').replace('__CSS__', lire('src', 'style.css')).replace('__JS__', js)
assert '—' not in html, 'tiret cadratin interdit'
assert not re.search(r'__(CSS|JS|HISTOIRE|DECORS)__', html), 'marqueur non remplacé'

docs = os.path.join(ICI, 'docs')
if os.path.exists(docs): shutil.rmtree(docs)
os.makedirs(docs)
open(os.path.join(docs, 'index.html'), 'w', encoding='utf-8').write(html)
shutil.copytree(os.path.join(ICI, 'art', 'polices'), os.path.join(docs, 'art', 'polices'))
os.makedirs(os.path.join(docs, 'art', 'decor'))
for cle in decors: shutil.copy(os.path.join(ICI, 'art', 'decor', cle + '.jpg'), os.path.join(docs, 'art', 'decor'))
shutil.copytree(os.path.join(ICI, 'pwa', 'icones'), os.path.join(docs, 'icones'))
shutil.copy(os.path.join(ICI, 'pwa', 'manifest.json'), docs)

# Hors ligne : la version change toute seule dès qu'un fichier change
fichiers = sorted(os.path.relpath(p, docs).replace(os.sep, '/') for p in glob.glob(os.path.join(docs, '**', '*'), recursive=True) if os.path.isfile(p))
h = hashlib.sha1()
for f in fichiers: h.update(f.encode()); h.update(open(os.path.join(docs, f), 'rb').read())
sw = lire('pwa', 'sw.js').replace('__VERSION__', 'ombre-' + h.hexdigest()[:10]).replace('__FICHIERS__', json.dumps(['./'] + fichiers))
open(os.path.join(docs, 'sw.js'), 'w', encoding='utf-8').write(sw)
open(os.path.join(docs, '.nojekyll'), 'w').close()
print(f'docs/index.html : {len(html.encode()) // 1024} Ko, {len(histoire)} chapitre(s), {len(decors)} décor(s), version {h.hexdigest()[:10]}')
