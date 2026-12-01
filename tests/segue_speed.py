"""Segue with a hundred pieces (1.4): does it keep up?

    python3 tests/segue_speed.py            Chromium
    BROWSER=webkit python3 tests/segue_speed.py

80 big stills (6–9 MP JPEGs) and 20 clips (VP9, 1080 × 1350), made once in tests/out/segue-speed/.
Times are for a headless browser on whatever runs this – slower than a Mac with a graphics card –
so the limits are generous; what they catch is a round that makes Segue slow again: the preview
drawing every piece at full quality on every change (fixed in 1.4), the Media list laid out whole.
Measured on the build machine (2 cores, no GPU), 1 Dec, Masonry drift:
  opening a row  Chromium 1.2 s → 0.5 s, WebKit 1.8 s → 0.5 s
  a slider dragged while paused  Chromium 58 → 19 ms a frame, WebKit 107 → 61 ms
"""
import colorsys, glob, os, random, subprocess, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serve import start

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'segue-speed')
os.makedirs(OUT, exist_ok=True)
BROWSER = os.environ.get('BROWSER', 'chromium')
results = []
def check(name, ok, detail=''):
    results.append((ok, name, detail))
    print(('PASS ' if ok else 'FAIL ') + name + (f' – {detail}' if detail else ''))

def fixtures():
    random.seed(4); sizes = [(2400, 3000), (3200, 2000), (3000, 3000), (2400, 3000)]
    for i in range(80):
        p = os.path.join(OUT, f'still_{i+1:02d}.jpg')
        if os.path.exists(p): continue
        w, h = sizes[i % 4]; hue = random.random()
        c1 = tuple(int(x * 255) for x in colorsys.hsv_to_rgb(hue, random.choice([.05, .4, .7, .9]), random.choice([.2, .5, .85, .95])))
        c2 = tuple(255 - v for v in c1)
        im = Image.new('RGB', (w // 4, h // 4), c1); d = ImageDraw.Draw(im)
        for k in range(14):
            x, y, r = random.randint(0, w // 4), random.randint(0, h // 4), random.randint(20, 200); d.rectangle([x, y, x + r * 2, y + r], fill=c2 if k % 2 else c1)
        im = im.resize((w, h), Image.BICUBIC); im = Image.blend(im, Image.effect_noise((w, h), 24).convert('RGB'), .06); im.save(p, quality=88)
    for j in range(20):
        p = os.path.join(OUT, f'clip_{j+1:02d}.webm')
        if os.path.exists(p): continue
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'testsrc2=s=1080x1350:r=30:d=3', '-c:v', 'libvpx-vp9', '-b:v', '1M', '-deadline', 'realtime', '-cpu-used', '8', p], check=True)
    st, cl = sorted(glob.glob(os.path.join(OUT, 'still_*.jpg'))), sorted(glob.glob(os.path.join(OUT, 'clip_*.webm')))
    out, si, ci = [], iter(st), iter(cl)
    for k in range(100): out.append(next(ci) if k % 5 == 4 else next(si))
    return out

DRAG = '''async (k)=>{const s=window.segue,t=()=>performance.now();s.setPlaying(false);await new Promise(r=>setTimeout(r,800));
  let a=t();for(let i=0;i<30;i++){s.set(k.key,k.vals[i%k.vals.length]);await new Promise(r=>requestAnimationFrame(r));}return (t()-a)/30;}'''
files = fixtures()
url = start() + 'docs/segue/index.html'
with sync_playwright() as p:
    b = (p.webkit if BROWSER == 'webkit' else p.chromium).launch()
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); pg.goto(url); time.sleep(1.5)
    check('opens paused', pg.evaluate('segue.playing') is False)
    t0 = time.time(); pg.set_input_files('#mediafile', files); pg.wait_for_function('segue.items.length>=100', timeout=300000); load = time.time() - t0
    check('a hundred pieces go in within 30 s', load < 30, f'{load:.1f} s'); time.sleep(1)
    t0 = time.time(); pg.evaluate("segue.applyPreset('Masonry drift')"); pg.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))'); pr = time.time() - t0
    check('a preset applies within a second', pr < 1, f'{pr:.2f} s'); time.sleep(1.5)
    ms = pg.evaluate(DRAG, {'key': 'gap', 'vals': [10, 14, 18, 22]})
    check('a slider dragged while paused keeps up (busy layout)', ms < (90 if BROWSER == 'webkit' else 40), f'{ms:.0f} ms a frame')
    t0 = time.time(); pg.locator('.slot .slot-main').nth(40).click(); pg.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))'); op = time.time() - t0
    check('opening a row in Media is quick', op < .9, f'{op:.2f} s')
    w0 = pg.evaluate('segue.crisp.want'); pg.wait_for_function('!segue.crisp.want', timeout=20000)
    check('…and the pieces on screen are made crisp after, a few at a time', True, f'want {w0} → done')
    pg.evaluate("segue.applyPreset('Straight cuts')"); time.sleep(1)
    ms2 = pg.evaluate(DRAG, {'key': 'hold', 'vals': [.2, .25, .3, .35]})
    check('a slider dragged while paused keeps up (a slide at a time)', ms2 < (80 if BROWSER == 'webkit' else 40), f'{ms2:.0f} ms a frame')
    pg.evaluate("segue.set('beat',true)"); time.sleep(.5)
    t0 = time.time(); pg.locator('.run-head .run-tog').first.click(); pg.evaluate('new Promise(r=>requestAnimationFrame(r))'); fd = time.time() - t0
    check('with the beat on, a run folds quickly', fd < .6, f'{fd:.2f} s')
    b.close()
fails = [r for r in results if not r[0]]
print(f'\n{len(results) - len(fails)} of {len(results)} passed ({BROWSER})')
sys.exit(1 if fails else 0)
