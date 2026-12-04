"""Segue 1.8: tidier piece cards, a clearer choice, Captions in the locker, Overlay that greys what does nothing, the
bottom line at set widths, a deeper timeline, and Sort by colour that can go back.

    python3 tests/segue_18_check.py            Chromium, then WebKit if Playwright has it

Steve, 4 Dec: "I think these should be visible in the card, with the others in their drop downs"; "make the space above
and below the dropdown elements (i.e movement) the same, not more space below"; "the active state needs to be more
obvious … the white chip 'moves' left and right when selected"; "See on image 3 the error on the clipping of the white
module above with grey"; "layout above media makes sense yes"; "Lets omit captions for the moment – log it and keep it in
the locker"; "if options have no effect, they should either hid, or be greyed out"; "presets tab can be same width as …
the expanded menu, the same with the 'saved' element … Same with play and export too"; "the timeline can be a little bit
deeper"; "cut the text … the bottom of the list, and add as a tooltip (?)"; Sort by colour "should show (as set, then the
other colours sorting options). Be nice to revert back to the original if required in a click".
"""
import os, sys, time, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serve import start

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'segue-18'); os.makedirs(OUT, exist_ok=True)
COLS = [(20, 20, 20), (230, 60, 40), (40, 160, 70), (240, 220, 60), (60, 80, 220), (200, 200, 200)]
PICS = []
for i, c in enumerate(COLS):
    f = os.path.join(OUT, f'c{i}.png')
    if not os.path.exists(f): Image.new('RGB', (400, 500), c).save(f)
    PICS.append(f)
CLIP = os.path.join(OUT, 'clip6.mp4')
if not os.path.exists(CLIP):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x336699:s=320x400:r=25:d=6', '-pix_fmt', 'yuv420p', CLIP], check=True)
results = []
def check(name, ok, detail=''):
    results.append((ok, name, detail)); print(('PASS ' if ok else 'FAIL ') + name + (f' – {detail}' if detail else ''))

url = start() + 'docs/segue/index.html'
def run(p, name):
    try: b = getattr(p, name).launch()
    except Exception as e: print(f'(no {name}: {e.__class__.__name__})'); return
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    # an older Segue's saved settings with captions on: they stay off now
    ctx.add_init_script("try{if(!localStorage.getItem('segue:settings'))localStorage.setItem('segue:settings',JSON.stringify({capOn:true,capWhere:'fixed'}))}catch(e){}")
    # every section kept open with its pin (one at a time is segue_beat_check's)
    ctx.add_init_script("try{if(!localStorage.getItem('segue:pinned'))localStorage.setItem('segue:pinned',JSON.stringify(['canvas','layout','media','beat','motion','overlay']))}catch(e){}")
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); time.sleep(1.5)
    tag = f'[{name}] '; MOD = 'Meta' if name == 'webkit' else 'Control'
    pg.set_input_files('#mediafile', PICS); pg.wait_for_function('segue.items.length>=6'); time.sleep(1)

    # ---- the panel: Layout before Media; Captions in the locker ----
    ids = pg.evaluate("[...document.querySelectorAll('#panel>section.card')].map(c=>c.dataset.id).join()")
    cap = pg.evaluate("""(()=>{const a=segue.S.capOn;segue.applyPreset({name:'t',s:{capOn:true,layout:'one'}});const b=segue.S.capOn;segue.applyPreset('Straight cuts');return [a,b];})()""")
    check(tag + 'Layout comes before Media; Captions are in the locker – no card, and off from saved settings and from a preset',
          ids.startswith('canvas,layout,media') and 'captions' not in ids and cap == [False, False], f'{ids} {cap}')

    # ---- a piece's card: its time in the card, the groups evenly spaced, the choice clear ----
    pg.evaluate("segue.applyPreset('Straight cuts');segue.items.forEach(i=>i.join='own');segue.refresh()"); time.sleep(.3)
    row = pg.locator('.media-list .slot').nth(1); row.locator('.slot-main').click(); time.sleep(.5)
    card = row.evaluate("""e=>{const d=e.querySelector('.slot-det'),heads=[...d.querySelectorAll(':scope>.det-fold>.fold-head')],direct=[...d.querySelectorAll(':scope>.ctl')].map(x=>(x.querySelector('label,.ctl-head>span')||{}).textContent);
      const sp=heads.map(h=>{const f=h.parentNode,t=h.querySelector('span').getBoundingClientRect(),ft=f.getBoundingClientRect().top,nx=f.nextElementSibling,nb=nx&&nx.classList.contains('det-fold')?nx.getBoundingClientRect().top:null;
        return [Math.round(t.top-ft),nb==null?null:Math.round(nb-t.bottom)];});
      const g=d.querySelector('.seg[aria-label=Shows]'),on=g.querySelector('.pill[aria-pressed=true]'),off=g.querySelector('.pill[aria-pressed=false]'),hl=g.querySelector('.hl');
      const cs=x=>getComputedStyle(x).backgroundColor;
      return {direct,heads:heads.map(h=>h.querySelector('span').textContent),sp,track:cs(g),on:cs(on),off:cs(off),hl:hl?cs(hl):null,hlOp:hl?getComputedStyle(hl).opacity:null,
        hlAt:hl?Math.abs(hl.getBoundingClientRect().left-on.getBoundingClientRect().left)<2:false};}""")
    check(tag + 'a piece’s time (On screen, Transition) sits in its card, not a group; Movement, Place and Look stay as groups',
          'On screen' in card['direct'] and 'Transition' in card['direct'] and card['heads'] == ['Movement', 'Place', 'Look'], f"{card['direct']} {card['heads']}")
    even = [s for s in card['sp'] if s[1] is not None]
    check(tag + 'a group’s name has the same room above it as below it, and no more than 14 px either side',
          even and all(abs(a - b) <= 1 and a <= 14 for a, b in even), str(card['sp']))
    tr = lambda c: c in ('rgba(0, 0, 0, 0)', 'transparent')
    check(tag + 'a choice in a row: the buttons bare on the grey, the white chip under the one picked (the house’s, not every button white)',
          tr(card['on']) and tr(card['off']) and not tr(card['track']) and card['hl'] not in (None, card['track']) and card['hlOp'] == '1' and card['hlAt'], str(card))
    row.locator('.slot-main').click(); time.sleep(.3)

    # ---- a section's name stays at the top without painting over the section before ----
    st = pg.evaluate("""async()=>{document.querySelectorAll('#panel section.card.collapsed>h2 .card-toggle').forEach(b=>b.click());await new Promise(r=>setTimeout(r,500));
      const s=document.querySelector('.panel .scroll'),cards=[...document.querySelectorAll('#panel>section.card:not(.collapsed)')],c=cards[2],h=c.querySelector(':scope>h2');
      const shadow=getComputedStyle(h).boxShadow;s.scrollTop+=c.getBoundingClientRect().top-s.getBoundingClientRect().top+120;await new Promise(r=>setTimeout(r,200));
      const gap=Math.round(h.getBoundingClientRect().top-s.getBoundingClientRect().top);
      /* the card before, just above the next card's name: its foot not covered */
      s.scrollTop+=cards[3].getBoundingClientRect().top-s.getBoundingClientRect().top-300;await new Promise(r=>setTimeout(r,200));
      const prev=cards[2].getBoundingClientRect(),nh=cards[3].querySelector(':scope>h2').getBoundingClientRect(),x=prev.left+prev.width/2,y=prev.bottom-3,at=document.elementFromPoint(x,y);
      return {shadow,gap,foot:!!(at&&cards[2].contains(at)),between:Math.round(nh.top-prev.bottom)};}""")
    check(tag + 'a section’s name sticks at the very top of the list (nothing showing above it), with no strip painted over the card before (Steve’s image 3)',
          st['shadow'] == 'none' and st['gap'] == 0 and st['foot'], str(st))

    # ---- Overlay: Blur behind greys what does nothing to it, and the picture agrees ----
    px = pg.evaluate("""async()=>{for(const [k,v] of [['ovOn',true],['ovKind','text'],['ovText','HELLO'],['OS',300],['OC','#FF3300'],['ovFrost',true],['ovBlur',30],['ovTint',40],['ovBlend','normal'],['ovA',100]])segue.set(k,v);
      const E=segue.E,c=document.createElement('canvas');const draw=()=>{c.width=540;c.height=676;const x=c.getContext('2d'),S=Object.assign({},segue.S,{cSize:'custom',cW:540,cH:676});
        E.paint(x,E.scene(S,segue.items,x,segue.fonts,540,676,.6),S,segue.fonts,{media:(cx,o,r)=>cx.drawImage(o.item.src,r.x,r.y,r.w,r.h)});return x.getImageData(0,0,540,676).data;};
      const dif=(p,q)=>{let d=0;for(let i=0;i<p.length;i++)d=Math.max(d,Math.abs(p[i]-q[i]));return d;};
      const off=[...document.querySelectorAll('#panel section.card[data-id=overlay] .ctl.off')].map(w=>(w.querySelector('.ctl-head span,.ctl-head label')||{}).textContent);
      const a=draw();segue.set('ovA',30);segue.set('ovBlend','multiply');const b=draw(),d=dif(a,b);
      /* and the text is there to see: without Blur behind, the same change does show */
      segue.set('ovFrost',false);const c0=draw();segue.set('ovA',100);segue.set('ovBlend','normal');const c1=draw(),seen=dif(c0,c1);
      for(const [k,v] of [['ovA',100],['ovBlend','normal'],['ovFrost',false],['ovOn',false]])segue.set(k,v);return {d,off,seen};}""")
    check(tag + 'Overlay: with Blur behind on, Blend and Opacity are greyed – and changing them changes nothing in the picture',
          px['off'] == ['Blend', 'Opacity'] and px['d'] == 0 and px['seen'] > 20, str(px))

    # ---- the bottom line: set widths, flush with the timeline; the timeline deeper ----
    pg.mouse.click(900, 400); time.sleep(.3)
    bb = lambda s: pg.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),Math.round(r.width),Math.round(r.height)]}", s)
    isl, pj, pc, tl = bb('#island'), bb('#projBox'), bb('#pcap'), bb('#timeline')
    pg.locator('#pcapOpen').click(); time.sleep(.7); pco = bb('#pcap'); pg.keyboard.press('Escape'); time.sleep(.5)
    pg.locator('#projBtn').click(); time.sleep(.5); pop = bb('#projPop'); pg.keyboard.press('Escape'); time.sleep(.3)
    check(tag + 'the bottom line: the project and the presets one width, the presets’ menu opening at it, the project’s too; edge to edge with the timeline',
          pj[2] == pc[2] and pco[2] == pc[2] and pop[2] == pj[2] and isl[0] == tl[0] and pc[1] == tl[1] and 260 <= pc[2] <= 340, f'island {isl} project {pj} presets {pc} open {pco} pop {pop} timeline {tl}')
    check(tag + 'the timeline is the bottom line’s depth (44, was 36), with its cuts', tl[3] == 44 and pg.evaluate("document.querySelectorAll('#ticks i').length") >= 5, f'{tl} {pg.evaluate("document.querySelectorAll(`#ticks i`).length")}')
    ex = pg.evaluate("(()=>{const i=document.querySelector('#island').getBoundingClientRect(),e=document.querySelector('#exportOpen').getBoundingClientRect();return Math.round(i.right-e.right)})()")
    check(tag + 'Export sits at the play bar’s right end', 0 <= ex <= 8, f'{ex} px in')

    # ---- Media: the how-to is a tip, not paragraphs under the list ----
    hints = pg.evaluate("[...document.querySelectorAll('#panel section.card[data-id=media] .card-body>.hint')].filter(h=>!h.hidden&&h.textContent.trim()).map(h=>h.textContent.slice(0,30))")
    a = pg.locator('section.card[data-id=media] .btn-row .pill', has_text='Add images'); a.scroll_into_view_if_needed(); time.sleep(.2)
    r = a.bounding_box(); pg.mouse.move(r['x'] + r['width'] - 8, r['y'] + r['height'] / 2); time.sleep(1.0)
    tip = pg.evaluate("[document.querySelector('.tip').classList.contains('on'),document.querySelector('.tip').textContent]")
    check(tag + 'Media: no paragraphs under the list – how it works shows as a tip on the Add row', not hints and tip[0] and tip[1].startswith('Drag a row'), f'{hints} {tip[0]} {tip[1][:40]}')

    # ---- Sort by colour: As set first, the order showing, one click back ----
    names = lambda: pg.evaluate("segue.items.map(i=>i.name.replace('.png','')).join(' ')")
    seg = pg.locator('section.card[data-id=media] .seg[aria-label="Sort by colour"]')
    act = lambda: seg.locator('.pill[aria-pressed=true]').inner_text()
    labels = seg.locator('.pill').all_inner_texts()
    n0, a0 = names(), act()
    seg.locator('.pill', has_text='Light').click(); time.sleep(.5); n1, a1 = names(), act()
    hl = pg.evaluate("(()=>{const g=document.querySelector('section.card[data-id=media] .seg[aria-label=\"Sort by colour\"]'),h=g.querySelector('.hl'),b=g.querySelector('.pill[aria-pressed=true]');return Math.abs(h.getBoundingClientRect().left-b.getBoundingClientRect().left)<2&&getComputedStyle(h).opacity==='1'})()")
    seg.locator('.pill', has_text='Rainbow').click(); time.sleep(.5); a2 = act()
    seg.locator('.pill', has_text='As set').click(); time.sleep(.5); n3, a3 = names(), act()
    pg.mouse.click(900, 400); pg.keyboard.press(f'{MOD}+z'); time.sleep(.5); a4 = act()
    pg.evaluate("(()=>{const a=segue.items;[a[0],a[1]]=[a[1],a[0]];segue.refresh()})()"); time.sleep(.3); a5 = act()
    check(tag + 'Sort by colour: As set first, then the sorts; the one in use shows with the white chip',
          labels == ['As set', 'Smooth', 'Rainbow', 'Light'] and a0 == 'As set' and a1 == 'Light' and a2 == 'Rainbow' and hl and n1.split()[0] == 'c3' and n1.split()[-1] == 'c0', f'{labels} {a0} {a1} {a2} {hl} {n1}')   # Light: the yellow is the lightest, the black the darkest
    check(tag + 'As set puts the first order back in one click, after any number of sorts; Undo brings the sort back with its name; moving one by hand makes it yours',
          n3 == n0 and a3 == 'As set' and a4 == 'Rainbow' and a5 == 'As set', f'{n3} {a3} {a4} {a5}')

    # ---- 1.8.1: the stills' time as one, the clips' their own (Steve, 4 Dec, 10:56) ----
    pg.evaluate("segue.items.splice(0);segue.refresh()"); time.sleep(.2)
    pg.set_input_files('#mediafile', PICS[:3] + [CLIP, CLIP]); pg.wait_for_function('segue.items.length>=5'); time.sleep(1.5)
    pg.evaluate("segue.applyPreset('Straight cuts');segue.set('cHold',0);segue.set('hold',1)"); time.sleep(.3)
    hl = lambda: pg.evaluate("(()=>{const k=segue.items;return k.map((it,i)=>+segue.E.holdFor(segue.S,k,i,+segue.S.hold,+segue.S.dur).toFixed(2))})()")
    lab = pg.evaluate("[...document.querySelectorAll('#panel section[data-id=motion] .ctl')].filter(c=>c.offsetParent).map(c=>(c.querySelector('label,.ctl-head span')||{}).textContent).filter(t=>/On screen|Each/.test(t))")
    pg.evaluate("segue.items[4].timeBy='clip';segue.items[3].hold=0;segue.set('cHold',3.5)"); time.sleep(.2); h1 = hl()
    pg.evaluate("segue.set('hold',2.25)"); time.sleep(.2); h2 = hl()
    check(tag + 'with clips in the reel, Motion has Each still and Each clip: the stills change as one, the clips keep Each clip or their own length',
          lab == ['Each still', 'Each clip'] and h1 == [1, 1, 1, 3.5, 6] and h2 == [2.25, 2.25, 2.25, 3.5, 6], f'{lab} {h1} {h2}')
    pg.evaluate("segue.set('cHold',0)"); time.sleep(.2); h3 = hl()
    check(tag + 'Each clip at 0: the clips take the stills’ time, as before 1.8.1', h3 == [2.25, 2.25, 2.25, 2.25, 6], str(h3))
    rows = pg.locator('.media-list .slot .slot-main'); rows.nth(0).click(); time.sleep(.3); rows.nth(4).click(modifiers=['Shift']); time.sleep(.4)
    box = pg.evaluate("[...document.querySelectorAll('.media-picked label')].map(l=>l.textContent)")
    pg.select_option('#mp_Onscreen', '1.5'); time.sleep(.3); h4 = hl()
    pg.select_option('#mp_Onscreen', 'as'); time.sleep(.3); h5 = hl()
    pg.select_option('#mp_Theclip', 'clip'); time.sleep(.3); tb = pg.evaluate("segue.items.map(i=>i.timeBy||'')")
    check(tag + 'several at once: On screen in seconds (As set gives them back), and The clip for the clips among them',
          'On screen' in box and 'The clip' in box and h4 == [1.5, 1.5, 1.5, 1.5, 6] and h5 == [2.25, 2.25, 2.25, 2.25, 6] and tb == ['', '', '', 'clip', 'clip'], f'{box} {h4} {h5} {tb}')
    pg.evaluate("segue.set('cHold',0)")

    check(tag + 'no errors', not errs, '; '.join(errs[:3]))
    b.close()

with sync_playwright() as p:
    run(p, 'chromium'); run(p, 'webkit')   # each where this Playwright has it (WebKit here: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwb)
fails = [r for r in results if not r[0]]
print(f'\n{len(results) - len(fails)} of {len(results)} passed')
sys.exit(1 if fails else 0)
