/* ---------------- 1.7 – colour ----------------
   Every piece's colour is read once, as it's added, from a small copy (48 px): its overall colour (the average look), its
   main colour – the strongest colour that covers about a tenth of it or more (Steve, 1 Dec: an orange logo on white is
   orange) – and how light it is. A clip is read from six frames between its In and Out, in the background. Kept with the
   piece (`col`), so it's never read twice. Sort by colour is then a reorder (one Undo; 1.8 – As set puts it back): Smooth (the
   fewest jumps – each piece as near as can be to the one before), Rainbow (round the wheel, the greys after, light to
   dark) or Light to dark. With the beat on it sorts within each run and leaves the clips where they are. Colours are
   compared in OKLab, where equal distances look equally different. */
const lin8=new Float32Array(256).map((_,i)=>{const v=i/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});
function okl(r,g,b){r=lin8[r];g=lin8[g];b=lin8[b];const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return[.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s];}
const toneCv=document.createElement('canvas'),toneX=toneCv.getContext('2d',{willReadFrequently:true});
const toneAcc=()=>({n:0,o:[0,0,0],bins:Array.from({length:12},()=>({w:0,n:0,s:[0,0,0]}))});
function toneAdd(A,src,w,h){const k=Math.min(1,48/Math.max(w,h)),cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k));toneCv.width=cw;toneCv.height=ch;
  toneX.clearRect(0,0,cw,ch);toneX.drawImage(src,0,0,cw,ch);const d=toneX.getImageData(0,0,cw,ch).data;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const q=okl(d[i],d[i+1],d[i+2]),C=Math.hypot(q[1],q[2]);A.n++;A.o[0]+=q[0];A.o[1]+=q[1];A.o[2]+=q[2];
    if(C>.05){const h=(Math.atan2(q[2],q[1])/(2*Math.PI)+1)%1,b=A.bins[Math.floor(h*12)%12];b.w+=C*C;b.n++;b.s[0]+=q[0];b.s[1]+=q[1];b.s[2]+=q[2];}}}
const r3=v=>Math.round(v*1000)/1000;
function toneDone(A){if(!A.n)return null;const o=A.o.map(v=>r3(v/A.n));let best=-1,bi=0;
  for(let i=0;i<12;i++){const w=A.bins[(i+11)%12].w*.5+A.bins[i].w+A.bins[(i+1)%12].w*.5;if(w>best){best=w;bi=i;}}
  const near=[(bi+11)%12,bi,(bi+1)%12].map(i=>A.bins[i]),n=near.reduce((p,b)=>p+b.n,0),share=n/A.n;
  const m=share>=.1?[0,1,2].map(j=>r3(near.reduce((p,b)=>p+b.s[j],0)/n)):null;return{o,m,s:r3(share)};}
function toneNow(it){if(it.kind==='video'||it.col)return;try{const A=toneAcc();toneAdd(A,it.src||it.full,it.w,it.h);it.col=toneDone(A);}catch(e){}}
/* clips: six frames each, one clip at a time, in the background */
const toneQ=[];let toneBusy=false;
function toneLater(it){if(it.kind!=='video'||it.col||toneQ.includes(it))return;toneQ.push(it);if(!toneBusy)setTimeout(toneNext,400);}
async function toneNext(){const it=toneQ.shift();if(!it){toneBusy=false;paintToneNote();return;}toneBusy=true;
  if(items.includes(it)&&!it.col&&it.el&&it.el.src){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=it.el.src;
    try{await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no;setTimeout(no,8000);});
      const st=+it.start||0,en=+it.end>st+.05?+it.end:(v.duration||it.dur||1),A=toneAcc();
      for(let k=0;k<6;k++){v.currentTime=st+(en-st)*(k+.5)/6;await new Promise(ok=>{v.onseeked=ok;setTimeout(ok,3000);});toneAdd(A,v,v.videoWidth||it.w,v.videoHeight||it.h);}
      it.col=toneDone(A);saveItems();}catch(e){}
    try{v.removeAttribute('src');v.load();}catch(e){}}
  paintToneNote();setTimeout(toneNext,60);}
const keyOf=it=>it.col?(it.col.m||it.col.o):null;
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
const hueOf=c=>((Math.atan2(c[2],c[1])*180/Math.PI-15)%360+360)%360;   /* from red round to pink */
function sortUnits(U,order,byId){const base=u=>byId.get(u[0]),k=u=>keyOf(base(u));
  if(order==='light')return U.slice().sort((p,q)=>base(q).col.o[0]-base(p).col.o[0]);
  if(order==='rainbow'){const col=U.filter(u=>base(u).col.m),grey=U.filter(u=>!base(u).col.m);
    return col.sort((p,q)=>hueOf(k(p))-hueOf(k(q))).concat(grey.sort((p,q)=>base(q).col.o[0]-base(p).col.o[0]));}
  /* smooth: from one end (the piece furthest from the rest's middle), always on to the nearest; then untangle (2-opt) */
  const n=U.length;if(n<3)return U.slice();const mid=[0,1,2].map(j=>U.reduce((p,u)=>p+k(u)[j],0)/n);
  let start=0,far=-1;U.forEach((u,i)=>{const d=dist(k(u),mid);if(d>far){far=d;start=i;}});
  const left=new Set(U.map((_,i)=>i)),path=[start];left.delete(start);
  while(left.size){const last=k(U[path[path.length-1]]);let bi=-1,bd=Infinity;for(const i of left){const d=dist(last,k(U[i]));if(d<bd){bd=d;bi=i;}}path.push(bi);left.delete(bi);}
  const P=path.map(i=>k(U[i]));for(let pass=0;pass<4;pass++){let better=false;
    for(let i=0;i<n-2;i++)for(let j=i+2;j<n;j++){const a=P[i],b=P[i+1],c=P[j],d=j+1<n?P[j+1]:null;const now=dist(a,b)+(d?dist(c,d):0),then=dist(a,c)+(d?dist(b,d):0);
      if(then<now-1e-9){P.splice(i+1,j-i,...P.slice(i+1,j+1).reverse());path.splice(i+1,j-i,...path.slice(i+1,j+1).reverse());better=true;}}if(!better)break;}
  return path.map(i=>U[i]);}
function sortByColour(order){const U=unitsOf(),byId=new Map(items.map(it=>[it.id,it])),waiting=U.filter(u=>!byId.get(u[0]).col).length;
  if(waiting){toast(`Still reading the colour of ${waiting} piece${waiting>1?'s':''} – a moment`);U.forEach(u=>{const it=byId.get(u[0]);toneNow(it);toneLater(it);});return;}
  let out=[];const label=`Sorted by colour – ${({smooth:'smooth',rainbow:'rainbow',light:'light to dark'})[order]}`;
  if(beatOnNow()){/* within each run of stills; clips stay where they are */let run=[];const flush=()=>{if(run.length)out.push(...sortUnits(run,order,byId));run=[];};
    for(const u of U){if(byId.get(u[0]).kind==='video'){flush();out.push(u);}else run.push(u);}flush();}
  else out=sortUnits(U,order,byId);
  /* 1.8 – the order it was in before the first sort is kept, so As set puts it back in a click */
  const was=orderOf(),from=sortNow(),ids=out.flat(),prev=SORTED;SORTED={mode:order,sig:ids.join(),pre:from==='set'?was:SORTED.pre};
  if(reorder(ids,label))LS.set('colourSort',SORTED);else SORTED=prev;}
/* 1.8 – which order it's in (Steve, 4 Dec: "should show (as set, then the other colours sorting options). Be nice to
   revert back to the original if required in a click"): As set, until a sort; the sort's name while the pieces are still
   in the order it left them; As set again once you move, add or take one away – that's your order now */
let SORTED=(()=>{const o=LS.get('colourSort');return o&&typeof o==='object'&&typeof o.sig==='string'&&Array.isArray(o.pre)?o:{mode:'set',sig:'',pre:[]};})();
/* kept, not cleared, when the order moves on: Undo can bring the sorted order back, and with it the sort's name */
function sortNow(){return SORTED.mode!=='set'&&SORTED.sig===orderOf().join()?SORTED.mode:'set';}
function sortBack(){if(sortNow()==='set')return;reorder(SORTED.pre.slice(),'Back to the order as set');}
/* the row, in Media */
let toneNote=null;
const toneWaiting=()=>items.filter(it=>it.kind==='video'&&!it.col).length;
function paintToneNote(){if(!toneNote)return;const n=toneWaiting();toneNote.textContent=n?`Reading the colour of ${n} clip${n>1?'s':''}…`:'';refreshVis();}
{const body=panel.querySelector('section.card[data-id=media] .card-body');if(body){
  build(body,[{t:'seg',label:'Sort by colour',opts:[['set','As set','The order you put them in'],['smooth','Smooth','Each piece as near in colour as can be to the one before – the fewest jumps'],['rainbow','Rainbow','Round the colour wheel, then the greys, light to dark'],['light','Light','Light to dark']],
    val:()=>sortNow(),pick:v=>v==='set'?sortBack():sortByColour(v),show:()=>items.length>2,tip:'Puts the pieces in order by their colour. As set puts them back in the order you had. Move one by hand and that’s your order. With the beat on, it sorts within each run of stills and leaves the clips where they are.'}]);
  toneNote=el('p','hint');addCustom(body,()=>items.length>2&&toneWaiting()>0,toneNote);}}
