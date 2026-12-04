"""Segue 1.5.1: moving, zooming and turning a piece on the canvas, as Figma does – in Chromium and WebKit.

    python3 tests/segue_canvas_check.py            Chromium, then WebKit if Playwright has it

Steve, 3 Dec: "You still cannot adjust an image or motion piece on the artboard … The ability to move, rotate and
zoom would be good, all on canvas, sort of like figma." Found: a slide filling the canvas had no zoom on the canvas –
its corners only moved the picture – and the double-click's zoom corners were the picture's own, often off the canvas
under the panel or the bars; turning just outside a corner sat under the zoom tools and the presets at the fitted size.
Each case below drags with the mouse, as a person would.
"""
import os, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serve import start

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'segue-canvas'); os.makedirs(OUT, exist_ok=True)
PORT, LAND = os.path.join(OUT, 'port.png'), os.path.join(OUT, 'land.png')
Image.new('RGB', (800, 1000), (40, 90, 200)).save(PORT); Image.new('RGB', (1500, 1000), (200, 60, 40)).save(LAND)
results = []
def check(name, ok, detail=''):
    results.append((ok, name, detail)); print(('PASS ' if ok else 'FAIL ') + name + (f' – {detail}' if detail else ''))

url = start() + 'docs/segue/index.html'
def run(p, name):
    try: b = getattr(p, name).launch()
    except Exception as e: print(f'(no {name}: {e.__class__.__name__})'); return
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); time.sleep(1.5)
    tag = f'[{name}] '
    def box(): return pg.evaluate("(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    def drag(x0, y0, x1, y1):
        pg.mouse.move(x0, y0); pg.mouse.down()
        for k in range(1, 9): pg.mouse.move(x0 + (x1 - x0) * k / 8, y0 + (y1 - y0) * k / 8)
        pg.mouse.up(); time.sleep(.3)
    it = lambda k, i=0: pg.evaluate(f"+(segue.items[{i}].{k}||0)")
    hint = lambda: pg.evaluate("(document.querySelector('#selHint')||{}).textContent||''")
    def fresh(files, setup):
        pg.evaluate("segue.items.splice(0);segue.refresh()"); time.sleep(.2)
        pg.set_input_files('#mediafile', files); pg.wait_for_function(f'segue.items.length>={len(files)}'); time.sleep(.4)
        pg.evaluate(setup + ";segue.setPlaying(false);segue.setClock(0.1)"); time.sleep(.6)
    # a slide filling the canvas, the picture the canvas's own shape: nothing to move until it's zoomed
    fresh([PORT], "segue.applyPreset('Straight cuts')")
    L, T, W, H = box()
    pg.mouse.click(L + W / 2, T + H / 2); time.sleep(.3)
    check(tag + 'A slide filling the canvas: the guide says its corners size it, then drag', hint().startswith('Its corners size it from the middle'), hint())
    drag(L + W / 2, T + H / 2, L + W / 2 + 80, T + H / 2)
    check(tag + '…a drag with nothing to spare leaves it be', it('px') == 0 and it('zm') == 0)
    drag(L + W - 3, T + H - 3, L + W + 60, T + H + 60)
    check(tag + 'A corner dragged out zooms the picture in', it('zm') > 110, str(it('zm')))
    drag(L + W / 2, T + H / 2, L + W / 2 + 80, T + H / 2 + 40)
    check(tag + '…then a drag moves it', it('px') > 0 and it('py') > 0, f"{it('px')}, {it('py')}")
    # 1.7: the handles are the picture's own – on its outline, out past the canvas once it's bigger than the frame
    def pic():
        return pg.evaluate("(()=>{const r=document.querySelector('#cv').getBoundingClientRect(),[W]=segue.E.canvasSize(segue.S),k=r.width/W,o=segue.cur.ops.find(o=>o.item===segue.items[0]),it=o.item,fr=o.rect,s=Math.max(fr.w/it.w,fr.h/it.h)*(+it.zm||100)/100,sx=(it.w*s-fr.w)/2,sy=(it.h*s-fr.h)/2;return [r.left+(fr.x+fr.w/2+(+it.px||0)/100*sx)*k,r.top+(fr.y+fr.h/2+(+it.py||0)/100*sy)*k,it.w*s*k,it.h*s*k]})()")
    z = it('zm'); cx, cy, pw_, ph_ = pic(); drag(cx + pw_ / 2, cy, cx + pw_ / 2 + 40, cy)
    check(tag + 'Its outline’s side, out past the canvas, zooms too', it('zm') > z, f"{z} → {it('zm')}")
    pg.evaluate("segue.items[0].zm=130;segue.items[0].px=0;segue.items[0].py=0;segue.refresh()"); time.sleep(.3); pg.mouse.click(L + W / 2, T + H / 2); time.sleep(.3)
    cx, cy, pw_, ph_ = pic(); drag(cx + pw_ / 2, cy, cx + pw_ / 2 - 60, cy)
    check(tag + 'A handle out on the pasteboard works – zooming out, from the middle', 100 < it('zm') < 130 and it('px') == 0, f"{it('zm')} {it('px')}")
    drag(L + W / 2, T + 24, L + W / 2 + 120, T + 70)
    check(tag + 'The round handle turns the picture', abs(it('prot')) > 5, str(it('prot')))
    # cropping (double-click): the picture's corners are under the panel – the frame's corners and the handle still work
    fresh([LAND], "segue.applyPreset('Straight cuts')")
    pg.mouse.dblclick(L + W / 2, T + H / 2); time.sleep(.4)
    check(tag + 'Double-click: see all of the picture', hint().startswith('Drag the picture'), hint())
    cx, cy, pw_, ph_ = pic(); drag(cx, cy + ph_ / 2 - 1, cx, cy + ph_ / 2 + 50)   # its corners are past the window here
    check(tag + '…the middle of its bottom side zooms it', it('zm') > 105, str(it('zm')))
    drag(L + W / 2, T + 24, L + W / 2 + 100, T + 70)
    check(tag + '…the round handle turns it', abs(it('prot')) > 5, str(it('prot')))
    p0 = it('px'); drag(L + W / 2, T + H / 2, L + W / 2 + 90, T + H / 2)
    check(tag + '…a drag moves it', it('px') != p0, f"{p0} → {it('px')}")
    pg.keyboard.press('Escape'); time.sleep(.2)
    # As it is: the piece itself moves, sizes and turns
    fresh([PORT], "segue.applyPreset('Straight cuts');segue.set('oneFit','own');segue.set('size',60)")
    L, T, W, H = box(); r = pg.evaluate("(()=>{const c=document.querySelector('#cv'),b=c.getBoundingClientRect(),[W]=segue.E.canvasSize(segue.S),k=b.width/W,o=segue.cur.ops.find(o=>o.item);return [b.left+o.rect.x*k,b.top+o.rect.y*k,o.rect.w*k,o.rect.h*k]})()")
    x, y, w, h = r
    pg.mouse.click(x + w / 2, y + h / 2); time.sleep(.3)
    drag(x + w / 2, y + h / 2, x + w / 2 + 50, y + h / 2)
    check(tag + 'As it is: a drag moves the piece', it('ox') > 10, str(it('ox')))
    x += 50 * (it('ox') and 1)
    r = pg.evaluate("(()=>{const c=document.querySelector('#cv'),b=c.getBoundingClientRect(),[W]=segue.E.canvasSize(segue.S),k=b.width/W,o=segue.cur.ops.find(o=>o.item);return [b.left+o.rect.x*k,b.top+o.rect.y*k,o.rect.w*k,o.rect.h*k]})()"); x, y, w, h = r
    drag(x + w, y + h, x + w + 50, y + h + 50)
    check(tag + '…a corner sizes it', it('zm') > 100, str(it('zm')))
    r = pg.evaluate("(()=>{const c=document.querySelector('#cv'),b=c.getBoundingClientRect(),[W]=segue.E.canvasSize(segue.S),k=b.width/W,o=segue.cur.ops.find(o=>o.item);return [b.left+o.rect.x*k,b.top+o.rect.y*k,o.rect.w*k,o.rect.h*k]})()"); x, y, w, h = r
    drag(x + w / 2, y + 24, x + w / 2 + 90, y + 60)
    check(tag + '…the round handle turns it', abs(it('rot')) > 5, str(it('rot')))
    check(tag + 'No errors on the page', not errs, '; '.join(errs[:2]))
    b.close()

with sync_playwright() as p:
    run(p, 'chromium'); run(p, 'webkit')
fails = [r for r in results if not r[0]]
print(f'\n{len(results) - len(fails)} of {len(results)} passed')
sys.exit(1 if fails else 0)
