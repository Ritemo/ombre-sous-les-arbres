"""Télécharge les décors : œuvres du domaine public sur Wikimedia Commons, recadrées et teintées pour former un ensemble.
Lancé par le robot « Décors » (.github/workflows/decors.yml), qui a accès à Internet.
Pour changer un décor : modifier sa recherche ci-dessous, supprimer art/decor/<cle>.jpg, puis envoyer : le robot repart."""
import io, os, json, urllib.parse, urllib.request
from PIL import Image, ImageOps, ImageEnhance

# cle de scène : (recherche sur Commons, auteur, ambiance)
DECORS = {
    'accueil':          ([('Gustave Doré Dante Alighieri Inferno Plate Canto I', 'Plate 1 ('), ('Gustave Doré Dante Alighieri Inferno Plate Canto I', 'Plate 2 ('), 'Caspar David Friedrich Chasseur in the Forest'], 'Gustave Doré', 'nuit'),
    'route_crepuscule': ('Caspar David Friedrich Two Men Contemplating the Moon', 'Caspar David Friedrich', 'soir'),
    'colline':          ('Caspar David Friedrich Hill and Ploughed Field near Dresden', 'Caspar David Friedrich', 'soir'),
    'porte':            ('Nicholas Roerich Building the city 1902', 'Nicolas Roerich', 'soir'),
    'place':            (['Kuindzhi Evening in Ukraine', 'Kuindzhi Evening Ukraine 1878'], 'Arkhip Kouïndji', 'soir'),
    'maison_vide':      (['Hammershøi Dust Motes Dancing in the Sunbeams', 'Hammershøi Sunbeams 1900'], 'Vilhelm Hammershøi', 'jour'),
    'halle':            ('Rembrandt Philosopher in Meditation', 'Rembrandt', 'feu'),
    'hutte':            (['Adriaen van Ostade The Alchemist', 'Ostade alchemist 1661'], 'Adriaen van Ostade', 'feu'),
    'place_nuit':       ('Arkhip Kuindzhi Ukrainian Night', 'Arkhip Kouïndji', 'nuit'),
    'palissade_nuit':   ('Arkhip Kuindzhi Moonlit Night on the Dnieper', 'Arkhip Kouïndji', 'nuit'),
    'lisiere':          (['Caspar David Friedrich Chasseur in the Forest', 'Friedrich Der Chasseur im Walde'], 'Caspar David Friedrich', 'nuit'),
    'bergerie':         ('Jean-François Millet Sheepfold Moonlight', 'Jean-François Millet', 'nuit'),
    'aube':             ('Caspar David Friedrich Morning mist in the mountains', 'Caspar David Friedrich', 'aube'),
    # Chapitres 2 à 8
    'route':            (['Levitan Vladimirka', 'Isaac Levitan Vladimirka road'], 'Isaac Levitan', 'soir'),
    'gue':              (['Kuindzhi Dnieper in the morning', 'Kuindzhi Dnieper morning 1881'], 'Arkhip Kouïndji', 'aube'),
    'village_gris':     (['Kuindzhi Forgotten Village', 'Kuindzhi forgotten village 1874'], 'Arkhip Kouïndji', 'aube'),
    'marais':           (['Levitan Spring high water', 'Levitan Spring flood 1897'], 'Isaac Levitan', 'soir'),
    'rhosgobel':        (['Shishkin Morning in a Pine Forest', 'Shishkin Savitsky Morning in a pine forest'], 'Ivan Chichkine', 'aube'),
    'dedale':           ([('Gustave Doré Dante Alighieri Inferno Plate', '(Canto XIII'), 'Gustave Doré Inferno Canto XIII wood of suicides'], 'Gustave Doré', 'nuit'),
    'tertre':           (['Caspar David Friedrich Dolmen in the Snow', 'Friedrich Hünengrab im Schnee'], 'Caspar David Friedrich', 'aube'),
    'crypte':           ([('Piranesi Carceri d Invenzione', 'Well'), ('Piranesi Carceri', 'Well'), 'Piranesi Carceri plate XIII'], 'Giovanni Battista Piranesi', 'feu'),
    'sentier':          (['Jacob van Ruisdael Forest Marsh', 'Ruisdael The Forest Marsh'], 'Jacob van Ruisdael', 'nuit'),
    'toiles':           (['Caspar David Friedrich Oak Tree in the Snow', 'Friedrich Eiche im Schnee'], 'Caspar David Friedrich', 'nuit'),
    'ruisseau':         (['Shishkin Brook in a birch forest', 'Iwan Iwanowitsch Schischkin 001'], 'Ivan Chichkine', 'nuit'),
    'camp_elfe':        (['Shishkin Oak Grove 1887', 'Ivan Shishkin Oak grove'], 'Ivan Chichkine', 'aube'),
    'colline_sorcellerie': ([('Gustave Doré Dante Alighieri Inferno Plate', '(Canto VIII'), 'Gustave Doré Inferno City of Dis'], 'Gustave Doré', 'nuit'),
    'fosses':           ([('Piranesi Carceri d Invenzione', 'Drawbridge'), ('Piranesi Carceri', 'Drawbridge'), 'Piranesi Carceri plate VII'], 'Giovanni Battista Piranesi', 'feu'),
    'donjon':           ([('Piranesi Carceri d Invenzione', 'Gothic Arch'), ('Piranesi Carceri', 'Gothic Arch'), 'Piranesi Carceri plate XIV'], 'Giovanni Battista Piranesi', 'nuit'),
    'aube_fin':         (['Caspar David Friedrich Woman before the Rising Sun', 'Friedrich Frau vor der untergehenden Sonne'], 'Caspar David Friedrich', 'aube'),
}
# Scènes qui reprennent l'image d'une autre, avec une autre lumière
COPIES = {'palissade': ('porte', 'soir'), 'hutte_nuit': ('hutte', 'nuit')}
TEINTES = {  # noir, milieu, blanc
    'soir': ('#0b0b0a', '#6c5a4a', '#ecd9b8'), 'jour': ('#0c0c0b', '#706656', '#eee4cc'),
    'feu':  ('#0d0906', '#7a5434', '#f2d39c'), 'nuit': ('#05070b', '#384458', '#d8dccf'),
    'aube': ('#0b0c0c', '#626660', '#e8e2cc'),
}
UA = {'User-Agent': 'OmbreSousLesArbres/1.0 (jeu personnel ; https://github.com/Ritemo/ombre-sous-les-arbres)'}
DOSSIER = 'art/decor'

def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(params, format='json'))
    return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
def chercher(q):
    if isinstance(q, list):
        for x in q:
            try: return chercher(x)
            except Exception: pass
        raise Exception('rien trouvé')
    contient = None
    if isinstance(q, tuple): q, contient = q          # (recherche, morceau de titre exigé)
    r = api({'action': 'query', 'list': 'search', 'srnamespace': 6, 'srlimit': 50 if contient else 8, 'srsearch': q + ' filetype:bitmap'})
    res = [x['title'] for x in r['query']['search'] if x['title'].lower().endswith(('.jpg', '.jpeg', '.png', '.tif', '.tiff'))]
    if contient: res = [t for t in res if contient in t]
    if not res: raise Exception('rien trouvé')
    return res[0]
def telecharger(titre):
    r = api({'action': 'query', 'titles': titre, 'prop': 'imageinfo', 'iiprop': 'url', 'iiurlwidth': 1600})
    page = next(iter(r['query']['pages'].values()))
    info = page['imageinfo'][0]
    data = urllib.request.urlopen(urllib.request.Request(info['thumburl'], headers=UA), timeout=90).read()
    return Image.open(io.BytesIO(data)), info.get('descriptionurl', '')
def preparer(im, ambiance, sombre=1.0):
    im = ImageOps.exif_transpose(im).convert('RGB')
    w, h = im.size; cible = 5 / 3
    if w / h > cible: nw = int(h * cible); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = int(w / cible); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize((1000, 600), Image.LANCZOS)
    g = ImageOps.autocontrast(im.convert('L'), cutoff=1)
    n, m, b = TEINTES[ambiance]
    im = ImageOps.colorize(g, black=n, mid=m, white=b)
    if sombre != 1.0: im = ImageEnhance.Brightness(im).enhance(sombre)
    return im

os.makedirs(DOSSIER, exist_ok=True)
fc = os.path.join(DOSSIER, 'credits.json')
credits = json.load(open(fc, encoding='utf-8')) if os.path.exists(fc) else {}
bruts = {}
for cle, (q, auteur, amb) in DECORS.items():
    chemin = os.path.join(DOSSIER, cle + '.jpg')
    if os.path.exists(chemin) and cle in credits: continue
    try:
        titre = chercher(q)
        im, page = telecharger(titre)
        bruts[cle] = im
        preparer(im, amb).save(chemin, quality=74, optimize=True, progressive=True)
        credits[cle] = {'auteur': auteur, 'fichier': titre[5:], 'page': page}
        print(f'{cle:16} <- {titre}  ({os.path.getsize(chemin) // 1024} Ko)')
    except Exception as e:
        print(f'{cle:16} ÉCHEC : {e}')
for cle, (src, amb) in COPIES.items():
    chemin = os.path.join(DOSSIER, cle + '.jpg')
    if os.path.exists(chemin) and cle in credits: continue
    if src in bruts:
        preparer(bruts[src], amb, sombre=0.7 if amb == 'nuit' else 1.0).save(chemin, quality=74, optimize=True, progressive=True)
        credits[cle] = credits[src]; print(f'{cle:16} <- copie de {src}')
json.dump(credits, open(fc, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
