"""Robot d'écran : joue le chapitre 1 de bout en bout, vérifie les débordements, la reprise en plein combat et le hors-ligne.
Usage : python3 tests/robots/parcours.py [largeur hauteur]   (captures dans /tmp/robots)
Il faut Playwright : pip install playwright && playwright install chromium"""
import sys, os, threading, http.server, functools, json
from playwright.sync_api import sync_playwright
W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 844)
DOCS = os.path.join(os.path.dirname(__file__), '..', '..', 'docs')
OUT = '/tmp/robots'; os.makedirs(OUT, exist_ok=True)
class Silencieux(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('localhost', 0), functools.partial(Silencieux, directory=DOCS))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://localhost:{srv.server_port}/'
DEBORD = """()=>{const vw=innerWidth,o=[];document.querySelectorAll('body *').forEach(el=>{const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||el.closest('.arene,.gravure,.tiroir:not(.on)'))return;const r=el.getBoundingClientRect();if(r.width&&r.right>vw+1)o.push((el.id||el.className||el.tagName)+' '+Math.round(r.right-vw))});return [...new Set(o)].slice(0,6)}"""
pb = []; n = [0]
exe = os.environ.get('CHROME')
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': exe, 'args': ['--no-sandbox']} if exe else {}))
    ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: pb.append('erreur JS : ' + str(e)))
    def shot(nom):
        n[0] += 1; pg.wait_for_timeout(350); pg.screenshot(path=f'{OUT}/{W}x{H}_{n[0]:02d}_{nom}.png')
        d = pg.evaluate(DEBORD)
        if d: pb.append(f'{nom} : débordement {d}')
    def choix(t):
        pg.click(f'#choix .btn:not(.lock):has-text("{t}")'); pg.wait_for_timeout(420)
    def compris():
        if pg.is_visible('.aide button'): pg.click('.aide button'); pg.wait_for_timeout(300)
    pg.goto(URL); pg.wait_for_timeout(800); shot('accueil')
    pg.click('#nouv'); pg.click('[data-h="nain"]'); pg.wait_for_timeout(300); shot('heros')
    pg.click('#part'); pg.wait_for_timeout(600); shot('debut')
    choix('Avancer'); choix('Répondre franchement'); choix('Entrer'); choix('Regarder'); shot('place')
    choix('maison de Berengar'); choix('sol devant'); choix('test'); compris(); shot('test')
    pg.click('#lancer'); pg.wait_for_timeout(1200); shot('test_resultat'); pg.click('#suite'); pg.wait_for_timeout(450)
    while not pg.is_visible('#choix .btn:has-text("Ressortir")'):
        choix('Retourner') if pg.is_visible('#choix .btn:has-text("Retourner")') else choix('Renoncer')
    choix('Ressortir'); choix('halle'); choix('promettre'); choix('Ressortir')
    choix('Parler avec Hilde'); choix('Ne rien'); choix('Revenir'); choix('La nuit tombe'); choix('Veiller'); choix('Écouter'); choix('Sauter'); choix('torche en main')
    pg.click('#go-c'); pg.wait_for_timeout(500); shot('combat_aide')
    compris(); shot('combat')
    pg.click('#postures .btn[data-p="defense"]'); pg.wait_for_timeout(2200)
    # reprise en plein combat
    pg.reload(); pg.wait_for_timeout(700)
    if not pg.is_visible('#cont'): pb.append('pas de bouton Continuer après rechargement')
    pg.click('#cont'); pg.wait_for_timeout(500)
    if not pg.is_visible('#v-combat'): pb.append('la reprise ne revient pas au combat')
    coup = 0
    while pg.is_visible('#v-combat') and coup < 40:
        pg.click('#postures .btn[data-p="%s"]' % ['defense', 'ruse', 'defense', 'attaque'][coup % 4]); coup += 1
        if coup == 1: pg.wait_for_timeout(520); shot('coup')
        pg.wait_for_timeout(2400)
    shot('apres_combat')
    if pg.is_visible('#v-lecture'):
        choix('Ramener'); choix('Accepter'); shot('fin'); pg.click('#go-f'); pg.wait_for_timeout(400); shot('bilan')
    else: shot('mort')
    pg.goto(URL); pg.wait_for_timeout(500); pg.click('#cont'); pg.wait_for_timeout(500)
    if pg.is_visible('#bandeau [data-t="feuille"]'):
        pg.click('#bandeau [data-t="feuille"]'); pg.wait_for_timeout(450); shot('feuille')
        pg.click('#onglets [data-o="reglages"]'); pg.wait_for_timeout(300); shot('reglages')
    # hors ligne : le service doit servir la page sans réseau
    pg.wait_for_timeout(1500)
    sw = pg.evaluate("()=>navigator.serviceWorker && navigator.serviceWorker.controller ? 1 : 0")
    if sw:
        ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(800)
        if not pg.is_visible('#v-accueil'): pb.append('la page ne se charge pas hors ligne')
        ctx.set_offline(False)
    else: print('(service hors ligne pas encore actif, vérification sautée)')
    b.close()
srv.shutdown()
print(json.dumps(pb, ensure_ascii=False, indent=1) if pb else f'{W}x{H} : aucun problème ({n[0]} captures dans {OUT})')
sys.exit(1 if pb else 0)
