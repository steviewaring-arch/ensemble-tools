/* ---------------- 1.6 – a track ----------------
   A song in the Beat card: decoded once by the browser, its beat read in a worker (beatread.js – the tempo, where the
   beats fall, which starts a bar, and how sure), drawn as a strip you choose the reel's stretch on (snapped to a bar).
   The preview keeps time by the sound – so they can't drift – and the MP4 can carry it (export.js). Kept with the project
   like the background picture (IndexedDB `media`, `pic:trk`), and in the .segue file under sound/. */
let AC=null;
function audioCtx(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{AC=new C();}catch(e){return null;}}return AC;}
const isAudio=f=>/^audio\//.test(f.type||'')||/\.(mp3|m4a|aac|wav|aiff?|ogg|flac)$/i.test(f.name||'');
async function decodeTrack(blob){const ac=audioCtx();if(!ac)throw new Error('no Web Audio');const ab=await blob.arrayBuffer();
  return await new Promise((ok,no)=>{const p=ac.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no);});}
/* the beat is read off the page's thread – a worker made from beatread.js's own text; if workers aren't allowed, here */
function readBeat(buf){const n=buf.length,ch=buf.numberOfChannels,mono=new Float32Array(n);for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)mono[i]+=d[i]/ch;}
  const sr=buf.sampleRate,src=($('#segue-beatread')||{}).textContent||'';
  const here=()=>{const an=SegueBeat.analyse(mono,sr,900);return{an,fit:SegueBeat.fit(an,0,an.dur)};};
  if(!src||!window.Worker||!window.Blob)return Promise.resolve(here());
  return new Promise(ok=>{let w=null;try{const url=URL.createObjectURL(new Blob([src+'\nonmessage=e=>{const an=SegueBeat.analyse(e.data.x,e.data.sr,900);postMessage({an,fit:SegueBeat.fit(an,0,an.dur)});};'],{type:'text/javascript'}));
      w=new Worker(url);URL.revokeObjectURL(url);}catch(e){ok(here());return;}
    w.onmessage=e=>{w.terminate();ok(e.data);};w.onerror=()=>{w.terminate();ok(here());};w.postMessage({x:mono,sr},[mono.buffer]);});}
function peaksOf(buf,n){const d0=buf.getChannelData(0),d1=buf.numberOfChannels>1?buf.getChannelData(1):d0,L=buf.length,p=new Float32Array(n);
  for(let i=0;i<n;i++){const a=Math.floor(i*L/n),b=Math.floor((i+1)*L/n),st=Math.max(1,Math.floor((b-a)/256));let m=0;for(let j=a;j<b;j+=st){const v=Math.abs(d0[j])+Math.abs(d1[j]);if(v>m)m=v;}p[i]=m/2;}return p;}
async function trackFrom(blob,name,ref){const t={name,ref,busy:true,buf:null,an:null,fit:null,peaks:null};t.buf=await decodeTrack(blob);t.peaks=peaksOf(t.buf,1200);return t;}
/* a new track: read its beat, set the tempo from it and start the reel on its first bar (one Undo puts it all back) */
async function addTrack(file,quiet){if(!isAudio(file)){toast(`${file.name} isn’t a sound file Segue can read – try MP3, M4A or WAV`);return;}
  toast(`Reading ${file.name}…`,true);let t;
  try{t=await trackFrom(file,file.name,'trk:'+newId());}catch(e){toast(`This browser can’t play ${file.name} – try an MP3 or WAV`);return;}
  const was=TRK,wasMeta=LS.get('pic:trk');
  TRK=t;try{await DB.put('media',t.ref,file);}catch(e){}LS.set('pic:trk',{name:t.name,ref:t.ref,kind:'audio'});srcSig='';refreshAll();
  const r=await readBeat(t.buf);if(TRK!==t)return;t.an=r.an;t.fit=r.fit&&r.fit.bpm?r.fit:null;t.busy=false;
  const ch={bpm:t.fit?t.fit.bpm:S.bpm,trShift:0,trNudge:0,trStartBar:0,beat:true};
  const extra=w=>{if(w){TRK=t;LS.set('pic:trk',{name:t.name,ref:t.ref,kind:'audio'});}else{TRK=was;LS.set('pic:trk',wasMeta);}srcSig='';projTouch();refreshAll();};
  const g=group(`Track – ${t.name}`,()=>{for(const k in ch)set(k,ch[k],true);});if(Object.keys(g.ch).length)g.extra=extra;else pushUndo({label:`Track – ${t.name}`,extra});
  projTouch();refreshAll();dirty=true;if(!quiet)toast(t.fit?`${t.name} – ${+t.fit.bpm.toFixed(2)} bpm`:`${t.name} added – set the tempo yourself`);}
function removeTrack(){if(!TRK)return;const was=TRK,meta=LS.get('pic:trk');TRK=null;LS.set('pic:trk',null);stopSrc();srcSig='';projTouch();refreshAll();dirty=true;
  pushUndo({label:'Track removed',fn:w=>{TRK=w?null:was;LS.set('pic:trk',w?null:meta);srcSig='';projTouch();refreshAll();}});toastUndo('Track removed');}
async function restoreTrack(){const m=LS.get('pic:trk');TRK=null;if(!m||!m.ref){refreshAll();return;}
  try{const b=await DB.get('media',m.ref);if(!b)return;const t=await trackFrom(b,m.name,m.ref);TRK=t;refreshAll();const r=await readBeat(t.buf);if(TRK!==t)return;t.an=r.an;t.fit=r.fit&&r.fit.bpm?r.fit:null;t.busy=false;}
  catch(e){}refreshAll();dirty=true;}
/* where the bars fall in the track: as read, nudged, the bar moved a beat or more; the reel starts on bar trStartBar */
function trackGrid(s){s=s||S;const sec=E.beatSec(s),bar=4*sec,f=TRK&&TRK.fit;let b0=(f?f.bar:0)+(+s.trNudge||0)/1000+((+s.trShift||0)%4)*sec;
  if(b0>=bar)b0-=Math.floor(b0/bar)*bar;return{sec,bar,b0,at:k=>b0+k*bar,last:TRK&&TRK.buf?Math.max(0,Math.floor((TRK.buf.duration-b0)/bar)-1):0};}
function trackStart(s){s=s||S;const g=trackGrid(s);return g.at(clamp(Math.round(+s.trStartBar||0),0,g.last));}
const soundOn=()=>!!(TRK&&TRK.buf&&S.beat&&isK('one')(S));
/* ---- the strip: the whole track, its bars, the reel's stretch – drag or click to move the stretch ---- */
function waveRow(parent){const box=el('div','wave'),cvW=el('canvas'),lab=el('div','wave-lab');box.append(cvW,lab);const c=addCustom(parent,()=>!!TRK,box);
  cvW.setAttribute('role','slider');cvW.dataset.tip='Drag the stretch to move the reel along the track. With Hold on the high points, the lane at the top marks them – click a mark to drop it, an empty bar to add one.';cvW.tabIndex=0;cvW.setAttribute('aria-label','Where the reel starts in the track');
  const LANE=14;
  const draw=()=>{if(!TRK||!TRK.buf)return;const lane=!!S.hpOn,top=lane?LANE:0,w=Math.max(10,box.clientWidth),h=48+top,d=devicePixelRatio||1;if(cvW.width!==Math.round(w*d)||cvW.height!==h*d){cvW.width=Math.round(w*d);cvW.height=h*d;cvW.style.height=h+'px';}
    const x=cvW.getContext('2d'),D=TRK.buf.duration,P=planNow(),g=trackGrid(),st=trackStart(),T=P.T,cs=getComputedStyle(box);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
    const ink=cs.getPropertyValue('--ink').trim()||'#111',mute=cs.getPropertyValue('--muted').trim()||'#888',acc=cs.getPropertyValue('--accent').trim()||'#EA2631';
    const X=t=>t/D*w;
    /* 1.5 – the lane of high points: each a mark where it lifts, its 'Hold for' drawn after it; dropped ones hollow */
    if(lane){x.fillStyle=ink;x.globalAlpha=.06;x.fillRect(0,0,w,LANE-3);x.globalAlpha=1;const hb=clamp(Math.round(+S.hpBars||2),1,8),drop=new Set(S.hpDrop||[]);
      for(const k of highsAuto().concat((S.hpAdd||[]).filter(k=>!highsAuto().includes(k)))){const px=X(g.at(k)),pw=Math.max(3,X(hb*g.bar));
        if(drop.has(k)){x.strokeStyle=ink;x.globalAlpha=.4;x.lineWidth=1;x.strokeRect(px+.5,1.5,pw-1,LANE-6);x.globalAlpha=1;}
        else{x.fillStyle=acc;x.fillRect(px,1,pw,LANE-4);}}}
    x.save();x.translate(0,top);const hh=h-top;
    x.fillStyle=acc;x.globalAlpha=.14;x.fillRect(X(st),0,Math.max(2,X(T)),hh);x.globalAlpha=1;
    const pk=TRK.peaks,n=pk.length;x.fillStyle=mute;for(let i=0;i<w;i++){const v=pk[Math.min(n-1,Math.floor(i/w*n))]*hh*.9;x.fillRect(i,(hh-v)/2,1,Math.max(1,v));}
    const step=g.bar/D*w<5?Math.ceil(5/(g.bar/D*w)):1;x.fillStyle=ink;x.globalAlpha=.25;for(let k=0;g.at(k)<D;k+=step){const px=Math.round(X(g.at(k)));x.fillRect(px,0,1,4);x.fillRect(px,hh-4,1,4);}x.globalAlpha=1;
    x.strokeStyle=acc;x.lineWidth=1.5;x.strokeRect(X(st)+.75,.75,Math.max(2,X(T))-1.5,hh-1.5);
    const ph=X(st+((clock%T)+T)%T);x.fillStyle=ink;x.fillRect(Math.round(ph),0,1.5,hh);x.restore();
    const k=clamp(Math.round(+S.trStartBar||0),0,g.last),mm=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
    lab.textContent=`Starts on bar ${k+1} · ${mm(st)}`+(st+T>D?' – the track ends before the reel does':'');};
  const barAt=e=>{const r=cvW.getBoundingClientRect(),g=trackGrid(),t=clamp((e.clientX-r.left)/r.width,0,1)*TRK.buf.duration;return clamp(Math.round((t-g.b0)/g.bar),0,g.last);};
  let drag=null;cvW.onpointerdown=e=>{if(!TRK||!TRK.buf)return;e.preventDefault();
    if(S.hpOn&&e.clientY-cvW.getBoundingClientRect().top<LANE){const r=cvW.getBoundingClientRect(),g=trackGrid(),t=(e.clientX-r.left)/r.width*TRK.buf.duration,hb=clamp(Math.round(+S.hpBars||2),1,8);
      /* on a mark (or its hold): that one; otherwise the bar clicked */
      const on=highsAuto().concat(S.hpAdd||[]).find(k=>t>=g.at(k)&&t<g.at(k)+hb*g.bar);toggleMark(on!=null?on:clamp(Math.floor((t-g.b0)/g.bar),0,g.last));c.update();return;}
    cvW.setPointerCapture(e.pointerId);const k=barAt(e),k0=Math.round(+S.trStartBar||0),g=trackGrid(),st=trackStart(),T=planNow().T,r=cvW.getBoundingClientRect(),t=(e.clientX-r.left)/r.width*TRK.buf.duration;
    /* inside the stretch: drag it; outside: it starts at the bar clicked */
    drag=t>=st&&t<=st+T?{from:k,k0}:{from:k,k0:k};gesture++;if(drag.k0!==k0)set('trStartBar',drag.k0);};
  cvW.onpointermove=e=>{if(!drag)return;const k=barAt(e),v=clamp(drag.k0+(k-drag.from),0,trackGrid().last);if(v!==+S.trStartBar)set('trStartBar',v,true);c.update(true);};
  cvW.onpointerup=cvW.onpointercancel=()=>{if(drag){drag=null;refreshAll();}};
  cvW.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();set('trStartBar',clamp(Math.round(+S.trStartBar||0)+d*(e.shiftKey?4:1),0,trackGrid().last));};
  c.update=()=>{if(TRK)requestAnimationFrame(draw);};c.paint=draw;WAVE=c;return c;}
/* ---- the preview plays the track in time: the sound is the clock ---- */
let SRC=null,GAIN=null,srcSig='',acT0=0,clk0=0,lastPh=0,srcLoop=false;
function stopSrc(){if(SRC){try{SRC.stop();}catch(e){}try{SRC.disconnect();}catch(e){}}SRC=null;GAIN=null;}
function soundWake(){if(soundOn()){const ac=audioCtx();if(ac&&ac.state!=='running')ac.resume().catch(()=>{});}}
function startSrc(st,T){const ac=audioCtx();if(!ac||ac.state!=='running')return false;stopSrc();const D=TRK.buf.duration;
  SRC=ac.createBufferSource();SRC.buffer=TRK.buf;srcLoop=st+T<=D;if(srcLoop){SRC.loop=true;SRC.loopStart=st;SRC.loopEnd=st+T;}
  GAIN=ac.createGain();GAIN.gain.value=gainAt(((clock%T)+T)%T,T);SRC.connect(GAIN).connect(ac.destination);
  const ph=((clock%T)+T)%T,at=ac.currentTime+.03;SRC.start(at,st+ph);acT0=at;clk0=clock;lastPh=ph;return true;}
const gainAt=(ph,T,s)=>{s=s||S;const v=clamp(+s.trVol,0,100)/100,bar=4*E.beatSec(s);if(!s.trFade||T<=bar*1.5)return v;return ph>T-bar?v*clamp((T-ph)/bar,0,1):v;};
function soundClock(c,dt){if(!SRC||!AC||AC.state!=='running')return c+dt/1000;const lat=(AC.outputLatency||0)+(AC.baseLatency||0);return Math.max(clk0,clk0+(AC.currentTime-lat-acT0));}
function syncSound(){const want=playing&&!busy&&soundOn();let T=0,st=0;if(want){T=planNow().T;st=trackStart();}
  const sig=want?[T.toFixed(4),st.toFixed(4),TRK.ref].join('|'):'';
  if(sig!==srcSig){stopSrc();srcSig=sig;if(want&&!startSrc(st,T))srcSig='';}
  if(want&&SRC&&AC){const ph=((clock%T)+T)%T;
    if(!srcLoop&&ph<lastPh-T/2){srcSig='';}   /* the track ends before the reel: start it again as the reel goes round */
    lastPh=ph;GAIN.gain.setTargetAtTime(gainAt(ph,T),AC.currentTime,.015);}
  if(WAVE&&TRK&&playing&&!WAVE.w.hidden)WAVE.paint();}
/* ---- the export's sound: the reel's stretch of the track, at the volume and fade set, round as many loops ---- */
function soundForExport(T,loops,s){s=s||S;if(!TRK||!TRK.buf||!s.beat||s.trOut==='timing'||(s.layout||'one')!=='one')return null;
  const b=TRK.buf,sr=b.sampleRate,st=trackStart(s),n=Math.max(1,Math.round(T*loops*sr)),L=Math.round(T*sr),ch=[];
  for(let c=0;c<2;c++){const src=b.getChannelData(Math.min(c,b.numberOfChannels-1)),out=new Float32Array(n);
    for(let i=0;i<n;i++){const ph=i%L,j=Math.round(st*sr)+ph;out[i]=j<src.length?src[j]*gainAt(ph/sr,T,s):0;}ch.push(out);}
  return{sampleRate:sr,ch};}

/* ---- 1.5 – the track's high points ----
   Every bar of the track scored by how loud it is (RMS) and how busy (the beat reader's envelope summed over the bar), each
   as standard scores, 0.6 : 0.4; the level is that smoothed over a bar either side. A high point is a bar the music lifts
   into: at a high level (the top 30% of bars), rising most against the four bars before it (the most of any bar within two
   either side). They're ranked by lift plus half the level and taken strongest first, kept apart and few enough to sit
   well – How many: Fewer (about one a 80 s, 16 bars apart at least), Some (one a 40 s, 8 bars), More (one a 20 s, 4 bars).
   Ranking rather than a stricter threshold, so More always finds at least as many as Some, and Some as Fewer (a threshold
   split a long loud stretch into many short ones). Worked out once a track, tempo and grid. */
let HIGH=null;
const HP_MANY={fewer:{rate:.75,gap:16},some:{rate:1.5,gap:8},more:{rate:3,gap:4}};
function highsAuto(){if(!TRK||!TRK.buf||!TRK.an)return[];const g=trackGrid(),key=[TRK.ref,g.bar.toFixed(5),g.b0.toFixed(4)].join('|');
  if(!HIGH||HIGH.key!==key){const b=TRK.buf,sr=b.sampleRate,d0=b.getChannelData(0),d1=b.numberOfChannels>1?b.getChannelData(1):d0,env=TRK.an.env,dt=TRK.an.dt,raw=[];
    for(let k=0;k<=g.last;k++){const t0=g.at(k),t1=t0+g.bar,a=Math.floor(t0*sr),z=Math.min(b.length,Math.floor(t1*sr));let e=0,n=0;for(let j=a;j<z;j+=8){const v=(d0[j]+d1[j])/2;e+=v*v;n++;}
      let o=0;for(let i=Math.floor(t0/dt);i<Math.floor(t1/dt)&&i<env.length;i++)o+=env[i];raw.push({rms:Math.sqrt(e/Math.max(1,n)),o});}
    const zs=k=>{const v=raw.map(r=>r[k]),m=v.reduce((p,q)=>p+q,0)/Math.max(1,v.length),sd=Math.sqrt(v.reduce((p,q)=>p+(q-m)**2,0)/Math.max(1,v.length))||1;return v.map(q=>(q-m)/sd);};
    const zr=zs('rms'),zo=zs('o'),sc=raw.map((_,k)=>.6*zr[k]+.4*zo[k]),sm=sc.map((_,k)=>{let t=0,n=0;for(let d=-1;d<=1;d++)if(sc[k+d]!=null){t+=sc[k+d];n++;}return t/n;});
    const lift=sc.map((v,k)=>k?v-Math.min(...sc.slice(Math.max(0,k-4),k)):0),lvl=sm.slice().sort((p,q)=>p-q)[Math.floor(sm.length*.7)]??Infinity,cands=[];
    for(let k=1;k<sc.length;k++){if(sm[k]<lvl||lift[k]<=0)continue;let top=true;for(let d=-2;d<=2;d++)if(d&&lift[k+d]>lift[k])top=false;if(top)cands.push({k,w:lift[k]+.5*sm[k]});}
    cands.sort((p,q)=>q.w-p.w);HIGH={key,cands,by:{}};}
  const many=HP_MANY[S.hpMany]?S.hpMany:'some';
  if(!HIGH.by[many]){const {rate,gap}=HP_MANY[many],N=Math.max(1,Math.round(TRK.buf.duration/60*rate)),out=[];
    for(const c of HIGH.cands){if(out.length>=N)break;if(out.every(k=>Math.abs(k-c.k)>=gap))out.push(c.k);}HIGH.by[many]=out.sort((p,q)=>p-q);}
  return HIGH.by[many];}
/* the marks: what was found, less any dropped, plus any added by hand (bars of the track) */
function highMarks(){const drop=new Set(S.hpDrop||[]),add=(S.hpAdd||[]).filter(k=>!drop.has(k));return [...new Set(highsAuto().filter(k=>!drop.has(k)).concat(add))].sort((a,b)=>a-b);}
/* where they come in the reel, in beats from its start */
function highsNow(){if(!S.hpOn||!S.beat||!TRK||!TRK.buf)return[];const s0=clamp(Math.round(+S.trStartBar||0),0,trackGrid().last);return highMarks().filter(k=>k>=s0).map(k=>(k-s0)*4);}
/* a click in the lane above the strip: a mark there is dropped (or one dropped comes back); an empty bar gets one */
function toggleMark(k){const auto=highsAuto().includes(k),drop=(S.hpDrop||[]).slice(),add=(S.hpAdd||[]).slice();
  if(auto){const i=drop.indexOf(k);if(i>=0)drop.splice(i,1);else drop.push(k);group(i>=0?'High point back':'High point dropped',()=>set('hpDrop',drop,true));}
  else{const i=add.indexOf(k);if(i>=0)add.splice(i,1);else add.push(k);group(i>=0?'High point dropped':'High point added',()=>set('hpAdd',add,true));}
  refreshAll();paintMedia();dirty=true;}
