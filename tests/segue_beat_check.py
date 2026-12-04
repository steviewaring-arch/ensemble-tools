"""Checks for Segue 1.4–1.7: starting still, the beat, a track and colour.

    python3 tests/segue_beat_check.py

Needs Playwright's Chromium, ffmpeg and Pillow. Everything it plays with is made here, in
tests/out/segue-beat/: flat-colour stills, short VP9 clips and a click track (a kick on each
bar, a tick on every beat) at a known tempo. No real music is used or kept – the tracks Steve
sent to try the beat reader on (1 Dec) are for testing by hand only and never committed.
Playwright's Chromium on Linux has no AAC encoder, so the MP4's sound is checked with Opus
(`xAudio:'opus'`, a test-only setting); the pipeline – the stretch of the track, its volume and
fade, its place against the picture – is the same.
"""
import base64, json, math, os, random, struct, subprocess, sys, time, wave
from playwright.sync_api import sync_playwright
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from serve import start

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out', 'segue-beat')
os.makedirs(OUT, exist_ok=True)
results = []
def check(name, ok, detail=''):
    results.append((ok, name, detail))
    print(('PASS ' if ok else 'FAIL ') + name + (f' – {detail}' if detail else ''))

def ff(*a):
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *a], check=True)

# ---- fixtures ----
COLS = {'red': (220, 30, 40), 'orange': (240, 140, 20), 'yellow': (240, 220, 30), 'green': (40, 170, 70), 'blue': (30, 70, 210),
        'purple': (130, 40, 170), 'white': (250, 250, 248), 'grey': (128, 128, 128), 'black': (12, 12, 12)}
def still(name, rgb, size=(400, 500)):
    p = os.path.join(OUT, f'{name}.png')
    Image.new('RGB', size, rgb).save(p); return p
STILL = {k: still(k, v) for k, v in COLS.items()}
# an orange mark on white – about an eighth of it orange
lw = Image.new('RGB', (400, 500), COLS['white']); lw.paste(Image.new('RGB', (160, 160), COLS['orange']), (120, 170)); LOGO = os.path.join(OUT, 'logo.png'); lw.save(LOGO)
# stills that alternate black and white, so a cut shows in the picture
BW = [still(f'bw{i:02d}', (0, 0, 0) if i % 2 else (255, 255, 255)) for i in range(24)]
def clip(name, colour, dur):
    p = os.path.join(OUT, f'{name}.webm')
    if not os.path.exists(p):
        ff('-f', 'lavfi', '-i', f'color=c={colour}:s=320x400:r=30:d={dur}', '-c:v', 'libvpx-vp9', '-b:v', '200k', '-pix_fmt', 'yuv420p', p)
    return p
CLIP_A, CLIP_B, CLIP_OWN = clip('clipA', '0x2050d0', 3), clip('clipB', '0xd03020', 3), clip('clipOwn', '0x30a050', 1.5)
def clicks(path, bpm, first, dur, sr=44100):
    """a kick on each bar (a falling low sine) and a short tick on every beat, from `first` seconds"""
    n = int(sr * dur); x = [0.0] * n; P = 60 / bpm; k = 0; t = first
    while t < dur - .2:
        s0 = int(round(t * sr))
        for j in range(int(sr * .03)):
            if s0 + j < n: x[s0 + j] += .5 * math.sin(2 * math.pi * 3000 * j / sr) * math.exp(-j / sr * 150)
        if k % 4 == 0:
            for j in range(int(sr * .12)):
                tt = j / sr
                if s0 + j < n: x[s0 + j] += .8 * math.sin(2 * math.pi * (50 + 90 * math.exp(-tt * 30)) * tt) * math.exp(-tt * 14)
        k += 1; t = first + k * P
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b''.join(struct.pack('<h', max(-32767, min(32767, int(v * 32767)))) for v in x))
    return path
TRACK = clicks(os.path.join(OUT, 'clicks150.wav'), 150, .5, 20)
def drop_track(path, bpm=150, first=.5, dur=40, lo=8, hi=12, sr=22050):
    """the click track, with bars lo–hi made loud and busy – noise and a hit every half beat – as a 'high point'"""
    clicks(path, bpm, first, dur, sr)
    with wave.open(path, 'rb') as w: n = w.getnframes(); x = list(struct.unpack(f'<{n}h', w.readframes(n)))
    P = 60 / bpm; a, b = int((first + lo * 4 * P) * sr), int((first + hi * 4 * P) * sr); rnd = random.Random(3)
    for i in range(a, min(b, n)): x[i] = max(-32767, min(32767, x[i] + int(rnd.uniform(-1, 1) * 9000)))
    t = first + lo * 4 * P
    while t < first + hi * 4 * P:
        s0 = int(t * sr)
        for j in range(int(sr * .05)):
            if s0 + j < n: x[s0 + j] = max(-32767, min(32767, x[s0 + j] + int(20000 * math.sin(2 * math.pi * 90 * j / sr) * math.exp(-j / sr * 40))))
        t += P / 2
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(struct.pack(f'<{n}h', *x))
    return path
DROP = drop_track(os.path.join(OUT, 'drop150.wav'))

def mp4_from(pg, js_setup=''):
    data = pg.evaluate("""async (setup)=>{if(setup)eval(setup);await new Promise(r=>setTimeout(r,200));
      try{const b=await segue.makeMP4(()=>{});const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);}
      catch(e){return 'ERR '+e.message;}}""", js_setup)
    if data.startswith('ERR'): return None, data
    path = os.path.join(OUT, f'out{int(time.time()*1000)}.mp4'); open(path, 'wb').write(base64.b64decode(data)); return path, ''
def streams(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,duration', '-of', 'json', path], capture_output=True, text=True).stdout
    return json.loads(r).get('streams') or []

url = start() + 'docs/segue/index.html'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1440, 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); time.sleep(1.5)

    # ---- 1.4: still until Play ----
    check('Segue opens paused', pg.evaluate('segue.playing') is False and pg.text_content('#play').strip() == 'Play')
    order = pg.evaluate("[...document.querySelectorAll('#panel>section.card')].map(c=>c.dataset.id)")
    check('Beat comes after Media (and Layout before it, 1.8)', order[:4] == ['canvas', 'layout', 'media', 'beat'], str(order))
    check('Beat is hidden outside Slides', pg.evaluate("document.querySelector('section.card[data-id=beat]').hidden") is True)

    # ---- 1.5: the beat ----
    s = STILL
    run1 = [s['red'], s['orange'], s['yellow'], s['green'], s['blue'], s['purple'], s['white'], s['grey']]
    pg.set_input_files('#mediafile', run1 + [CLIP_A] + run1 + [CLIP_B] + run1[:4])
    pg.wait_for_function('segue.items.length>=21', timeout=60000); time.sleep(1)
    pg.evaluate("segue.applyPreset('Straight cuts');segue.set('bpm',150);segue.set('beat',true)"); time.sleep(.4)
    check('Beat shows for Slides', pg.evaluate("document.querySelector('section.card[data-id=beat]').hidden") is False)
    # ---- 1.4.1: one section open at a time; the pin; a switch that folds by its name ----
    OPEN = "[...document.querySelectorAll('#panel>section.card')].filter(c=>!c.hidden&&!c.classList.contains('collapsed')).map(c=>c.dataset.id)"
    hdr = lambda i: f'#panel section.card[data-id={i}] .card-toggle'
    def open_(i, mods=None):
        if not pg.evaluate(f"document.querySelector('#panel section.card[data-id={i}]').classList.contains('collapsed')"): pg.click(hdr(i)); time.sleep(.5)
        pg.click(hdr(i), modifiers=mods or []); time.sleep(.5)
    open_('layout')
    check('Opening a section shuts the others', pg.evaluate(OPEN) == ['layout'], str(pg.evaluate(OPEN)))
    pg.hover('#panel section.card[data-id=motion]>h2'); pg.click('#panel section.card[data-id=motion]>h2>.pin'); time.sleep(.5)
    open_('canvas')
    check('A pinned section stays open when another opens', pg.evaluate(OPEN) == ['canvas', 'motion'], str(pg.evaluate(OPEN)))
    pg.hover('#panel section.card[data-id=motion]>h2'); pg.click('#panel section.card[data-id=motion]>h2>.pin'); time.sleep(.2)
    check('…and the pin is kept', pg.evaluate("JSON.parse(localStorage.getItem('segue:pinned'))") == [])
    open_('layout', ['Shift'])
    check('Shift (or ⌘) as you click keeps the others open, for that click', set(pg.evaluate(OPEN)) == {'canvas', 'motion', 'layout'}, str(pg.evaluate(OPEN)))
    open_('beat')
    pg.click(hdr('beat')); time.sleep(.5)   # its name again: shut
    check('Beat folds by its name without switching off', pg.evaluate("document.querySelector('#panel section.card[data-id=beat]').classList.contains('collapsed')&&segue.S.beat===true"))
    pg.click('#panel section.card[data-id=beat]>h2>.head-sw'); time.sleep(.3)
    check('Its box switches it off', pg.evaluate("segue.S.beat") is False)
    pg.click('#panel section.card[data-id=beat]>h2>.head-sw'); time.sleep(.5)
    check('…and on again, opening it', pg.evaluate("segue.S.beat===true&&!document.querySelector('#panel section.card[data-id=beat]').classList.contains('collapsed')"))
    pl = pg.evaluate("(()=>{const P=segue.plan();return{T:P.T,land:P.segs.filter(g=>g.k==='hold').map(g=>g.t0)}})()")
    land = pl['land']
    check('Every slide lands on a beat (150 bpm, ½ a still)', all(abs(t / .2 - round(t / .2)) < 1e-6 for t in land), str(land[:10]))
    check('A clip takes a bar', abs(land[9] - land[8] - 1.6) < 1e-6, f'{land[8]} → {land[9]}')
    check('The last run is held to the bar – the loop is whole bars', abs(pl['T'] - 8.0) < 1e-6, f"{pl['T']}")
    heads = pg.evaluate("[...document.querySelectorAll('.run-head .run-tog')].map(h=>h.textContent)")
    check('Media groups itself into runs with their bars', heads == ['Bar 18 stills', 'Bar 38 stills', 'Bar 54 stills · last held 2 beats'], str(heads))
    T2 = pg.evaluate("segue.set('bFill',false);segue.plan().T")
    check('Runs end on the bar off – the loop is as long as the beats', abs(T2 - 7.2) < 1e-6, str(T2))
    pg.evaluate("segue.set('bFill',true)")
    T3 = pg.evaluate("segue.set('bClip',0);segue.plan().T")
    check('Each clip › Its own: a 3 s clip takes 8 beats at 150', abs(T3 - (8.0 + 2 * (3.2 - 1.6))) < 1e-6, str(T3))
    pg.evaluate("segue.set('bClip',4)")
    # a piece's own time
    T4 = pg.evaluate("(()=>{const it=segue.items[0];it.beats='2';segue.refresh();const P=segue.plan();const r=P.segs.filter(g=>g.k==='hold').map(g=>g.t0);it.beats='';segue.refresh();return [r[1],P.T]})()")
    check('A still of its own: 2 beats', abs(T4[0] - .8) < 1e-6, str(T4))
    # a transition: the move comes out of the slide before, so the next still lands on its beat
    land5 = pg.evaluate("segue.set('oneMove','push');segue.set('dur',.5);segue.plan().segs.filter(g=>g.k==='hold').map(g=>g.t1)")
    moves = pg.evaluate("segue.plan().segs.filter(g=>g.k==='move').slice(0,3).map(g=>[g.t0,g.t1])")
    check('A push lands on the beat, cut short to the still before it', all(abs(m[1] / .2 - round(m[1] / .2)) < 1e-6 for m in moves) and abs(moves[0][1] - moves[0][0] - .2) < 1e-6, str(moves))
    pg.evaluate("segue.set('oneMove','cut')")
    # Motion's On screen is greyed while the beat sets it
    off = pg.evaluate("(()=>{const w=document.querySelector('.ctl[data-k=hold]');return [w.classList.contains('off'),w.querySelector('.val').textContent]})()")
    check('Motion › On screen says the beat sets it', off[0] and 'beat' in off[1], str(off))
    pg.evaluate("['media','beat'].forEach(i=>document.querySelector(`#panel section.card[data-id=${i}]`)._open(true))"); time.sleep(.5)
    # 8 → 16, and back with Undo
    pg.locator('.run-head .run-size .pill', has_text='16').first.click(); time.sleep(.3)
    heads16 = pg.evaluate("[...document.querySelectorAll('.run-head .run-tog')].map(h=>h.textContent)")
    check('16 moves the clip after the run', heads16[0] == 'Bars 1–216 stills', str(heads16))
    pg.evaluate('segue.ui.undo()'); time.sleep(.3)
    check('One Undo puts the run back', pg.evaluate("[...document.querySelectorAll('.run-head .run-tog')].map(h=>h.textContent)") == heads, '')
    # folding a run hides its rows
    n0 = pg.evaluate("document.querySelectorAll('.media-list .slot').length")
    pg.locator('.run-head .run-tog').first.click(); time.sleep(.2)
    n1 = pg.evaluate("document.querySelectorAll('.media-list .slot').length")
    check('A run folds away', n0 - n1 == 8, f'{n0} → {n1}')
    pg.locator('.run-head .run-tog').first.click(); time.sleep(.2)
    # 1.7: the timeline marks the bars alongside the cuts (they used to replace them on the play bar)
    ticks = pg.evaluate("[document.querySelectorAll('#bars i').length,document.querySelectorAll('#ticks i').length]")
    check('The timeline marks the bars, and the cuts with them', ticks[0] == 5 and ticks[1] > 5, str(ticks))
    # frames: exact at 30, not at 24 – with a way to fix it
    fit = pg.evaluate("segue.set('fps',24);segue.refresh();(()=>{const f=segue.beat.framesFit();const u=[...document.querySelectorAll('.beat-fit .pill')].find(b=>!b.hidden&&/fps/.test(b.textContent));return [f.ok,u?u.textContent:null]})()")
    check('At 24 fps a 0.2 s still is uneven, and Segue offers 25', fit == [False, 'Use 25 fps'], str(fit))
    pg.locator('.beat-fit .pill', has_text='Use 25 fps').click(); time.sleep(.2)
    check('…and one press sets 25', pg.evaluate('segue.S.fps') == 25)
    pg.evaluate("segue.set('fps',30)")

    # ---- 1.4: drawn quick, then crisp ----
    pg.evaluate("segue.setPlaying(false);segue.set('gap',30)")
    w0 = pg.evaluate('segue.crisp.want'); time.sleep(.8); w1 = pg.evaluate('segue.crisp.want')
    check('A change while paused is drawn quick, then made crisp', w0 is True and w1 is False, f'{w0} → {w1}')

    # ---- 1.7: colour ----
    cols = pg.evaluate("Object.fromEntries(segue.items.slice(0,8).map(i=>[i.name,i.col]))")
    check('A flat red still has red as its main colour', cols['red.png']['m'] is not None and cols['red.png']['s'] > .9, json.dumps(cols['red.png']))
    check('White and grey have no main colour', cols['white.png']['m'] is None and cols['grey.png']['m'] is None, '')
    pg.set_input_files('#mediafile', [LOGO]); pg.wait_for_function('segue.items.length>=22', timeout=30000); time.sleep(.5)
    logo = pg.evaluate("segue.items.find(i=>i.name==='logo.png').col")
    lab = logo['m']; hue = math.degrees(math.atan2(lab[2], lab[1])) % 360 if lab else None
    check('An orange mark on white is orange (the strongest colour, about a tenth of it)', lab is not None and 40 < hue < 90 and .08 < logo['s'] < .2, json.dumps(logo))
    pg.wait_for_function("segue.colour.waiting===0", timeout=60000)
    check('Clips are read in the background', pg.evaluate("segue.items.filter(i=>i.kind==='video').every(i=>i.col&&i.col.m)"))
    # sort within runs: clips stay put
    before = pg.evaluate("segue.items.map(i=>i.name)")
    pg.evaluate("segue.colour.sort('light')"); time.sleep(.3)
    after = pg.evaluate("segue.items.map(i=>i.name)")
    clips_put = [i for i, n in enumerate(before) if n.endswith('.webm')] == [i for i, n in enumerate(after) if n.endswith('.webm')]
    first_run = after[:8]
    Ls = pg.evaluate("segue.items.slice(0,8).map(i=>i.col.o[0])")
    check('With the beat on, colour sorts within each run and leaves the clips', clips_put and all(Ls[i] >= Ls[i + 1] for i in range(7)), str(first_run))
    pg.evaluate('segue.ui.undo()'); time.sleep(.3)
    check('One Undo puts the order back', pg.evaluate("segue.items.map(i=>i.name)") == before)
    pg.evaluate("segue.set('beat',false);segue.colour.sort('rainbow')"); time.sleep(.3)
    rb = pg.evaluate("segue.items.filter(i=>i.kind!=='video').map(i=>i.name.replace('.png',''))")
    first = [n for n in rb if n in ('red', 'orange', 'yellow', 'green', 'blue', 'purple')]
    seq = []
    for n in first:
        if not seq or seq[-1] != n: seq.append(n)
    check('Rainbow: round the wheel, red to purple, greys after', seq[:6] == ['red', 'orange', 'yellow', 'green', 'blue', 'purple'] and rb[-1] == 'black' if 'black' in rb else seq[:6] == ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], str(rb[:12]))
    pg.evaluate('segue.ui.undo()'); time.sleep(.2)
    sm = pg.evaluate("""(()=>{const k=i=>i.col.m||i.col.o,d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);const tot=L=>L.reduce((s,it,j)=>j?s+d(k(L[j-1]),k(it)):0,0);
      const a=tot(segue.items);segue.colour.sort('smooth');const b=tot(segue.items);segue.ui.undo();return [a,b]})()""")
    check('Smooth: the path through the colours is shorter than before', sm[1] < sm[0] * .6, f'{sm[0]:.2f} → {sm[1]:.2f}')

    # ---- 1.6: a track ----
    pg.evaluate("segue.set('beat',true)")
    pg.set_input_files('#trkfile', TRACK); pg.wait_for_function("segue.track.now&&!segue.track.now.busy", timeout=60000)
    tr = pg.evaluate("(()=>{const t=segue.track.now;return{fit:t.fit,bpm:segue.S.bpm,start:segue.track.start()}})()")
    check('The tempo is read from the track', abs(tr['fit']['bpm'] - 150) < .05 and tr['bpm'] == tr['fit']['bpm'], json.dumps(tr['fit']))
    check('…and where its bars start (within 10 ms)', abs(tr['start'] - .5) < .01, f"{tr['start']:.4f}")
    check('…and how sure (a click track: steady)', tr['fit']['conf'] >= .5, str(tr['fit']['conf']))
    pg.click('#play'); time.sleep(1.2)
    on = pg.evaluate('[segue.track.playingSound,segue.clock]'); pg.click('#play'); time.sleep(.2)
    check('Play plays the track, and the sound keeps the time', on[0] is True and on[1] > .5, str(on))
    check('Pause stops it', pg.evaluate('segue.track.playingSound') is False)
    # the MP4 carries it, in time with the picture: black/white stills, a cut each ½ beat; a click on every beat
    pg.evaluate("segue.items.splice(0);segue.refresh()"); time.sleep(.2)
    pg.set_input_files('#mediafile', BW[:16]); pg.wait_for_function('segue.items.length>=16', timeout=30000); time.sleep(.5)
    pg.evaluate("segue.set('xFormat','mp4');segue.set('fps',30);segue.set('xLoops',1);segue.set('trFade',false);segue.S.xAudio='opus'")
    path, e = mp4_from(pg)
    st = streams(path) if path else []
    check('The MP4 has the sound in it', any(x.get('codec_type') == 'audio' for x in st), e or json.dumps(st))
    if path:
        ff('-i', path, '-ac', '1', '-ar', '48000', '-f', 's16le', os.path.join(OUT, 'a.raw'))
        raw = open(os.path.join(OUT, 'a.raw'), 'rb').read(); a = struct.unpack(f'<{len(raw)//2}h', raw)
        # tick onsets: first sample above a threshold after quiet
        on_a, last = [], -1e9
        for i, v in enumerate(a):
            if abs(v) > 6000 and i - last > 48000 * .15: on_a.append(i / 48000); last = i
            elif abs(v) > 6000: last = i
        ff('-i', path, '-vf', 'scale=8:8,format=gray', '-f', 'rawvideo', os.path.join(OUT, 'v.raw'))
        vr = open(os.path.join(OUT, 'v.raw'), 'rb').read(); fr = [sum(vr[i:i+64]) / 64 for i in range(0, len(vr), 64)]
        cuts = [i / 30 for i in range(1, len(fr)) if abs(fr[i] - fr[i - 1]) > 100]
        # each tick should sit on a cut (every other cut – a cut each ½ beat, a tick each beat)
        offs = [min(abs(t - c) for c in [0.0] + cuts) for t in on_a[:12]]
        check('…in time with the picture (each beat within 10 ms of its cut)', len(on_a) >= 8 and max(offs) < .010, f'{len(on_a)} ticks, worst {max(offs)*1000:.1f} ms' if offs else 'no ticks')
    path2, e2 = mp4_from(pg, "segue.set('trOut','timing')")
    check('Timing only: the MP4 is silent', path2 is not None and not any(x.get('codec_type') == 'audio' for x in streams(path2)), e2)
    pg.evaluate("segue.set('trOut','include')")
    # the project file carries the track
    names = pg.evaluate("""(async()=>{const z=await segue.projects.file();const m=await segue.projects.readZip(z);return [...m.keys()]})()""")
    check('The .segue file carries the track', any(n.startswith('sound/') for n in names), str([n for n in names if not n.startswith('media/')]))
    pg.evaluate("segue.track.remove()"); time.sleep(.2)
    check('Removing the track can be undone', pg.evaluate("segue.ui.undo().then(()=>!!segue.track.now)"))

    # ---- 1.5: hold on the high points ----
    pg.evaluate("segue.items.splice(0);segue.refresh()"); time.sleep(.2)
    pg.set_input_files('#mediafile', BW); pg.wait_for_function('segue.items.length>=24', timeout=30000); time.sleep(.5)
    pg.set_input_files('#trkfile', DROP); pg.wait_for_function("segue.track.now&&!segue.track.now.busy&&segue.track.now.name==='drop150.wav'", timeout=60000)
    pg.evaluate("segue.set('bpm',150);segue.set('bStill',.5);segue.set('trStartBar',6);segue.set('hpOn',true)"); time.sleep(.3)
    highs = pg.evaluate('segue.track.highs()')
    check('The loud, busy bars are found as a high point, where they lift', 8 in highs, str(highs))
    at = pg.evaluate('segue.plan();segue.S.hpAt')
    check('…and it comes 2 bars into the reel (the reel starts on bar 7 of the track)', 8 in at, str(at))
    hold = pg.evaluate("(()=>{const P=segue.plan();const h=P.segs.filter(g=>g.k==='hold');return {s16:[h[16].t0,h[16].t1],T:P.T}})()")
    check('The slide that’s on holds for 2 bars, the rest follow on', abs(hold['s16'][0] - 3.2) < 1e-6 and abs(hold['s16'][1] - 6.4) < 1e-6, json.dumps(hold))
    check('…and the reel is longer by the hold, in whole bars', abs(hold['T'] - 8.0) < 1e-6, str(hold['T']))
    pg.evaluate("document.querySelector('#panel section.card[data-id=media]')._open(true)"); time.sleep(.4)
    rows = pg.evaluate("[...document.querySelectorAll('.media-list .slot .beats')].map(n=>n.textContent)")
    check('Media says which piece holds, and where in the track', any('holds 2 bars at 0:13' in r for r in rows), str([r for r in rows if 'hold' in r]))
    T1 = pg.evaluate("segue.set('hpBars',1);segue.plan().segs.filter(g=>g.k==='hold')[16].t1")
    check('Hold for 1 bar', abs(T1 - 4.8) < 1e-6, str(T1))
    pg.evaluate("segue.set('hpBars',2)")
    q = pg.evaluate("segue.set('hpInto','quicken');(()=>{const P=segue.plan();return P.segs.filter(g=>g.k==='hold').slice(7,10).map(g=>+(g.t1-g.t0).toFixed(4))})()")
    check('Quicken first: the bar before goes twice as fast', q[0] == .2 and q[1] == .1 and q[2] == .1, str(q))
    pg.evaluate("segue.set('hpInto','straight')")
    PUSH = "(t)=>{const E=segue.E,S=segue.S,it=segue.items,cv=document.createElement('canvas').getContext('2d');const o=E.scene(S,it,cv,segue.fonts,1080,1350,t).ops.find(o=>o.item===it[16]);return o&&o.inner?o.inner.s:1}"
    push = [pg.evaluate(PUSH, 3.25), pg.evaluate(PUSH, 6.3)]
    check('While it holds: a slow push in', push[1] > push[0] + .03, str(push))
    pg.evaluate("segue.set('hpMove','still')"); still = pg.evaluate(PUSH, 6.3)
    check('…or Still', abs(still - 1) < 1e-6, str(still))
    pg.evaluate("segue.set('hpMove','push')")
    # the lane: a click on the mark drops it; the hold goes; Back to the ones found brings it back
    pg.evaluate("document.querySelector('#panel section.card[data-id=beat]')._open(true)"); time.sleep(.5)
    pg.evaluate("document.querySelector('.wave canvas').scrollIntoView({block:'center'})"); time.sleep(.4)
    box = pg.evaluate("(()=>{const c=document.querySelector('.wave canvas'),r=c.getBoundingClientRect(),g=segue.track.grid(),D=segue.track.now.buf.duration;return {x:r.left+(g.at(8)+.2)/D*r.width,y:r.top+6,bar:g.bar/D*r.width}})()")
    pg.mouse.click(box['x'], box['y']); time.sleep(.3)
    check('A click on a high point in the lane drops it – and the hold goes', 8 in pg.evaluate('segue.S.hpDrop') and 8 not in pg.evaluate('segue.plan();segue.S.hpAt'), str(pg.evaluate('segue.S.hpDrop')))
    pg.locator('.beat-fit .pill', has_text='Back to the ones found').click(); time.sleep(.3)
    check('Back to the ones found', pg.evaluate('segue.S.hpDrop') == [] and 8 in pg.evaluate('segue.plan();segue.S.hpAt'))
    pg.evaluate("document.querySelector('.wave canvas').scrollIntoView({block:'center'})"); time.sleep(.4)   # pressing the button above may have scrolled it
    box = pg.evaluate("(()=>{const c=document.querySelector('.wave canvas'),r=c.getBoundingClientRect(),g=segue.track.grid(),D=segue.track.now.buf.duration;return {x:r.left+(g.at(8)+.2)/D*r.width,y:r.top+6,bar:g.bar/D*r.width}})()")
    pg.mouse.click(box['x'] - 4 * box['bar'], box['y']); time.sleep(.3)
    check('A click on an empty bar adds one', 4 in pg.evaluate('segue.S.hpAdd'), str(pg.evaluate('segue.S.hpAdd')))
    pg.evaluate('segue.ui.undo()'); time.sleep(.2)
    check('…and Undo takes it away', pg.evaluate('segue.S.hpAdd') == [])
    off = pg.evaluate("segue.set('hpOn',false);segue.plan().T")
    check('Off: no holds', abs(off - 4.8) < 1e-6, str(off))

    check('No errors on the page', not errs, '; '.join(errs[:3]))
    b.close()

fails = [r for r in results if not r[0]]
print(f'\n{len(results) - len(fails)} of {len(results)} passed')
sys.exit(1 if fails else 0)
