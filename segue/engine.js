/* Segue – engine. Given the settings, the media and a moment in the loop, it works out
   where every shape is and draws the frame. No DOM beyond the canvas it's handed: the app
   owns the media (images as ImageBitmaps, video as <video> elements it seeks or plays).

   The model, in one breath: shapes sit on a track (One, Row, Column) or in a scrolling Grid.
   A camera moves along the track a stop at a time (hold, then move, with a feel) or drifts
   without stopping. After the last stop it either carries on round, or pulls back to show
   every shape in a grid and comes back in to the first. Everything loops exactly.

   From 0.2 there are three more kinds, each with its own clock rather than one camera:
   Columns (each column runs up or down on its own), Frames (the shapes stay put and the
   media changes inside them) and Float (shapes drift past at different depths). Line and
   Grid can lag – each shape sets off a beat after the one ahead – and keep drifting while
   they rest. A background image sits behind it all; text or an image can sit over it. */
const SegueEngine=(()=>{
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const mod=(a,n)=>{const r=a%n;return r<0?r+n:r;};   /* 1.5: (a % n + n) % n lost a hair – 3.6 % 3.2 is 0.3999…, a frame before the cut on the beat */
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};

/* ---------------- feels ---------------- */
function bezier(x1,y1,x2,y2){
  const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
  const X=t=>((ax*t+bx)*t+cx)*t,Y=t=>((ay*t+by)*t+cy)*t,dX=t=>(3*ax*t+2*bx)*t+cx;
  return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;
    for(let i=0;i<8;i++){const e=X(t)-x;if(Math.abs(e)<1e-7)return Y(t);const d=dX(t);if(Math.abs(d)<1e-6)break;t-=e/d;}
    let lo=0,hi=1;t=x;for(let i=0;i<40;i++){const v=X(t);if(Math.abs(v-x)<1e-7)break;if(v<x)lo=t;else hi=t;t=(lo+hi)/2;}return Y(t);};}
/* spring: past the mark by about 3%, then settles – pinned to land exactly on 1 */
const springRaw=x=>1-Math.exp(-7.2*x)*Math.cos(Math.PI*2*1.05*x);
const spring=t=>t<=0?0:t>=1?1:springRaw(t)+t*(1-springRaw(1));
/* Soft: a gentle ease in and out – the least abrupt, for zooms. Coast: a short push, then a
   long glide that only just settles – fitted to Steve's phone-swipe reference (4 Nov).
   Snap (0.7): measured frame by frame from two motion-pack recordings (6 Nov) – the camera is
   rigid (everything moves as one), it holds, takes off slowly, throws across in the middle of
   the move (78% of the way by the half-way mark) and then takes the last tenth a long time
   settling. Best fit to both, six moves, rms error 1%: cubic-bezier(.84,.11,.01,.98), ~0.9 s. */
const FEEL={snap:bezier(.84,.11,.01,.98),glide:bezier(.65,0,.35,1),soft:bezier(.42,0,.58,1),coast:bezier(.18,0,.02,1),inertia:bezier(.35,.85,.2,1),spring,linear:t=>clamp(t,0,1)};
/* Through's own curve, in scale: off at once, slowing as it fills the frame – fitted to the card's growth in Steve's reference (5 Nov) */
const THROUGH=bezier(.04,.35,.76,1);
const feel=name=>FEEL[name]||FEEL.glide;

/* ---------------- sizes ---------------- */
const SIZES={'4:5':[1080,1350],'9:16':[1080,1920],'1:1':[1080,1080],'16:9':[1920,1080],'4:3':[1440,1080]};
const even=v=>{v=Math.round(clamp(+v||0,64,4096));return v-(v%2);};
function canvasSize(S){return S.cSize==='custom'?[even(S.cW),even(S.cH)]:(SIZES[S.cSize]||SIZES['4:5']).slice();}
const RATIOS={'4:5':4/5,'3:4':3/4,'2:3':2/3,'9:16':9/16,'9:19.5':9/19.5,'1:1':1,'4:3':4/3,'3:2':3/2,'16:10':16/10,'16:9':16/9,'a4p':1/Math.SQRT2,'a4l':Math.SQRT2};
function ratioOf(S,items){
  if(S.ratio==='custom')return clamp((+S.rW||1)/(+S.rH||1),.05,20);
  /* 1.0 – every kind lets each piece keep its own shape. The strips and Float size each piece by it; the kinds that
     tile need one slot for them all, and each piece is fitted inside its slot (ownShapes): the slot is the middle
     shape of them all, so the pieces come out near the same size, and Align lines them up in their slots. */
  if(S.ratio==='media'){const rs=items.filter(i=>i&&i.w&&i.h).map(i=>clamp(i.w/i.h,.05,20));if(!rs.length)return 16/10;const l=S.layout;
    if(OWNSLOT.has(l)){const q=rs.slice().sort((a,b)=>a-b);return q[q.length>>1];}
    return rs[0];}
  return RATIOS[S.ratio]||16/10;}
/* Columns and Float can give each shape its own media's shape */
function ratioEach(S,items){const r=ratioOf(S,items);return S.ratio==='media'?(it=>it&&it.w&&it.h?clamp(it.w/it.h,.05,20):r):(()=>r);}
/* the scale the presets were written at: px values in a preset are for a 1080 short side */
const unitOf=(W,H)=>Math.min(W,H)/1080;

/* ---------------- kinds ---------------- */
const kindOf=S=>{const l=S.layout||'one';return l==='row'||l==='column'?'line':l;};
const OWN=new Set(['columns','rows','frames','float','wall']);   /* kinds with their own clock */
/* which way things travel on each layout */
function dirOf(S){const d=S.dir||'left';
  if(S.layout==='row')return d==='right'?'right':'left';
  if(S.layout==='column'||S.layout==='grid')return d==='down'?'down':'up';
  return d;}
const horiz=d=>d==='left'||d==='right';
const sgnOf=d=>(d==='left'||d==='up')?1:-1;
const moveOf=S=>S.layout==='one'?(S.oneMove||'slide'):S.layout==='frames'?(S.fMove||'push'):(S.trackMove||'step');
const colsOf=S=>Math.max(1,Math.round(+S.cols)||3);
/* Columns and Rows (0.9): each strip's way (+1 down or right, −1 up or left) and speed (times round a loop; 0 holds
   it still). A pattern sets them all – Alternate, all one way, the same or varied speeds – or each strip has its own. */
const stripsOf=S=>S.layout==='columns'||S.layout==='rows';
function stripWay(S,c){const p=S.colDir||'alt';if(p==='own')return +S['sd'+c]<0?-1:1;return p==='up'?-1:p==='down'?1:(c%2?-1:1);}
function stripSpeed(S,c){const p=S.colSpeed||'same';if(p==='own'){const v=Math.round(+S['ss'+c]);return Number.isFinite(v)?clamp(v,0,8):1;}
  return p==='varied'&&moveOf(S)==='drift'?[2,3,4][c%3]:1;}
/* drifting, the slowest moving strip goes round once in Each shape × media – the rest are as many times faster */
function stripBase(S,C){if(moveOf(S)!=='drift')return 1;let m=0;for(let c=0;c<C;c++){const v=stripSpeed(S,c);if(v>0&&(!m||v<m))m=v;}return m||1;}
const framesOf=S=>Math.max(1,Math.round(+S.fCols)||1)*Math.max(1,Math.round(+S.fRows)||1);
const creepOf=S=>clamp((+S.creep||0)/100,0,.9);
/* captions fixed on the canvas belong to a shape at a time – not to the kinds with many at once */
const bleedOf=S=>S.layout==='one'&&S.oneFit==='bleed';
const capWhereOf=S=>{const w=S.capWhere||'under';if(OWN.has(S.layout)&&w==='fixed')return'under';if(bleedOf(S)&&(w==='under'||w==='above'))return'over';return w;};

/* ---------------- captions: rich text, tracking, kerning ---------------- */
const ROLES=['T','L','G'];
const FIELD={T:'title',L:'line',G:'tags'};
/* *words* take the accent colour; {#hex:words} take any colour */
function parseRich(str,accent){
  const out=[],re=/\{(#[0-9a-fA-F]{3,8})\s*:([^}]*)\}|\*([^*\n]+)\*/g;let m,last=0;
  while((m=re.exec(str))){if(m.index>last)out.push({t:str.slice(last,m.index),c:null});
    if(m[1])out.push({t:m[2],c:m[1]});else out.push({t:m[3],c:accent||null});last=re.lastIndex;}
  if(last<str.length)out.push({t:str.slice(last),c:null});return out;}
function parsePairs(s){const map=new Map();String(s||'').split(/[,;\n]+/).forEach(p=>{const m=p.trim().match(/^(\S\S)\s*([+-]?\d+(?:\.\d+)?)$/u);if(m)map.set(m[1],+m[2]);});return map;}
const mcache=new Map();
function adv(ctx,font,kern,s){const k=font+'\u0001'+kern+'\u0001'+s;let v=mcache.get(k);
  if(v===undefined){ctx.font=font;try{ctx.fontKerning=kern?'normal':'none';}catch(e){}v=ctx.measureText(s).width;mcache.set(k,v);if(mcache.size>60000)mcache.clear();}return v;}
const capCache=new Map();
function capHeight(ctx,font){const k='cap\u0001'+font;let v=mcache.get(k);if(v===undefined){ctx.font=font;const m=ctx.measureText('H');v=m.actualBoundingBoxAscent||0;mcache.set(k,v);}return v;}
function resetMeasure(){mcache.clear();capCache.clear();}

function styleOf(S,role,fonts){
  const f=fonts[S[role+'F']]||fonts.default||{family:'Helvetica Neue, Arial, sans-serif',weight:400,style:'normal'};
  const size=Math.max(1,+S[role+'S']||20);
  return{role,size,font:`${f.style||'normal'} ${f.weight||400} ${size}px ${f.family}`,track:+S[role+'Tr']||0,lead:+S[role+'Ld']||1.2,colour:S[role+'C']||'#111111',casing:S[role+'Case']||'as'};}
function caseOf(t,c){return c==='upper'?t.toUpperCase():c==='lower'?t.toLowerCase():t;}
/* one line of glyphs, each with its own x – tracking and kerning pairs exact to the unit */
function layLine(ctx,text,st,S,pairs){
  const segs=parseRich(text,S.accent),g=[];
  for(const sg of segs)for(const ch of Array.from(caseOf(sg.t,st.casing)))g.push({ch,c:sg.c});
  const kern=S.kern!==false,tr=st.track*st.size/1000;let x=0;
  for(let i=0;i<g.length;i++){const a=g[i],b=g[i+1],w=adv(ctx,st.font,kern,a.ch);a.x=x;a.w=w;
    let k=0;if(b){if(kern)k=adv(ctx,st.font,kern,a.ch+b.ch)-w-adv(ctx,st.font,kern,b.ch);k+=(pairs.get(a.ch+b.ch)||0)*st.size/1000+tr;}
    x+=w+k;}
  return{glyphs:g,width:Math.max(0,x)};}
/* an item's caption block: rows of text, then a row of tags, measured once and kept */
function capBlock(ctx,S,item,fonts){
  if(!item||item.placeholder)return null;
  const styles={};for(const r of ROLES)styles[r]=styleOf(S,r,fonts);
  const key=[ROLES.map(r=>styles[r].font+'|'+styles[r].track+'|'+styles[r].lead+'|'+styles[r].casing).join('/'),S.kern,S.pairs,S.accent,S.capGapL,S.gLook,item.title,item.line,item.tags].join('\u0002');
  let b=capCache.get(key);if(b)return b;
  const pairs=parsePairs(S.pairs),rows=[];let y=0,w=0,prev=false;
  for(const r of ['T','L']){const txt=String(item[FIELD[r]]||'');if(!txt.trim())continue;const st=styles[r];if(prev)y+=+S.capGapL||0;prev=true;
    for(const ln of txt.split('\n')){const L=layLine(ctx,ln,st,S,pairs),lh=st.size*st.lead,ch=capHeight(ctx,st.font);
      rows.push({kind:'text',st,glyphs:L.glyphs,width:L.width,y,h:lh,base:y+(lh-ch)/2+ch});y+=lh;w=Math.max(w,L.width);}}
  const tags=String(item.tags||'').split(',').map(s=>s.trim()).filter(Boolean);
  if(tags.length){const st=styles.G;if(prev)y+=+S.capGapL||0;
    const look=S.gLook||'outline',padX=look==='plain'?0:st.size*.62,h=look==='plain'?st.size*st.lead:st.size*1.9,gap=look==='plain'?st.size*.9:st.size*.42,ch=capHeight(ctx,st.font);
    let x=0;const chips=tags.map(t=>{const L=layLine(ctx,t,st,S,pairs),cw=L.width+padX*2,c={glyphs:L.glyphs,width:L.width,x,w:cw,padX};x+=cw+gap;return c;});
    const rw=Math.max(0,x-gap);rows.push({kind:'tags',st,chips,width:rw,y,h,base:y+(h-ch)/2+ch,look});y+=h;w=Math.max(w,rw);}
  b={rows,w,h:y};capCache.set(key,b);if(capCache.size>4000)capCache.clear();return b;}
/* the overlay's text: lines measured to the font's cap height, so it sits on its margin optically */
function overlayBlock(ctx,S,fonts){
  const st=styleOf(S,'O',fonts),key=['ov',st.font,st.colour,st.track,st.lead,st.casing,S.kern,S.pairs,S.accent,S.ovText].join('\u0002');
  let b=capCache.get(key);if(b)return b;
  const pairs=parsePairs(S.pairs),lines=String(S.ovText||'').split('\n').map(ln=>layLine(ctx,ln,st,S,pairs));
  b={st,lines,lh:st.size*st.lead,ch:capHeight(ctx,st.font),w:Math.max(0,...lines.map(l=>l.width))};capCache.set(key,b);return b;}

/* ---------------- the plan: when each stop holds and moves ---------------- */
/* Layers (0.6): in Slides a piece set to sit "on the one before" joins that slide rather than
   being one of its own – in front of it or behind, placed and scaled anywhere on it, in its own
   blend – and arrives, moves and leaves with it. */
function slidesOf(items){const bases=[],layers=new Map();
  for(const it of items){if(it&&it.join==='on'&&bases.length){const b=bases[bases.length-1];if(!layers.has(b))layers.set(b,[]);layers.get(b).push(it);}else bases.push(it);}
  return{bases,layers};}
/* where a clip is at a moment d after its shape arrives: from Start at, looping between Start
   and End when an end is set (0.6) */
function clipTime(it,d){const st=+it.start||0,en=+it.end||0;if(en>st+.05)return st+mod(d,en-st);return st+d;}
/* 1.3 – a clip in Slides can set its own time (Steve, 13 Nov: "'plays' … should better link to timing on screen"):
   timeBy 'clip' – on screen for as long as In to Out takes, at its own speed, so trimming it changes its time;
   timeBy 'fit' – on screen for the time set, and In to Out sped up or slowed down to fill exactly that, once.
   Otherwise (as before) it stays for the time set and loops between In and Out. */
const clipLen=it=>{const st=+it.start||0,en=+it.end>st+.05?+it.end:(+it.dur||1);return Math.max(.05,en-st);};
/* 1.5 – the beat (Slides). Every slide's time is a number of beats, so each one lands on a beat. A still takes Each
   still (½ a beat to start), a clip Each clip (a bar to start) or its own length to the nearest beat, and a piece can have
   its own. Stills in a row between clips are a run; with Runs end on the bar, a run that doesn't fill whole bars holds its
   last still to the bar line, so whatever comes next starts on a bar. A transition takes its time out of the end of the
   slide before it, so the next slide lands on its beat (and is cut short if it would take longer than that slide). */
const beatOn=S=>!!S.beat&&(S.layout||'one')==='one';
const ns=v=>Math.round(v*1e9)/1e9;
const beatSec=S=>60/clamp(+S.bpm||120,30,300);
/* 1.5 – holding on the track's high points (Steve, 1 Dec: "moments where the music speeds but the visual sits"). S.hpAt –
   when each high point comes, in beats from the reel's start (the app works them out from the track: sound.js highsNow) –
   is anchored to the music: the slide that's on as one lands stays until it's held for S.hpBars bars (2 to start), and
   everything after moves later, so the reel grows by the holds and still loops exactly. Quicken first: the stills in the
   bar before go at twice the pace, then everything stops. Holds that would start inside another are let go. */
function beatSlots(S,items){const sec=beatSec(S),N=items.length,beats=new Array(N).fill(1),runs=[],still=clamp(+S.bStill||.5,.125,8),clip=+S.bClip;let run=null,cum=0;
  const hp=S.hpOn&&Array.isArray(S.hpAt)?S.hpAt.filter(v=>v>=0).slice().sort((a,b)=>a-b):[],hb=4*clamp(Math.round(+S.hpBars||2),1,8),quick=S.hpInto==='quicken',held=[],quickened=[];let hi=0,until=-1;
  const close=()=>{if(!run)return;if(S.bFill!==false){const over=cum%4,pad=over>1e-6&&4-over>1e-6?4-over:0;if(pad){beats[run.b-1]+=pad;cum+=pad;run.pad=pad;}}run.end=cum;runs.push(run);run=null;};
  for(let i=0;i<N;i++){const it=items[i]||{},vid=it.kind==='video',own=+it.beats>0?+it.beats:0;
    let b=own||(vid?(clip>0?clip:Math.max(1,Math.round(clipLen(it)/sec))):still);
    while(hi<hp.length&&(hp[hi]<cum-1e-9||hp[hi]<until))hi++;   /* passed, or inside a hold already */
    const h=hi<hp.length?hp[hi]:Infinity;
    if(quick&&!vid&&!own&&cum>=h-4-1e-9&&cum<h-1e-9){b=Math.max(b/2,.0625);if(cum+b>h)b=h-cum;quickened.push(i);}
    if(h<cum+b-1e-9||Math.abs(h-cum)<1e-9){b=h-cum+hb;held.push({i,at:h,len:hb});until=h+hb;hi++;}
    beats[i]=b;
    if(vid){close();}else{if(!run)run={a:i,b:i,start:cum,n:0};run.b=i+1;run.n++;}
    cum+=b;}
  close();
  const at=[];let t=0;for(let i=0;i<N;i++){at.push(t);t+=beats[i];}
  return{sec,beats,runs,at,total:t,held,quickened};}
/* the move into slide k: its transition's time – but never longer than the slide before it, on the beat */
function moveInto(S,items,k,dur){const d=arrivalOf(S,items,k)==='cut'?0:dur;if(!beatOn(S)||!items.length)return d;const B=beatSlots(S,items);return Math.min(d,B.beats[mod(k-1,items.length)]*B.sec);}
function holdFor(S,items,s,hold,dur){const N=items.length,it=items[mod(s,N)],mv=k=>moveInto(S,items,k,dur);
  if(beatOn(S)&&N&&!(items[0]&&items[0].placeholder)){const B=beatSlots(S,items);return Math.max(0,B.beats[mod(s,N)]*B.sec-(N>1?mv(s+1):0));}
  if(S.layout==='one'&&it&&it.kind==='video'&&it.timeBy==='clip')return Math.max(.2,clipLen(it)-mv(s)-(N>1?mv(s+1):0));
  /* 1.8.1 – a clip with no time of its own takes Each clip, where that's set */
  return it&&+it.hold>0?+it.hold:S.layout==='one'&&it&&it.kind==='video'&&+S.cHold>0?+S.cHold:hold;}
const opaOf=it=>it&&it.opa!=null&&it.opa!==''?clamp(+it.opa/100,0,1):1;
function gcd(a,b){while(b){[a,b]=[b,a%b];}return a;}
/* Frames: what each frame shows, in turn (0.16). A piece can be given a frame of its own (its `slot`, 1 up, reading
   order) – a frame with pieces of its own shows just those. The rest are dealt round the frames left: each its share
   (as before 0.16: the next F each time), or – Each frame shows › All of them, and always when there are no more media
   than frames – every frame goes through them all, each starting somewhere different. So three pictures in three
   frames change places, where they used to sit still. */
function frameSeqs(S,items){const F=framesOf(S),N=items.length,pins=[],pool=[];for(let f=0;f<F;f++)pins.push([]);
  items.forEach((it,i)=>{const sl=Math.round(+(it&&it.slot)||0);if(sl>=1&&sl<=F)pins[sl-1].push(i);else pool.push(i);});
  const free=[];for(let f=0;f<F;f++)if(!pins[f].length)free.push(f);
  const Fu=free.length,M=pool.length,all=S.fFill==='all'||M<=Fu,seqs=[];
  for(let f=0;f<F;f++){if(pins[f].length){seqs.push(pins[f]);continue;}
    const r=free.indexOf(f),q=[];
    if(M&&all){const st=Math.max(1,Math.round(M/Fu));for(let k=0;k<M;k++)q.push(pool[mod(r*st+k,M)]);}
    else if(M){const n=M/gcd(M,Fu)|0;for(let k=0;k<n;k++)q.push(pool[mod(r+Fu*k,M)]);}
    seqs.push(q);}
  let n=1;for(const q of seqs)if(q.length>1){n=n*q.length/gcd(n,q.length);if(n>720){n=720;break;}}
  return{seqs,n};}
function stopsOf(S,N){if(S.layout==='grid'){const C=colsOf(S);return N/gcd(N,C)|0||1;}return Math.max(1,N);}
function arrivalOf(S,items,s){const it=items[mod(s,items.length)];const a=it&&it.arrive&&it.arrive!=='default'?it.arrive:null;return S.layout==='one'?(a||S.oneMove||'slide'):'slide';}
/* Float: how many places each depth has along the way, so nothing shows twice and the far
   layer's strip is long enough to cover the canvas */
function floatSetup(S,items,W,H){
  const N=Math.max(1,items.length),dir=S.dir||'up',vert=!horiz(dir),E=vert?H:W,X=vert?W:H;
  const depth=clamp((+S.depth||0)/100,0,1),Ld=depth>0.001?3:1,scales=[];
  for(let d=0;d<Ld;d++)scales.push(Ld===1?1:1-.6*depth*(Ld-1-d)/(Ld-1));
  const rf=ratioEach(S,items),b=X*clamp(+S.flSize||34,4,100)/100;
  const along=it=>{const r=rf(it);return vert?b/r:b*r;},list=items.length?items:[{}];
  const lens=list.map(along),aNear=lens.reduce((a,x)=>a+x,0)/lens.length,aMax=Math.max(...lens),sp=1+clamp(+S.spread||60,0,400)/100;
  const K=Math.max(Math.ceil(N/Ld),Math.ceil((E/scales[0]+aMax)/(aNear*sp))+1,2);
  return{vert,E,X,b,Ld,scales,K,aNear,aMax,sp,rf,along,dir};}
/* 1.0 – it needn't loop. Ends › Once through plays to where it naturally finishes – the last slide's rest (or all of
   them in view, when it pulls back) – without going round to the first again. A set length plays for that long, round
   the loop as often as it takes, and – Finish on a clean cut – stops at the end of the rest nearest to it. P.T is how
   long it plays; P.L is still the loop the motion is built on. */
function cutsOf(P){const c=[];
  if(P.segs){for(const g of P.segs)if(g.k==='hold'||g.k==='grid')c.push(g.t1);}
  else if(/step$/.test(P.kind||'')&&P.hold!=null){const cyc=P.hold+P.dur;if(cyc>0)for(let t=P.hold;t<P.L+1e-9;t+=cyc)c.push(Math.min(t,P.L));}
  return c.filter(t=>t>.05);}
function endOf(S,P){const m=S.endAs||'loop',L=P.L;if(m==='loop'||!(L>0))return L;const c=cutsOf(P);
  if(m==='once')return c.length?c[c.length-1]:L;
  const want=clamp(+S.endLen||L,.2,3600);if(S.endSnap===false||!c.length)return want;
  let best=want,bd=Infinity;const k0=Math.max(0,Math.floor(want/L)-1);
  for(let k=k0;k<=k0+2;k++)for(const x of c){const t=x+k*L,d=Math.abs(t-want);if(t>=.2&&d<bd){bd=d;best=t;}}
  return best;}
function plan(S,items){const P=plan0(S,items);P.T=endOf(S,P);
  if(beatOn(S)&&S.hpOn&&items.length&&!(items[0]&&items[0].placeholder)){const B=beatSlots(S,slidesOf(items).bases);P.held=new Set(B.held.map(h=>h.i));}
  return P;}
function plan0(S,items){
  if((S.layout||'one')==='one'&&items.length&&!(items[0]&&items[0].placeholder))items=slidesOf(items).bases;
  const N=Math.max(1,items.length),mv=moveOf(S),lay=S.layout||'one';
  const hold=Math.max(0,+S.hold||0),dur=Math.max(0,+S.dur||0),cyc=hold+dur;
  const still=()=>Math.max(.5,+S.still||8);
  if(lay==='columns'||lay==='rows'){const C=colsOf(S),seqs=stripSeqs(S,items),lens=seqs.map(q=>q.length||1),n=Math.max(...lens);
    /* sharing the media out (0.18) leaves strips of different lengths: the loop is as long as they all need to come round */
    let nl=1;for(const v of lens){nl=nl*v/gcd(nl,v);if(nl>720){nl=n;break;}}
    if(mv==='still')return{kind:'cstill',L:still(),n,C,N,seqs};
    if(mv==='drift')return{kind:'cdrift',L:Math.max(.2,n*(+S.spsh||2.5)*stripBase(S,C)),n,C,N,seqs};
    return{kind:'cstep',L:cyc>0?nl*cyc:1,n,C,N,hold,dur,seqs};}
  if(lay==='wall'){const W=wallPlan(S,N);
    if(mv==='still')return Object.assign(W,{kind:'wstill',L:still()});
    if(mv==='drift')return Object.assign(W,{kind:'wdrift',L:Math.max(.2,W.n*(+S.spsh||2.5))});
    return Object.assign(W,{kind:'wstep',L:cyc>0?W.n*cyc:1,hold,dur});}
  if(lay==='frames'){const F=framesOf(S),{seqs,n}=frameSeqs(S,items);
    if(mv==='still'||n<2)return{kind:'fstill',L:still(),n,F,N,seqs};
    return{kind:'fstep',L:cyc>0?n*cyc:1,n,F,N,hold,dur,seqs};}
  if(lay==='float'){const [W,H]=canvasSize(S),K=floatSetup(S,items,W,H).K;
    if(mv==='still')return{kind:'flstill',L:still(),K,N};
    if(mv==='drift')return{kind:'fldrift',L:Math.max(.2,K*(+S.spsh||2.5)),K,N};
    return{kind:'flstep',L:cyc>0?K*cyc:1,K,N,hold,dur};}
  const stops=stopsOf(S,N);
  if(mv==='still')return{kind:'still',L:still(),stops,N};
  /* a single slide has nothing to change to: it just stays, its movement going in and back out */
  if(lay==='one'&&items.length===1&&!items[0].placeholder){const h=holdFor(S,items,0,hold,dur);return{kind:'still',L:beatOn(S)?Math.max(.05,h):Math.max(.5,h+dur),stops,N};}
  if(mv==='drift')return{kind:'drift',L:Math.max(.2,stops*(+S.spsh||2.5)),stops,N};
  if(lay==='one'&&S.pile&&S.oneFit!=='bleed'&&stops>1)return pilePlan(S,items,stops,hold,dur);
  const pull=S.after==='pull'&&S.layout!=='grid'&&N>1;
  const segs=[];let t=0;
  const moveLen=s=>moveInto(S,items,s,dur);
  const one=S.layout==='one',holdOf=s=>one?holdFor(S,items,s,hold,dur):hold;
  for(let s=0;s<stops;s++){
    /* times kept to the nanosecond (1.5): on the beat, 0.2 + 0.2 + 0.2 must be 0.6, or a frame that falls exactly on a cut
       (12/30 s at 150 bpm) shows the slide before it */
    const hs=holdOf(s),h={k:'hold',s,t0:t,t1:ns(t+hs)};segs.push(h);t=ns(t+hs);
    if(s<stops-1||!pull){const d=moveLen(s+1);h.next=true;segs.push({k:'move',s,to:s+1,how:arrivalOf(S,items,s+1),t0:t,t1:ns(t+d),i0:h.t0});t=ns(t+d);}
    else{const zo=Math.max(.05,+S.zOut||1),gh=Math.max(0,+S.gHold||0),zi=Math.max(.05,+S.zIn||1);
      segs.push({k:'out',s,t0:t,t1:t+zo});t+=zo;segs.push({k:'grid',s,t0:t,t1:t+gh});t+=gh;segs.push({k:'in',s:stops,t0:t,t1:t+zi});t+=zi;}}
  if(t<=0){segs.length=0;segs.push({k:'hold',s:0,t0:0,t1:1});t=1;}
  /* when each stop starts arriving: video in that shape plays from its start point then */
  const arrive=new Array(stops).fill(0);
  for(const g of segs){if(g.k==='move')arrive[mod(g.to,stops)]=g.to>=stops?g.t0-t:g.t0;if(g.k==='in')arrive[0]=g.t0-t;}
  /* …and when it's finished leaving: a slide's movement runs from one to the other */
  const gone=new Array(stops).fill(t);for(const g of segs)if(g.k==='move'||g.k==='out')gone[g.s]=g.t1;
  return{kind:'step',L:t,segs,stops,N,pull,arrive,gone,hold,dur};}
/* Pile up (0.12): each slide lands on the last and they stay. The loop comes back to the first one of three ways –
   Cover: the first lands again over the pile, which fades out beneath it; Clear: the whole pile is pushed off as the first
   comes in; Unbuild: they leave last first, each going back the way it came, faster by Unbuild speed, with a short rest
   between (a rest is 'rest', so the play bar's ticks are only the slides building). */
function pilePlan(S,items,stops,hold,dur){
  const N=items.length,holdOf=s=>holdFor(S,items,s,hold,dur),moveLen=s=>moveInto(S,items,s,dur);
  const end=['cover','clear','unbuild'].includes(S.pileEnd)?S.pileEnd:'cover',segs=[];let t=0;
  for(let s=0;s<stops;s++){const hs=holdOf(s),h={k:'hold',s,t0:t,t1:ns(t+hs)};segs.push(h);t=ns(t+hs);
    if(s<stops-1){const d=moveLen(s+1);h.next=true;segs.push({k:'move',s,to:s+1,how:arrivalOf(S,items,s+1),t0:t,t1:ns(t+d),i0:h.t0});t=ns(t+d);}}
  const arrive=new Array(stops).fill(0),gone=new Array(stops).fill(0);
  if(end==='unbuild'){const sp=clamp(+S.pileBack||2,1,12);
    for(let s=stops-1;s>=1;s--){const d=moveLen(s)/sp;segs.push({k:'unmove',s,how:arrivalOf(S,items,s),t0:t,t1:t+d});t+=d;
      if(s>1){const r=holdOf(s-1)/sp;segs.push({k:'rest',s:s-1,t0:t,t1:t+r});t+=r;}}}
  else{const d=end==='clear'?Math.max(.3,dur):moveLen(0);segs[segs.length-1].next=true;segs.push({k:'move',s:stops-1,to:stops,how:end==='clear'?'clear':arrivalOf(S,items,0),end,t0:t,t1:t+d,i0:segs[segs.length-1].t0});t+=d;}
  if(t<=0)t=1;
  for(const g of segs){if(g.k==='move'&&g.to<stops)arrive[g.to]=g.t0;if(g.k==='unmove')gone[g.s]=g.t1;}
  if(end==='unbuild')gone[0]=t;else{const g=segs[segs.length-1];arrive[0]=g.t0-t;gone.fill(t);}
  return{kind:'step',L:t,segs,stops,N,pull:false,pile:end,arrive,gone,hold,dur};}
/* a segment-based plan: the segment at loop time tt */
function segAt(P,tt){let g=P.segs[P.segs.length-1];for(const x of P.segs)if(tt>=x.t0&&tt<x.t1){g=x;break;}return g;}
const glides=S=>S.layout==='row'||S.layout==='column'||S.layout==='grid';
/* the step path alone (no drifting while resting), unwrapped across loops so a shape that
   lags a beat behind reads the end of the last loop, not the start of this one */
function stepAbs(P,S,x){const k=Math.floor(x/P.L),tt=x-k*P.L,g=segAt(P,tt);let v;
  if(g.k==='hold')v=g.s;else if(g.k==='move'){const q=g.t1>g.t0?clamp((tt-g.t0)/(g.t1-g.t0),0,1):1;v=g.s+feel(S.feel)(q);}else v=P.stops;
  return v+k*P.stops;}
/* the gentle drift underneath, a stop each rest-and-move, so the two always meet at each stop */
function linAt(P,g,tt){const c=P.hold+P.dur;if(c<=0)return g.s;
  if(g.k==='hold')return g.next?g.s+(tt-g.t0)/c:g.s;if(g.k==='move')return g.s+(tt-g.i0)/c;return P.stops;}
/* where the camera is at time t */
function cameraAt(P,S,t){
  const tt=mod(t,P.L);
  if(P.kind!=='step'&&P.kind!=='drift')return{tt,p:0,z:0,k:0,seg:null};
  if(P.kind==='drift')return{tt,p:tt/(P.L/P.stops),z:0,k:0,seg:null};
  const g=segAt(P,tt);
  const k=g.t1>g.t0?clamp((tt-g.t0)/(g.t1-g.t0),0,1):1;
  const cr=glides(S)?creepOf(S):0;
  if(g.k==='hold'){const p=cr?(1-cr)*g.s+cr*linAt(P,g,tt):g.s;return{tt,p,z:0,k:0,seg:g};}
  if(g.k==='unmove'||g.k==='rest')return{tt,p:g.k==='rest'?g.s:g.s,z:0,k,seg:g};
  if(g.k==='move'){const how=g.how,e=(how==='fade'||how==='dip'||how==='focus'?FEEL.soft:how==='through'?THROUGH:feel(S.feel))(k);let p=(S.layout==='one'&&how!=='slide')?g.s:g.s+e;if(cr)p=(1-cr)*p+cr*linAt(P,g,tt);return{tt,p,z:0,k,e,seg:g,how};}
  const ez=feel(S.zFeel||'soft');
  if(g.k==='out')return{tt,p:g.s,z:ez(k),k,seg:g};
  if(g.k==='grid')return{tt,p:g.s,z:1,k,seg:g};
  return{tt,p:P.stops,z:1-ez(k),k,seg:g};}
/* Lag: each shape sets off a beat after the one ahead of it in the direction of travel, so
   the gaps open a touch mid-move and close as they land (Steve's phone-swipe reference,
   ~75 ms a shape). Ranks are counted from the leading edge; the reference stop only changes
   once every shape has landed, so nothing jumps. The beat is capped so the last one lands
   before the next move begins. */
function lagger(S,P,cam,ahead,behind){
  const lag=Math.max(0,+S.lag||0);if(!lag||P.kind!=='step'||!glides(S)||cam.z>0)return null;
  const g=cam.seg;if(!g||(g.k!=='hold'&&g.k!=='move'))return null;
  const hold=P.hold;if(hold<=0)return null;
  const R=ahead+behind,d=Math.min(lag,hold*.9/Math.max(1,R)),cr=creepOf(S);
  const tau=g.k==='hold'?cam.tt-g.t0:hold+(cam.tt-g.t0),ref=tau>=(d*R+hold)/2?g.s:g.s-1,lin=cr?linAt(P,g,cam.tt):0;
  return{d,at(k){const r=clamp(k-(ref-ahead),0,R),v=stepAbs(P,S,cam.tt-d*r);return cr?(1-cr)*v+cr*lin:v;}};}
/* a shape stepping on its own clock: rest, move with the feel, drifting a little throughout */
function cycPos(t,hold,dur,fn,cr){const c=hold+dur;if(c<=0)return 0;const k=Math.floor(t/c),tau=t-k*c;
  const e=tau<hold?0:dur>0?fn((tau-hold)/dur):1;return k+(1-cr)*e+cr*tau/c;}

/* ---------------- geometry ---------------- */
function capReserve(S,items,ctx,fonts){
  let capH=0;const where=capWhereOf(S),capOn=S.capOn&&(where==='under'||where==='above');
  if(S.capOn&&ctx)for(const it of items){const b=capBlock(ctx,S,it,fonts);if(b)capH=Math.max(capH,b.h);}
  return{capH,reserve:capOn&&capH>0?capH+(+S.capSpace||0):0};}
function geometry(S,items,ctx,fonts,W,H){
  const r=ratioOf(S,items),u=unitOf(W,H),lay=S.layout||'one';
  /* room for captions under or above each shape: the tallest block among the items */
  const {capH,reserve}=capReserve(S,items,ctx,fonts);
  const size=clamp(+S.size||80,1,300)/100,gap=Math.max(0,+S.gap||0);let sw,sh;
  if(lay==='one'){if(S.oneFit==='bleed'){sw=W;sh=H;}
    else{const bw=W,bh=Math.max(1,H-reserve),q=S.oneFit==='own'||(S.oneFit==='shape'&&S.ratio==='media')?bw/bh:r;if(bw/bh>q){sh=bh*size;sw=sh*q;}else{sw=bw*size;sh=sw/q;}}}
  else if(lay==='row'){sh=Math.max(1,H-reserve)*size;sw=sh*r;}
  else if(lay==='column'){sw=W*size;sh=sw/r;}
  else{const C=colsOf(S);sw=Math.max(1,(W*size-(C-1)*gap)/C);sh=sw/r;}
  const slotW=sw,slotH=sh+reserve,d=dirOf(S),hz=lay==='row'||(lay==='one'&&horiz(d));
  const pitch=lay==='one'?(hz?W:H):lay==='grid'?slotH+gap:(hz?slotW+gap:slotH+gap);
  /* True to scale: one scale for every slide, set by the one that fits least – so a smaller
     piece shows smaller. Fit each: every slide as big as the space allows. */
  let rel=null;
  if(lay==='one'&&S.oneFit==='own'&&S.ownScale==='true'){let k=Infinity;for(const it of items)if(it&&it.w&&it.h)k=Math.min(k,Math.min(sw/it.w,sh/it.h));
    if(isFinite(k))rel=it=>it&&it.w&&it.h?k/Math.min(sw/it.w,sh/it.h):1;}
  /* 1.1 – a Line of pieces each their own shape is packed: every piece its own width (or height, in a column) and the
     same gap between each pair (Steve, 12 Nov: "the margins should be equal on this one") – not equal slots with
     unequal gaps. pack.c is each piece's middle along the line, pack.L the length of one time round. */
  let pack=null;
  if((lay==='row'||lay==='column')&&S.ratio==='media'&&items.length&&items.every(it=>it&&!it.placeholder&&it.w&&it.h)){
    const e=items.map(it=>lay==='row'?sh*clamp(it.w/it.h,.05,20):sw/clamp(it.w/it.h,.05,20)+reserve),c=[];let x=0;
    for(let i=0;i<e.length;i++){c.push(x+e[i]/2);x+=e[i]+gap;}
    pack={e,c,L:x,min:Math.min(...e),max:Math.max(...e)};}
  return{W,H,u,r,sw,sh,slotW,slotH,reserve,capH,pitch,gap,dir:d,sgn:sgnOf(d),hz,lay,rel,pack,cx:W/2+(+S.nudgeX||0),cy:H/2+(+S.nudgeY||0)};}
/* a shape's rectangle inside its slot (the slot holds the caption too) */
function shapeIn(G,S,cx,cy,sc){const w=G.sw*sc,h=G.sh*sc,top=cy-G.slotH*sc/2;
  const y=S.capOn&&capWhereOf(S)==='above'&&G.reserve?top+G.reserve*sc:top;return{x:cx-w/2,y,w,h};}

/* ---------------- the scene: what's drawn where, at time t ---------------- */
function scene(S,items,ctx,fonts,W,H,t){
  const real=items.length>0;let list=real?items:placeholders(6,S),layers=null;
  if(S.layout==='one'&&real){const g=slidesOf(list);list=g.bases;if(g.layers.size)layers=g.layers;}
  if(OWN.has(S.layout)&&S.capWhere==='fixed')S=Object.assign({},S,{capWhere:capWhereOf(S)});
  if(bleedOf(S))S=Object.assign({},S,{radius:0,mat:0,edge:false,fit:'fill',nudgeX:0,nudgeY:0,shapeBg:S.bg});
  else if(S.layout==='one'&&S.oneFit==='own')S=Object.assign({},S,{fit:'fill',shapeBg:'rgba(0,0,0,0)'});
  const G=geometry(S,list,ctx,fonts,W,H),P=plan(S,list),cam=cameraAt(P,S,t),N=list.length,ops=[];
  /* how long since shape i arrived – video plays from its start point then */
  const since=i=>{if(P.kind!=='step'||S.layout==='grid')return cam.tt;const d=cam.tt-P.arrive[mod(i,P.stops)];return mod(d+P.L/2,P.L)-P.L/2;};
  const vt=i=>{const it=list[i];if(!it||it.kind!=='video')return null;
    /* Fit: In to Out, once, across exactly the time it's in view – from starting to arrive to finishing leaving */
    if(it.timeBy==='fit'&&S.layout==='one'){let V=P.L;if(P.kind==='step'&&P.gone){const s=mod(i,P.stops);V=mod(P.gone[s]-P.arrive[s],P.L)||P.L;}else if(P.kind==='still')V=P.L;
      const st=+it.start||0,d=P.kind==='step'?mod(cam.tt-P.arrive[mod(i,P.stops)],P.L):mod(cam.tt,P.L);return st+clamp(d/V,0,.9999)*clipLen(it);}
    return clipTime(it,since(i));};
  const reveal=i=>{if(!S.capOn||S.capReveal==='none'||P.kind!=='step')return 1;
    let d=cam.tt-P.arrive[mod(i,P.stops)];d=mod(d+P.L/2,P.L)-P.L/2;
    const seg=P.segs.find(g=>(g.k==='move'&&mod(g.to,P.stops)===mod(i,P.stops))||(g.k==='in'&&mod(i,P.stops)===0));
    const lead=seg?(seg.t1-seg.t0)*(seg.k==='in'?.7:.45):0;return clamp((d-lead)/Math.max(.05,+S.capRevealDur||.8),0,1);};
  const push=(i,rect,o)=>ops.push(Object.assign({i,item:list[i],rect,alpha:1,scale:1,rev:reveal(i),capAlpha:1,time:vt(i),since:since(i)},o||{}));
  /* 1.6 – Over the last (Steve, 3 Dec: make a slide smaller than the canvas "and then what is below is shown underneath
     it. if its a film, it continues playing whilst the new ones are on screen" – until now, a layer on the slide above,
     duplicated, with the copy's layer deleted). A slide set Over the last lands on the slide before, which stays beneath
     it as it was – and the one beneath that, if it sat over one too – until a slide that isn't over the last comes in. */
  const U=S.layout==='one'&&real&&!P.pile&&P.kind==='step'&&N>1&&list.some((it,i)=>i>0&&it.join==='over')?underKit(S,P,cam,list,N):null;
  const pushU=U?(i,rect,o)=>{U.chain(i,rect,o,push);push(i,rect,U.top(i,o));}:push;
  if(stripsOf(S))columnsScene(S,P,cam,list,ctx,fonts,W,H,push);
  else if(S.layout==='frames')framesScene(S,P,cam,list,ctx,fonts,W,H,push);
  else if(S.layout==='float')floatScene(S,P,cam,list,W,H,push,ops);
  else if(S.layout==='wall')wallScene(S,P,cam,list,ctx,fonts,W,H,push);
  else if(S.layout==='one'&&P.pile)pileScene(S,G,P,cam,N,push);
  else if(cam.z>0&&P.kind==='step'&&S.layout!=='grid')pullScene(S,G,P,cam,N,push);
  else if(S.layout==='grid')gridScene(S,G,P,cam,N,push);
  else if(U&&cam.seg&&cam.seg.k==='move'&&U.over(mod(cam.seg.to,N)))overArrive(S,G,cam,N,push,U);
  else if(S.layout==='one'&&cam.seg&&cam.seg.k==='move'&&cam.how!=='slide')oneMove(S,G,cam,N,pushU);
  else trackScene(S,G,P,cam,N,pushU);
  if(S.ratio==='media'&&OWNSLOT.has(S.layout)&&real)ownShapes(S,ops);
  if(S.layout==='one'){oneFinish(S,G,P,cam,ops);if(layers){const lo=layerOps(S,G,ops,layers);ops.length=0;ops.push(...lo);}}
  else innerMove(S,ops,cam.tt!=null?cam.tt:t,P.L);
  /* a caption fixed on the canvas: the current shape's, handing over during a move */
  let fixed=null;
  if(S.capOn&&capWhereOf(S)==='fixed'&&real&&!OWN.has(S.layout)){const cur=mod(Math.round(cam.p),N);
    if(cam.seg&&cam.seg.k==='move'){const a=mod(cam.seg.s,N),b=mod(cam.seg.to,N),k=cam.k;fixed=k<.5?{i:a,alpha:1-k*2,rev:1}:{i:b,alpha:1,rev:reveal(b)};}
    else fixed={i:cur,alpha:1-cam.z,rev:reveal(cur)};}
  return{W,H,G,P,cam,ops,fixed,list,real,S,mid:ops.mid};}
/* movement inside the shapes, for the kinds that aren't Slides (0.11): the picture in every shape zooms in a little and
   back, or drifts round, once over the loop – each shape at its own point in the cycle (from its key), so they don't
   move in step, and the loop still joins up exactly. Only where the picture fills its shape. */
function innerMove(S,ops,t,L){const m=S.inMove||'none';if(m==='none'||!(L>0)||(S.fit==='fit'&&S.ratio!=='media'))return;const a=clamp(+S.inAmt||0,0,40)/100;if(!a)return;
  const n=Math.max(1,Math.round(L/8));   /* a breath of about 8 s, a whole number of them in the loop; each picture its own phase */
  for(const o of ops){if(!o.item||o.inner||o.layer)continue;let h=2166136261;for(const ch of String(o.key||o.i)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;
    const th=2*Math.PI*(n*t/L+(h>>>0)/4294967296);
    if(m==='zoom')o.inner={s:1+a*(.5-.5*Math.cos(th)),x:0,y:0};
    else if(m==='drift')o.inner={s:1+a,x:a*.48*Math.sin(th),y:a*.32*Math.cos(th)};}}
/* 1.0 – each piece its own shape, in the kinds that tile: fitted inside its slot, and lined up in it (top, middle or
   bottom; left, centre or right) so a row of mixed pieces can share a baseline, a column an edge */
const OWNSLOT=new Set(['row','column','grid','wall','frames']);
function ownShapes(S,ops){const v=S.ownV||'mid',h=S.ownH||'mid';
  for(const o of ops){const it=o.item;if(!it||it.placeholder||!it.w||!it.h||o.layer)continue;const r=o.rect,q=it.w/it.h;let w=r.w,hh=r.h;if(w/hh>q)w=hh*q;else hh=w/q;
    o.slot=r;o.rect={x:h==='start'?r.x:h==='end'?r.x+r.w-w:r.x+(r.w-w)/2,y:v==='start'?r.y:v==='end'?r.y+r.h-hh:r.y+(r.h-hh)/2,w,h:hh};}}
function placeholders(n,S){return Array.from({length:n},(_,i)=>({placeholder:true,n:i+1,kind:'image'}));}
function trackScene(S,G,P,cam,N,push){
  if(G.pack&&G.pack.c.length===N){const K=G.pack,ext=G.hz?G.W:G.H,p=cam.p,C=k=>Math.floor(k/N)*K.L+K.c[mod(k,N)],at=q=>{const f=Math.floor(q),t=q-f;return C(f)+(C(f+1)-C(f))*t;};
    const mp=Math.max(1,K.min+G.gap),span=Math.min(400,Math.ceil((ext/2+K.max)/mp)+1),vis=Math.ceil((ext/2+K.max/2)/mp),lg=lagger(S,P,cam,vis,vis+1),above=S.capOn&&capWhereOf(S)==='above'&&G.reserve;
    for(let k=Math.floor(p)-span;k<=Math.ceil(p)+span;k++){const pk=lg?lg.at(k):p,off=(C(k)-at(pk))*G.sgn,e=K.e[mod(k,N)],cx=G.hz?G.cx+off:G.cx,cy=G.hz?G.cy:G.cy+off,r0=shapeIn(G,S,cx,cy,1);
      const r=G.hz?{x:cx-e/2,y:r0.y,w:e,h:r0.h}:{x:r0.x,y:cy-e/2+(above?G.reserve:0),w:r0.w,h:e-G.reserve};
      if(r.x>=G.W||r.x+r.w<=0||r.y-G.reserve>=G.H||r.y+r.h+G.reserve<=0)continue;push(mod(k,N),r,{key:'t'+k,k});}return;}
  const ext=G.hz?G.W:G.H,slot=G.hz?G.slotW:G.slotH,span=Math.ceil((ext/2+slot)/G.pitch)+1,p=cam.p;
  const vis=Math.ceil((ext/2+slot/2)/G.pitch),lg=lagger(S,P,cam,vis,vis+1);
  for(let k=Math.floor(p)-span;k<=Math.ceil(p)+span;k++){
    const pk=lg?lg.at(k):p,off=(k-pk)*G.pitch*G.sgn,cx=G.hz?G.cx+off:G.cx,cy=G.hz?G.cy:G.cy+off;
    const r=shapeIn(G,S,cx,cy,1);if(r.x>=G.W||r.x+r.w<=0||r.y-G.reserve>=G.H||r.y+r.h+G.reserve<=0)continue;push(mod(k,N),r,{key:'t'+k,k});}}
function gridScene(S,G,P,cam,N,push){
  const C=colsOf(S),span=Math.ceil((G.H/2+G.slotH)/G.pitch)+1,p=cam.p;
  const vis=Math.ceil((G.H/2+G.slotH/2)/G.pitch),lg=lagger(S,P,cam,vis,vis+1);
  for(let r=Math.floor(p)-span;r<=Math.ceil(p)+span;r++){const pr=lg?lg.at(r):p,cy=G.cy+(r-pr)*G.pitch*G.sgn;
    for(let c=0;c<C;c++){const cx=G.cx+(c-(C-1)/2)*(G.slotW+G.gap);push(mod(r*C+c,N),shapeIn(G,S,cx,cy,1),{key:'g'+r+'.'+c});}}}
/* 1.6 – Over the last. What's beneath a slide is the slide before it, and so on down while each sits over the last; they
   lie in the same frame as the one on top and go with it when it goes. Beneath, they stay as they were when the next
   one landed – their movement finished, no caption – except a clip, which (by its own Beneath) plays on from where it
   was, past Out to the end of the file and round from In; or loops In to Out as it did; or holds the frame it was on.
   The slide on top isn't filled with the shapes' colour, so where its picture doesn't reach, what's beneath shows. */
function underKit(S,P,cam,list,N){
  const over=i=>i>0&&i<N&&!!list[i]&&list[i].join==='over',L=P.L,arr=j=>P.arrive[mod(j,P.stops)];
  const chainOf=i=>{const c=[];let j=mod(i,N);while(over(j)&&c.length<N-1){j--;c.push(j);}return c;};
  const sinceU=j=>mod(cam.tt-arr(j),L);
  /* a clip's own time d seconds after it began to arrive (as the scene's own: In to Out round, or fitted) */
  const slot=j=>{if(!P.gone)return L;const s=mod(j,P.stops);return mod(P.gone[s]-P.arrive[s],L)||L;};
  const own=(it,j,d)=>{if(it.timeBy==='fit'){const st=+it.start||0;return st+clamp(d/slot(j),0,.9999)*clipLen(it);}return clipTime(it,d);};
  const timeU=(j,up)=>{const it=list[j];if(!it||it.kind!=='video')return null;const d=sinceU(j),dh=mod(arr(up)-arr(j),L),m=it.under||'on';
    const e=Math.min(1e-3,dh/2);if(m==='hold'||d<dh)return own(it,j,Math.min(d,dh-e));   /* the frame it was on as it was covered */
    if(m==='loop'){if(it.timeBy==='fit'){const st=+it.start||0;return st+mod(d/slot(j),1)*clipLen(it);}return clipTime(it,d);}
    /* plays on: on from where it was when the next began to land, at the speed it was playing */
    /* (from just before it was covered: a clip whose In to Out fills its time is at Out then, not back at In) */
    const st=+it.start||0,rate=it.timeBy==='fit'?clipLen(it)/slot(j):1,x=own(it,j,dh-e)+(d-dh+e)*rate,end=+it.dur||0;
    return end>st+.05&&x>=end-.02?st+mod(x-st,Math.max(.05,end-.02-st)):x;};
  return{over,
    /* the ones beneath slide i, the deepest first, in i's frame with i's move */
    chain(i,rect,o,push){o=o||{};const c=chainOf(i),k0=o.k!=null?o.k:i;
      for(let d=c.length;d>=1;d--){const j=c[d-1],up=d>=2?c[d-2]:mod(i,N);push(j,rect,Object.assign({},o,{k:k0-d,under:true,capAlpha:0,time:timeU(j,up),since:sinceU(j),key:null}));}},
    top(i,o){return over(mod(i,N))?Object.assign({},o,{noFill:true}):o;},
    timeU,sinceU};}
/* a slide landing over the last: what's there stays put, and only the new one moves – by its own transition, as a slide
   in Pile up arrives */
function overArrive(S,G,cam,N,push,U){
  const kb=cam.seg.to,ka=kb-1,a=mod(ka,N),b=mod(kb,N),e=cam.e==null?cam.k:cam.e,how=cam.how,at=(sc,dx,dy)=>shapeIn(G,S,G.cx+(dx||0),G.cy+(dy||0),sc);
  U.chain(a,at(1),{k:ka},push);push(a,at(1),U.top(a,{k:ka,capAlpha:1-e,time:U.timeU(a,b),since:U.sinceU(a)}));
  if(how==='cut'&&e<1)return;
  let x=0,y=0,scl=1,al=1;const o={k:kb,noFill:true};
  if(how==='slide'||how==='stack'){const off=(1-e)*G.pitch*G.sgn;if(G.hz)x=off;else y=off;}
  else if(how==='fade'||how==='dip')al=e;
  else if(how==='focus'){al=e;o.blur=.05*Math.min(G.W,G.H)*(1-e);}
  else if(how==='zoom'){scl=.9+.1*e;al=smooth(e*1.15);}
  else if(how==='through')scl=Math.pow(.12,1-e);
  else if(how==='wipe'){const W=G.W,H=G.H,d=G.dir,cx=d==='left'?W*(1-e):W*e,cy=d==='up'?H*(1-e):H*e;
    o.clip=d==='left'?{x:cx,y:0,w:W-cx,h:H}:d==='right'?{x:0,y:0,w:cx,h:H}:d==='up'?{x:0,y:cy,w:W,h:H-cy}:{x:0,y:0,w:W,h:cy};}
  else if(how==='open'){const w=G.W*e,h=G.H*e;o.clip={x:(G.W-w)/2,y:(G.H-h)/2,w,h};}
  o.alpha=al;o.scale=scl;push(b,at(scl,x,y),o);}
/* One: the moves that aren't a slide */
function oneMove(S,G,cam,N,push){
  const ka=cam.seg.s,kb=cam.seg.to,a=mod(ka,N),b=mod(kb,N),e=cam.e,how=cam.how,at=(sc,dx,dy)=>shapeIn(G,S,G.cx+(dx||0),G.cy+(dy||0),sc);
  /* when the next one won't cover this one exactly (slides of their own shapes, or this one
     grown bigger), this one fades as it goes, so nothing is left showing round the edge */
  const own=S.oneFit==='own',bleed=bleedOf(S);
  if(how==='fade'){push(a,at(1),{capAlpha:1-e,alpha:own?1-e:1,k:ka});push(b,at(1),{alpha:e,k:kb});return;}
  /* focus (1.1, Steve's first recording of 12 Nov): this one goes out of focus as the next comes into it */
  if(how==='focus'){const B=.05*Math.min(G.W,G.H);push(a,at(1),{capAlpha:1-e,alpha:own?1-e:1,blur:B*e,k:ka});push(b,at(1),{alpha:e,blur:B*(1-e),k:kb});return;}
  /* dip: out to the background, then the next up from it */
  if(how==='dip'){if(e<.5)push(a,at(1),{alpha:1-smooth(e*2),k:ka});else push(b,at(1),{alpha:smooth(e*2-1),k:kb});return;}
  /* wipe: a straight edge crosses the canvas, the next on one side of it, this one on the other */
  if(how==='wipe'){const W=G.W,H=G.H,d=G.dir,x=d==='left'?W*(1-e):W*e,y=d==='up'?H*(1-e):H*e;
    const [ca,cb]=d==='left'?[{x:0,y:0,w:x,h:H},{x,y:0,w:W-x,h:H}]:d==='right'?[{x,y:0,w:W-x,h:H},{x:0,y:0,w:x,h:H}]:d==='up'?[{x:0,y:0,w:W,h:y},{x:0,y,w:W,h:H-y}]:[{x:0,y,w:W,h:H-y},{x:0,y:0,w:W,h:y}];
    push(a,at(1),{clip:ca,k:ka});push(b,at(1),{clip:cb,k:kb});return;}
  /* open: a window opens from the middle, the next one behind it at its full size */
  if(how==='open'){const W=G.W,H=G.H,w=W*e,h=H*e,c={x:(W-w)/2,y:(H-h)/2,w,h};push(a,at(1),{clip:Object.assign({out:true},c),k:ka});if(e>0)push(b,at(1),{clip:c,k:kb});return;}
  /* through: the next one comes up from a small card in the middle – growing in scale, so it
     reads as distance, on its own curve – while this one is carried on past (Steve's reference, 5 Nov) */
  if(how==='through'){const s0=.12,sb=Math.pow(s0,1-e),sa=1+.18*e;push(a,at(sa),{scale:sa,alpha:bleed?1:1-smooth(e),k:ka});push(b,at(sb),{scale:sb,k:kb});return;}
  if(how==='cut'){push(e<1?a:b,at(1),{k:e<1?ka:kb});return;}
  if(how==='zoom'){push(a,at(1+.06*e),{scale:1+.06*e,capAlpha:1-e,alpha:bleed?1:1-smooth(e),k:ka});push(b,at(.9+.1*e),{alpha:smooth(e*1.15),scale:.9+.1*e,k:kb});return;}
  /* stack: the next one slides in over this one */
  const off=(1-e)*G.pitch*G.sgn;push(a,at(1-.04*e),{scale:1-.04*e,capAlpha:1-e,alpha:own?1-smooth(e):1,k:ka});push(b,at(1,G.hz?off:0,G.hz?0:off),{k:kb});}
/* Pile up (0.12): every slide that has landed, oldest at the bottom, each where it was put (and scattered a little, if
   Scatter's up – the same for a slide every time it comes round); the newest arrives by its own transition. Keep: only
   so many – the one dropping off fades as the next lands on it. No dimming. */
function pileScene(S,G,P,cam,N,push){
  const tt=cam.tt,stops=P.stops,ease=(how,q)=>(how==='fade'||how==='dip'||how==='focus'?FEEL.soft:how==='through'?THROUGH:feel(S.feel))(clamp(q,0,1));
  const q=g=>g.t1>g.t0?(tt-g.t0)/(g.t1-g.t0):1;
  /* each slide's progress, 0 (not here) to 1 (landed), and how it came or goes */
  const e=new Array(stops+1).fill(0),how=new Array(stops+1).fill('cut');e[0]=1;
  for(const g of P.segs){
    if(g.k==='move'&&!g.end){how[g.to]=g.how;e[g.to]=tt>=g.t1?1:tt>=g.t0?ease(g.how,q(g)):0;}
    else if(g.k==='move'&&g.end){how[stops]=g.how;e[stops]=tt>=g.t0?ease(g.how==='clear'?S.oneMove:g.how,q(g)):0;}}
  for(const g of P.segs)if(g.k==='unmove'&&tt>=g.t0)e[g.s]=tt>=g.t1?0:ease(g.how,1-q(g));
  const keep=Math.max(0,Math.round(+S.pileKeep||0)),sc=clamp(+S.pileScatter||0,0,100)/100,end=P.pile,eEnd=e[stops];
  const scat=i=>{if(!sc)return[0,0,0];const m=Math.min(G.sw,G.sh);return[(hash(i*7+1,29)-.5)*.5*m*sc,(hash(i*11+3,31)-.5)*.5*m*sc,0];};   /* no tilt (0.13 – Steve: 'keep straight') */
  const D=G.pitch*1.2,hz=G.hz,sg=G.sgn;
  let top=-1;for(let s=0;s<stops;s++)if(e[s]>0)top=s;
  const put=(k,ek,hw,o)=>{const i=mod(k,N),[dx,dy,rot]=scat(i);o=Object.assign({k,rot},o);let x=dx,y=dy,scl=1,a=o.alpha==null?1:o.alpha;
    if(hw==='slide'||hw==='stack'){const off=(1-ek)*G.pitch*sg;if(hz)x+=off;else y+=off;}
    else if(hw==='fade'||hw==='dip'||hw==='focus')a*=ek;
    else if(hw==='zoom'){scl=.9+.1*ek;a*=smooth(ek*1.15);}
    else if(hw==='through')scl=Math.pow(.12,1-ek);
    else if(hw==='wipe'){const W=G.W,H=G.H,d=G.dir,cx=d==='left'?W*(1-ek):W*ek,cy=d==='up'?H*(1-ek):H*ek;
      o.clip=d==='left'?{x:cx,y:0,w:W-cx,h:H}:d==='right'?{x:0,y:0,w:cx,h:H}:d==='up'?{x:0,y:cy,w:W,h:H-cy}:{x:0,y:0,w:W,h:cy};}
    else if(hw==='open'){const w=G.W*ek,h=G.H*ek;o.clip={x:(G.W-w)/2,y:(G.H-h)/2,w,h};}
    if(o.shift){if(hz)x+=o.shift;else y+=o.shift;}
    if(o.ds)scl*=o.ds;
    const r=shapeIn(G,S,G.cx+x,G.cy+y,scl);o.alpha=a;o.scale=scl;push(i,r,o);};
  /* Deck (1.0, Steve's reference of 12 Nov): the pile reads as a deck of cards – each one beneath the top sits a step
     back the way the cards come from, a touch smaller, so their edges show; up to three show, the next fades. With
     Cover the deck goes round for ever: under the first are the last few, so the loop joins with nothing changing. */
  const deck=clamp(+S.pileDeck||0,0,100)/100,dStep=deck*.11*Math.min(G.sw,G.sh),dSc=n=>1-.085*deck*n,   /* 1.1: each one back is clearly narrower, so its sides step in – depth */dA=n=>clamp(4-n,0,1);
  if(deck>0&&end==='cover'){let k=top<0?0:top,ek=1,hw='cut';
    if(eEnd>0){k=stops;ek=eEnd;hw=how[stops];}else if(top>=0&&e[top]<1){ek=e[top];hw=how[top];}
    const depth=Math.min(keep?keep:4,4,N-1);
    for(let d=depth;d>=1;d--){const n=d-1+ek,a=d===depth?Math.min(dA(n),depth<4?1-ek:1):dA(n);if(a<=0)continue;
      put(k-d,1,'cut',{alpha:a,capAlpha:d===1?1-ek:0,shift:-sg*n*dStep,ds:dSc(n)});}
    put(k,ek,hw,{});return;}
  /* the pile: pushed off together when it clears; fading beneath the first when it's covered */
  const out=end==='clear'?-eEnd*D*sg:0,under=end==='cover'?1-smooth(eEnd):1;
  for(let s=0;s<stops;s++){if(e[s]<=0)continue;
    let a=under;if(keep&&s+keep<stops)a*=1-e[s+keep];if(a<=0)continue;
    const landed=s<top||(e[s]>=1&&s===top),hw=landed?'cut':how[s];
    /* how far beneath the top this one is – the one arriving counts as it lands */
    let n=0;if(deck>0){for(let j=s+1;j<=top;j++)n+=e[j];a*=dA(n);if(a<=0)continue;}
    put(s,landed?1:e[s],hw,{alpha:a,capAlpha:s===top?1:s===top-1?1-e[top]:0,shift:out-(deck>0?sg*n*dStep:0),ds:deck>0?dSc(n):0});}
  /* the first again, coming round */
  if(eEnd>0){if(end==='clear')put(stops,1,'cut',{shift:(1-eEnd)*D*sg});else put(stops,eEnd,how[stops],{});}}
/* One, last of all: slides that keep their own shape are fitted into their space, and each
   slide gets its movement – a zoom, a drift or parallax that runs evenly from the moment it
   starts arriving to the moment it's gone, so it never stops on screen. As it is moves the
   whole slide (nothing of the work is cropped); full bleed and In a shape move the picture
   inside its frame; parallax moves the frame one way and the picture the other. */
const KB_VARY=['in','drift','out','back'];
function moveKind(S,it,i){let m=it&&it.moves&&it.moves!=='default'?it.moves:(S.kb||'none');if(m==='vary')m=KB_VARY[mod(i,4)];if(m==='parallax'&&bleedOf(S))m='drift';return m;}
function uOf(P,cam,k){
  if(P.kind==='still')return(1-Math.cos(2*Math.PI*cam.tt/P.L))/2;   /* in and back out, so it joins up */
  if(P.kind!=='step'||!P.gone)return 0;if(P.pile==='unbuild'&&mod(k,P.stops)===0)return(1-Math.cos(2*Math.PI*cam.tt/P.L))/2;const s=mod(k,P.stops),A=P.arrive[s]+P.L*Math.floor(k/P.stops);
  return clamp((cam.tt-A)/Math.max(1e-6,P.gone[s]-P.arrive[s]),0,1);}
function oneFinish(S,G,P,cam,ops){
  const own=S.oneFit==='own',amt0=clamp((+S.kbAmt||0)/100,0,.5),where=capWhereOf(S),d=G.dir,hz=horiz(d),sg=sgnOf(d)*-1;
  for(const o of ops){if(o.k==null||!o.item)continue;let r=o.rect;o.key='s'+o.k+(o.under?'u':'');o.space=r;
    /* its own shape: As it is – and, from 1.0, In a shape with Each media's own; Align says where in its space it sits */
    if((own||(S.oneFit==='shape'&&S.ratio==='media'))&&o.item.w&&o.item.h){const q=o.item.w/o.item.h,f=own&&G.rel?G.rel(o.item):1;let w=r.w,h=r.h;if(w/h>q)w=h*q;else h=w/q;w*=f;h*=f;
      const av=S.ownV||'mid',ah=S.ownH||'mid';
      const y=where==='under'&&S.capOn?r.y+r.h-h:where==='above'&&S.capOn?r.y:av==='start'?r.y:av==='end'?r.y+r.h-h:r.y+(r.h-h)/2;r={x:ah==='start'?r.x:ah==='end'?r.x+r.w-w:r.x+(r.w-w)/2,y,w,h};}
    /* As it is: this slide's own size and position, set in Media or by dragging it on the canvas */
    if(own){const z=clamp((+o.item.zm||100)/100,.2,4),w=r.w*z,h=r.h*z;r={x:r.x-(w-r.w)/2+(+o.item.ox||0)*G.u,y:r.y-(h-r.h)/2+(+o.item.oy||0)*G.u,w,h};o.whole=true;}
    /* In a shape (0.13): the shape itself can be moved and sized for this slide too – its own Position and Size (fz); the crop keeps px, py, zm */
    else if(S.oneFit==='shape'){const z=clamp((+o.item.fz||100)/100,.2,4),w=r.w*z,h=r.h*z;r={x:r.x-(w-r.w)/2+(+o.item.ox||0)*G.u,y:r.y-(h-r.h)/2+(+o.item.oy||0)*G.u,w,h};o.frame=true;}
    /* 1.5 – a slide holding on a high point pushes in slowly (While it holds › Slow push in): 8%, or the Amount if that's more */
    /* 1.7 – a piece's own movement (Steve, 4 Dec: "simple pan up down left right with inertia / or movement types (and the
       amount)"): its own Amount, and its Feel – Steady all the way, Glides (quick to start, easing to a stop, like
       something thrown) or Smooth (easing in and out) */
    const it=o.item,own_=it.moves&&it.moves!=='default',amtI=+it.mvAmt>0?clamp(+it.mvAmt/100,0,.5):own_&&!(amt0>0)?.06:amt0;
    const hold=P.held&&P.held.has(mod(o.k,P.stops||1))&&S.hpMove!=='still',m=hold?'in':moveKind(S,it,o.i),pre=r,amt=hold?Math.max(amtI,.08):amtI;
    const fe=it.mvFeel||'steady',ease=u=>fe==='glide'?1-Math.pow(1-u,2.4):fe==='smooth'?(1-Math.cos(Math.PI*u))/2:u;
    if(m==='left'||m==='right'||m==='up'||m==='down'){if(amt>0){const u=ease(uOf(P,cam,o.k)),ph=m==='left'||m==='right',off=(m==='left'||m==='up'?-1:1)*(u-.5)*amt;
        if(own)r=Object.assign({},r,ph?{x:r.x+off*r.w}:{y:r.y+off*r.h});else o.inner={s:1+amt,x:ph?off:0,y:ph?0:off};}}
    else if(m!=='none'&&amt>0){const u=ease(uOf(P,cam,o.k)),off=(m==='back'?-sg:sg)*(u-.5)*amt;
      if(m==='in'||m==='out'){const z=1+amt*(m==='in'?u:1-u);if(own){const w=r.w*z,h=r.h*z;r={x:r.x-(w-r.w)/2,y:r.y-(h-r.h)/2,w,h};}else o.inner={s:z,x:0,y:0};}
      else if(m==='drift'||m==='back'){if(own)r=Object.assign({},r,hz?{x:r.x+off*r.w}:{y:r.y+off*r.h});else o.inner={s:1+amt,x:hz?off:0,y:hz?0:off};}
      else if(m==='parallax'){r=Object.assign({},r,hz?{x:r.x+off*r.w}:{y:r.y+off*r.h});o.inner={s:1+amt,x:hz?-off:0,y:hz?0:-off};}}
    /* the slide's movement as one move – layers on it go with it */
    let ms=r.w/Math.max(1e-6,pre.w),tx=(r.x+r.w/2)-(pre.x+pre.w/2),ty=(r.y+r.h/2)-(pre.y+pre.h/2);
    if(o.inner&&m!=='parallax'){ms*=o.inner.s;tx+=o.inner.x*r.w;ty+=o.inner.y*r.h;}
    o.mv={s:ms,cx:pre.x+pre.w/2,cy:pre.y+pre.h/2,tx,ty};
    /* 1.0 – a piece turned: its own angle (Media, or just outside a corner on the canvas), about its centre */
    const rd=(own||S.oneFit==='shape')?(+o.item.rot||0)*Math.PI/180:0;if(rd)o.rot=(o.rot||0)+rd;
    o.rect=r;if(o.rot)o.rotC={x:r.x+r.w/2,y:r.y+r.h/2};}}
/* each slide's layers, placed on its space: fitted inside it (or filling it), at their own size and
   offset (px at a 1080 short side, scaling with the slide), then moved with the slide's movement.
   Behind ones are drawn first; in a frame (full bleed, In a shape) they're clipped to it. */
function layerOps(S,G,ops,layers){const out=[],own=S.oneFit==='own',rad=Math.max(0,+S.radius||0);
  for(const o of ops){const L=o.k!=null&&o.item?layers.get(o.item):null;if(!L){out.push(o);continue;}
    const F=o.space||o.rect,fs=F.w/Math.max(1e-6,G.sw),m=o.mv;
    const mk=(it,j)=>{const q=it.w&&it.h?it.w/it.h:F.w/F.h,fill=it.lfit==='fill';let w=F.w,h=F.h;
      if(fill?(w/h<q):(w/h>q))w=h*q;else h=w/q;const z=clamp((+it.zm||100)/100,.05,4);w*=z;h*=z;
      let cx=F.x+F.w/2+(+it.ox||0)*G.u*fs,cy=F.y+F.h/2+(+it.oy||0)*G.u*fs;
      /* a build (0.9): it arrives on its own once the slide has landed – faded, risen or grown in, or cut – and leaves with it */
      const how=it.lin||'with';let a=o.alpha;
      if(how!=='with'){const lands=((o.item&&o.item.arrive&&o.item.arrive!=='default'?o.item.arrive:S.oneMove)==='cut')?0:Math.max(0,+S.dur||0);
        const t=(o.since||0)-lands-Math.max(0,it.lafter==null?.3:+it.lafter),e=how==='cut'?(t>=0?1:0):smooth(clamp(t/Math.max(.05,it.lover==null?.6:+it.lover),0,1));
        a*=e;if(how==="rise")cy+=(1-e)*.08*F.h;if(how==='grow'){const g=.88+.12*e;w*=g;h*=g;}}
      if(m){cx=(cx-m.cx)*m.s+m.cx+m.tx;cy=(cy-m.cy)*m.s+m.cy+m.ty;w*=m.s;h*=m.s;}
      return Object.assign({},o,{item:it,layer:true,lfill:fill,lrot:(+it.rot||0)*Math.PI/180,key:o.key+'.'+j,rect:{x:cx-w/2,y:cy-h/2,w,h},alpha:a,whole:true,inner:null,slide:null,mv:null,
        lclip:own?null:{x:o.rect.x,y:o.rect.y,w:o.rect.w,h:o.rect.h,r:rad*o.scale},time:it.kind==='video'?clipTime(it,o.since||0):null,capAlpha:0});};
    const back=L.filter(it=>it.place==='behind'),front=L.filter(it=>it.place!=='behind');
    back.forEach((it,j)=>out.push(mk(it,'b'+j)));out.push(back.length?Object.assign(o,{noFill:true}):o);front.forEach((it,j)=>out.push(mk(it,'f'+j)));}
  return out;}
/* pull back: the camera zooms out until every shape shows in a grid, then back in. Shapes that
   are neighbours both on the track and in the grid travel into place; the rest fade out where
   they were on the track and fade up in their place in the grid, so nothing flies across the
   shape you're looking at. The one in focus is drawn last.
   Stagger (0.4): each shape settles a beat after the one before, nearest the focus first –
   and those fading up drift in from a little further out – so the grid gathers rather than
   arriving as one sheet; coming back in, the furthest go first. Float: while they're pulled
   back, every shape drifts gently on its own path. Both are nothing at the start and end of
   the pull back, so it still joins the steps either side exactly. */
function pullScene(S,G,P,cam,N,push){
  const c=mod(cam.seg.k==='in'?0:cam.seg.s,N),gC=Math.max(1,Math.min(N,Math.round(S.gCols)||3)),gR=Math.ceil(N/gC),gg=Math.max(0,+S.gGap||0);
  const cr=i=>G.hz?[i%gC,Math.floor(i/gC)]:[Math.floor(i/gR),i%gR];
  const cols=G.hz?gC:Math.ceil(N/gR),rows=gR;
  const cell=i=>{const [col,row]=cr(i);let x=(col-(cols-1)/2)*(G.slotW+gg),y=(row-(rows-1)/2)*(G.slotH+gg);if(G.sgn<0){if(G.hz)x=-x;else y=-y;}return[x,y];};
  const gw=cols*G.slotW+(cols-1)*gg,gh=rows*G.slotH+(rows-1)*gg,fit=Math.min(1,Math.min(G.W/gw,G.H/gh)*clamp(+S.gSize||88,10,100)/100);
  const sc=Math.pow(fit,cam.z),u=fit<1?(1-sc)/(1-fit):cam.z,c0=cell(c),fx=lerp(0,-c0[0],u),fy=lerp(0,-c0[1],u);
  const at=(wx,wy)=>shapeIn(G,S,G.cx+(wx-fx)*sc,G.cy+(wy-fy)*sc,sc);
  /* each shape's own progress: the camera's, or a beat behind it */
  const stag=clamp((+S.gStag||0)/100,0,1)*.6,ez=feel(S.zFeel||'soft'),seg=cam.seg.k;
  let far=1e-6;for(let i=0;i<N;i++){const q=cell(i);far=Math.max(far,Math.hypot(q[0]-c0[0],q[1]-c0[1]));}
  const zOf=i=>{if(!stag||seg==='grid')return cam.z;const q=cell(i),r=Math.hypot(q[0]-c0[0],q[1]-c0[1])/far,d=stag*(seg==='out'?r:1-r),k=clamp((cam.k-d)/(1-stag),0,1);return seg==='out'?ez(k):1-ez(k);};
  const fl=clamp((+S.gFloat||0)/100,0,1)*.045*Math.min(G.slotW,G.slotH),tt=cam.tt;
  const drift=(i,z)=>{if(!fl)return[0,0];const a=hash(i*7+3,11)*6.283,b=hash(i*13+5,17)*6.283,w=z*fl;return[w*Math.sin(tt*2.03+a),w*Math.sin(tt*1.61+b)];};
  const later=[];let focus=null;
  for(let i=0;i<N;i++){const k=((i-c)%N+N+Math.floor(N/2))%N-Math.floor(N/2),tw=k*G.pitch*G.sgn,ci=cell(i),gx=ci[0]-c0[0],gy=ci[1]-c0[1];
    const [a0,b0]=cr(c),[a1,b1]=cr(i),along=G.hz?(b1===b0&&a1-a0===k):(a1===a0&&b1-b0===k);
    const kk=i===0?P.stops:i,zi=zOf(i),m=smooth(zi),[ox,oy]=drift(i,zi);
    if(i===c){const [fx2,fy2]=drift(i,cam.z);focus=[i,at(fx2,fy2),kk];continue;}
    if(along){later.push([i,at(lerp(G.hz?tw:0,gx,m)+ox,lerp(G.hz?0:tw,gy,m)+oy),{scale:sc,rev:1,k:kk}]);continue;}
    const out=smooth(zi/.3),up=smooth((zi-.08)/.5),spread=1+.35*stag/.6*(1-up);
    if(out<1)push(i,at(G.hz?tw:0,G.hz?0:tw),{scale:sc,rev:1,alpha:1-out,k:kk});
    if(up>0)push(i,at(gx*spread+ox,gy*spread+oy),{scale:sc,rev:1,alpha:up,k:kk});}
  for(const l of later)push(l[0],l[1],l[2]);
  if(focus)push(focus[0],focus[1],{scale:sc,rev:1,k:focus[2]});}

/* Columns and Rows: every strip a loop of all the media, each starting further along, running its own way
   (up or down; Rows left or right). Drifting, each goes round as many times a loop as its speed (Varied: two,
   three or four times in a loop twice as long, so their speeds differ about as Steve's reference does; Each its
   own: the slowest moving one sets the pace); stepping, its speed in shapes a move, each strip a beat out of step
   with the one before. Alternate strips can sit part of a shape along, so it reads as a wall rather than a grid.
   Columns are as wide as Width shares out across the canvas (more than 100% runs off the sides); Rows as tall. */
/* What each strip shows (0.18). "All of them" – every strip runs through every piece, each starting somewhere
   different (how it has always been). "Its share" – the pieces are dealt out between the strips in order, so each
   one appears once and the loop is as short as the longest strip. A strip is never left empty. */
function stripSeqs(S,list){const C=colsOf(S),N=list.length,share=S.cFill==='share'&&N>C,seqs=[];
  for(let c=0;c<C;c++){const q=[];if(!N){seqs.push(q);continue;}
    if(share){const a=Math.floor(N*c/C),b=Math.max(a+1,Math.floor(N*(c+1)/C));for(let i=a;i<b&&i<N;i++)q.push(i);}
    else{const from=Math.round(N*c/C);for(let j=0;j<N;j++)q.push(mod(from+j,N));}
    seqs.push(q.length?q:[mod(c,N)]);}
  return seqs;}
function columnsScene(S,P,cam,list,ctx,fonts,W,H,push){
  const rows=S.layout==='rows',C=P.C,seqs=P.seqs||stripSeqs(S,list),N=list.length,size=clamp(+S.size||80,1,300)/100,gap=Math.max(0,+S.gap||0),rf=ratioEach(S,list);
  const {reserve}=capReserve(S,list,ctx,fonts),above=S.capOn&&capWhereOf(S)==='above'&&reserve;
  const A=rows?H:W,B=rows?W:H,cw=Math.max(1,(A*size-(C-1)*gap)/C),mid=rows?H/2+(+S.nudgeY||0):W/2+(+S.nudgeX||0),z0=rows?+S.nudgeX||0:+S.nudgeY||0;
  const cr=creepOf(S),fn=feel(S.feel),tt=cam.tt;
  for(let c=0;c<C;c++){
    const idx=[],pitch=[],cum=[];let T=0;const q=seqs[c]||[],n=q.length;if(!n)continue;
    for(let j=0;j<n;j++){const i=q[j];idx.push(i);const p=(rows?Math.max(1,cw-reserve)*rf(list[i]):cw/rf(list[i])+reserve)+gap;cum.push(T);pitch.push(p);T+=p;}
    const way=stripWay(S,c),k=stripSpeed(S,c),at=x=>{const f=Math.floor(x),m=mod(f,n);return Math.floor(f/n)*T+cum[m]+(x-f)*pitch[m];};
    let s=0;
    if(P.kind==='cdrift')s=k*T*tt/P.L;
    else if(P.kind==='cstep'&&k>0)s=at(k*cycPos(tt-c*Math.max(0,+S.colLag||0),P.hold,P.dur,fn,cr));
    const phase=(c%2)*clamp(+S.colOff||0,0,100)/100*(T/n),x=mid+(c-(C-1)/2)*(cw+gap)-cw/2;
    for(let j=0;j<n;j++){const len=pitch[j]-gap;let y=mod(z0+gap/2+cum[j]+phase+way*s,T);while(y>-pitch[j])y-=T;
      for(y+=T;y<B;y+=T){if(y+pitch[j]<0)continue;
        const r=rows?{x:y,y:x+(above?reserve:0),w:len,h:Math.max(1,cw-reserve)}:{x,y:y+(above?reserve:0),w:cw,h:len-reserve};
        push(idx[j],r,{time:vtime(list[idx[j]],tt),rev:1,key:'c'+c+'.'+j});}}}}
const vtime=(it,t)=>it&&it.kind==='video'?clipTime(it,t):null;

/* Frames: the shapes stay where they are and the media changes inside them – pushed through,
   covered, faded or cut – each frame a beat after the last. With as many frames as media,
   nothing changes and the video just plays inside them. */
function framesGeo(S,list,ctx,fonts,W,H){
  const fc=Math.max(1,Math.round(+S.fCols)||1),fr=Math.max(1,Math.round(+S.fRows)||1),r=ratioOf(S,list),size=clamp(+S.size||80,1,300)/100,gap=Math.max(0,+S.gap||0);
  const {reserve}=capReserve(S,list,ctx,fonts),above=S.capOn&&capWhereOf(S)==='above'&&reserve;
  const sw=Math.max(1,Math.min((W*size-(fc-1)*gap)/fc,((H*size-(fr-1)*gap)/fr-reserve)*r)),sh=sw/r;
  const bw=fc*sw+(fc-1)*gap,bh=fr*(sh+reserve)+(fr-1)*gap,x0=W/2+(+S.nudgeX||0)-bw/2,y0=H/2+(+S.nudgeY||0)-bh/2;
  return{fc,fr,rect:f=>({x:x0+(f%fc)*(sw+gap),y:y0+Math.floor(f/fc)*(sh+reserve+gap)+(above?reserve:0),w:sw,h:sh})};}
function framesScene(S,P,cam,list,ctx,fonts,W,H,push){
  const G=framesGeo(S,list,ctx,fonts,W,H),F=G.fc*G.fr,N=list.length,tt=cam.tt,how=S.fMove||'push';
  const d=S.dir||'up',ux=d==='left'?-1:d==='right'?1:0,uy=d==='up'?-1:d==='down'?1:0;
  const revOf=a=>!S.capOn||S.capReveal==='none'?1:clamp((a-P.dur*.45)/Math.max(.05,+S.capRevealDur||.8),0,1);
  const seqs=P.seqs||frameSeqs(S,list).seqs;
  for(let f=0;f<F;f++){const r=G.rect(f),q=seqs[f]||[];if(!q.length)continue;
    if(P.kind!=='fstep'||q.length<2){push(q[0],r,{time:vtime(list[q[0]],tt),rev:1});continue;}
    const c=P.hold+P.dur,t=mod(tt-f*Math.max(0,+S.fLag||0),P.L),k=Math.floor(t/c),tau=t-k*c,n=P.n;
    const ia=q[mod(k,q.length)],ib=q[mod(k+1,q.length)],sinceA=tau+P.dur,sinceB=tau-P.hold;
    if(tau<P.hold||how==='still'){push(ia,r,{time:vtime(list[ia],sinceA),rev:revOf(sinceA)});continue;}
    const e=P.dur>0?feel(S.feel)(clamp((tau-P.hold)/P.dur,0,1)):1,capA=1-smooth(e*2),capB=smooth(e*2-1);
    const tb=vtime(list[ib],sinceB),rb=revOf(sinceB);
    if(how==='cut'){push(ib,r,{time:tb,rev:rb});continue;}
    if(how==='fade'){push(ia,r,{time:vtime(list[ia],sinceA),capAlpha:capA});push(ib,r,{frame:false,alpha:e,time:tb,rev:rb,capAlpha:capB});continue;}
    const back=how==='cover'?.25:1;
    push(ia,r,{slide:[e*ux*back,e*uy*back],time:vtime(list[ia],sinceA),capAlpha:capA});
    push(ib,r,{frame:false,slide:[(e-1)*ux,(e-1)*uy],time:tb,rev:rb,capAlpha:capB});}}

/* Wall (0.8): a camera snapping across a wall of shapes – the columns and rows are yours. It moves
   rigidly, everything together and nothing lagging, the way the Snap was measured, along a path of
   moves: across, diagonally, in stairs or round a square. Each move is the same Snap (or any Feel),
   and it can keep drifting while it rests. The wall carries on past every edge; its media run in
   reading order, a row after the last, so the loop closes after as many moves as it takes the
   pattern to come round to where it began. */
const DIRV={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
const wallOf=S=>({C:clamp(Math.round(+S.wCols)||3,1,8),R:clamp(Math.round(+S.wRows)||2,1,6)});
/* where the shapes travel on each move of the path, in tiles: the way you've set, then a quarter turn */
function wallMoves(S){const u=DIRV[S.dir]||DIRV.up,v=[-u[1],u[0]],k=clamp(Math.round(+S.wStep)||1,1,4);
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[0],-a[1]],p=S.wPath;
  return(p==='diagonal'?[add(u,v)]:p==='stairs'?[u,v]:p==='square'?[u,v,neg(u),neg(v)]:[u]).map(a=>[a[0]*k,a[1]*k]);}
function wallPlan(S,N){
  const {C,R}=wallOf(S),steps=wallMoves(S).map(a=>[-a[0],-a[1]]),m=steps.length;
  /* a row after the last: one on, unless that would line the rows up exactly */
  const stride=N>1&&C%N===0?C+1:C,pre=[],cyc=[0,0];
  for(const st of steps){pre.push([cyc[0],cyc[1]]);cyc[0]+=st[0];cyc[1]+=st[1];}
  const brick=(+S.wOff||0)>0;let q=1;
  while(q<2*N+2&&!(mod(q*(cyc[0]+cyc[1]*stride),N)===0&&(!brick||(q*cyc[0])%2===0)))q++;
  return{C,R,N,stride,steps,pre,cyc,q,n:q*m,tot:[q*cyc[0],q*cyc[1]]};}
/* the camera's place on the wall in tiles, g moves along the path (any real g, either side of the loop) */
function wallAt(P,g){const n=P.n,k=Math.floor(g/n),f=g-k*n,j=Math.min(n-1,Math.floor(f)),m=P.steps.length,cj=Math.floor(j/m),pj=j%m,w=f-j,s=P.steps[pj],pr=P.pre[pj];
  return[k*P.tot[0]+cj*P.cyc[0]+pr[0]+w*s[0],k*P.tot[1]+cj*P.cyc[1]+pr[1]+w*s[1]];}
function wallCamera(P,S,tt){
  if(P.kind==='wstill')return[0,0];
  if(P.kind==='wdrift'){const g=tt/(P.L/P.n);if(P.steps.length===1)return wallAt(P,g);
    /* a path with corners is eased through them, so it never turns on a point */
    let x=0,y=0;const K=24,w=.6;for(let i=0;i<K;i++){const p=wallAt(P,g+((i+.5)/K-.5)*w);x+=p[0];y+=p[1];}return[x/K,y/K];}
  const c=P.hold+P.dur;if(c<=0)return wallAt(P,0);
  const s=Math.min(P.n-1,Math.floor(tt/c)),tau=tt-s*c,e=tau<P.hold?0:P.dur>0?feel(S.feel)(clamp((tau-P.hold)/P.dur,0,1)):1,cr=creepOf(S);
  return wallAt(P,s+(1-cr)*e+cr*tau/c);}
function wallGeo(S,list,ctx,fonts,W,H){
  const {C,R}=wallOf(S),r=ratioOf(S,list),size=clamp(+S.size||80,1,300)/100,gap=Math.max(0,+S.gap||0);
  const {reserve}=capReserve(S,list,ctx,fonts),above=!!(S.capOn&&capWhereOf(S)==='above'&&reserve);
  const sw=Math.max(1,Math.min((W*size-(C-1)*gap)/C,((H*size-(R-1)*gap)/R-reserve)*r)),sh=sw/r;
  return{C,R,sw,sh,reserve,above,px:sw+gap,py:sh+reserve+gap,
    x0:W/2+(+S.nudgeX||0)-(C*sw+(C-1)*gap)/2,y0:H/2+(+S.nudgeY||0)-(R*(sh+reserve)+(R-1)*gap)/2};}
function wallScene(S,P,cam,list,ctx,fonts,W,H,push){
  const G=wallGeo(S,list,ctx,fonts,W,H),N=list.length,tt=cam.tt,[cx,cy]=wallCamera(P,S,tt),brick=clamp((+S.wOff||0)/100,0,1);
  const c0=Math.floor((-G.sw-G.x0)/G.px+cx),c1=Math.ceil((W-G.x0)/G.px+cx);
  const r0=Math.floor((-G.sh-G.reserve-G.y0)/G.py+cy)-(brick?1:0),r1=Math.ceil((H-G.y0)/G.py+cy);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    const top=G.y0+(r-cy)*G.py+(brick&&mod(c,2)?brick*G.py:0),x=G.x0+(c-cx)*G.px;
    if(x>=W||x+G.sw<=0||top>=H||top+G.sh+G.reserve<=0)continue;
    const i=mod(c+r*P.stride,N);push(i,{x,y:top+(G.above?G.reserve:0),w:G.sw,h:G.sh},{time:vtime(list[i],tt),rev:1,key:'w'+c+'.'+r});}}

/* Float: shapes scattered across the canvas at three depths. Each depth is a strip as long
   as it is near – twice the size, twice the length – and every strip goes round once a
   loop, so nearer shapes are bigger and faster and everything still joins up. Stepping, the
   whole field moves together and can keep drifting while it rests (Steve's 4 Nov depth reference). */
function floatScene(S,P,cam,list,W,H,push,ops){
  const F=floatSetup(S,list,W,H),N=list.length,tt=cam.tt,seed=Math.round(+S.seed||0);
  let q=0;if(P.kind==='fldrift')q=tt/P.L;else if(P.kind==='flstep')q=cycPos(tt,P.hold,P.dur,feel(S.feel),creepOf(S))/P.K;
  const back=F.dir==='down'||F.dir==='right'?1:-1;
  for(let d=0;d<F.Ld;d++){
    if(d===F.Ld-1&&F.Ld>1)ops.mid=ops.length;
    const sc=F.scales[d],g=F.aNear*sc*F.sp,Y=F.K*g;
    for(let j=0;j<F.K;j++){const i=mod(j*F.Ld+d+seed,N),it=list[i],cross=F.b*sc,a=F.along(it)*sc;
      const jit=(hash(seed*31+d*7+1,j)-.5)*Math.max(0,g-a)*.8,xc=-cross*.12+hash(seed*17+d*5+3,j)*(F.X-cross*.76);
      let v=mod(j*g+jit+back*q*Y+a,Y)-a;if(v>=F.E)continue;
      const r=F.vert?{x:xc,y:v,w:cross,h:a}:{x:v,y:xc,w:a,h:cross};
      push(i,r,{time:vtime(it,tt),rev:1,depth:d,key:'l'+d+'.'+j});}}}

/* ---------------- drawing ---------------- */
function rr(ctx,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();if(ctx.roundRect&&r>0){ctx.roundRect(x,y,w,h,r);}else if(r>0){ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}else ctx.rect(x,y,w,h);}
function hash(a,b){let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296;}
function lum(hex){const m=String(hex||'').replace('#','');if(m.length<6)return .5;const v=i=>parseInt(m.slice(i,i+2),16)/255;return .2126*v(0)+.7152*v(2)+.0722*v(4);}
const BLEND={normal:'source-over',difference:'difference',multiply:'multiply',screen:'screen',overlay:'overlay',exclusion:'exclusion',darken:'darken',lighten:'lighten'};
/* an image placed in a box: filling it (cropped) or fitting inside it */
function placeImg(ctx,img,x,y,w,h,mode){const iw=img.w||img.width,ih=img.h||img.height;if(!iw||!ih)return;
  const s=mode==='fit'?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih),dw=iw*s,dh=ih*s;ctx.drawImage(img.src||img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
function paint(ctx,SC,S,fonts,opt){
  opt=opt||{};S=SC.S||S;const {W,H}=SC,k=opt.scale||1;
  ctx.save();ctx.setTransform(k,0,0,k,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  if(opt.transparent)ctx.clearRect(0,0,W,H);else{ctx.fillStyle=S.bg||'#F5F5F3';ctx.fillRect(0,0,W,H);}
  if(opt.bgImg&&S.bgImgOn!==false){ctx.save();ctx.globalAlpha=clamp(S.bgImgA==null?1:+S.bgImgA/100,0,1);placeImg(ctx,opt.bgImg,0,0,W,H,S.bgFit);ctx.restore();}
  const rad=Math.max(0,+S.radius||0),mat=Math.max(0,+S.mat||0),matR=Math.max(0,+S.matR||0);let ovDone=false;
  /* Focus (1.1): a piece out of focus is drawn on its own, softened (shrunk and grown again – no canvas filter, so
     Safari's the same), then laid in at its opacity */
  const main=ctx;
  const one=(ctx,o)=>{
    if(o.alpha<=0)return;
    if(o.blur>.5&&ctx===main&&ctx.canvas&&ctx.canvas.width&&typeof document!=='undefined'){const cw=ctx.canvas.width,chh=ctx.canvas.height,T=ctx.getTransform(),kk=Math.hypot(T.a,T.b)||1,Dv=frostCanvases(cw,chh)[3],x=Dv.getContext('2d');
      x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,cw,chh);x.setTransform(T);one(x,Object.assign({},o,{blur:0,alpha:1}));x.setTransform(1,0,0,1,0,0);
      const out=softCopy(Dv,cw,chh,Math.max(1,o.blur*kk/2.2));ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=clamp(o.alpha,0,1);ctx.drawImage(out,0,0);ctx.restore();return;}
    if(o.layer){drawLayer(ctx,o,opt,W,H);return;}
    const r=o.rect,sc=o.scale,m=Math.min(mat*sc,r.w/3,r.h/3);
    const inn=m>0?{x:r.x+m,y:r.y+m,w:r.w-2*m,h:r.h-2*m}:r,iR=m>0?matR*sc:rad*sc;
    const mr=o.slide?{x:inn.x+o.slide[0]*inn.w,y:inn.y+o.slide[1]*inn.h,w:inn.w,h:inn.h}:inn;
    ctx.save();if(o.clip){const c=o.clip;ctx.beginPath();if(c.out){ctx.rect(0,0,W,H);ctx.rect(c.x,c.y,c.w,c.h);ctx.clip('evenodd');}else{ctx.rect(c.x,c.y,c.w,c.h);ctx.clip();}}
    if(o.rot)turn(ctx,o,r);
    ctx.save();ctx.globalAlpha=clamp(o.alpha,0,1);
    if(m>0&&o.frame!==false){rr(ctx,r.x,r.y,r.w,r.h,rad*sc);ctx.fillStyle=S.matC||'#FFFFFF';ctx.fill();}
    rr(ctx,inn.x,inn.y,inn.w,inn.h,iR);ctx.save();ctx.clip();
    if(o.inner){const cx=mr.x+mr.w/2,cy=mr.y+mr.h/2;ctx.translate(cx+o.inner.x*mr.w,cy+o.inner.y*mr.h);ctx.scale(o.inner.s,o.inner.s);ctx.translate(-cx,-cy);}
    /* its own blend and opacity (0.6): drawn straight onto what's beneath, without the shape's colour */
    const it=o.item,bl=!it.placeholder&&it.blend&&it.blend!=='normal'?BLEND[it.blend]:null,op=it.placeholder?1:opaOf(it);
    if(!(bl||op<1||o.noFill)){ctx.fillStyle=it.placeholder?(lum(S.bg)>.5?'#d9d8d4':'#3a3940'):(S.shapeBg||'#e6e6e3');ctx.fillRect(mr.x,mr.y,mr.w,mr.h);}
    if(o.item.placeholder){ctx.fillStyle=lum(S.bg)>.5?'#8f8d88':'#77757f';/* 1.0 – an empty card's number sits top left, in Aktiv Bold (1.1), the same tight margin across as down (the cap height is .72 of the size) */
      const fs=clamp(Math.min(mr.w,mr.h)*.12,9,56),m=fs*.55;ctx.font=`700 ${fs}px "aktiv-grotesk", "Aktiv Grotesk", Helvetica, Arial, sans-serif`;ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText(String(o.item.n),mr.x+m,mr.y+m+fs*.72);}
    else if(opt.media){if(bl||op<1){ctx.save();ctx.globalAlpha*=op;if(bl)ctx.globalCompositeOperation=bl;opt.media(ctx,o,mr,S.fit==='fit'?'contain':'cover');ctx.restore();}
      else opt.media(ctx,o,mr,S.fit==='fit'?'contain':'cover');}
    ctx.restore();
    if(S.edge&&(+S.edgeW||0)>0&&o.frame!==false){const lw=(+S.edgeW)*sc;ctx.lineWidth=lw;ctx.strokeStyle=S.edgeC||'#000000';rr(ctx,r.x+lw/2,r.y+lw/2,r.w-lw,r.h-lw,Math.max(0,rad*sc-lw/2));ctx.stroke();}
    ctx.restore();
    if(S.capOn&&capWhereOf(S)!=='fixed'&&!o.item.placeholder){const b=capBlock(ctx,S,o.item,fonts);if(b)drawCap(ctx,S,b,o,r,SC);}
    ctx.restore();};
  SC.ops.forEach((o,oi)=>{if(oi===SC.mid&&S.ovZ==='mid'){drawOverlay(ctx,S,SC,fonts,opt);ovDone=true;}one(ctx,o);});
  if(SC.fixed&&SC.fixed.alpha>0){const it=SC.list[SC.fixed.i],b=capBlock(ctx,S,it,fonts);if(b)drawFixed(ctx,S,b,SC.fixed,SC);}
  if(!ovDone)drawOverlay(ctx,S,SC,fonts,opt);
  ctx.restore();}
/* a piece turned (Pile up's Scatter), about its slide's centre – so its layers and caption turn with it */
function turn(ctx,o,r){const c=o.rotC||{x:r.x+r.w/2,y:r.y+r.h/2};ctx.translate(c.x,c.y);ctx.rotate(o.rot);ctx.translate(-c.x,-c.y);}
/* a layer on a slide: clipped to the slide's frame (not As it is), to its own box if it fills it,
   in its own blend and opacity */
function drawLayer(ctx,o,opt,W,H){const it=o.item;if(!opt.media||it.placeholder)return;
  ctx.save();if(o.clip){const c=o.clip;ctx.beginPath();if(c.out){ctx.rect(0,0,W,H);ctx.rect(c.x,c.y,c.w,c.h);ctx.clip('evenodd');}else{ctx.rect(c.x,c.y,c.w,c.h);ctx.clip();}}
  if(o.rot)turn(ctx,o,o.rect);
  const f=o.lclip;if(f){rr(ctx,f.x,f.y,f.w,f.h,f.r);ctx.clip();}
  if(o.lrot){const cx=o.rect.x+o.rect.w/2,cy=o.rect.y+o.rect.h/2;ctx.translate(cx,cy);ctx.rotate(o.lrot);ctx.translate(-cx,-cy);}
  if(o.lfill){ctx.beginPath();ctx.rect(o.rect.x,o.rect.y,o.rect.w,o.rect.h);ctx.clip();}
  ctx.globalAlpha=clamp(o.alpha*opaOf(it),0,1);ctx.globalCompositeOperation=BLEND[it.blend]||'source-over';
  opt.media(ctx,o,o.rect,o.lfill?'cover':'contain');ctx.restore();}
/* text or an image over everything, placed on a 3 × 3 grid with a margin, in a blend mode */
function drawOverlay(ctx,S,SC,fonts,opt){
  if(!S.ovOn)return;const {W,H}=SC,pos=S.ovPos||'mc',v=pos[0],h=pos[1],m=+S.ovM||0,nx=+S.ovX||0,ny=+S.ovY||0;
  ctx.save();ctx.globalAlpha=clamp(S.ovA==null?1:+S.ovA/100,0,1);ctx.globalCompositeOperation=BLEND[S.ovBlend]||'source-over';
  const hx=w=>(h==='l'?m:h==='r'?W-m-w:(W-w)/2)+nx;
  if(S.ovKind==='image'){const img=opt.ovImg;if(img&&(img.w||img.width)){const iw=img.w||img.width,ih=img.h||img.height,w=W*clamp(+S.ovW||40,1,200)/100,hh=w*ih/iw;
      const y=(v==='t'?m:v==='b'?H-m-hh:(H-hh)/2)+ny;ctx.drawImage(img.src||img,hx(w),y,w,hh);}}
  else if(String(S.ovText||'').trim()){const b=overlayBlock(ctx,S,fonts),n=b.lines.length,hb=b.ch+(n-1)*b.lh;
    const base0=(v==='t'?m+b.ch:v==='b'?H-m-(n-1)*b.lh:(H-hb)/2+b.ch)+ny;
    const glyphs=(c,solid)=>{c.font=b.st.font;try{c.fontKerning='none';}catch(e){}c.textBaseline='alphabetic';c.textAlign='left';
      b.lines.forEach((L,j)=>{const x=hx(L.width),y=base0+j*b.lh;for(const g of L.glyphs){if(!g.ch.trim())continue;c.fillStyle=solid||g.c||b.st.colour;c.fillText(g.ch,x+g.x,y);}});};
    /* Blur (1.0 Frosted, 1.1 Glass, 1.2 Blur): the letters blur what's behind them – what's beneath shows through them, blurred, with the text's
       colour laid over as a tint. The blur is made by shrinking the frame and growing it again (no canvas filter, so
       it's the same in Safari), then cut to the letters and put back. */
    const fr=S.ovFrost?clamp(+S.ovBlur||0,0,200):0;
    if(fr>0&&ctx.canvas&&ctx.canvas.width){const cw=ctx.canvas.width,chh=ctx.canvas.height,T=ctx.getTransform(),k=Math.hypot(T.a,T.b)||1;
      const [A,B,C]=frostCanvases(cw,chh),d=Math.max(1,fr*k/2.2);let w=cw,h=chh,src=ctx.canvas,n=0;
      const a=A.getContext('2d'),bb=B.getContext('2d');a.setTransform(1,0,0,1,0,0);bb.setTransform(1,0,0,1,0,0);a.globalCompositeOperation=bb.globalCompositeOperation='copy';a.imageSmoothingQuality=bb.imageSmoothingQuality='high';
      let f=d;while(f>1.001&&w>2&&h>2){const s=Math.min(2,f),nw=Math.max(1,Math.round(w/s)),nh=Math.max(1,Math.round(h/s)),dst=n%2?bb:a;dst.drawImage(src,0,0,w,h,0,0,nw,nh);src=dst.canvas;w=nw;h=nh;f/=s;n++;}
      const c=C.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='copy';c.globalAlpha=1;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
      /* back up in halves too, so it's soft rather than blocky */
      let uw=w,uh=h,us=src;while(uw<cw||uh<chh){const nw=Math.min(cw,uw*2),nh=Math.min(chh,uh*2),last=nw===cw&&nh===chh,dst=last?c:(us===a.canvas?bb:a);dst.imageSmoothingEnabled=true;dst.drawImage(us,0,0,uw,uh,0,0,nw,nh);us=dst.canvas;uw=nw;uh=nh;if(last)break;}
      if(us!==C){c.drawImage(us,0,0,uw,uh,0,0,cw,chh);}
      /* the letters as one mask first, then the blur cut to it in one go. (1.1 cut it letter by letter with
         destination-in – each letter wiped out the last, so nothing blurred was left: Steve's grab of 13 Nov.) */
      const M=frostCanvases(cw,chh)[4],m=M.getContext('2d');m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='source-over';m.clearRect(0,0,cw,chh);m.setTransform(T);glyphs(m,'#000');m.setTransform(1,0,0,1,0,0);
      c.globalCompositeOperation='destination-in';c.drawImage(M,0,0);c.globalCompositeOperation='source-over';
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(C,0,0);ctx.restore();
      /* Blur (1.2 – Steve: "lets consider it not glass, but blur"): the text's colour lies over it at Tint, whatever the Blend */
      /* 1.8 – and at Tint alone: Opacity is greyed while Blur behind is on, so it no longer thins the tint unseen */
      const tn=clamp(S.ovTint==null?.2:+S.ovTint/100,0,1);ctx.globalCompositeOperation='source-over';
      if(tn>0){ctx.globalAlpha=tn;glyphs(ctx);}}
    else glyphs(ctx);}
  ctx.restore();}
let FROST=null;
function frostCanvases(w,h){if(!FROST)FROST=[0,1,2,3,4].map(()=>document.createElement('canvas'));for(const c of FROST)if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return FROST;}
/* a soft copy of a canvas: halved d times over, then doubled back up – returns the third of the kept canvases */
function softCopy(srcC,cw,chh,d){const [A,B,C]=frostCanvases(cw,chh),a=A.getContext('2d'),bb=B.getContext('2d'),c=C.getContext('2d');
  for(const x of [a,bb,c]){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='copy';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';}
  let w=cw,h=chh,src=srcC,n=0,f=d;while(f>1.001&&w>2&&h>2){const s=Math.min(2,f),nw=Math.max(1,Math.round(w/s)),nh=Math.max(1,Math.round(h/s)),dst=n%2?bb:a;dst.drawImage(src,0,0,w,h,0,0,nw,nh);src=dst.canvas;w=nw;h=nh;f/=s;n++;}
  let uw=w,uh=h,us=src;while(uw<cw||uh<chh){const nw=Math.min(cw,uw*2),nh=Math.min(chh,uh*2),last=nw===cw&&nh===chh,dst=last?c:(us===A?bb:a);dst.drawImage(us,0,0,uw,uh,0,0,nw,nh);us=dst.canvas;uw=nw;uh=nh;if(last)break;}
  if(us!==C)c.drawImage(us,0,0,uw,uh,0,0,cw,chh);return C;}
function capOrigin(S,b,r,sc){const sp=(+S.capSpace||0)*sc,al=S.capAlign||'left',bw=b.w*sc,where=capWhereOf(S);let x,y;
  if(where==='over'){x=al==='left'?r.x+sp:al==='right'?r.x+r.w-sp-bw:r.x+(r.w-bw)/2;y=r.y+r.h-sp-b.h*sc;}
  else if(where==='above'){x=al==='left'?r.x:al==='right'?r.x+r.w-bw:r.x+(r.w-bw)/2;y=r.y-sp-b.h*sc;}
  else{x=al==='left'?r.x:al==='right'?r.x+r.w-bw:r.x+(r.w-bw)/2;y=r.y+r.h+sp;}
  return[x+(+S.capX||0)*sc,y+(+S.capY||0)*sc];}
function drawCap(ctx,S,b,o,r,SC){const sc=o.scale,[x,y]=capOrigin(S,b,r,sc);drawBlock(ctx,S,b,x,y,sc,clamp(o.alpha*o.capAlpha,0,1),o.rev,o.i,SC.cam.tt);}
function drawFixed(ctx,S,b,f,SC){const {W,H}=SC,m=+S.capMargin||0,al=S.capAlign||'left';
  const x=(al==='left'?m:al==='right'?W-m-b.w:(W-b.w)/2)+(+S.capX||0),y=(S.capV==='top'?m:H-m-b.h)+(+S.capY||0);
  drawBlock(ctx,S,b,x,y,1,clamp(f.alpha,0,1),f.rev,f.i,SC.cam.tt);}
function drawBlock(ctx,S,b,x0,y0,sc,alpha,rev,seed,tt){
  if(alpha<=0)return;const mode=S.capReveal||'none',al=S.capAlign||'left';
  ctx.save();ctx.textBaseline='alphabetic';ctx.textAlign='left';
  b.rows.forEach((row,j)=>{let a=alpha,dy=0,q=1;
    if(rev<1){if(mode==='fade')a*=smooth(rev);
      else if(mode==='rise'){const rr2=clamp((rev-j*.12)/.64,0,1),e=FEEL.inertia(rr2);a*=smooth(rr2*1.4);dy=(1-e)*row.st.size*.7;}
      else if(mode==='scramble')q=clamp((rev-j*.08)/.84,0,1);}
    if(a<=0)return;ctx.globalAlpha=a;const st=row.st,size=st.size*sc;
    const fnt=st.font.replace(/(\d+(?:\.\d+)?)px/,()=>size+'px');ctx.font=fnt;try{ctx.fontKerning='none';}catch(e){}
    const rx=al==='left'?0:al==='right'?(b.w-row.width):(b.w-row.width)/2;
    const draw=(gl,ox,oy,colour)=>{const n=gl.length,pool=gl.filter(g=>g.ch.trim()).map(g=>g.ch);
      for(let i=0;i<n;i++){const g=gl[i];if(!g.ch.trim())continue;let ch=g.ch;
        if(q<1){const th=.12+.78*i/Math.max(1,n);if(q<th*.55)continue;if(q<th&&pool.length)ch=pool[Math.floor(hash(seed*977+i,Math.floor(tt*24))*pool.length)];}
        ctx.fillStyle=g.c||colour;ctx.fillText(ch,ox+g.x*sc,oy);}};
    const by=y0+(row.base+dy)*sc;
    if(row.kind==='text')draw(row.glyphs,x0+rx*sc,by,st.colour);
    else for(const c of row.chips){const cx=x0+(rx+c.x)*sc,cy=y0+(row.y+dy)*sc,cw=c.w*sc,ch=row.h*sc;
      if(row.look==='outline'){ctx.lineWidth=Math.max(1,st.size/16)*sc;ctx.strokeStyle=st.colour;rr(ctx,cx+ctx.lineWidth/2,cy+ctx.lineWidth/2,cw-ctx.lineWidth,ch-ctx.lineWidth,ch/2);ctx.stroke();}
      else if(row.look==='fill'){ctx.fillStyle=S.gFill||'#E4E4E0';rr(ctx,cx,cy,cw,ch,ch/2);ctx.fill();}
      draw(c.glyphs,cx+c.padX*sc,by,st.colour);}});
  ctx.restore();}

return{clipLen,holdFor,beatOn,beatSec,beatSlots,moveInto,cutsOf,endOf,frameSeqs,stripSeqs,stripWay,stripSpeed,stripBase,stripsOf,FEEL,feel,SIZES,RATIOS,slidesOf,clipTime,BLEND,canvasSize,ratioOf,unitOf,dirOf,moveOf,kindOf,capWhereOf,moveKind,plan,cameraAt,wallCamera,wallMoves,geometry,scene,paint,capBlock,overlayBlock,parseRich,parsePairs,layLine,resetMeasure,even,clamp};
})();
