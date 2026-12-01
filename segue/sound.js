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
  cvW.setAttribute('role','slider');cvW.tabIndex=0;cvW.setAttribute('aria-label','Where the reel starts in the track');
  const draw=()=>{if(!TRK||!TRK.buf)return;const w=Math.max(10,box.clientWidth),h=48,d=devicePixelRatio||1;if(cvW.width!==Math.round(w*d)){cvW.width=Math.round(w*d);cvW.height=h*d;cvW.style.height=h+'px';}
    const x=cvW.getContext('2d'),D=TRK.buf.duration,P=planNow(),g=trackGrid(),st=trackStart(),T=P.T,cs=getComputedStyle(box);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
    const ink=cs.getPropertyValue('--ink').trim()||'#111',mute=cs.getPropertyValue('--muted').trim()||'#888',acc=cs.getPropertyValue('--accent').trim()||'#EA2631';
    const X=t=>t/D*w;x.fillStyle=acc;x.globalAlpha=.14;x.fillRect(X(st),0,Math.max(2,X(T)),h);x.globalAlpha=1;
    const pk=TRK.peaks,n=pk.length;x.fillStyle=mute;for(let i=0;i<w;i++){const v=pk[Math.min(n-1,Math.floor(i/w*n))]*h*.9;x.fillRect(i,(h-v)/2,1,Math.max(1,v));}
    const step=g.bar/D*w<5?Math.ceil(5/(g.bar/D*w)):1;x.fillStyle=ink;x.globalAlpha=.25;for(let k=0;g.at(k)<D;k+=step){const px=Math.round(X(g.at(k)));x.fillRect(px,0,1,4);x.fillRect(px,h-4,1,4);}x.globalAlpha=1;
    x.strokeStyle=acc;x.lineWidth=1.5;x.strokeRect(X(st)+.75,.75,Math.max(2,X(T))-1.5,h-1.5);
    const ph=X(st+((clock%T)+T)%T);x.fillStyle=ink;x.fillRect(Math.round(ph),0,1.5,h);
    const k=clamp(Math.round(+S.trStartBar||0),0,g.last),mm=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
    lab.textContent=`Starts on bar ${k+1} · ${mm(st)}`+(st+T>D?' – the track ends before the reel does':'');};
  const barAt=e=>{const r=cvW.getBoundingClientRect(),g=trackGrid(),t=clamp((e.clientX-r.left)/r.width,0,1)*TRK.buf.duration;return clamp(Math.round((t-g.b0)/g.bar),0,g.last);};
  let drag=null;cvW.onpointerdown=e=>{if(!TRK||!TRK.buf)return;e.preventDefault();cvW.setPointerCapture(e.pointerId);const k=barAt(e),k0=Math.round(+S.trStartBar||0),g=trackGrid(),st=trackStart(),T=planNow().T,r=cvW.getBoundingClientRect(),t=(e.clientX-r.left)/r.width*TRK.buf.duration;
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
