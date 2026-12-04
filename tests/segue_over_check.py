"""Segue 1.6: Over the last – a slide that lands on the slide before, which stays beneath it – and the Media list's drop line.

    python3 tests/segue_over_check.py            Chromium, then WebKit if Playwright has it

Steve, 3 Dec: "could I also make it smaller than the canvas – and then what is below is shown underneath it. if its a
film, it continues playing whilst the new ones are on screen … possibly an override where it continues beyond the
selected section"; and, on doing it with a layer on the slide above, duplicated, its copy's layer deleted: "a bit fussy".
Also: "when dragging cards / layers … it picks up fine, but does not indicate where it will be placed."
"""
import os, sys, time, json, base64, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serve import start

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'segue-over'); os.makedirs(OUT, exist_ok=True)
RED, BLUE, GREEN = (os.path.join(OUT, n + '.png') for n in ('red', 'blue', 'green'))
Image.new('RGB', (1080, 1350), (220, 40, 40)).save(RED); Image.new('RGB', (1080, 1350), (40, 60, 220)).save(BLUE)
Image.new('RGB', (1080, 1350), (40, 180, 80)).save(GREEN)
CLIP = os.path.join(OUT, 'grey.mp4')   # a clip that gets lighter as it plays: how light says where in it a frame is
if not os.path.exists(CLIP):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', "color=c=black:s=320x400:r=25:d=6,geq=r='N*1.5':g='N*1.5':b='N*1.5'",
                    '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-g', '25', CLIP], check=True)
results = []
def check(name, ok, detail=''):
    results.append((ok, name, detail)); print(('PASS ' if ok else 'FAIL ') + name + (f' – {detail}' if detail else ''))

url = start() + 'docs/segue/index.html'
SCENE = """(t,S2)=>{const E=segue.E,S=Object.assign({},segue.S,S2||{}),[W,H]=E.canvasSize(S);return E.scene(S,segue.items,document.createElement('canvas').getContext('2d'),{},W,H,t)}"""
def run(p, name):
    try: b = getattr(p, name).launch(**({'args': ['--autoplay-policy=no-user-gesture-required']} if name == 'chromium' else {}))
    except Exception as e: print(f'(no {name}: {e.__class__.__name__})'); return
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('segue:pinned',JSON.stringify(['media']))}catch(e){}")
    pg.goto(url); time.sleep(1.5)
    tag = f'[{name}] '
    def fresh(files, setup=''):
        pg.evaluate("segue.items.splice(0);segue.refresh()"); time.sleep(.2)
        pg.set_input_files('#mediafile', files); pg.wait_for_function(f'segue.items.length>={len(files)}'); time.sleep(.8)
        pg.evaluate("segue.applyPreset('Straight cuts');" + setup + ";segue.refresh();segue.setPlaying(false)"); time.sleep(.4)
    def box(): return pg.evaluate("(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    def px(fx, fy): return pg.evaluate(f"(()=>{{const c=document.querySelector('#cv'),d=c.getContext('2d').getImageData(Math.round(c.width*{fx}),Math.round(c.height*{fy}),1,1).data;return [d[0],d[1],d[2]]}})()")
    near = lambda a, b: all(abs(x - y) < 30 for x, y in zip(a, b))
    def drag(x0, y0, x1, y1):
        pg.mouse.move(x0, y0); pg.mouse.down()
        for k in range(1, 11): pg.mouse.move(x0 + (x1 - x0) * k / 10, y0 + (y1 - y0) * k / 10)
        pg.mouse.up(); time.sleep(.5)
    hold = lambda s: pg.evaluate(f"(()=>{{const h=segue.E.plan(segue.S,segue.items).segs.find(g=>g.k==='hold'&&g.s==={s});return [h.t0,h.t1]}})()")

    # ---- on the canvas: drag a corner in, and the slide before shows round it ----
    fresh([RED, BLUE, GREEN])
    a, z = hold(1); pg.evaluate(f"segue.setClock({(a + z) / 2})"); time.sleep(.5)
    L, T, W, H = box(); pg.mouse.click(L + W / 2, T + H / 2); time.sleep(.3)
    drag(L + W - 3, T + H - 3, L + W * .7, T + H * .7)
    st = pg.evaluate("[segue.items[1].zm,segue.items[1].join]")
    check(tag + 'A corner dragged in makes the picture smaller than the frame – no stop at 100%', st[0] < 60, str(st[0]))
    check(tag + '…and the slide sits Over the last, by itself', st[1] == 'over', str(st[1]))
    check(tag + '…saying so', 'now shows over red.png' in pg.evaluate("document.querySelector('#toast').textContent"), pg.evaluate("document.querySelector('#toast').textContent"))
    check(tag + 'The slide before shows round it; the picture in the middle', near(px(.05, .05), (220, 40, 40)) and near(px(.5, .5), (40, 60, 220)), f'{px(.05, .05)} {px(.5, .5)}')
    time.sleep(.4); check(tag + 'One Undo takes back both', pg.evaluate("document.querySelector('#undoBtn').dataset.tip").startswith('Undo Over the last – blue'), pg.evaluate("document.querySelector('#undoBtn').dataset.tip"))
    pg.evaluate("segue.undo&&0"); pg.keyboard.press('Meta+z' if sys.platform == 'darwin' else 'Control+z'); time.sleep(.4)
    check(tag + '…the size and the switch', pg.evaluate("[+(segue.items[1].zm||100),segue.items[1].join||'own']") in ([100, 'own'], [100, None]), str(pg.evaluate("[segue.items[1].zm,segue.items[1].join]")))
    pg.keyboard.press('Control+Shift+z'); time.sleep(.4); pg.mouse.click(L + W / 2, T + H / 2); time.sleep(.3)
    check(tag + 'The guide says it’s the picture you hold now', 'click beside it' in pg.evaluate("document.querySelector('#selHint').textContent"), pg.evaluate("document.querySelector('#selHint').textContent"))
    # its own handles: a drag moves it, a corner sizes it about its middle
    g = pg.evaluate("(()=>{const c=document.querySelector('#cv').getBoundingClientRect(),[W]=segue.E.canvasSize(segue.S),k=c.width/W,o=segue.cur.ops.find(o=>o.item===segue.items[1]),it=o.item,fr=o.rect,s=Math.max(fr.w/it.w,fr.h/it.h)*it.zm/100,w=it.w*s,h=it.h*s;return [c.left+(fr.x+fr.w/2)*k,c.top+(fr.y+fr.h/2)*k,w*k,h*k]})()")
    cx, cy, w, h = g
    drag(cx, cy, cx - 60, cy - 40)
    check(tag + 'A drag moves the smaller picture inside the frame', pg.evaluate("segue.items[1].px") != 0 and pg.evaluate("segue.items[1].py") != 0, str(pg.evaluate("[segue.items[1].px,segue.items[1].py]")))
    mid0 = pg.evaluate("(()=>{const o=segue.cur.ops.find(o=>o.item===segue.items[1]),it=o.item,fr=o.rect,s=Math.max(fr.w/it.w,fr.h/it.h)*it.zm/100,sx=(it.w*s-fr.w)/2,sy=(it.h*s-fr.h)/2;return [fr.x+fr.w/2+it.px/100*sx,fr.y+fr.h/2+it.py/100*sy]})()")
    z0 = pg.evaluate("segue.items[1].zm"); cx, cy = cx - 60, cy - 40
    drag(cx + w / 2, cy + h / 2, cx + w / 2 + 50, cy + h / 2 + 60)
    mid1 = pg.evaluate("(()=>{const o=segue.cur.ops.find(o=>o.item===segue.items[1]),it=o.item,fr=o.rect,s=Math.max(fr.w/it.w,fr.h/it.h)*it.zm/100,sx=(it.w*s-fr.w)/2,sy=(it.h*s-fr.h)/2;return [fr.x+fr.w/2+it.px/100*sx,fr.y+fr.h/2+it.py/100*sy]})()")
    check(tag + 'Its own corner sizes it, keeping its middle where it is', pg.evaluate("segue.items[1].zm") > z0 and abs(mid1[0] - mid0[0]) < 3 and abs(mid1[1] - mid0[1]) < 3, f"{z0} → {pg.evaluate('segue.items[1].zm')}, {mid0} → {mid1}")
    pg.mouse.click(L + W * .04, T + H * .04); time.sleep(.3)
    check(tag + 'A click beside it picks the slide beneath', pg.evaluate("(segue.items.find(i=>i.id===segue.sel)||{}).name") == 'red.png', str(pg.evaluate("(segue.items.find(i=>i.id===segue.sel)||{}).name")))
    a, z = hold(2); pg.evaluate(f"segue.setClock({(a + z) / 2})"); time.sleep(.4)
    check(tag + 'A slide that isn’t over the last covers the lot', near(px(.05, .05), (40, 180, 80)) and near(px(.5, .5), (40, 180, 80)), str(px(.05, .05)))
    # the row says so, and switching it off brings the background back round it
    check(tag + 'Its row in Media says Over the last', 'Over the last' in pg.evaluate("document.querySelectorAll('.media-list .slot')[1].querySelector('.slot-meta').textContent"))
    pg.locator('.media-list .slot').nth(1).locator('.slot-main').click(); time.sleep(.4)
    # 1.7: one choice, Shows – After it, Over it, With it – in place of two switches
    sw = pg.locator('.media-list .slot.open .seg .pill', has_text='Over it')
    check(tag + 'The row’s Shows says Over it', sw.count() == 1 and sw.get_attribute('aria-pressed') == 'true')
    pg.locator('.media-list .slot.open .seg .pill', has_text='After it').click(); time.sleep(.3); a, z = hold(1); pg.evaluate(f"segue.setClock({(a + z) / 2})"); time.sleep(.4)
    bg = pg.evaluate("segue.S.bg")
    check(tag + 'After it: the background shows round it, not the slide before', not near(px(.05, .05), (220, 40, 40)), f'{px(.05, .05)} (bg {bg})')

    # ---- the engine: a clip beneath plays on, loops or holds; what's beneath stays put as the next arrives ----
    fresh([CLIP, BLUE, GREEN], "segue.items[0].end=1;segue.items[0].hold=1;segue.items[1].join='over';segue.items[1].zm=50;segue.items[1].hold=2")
    def times(mode):
        pg.evaluate(f"segue.items[0].under={json.dumps(mode)}")
        return pg.evaluate(f"""(()=>{{const sc={SCENE},out=[];for(let q=0;q<=10;q++){{const o=sc(1+q*.2).ops.find(o=>o.item===segue.items[0]);out.push(o?+o.time.toFixed(2):null);}}return out;}})()""")
    on, lp, hd = times(None), times('loop'), times('hold')
    check(tag + 'Beneath, a clip plays on from Out, not back to In', on[:6] == [1, 1.2, 1.4, 1.6, 1.8, 2], str(on))
    check(tag + 'Loops: In to Out, round', lp[:6] == [0, .2, .4, .6, .8, 0], str(lp))
    check(tag + 'Holds: the frame it was on', len(set(hd[:10])) == 1, str(hd))
    for how in ['slide', 'stack', 'fade', 'zoom', 'wipe', 'open', 'through', 'focus', 'dip', 'cut']:
        pg.evaluate(f"segue.items[1].arrive='{how}'")
        r = pg.evaluate(f"""(()=>{{const S2={{dur:.6}},P=segue.E.plan(Object.assign({{}},segue.S,S2),segue.items),g=P.segs.find(g=>g.k==='move'&&g.to===1),o=({SCENE})((g.t0+g.t1)/2,S2).ops.find(o=>o.item===segue.items[0]);return o?[o.rect.x,o.rect.y,o.alpha,!!o.clip]:null}})()""")
        if not (r and r[0] == 0 and r[1] == 0 and r[2] == 1 and not r[3]): check(tag + f'Arriving by {how}, what’s beneath stays put', False, str(r)); break
    else: check(tag + 'Arriving by any transition, what’s beneath stays put', True)
    pg.evaluate("segue.items[1].arrive='default';segue.items[2].arrive='slide'")
    r = pg.evaluate(f"""(()=>{{const S2={{dur:.6}},P=segue.E.plan(Object.assign({{}},segue.S,S2),segue.items),g=P.segs.find(g=>g.k==='move'&&g.to===2),ops=({SCENE})((g.t0+g.t1)/2,S2).ops;return ops.map(o=>[o.item.name,Math.round(o.rect.y)])}})()""")
    check(tag + 'A slide that isn’t over the last takes the whole stack off together', r[0][1] == r[1][1] and r[0][1] != 0 and r[0][0] == 'grey.mp4', str(r))
    pg.locator('.media-list .slot').nth(0).locator('.slot-main').click(); time.sleep(.4)
    tm = pg.locator('.media-list .slot.open .fold-head', has_text='Timing')
    if tm.count() and pg.evaluate("!document.querySelector('.media-list .slot.open select[id^=i_under_]')"): tm.first.click(); time.sleep(.3)
    check(tag + 'The clip’s row has Beneath: Plays on, Loops, Holds', pg.evaluate("(()=>{const s=document.querySelector('.media-list .slot.open select[id^=i_under_]');return s?[...s.options].map(o=>o.text).join('/'):''})()") == 'Plays on/Loops/Holds')

    # ---- an MP4 with the clip beneath: it goes on getting lighter past Out ----
    if name == 'chromium':
        pg.evaluate("segue.items[0].under='on';segue.set('cSize','custom');segue.set('cW',320);segue.set('cH',400);segue.set('xFps',25);segue.refresh()"); time.sleep(.4)
        data = pg.evaluate("""async ()=>{try{const b=await segue.makeMP4(()=>{});const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);}catch(e){return 'ERR '+e.message;}}""")
        if data.startswith('ERR'): check(tag + 'The MP4 with a clip beneath', False, data)
        else:
            path = os.path.join(OUT, 'over.mp4'); open(path, 'wb').write(base64.b64decode(data))
            fr = os.path.join(OUT, 'fr'); subprocess.run(['rm', '-rf', fr]); os.makedirs(fr)
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, os.path.join(fr, '%03d.png')], check=True)
            lv = [Image.open(os.path.join(fr, f)).convert('RGB').getpixel((6, 6))[0] for f in sorted(os.listdir(fr))]
            # 1.2 s to 2.9 s: under the blue slide, past the clip's Out at 1 s. Read through a median of five: headless
            # Chromium's software decoder here hands back the odd stray frame after a seek, with or without 1.6
            med = [sorted(lv[i - 2:i + 3])[2] for i in range(2, len(lv) - 2)]; beneath = med[28:71]
            check(tag + 'In the MP4 the clip beneath plays on past Out (lighter all the way)', beneath[-1] > lv[24] + 15 and all(beneath[i + 5] >= beneath[i] for i in range(len(beneath) - 5)), f'{lv[24]} at Out, {beneath[0]} … {beneath[-1]}')
            centre = Image.open(os.path.join(fr, sorted(os.listdir(fr))[50])).convert('RGB').getpixel((160, 200))
            check(tag + '…with the smaller slide over it', near(centre, (40, 60, 220)), str(centre))

    # ---- the Media list: where a row will land is shown, and it lands there ----
    fresh([RED, BLUE, GREEN, CLIP])
    def lift(i, to, off):
        rows = pg.locator('.media-list .slot .slot-top'); a = rows.nth(i).bounding_box(); c = rows.nth(to).bounding_box()
        x, y0 = a['x'] + a['width'] / 2, a['y'] + a['height'] / 2; y1 = c['y'] + c['height'] / 2 + off
        pg.mouse.move(x, y0); pg.mouse.down()
        for k in range(1, 15): pg.mouse.move(x, y0 + (y1 - y0) * k / 14); time.sleep(.02)
        for j in range(4): pg.mouse.move(x, y1 + (j % 2)); time.sleep(.12)
        line = pg.evaluate("(()=>{const r=document.querySelector('.media-list .slot.over');if(!r)return null;const s=getComputedStyle(r,'::after'),b=r.getBoundingClientRect(),i=[...r.parentNode.querySelectorAll('.slot')].indexOf(r);return [i,r.classList.contains('below'),s.content!=='none'&&s.content!=='normal',getComputedStyle(r).contentVisibility]})()")
        pg.mouse.up(); time.sleep(.4); pg.mouse.click(5, 5); time.sleep(.2)   # Playwright's WebKit closes a drag only on the next press
        return line, pg.evaluate("segue.items.map(i=>i.name)")
    line, order = lift(0, 2, 12)
    check(tag + 'Dragging a row down: a line below the row it’s over', bool(line) and line[0] == 2 and line[1] and line[2] and line[3] != 'auto', str(line))
    check(tag + '…and it lands there', order == ['blue.png', 'green.png', 'red.png', 'grey.mp4'], str(order))
    line, order = lift(3, 1, -12)
    check(tag + 'Dragging a row up: a line above the row it’s over', bool(line) and line[0] == 1 and not line[1], str(line))
    check(tag + '…and it lands there', order == ['blue.png', 'grey.mp4', 'green.png', 'red.png'], str(order))
    line, order = lift(1, 1, 0)
    check(tag + 'Over where it already is: no line, nothing moves', line is None and order == ['blue.png', 'grey.mp4', 'green.png', 'red.png'], f'{line} {order}')

    check(tag + 'No page errors', not errs, '; '.join(errs[:3]))
    b.close()

with sync_playwright() as p:
    run(p, 'chromium'); run(p, 'webkit')   # each where this Playwright has it (WebKit here: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwb)
fails = [r for r in results if not r[0]]
print(f'\n{len(results) - len(fails)} of {len(results)} passed')
sys.exit(1 if fails else 0)
