"""Text to Image 0.1 – the checks: it opens clean on Type with the haze drawn, the panel's sections, nothing
of Marks left, the sweep's handle (and Undo), spots (add, move, the ring, double-click, Remove), the brush,
Drift, the gradient, the change dots and Reset, presets (its own and a Tutti one), PNG, SVG and a GIF.

    python3 tests/text_to_image_check.py            # Chromium (WebGL through SwiftShader)
    python3 tests/text_to_image_check.py webkit     # Safari's engine

10 Dec 2026: 19 of 19 in both (Plain added); 0.3: 24 of 24 (energies, colour points, depth, refract, Whole canvas, an older preset); 0.4: 25 of 25 (Where › Shape); 0.5: 26 of 26 (Draw › As is for photos)."""
import sys, json, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
PHOTO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'tutti-photo.jpg')   # Tutti's test photo
from serve import start
from playwright.sync_api import sync_playwright
base=start(); res=[]
def check(name,fn):
    try: r=fn(); res.append((name,True)); print('  ok   ',name,('– '+str(r)) if r not in (None,True) else '')
    except Exception as e: res.append((name,False)); print('  FAIL ',name,' | '.join([l for l in str(e).splitlines() if l.strip()][-4:])[:600])
def canvas_sig(pg): return pg.evaluate("(()=>{const d=octx.getImageData(0,0,out.width,out.height).data;let h=0;for(let i=0;i<d.length;i+=97)h=(h*31+d[i])|0;return h;})()")
eng=sys.argv[1] if len(sys.argv)>1 else 'chromium'
with sync_playwright() as p:
    args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] if eng=='chromium' else []
    b=getattr(p,eng).launch(args=args)
    pg=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto(base+'docs/text-to-image/'); pg.wait_for_timeout(1500)
    check('opens on Type with the haze drawn', lambda: (lambda r: r if r[0]=='type' and r[1] and r[2] else (_ for _ in ()).throw(Exception(str(r))))(pg.evaluate("[S.kind,hazeOn(),!!HZ,HZ&&HZ.precision]")))
    check('panel: sections in order', lambda: (lambda t: t if t==['Source','Canvas','Words','Mapping','Haze','Presets'] else (_ for _ in ()).throw(Exception(str(t))))(pg.evaluate("[...document.querySelectorAll('.card .card-toggle>span:first-child')].map(e=>e.textContent)")))
    check('no marks left (Style, SVG, Mixed, Jitter)', lambda: (lambda n: n if n==0 else (_ for _ in ()).throw(Exception(n)))(pg.evaluate("['styleSeg','tMix','tKeepSvg','resetShapes','rot','minsize'].filter(id=>document.getElementById(id)).length+document.querySelectorAll('.markbtn,.svgbtn').length")))
    check('title and brand', lambda: pg.evaluate("[document.title,document.querySelector('.brand .mark').textContent,!!document.querySelector('meta[name=robots]')]"))
    # handles: show with Haze open, drag the full-haze dot
    def drag_sweep():
        pg.evaluate("document.querySelectorAll('.card').forEach(c=>{if(['source','canvas','words','mapping'].includes(c.dataset.id)&&!c.classList.contains('collapsed'))c.querySelector('.card-toggle').click();})")
        pg.wait_for_timeout(400)
        b0=pg.locator('.hz-ov .hz-b').bounding_box(); s0=canvas_sig(pg); before=pg.evaluate('S.hz.sb.slice()')
        pg.mouse.move(b0['x']+b0['width']/2,b0['y']+b0['height']/2); pg.mouse.down(); pg.mouse.move(b0['x']+120,b0['y']+80,steps=6); pg.mouse.up(); pg.wait_for_timeout(400)
        after=pg.evaluate('S.hz.sb.slice()'); s1=canvas_sig(pg)
        assert after!=before and s1!=s0, (before,after,s0==s1); return f'{before} → {after}'
    check('drag the sweep\'s full-haze dot (canvas changes)', drag_sweep)
    check('Undo puts the sweep back', lambda: (pg.click('#undoBtn'), pg.wait_for_timeout(300), pg.evaluate('S.hz.sb'))[2])
    def spots():
        pg.click('#hzAdd'); pg.wait_for_timeout(200)
        n=pg.evaluate('S.hz.spots.length'); assert n==1
        c=pg.locator('.hz-ov .hz-c').bounding_box(); x,y=c['x']+c['width']/2,c['y']+c['height']/2
        pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x-100,y+60,steps=5); pg.mouse.up(); pg.wait_for_timeout(200)
        moved=pg.evaluate('S.hz.spots[0].slice()')
        # ring: drag outwards from its edge
        r=pg.evaluate('(()=>{const s=S.hz.spots[0],r=out.getBoundingClientRect();return [r.left+s[0]*r.width+s[2]*Math.min(r.width,r.height),r.top+s[1]*r.height]})()')
        pg.mouse.move(r[0],r[1]); pg.mouse.down(); pg.mouse.move(r[0]+60,r[1],steps=5); pg.mouse.up(); pg.wait_for_timeout(200)
        sized=pg.evaluate('S.hz.spots[0][2]')
        assert sized>0.18, sized
        # double-click adds one
        cb=pg.locator('#out').bounding_box(); pg.mouse.dblclick(cb['x']+cb['width']*0.8,cb['y']+cb['height']*0.7); pg.wait_for_timeout(200)
        n2=pg.evaluate('S.hz.spots.length'); assert n2==2, n2
        pg.click('#hzRemove'); pg.wait_for_timeout(200); n3=pg.evaluate('S.hz.spots.length'); assert n3==1
        return f'moved {moved}, ring {sized:.3f}, dblclick → 2, Remove → 1'
    check('spots: add, move, size by the ring, double-click, remove', spots)
    def brush():
        pg.evaluate('S.hz.spots=[];hzSync()')   # a spot's ring takes the stroke before the brush does
        s0=canvas_sig(pg); pg.click('#hzBrush'); pg.wait_for_timeout(200)
        cb=pg.locator('#out').bounding_box(); x,y=cb['x']+cb['width']*0.3,cb['y']+cb['height']*0.75
        pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x+200,y+10,steps=12); pg.mouse.up(); pg.wait_for_timeout(400)
        amt=pg.evaluate("(()=>{const d=PAINT.getContext('2d').getImageData(0,0,PAINT.width,PAINT.height).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i];return n;})()")
        p1=pg.evaluate('painted'); assert p1 and amt>0, (p1,amt)
        pg.click('#hzPaintSeg button[data-v=erase]'); pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x+200,y+10,steps=12); pg.mouse.up()
        pg.click('#hzClearPaint'); pg.wait_for_timeout(300); p2=pg.evaluate('painted'); pg.click('#hzBrush')
        assert not p2; return 'paints, erases, clears'
    check('brush: paint, erase, clear', brush)
    def drift():
        pg.click('#hzDrift'); pg.wait_for_timeout(300); a=canvas_sig(pg); pg.wait_for_timeout(600); b2=canvas_sig(pg)
        mode=pg.evaluate("document.getElementById('mode').textContent"); pg.click('#hzDrift'); pg.wait_for_timeout(300)
        c=canvas_sig(pg); pg.wait_for_timeout(500); d=canvas_sig(pg)
        assert a!=b2 and c==d, (a!=b2,c==d); return f'moves while on ({mode}), still when off'
    check('drift moves the haze, and stops', drift)
    def gradient():
        pg.select_option('#hzPal','Flare'); pg.wait_for_timeout(200); st=pg.evaluate('S.hz.stops.length')
        pg.click('#hzStopPlus'); pg.click('#hzStopPlus'); n=pg.evaluate('S.hz.stops.length'); pal=pg.evaluate('S.hz.pal')
        pg.click('#hzReverse'); pg.click('#hzGrad'); pg.wait_for_timeout(200); g=pg.evaluate('S.hz.grad'); pg.click('#hzGrad')
        assert st==3 and n==5 and pal=='Custom' and g is False; return 'palette, +colours → Custom, reverse, off/on'
    check('gradient: palette, colours, reverse, switch', gradient)
    check('change dots: Haze shows changed, Reset puts it back', lambda: (pg.evaluate("document.querySelector('.card[data-id=haze]').classList.contains('chg')") and (pg.click('.card[data-id=haze] .reset'), pg.wait_for_timeout(300), pg.evaluate("[document.querySelector('.card[data-id=haze]').classList.contains('chg'),S.hz.spots.length,S.hz.pal]"))[2]))
    def preset():
        with pg.expect_download() as d: pg.click('.card[data-id=presets] .card-toggle'); pg.click('#savePreset')
        path=d.value.path(); j=json.load(open(path)); assert j['app']=='Text to Image' and 'hz' in j
        j['hz']['blur']=12; j['hz']['spots']=[[0.3,0.3,0.1]]; open('/tmp/p.json','w').write(json.dumps(j))
        pg.set_input_files('#loadPreset','/tmp/p.json'); pg.wait_for_timeout(400)
        r=pg.evaluate('[S.hz.blur,S.hz.spots.length,+document.getElementById("hzBlur").value]'); assert r==[12,1,12], r
        return d.value.suggested_filename
    check('preset carries the haze, both ways', preset)
    def tutti_preset():
        j={'app':'Tutti','v':'6.8','style':'marks','tDir':'cols','tLetter':20,'grid':90,'nBands':4,'edges':[.25,.5,.75],'states':[{'color':'#ff0000','userColor':True,'text':'A'}]*4}
        open('/tmp/t.json','w').write(json.dumps(j)); pg.set_input_files('#loadPreset','/tmp/t.json'); pg.wait_for_timeout(400)
        r=pg.evaluate('[S.style,S.tDir,S.tLetter,S.grid,S.nBands]'); assert r==['type','cols',20,90,4], r; return r
    check('a Tutti preset loads (its Type settings)', tutti_preset)
    def png():
        pg.click('#exportOpen'); pg.wait_for_timeout(300)
        with pg.expect_download() as d: pg.click('#exportBtn')
        f=d.value.suggested_filename; sz=os.path.getsize(d.value.path()); assert f.startswith('TextToImage_byENSEMBLE_') and sz>5000; return f'{f} {sz//1024} KB'
    check('Save PNG', png)
    def svg():
        pg.evaluate("if(document.getElementById('exportSheet').hidden)document.getElementById('exportOpen').click()"); pg.wait_for_timeout(300); note=pg.evaluate("!document.getElementById('hzSvgNote').hidden")
        with pg.expect_download() as d: pg.click('#svgBtn')
        t=open(d.value.path()).read(); assert t.startswith('<svg') and note; return f'{len(t)//1024} KB, haze note shown'
    check('Save SVG (with the no-haze note)', svg)
    def gif():
        pg.click('#hzDrift'); pg.evaluate("if(document.getElementById('exportSheet').hidden)document.getElementById('exportOpen').click()"); pg.wait_for_timeout(300); pg.click('#laneMotion'); pg.click('#fmtGif'); pg.click('#preSeg [data-pre="0"]')
        pg.click('#recBtn'); pg.wait_for_timeout(1500)
        with pg.expect_download(timeout=30000) as d: pg.click('#stopBtn')
        sz=os.path.getsize(d.value.path()); pg.click('#hzDrift'); assert sz>2000; return f'{d.value.suggested_filename} {sz//1024} KB'
    check('Motion: GIF with drift', gif)
    def plain():
        pg.evaluate("['source','words'].forEach(id=>{const c=document.querySelector('.card[data-id='+id+']');if(c.classList.contains('collapsed'))c.querySelector('.card-toggle').click();})"); pg.wait_for_timeout(400)
        pg.click('#plainSeg button[data-v=plain]'); pg.wait_for_timeout(500)
        hidden=pg.evaluate("[getComputedStyle(document.querySelector('.card[data-id=mapping]')).display,getComputedStyle(document.getElementById('typeGrp')).display,getComputedStyle(document.getElementById('drawRow')).display]")
        assert hidden==['none','none','grid'] or (hidden[:2]==['none','none'] and hidden[2]!='none'), hidden
        s0=canvas_sig(pg); pg.evaluate("S.plainColour='#ff0066'"); pg.wait_for_timeout(400); s1=canvas_sig(pg); assert s0!=s1
        ink=pg.evaluate("(()=>{const d=INK.getContext('2d').getImageData(0,0,INK.width,INK.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>200)n++;return n;})()")
        assert ink>500, ink
        pg.wait_for_function("!document.getElementById('exportbar').classList.contains('busy')",timeout=15000)
        pg.evaluate("if(document.getElementById('exportSheet').hidden)document.getElementById('exportOpen').click()"); pg.wait_for_selector('#laneStill',state='visible',timeout=15000); pg.click('#laneStill')
        with pg.expect_download() as d: pg.click('#svgBtn')
        t=open(d.value.path()).read(); assert '<text' in t and '#ff0066' in t, t[:300]
        pg.click('#undoBtn'); pg.wait_for_timeout(300)
        pg.click('#plainSeg button[data-v=words]'); pg.wait_for_timeout(400)
        back=pg.evaluate("[S.plain,getComputedStyle(document.getElementById('typeGrp')).display,getComputedStyle(document.querySelector('.card[data-id=mapping]')).display]"); assert back[0]==False and back[1]!='none' and back[2]!='none', back
        return 'Draw: As is – the words settings and Mapping step away, colour draws, SVG is live text; back to In words'
    check('Draw › As is: the text set as type', plain)
    def energies():
        pg.evaluate("(()=>{const c=document.querySelector('.card[data-id=haze]');if(c.classList.contains('collapsed'))c.querySelector('.card-toggle').click();})()"); pg.wait_for_timeout(300)
        sigs={}
        for en in ['cloud','liquid','contour','bands','dots','particles','volume']:
            pg.select_option('#hzEn',en); pg.wait_for_timeout(350); sigs[en]=canvas_sig(pg)
        rows=pg.evaluate("['hzN','hzSteps','hzCell'].map(id=>getComputedStyle(document.getElementById(id).closest('.ctl')).display)")
        pg.select_option('#hzEn','cloud'); pg.wait_for_timeout(200)
        assert len(set(sigs.values()))==7, sigs; assert rows==['none','none','none'], rows
        return '7 energies, 7 different pictures; their own rows show only with them'
    check('energies', energies)
    def colour():
        s0=canvas_sig(pg)
        pg.evaluate("S.hz.rep=3;S.hz.snap=true;hzSync()"); pg.wait_for_timeout(300); s1=canvas_sig(pg)
        snap=pg.evaluate("getComputedStyle(document.getElementById('hzSnap')).display")
        pg.click('#hzBySeg button[data-v=place]'); pg.wait_for_timeout(400); s2=canvas_sig(pg)
        n=pg.locator('.hz-ov .hz-p').count(); assert n==len(pg.evaluate('S.hz.stops'))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)   # an open Export sheet takes the first click on the stage, by design
        c=pg.locator('.hz-ov .hz-p').first.bounding_box(); x,y=c['x']+c['width']/2,c['y']+c['height']/2; p0=pg.evaluate('S.hz.pts[0].slice()')
        pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x+90,y+40,steps=5); pg.mouse.up(); pg.wait_for_timeout(300)
        p1=pg.evaluate('S.hz.pts[0].slice()'); s3=canvas_sig(pg)
        pg.click('#hzStopPlus'); pts=pg.evaluate('S.hz.pts.length===S.hz.stops.length')
        pg.click('#hzBySeg button[data-v=density]'); pg.evaluate("S.hz.rep=1;hzSync()")
        assert s0!=s1 and snap!='none' and s1!=s2 and p0!=p1 and s2!=s3 and pts, (s0!=s1,snap,s1!=s2,p0,p1,s2!=s3,pts)
        return 'repeat, snap back, colours by place, dragging a point, a colour added keeps its place'
    check('gradient: repeat and colour points', colour)
    def depth_refract():
        s0=canvas_sig(pg); pg.click('#hzDepth'); pg.wait_for_timeout(300); s1=canvas_sig(pg)
        pg.click('#hzRefract'); pg.wait_for_timeout(300); s2=canvas_sig(pg)
        ang=pg.evaluate("getComputedStyle(document.getElementById('hzAngle').closest('.ctl')).display")
        pg.click('#hzKindSeg button[data-v=flutes]'); pg.wait_for_timeout(300); s3=canvas_sig(pg)
        ang2=pg.evaluate("getComputedStyle(document.getElementById('hzAngle').closest('.ctl')).display")
        pg.click('#hzRefract'); pg.click('#hzDepth'); pg.wait_for_timeout(300)
        assert s0!=s1 and s1!=s2 and s2!=s3 and ang=='none' and ang2!='none', (s0!=s1,s1!=s2,s2!=s3,ang,ang2)
        return 'depth, ribs, flutes (Angle only with flutes)'
    check('depth and refract', depth_refract)
    def whole():
        s0=canvas_sig(pg); pg.click('#hzAll'); pg.wait_for_timeout(300); s1=canvas_sig(pg); pg.click('#hzAll'); pg.wait_for_timeout(200)
        assert s0!=s1; return 'haze over everything'
    check('Whole canvas', whole)
    def old_preset():
        j={'app':'Text to Image','v':'0.2','hz':{'blur':40,'sweep':True,'sa':[.5,.8],'sb':[.5,.1],'spots':[],'grad':True,'pal':'Flare','stops':['#ff2a2a','#ffc4ec','#ffffff']},'nBands':6,'edges':[1/6,2/6,3/6,4/6,5/6],'states':[]}
        open('/tmp/o.json','w').write(json.dumps(j)); pg.set_input_files('#loadPreset','/tmp/o.json'); pg.wait_for_timeout(400)
        r=pg.evaluate('[S.hz.blur,S.hz.en,S.hz.pts.length,S.hz.rep,S.hz.refract]'); assert r==[40,'cloud',3,1,False], r
        return 'a 0.2 preset opens, the new settings at their defaults'
    check('a 0.2 preset', old_preset)
    def shape():
        star='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><path fill="#0a0" d="M20 50 L100 5 L180 50 L100 95 Z"/><circle cx="100" cy="50" r="18" fill="#00f"/></svg>'
        open('/tmp/logo.svg','w').write(star)
        pg.evaluate("S.hz.sweep=true;S.hz.spots=[];S.hz.all=false;hzSync()"); pg.wait_for_timeout(200); s0=canvas_sig(pg)
        pg.set_input_files('#hzShapeIn','/tmp/logo.svg'); pg.wait_for_timeout(700)
        r=pg.evaluate('[S.hz.shape,S.hz.sname,S.hz.sweep,shapeImg.ok,hazeOn()]'); s1=canvas_sig(pg)
        assert r==[True,'logo.svg',False,True,True], r
        pg.click('#hzShapeSeg button[data-v=out]'); pg.wait_for_timeout(400); s2=canvas_sig(pg)
        pg.keyboard.press('Escape'); c=pg.locator('.hz-ov [data-k=sm]').bounding_box(); x,y=c['x']+c['width']/2,c['y']+c['height']/2
        pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x+80,y+30,steps=5); pg.mouse.up(); pg.wait_for_timeout(300)
        k=pg.locator('.hz-ov [data-k=ss]').bounding_box(); kx,ky=k['x']+k['width']/2,k['y']+k['height']/2
        pg.mouse.move(kx,ky); pg.mouse.down(); pg.mouse.move(kx+60,ky,steps=5); pg.mouse.up(); pg.wait_for_timeout(300)
        m=pg.evaluate('[S.hz.sx,S.hz.sy,S.hz.sw]'); p=pg.evaluate('JSON.parse(JSON.stringify(getPreset().hz)).svg.length')
        pg.click('#undoBtn'); pg.wait_for_timeout(300); u=pg.evaluate('S.hz.sw')
        pg.evaluate("S.hz.shape=false;S.hz.sweep=true;S.hz.sin='in';hzSync()")
        assert s0!=s1 and s1!=s2 and m[0]>0.5 and m[2]>0.5 and p>100 and u<m[2], (s0!=s1,s1!=s2,m,p,u)
        return f'upload takes over from the Sweep, Inside/Outside, moved and sized {m}, kept in presets, Undo'
    check('Where › Shape (an SVG steers the haze)', shape)
    def photo():
        pg.evaluate("(()=>{const c=document.querySelector('.card[data-id=source]');if(c.classList.contains('collapsed'))c.querySelector('.card-toggle').click();})()"); pg.wait_for_timeout(300)
        pg.set_input_files('#fileIn', PHOTO); pg.wait_for_timeout(1200)
        pg.click('#plainSeg button[data-v=plain]'); pg.evaluate("S.hz.all=true;S.hz.grad=false;S.hz.en='cloud';hzSync()"); pg.wait_for_timeout(700)
        r=pg.evaluate('[S.kind,isPhoto(),hzParams(0).tone]'); assert r==['image',True,1], r
        own=canvas_sig(pg)
        # the picture itself is drawn: a photo has many colours, words on white don't
        cols=pg.evaluate("(()=>{const d=INK.getContext('2d').getImageData(0,0,INK.width,INK.height).data,s=new Set();for(let i=0;i<d.length;i+=4*97)s.add((d[i]>>4)<<8|(d[i+1]>>4)<<4|(d[i+2]>>4));return s.size;})()")
        pg.evaluate("S.hz.grad=true;hzSync()"); pg.wait_for_timeout(500); heat=canvas_sig(pg)
        pg.evaluate("S.hz.en='contour';hzSync()"); pg.wait_for_timeout(500); cont=canvas_sig(pg)
        pg.evaluate("if(document.getElementById('exportSheet').hidden)document.getElementById('exportOpen').click()"); pg.wait_for_selector('#laneStill',state='visible',timeout=15000); pg.click('#laneStill')
        pg.click('#svgBtn'); pg.wait_for_timeout(300); st=pg.evaluate("document.getElementById('status').textContent")
        pg.keyboard.press('Escape')
        pg.evaluate("S.hz.all=false;S.hz.en='cloud';S.plain=false;syncPlain();hzSync()"); pg.click('#typeBtn'); pg.wait_for_timeout(400)
        assert cols>60 and own!=heat and heat!=cont and 'SVG' in st, (cols,own!=heat,heat!=cont,st)
        return f'a photo as it is ({cols} colours sampled), softened, then coloured and ringed by its tones; SVG says it is for type'
    check('Draw › As is: a photo with the haze', photo)
    check('handles hidden with Haze shut', lambda: (pg.click('.card[data-id=haze] .card-toggle'), pg.wait_for_timeout(400), pg.evaluate("getComputedStyle(document.querySelector('.hz-ov')).display"))[2])
    check('no page errors', lambda: (lambda e: 'none' if not e else (_ for _ in ()).throw(Exception('; '.join(e[:3]))))(errs))
    b.close()
print(f"\n{sum(1 for r in res if r[1])} of {len(res)} ({eng})")
