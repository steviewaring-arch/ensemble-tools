/* Segue – exports. Every frame is drawn at full size at its exact moment: each video is
   seeked to the frame the loop wants before the frame is drawn, so the file is the loop,
   frame for frame, however fast or slow the computer is. */
/* ---------------- frames ---------------- */
function seek(v,t){return new Promise(res=>{let done=false;const fin=()=>{if(done)return;done=true;v.removeEventListener('seeked',fin);res();};
  v.addEventListener('seeked',fin);try{v.currentTime=t;}catch(e){fin();}setTimeout(fin,4000);});}
/* What an export draws from (0.17). While one runs it's a copy taken when it started – the settings, the pieces (each
   video on an element of its own, so the export's seeking and the preview's playing don't fight) and the pictures – so
   you can carry on working, and nothing you change gets into the file half way. Otherwise it's the live state. */
let XS=S,XI=null,XP=PICS;const xPlan=()=>E.plan(XS,XI||(items.length?items:Array.from({length:6},()=>({}))));
const cloneVid=async el=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
  await new Promise(res=>{let d=false;const fin=()=>{if(!d){d=true;res();}};v.onloadeddata=fin;v.onerror=fin;setTimeout(fin,8000);v.src=el.currentSrc||el.src;v.load();});return v;};
async function xBegin(){XS=JSON.parse(JSON.stringify(S));XP=Object.assign({},PICS);
  if(PICS.bg&&PICS.bg.el){const v=await cloneVid(PICS.bg.el);XP.bg=Object.assign({},PICS.bg,{el:v,src:v,own:true});}
  XI=await Promise.all(items.map(async it=>{const c=Object.assign({},it);if(it.kind==='video'&&it.el){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
    await new Promise(res=>{let d=false;const fin=()=>{if(!d){d=true;res();}};v.onloadeddata=fin;v.onerror=fin;setTimeout(fin,8000);v.src=it.el.currentSrc||it.el.src;v.load();});c.el=v;c.src=v;}else if(it.full)c.src=it.full;return c;}));}   /* exports draw the picture itself, never its stand-in */
function xEnd(){for(const it of XI||[])if(it.kind==='video'&&it.el){try{it.el.removeAttribute('src');it.el.load();}catch(e){}}
  if(XP&&XP.bg&&XP.bg.own){try{XP.bg.el.removeAttribute('src');XP.bg.el.load();}catch(e){}}XS=S;XI=null;XP=PICS;}
/* how many times round the MP4 goes: only a loop goes round more than once */
const xLoopsOf=s=>(s.endAs||'loop')==='loop'?(+s.xLoops||1):1;
async function frameAt(c,x,W,H,t,k){
  const sc=E.scene(XS,XI||items,x,FONTS,W,H,t),want=new Map();
  for(const o of sc.ops)if(o.item.kind==='video'&&o.time!=null&&!want.has(o.item))want.set(o.item,o.time);
  for(const [it,tm] of want){const v=it.el,d=Math.max(.01,it.dur||v.duration||1),tt=Math.min(d-1e-3,((tm%d)+d)%d);if(Math.abs(v.currentTime-tt)>1e-3)await seek(v,tt);}
  /* a video background: at this moment of its own length */
  if(XP.bg&&XP.bg.el&&XS.bgImgOn!==false){const v=XP.bg.el,d=Math.max(.01,XP.bg.dur||v.duration||1),tt=Math.min(d-1e-3,((t%d)+d)%d);if(v.readyState<2||Math.abs(v.currentTime-tt)>1e-3)await seek(v,tt);}
  crispNow=XS.xCrisp!==false;fullNow=true;try{E.paint(x,sc,XS,FONTS,{scale:k||1,media:drawMedia,bgImg:XP.bg,ovImg:XP.ov});}finally{crispNow=false;fullNow=false;}}
async function fontsReady(){if(!document.fonts)return;const used=new Set(['T','L','G'].map(r=>XS[r+'F']));if(XS.ovOn&&XS.ovKind==='text')used.add(XS.OF);
  await Promise.all([...used].map(id=>FONTS[id]?document.fonts.load(fontStr(FONTS[id])).catch(()=>null):null));await document.fonts.ready;E.resetMeasure();}
let stopFlag=false;
/* n frames across the loops; when the loop isn't a whole number of frames long, each frame's
   moment is stretched by a fraction of a frame so the file still loops exactly */
async function eachFrame(W,H,fps,n,fn,progress,len,k){
  k=k||1;const c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d',{willReadFrequently:true}),step=len?len/n:1/fps;
  for(const it of (XI||items))if(it.el)it.el.pause();
  /* hand the page back at least every 50 ms, so the progress shows and Stop is heard (a full-size GIF frame takes most of a second) */
  let breath=performance.now();
  /* a frame's moment to the nanosecond (1.5): 12 × (3.2 ÷ 96) is 0.39999…, which on the beat is the slide before the cut */
  for(let i=0;i<n;i++){if(stopFlag)throw new Error('stopped');await frameAt(c,x,W,H,Math.round(i*step*1e9)/1e9,k);await fn(c,x,i);if(progress)progress((i+1)/n);
    if(performance.now()-breath>50){await new Promise(r=>setTimeout(r,0));breath=performance.now();}}}
/* ---------------- MP4 ---------------- */
/* Colour (as Tempo 0.9.2): Segue turns each frame into video colours itself – BT.709, video
   range – and labels the file to match, with the sRGB tone curve, so #F5F5F3 plays back as
   #F5F5F3. */
const V709={kr:.2126,kb:.0722};const yuvBest=new Map();
function yuvOf(r8,g8,b8){const key=(r8<<16)|(g8<<8)|b8;let q=yuvBest.get(key);if(q)return q;
  const {kr,kb}=V709,kg=1-kr-kb,r=r8/255,g=g8/255,b=b8/255,l=kr*r+kg*g+kb*b,y0=Math.round(16+219*l),u0=Math.round(128+224*(b-l)/(2*(1-kb))),v0=Math.round(128+224*(r-l)/(2*(1-kr)));
  const dec=(Y,U,V)=>{const yy=(Y-16)/219,uu=(U-128)/224,vv=(V-128)/224,R=yy+2*(1-kr)*vv,B=yy+2*(1-kb)*uu,G=(yy-kr*R-kb*B)/kg,c=x=>Math.round(Math.max(0,Math.min(1,x))*255);return Math.max(Math.abs(c(R)-r8),Math.abs(c(G)-g8),Math.abs(c(B)-b8));};
  let best=[y0,u0,v0],be=dec(y0,u0,v0);
  if(be>0)for(let Y=y0-2;Y<=y0+2;Y++)for(let U=u0-2;U<=u0+2;U++)for(let V=v0-2;V<=v0+2;V++){const e=dec(Y,U,V);if(e<be){be=e;best=[Y,U,V];}}
  if(yuvBest.size>200000)yuvBest.clear();yuvBest.set(key,best);return best;}
function toI420(d,w,h,Y,U,V){const {kr,kb}=V709,kg=1-kr-kb,cw=w>>1;
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const j0=(y*w+x)*4,j1=j0+4,j2=j0+w*4,j3=j2+4,o=(y>>1)*cw+(x>>1);
    const flat=d[j0]===d[j1]&&d[j0]===d[j2]&&d[j0]===d[j3]&&d[j0+1]===d[j1+1]&&d[j0+1]===d[j2+1]&&d[j0+1]===d[j3+1]&&d[j0+2]===d[j1+2]&&d[j0+2]===d[j2+2]&&d[j0+2]===d[j3+2];
    if(flat){const q=yuvOf(d[j0],d[j0+1],d[j0+2]);Y[y*w+x]=Y[y*w+x+1]=Y[(y+1)*w+x]=Y[(y+1)*w+x+1]=q[0];U[o]=q[1];V[o]=q[2];continue;}
    let rs=0,gs=0,bs=0;for(const j of [j0,j1,j2,j3]){const r=d[j]/255,g=d[j+1]/255,b=d[j+2]/255;rs+=r;gs+=g;bs+=b;Y[((j/4)|0)]=Math.round(16+219*(kr*r+kg*g+kb*b));}
    rs/=4;gs/=4;bs/=4;const l=kr*rs+kg*gs+kb*bs;U[o]=Math.round(128+224*(bs-l)/(2*(1-kb)));V[o]=Math.round(128+224*(rs-l)/(2*(1-kr)));}}
/* Sharper colour edges (0.4.4). H.264 keeps colour at half size each way (4:2:0), and each 2 × 2
   block's colour was simply averaged – so where two colours meet with little difference in
   brightness (Steve's magenta on orange, green on pale grey), the edge went hazy: measured 9.0
   levels RMS from the drawn frame on his 22,41, against 7.8 for colour as players rebuild it.
   Now, only where the colour changes (a sample whose neighbours differ by more than 4 levels):
   each colour sample is refined three times against what a player rebuilding it (bilinear, from
   the middle of each block) would show, then each pixel's brightness is corrected halfway towards
   what makes it closest to the drawn colour once that colour is rebuilt. 5.2 levels on the same
   frame; flat colour is untouched, so #F5F5F3 stays exact. Uses the drawn RGBA as the target. */
let scT=null,scC=null,scS=null,scL=null,scF=0;
function sharpChroma(d,w,h,Y,U,V){
  const cw=w>>1,ch=h>>1,n=cw*ch,{kr,kb}=V709,kg=1-kr-kb,zone=[];
  for(let j=0;j<ch;j++){const j0=j>0?j-1:0,j1=j<ch-1?j+1:j;
    for(let i=0;i<cw;i++){const i0=i>0?i-1:0,i1=i<cw-1?i+1:i;let ul=255,uh=0,vl=255,vh=0;
      for(let jj=j0;jj<=j1;jj++){const r=jj*cw;for(let ii=i0;ii<=i1;ii++){const uu=U[r+ii],vv=V[r+ii];if(uu<ul)ul=uu;if(uu>uh)uh=uu;if(vv<vl)vl=vv;if(vv>vh)vh=vv;}}
      if(uh-ul>4||vh-vl>4)zone.push(j*cw+i);}}
  if(!zone.length)return 0;
  const N=w*h;if(!scT||scT.length<N){scT=new Float32Array(N);scC=new Float32Array(N);scS=new Uint32Array(N);scL=new Uint32Array(N);}
  const fs=++scF,T=scT,C=scC,ST=scS,LS=scL;
  const tgt=p=>{if(ST[p]!==fs){const q=p*4,r=d[q]/255,g=d[q+1]/255,b=d[q+2]/255,l=kr*r+kg*g+kb*b;T[p]=224*(b-l)/(2*(1-kb));C[p]=224*(r-l)/(2*(1-kr));ST[p]=fs;}};
  const cb=new Float32Array(n),cr=new Float32Array(n);for(let k=0;k<n;k++){cb[k]=U[k]-128;cr[k]=V[k]-128;}
  const upAt=(P,x,y)=>{const i=x>>1,j=y>>1,ia=x&1?(i<cw-1?i+1:i):(i>0?i-1:0),ja=y&1?(j<ch-1?j+1:j):(j>0?j-1:0);
    return .5625*P[j*cw+i]+.1875*(P[j*cw+ia]+P[ja*cw+i])+.0625*P[ja*cw+ia];};
  const WX=[.25,.75,.75,.25],nz=zone.length,db=new Float32Array(nz),dr=new Float32Array(nz);
  for(let it=0;it<3;it++){
    for(let z=0;z<nz;z++){const s=zone[z],i=s%cw,j=(s-i)/cw;let ab=0,ar=0;
      for(let a=0;a<4;a++){const y=2*j-1+a;if(y<0||y>=h)continue;const wy=WX[a];
        for(let c=0;c<4;c++){const x=2*i-1+c;if(x<0||x>=w)continue;const p=y*w+x,wt=wy*WX[c];tgt(p);ab+=wt*(T[p]-upAt(cb,x,y));ar+=wt*(C[p]-upAt(cr,x,y));}}
      db[z]=ab/4;dr[z]=ar/4;}
    for(let z=0;z<nz;z++){const s=zone[z];cb[s]+=db[z];cr[s]+=dr[z];}}
  for(let z=0;z<nz;z++){const s=zone[z];const uu=Math.round(128+cb[s]),vv=Math.round(128+cr[s]);U[s]=uu<16?16:uu>240?240:uu;V[s]=vv<16?16:vv>240?240:vv;cb[s]=U[s]-128;cr[s]=V[s]-128;}
  for(let z=0;z<nz;z++){const s=zone[z],i=s%cw,j=(s-i)/cw;
    for(let a=0;a<4;a++){const y=2*j-1+a;if(y<0||y>=h)continue;
      for(let c=0;c<4;c++){const x=2*i-1+c;if(x<0||x>=w)continue;const p=y*w+x;if(LS[p]===fs)continue;LS[p]=fs;
        const q=p*4,r=d[q]/255,g=d[q+1]/255,b=d[q+2]/255,l=kr*r+kg*g+kb*b;
        const cR=2*(1-kr)*upAt(cr,x,y)/224,cB=2*(1-kb)*upAt(cb,x,y)/224,cG=-(kr*cR+kb*cB)/kg,ys=((r-cR)+(g-cG)+(b-cB))/3;
        const yy=16+219*(l+.5*(ys-l));Y[p]=yy<16?16:yy>235?235:Math.round(yy);}}}
  return nz;}
const MP4_COLOUR={primaries:'bt709',transfer:'iec61966-2-1',matrix:'bt709',fullRange:false};
/* The range flag inside the H.264 stream. Some encoders (Apple's, behind Chrome and Safari on
   a Mac) write "full range" into the stream's own header even when the frames are video
   range. QuickTime goes by the file's label and looks right; ffmpeg – and so Instagram and
   most places you upload to – goes by the stream and lifts the greys (#F5F5F3 shows as
   #E2E2E0). Segue's frames are video range, so it sets the stream's flag to say so. */
function spsVideoRange(nal){
  const rb=[],map=[];let z=0;for(let i=0;i<nal.length;i++){const b=nal[i];if(z>=2&&b===3){z=0;continue;}rb.push(b);map.push(i);z=b===0?z+1:0;}
  let pos=8;const bit=()=>{const v=(rb[pos>>3]>>(7-(pos&7)))&1;pos++;return v;},u=n=>{let v=0;for(let i=0;i<n;i++)v=v*2+bit();return v;};
  const ue=()=>{let lz=0;while(pos<rb.length*8&&!bit())lz++;return lz?(2**lz-1+u(lz)):0;},se=()=>{const k=ue();return k&1?(k+1)/2:-(k/2);};
  try{const prof=u(8);u(16);ue();
    if([100,110,122,244,44,83,86,118,128,138,139,134,135].includes(prof)){const cf=ue();if(cf===3)u(1);ue();ue();u(1);
      if(u(1))for(let i=0;i<(cf!==3?8:12);i++)if(u(1)){const n=i<6?16:64;let last=8,next=8;for(let j=0;j<n;j++){if(next!==0){next=(last+se()+256)%256;}last=next===0?last:next;}}}
    ue();const poc=ue();if(poc===0)ue();else if(poc===1){u(1);se();se();const c=ue();for(let i=0;i<c;i++)se();}
    ue();u(1);ue();ue();if(!u(1))u(1);u(1);if(u(1)){ue();ue();ue();ue();}
    if(!u(1))return null;if(u(1)){if(u(8)===255){u(16);u(16);}}if(u(1))u(1);
    if(!u(1))return null;u(3);const at=pos;if(!u(1))return null;
    rb[at>>3]&=~(1<<(7-(at&7)));}catch(e){return null;}
  const out=[];z=0;for(const b of rb){if(z>=2&&b<=3){out.push(3);z=0;}out.push(b);z=b===0?z+1:0;}return new Uint8Array(out);}
/* Segue's own files (0.4.4): the same range fix, and the chroma location. Segue's colour samples sit
   in the middle of each 2 × 2 block (type 1, "centre" – as JPEG); H.264 assumes "left" unless the
   header says otherwise, so it says so, and players that read it put the colour back where it
   was made. Rewritten bit by bit (the flag sits mid-header), with a VUI added if there isn't one. */
function spsExport(nal){
  const rb=[];let z=0;for(let i=0;i<nal.length;i++){const b=nal[i];if(z>=2&&b===3){z=0;continue;}rb.push(b);z=b===0?z+1:0;}
  const bits=[];for(const b of rb)for(let k=7;k>=0;k--)bits.push((b>>k)&1);
  let pos=8;const bit=()=>{if(pos>=bits.length)throw 0;return bits[pos++];},u=n=>{let v=0;for(let i=0;i<n;i++)v=v*2+bit();return v;};
  const ue=()=>{let lz=0;while(!bit())lz++;return lz?(2**lz-1+u(lz)):0;},se=()=>{const k=ue();return k&1?(k+1)/2:-(k/2);};
  const LOC=[1,0,1,0,0,1,0];let ins=null;
  try{const prof=u(8);u(16);ue();
    if([100,110,122,244,44,83,86,118,128,138,139,134,135].includes(prof)){const cf=ue();if(cf===3)u(1);ue();ue();u(1);
      if(u(1))for(let i=0;i<(cf!==3?8:12);i++)if(u(1)){const n=i<6?16:64;let last=8,next=8;for(let j=0;j<n;j++){if(next!==0){next=(last+se()+256)%256;}last=next===0?last:next;}}}
    ue();const poc=ue();if(poc===0)ue();else if(poc===1){u(1);se();se();const c=ue();for(let i=0;i<c;i++)se();}
    ue();u(1);ue();ue();if(!u(1))u(1);u(1);if(u(1)){ue();ue();ue();ue();}
    const vp=pos;
    if(!u(1))ins=[vp,vp+1,[1,0,0,0].concat(LOC,[0,0,0,0,0])];
    else{if(u(1)){if(u(8)===255){u(16);u(16);}}if(u(1))u(1);
      if(u(1)){u(3);const fr=pos;if(u(1))bits[fr]=0;if(u(1))u(24);}
      const cp=pos;if(u(1)){ue();ue();}ins=[cp,pos,LOC];}}catch(e){return null;}
  let nb=bits.slice(0,ins[0]).concat(ins[2],bits.slice(ins[1]));
  let last=nb.length-1;while(last>=0&&!nb[last])last--;if(last<0)return null;nb=nb.slice(0,last);nb.push(1);while(nb.length%8)nb.push(0);
  const out=[];z=0;for(let i=0;i<nb.length;i+=8){let v=0;for(let k=0;k<8;k++)v=v*2+nb[i+k];if(z>=2&&v<=3){out.push(3);z=0;}out.push(v);z=v===0?z+1:0;}
  return new Uint8Array(out);}
function avcCVideoRange(desc){const b=new Uint8Array(desc instanceof ArrayBuffer?desc:desc.buffer?desc.buffer.slice(desc.byteOffset,desc.byteOffset+desc.byteLength):desc);
  if(b[0]!==1)return null;let p=5;const n=b[p++]&31,sps=[];for(let i=0;i<n;i++){const l=(b[p]<<8)|b[p+1];p+=2;sps.push(b.slice(p,p+l));p+=l;}
  let changed=false;const fixed=sps.map(s=>{const f=spsExport(s);if(f){changed=true;return f;}return s;});if(!changed)return null;
  const rest=b.slice(p),parts=[b.slice(0,5),Uint8Array.of(0xE0|n)];for(const s of fixed)parts.push(Uint8Array.of(s.length>>8,s.length&255),s);parts.push(rest);
  const len=parts.reduce((a,x)=>a+x.length,0),out=new Uint8Array(len);let o=0;for(const x of parts){out.set(x,o);o+=x.length;}return out;}
function chunkVideoRange(data){/* length-prefixed NALs: fix any SPS carried in the frames themselves */
  let p=0,changed=false;const parts=[];while(p+4<=data.length){const l=((data[p]<<24)|(data[p+1]<<16)|(data[p+2]<<8)|data[p+3])>>>0;const nal=data.subarray(p+4,p+4+l);
    let f=null;if((nal[0]&31)===7)f=spsExport(nal);if(f)changed=true;const x=f||nal;parts.push(Uint8Array.of(x.length>>>24,(x.length>>16)&255,(x.length>>8)&255,x.length&255),x);p+=4+l;}
  if(!changed)return null;const out=new Uint8Array(parts.reduce((a,x)=>a+x.length,0));let o=0;for(const x of parts){out.set(x,o);o+=x.length;}return out;}
/* Quality: the bitrate the encoder is held to, for 1080 × 1350 at 30 fps and scaled to the
   size and frame rate. 0.3 held everything to 24 Mbps; Apple's encoder (behind Chrome and
   Safari on a Mac) softens fine detail at that – High gives it room, Best more. */
const MP4_Q={std:16,high:32,best:50};
/* Size (0.4.4): 2× draws every frame at twice the pixels each way – the layout is the same, the type and media are drawn sharper, and the colour (kept at half size by H.264) is as fine as a 1× file's pixels. For MP4 and PNG. */
function outSize(s){s=s||S;const [W,H]=E.canvasSize(s),k=s.xFormat!=='gif'&&+s.xScale===2?2:1;return [W*k,H*k,k];}
function mp4Bitrate(s){s=s||S;const [W,H]=outSize(s),fps=+s.fps||30;return Math.round((MP4_Q[s.xQ]||32)*1e6*(W*H)/(1080*1350)*fps/30);}
/* Which setup actually honours the bitrate. Steve's three renders at 16, 32 and 50 Mbps all came
   out at 16.5 MB (Safari, Intel iMac): the encoder kept its own quality whatever it was asked.
   Chrome's hardware H.264 encoder on a Mac does the same in variable mode (w3c/webcodecs#430).
   So before the real thing: list the setups this browser takes (hardware or software, constant
   or variable), encode a second of panning fine detail with each at the bitrate asked for and at
   a third of it, and keep the first whose file grows with the bitrate (by more than 15% – one that
   ignores it comes out the same both times). If none does, the one that spends the most, and it
   says so. In Chrome the software encoder follows the bitrate; in Safari nothing does. */
const ENC_TRY=[['prefer-hardware','constant'],['prefer-software','variable'],['prefer-software','constant'],['prefer-hardware','variable'],['no-preference','variable']];
/* Safari makes H.264 with WebKit's video-call encoder (libwebrtc on VideoToolbox): it keeps its
   own quality whatever bitrate it's asked for, and in some versions its 'quality' mode stalls
   for good – so each setup gets a few seconds to prove itself, and real-time mode is tried last. */
const isSafari=/^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
let encUsed=null;
async function encoderSetups(W,H,fps,bitrate){
  const mbs=Math.ceil(W/16)*Math.ceil(H/16),big=mbs>36864||mbs*fps>983040;
  for(const codec of (big?['avc1.640034']:[]).concat(['avc1.640033','avc1.640028','avc1.4d0033','avc1.4d0028','avc1.42003e'])){const out=[];
    for(const [hw,mode] of ENC_TRY){const cfg={codec,width:W,height:H,bitrate,framerate:fps,latencyMode:'quality',bitrateMode:mode,hardwareAcceleration:hw,avc:{format:'avc'}};
      try{const r=await VideoEncoder.isConfigSupported(cfg);if(r.supported)out.push(cfg);}catch(e){}}
    if(out.length){const rt=Object.assign({},out[out.length-1],{latencyMode:'realtime',bitrateMode:'variable',hardwareAcceleration:'no-preference'});
      try{if((await VideoEncoder.isConfigSupported(rt)).supported)out.push(rt);}catch(e){}return out;}}
  try{const cfg={codec:'vp09.00.40.08',width:W,height:H,bitrate,framerate:fps,latencyMode:'quality'};if((await VideoEncoder.isConfigSupported(cfg)).supported)return[cfg];}catch(e){}
  return[];}
/* the frames to test with: a fixed, detailed texture slowly zooming and drifting by fractions
   of a pixel – what real motion looks like to an encoder. (0.4.2 panned it by whole pixels, which
   an encoder predicts almost for nothing; fresh noise every frame was no good either – a following
   encoder can't keep up with it at any rate, so both files came out alike.) */
const SAMPLE_N=24,SAMPLE_FROM=8;
function sampleFrames(W,H){const out=[];
  const v=(X,Y)=>{let h=Math.imul(X,374761393)^Math.imul(Y,668265263);h=Math.imul(h^(h>>>13),1274126177);return((((X>>3)+(Y>>3))&1)?60:180)+((h>>>24)&31)+(((X*Y)>>6)&15);};
  for(let j=0;j<SAMPLE_N;j++){const b=new Uint8Array(W*H*3/2),z=1+j*.004,ox=j*1.37,cx=W/2,cy=H/2;
    for(let y=0;y<H;y++){const r=y*W,Y=Math.floor((y-cy)*z+cy);for(let x=0;x<W;x++)b[r+x]=v(Math.floor((x-cx)*z+cx+ox),Y);}b.fill(128,W*H);out.push(b);}
  return out;}
async function bytesFor(cfg,frames,fps){let n=0,err=null;const e=new VideoEncoder({output:ch=>{if(ch.timestamp>=Math.round(SAMPLE_FROM*1e6/fps))n+=ch.byteLength;},error:x=>{err=x;}});
  const work=(async()=>{e.configure(cfg);for(let i=0;i<frames.length;i++){const f=new VideoFrame(frames[i],{format:'I420',codedWidth:cfg.width,codedHeight:cfg.height,timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps),colorSpace:MP4_COLOUR});e.encode(f,{keyFrame:i===0});f.close();
      let w=0;while(e.encodeQueueSize>4){await new Promise(r=>setTimeout(r,5));if((w+=5)>4000)throw new Error('stalled');}}await e.flush();})();
  const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('stalled')),8000));
  try{await Promise.race([work,timeout]);}catch(x){err=x;}try{e.close();}catch(y){}return err?-1:n;}
async function pickEncoder(W,H,fps,bitrate){
  const setups=await encoderSetups(W,H,fps,bitrate);if(!setups.length)return null;
  if(setups[0].codec.startsWith('vp09')||setups.length===1)return{cfg:setups[0],honours:null};
  /* tested at no more than 1080 × 1350's area (a 2× frame's samples would take 200 MB), at the same bitrate per pixel */
  const sc=Math.min(1,Math.sqrt(1458000/(W*H))),tw=Math.max(16,Math.round(W*sc/2)*2),th=Math.max(16,Math.round(H*sc/2)*2),tb=Math.round(bitrate*tw*th/(W*H));
  const frames=sampleFrames(tw,th);let first=null;
  for(const cfg of setups){const tc=Object.assign({},cfg,{width:tw,height:th,bitrate:tb});const full=await bytesFor(tc,frames,fps);if(full<0)continue;const third=await bytesFor(Object.assign({},tc,{bitrate:Math.round(tb/3)}),frames,fps);
    const r={cfg,honours:third>0&&full>third*1.15,full,third};if(r.honours)return r;if(!first||full>first.full)first=r;}
  return first?Object.assign(first,{honours:false}):{cfg:setups[0],honours:false};}
async function makeMP4(progress){
  if(!window.VideoEncoder||!window.Mp4Muxer)throw new Error('This browser can’t write MP4 – try Chrome, Edge or Safari');
  const [W,H,k]=outSize(XS),fps=+XS.fps||30,P=xPlan(),loops=xLoopsOf(XS),n=Math.max(1,Math.round(P.T*loops*fps)),bitrate=mp4Bitrate(XS);
  toast('Finding the encoder that keeps the quality…',true);
  const pick=await pickEncoder(W,H,fps,bitrate);if(!pick)throw new Error('This browser can’t encode video');
  const cfg=pick.cfg,codec=cfg.codec,kind=codec.startsWith('vp09')?'vp9':'avc';encUsed=pick;
  if(kind==='vp9')toast('This browser has no H.264, so the MP4 uses VP9 – it plays in browsers but not QuickTime. Chrome or Safari on a Mac makes H.264.');
  else if(pick.honours===false)toast(isSafari?'Safari’s encoder keeps its own quality, so Quality makes no difference here – Chrome makes crisper MP4s on this Mac.':'This browser’s encoder doesn’t follow the Quality setting – the file may come out softer than asked.');
  /* 1.6 – the track, if there is one and it's to go in: AAC at 48 kHz, written alongside the picture */
  let snd=null;try{snd=await soundPrep(P.T,loops);}catch(e){snd=null;lastSound='silent – '+(e.message||e);reportError(e,'export: sound');}
  const muxer=new Mp4Muxer.Muxer(Object.assign({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:kind,width:W,height:H,frameRate:fps},fastStart:'in-memory'},snd?{audio:{codec:snd.mux,numberOfChannels:2,sampleRate:snd.sr}}:{}));
  let err=null;const enc=new VideoEncoder({output:(chunk,meta)=>{try{
      if(meta&&meta.decoderConfig){meta.decoderConfig.colorSpace=Object.assign({},MP4_COLOUR);if(kind==='avc'&&meta.decoderConfig.description){const f=avcCVideoRange(meta.decoderConfig.description);if(f)meta.decoderConfig.description=f;}}
      if(kind==='avc'){const d=new Uint8Array(chunk.byteLength);chunk.copyTo(d);const f=chunkVideoRange(d);if(f){muxer.addVideoChunkRaw(f,chunk.type,chunk.timestamp,chunk.duration,meta);return;}}
      muxer.addVideoChunk(chunk,meta);}catch(e){err=e;}},error:e=>{err=e;}});
  enc.configure(Object.assign({contentHint:'detail'},cfg));let stall=0;
  const Y=new Uint8Array(W*H),U=new Uint8Array((W>>1)*(H>>1)),V=new Uint8Array((W>>1)*(H>>1)),buf=new Uint8Array(W*H*3/2);
  await eachFrame(W/k,H/k,fps,n,async(c,x,i)=>{if(err)throw err;const d=x.getImageData(0,0,W,H).data;toI420(d,W,H,Y,U,V);if(XS.xChroma!==false)sharpChroma(d,W,H,Y,U,V);buf.set(Y,0);buf.set(U,W*H);buf.set(V,W*H+U.length);
    const f=new VideoFrame(buf,{format:'I420',codedWidth:W,codedHeight:H,timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps),colorSpace:MP4_COLOUR});enc.encode(f,{keyFrame:i%fps===0});f.close();
    stall=0;while(enc.encodeQueueSize>4){await new Promise(r=>setTimeout(r,2));if((stall+=2)>15000)throw new Error('the video encoder stopped responding');}},progress,P.T*loops,k);
  await enc.flush();enc.close();if(err)throw err;
  if(snd){try{await soundEncode(snd,muxer);}catch(e){reportError(e,'export: sound');if(!/^silent/.test(lastSound))lastSound='silent – '+(e.message||e);throw new Error('the sound wouldn’t go in ('+(e.message||e)+') – try again with In the MP4 › Timing only, and Save the sound as a WAV');}}
  muxer.finalize();return new Blob([muxer.target.buffer],{type:'video/mp4'});}
/* 1.4.1 – the MP4's sound, made to hold up in every browser that can encode it. Steve's Safari export (1 Dec) came out
   silent with the track set to go in. Found in WebKit here: its encoder stamps every chunk with its input's time and length
   (all 0 µs, 85 ms each, for 21 ms of sound) – so the container's timing came out wrong. So:
   - an encoder is only used after a short trial – encode an impulse, decode it back – which also measures its delay (AAC
     encoders put ~1,000–2,100 samples of lead-in before the sound, and mp4-muxer writes no edit list: the sound came out
     33–45 ms late). The input skips that many samples, so the sound lands where it should;
   - each chunk is written with its time worked out here (an AAC frame is 1,024 samples), its description made up if the
     encoder didn't give one, and any ADTS header taken off;
   - several settings are tried (48 or 44.1 kHz, 192 or 128 kbps, the encoder's own bitrate);
   - and whatever happens is said – "with the track", or silent and why – and a failure goes to the tool's own report. */
let lastSound='';
const SOUND_TRY=[[48000,192000],[48000,128000],[44100,192000],[44100,128000],[48000,0],[44100,0]];
const SKIT=new Map();
function ascOf(sr){const idx=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000].indexOf(sr);return new Uint8Array([(2<<3)|(idx>>1),((idx&1)<<7)|(2<<3)]);}
const adts=d=>d.length>7&&d[0]===0xFF&&(d[1]&0xF0)===0xF0;
const unAdts=d=>adts(d)?d.subarray((d[1]&1)?7:9):d;
async function soundTrial(c){const sr=c.sampleRate,n=Math.round(sr*.6),k0=Math.round(sr*.25),L=new Float32Array(n);for(let i=0;i<96;i++)L[k0+i]=(i%2?-1:1)*.9*Math.exp(-i/30);
  const out=[];let meta=null,err=null;const enc=new AudioEncoder({output:(ch,m)=>{const d=new Uint8Array(ch.byteLength);ch.copyTo(d);out.push({d,type:ch.type});if(m&&m.decoderConfig)meta=m.decoderConfig;},error:e=>{err=e;}});
  enc.configure(c);for(let i=0;i<n;i+=1024){const m=Math.min(1024,n-i),data=new Float32Array(m*2);data.set(L.subarray(i,i+m),0);data.set(L.subarray(i,i+m),m);
    const ad=new AudioData({format:'f32-planar',sampleRate:sr,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(i*1e6/sr),data});enc.encode(ad);ad.close();}
  await Promise.race([enc.flush(),new Promise((_,no)=>setTimeout(()=>no(new Error('the encoder stalled')),6000))]);try{enc.close();}catch(e){}
  if(err)throw err;if(!out.length)throw new Error('the encoder gave nothing back');
  const aac=c.codec.startsWith('mp4a'),desc=meta&&meta.description?new Uint8Array(meta.description.buffer?meta.description.buffer.slice(meta.description.byteOffset||0,(meta.description.byteOffset||0)+meta.description.byteLength):meta.description):aac?ascOf(sr):null;
  let delay=aac?2112:0;
  /* the delay, measured: decode the trial and find the impulse */
  if(aac&&window.AudioDecoder){try{const got=[];let derr=null;const dec=new AudioDecoder({output:ad=>{const f=new Float32Array(ad.numberOfFrames);try{ad.copyTo(f,{planeIndex:0,format:'f32-planar'});}catch(e){ad.copyTo(f,{planeIndex:0});}got.push(f);ad.close();},error:e=>{derr=e;}});
      dec.configure({codec:c.codec,sampleRate:sr,numberOfChannels:2,description:desc});let t=0;for(const o of out){dec.decode(new EncodedAudioChunk({type:'key',timestamp:t,data:unAdts(o.d)}));t+=Math.round(1024*1e6/sr);}
      await Promise.race([dec.flush(),new Promise((_,no)=>setTimeout(()=>no(new Error('decoder stalled')),6000))]);try{dec.close();}catch(e){}
      if(!derr){let at=0,best=0,i=0;for(const f of got)for(const v of f){if(Math.abs(v)>best){best=Math.abs(v);at=i;}i++;}if(best>.2){const d=at-k0;if(d>=0&&d<=4096)delay=d;}}}catch(e){}}
  return{c,sr,mux:aac?'aac':'opus',desc,delay:aac?delay:0};}
async function soundKit(){const want=XS.xAudio==='opus'?'opus':'mp4a.40.2',key=want;if(SKIT.has(key))return SKIT.get(key);if(!window.AudioEncoder||!window.AudioData){SKIT.set(key,null);return null;}
  const tried=[];for(const [sr,br] of (want==='opus'?[[48000,128000]]:SOUND_TRY)){const c=Object.assign({codec:want,sampleRate:sr,numberOfChannels:2},br?{bitrate:br}:{});
    try{const r=await AudioEncoder.isConfigSupported(c);if(!r||!r.supported){tried.push(`${sr}/${br||'own'}: not supported`);continue;}const k=await soundTrial(c);k.tried=tried;SKIT.set(key,k);return k;}
    catch(e){tried.push(`${sr}/${br||'own'}: ${e.message||e}`);}}
  const k={none:true,tried};SKIT.set(key,k);return k;}
async function soundPrep(T,loops){lastSound='';const d=soundForExport(T,loops,XS);if(!d)return null;
  let kit=null;try{kit=await soundKit();}catch(e){kit={none:true,tried:[String(e&&e.message||e)]};}
  if(!kit||kit.none){lastSound='silent – this browser can’t write sound into an MP4';
    reportError(new Error('MP4 sound: no encoder that works – '+((kit&&kit.tried)||['no AudioEncoder']).join('; ')),'export: sound');return null;}
  let ch=d.ch;if(d.sampleRate!==kit.sr){const n=ch[0].length,m=Math.ceil(n*kit.sr/d.sampleRate),off=new OfflineAudioContext(2,m,kit.sr),b=off.createBuffer(2,n,d.sampleRate);
    b.getChannelData(0).set(ch[0]);b.getChannelData(1).set(ch[1]);const src=off.createBufferSource();src.buffer=b;src.connect(off.destination);src.start();const r=await off.startRendering();ch=[r.getChannelData(0).slice(),r.getChannelData(1).slice()];}
  /* the encoder's lead-in is taken off the front: the sound starts that many samples in, so it lands on the picture */
  if(kit.delay){const n=ch[0].length;ch=ch.map(x=>{const y=new Float32Array(n);y.set(x.subarray(kit.delay));return y;});}
  return{ch,sr:kit.sr,cfg:kit.c,mux:kit.mux,kit};}
async function soundEncode(snd,muxer){let aerr=null,k=0;const kit=snd.kit,frame=kit.mux==='aac'?1024:960,meta={decoderConfig:Object.assign({codec:snd.cfg.codec,sampleRate:snd.sr,numberOfChannels:2},kit.desc?{description:kit.desc}:{})};
  const enc=new AudioEncoder({output:(chunk,m)=>{try{const d=new Uint8Array(chunk.byteLength);chunk.copyTo(d);
      if(kit.mux==='aac'){const ts=Math.round(k*frame*1e6/snd.sr),du=Math.round(frame*1e6/snd.sr);muxer.addAudioChunkRaw(unAdts(d),'key',ts,du,k===0?meta:undefined);}
      else muxer.addAudioChunk(chunk,m);k++;}catch(e){aerr=e;}},error:e=>{aerr=e;}});
  enc.configure(snd.cfg);const n=snd.ch[0].length,F=4096;
  for(let i=0;i<n;i+=F){if(aerr)throw aerr;const m=Math.min(F,n-i),data=new Float32Array(m*2);data.set(snd.ch[0].subarray(i,i+m),0);data.set(snd.ch[1].subarray(i,i+m),m);
    const ad=new AudioData({format:'f32-planar',sampleRate:snd.sr,numberOfFrames:m,numberOfChannels:2,timestamp:Math.round(i*1e6/snd.sr),data});enc.encode(ad);ad.close();
    while(enc.encodeQueueSize>16)await new Promise(r=>setTimeout(r,2));}
  await enc.flush();enc.close();if(aerr)throw aerr;
  const want=n/frame;if(k<want*.9){lastSound='silent – the encoder only gave back part of the sound';throw new Error(`MP4 sound: ${k} frames for ${Math.round(want)}`);}
  lastSound='with the track';}
/* the reel's stretch of the track, as a WAV – for adding the same sound by hand, wherever the MP4 can't carry it */
function soundWav(){const d=soundForExport(planNow().T,1,Object.assign({},S,{trOut:'include'}));if(!d)return null;const n=d.ch[0].length,sr=d.sampleRate,buf=new ArrayBuffer(44+n*4),v=new DataView(buf);
  const w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
  for(let i=0,o=44;i<n;i++)for(let c=0;c<2;c++,o+=2)v.setInt16(o,Math.max(-32767,Math.min(32767,Math.round(d.ch[c][i]*32767))),true);return new Blob([buf],{type:'audio/wav'});}
/* ---------------- GIF ---------------- */
/* Made for showcase GIFs, which are usually Photoshop's job. A frame that doesn't change isn't
   written again – the one before it is simply held for longer, as Photoshop's frame delays do –
   so slides that sit still cost almost nothing. A frame that changes in part writes just the
   rectangle that changed, with the pixels inside it that haven't changed left see-through, so
   the frame before shows through exactly. Each frame (or part) gets its own colours, taken from
   the true colours of its pixels, so flat colours – a background, a brand colour – come out
   exact rather than rounded. Dither is there for photographs and gradients. */
const GQ=c=>((c[0]>>3)<<10)|((c[1]>>3)<<5)|(c[2]>>3);
function gifPalette(cnt,sr,sg,sb,max){
  const cols=[];for(let i=0;i<32768;i++)if(cnt[i])cols.push(i);
  const ch=(c,j)=>j===0?(c>>10)&31:j===1?(c>>5)&31:c&31;
  let boxes=[cols];
  const info=bx=>{let mn=[31,31,31],mx=[0,0,0],n=0;for(const c of bx){n+=cnt[c];for(let j=0;j<3;j++){const v=ch(c,j);if(v<mn[j])mn[j]=v;if(v>mx[j])mx[j]=v;}}const r=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]];const j=r[0]>=r[1]&&r[0]>=r[2]?0:r[1]>=r[2]?1:2;return{n,range:r[j],j};};
  if(cols.length>max){
    while(boxes.length<max){let best=-1,bs=-1,bi=null;
      boxes.forEach((bx,i)=>{if(bx.length<2)return;const f=info(bx),sc=f.range*Math.sqrt(f.n);if(sc>bs){bs=sc;best=i;bi=f;}});
      if(best<0||bs<=0)break;
      const bx=boxes[best].slice().sort((a,b)=>ch(a,bi.j)-ch(b,bi.j));
      let acc=0,cut=1;for(let i=0;i<bx.length;i++){acc+=cnt[bx[i]];if(acc>=bi.n/2){cut=Math.min(Math.max(i+1,1),bx.length-1);break;}}
      boxes.splice(best,1,bx.slice(0,cut),bx.slice(cut));}}
  else boxes=cols.map(c=>[c]);
  const pal=new Uint8Array(768);
  /* each colour is the true average of the pixels it stands for */
  boxes.forEach((bx,i)=>{let n=0,r=0,g=0,b=0;for(const c of bx){n+=cnt[c];r+=sr[c];g+=sg[c];b+=sb[c];}if(n){pal[i*3]=Math.round(r/n);pal[i*3+1]=Math.round(g/n);pal[i*3+2]=Math.round(b/n);}});
  const count=Math.max(1,boxes.length),lut=new Int16Array(32768).fill(-1);
  const near=(r,g,b)=>{let v=0,bd=1e12;for(let i=0;i<count;i++){const dr=pal[i*3]-r,dg=pal[i*3+1]-g,db=pal[i*3+2]-b,d=dr*dr*2+dg*dg*3+db*db;if(d<bd){bd=d;v=i;}}return v;};
  /* a colour in the picture: its bin's own entry (exact for flat colour); anything else, the nearest */
  const index=q=>{let v=lut[q];if(v!==-1)return v;v=cnt[q]?near(sr[q]/cnt[q],sg[q]/cnt[q],sb[q]/cnt[q]):near(((q>>10)&31)<<3|4,((q>>5)&31)<<3|4,(q&31)<<3|4);lut[q]=v;return v;};
  return{pal,count,index,near};}
const GIF_TOL=2;   /* a pixel within this of what's showing is left as it is (video noise) */
async function makeGIF(progress){
  const [W0,H0]=E.canvasSize(XS),k=+XS.xGifScale||.5,W=Math.max(2,Math.round(W0*k)),H=Math.max(2,Math.round(H0*k)),fps=+XS.xGifFps||20,P=xPlan();
  const len=P.T,n=Math.max(1,Math.round(len*fps)),dither=!!XS.xDither;   /* a GIF loops for ever: one loop is enough */
  const out=document.createElement('canvas');out.width=W;out.height=H;const ox=out.getContext('2d',{willReadFrequently:true});ox.imageSmoothingQuality='high';
  const buf=new ByteBuf();buf.s('GIF89a');buf.w(W);buf.w(H);buf.b(0x70);buf.b(0);buf.b(0);
  buf.b(0x21);buf.b(0xFF);buf.b(11);buf.s('NETSCAPE2.0');buf.b(3);buf.b(1);buf.w(0);buf.b(0);
  const shown=new Uint8ClampedArray(W*H*3),cnt=new Uint32Array(32768),sr=new Float64Array(32768),sg=new Float64Array(32768),sb=new Float64Array(32768);
  let pend=null,frames=0;
  const cs=i=>Math.round(i*len/n*100);
  const flush=end=>{if(!pend)return;buf.b(0x21);buf.b(0xF9);buf.b(4);buf.b(pend.see?0x05:0x04);buf.w(Math.max(2,end-pend.cs));buf.b(pend.see?255:0);buf.b(0);buf.arr(pend.bytes);frames++;pend=null;};
  await eachFrame(W0,H0,fps,n,async(c,x,i)=>{ox.drawImage(c,0,0,W,H);const d=ox.getImageData(0,0,W,H).data;
    /* what changed since what's showing */
    let x0=W,y0=H,x1=-1,y1=-1;const first=i===0,chg=new Uint8Array(W*H);
    for(let y=0,p=0;y<H;y++)for(let xx=0;xx<W;xx++,p++){const j=p*4,q=p*3;
      if(first||Math.abs(d[j]-shown[q])>GIF_TOL||Math.abs(d[j+1]-shown[q+1])>GIF_TOL||Math.abs(d[j+2]-shown[q+2])>GIF_TOL){chg[p]=1;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y;}}
    if(x1<0)return;   /* nothing changed: the frame before is held a little longer */
    const rw=x1-x0+1,rh=y1-y0+1,see=!first;
    cnt.fill(0);sr.fill(0);sg.fill(0);sb.fill(0);
    for(let y=y0;y<=y1;y++)for(let xx=x0;xx<=x1;xx++){const p=y*W+xx;if(!chg[p])continue;const j=p*4,q=((d[j]>>3)<<10)|((d[j+1]>>3)<<5)|(d[j+2]>>3);cnt[q]++;sr[q]+=d[j];sg[q]+=d[j+1];sb[q]+=d[j+2];}
    const Q=gifPalette(cnt,sr,sg,sb,see?255:256),idx=new Uint8Array(rw*rh);
    if(dither){const er=new Float32Array((rw+2)*2*3);   /* Floyd–Steinberg, two rows of error */
      for(let y=0;y<rh;y++){const cur=(y%2)*(rw+2)*3,nxt=((y+1)%2)*(rw+2)*3;er.fill(0,nxt,nxt+(rw+2)*3);
        for(let xx=0;xx<rw;xx++){const p=(y0+y)*W+x0+xx,o=y*rw+xx;if(!chg[p]){idx[o]=255;continue;}const j=p*4,e=cur+(xx+1)*3;
          const r=clamp(d[j]+er[e],0,255),g=clamp(d[j+1]+er[e+1],0,255),b=clamp(d[j+2]+er[e+2],0,255),v=Q.index(((r>>3)<<10)|((g>>3)<<5)|(b>>3));idx[o]=v;
          const dr=r-Q.pal[v*3],dg=g-Q.pal[v*3+1],db=b-Q.pal[v*3+2],sp=(k,w)=>{er[k]+=dr*w;er[k+1]+=dg*w;er[k+2]+=db*w;};
          sp(e+3,7/16);sp(nxt+xx*3,3/16);sp(nxt+(xx+1)*3,5/16);sp(nxt+(xx+2)*3,1/16);}}}
    else for(let y=0;y<rh;y++)for(let xx=0;xx<rw;xx++){const p=(y0+y)*W+x0+xx,o=y*rw+xx;if(!chg[p]){idx[o]=255;continue;}const j=p*4;idx[o]=Q.index(((d[j]>>3)<<10)|((d[j+1]>>3)<<5)|(d[j+2]>>3));}
    for(let p=0;p<W*H;p++)if(chg[p]){shown[p*3]=d[p*4];shown[p*3+1]=d[p*4+1];shown[p*3+2]=d[p*4+2];}
    const fb=new ByteBuf();fb.b(0x2C);fb.w(x0);fb.w(y0);fb.w(rw);fb.w(rh);fb.b(0x87);fb.arr(Q.pal);lzwEncode(fb,idx,8);
    flush(cs(i));pend={cs:cs(i),bytes:fb.out(),see};},progress,len);
  flush(Math.round(len*100));
  buf.b(0x3B);const blob=new Blob([buf.out()],{type:'image/gif'});blob.gifFrames=frames;return blob;}
async function makePNG(){const [W,H,k]=outSize(XS),P=xPlan(),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  await frameAt(c,x,W/k,H/k,((clock%P.T)+P.T)%P.T,k);return await new Promise(r=>c.toBlob(r,'image/png'));}
/* ---------------- the Export sheet ---------------- */
const fileName=ext=>{const [W,H]=ext==='gif'?size():outSize();const base=(S.name||'Segue').trim().replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,'_')||'Segue';return `${base}_${W}x${H}.${ext}`;};
let xInfo,xGo,xStop;
{const b=card('export','Export');
  build(b,[{t:'seg',k:'xFormat',label:'Format',opts:[['mp4','MP4'],['gif','GIF'],['png','PNG','The frame on the stage now, at full size']]},
    {t:'seg',k:'xQ',label:'Quality',opts:[['std','Standard'],['high','High'],['best','Best']],show:s=>s.xFormat==='mp4',tip:'How much detail the video keeps: Standard 16, High 32, Best 50 Mbps at 1080 × 1350 – more is crisper and a bigger file'},
    {t:'seg',k:'xScale',label:'Scale',opts:[[1,'1×'],[2,'2×']],show:s=>s.xFormat!=='gif',tip:'2× draws every frame at twice the pixels each way – same layout, sharper type and media, and coloured type stays crisp (MP4 keeps colour at half size, so at 2× it’s as fine as a 1× file’s pixels). Crisp on Retina screens and when cropped in; about four times the time, and a bigger file. Instagram shrinks it to 1080 wide.'},
    {t:'seg',k:'fps',label:'Frame rate',opts:[[24,'24'],[25,'25'],[30,'30'],[60,'60']],show:s=>s.xFormat==='mp4'},
    {t:'seg',k:'xLoops',label:'Loops in the file',opts:[[1,'1'],[2,'2'],[3,'3']],show:s=>s.xFormat==='mp4'&&(s.endAs||'loop')==='loop'},
    {t:'seg',k:'xGifScale',label:'GIF size',opts:[[1,'Full'],[.5,'Half'],[.25,'Quarter']],show:s=>s.xFormat==='gif'},
    {t:'seg',k:'xGifFps',label:'GIF frame rate',opts:[[12,'12'],[15,'15'],[20,'20'],[25,'25']],show:s=>s.xFormat==='gif'},
    {t:'toggle',k:'xDither',label:'Dither',show:s=>s.xFormat==='gif',tip:'Smooths gradients and photographs with a fine grain of dots. The file comes out bigger.'},
    {t:'toggle',k:'xCrisp',label:'Crisp scaling',tip:'Media scaled down is resampled in steps and sharpened a touch – as Photoshop’s Bicubic Sharper does – so type and fine lines stay crisp. The paused preview shows it too. Exports take a little longer.'},
    {t:'text',k:'name',label:'File name'}]);
  addHint(b,'Still slides cost almost nothing in a GIF – each is written once and held. Anything that moves is written frame by frame, so the file grows with every second of it: half size at 15 fps keeps it manageable.',s=>s.xFormat==='gif'&&gifMoves(s));
  addHint(b,'Safari makes MP4s with its video-call encoder, which keeps its own quality – for the crispest MP4, export in Chrome.',s=>s.xFormat==='mp4'&&isSafari);
  xInfo=el('div','xinfo');xInfo.setAttribute('aria-live','polite');addCustom(b,null,xInfo);
  /* 0.17: one button that is the progress while it works – its fill, the % and the time left in it – with Stop beside it at
     the same height. The island's Export shows the same, so the sheet can be shut and work carried on. */
  const r=el('div','ctl btn-row xrun');xGo=el('button','pill primary xgo','Download');xGo.type='button';xStop=el('button','pill xstop','Stop');xStop.type='button';xStop.hidden=true;r.append(xGo,xStop);addCustom(b,null,r);
  const eo=$('#exportOpen'),eoT=eo.querySelector('.t'),es=$('#exportStop');
  const left=(p,t0)=>{const el_=(performance.now()-t0)/1000;if(p<.04||el_<1.5)return '';const s=el_*(1-p)/p;return s<8?'a few seconds left':s<55?`about ${Math.max(10,Math.round(s/5)*5)} s left`:`about ${Math.max(1,Math.round(s/60))} min left`;};
  const show=(on,p,t0,f)=>{for(const e of [xGo,eo]){e.classList.toggle('run',on);e.style.setProperty('--p',on?(p*100).toFixed(1)+'%':'0%');if(on)e.setAttribute('aria-busy','true');else e.removeAttribute('aria-busy');}
    xStop.hidden=es.hidden=!on||f==='png';
    if(on){const pc=Math.round(p*100)+'%',l=left(p,t0);xGo.textContent=`Making the ${f.toUpperCase()} · ${pc}${l?' · '+l:''}`;eoT.textContent=pc;eo.dataset.tip=l?`Making the ${f.toUpperCase()} – ${l}. You can carry on working.`:`Making the ${f.toUpperCase()}. You can carry on working.`;}
    else{eoT.textContent='Export';eo.dataset.tip='Choose a format and download what’s on the stage';exportInfo();}};
  xStop.onclick=es.onclick=e=>{e.stopPropagation();stopFlag=true;};
  xGo.onclick=async()=>{if(busy)return;const f=S.xFormat;busy=true;stopFlag=false;const t0=performance.now(),name=fileName(f);show(true,0,t0,f);
    try{if(f!=='png')await xBegin();await fontsReady();const prog=p=>show(true,p,t0,f);
      const blob=f==='gif'?await makeGIF(prog):f==='png'?await makePNG():await makeMP4(prog);const L=xPlan().T*(f==='mp4'?xLoopsOf(XS):1);
      await saveFile(name,blob);lastSize[f]=blob.size;const rate=f==='mp4'?` at ${(blob.size*8/L/1e6).toFixed(1)} Mbps`:'';
      /* done: said in the island if the sheet's open; if you'd shut it and carried on, a note top right */
      const snd=f==='mp4'&&lastSound?` · ${lastSound}`:'';
      if(SHEETS.export&&!SHEETS.export.el.hidden)toast(`Saved ${name} – ${mb(blob.size)}${rate}${snd}`);else notice('Saved',`${name} · ${mb(blob.size)}${snd}`);
      if(f==='mp4'&&encUsed)console.log('segue: encoder',encUsed.cfg.hardwareAcceleration,encUsed.cfg.bitrateMode,'honours bitrate:',encUsed.honours,encUsed.full,encUsed.third);console.log(`segue: ${f} in ${((performance.now()-t0)/1000).toFixed(1)} s, ${(blob.size/1e6).toFixed(2)} MB`);}
    catch(e){const m=e.message==='stopped'?'Stopped':`Couldn’t make it – ${e.message||e}`;if(SHEETS.export&&!SHEETS.export.el.hidden)toast(m);else notice(m==='Stopped'?'Export stopped':'Export failed',m==='Stopped'?name:String(e.message||e),true);if(e.message!=='stopped')console.error(e);}
    finally{xEnd();busy=false;stopFlag=false;show(false);dirty=true;}};
  cardToSheet(b,'export');
  /* the sheet keeps one height whatever the format, so the choice you've just pressed stays under the pointer
     and Download stays put: on opening it's measured at its tallest and held there */
  const sh=b.closest('.sheet')||(SHEETS.export&&SHEETS.export.el),steady=()=>{if(!sh||sh.hidden)return;const keep=S.xFormat;let h=0;b.style.minHeight='';
    for(const f of ['mp4','gif','png']){S.xFormat=f;refreshAll();h=Math.max(h,b.offsetHeight);}S.xFormat=keep;refreshAll();b.style.minHeight=h+'px';};
  if(sh)new MutationObserver(()=>{if(!sh.hidden)steady();}).observe(sh,{attributes:true,attributeFilter:['hidden']});}
const lastSize={},mb=b=>b>=1e6?`${(b/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(b/1e3))} KB`;
/* does anything move? (Slides with no movement and a cut, fade, dip or wipe only change at the transitions) */
function gifMoves(s){return s.layout!=='one'||kbOn(s)||!['cut','fade','focus','dip','wipe','open'].includes(s.oneMove);}
function exportInfo(){if(!xInfo||busy)return;const [W,H]=S.xFormat==='gif'?size():outSize(),P=planNow(),f=S.xFormat,l=f==='mp4'?xLoopsOf(S):1,once=(S.endAs||'loop')!=='loop';
  xGo.textContent=f==='png'?'Download PNG':f==='gif'?'Download GIF':'Download MP4';
  /* what you'll get, as a row of chips – a detail, not a sentence */
  const chips=f==='png'?[[`${W} × ${H}`],['This frame','The frame on the stage now']]
    :f==='gif'?[[`${Math.round(W*S.xGifScale)} × ${Math.round(H*S.xGifScale)}`],[`${P.T.toFixed(1)} s`],[`${S.xGifFps} fps`],once?['Repeats','A GIF starts again when it ends']:['Loops','Plays round for ever']]
    :[[`${W} × ${H}`],[`${(P.T*l).toFixed(1)} s`],[`${S.fps} fps`],['H.264'],[`≤ ${mb(mp4Bitrate()*P.T*l/8)}`,'The most it can be – flat colour and type come out far smaller']];
  if(lastSize[f])chips.push([`Last ${mb(lastSize[f])}`,'The size of the last one you made']);
  xInfo.textContent='';for(const [t,tip] of chips){const c=el('span','chip',t);if(tip)c.dataset.tip=tip;xInfo.append(c);}}
/* ---------------- start ---------------- */
{const _r=appRefresh;appRefresh=function(){_r();exportInfo();topFit();};}
$('#mediafile').onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)addFiles(fs);};
$('#bgfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)setPic('bg',f);};
$('#ovfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)setPic('ov',f);};
$('#fontfile').onchange=e=>{const fs=[...e.target.files],k=fontFor,had=new Set(ownFontIds());fontFor=null;e.target.value='';if(fs.length)addFiles(fs).then(()=>{paintFonts();const n=ownFontIds().find(id=>!had.has(id));if(k&&n)set(k,n);else refreshAll();});};
{let depth=0;const drop=$('#drop');
  window.addEventListener('dragenter',e=>{if(!dragId&&e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){depth++;drop.classList.add('on');}});
  window.addEventListener('dragleave',()=>{depth=Math.max(0,depth-1);if(!depth)drop.classList.remove('on');});
  window.addEventListener('dragover',e=>e.preventDefault());
  window.addEventListener('drop',e=>{e.preventDefault();depth=0;drop.classList.remove('on');let fs=[...(e.dataTransfer?e.dataTransfer.files:[])];const pj=fs.find(f=>/\.segue$/i.test(f.name));if(pj){openProjectFile(pj);fs=fs.filter(f=>f!==pj);}if(fs.length)addFiles(fs).then(paintFonts);});}
window.segue={E,S,outSize,sharpChroma,spsExport,get items(){return items;},fonts:FONTS,pics:PICS,setPic,clearPic,mp4Bitrate,pickEncoder,get encUsed(){return encUsed;},refresh(){saveItems();E.resetMeasure();paintMedia();refreshAll();dirty=true;},addFiles,set,plan:planNow,render,frameAt,makeMP4,makeGIF,makePNG,spsVideoRange,avcCVideoRange,fixSourceRange,applyPreset:n=>{const p=BUILTIN.concat(RETIRED,mine).find(x=>x.name===n);if(p)applyPreset(p);},
  projects:{list:allProjects,get current(){return PROJ;},open:openProject,make:newProject,duplicate:duplicateProject,remove:removeProject,rename:renameProject,save:saveProject,file:projectFile,openFile:openProjectFile,readZip,gc:gcFiles},duplicate:duplicateItem,setZoom,get zoom(){return viewZoom;},
  setClock(t){clock=t;dirty=true;},setPlaying,
  /* 1.5–1.7 */beat:{info:beatListInfo,runSize:setRunSize,ticks:beatTicks,framesFit},track:{add:addTrack,remove:removeTrack,get now(){return TRK;},grid:trackGrid,start:trackStart,forExport:soundForExport,highs:highsAuto,marks:highMarks,holds:highsNow,mark:toggleMark,get playingSound(){return !!SRC;}},
  colour:{sort:sortByColour,now:toneNow,get waiting(){return toneWaiting();}},reorder,order:orderOf,crisp:{get want(){return crispWant;}},get cur(){return cur;},get busy(){return busy;},get sel(){return selId;},momentOf,seekTo,guideLines,get clock(){return clock;},get playing(){return playing;},
  /* the interface, for the checks: every control, the undo history, where each setting started */
  ui:{controls,undo,redo,get undoSteps(){return UNDO.length;},get redoSteps(){return REDO.length;},base,moved,get preset(){return current;},get edited(){return edited;}}};
/* start-up: each step on its own, so one that fails (an odd saved setting, an older browser) can't stop the rest –
   Presets and Export above all – and says what went wrong where it can be seen */
for(const [n,f] of [['frame',frameStart],['media',paintMedia],['fonts',paintFonts],['presets',paintPresets],['refresh',refreshAll],['canvas',fitCanvas],['layout',layoutUI]]){try{f();}catch(e){reportError(e,'start-up: '+n);}}
requestAnimationFrame(()=>{layoutUI();syncRanges(document);fitCanvas();});
loadBuiltinFonts();restoreFonts().then(paintFonts);
/* 0.17.1 – the projects start even if restoring the media or the pictures went wrong, so the tool is never left without one */
Promise.all([restoreMedia().catch(e=>reportError(e,'start-up: media')),restorePics().catch(e=>reportError(e,'start-up: pictures')),restoreTrack().catch(e=>reportError(e,'start-up: track'))])
  .then(projectsStart).catch(e=>reportError(e,'start-up: projects'));
requestAnimationFrame(tick);
