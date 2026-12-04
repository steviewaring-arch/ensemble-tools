"""Segue 1.7: the timeline, the picture's outline past the canvas, and piece cards that are easier to find your way round.

    python3 tests/segue_17_check.py            Chromium, then WebKit if Playwright has it

Steve, 4 Dec: "the timeline bars have gone … a good place to see where pacing was happening"; "see the size of the image
or video as a key line on the outside of the artboard, so I can grab it equally, centering from a center point"; "i cannot
tell the different between 'layer on above' and 'over the last'"; "if we get the crop, zoom etc right on the canvas, no
need to have visible on each of the expanded media card options"; "simple pan up down left right with inertia / or
movement types (and the amount)"; "either called crop or position, depending. unify this"; and the suggestions he asked
for in full – several pieces at once, copy and paste settings, finding a piece, a dot where a piece has its own settings.
"""
import os, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serve import start

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'segue-17'); os.makedirs(OUT, exist_ok=True)
PICS = []
for i in range(90):
    f = os.path.join(OUT, f'p{i:02d}.png')
    if not os.path.exists(f): Image.new('RGB', (400, 500), ((i * 37) % 255, (i * 91) % 255, (i * 53) % 255)).save(f)
    PICS.append(f)
LAND = os.path.join(OUT, 'land.png'); Image.new('RGB', (1500, 1000), (200, 90, 40)).save(LAND)
results = []
def check(name, ok, detail=''):
    results.append((ok, name, detail)); print(('PASS ' if ok else 'FAIL ') + name + (f' – {detail}' if detail else ''))

url = start() + 'docs/segue/index.html'
def run(p, name):
    try: b = getattr(p, name).launch()
    except Exception as e: print(f'(no {name}: {e.__class__.__name__})'); return
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("try{localStorage.setItem('segue:pinned',JSON.stringify(['media']))}catch(e){}")
    pg.goto(url); time.sleep(1.5)
    tag = f'[{name}] '; MOD = 'Meta' if name == 'webkit' else 'Control'
    def fresh(files, setup=''):
        pg.evaluate("segue.items.splice(0);segue.refresh()"); time.sleep(.2)
        pg.set_input_files('#mediafile', files); pg.wait_for_function(f'segue.items.length>={len(files)}', timeout=120000); time.sleep(.8)
        pg.evaluate("segue.applyPreset('Straight cuts');" + setup + ";segue.refresh();segue.setPlaying(false)"); time.sleep(.5)

    # ---- the timeline ----
    fresh(PICS)
    tl = pg.locator('#timeline').bounding_box(); cv = pg.locator('#cv').bounding_box()
    check(tag + 'The timeline runs the width of the stage, under the canvas', tl['width'] > 900 and tl['y'] >= cv['y'] + cv['height'], f"{tl['width']:.0f} wide at {tl['y']:.0f}, canvas ends {cv['y'] + cv['height']:.0f}")
    n = pg.evaluate("[document.querySelectorAll('#ticks i').length,segue.plan().segs.filter(g=>g.k==='hold').length]")
    check(tag + 'A line at every cut – 90 of them, where it used to go blank past 80', n[0] == n[1] == 90, str(n))
    pg.evaluate("segue.set('beat',true)"); time.sleep(.4)
    n = pg.evaluate("[document.querySelectorAll('#bars i').length,document.querySelectorAll('#ticks i').length,document.querySelectorAll('#bars i.ph').length]")
    check(tag + 'With the beat on: the bars as notches, the cuts still there, every fourth bar stronger', n[0] > 5 and n[1] == 90 and n[2] >= n[0] // 4, str(n))
    pg.evaluate("segue.set('beat',false)"); time.sleep(.3)
    pg.mouse.move(tl['x'] + tl['width'] * .3, tl['y'] + tl['height'] / 2); time.sleep(.3)
    lab = pg.evaluate("[!document.querySelector('#tlAt').hidden,document.querySelector('#tlAt').textContent,!!document.querySelector('#tlAt .tl-th canvas')]")
    check(tag + 'Over the timeline: which slide is there, with its thumbnail, and when', lab[0] and lab[1].startswith('p') and ' · ' in lab[1] and lab[2], str(lab))
    pg.mouse.dblclick(tl['x'] + tl['width'] * .3, tl['y'] + tl['height'] / 2); time.sleep(.5)
    got = pg.evaluate("[(segue.items.find(i=>i.id===segue.sel)||{}).name,(document.querySelector('.media-list .slot.open .slot-name')||{}).textContent]")
    check(tag + 'A double-click there picks that slide and opens its row', got[0] and got[1] and got[1].startswith(got[0]) and got[0] in lab[1], f'{got} / {lab[1]}')
    sel = pg.evaluate("(()=>{const i=document.querySelector('#tlSel i');return i?[parseFloat(i.style.left),parseFloat(i.style.width)]:null})()")
    check(tag + 'The piece you’ve got is outlined on the timeline, where it is', bool(sel) and 25 < sel[0] < 32 and sel[1] > 0, str(sel))

    # ---- the picture's outline past the canvas, and its own handles ----
    fresh([LAND], "segue.items[0].zm=80")
    L, T, W, H = pg.evaluate("(()=>{const r=document.querySelector('#cv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    pg.mouse.click(L + W / 2, T + H / 2); time.sleep(.5)
    pic = lambda: pg.evaluate("(()=>{const r=document.querySelector('#cv').getBoundingClientRect(),[W]=segue.E.canvasSize(segue.S),k=r.width/W,o=segue.cur.ops[0],it=o.item,fr=o.rect,s=Math.max(fr.w/it.w,fr.h/it.h)*(+it.zm||100)/100,sx=(it.w*s-fr.w)/2,sy=(it.h*s-fr.h)/2;return [r.left+(fr.x+fr.w/2+(+it.px||0)/100*sx)*k,r.top+(fr.y+fr.h/2+(+it.py||0)/100*sy)*k,it.w*s*k,it.h*s*k]})()")
    cx, cy, pw_, ph_ = pic()
    ink = pg.evaluate(f"""(()=>{{const k=document.querySelector('#keyline'),r=k.getBoundingClientRect(),d=devicePixelRatio||1,x=k.getContext('2d');
        const at=(sx,sy)=>x.getImageData(Math.round((sx-r.left)*d),Math.round((sy-r.top)*d),1,1).data[3];
        return [at({cx + pw_ / 2},{cy}),at({cx - pw_ / 2 + 30},{cy - ph_ / 2}),at({L - 30},{cy + 40})]}})()""")
    check(tag + 'Its outline is drawn past the canvas, on the pasteboard – a handle at its side, the line along its top', ink[0] > 0 and ink[1] > 0 and ink[2] == 0, str(ink))
    z0 = pg.evaluate("segue.items[0].zm"); pg.mouse.move(cx + pw_ / 2, cy); pg.mouse.down(); pg.mouse.move(cx + pw_ / 2 + 50, cy, steps=6); pg.mouse.up(); time.sleep(.4)
    after = pg.evaluate("[segue.items[0].zm,segue.items[0].px||0,segue.items[0].py||0]")
    check(tag + 'Its side, out on the pasteboard, sizes it from its middle', after[0] > z0 and after[1] == 0 and after[2] == 0, f'{z0} → {after}')
    pg.evaluate("segue.togglePreview&&0"); pg.keyboard.press('Escape'); time.sleep(.2)

    # ---- a piece's card: Shows, Timing, Movement, Place – one name each ----
    fresh(PICS[:5] + [LAND])
    rows = lambda: pg.locator('.media-list .slot')
    rows().nth(1).locator('.slot-main').click(); time.sleep(.4)
    heads = pg.evaluate("[...document.querySelectorAll('.media-list .slot.open .fold-head')].map(h=>h.firstChild.textContent+(h.getAttribute('aria-expanded')==='true'?'+':''))")
    seg = pg.evaluate("[...document.querySelectorAll('.media-list .slot.open .seg[aria-label=Shows] .pill')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':''))")
    check(tag + 'One choice, Shows: After it, Over it, With it', seg == ['After it*', 'Over it', 'With it'], str(seg))
    # 1.8: its time sits in the card itself, not a group (Steve, 4 Dec)
    check(tag + 'Then Movement, Place, Look – all shut on a fresh piece, no Crop or Position', heads == ['Movement', 'Place', 'Look'], str(heads))
    pg.locator('.media-list .slot.open .seg .pill', has_text='With it').click(); time.sleep(.4)
    w = pg.evaluate("[segue.items[1].join,(document.querySelector('.media-list .slot.open .slot-det>.hint')||{}).textContent,[...document.querySelectorAll('.media-list .slot.open .fold-head')].map(h=>h.firstChild.textContent)]")
    check(tag + 'With it: a layer – the line says so, and Place holds Order and Fit too', w[0] == 'on' and w[1].startswith('Part of p00.png') and w[2] == ['Place', 'Look'], str(w))
    pg.locator('.media-list .slot.open .seg .pill', has_text='Over it').click(); time.sleep(.4)
    check(tag + 'Over it: its own slide, landing on the one before', pg.evaluate("segue.items[1].join") == 'over' and 'stays beneath' in pg.evaluate("document.querySelector('.media-list .slot.open .slot-det>.hint').textContent"))
    # movement: its own pan, amount and feel – and the group opens by itself once it's set
    pg.evaluate("Object.assign(segue.items[2],{moves:'left',mvAmt:10,mvFeel:'glide'});segue.refresh()"); time.sleep(.2)
    mv = pg.evaluate("""(()=>{const E=segue.E,S=segue.S,P=E.plan(S,segue.items),it=segue.items[2],s=E.slidesOf(segue.items).bases.indexOf(it),a=P.arrive[s],g=P.gone[s],
        x=t=>{const o=E.scene(S,segue.items,document.createElement('canvas').getContext('2d'),{},1080,1350,t).ops.find(o=>o.item===it);return o&&o.inner?+o.inner.x.toFixed(4):null};
        return [x(a+(g-a)*.1),x(a+(g-a)*.5),x(a+(g-a)*.9)]})()""")
    check(tag + 'Pan left moves the picture left while it’s on – Glides, quick then easing', mv[0] > mv[1] > mv[2] and (mv[0] - mv[1]) > (mv[1] - mv[2]), str(mv))
    pg.evaluate("Object.assign(segue.items[2],{mvFeel:'steady'});segue.refresh()"); time.sleep(.2)
    mv2 = pg.evaluate("""(()=>{const E=segue.E,S=segue.S,P=E.plan(S,segue.items),it=segue.items[2],s=E.slidesOf(segue.items).bases.indexOf(it),a=P.arrive[s],g=P.gone[s],
        x=t=>{const o=E.scene(S,segue.items,document.createElement('canvas').getContext('2d'),{},1080,1350,t).ops.find(o=>o.item===it);return +o.inner.x.toFixed(4)};
        return [x(a+(g-a)*.1),x(a+(g-a)*.5),x(a+(g-a)*.9)]})()""")
    check(tag + '…Steady: the same speed all the way', abs((mv2[0] - mv2[1]) - (mv2[1] - mv2[2])) < 1e-3 and abs(mv2[0] - mv2[2] - .08) < .005, str(mv2))
    pg.evaluate("Object.assign(segue.items[2],{moves:'up'});segue.refresh()"); time.sleep(.2)
    up = pg.evaluate("""(()=>{const E=segue.E,S=segue.S,P=E.plan(S,segue.items),it=segue.items[2],s=E.slidesOf(segue.items).bases.indexOf(it),a=P.arrive[s],g=P.gone[s],
        o=t=>E.scene(S,segue.items,document.createElement('canvas').getContext('2d'),{},1080,1350,t).ops.find(o=>o.item===it).inner;return [o(a+(g-a)*.1).y,o(a+(g-a)*.9).y,o(a+(g-a)*.5).x]})()""")
    check(tag + 'Pan up goes up', up[0] > up[1] and up[2] == 0, str(up))
    rows().nth(2).locator('.slot-main').click(); time.sleep(.4)
    heads = pg.evaluate("[...document.querySelectorAll('.media-list .slot.open .fold-head')].map(h=>h.firstChild.textContent+(h.getAttribute('aria-expanded')==='true'?'+':''))")
    lbl = pg.evaluate("[...document.querySelectorAll('.media-list .slot.open .ctl label')].map(l=>l.textContent)")
    check(tag + 'A piece with its own movement: Movement open by itself – Type, Amount, Feel', 'Movement+' in heads and all(x in lbl for x in ('Type', 'Amount', 'Feel')), f'{heads} {lbl}')

    # ---- several at once, copy and paste, the finder, the dots ----
    fresh(PICS[:14])
    rows().nth(2).locator('.slot-main').click(); time.sleep(.3)
    rows().nth(6).locator('.slot-main').click(modifiers=['Shift']); time.sleep(.4)
    check(tag + 'Shift-click picks every row between', pg.evaluate("document.querySelectorAll('.media-list .slot.picked').length") == 5 and pg.evaluate("document.querySelector('.mp-n').textContent") == '5 pieces picked')
    pg.select_option('#mp_Transition', 'fade'); time.sleep(.3)
    t = pg.evaluate("segue.items.map(i=>i.arrive||'-')")
    check(tag + 'A Transition set once is on all five', t[2:7] == ['fade'] * 5 and t[1] in ('-', 'default') and t[7] in ('-', 'default'), str(t))
    check(tag + '…as one step to undo', pg.evaluate("document.querySelector('#undoBtn').dataset.tip").startswith('Undo Transition – 5 pieces'), pg.evaluate("document.querySelector('#undoBtn').dataset.tip"))
    pg.keyboard.press(f'{MOD}+z'); time.sleep(.3)
    check(tag + '…and it all comes back', all(x in ('-', 'default') for x in pg.evaluate("segue.items.map(i=>i.arrive||'-')")))
    rows().nth(9).locator('.slot-main').click(modifiers=[MOD]); time.sleep(.3)
    check(tag + f'{MOD}-click adds one more', pg.evaluate("document.querySelectorAll('.media-list .slot.picked').length") == 6)
    pg.locator('.media-picked button', has_text='Done').click(); time.sleep(.3)
    pg.evaluate("Object.assign(segue.items[0],{moves:'right',mvFeel:'smooth',blend:'multiply'});segue.refresh()"); time.sleep(.2)
    rows().nth(0).locator('.slot-main').click(); time.sleep(.4)
    pg.locator('.media-list .slot.open button', has_text='Copy settings').click(); time.sleep(.3)
    rows().nth(11).locator('.slot-main').click(); time.sleep(.4)
    pg.locator('.media-list .slot.open button', has_text='Paste').click(); time.sleep(.3)
    check(tag + 'Copy settings on one, Paste on another', pg.evaluate("[segue.items[11].moves,segue.items[11].mvFeel,segue.items[11].blend]") == ['right', 'smooth', 'multiply'])
    rows().nth(12).locator('.slot-main').click(modifiers=[MOD]); rows().nth(13).locator('.slot-main').click(modifiers=[MOD]); time.sleep(.3)
    pg.locator('.media-picked button', has_text='Paste').click(); time.sleep(.3)
    check(tag + '…or on several picked', pg.evaluate("segue.items.slice(11).map(i=>i.moves).join()") == 'right,right,right')
    pg.locator('.media-picked button', has_text='Done').click(); time.sleep(.3)
    dots = pg.evaluate("[...document.querySelectorAll('.media-list .slot')].map((r,i)=>r.querySelector('.slot-top').classList.contains('chg')?i:-1).filter(i=>i>=0)")
    check(tag + 'A dot by each piece with settings of its own', dots == [0, 11, 12, 13], str(dots))
    pg.locator('.media-find .pill', has_text='Changed').click(); time.sleep(.3)
    check(tag + 'Changed: only those', pg.evaluate("document.querySelectorAll('.media-list .slot').length") == 4)
    pg.locator('.media-find .pill', has_text='Changed').click(); pg.fill('#mediaFind', 'p1'); time.sleep(.3)
    check(tag + 'Find by name, and the field keeps the typing', pg.evaluate("document.querySelectorAll('.media-list .slot').length") == 4 and pg.evaluate("document.activeElement.id") == 'mediaFind')
    pg.fill('#mediaFind', ''); time.sleep(.3)

    # ---- where you are in the panel ----
    # (1.8: Layout is above Media now – scroll to Media itself, past its top)
    pg.evaluate("(()=>{const p=document.querySelector('#panel'),c=document.querySelector('#panel section.card[data-id=media]');p.scrollTop+=c.getBoundingClientRect().top-p.getBoundingClientRect().top+200;})()"); time.sleep(.3)
    st = pg.evaluate("(()=>{const h=[...document.querySelectorAll('.card>h2')].find(h=>h.textContent.includes('Media')),r=h.getBoundingClientRect(),p=document.querySelector('#panel').getBoundingClientRect();return [Math.round(r.top-p.top),document.elementFromPoint(r.left+30,r.top+r.height/2).closest('h2')===h]})()")
    check(tag + 'Scrolled down Media, its name stays at the top of the panel, in front', st[0] <= 24 and st[1], str(st))
    check(tag + 'No page errors', not errs, '; '.join(errs[:3]))
    b.close()

with sync_playwright() as p:
    run(p, 'chromium'); run(p, 'webkit')   # each where this Playwright has it (WebKit here: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwb)
fails = [r for r in results if not r[0]]
print(f'\n{len(results) - len(fails)} of {len(results)} passed')
sys.exit(1 if fails else 0)
