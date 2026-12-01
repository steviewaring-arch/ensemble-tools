/* Segue – reading a track's beat (1.6). No DOM: runs in the page, a worker, or node (tests/beat_check.js).
   analyse(mono, sr) → the track's onset envelope (how much the sound hits, every ~11.6 ms), a low-band one (the kick),
   and a first guess at the tempo. fit(an, t0, t1, bpm) → the steady grid that best fits a stretch: tempo, where a beat
   falls, which beat starts a bar, and how sure it is. */
const SegueBeat=(()=>{
const SR=11025,N=512,HOP=128,DT=HOP/SR;
function fftMag(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
  for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const u=i+j,v=u+len/2,xr=re[v]*cr-im[v]*ci,xi=re[v]*ci+im[v]*cr;re[v]=re[u]-xr;im[v]=im[u]-xi;re[u]+=xr;im[u]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}}
/* to 11025 Hz: a box average over each step (enough for onsets – nothing above 5.5 kHz is needed) */
function down(x,sr){const k=sr/SR,n=Math.floor(x.length/k),y=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.floor((i+1)*k));let s=0;for(let j=a;j<b;j++)s+=x[j];y[i]=s/(b-a);}return y;}
function analyse(x,sr,maxSec){if(maxSec&&x.length>maxSec*sr)x=x.subarray(0,Math.floor(maxSec*sr));const y=sr===SR?x:down(x,sr),F=Math.max(0,Math.floor((y.length-N)/HOP)+1);
  const win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1));
  const H=N/2+1,prev=new Float32Array(H),env=new Float32Array(F),low=new Float32Array(F),re=new Float64Array(N),im=new Float64Array(N),lowB=Math.max(2,Math.round(160/(SR/N)));
  for(let f=0;f<F;f++){const o=f*HOP;for(let i=0;i<N;i++){re[i]=y[o+i]*win[i];im[i]=0;}fftMag(re,im);let s=0,l=0;
    for(let b=1;b<H;b++){const m=Math.log1p(100*Math.hypot(re[b],im[b])),d=m-prev[b];prev[b]=m;if(d>0){s+=d;if(b<=lowB)l+=d;}}env[f]=s;low[f]=l;}
  /* take away the slow swell (a moving mean over ~0.5 s) so loud passages don't outweigh quiet ones */
  const hp=(e)=>{const w=Math.round(.5/DT),out=new Float32Array(e.length);let acc=0;const q=[];for(let i=0;i<e.length;i++){acc+=e[i];q.push(e[i]);if(q.length>w)acc-=q.shift();out[i]=Math.max(0,e[i]-acc/q.length);}
    let mx=0;for(const v of out)mx=Math.max(mx,v);if(mx>0)for(let i=0;i<out.length;i++)out[i]/=mx;return out;};
  const an={env:hp(env),low:hp(low),dt:DT,dur:F*DT};an.bpm=guess(an.env,0,an.env.length);return an;}
/* tempo by autocorrelation of the envelope, 60–200 a minute, leaning towards 120 (as a person would hear it) */
function guess(e,a,b){const lo=Math.floor(60/200/DT),hi=Math.ceil(60/60/DT),n=b-a;if(n<hi*4)return 120;const ac=new Float64Array(hi+2);
  for(let L=lo;L<=hi+1;L++){let s=0;for(let i=a;i+L<b;i++)s+=e[i]*e[i+L];ac[L]=s/(n-L);}
  let best=0,bl=lo;for(let L=lo+1;L<=hi;L++){const bpm=60/(L*DT),w=Math.exp(-.5*Math.pow(Math.log2(bpm/120)/.9,2)),v=ac[L]*w;if(v>best&&ac[L]>=ac[L-1]&&ac[L]>=ac[L+1]){best=v;bl=L;}}
  const y0=ac[bl-1],y1=ac[bl],y2=ac[bl+1],den=y0-2*y1+y2,p=den?.5*(y0-y2)/den:0;return 60/((bl+Math.max(-.5,Math.min(.5,p)))*DT);}
/* the steady pulse in a stretch: how strongly the hits line up with a beat of P seconds, and where it falls
   (the envelope's own component at that rate – one number for the strength, its angle for the phase) */
const T0=N/2/SR;   /* a frame's time is its window's middle */
function coh(e,dt,a,b,P){let re=0,im=0,s=0;const w=2*Math.PI*dt/P;for(let i=a;i<b;i++){const v=e[i];if(!v)continue;const q=w*i;re+=v*Math.cos(q);im+=v*Math.sin(q);s+=v;}
  return{r:s?Math.hypot(re,im)/s:0,ph:(((Math.atan2(im,re)/(2*Math.PI))%1+1)%1)*P+T0};}
const prior=b=>Math.exp(-.5*Math.pow(Math.log2(b/118)/.8,2));
function fit(an,t0,t1,bpm,keep){t0=Math.max(0,t0||0);t1=Math.min(an.dur,t1||an.dur);const e=an.env,dt=an.dt,a=Math.floor(t0/dt),b=Math.min(e.length,Math.ceil(t1/dt));
  const R=x=>coh(e,dt,a,b,60/x).r;
  if(keep&&bpm){/* a stretch of a track whose tempo is known: only a hair either way (a live take drifts), and the phase here */
    let bx=bpm,br=R(bpm);for(const st of [.02,.005]){for(let k=-6;k<=6;k++){const y=bx+k*st,r=R(y);if(r>br){br=r;bx=y;}}}return place(an,a,b,t0,bx,br,null,null);}
  /* every tempo from 70 to 180, coarse, then the best few finer */
  const cand=[];for(let x=70;x<=180;x+=.25)cand.push([x,R(x)]);
  const rs=cand.map(c=>c[1]).sort((p,q)=>p-q),med=rs[rs.length>>1]||1e-9;
  const peaks=cand.filter((c,i)=>i>0&&i<cand.length-1&&c[1]>=cand[i-1][1]&&c[1]>=cand[i+1][1]).sort((p,q)=>q[1]-p[1]).slice(0,6);
  if(bpm)peaks.unshift([bpm,R(bpm)]);
  const refine=x=>{let bx=x,br=R(x);for(const st of [.05,.01,.002]){for(let k=-6;k<=6;k++){const y=bx+k*st,r=R(y);if(r>br){br=r;bx=y;}}}return[bx,br];};
  let ref=peaks.map(p=>refine(p[0]));
  /* a person hears the pulse nearest 118; a strong pulse elsewhere still wins */
  ref.sort((p,q)=>q[1]*prior(q[0])-p[1]*prior(p[0]));
  let [B,Rb]=ref[0];if(bpm&&Math.abs(B-bpm)>bpm*.03){const kept=ref.find(r=>Math.abs(r[0]-bpm)<=bpm*.03);if(kept&&kept[1]>Rb*.6)[B,Rb]=kept;}
  const second=ref.find(r=>Math.abs(r[0]-B)>2&&Math.abs(r[0]/B-2)>.03&&Math.abs(B/r[0]-2)>.03);
  return place(an,a,b,t0,B,Rb,med,second);}
function place(an,a,b,t0,B,Rb,med,second){const e=an.env,dt=an.dt,P=60/B,ph=coh(e,dt,a,b,P).ph;
  /* the bar: the kick's own pulse at a bar's rate, put on the nearest beat */
  const lb=coh(an.low,dt,a,b,4*P).ph;let k=Math.round((lb-ph)/P);let bar=ph+k*P;
  bar=bar-Math.floor((bar-t0)/(4*P))*4*P;if(bar<t0)bar+=4*P;
  let beat=ph-Math.floor((ph-t0)/P)*P;if(beat<t0)beat+=P;
  if(med==null){const rs=[];for(let x=70;x<=180;x+=2.5)rs.push(coh(e,dt,a,b,60/x).r);rs.sort((p,q)=>p-q);med=rs[rs.length>>1]||1e-9;}
  const clear=Math.min(1,Math.max(0,(Rb/med-2)/10)),apart=second?Math.min(1,Math.max(0,(Rb/second[1]-1)/1.5)):1;
  return{bpm:Math.round(B*100)/100,beat,bar,conf:Math.round(Math.min(clear,.4+apart*.6)*100)/100,r:Rb,med};}
return{analyse,fit,guess,SR,DT};})();
if(typeof module!=='undefined')module.exports=SegueBeat;
