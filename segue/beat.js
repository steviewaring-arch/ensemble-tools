/* ---------------- 1.5 – the beat (Slides) ----------------
   Steve, 1 Dec: "a whole top level parameter option … which then groups the images or motion pieces into 'beats'".
   Beat is a card with its own switch, like Captions. On, every slide's time is a number of beats (engine: beatSlots), so
   nothing lands off the grid; the Media list groups itself into runs of stills between clips – what you see is what plays –
   and a run's head says which bars it takes and can make it 8 or 16 stills by moving the clip after it. Off, nothing
   changes: the times are seconds, as before. A track (sound.js) sets the tempo and plays along. */
let TRK=null,WAVE=null;   /* the track (sound.js): {name, ref, buf (AudioBuffer), an (the envelope), fit ({bpm, beat, bar, conf}), peaks, busy}; its strip */
Object.assign(TIPS,{
  beat:'Time everything to a beat – a track’s, or a tempo you set. Each slide lands on a beat.',
  bpm:'Beats a minute. Type it, tap it – or add a track and it’s read from that.',
  bStill:'How long each still stays, in beats. A bar is four beats.',
  bClip:'How long each clip stays – a bar or more, or its own length to the nearest beat. Open a piece in Media to give it its own.',
  bFill:'When a run of stills between clips doesn’t fill whole bars, its last still stays until the bar line – so the next piece starts on a bar.',
  trNudge:'Moves every beat a few thousandths of a second earlier or later – if the cuts feel a touch ahead of the music, or behind it.',
  hpOn:'Where the music lifts, the picture sits – the slide that’s on stays for the bars set.',
  trVol:'How loud the track is – in the preview and in the MP4',
  trFade:'The track fades out over the last bar of the reel – off, it stops dead at the end (or, as a loop, goes straight round)',
  trOut:'Include the track in the MP4 – or leave the MP4 silent, cut to the music, and add the music where you post it. Instagram mutes reels carrying music it hasn’t cleared.'});
const beatOnNow=()=>E.beatOn(S);
const fmtBeats=b=>{b=+b;if(b===.25)return '¼ beat';if(b===.5)return '½ beat';if(b===1)return '1 beat';if(b>=4&&b%4===0)return b===4?'1 bar':`${b/4} bars`;return `${+b.toFixed(2)} beats`;};
const fmtSecs=v=>`${(+v).toFixed(2)} s`;
const STILLS=[[2,'2 beats'],[1,'1 beat'],[.5,'½ beat'],[.25,'¼ beat']],CLIPS=[[4,'1 bar'],[8,'2 bars'],[16,'4 bars'],[0,'Its own']];
/* the bases (slides) in the list, and which item each is – layers ride with the slide before them */
function basesNow(){const b=[],at=[];items.forEach((it,i)=>{if(!isLayer(it,i)){b.push(it);at.push(i);}});return{b,at};}
/* the frame rates where a still is a whole number of frames */
const FPS=[24,25,30,60];
function framesFit(){const st=(+S.bStill||.5)*E.beatSec(S),f=+S.fps||30,n=st*f,whole=x=>Math.abs(x-Math.round(x))<.02;
  return{st,f,n,ok:whole(n),fits:FPS.filter(r=>whole(st*r))};}
/* ---- order, undoable (1.5): a run's size and Sort by colour move pieces about as one step ---- */
function orderOf(){return items.map(it=>it.id);}
function putOrder(ids){const by=new Map(items.map(it=>[it.id,it])),next=ids.map(id=>by.get(id)).filter(Boolean);for(const it of items)if(!next.includes(it))next.push(it);items.splice(0,items.length,...next);saveItems();mediaChanged();}
function reorder(ids,label){const was=orderOf();if(was.join()===ids.join()){toast(label+' – already in that order');return false;}putOrder(ids);
  pushUndo({label,fn:w=>putOrder(w?ids:was)});toastUndo(label);return true;}
/* units: a slide and its layers move together */
function unitsOf(){const u=[];items.forEach((it,i)=>{if(isLayer(it,i)&&u.length)u[u.length-1].push(it.id);else u.push([it.id]);});return u;}
/* a run of n stills: the clip after the run moves down (taking stills from the run after it) or up (giving its last stills away) */
function setRunSize(r,n){const U=unitsOf(),byId=new Map(items.map(it=>[it.id,it])),isClip=u=>byId.get(u[0]).kind==='video';
  const a=r.a,b=r.b;if(!U[b]||!isClip(U[b]))return;const c=b-a;if(n===c)return;
  let next=U.slice();
  if(n>c){let take=n-c;const after=[];let j=b+1;while(take>0&&j<next.length&&!isClip(next[j])){after.push(j);take--;j++;}
    if(!after.length){toast('No stills after the clip to add to this run');return;}
    const moved=after.map(k=>next[k]);next=next.filter((_,k)=>!after.includes(k));next.splice(b,0,...moved);}
  else{const give=next.slice(a+n,b);next.splice(a+n,c-n);const at=next.indexOf(U[b]);next.splice(at+1,0,...give);}
  reorder(next.flat(),`Run of ${n}`);}
/* ---- the Beat card ---- */
const trkInput=el('input');trkInput.type='file';trkInput.id='trkfile';trkInput.accept='audio/*,.mp3,.m4a,.aac,.wav,.aif,.aiff';trkInput.hidden=true;document.body.append(trkInput);
trkInput.onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addTrack(f);};
{const b=card('beat','Beat',isK('one'));headSwitch(b,'beat','Beat');
  /* the track: a row like the background's – a file, or none (set the tempo yourself) */
  {const row=el('div','img-row trk-row'),th=el('span','mthumb trk-ico'),nm=el('div','slot-name'),add=el('button','pill small'),rm=el('button','pill small icon');
    add.type=rm.type='button';th.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';
    rm.innerHTML='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3 3 9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';rm.dataset.tip='Remove the track';rm.setAttribute('aria-label','Remove the track');
    add.onclick=()=>trkInput.click();rm.onclick=()=>removeTrack();row.append(th,nm,add,rm);
    const c=addCustom(b,null,row);let had;
    c.update=()=>{const k=TRK?(TRK.name+(TRK.busy?'…':'')):null;if(k===had)return;had=k;nm.textContent=TRK?TRK.name:'No track – set the tempo below';nm.classList.toggle('muted',!TRK);
      add.textContent=TRK?'Replace':'+ Add a track';add.setAttribute('aria-label',TRK?'Replace the track':'Add a track');rm.hidden=!TRK;};}
  waveRow(b);
  /* what was read from the track, and how sure */
  {const p=el('p','hint');const c=addCustom(b,()=>!!TRK,p);c.update=()=>{if(!TRK)return;if(TRK.busy){p.textContent='Reading the beat…';return;}
      if(!TRK.fit){p.textContent='Couldn’t read a beat from this track – set the tempo yourself, or tap it.';return;}
      const f=TRK.fit,sure=f.conf>=.5?'a steady beat':f.conf>=.3?'fairly sure':'not sure – check it, or tap it';
      p.textContent=`Read from the track: ${+f.bpm.toFixed(2)} bpm · ${sure}.`+(Math.abs(+S.bpm-f.bpm)>.005?` Tempo is set to ${+(+S.bpm).toFixed(2)}.`:'');};}
  build(b,[{t:'range',k:'bpm',label:'Tempo',min:40,max:240,step:.01,fmt:v=>`${+(+v).toFixed(2)} bpm`}]);
  tempoChips(b);
  build(b,[{t:'seg',k:'bStill',label:'Each still',opts:STILLS},{t:'seg',k:'bClip',label:'Each clip',opts:CLIPS},{t:'toggle',k:'bFill',label:'Fill to the bar'}]);
  /* the still in seconds and frames – and a frame rate that fits it exactly, if this one doesn't */
  {const p=el('p','hint'),use=el('button','pill small');use.type='button';const wrap=el('div','beat-fit');wrap.append(p,use);
    const c=addCustom(b,null,wrap);c.update=()=>{const F=framesFit(),bar=4*E.beatSec(S);
      let t=`A still is ${fmtSecs(F.st)}, a bar ${fmtSecs(bar)}.`;
      /* a track's tempo is the track's: each cut lands on the frame nearest its beat, and that's all there is to say. Without
         one, a tempo that gives whole frames keeps every still the same length – worth a word, and a press to fix */
      if(F.ok)t+=` At ${F.f} fps that’s ${Math.round(F.n)} frames a still, exactly.`;
      else if(TRK)t+=` At ${F.f} fps each cut lands on the frame nearest its beat – never more than ${Math.round(500/F.f)} ms out.`;
      else t+=` At ${F.f} fps a still is ${+F.n.toFixed(2)} frames, so they alternate ${Math.floor(F.n)} and ${Math.ceil(F.n)}.`+(F.fits.length?` ${F.fits.join(' or ')} fps fits exactly.`:'');
      p.textContent=t;const r=!F.ok&&!TRK&&F.fits.length?(F.fits.includes(25)?25:F.fits.includes(30)?30:F.fits[0]):null;use.hidden=!r;if(r){use.textContent=`Use ${r} fps`;use.onclick=()=>set('fps',r);}};}
  /* 1.5 – hold on the high points (Steve, 1–2 Dec): where the music lifts, the picture sits. Each option a row of buttons */
  {const on=s=>!!TRK&&s.hpOn;
    build(b,[{t:'toggle',grp:true,k:'hpOn',label:'Hold on the high points',show:()=>!!TRK,tip:'Where the music lifts, the picture sits: the slide that’s on stays for the bars set, and the rest follow on after it. Segue finds the high points in the track – the lane above the strip shows them.'},
      {t:'seg',k:'hpMany',label:'How many',opts:[['fewer','Fewer'],['some','Some'],['more','More']],show:on,tip:'How many of the moments the music lifts into: Fewer (about one every 80 s), Some (one every 40 s), More (one every 20 s) – the strongest first'},
      {t:'seg',k:'hpBars',label:'Hold for',opts:[[1,'1 bar'],[2,'2 bars'],[4,'4 bars']],show:on,tip:'How long the picture sits at each high point'},
      {t:'seg',k:'hpMove',label:'While it holds',opts:[['still','Still'],['push','Slow push in']],show:on,tip:'Slow push in: the held slide zooms in gently while it sits, so it breathes'},
      {t:'seg',k:'hpInto',label:'Into the hold',opts:[['straight','Straight in'],['quicken','Quicken first']],show:on,tip:'Quicken first: the stills in the bar before go twice as fast – then everything stops'}]);
    const p=el('p','hint'),back=el('button','pill small','Back to the ones found');back.type='button';back.onclick=()=>{group('High points as found',()=>{set('hpAdd',[],true);set('hpDrop',[],true);});refreshAll();paintMedia();dirty=true;};
    const wrap=el('div','beat-fit');wrap.append(p,back);const c=addCustom(b,on,wrap);
    c.update=()=>{if(!on(S))return;const at=highsNow(),B=E.beatSlots(S,basesNow().b),g=trackGrid(),st=trackStart(),mm=v=>`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,'0')}`,n=B.held.length;
      const later=at.length-n;p.textContent=(n?`${n} hold${n>1?'s':''} in this reel – at ${B.held.map(h=>mm(st+h.at*g.sec)).join(', ')} in the track.`:'No high points in this stretch of the track yet.')+(later>0?` ${later} more further on.`:'')+' Click the lane above the strip to drop or add one.';
      back.hidden=!((S.hpAdd||[]).length||(S.hpDrop||[]).length);};}
  const lu=fold(b,'lineup','Line up with the track',()=>!!TRK,true,s=>[+s.trNudge?`${+s.trNudge>0?'+':''}${+s.trNudge} ms`:'',(+s.trShift||0)%4?`bar ${(+s.trShift%4+4)%4} later`:''].filter(Boolean).join(' · ')||'As read');
  build(lu,[{t:'range',k:'trNudge',label:'Nudge the beat',min:-250,max:250,step:1,unit:' ms'}]);
  {const row=el('div','ctl btn-row'),lab=el('span','chip-lab','Bar starts'),e=el('button','pill small','A beat earlier'),l=el('button','pill small','A beat later');e.type=l.type='button';
    e.onclick=()=>set('trShift',((+S.trShift||0)+3)%4);l.onclick=()=>set('trShift',((+S.trShift||0)+1)%4);row.append(lab,e,l);addCustom(lu,null,row);
    addHint(lu,'If the cuts land on the wrong beat of the bar – on the snare rather than the kick, say – move the bar a beat at a time.',null);}
  const so=fold(b,'sound','Sound',()=>!!TRK,false,s=>[`${Math.round(+s.trVol)}%`,s.trFade?'fades out':'',s.trOut==='timing'?'not in the MP4':'in the MP4'].filter(Boolean).join(' · '));
  build(so,[{t:'range',k:'trVol',label:'Volume',min:0,max:100,step:1,unit:'%'},{t:'toggle',k:'trFade',label:'Fade out'},
    {t:'seg',k:'trOut',label:'In the MP4',opts:[['include','Include the track'],['timing','Timing only']]}]);
  /* the stretch as a WAV (1.4.1) – to add the same sound by hand in an editor, or where an MP4 can't carry it */
  {const row=el('div','ctl btn-row'),w=el('button','pill small','Save the sound as a WAV');w.type='button';w.dataset.tip='The reel’s stretch of the track, at its volume and fade – one loop';
    w.onclick=()=>{const b=soundWav();if(!b){toast('No track to save');return;}saveFile(`${(S.name||'Segue').trim().replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,'_')||'Segue'}_sound.wav`,b);};row.append(w);addCustom(so,null,row);}
  addHint(b,'Beat times Slides. Choose Slides in Layout to use it.',s=>!isK('one')(s));
  SUMMARY.beat=()=>!S.beat?'Off':[`${+(+S.bpm).toFixed(2)} bpm`,`${fmtBeats(S.bStill)} a still`,TRK?TRK.name:''].filter(Boolean).join(' · ');}
/* the cards in the order you work: Beat comes after Media (it groups the list) */
for(const id of ['canvas','layout','media','beat','motion','captions','overlay']){const c=panel.querySelector(`:scope>section.card[data-id=${id}]`);if(c)panel.append(c);}
/* tempo: tap it, double it, halve it – or back to what the track says */
function tempoChips(parent){const row=el('div','ctl btn-row'),tap=el('button','pill small','Tap'),dbl=el('button','pill small','×2'),hlf=el('button','pill small','÷2'),back=el('button','pill small','From the track');
  for(const x of [tap,dbl,hlf,back])x.type='button';tap.dataset.tip='Tap along with the music – four taps or more';dbl.dataset.tip='Twice as fast';hlf.dataset.tip='Half as fast';back.dataset.tip='The tempo read from the track';
  let taps=[];tap.onclick=()=>{const t=performance.now();if(taps.length&&t-taps[taps.length-1]>2000)taps=[];taps.push(t);if(taps.length>9)taps.shift();tap.textContent=taps.length<4?`Tap (${taps.length})`:'Tap';
    if(taps.length>=4){const d=[];for(let i=1;i<taps.length;i++)d.push(taps[i]-taps[i-1]);d.sort((p,q)=>p-q);const m=d[d.length>>1];set('bpm',Math.round(60000/m*10)/10);}};
  dbl.onclick=()=>set('bpm',Math.min(240,+S.bpm*2));hlf.onclick=()=>set('bpm',Math.max(40,+S.bpm/2));back.onclick=()=>{if(TRK&&TRK.fit)set('bpm',TRK.fit.bpm);};
  row.append(tap,dbl,hlf,back);const c=addCustom(parent,null,row);c.update=()=>{back.hidden=!(TRK&&TRK.fit&&Math.abs(+S.bpm-TRK.fit.bpm)>.005);};}
/* ---- the Media list, grouped (paintMedia asks) ---- */
const RUNFOLD=new Set(LS.get('runFold')||[]);
function beatListInfo(){if(!beatOnNow()||!items.length)return null;const {b,at}=basesNow();if(!b.length)return null;
  S.hpAt=highsNow();const B=E.beatSlots(S,b),head=new Map(),hide=new Set(),note=new Map(),per=Math.max(1,Math.round(4/(+S.bStill||.5)));
  b.forEach((it,k)=>{const n=B.beats[k];if(it.kind==='video')note.set(at[k],` · ${fmtBeats(n)}`);else if(+it.beats>0)note.set(at[k],` · ${fmtBeats(n)}`);});
  for(const r of B.runs){const first=b[r.a],i0=at[r.a],i1=r.b<b.length?at[r.b]:items.length,shut=RUNFOLD.has(first.id);
    const bar0=Math.floor(r.start/4)+1,bar1=Math.max(bar0,Math.ceil(r.end/4));
    const h=el('div','run-head'+(shut?' shut':'')),t=el('button','run-tog'),ch=el('span','chev');ch.innerHTML=CHEV;t.type='button';t.setAttribute('aria-expanded',!shut);
    t.append(ch,el('span','run-bars',bar1>bar0?`Bars ${bar0}–${bar1}`:`Bar ${bar0}`),el('span','run-n',`${r.n} still${r.n===1?'':'s'}`+(r.pad?` · last held ${fmtBeats(r.pad)}`:'')));
    t.onclick=()=>{if(RUNFOLD.has(first.id))RUNFOLD.delete(first.id);else RUNFOLD.add(first.id);LS.set('runFold',[...RUNFOLD]);paintMedia();};h.append(t);
    if(r.b<b.length&&b[r.b].kind==='video'){const g=el('div','run-size');g.setAttribute('role','group');g.setAttribute('aria-label','Stills in this run');
      for(const n of [per,per*2]){const x=el('button','pill small',String(n));x.type='button';x.setAttribute('aria-pressed',r.n===n);x.dataset.tip=`${n} stills – the clip after moves to make it so`;x.onclick=()=>setRunSize(r,n);g.append(x);}h.append(g);}
    head.set(i0,h);if(r.pad){const last=at[r.b-1];note.set(last,` · held to the bar`);}
    if(shut)for(let i=i0;i<i1;i++)hide.add(i);}
  /* 1.5 – the piece that holds on a high point says so (drag your strongest piece into its place); the quickened ones too */
  const g=TRK?trackGrid():null,st=TRK?trackStart():0,mm=v=>`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,'0')}`;
  for(const q of B.quickened)note.set(at[q],(note.get(at[q])||'')+' · quickened');
  for(const h of B.held)note.set(at[h.i],` · holds ${fmtBeats(h.len)}`+(g?` at ${mm(st+h.at*g.sec)}`:''));
  return{head,hide,note};}
/* ---- the play bar: bar lines, when the beat is on ---- */
function beatTicks(P){if(!beatOnNow())return null;const bar=4*E.beatSec(S),at=[];for(let t=0;t<P.T-1e-6&&at.length<4000;t+=bar)at.push(t/P.T);return at;}   /* 1.7: every bar, however many */
