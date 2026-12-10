/* ---- the haze: its section in the panel, its handles on the canvas, the mask they make,
   and putting it over the words (haze.js does the drawing) ----
   Where the haze goes is a mask: the sweep (a ramp from its open dot, sharp, to its solid
   dot, full haze), the spots (pools, each a centre and a ring) and the brush (painted, built
   up stroke by stroke), added together. Positions are shares of the canvas, so they hold
   when the format or resolution changes; a spot's size is a share of the shorter side, so
   it stays round. Drift moves the spots and the sweep's solid end around where they were
   put, and turns the Flow noise over – the handles stay where you left them. */
const HZP={Heat:['#2a2fd4','#d91f5e','#ff7ab8','#fff04a'],Flare:['#ff2a2a','#ffc4ec','#ffffff'],
  Dusk:['#1b1464','#7b2ff7','#f107a3','#ffd6e8'],Ice:['#0b1e3f','#2f6fd8','#9fe3ff','#ffffff'],Mono:['#111111','#8a8a8a','#ffffff']};
let HZ=null, hzTried=false, hzInk=-1, hzSel=-1, hzLast='', hzMaskKey='', hzGradKey='', hzPaintVer=0, painted=false;
const MASK=document.createElement('canvas'), mctx=MASK.getContext('2d');
const PAINT=document.createElement('canvas'), pnctx=PAINT.getContext('2d');
const GRAD=document.createElement('canvas'); GRAD.width=256; GRAD.height=1;
const hzT0=performance.now();
function hazeOn(){ const h=S.hz; return (h.blur>0&&(h.all||h.sweep||h.spots.length>0||painted||(h.shape&&!!h.svg)))||(h.grad&&h.over)||h.refract; }
function hzMoving(){ return !!(S.hz.drift&&hazeOn()); }
function hzTime(){ return (performance.now()-hzT0)/1000; }

/* the mask: 512 on its long side – the haze is soft, so it needs no more */
function sizeMask(){
  const L=512, ar=out.width/out.height, w=ar>=1?L:Math.max(1,Math.round(L*ar)), h=ar>=1?Math.max(1,Math.round(L/ar)):L;
  if(MASK.width!==w||MASK.height!==h){ MASK.width=w; MASK.height=h; }
  if(PAINT.width!==w||PAINT.height!==h){   /* what's painted is kept, stretched to the new shape */
    let old=null; if(painted){ old=document.createElement('canvas'); old.width=PAINT.width; old.height=PAINT.height; old.getContext('2d').drawImage(PAINT,0,0); }
    PAINT.width=w; PAINT.height=h; if(old) pnctx.drawImage(old,0,0,w,h); }
}
const SMOOTH=[...Array(17)].map((_,i)=>{ const t=i/16; return [t,t*t*(3-2*t)]; });
const grey=v=>{ const c=Math.round(Math.max(0,Math.min(1,v))*255); return 'rgb('+c+','+c+','+c+')'; };
/* each thing drifts on its own slow, never-quite-repeating path */
function driftOf(i,t){ const a=S.hz.amount/100, w=t*S.hz.speed/30;
  return [a*.12*Math.sin(w*.71+i*2.1)+a*.05*Math.sin(w*1.37+i*.7), a*.12*Math.cos(w*.53+i*1.3)+a*.05*Math.cos(w*1.11+i*2.9), 1+a*.22*Math.sin(w*.9+i*1.7)]; }
function placeNow(t){
  const h=S.hz, mv=hzMoving(), md=Math.min(out.width,out.height), kx=md/out.width, ky=md/out.height;
  const sp=h.spots.map((p,i)=>{ if(!mv) return p.slice(); const d=driftOf(i,t); return [p[0]+d[0]*kx,p[1]+d[1]*ky,p[2]*d[2]]; });
  const sa=h.sa.slice(); let sb=h.sb.slice();
  if(mv){ const d=driftOf(7,t), k=(d[2]-1)*1.1; sb=[sb[0]+(sb[0]-sa[0])*k+d[0]*.4*kx, sb[1]+(sb[1]-sa[1])*k+d[1]*.4*ky]; }
  return {sp,sa,sb};
}
function drawMask(t){
  sizeMask(); const w=MASK.width, h=MASK.height, x=mctx, P=placeNow(t), md=Math.min(w,h);
  x.globalCompositeOperation='source-over'; x.fillStyle=S.hz.all?'#fff':'#000'; x.fillRect(0,0,w,h);
  x.globalCompositeOperation='lighten';
  if(S.hz.sweep&&(P.sa[0]!==P.sb[0]||P.sa[1]!==P.sb[1])){ const g=x.createLinearGradient(P.sa[0]*w,P.sa[1]*h,P.sb[0]*w,P.sb[1]*h);
    SMOOTH.forEach(([s,v])=>g.addColorStop(s,grey(v))); x.fillStyle=g; x.fillRect(0,0,w,h); }
  for(const p of P.sp){ const r=Math.max(1,p[2]*md), g=x.createRadialGradient(p[0]*w,p[1]*h,0,p[0]*w,p[1]*h,r);
    SMOOTH.forEach(([s,v])=>g.addColorStop(s,grey(1-v))); x.fillStyle=g; x.fillRect(0,0,w,h); }
  if(painted){ x.globalCompositeOperation='lighter'; x.drawImage(PAINT,0,0); }
  if(S.hz.shape&&shapeImg.ok){ x.globalCompositeOperation='lighten'; x.drawImage(shapeMask(w,h),0,0); }
  x.globalCompositeOperation='source-over';
}
/* ---- Where › Shape: a logo or shape of your own steers the haze ----
   Its silhouette (any colour it's drawn in becomes white) is placed by its middle (sx, sy, shares of the canvas)
   and its width (sw, a share of the canvas's width), softened by shrinking and growing it back (works in every
   browser, unlike a canvas blur filter), and laid into the mask – or, Outside, everything but it. */
const shapeImg={img:null,ok:false,ar:1,ver:0}, SHC=document.createElement('canvas'), SHS=document.createElement('canvas');
function loadShape(src){
  shapeImg.src=src||''; shapeImg.ok=false; if(!src){ shapeImg.img=null; shapeImg.ver++; return; }
  const im=new Image(); im.onload=()=>{ shapeImg.img=im; shapeImg.ar=(im.naturalWidth||im.width||1)/(im.naturalHeight||im.height||1); shapeImg.ok=true; shapeImg.ver++; ovKey=''; hzSync(); };
  im.onerror=()=>{ status('That shape couldn’t be read – try an SVG or a PNG'); };
  im.src=src.startsWith('data:')?src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
}
function shapeBox(W,H){ const h=S.hz, w=h.sw*W, ht=w/shapeImg.ar; return [h.sx*W-w/2,h.sy*H-ht/2,w,ht]; }
function shapeMask(w,h){
  if(SHC.width!==w||SHC.height!==h){ SHC.width=w; SHC.height=h; }
  const x=SHC.getContext('2d'), [bx,by,bw,bh]=shapeBox(w,h);
  x.globalCompositeOperation='source-over'; x.clearRect(0,0,w,h); x.drawImage(shapeImg.img,bx,by,bw,bh);
  x.globalCompositeOperation='source-in'; x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.globalCompositeOperation='source-over';
  const soft=S.hz.soft/100*.12*Math.min(w,h);
  if(soft>.5){ for(let k=0;k<2;k++){ const f=Math.max(1,soft/2.2), sw=Math.max(2,Math.round(w/f)), sh=Math.max(2,Math.round(h/f));
      SHS.width=sw; SHS.height=sh; const y=SHS.getContext('2d'); y.imageSmoothingEnabled=true; y.imageSmoothingQuality='high'; y.drawImage(SHC,0,0,sw,sh);
      x.clearRect(0,0,w,h); x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high'; x.drawImage(SHS,0,0,w,h); } }
  if(S.hz.sin==='out'){ x.globalCompositeOperation='xor'; x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.globalCompositeOperation='source-over';
    /* xor leaves the outside opaque white and the inside clear; lay it on black so it reads as grey */
    SHS.width=w; SHS.height=h; const y=SHS.getContext('2d'); y.fillStyle='#000'; y.fillRect(0,0,w,h); y.drawImage(SHC,0,0); return SHS; }
  SHS.width=w; SHS.height=h; const y=SHS.getContext('2d'); y.fillStyle='#000'; y.fillRect(0,0,w,h); y.drawImage(SHC,0,0); return SHS;
}
/* the gradient, built in OKLCH (OKLab's lightness, strength and hue) with smooth steps (Catmull-Rom), so its
   colours meet through the hues between them – blue to orange by way of violet and pink – never through grey,
   and with no visible joins at the stops */
const s2l=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4), l2s=c=>{c=Math.max(0,c);return c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055;};
function okOf(hex){ const [r,g,b]=rgb01(hex).map(s2l); let l=.4122214708*r+.5363325363*g+.0514459929*b,m=.2119034982*r+.6806995451*g+.1073969566*b,s=.0883024619*r+.2817188376*g+.6299787005*b;
  l=Math.cbrt(l);m=Math.cbrt(m);s=Math.cbrt(s); return [.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s]; }
function rgbOfOk([L,a,b]){ let l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.2914855480*b; l=l*l*l;m=m*m*m;s=s*s*s;
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s].map(v=>Math.round(Math.max(0,Math.min(1,l2s(v)))*255)); }
const cr=(p0,p1,p2,p3,t)=>.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
function drawGrad(){
  if(GRAD.width!==1024){ GRAD.width=1024; GRAD.height=1; }
  const x=GRAD.getContext('2d'), P=S.hz.stops.map(okOf).map(([L,a,b])=>[L,Math.hypot(a,b),Math.atan2(b,a)]), n=P.length-1, d=x.createImageData(1024,1);
  for(let i=1;i<P.length;i++){ while(P[i][2]-P[i-1][2]>Math.PI)P[i][2]-=2*Math.PI; while(P[i][2]-P[i-1][2]<-Math.PI)P[i][2]+=2*Math.PI; }
  for(let i=0;i<1024;i++){ let v;
    if(n<1) v=P[0]; else { const t=i/1023*n,k=Math.min(n-1,Math.floor(t)),f=t-k,q=[P[Math.max(0,k-1)],P[k],P[k+1],P[Math.min(n,k+2)]]; v=[0,1,2].map(j=>cr(q[0][j],q[1][j],q[2][j],q[3][j],f)); }
    const C=Math.max(0,v[1]); d.data.set(rgbOfOk([v[0],C*Math.cos(v[2]),C*Math.sin(v[2])]).concat(255),i*4); }
  x.putImageData(d,0,0); }
const rgb01=c=>{ const n=parseInt(String(c).replace('#','').padEnd(6,'0').slice(0,6),16); return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]; };
function plain(){ octx.setTransform(1,0,0,1,0,0); octx.globalAlpha=1; octx.fillStyle=S.bg; octx.fillRect(0,0,out.width,out.height); octx.drawImage(INK,0,0); }
/* the canvas, from the words' layer: the haze over them, or the words straight onto the canvas colour */
function hzCompose(force){
  if(hazeOn()&&!HZ&&!hzTried){ hzTried=true; try{ HZ=makeHaze(); }catch(e){ HZ=null; }
    if(!HZ) status('This browser can’t draw the haze (it needs WebGL) – the words show without it',true); }
  if(!hazeOn()||!HZ){ const k='plain|'+inkVer+'|'+S.bg; if(force||k!==hzLast){ plain(); hzLast=k; } return; }
  const h=S.hz, t=hzMoving()?hzTime():0;
  if(hzInk!==inkVer){ HZ.setInk(INK); hzInk=inkVer; }
  const mk=JSON.stringify([h.all,h.sweep,h.sa,h.sb,h.spots,h.shape&&[shapeImg.ver,shapeImg.ok,h.sx,h.sy,h.sw,h.sin,h.soft],hzPaintVer,out.width,out.height,t,hzMoving()&&[h.speed,h.amount]]);
  if(mk!==hzMaskKey){ drawMask(t); HZ.setMask(MASK); hzMaskKey=mk; }
  const gk=h.stops.join(); if(gk!==hzGradKey){ drawGrad(); HZ.setGradient(GRAD); hzGradKey=gk; }
  const o=hzParams(t), ck=JSON.stringify([inkVer,mk,gk,o]);
  if(!force&&ck===hzLast) return;
  const c=HZ.draw(o);
  octx.setTransform(1,0,0,1,0,0); octx.globalAlpha=1; octx.drawImage(c,0,0); hzLast=ck;
}

const ENERGY={cloud:0,liquid:1,contour:2,bands:3,dots:4,particles:5,volume:6};
/* everything the haze draws with, this moment */
function hzParams(t){
  const h=S.hz, mv=hzMoving(), md=Math.min(out.width,out.height), w=t*h.speed/30;
  syncPts();
  const points=h.grad&&h.by==='place'?h.stops.map((c,i)=>{ const p=h.pts[i]; let x=p[0],y=p[1],r=p[2];
    if(mv){ const d=driftOf(i+11,t); x+=d[0]*md/out.width; y+=d[1]*md/out.height; r*=d[2]; }
    return {x,y:1-y,r:r*md/out.height,ok:okOf(c)}; }).slice(0,8):[];   /* the shader measures in canvas heights */
  return {tone:isPhoto()?1:0,blur:h.blur/100,melt:h.melt/100,glow:h.glow/100,grain:h.grain/100,bg:rgb01(S.bg),flow:h.flow/100,time:w,seed:mv?Math.floor(t*30)%251:0,
    energy:ENERGY[h.en]||0,n:h.en==='contour'?h.n:h.steps,w:h.w/100,cell:Math.max(2,h.cell*md/1000),
    mode:h.grad?(h.by==='place'?2:1):0,points,rep:h.by==='place'?1:h.rep,snap:h.snap?1:0,shift:h.shift/100+(mv&&h.rep>1?w*.08:0),over:h.grad&&h.over?1:0,
    rim:h.depth?h.rim/100:0,rimW:.05+h.rimw/100*.4,relief:h.depth?h.relief/100:0,
    refract:h.refract?(h.rkind==='flutes'?2:1):0,rn:h.rn,rstr:h.rstr/50,disp:h.fringe/100*.6,bevel:h.bevel/100,angle:h.rangle*Math.PI/180,rshift:mv?w*.05:0};
}
/* each colour has a place on the canvas, for Colours by Place – a share across, a share down, and a spread */
function syncPts(){ const h=S.hz; while(h.pts.length<h.stops.length){ const i=h.pts.length; h.pts.push([+(0.15+((i*0.37)%0.7)).toFixed(3),+(0.2+((i*0.53)%0.6)).toFixed(3),0.3]); } if(h.pts.length>h.stops.length) h.pts.length=h.stops.length; }

/* ---- the panel ---- */
function hzRange(id,key,fmt){ const el=$(id); if(!el) return; el.oninput=e=>{ S.hz[key]=+e.target.value; $(id+'V').textContent=fmt?fmt(S.hz[key]):S.hz[key]; hzSummary(); }; }
hzRange('hzBlur','blur'); hzRange('hzMelt','melt'); hzRange('hzGlow','glow'); hzRange('hzFlow','flow'); hzRange('hzGrain','grain');
hzRange('hzSize','size',v=>v+'%'); hzRange('hzSpeed','speed'); hzRange('hzAmount','amount');
const repText=v=>v<=1.001?'Once':'×'+(+v).toFixed(1);
hzRange('hzN','n'); hzRange('hzW','w'); hzRange('hzSteps','steps'); hzRange('hzCell','cell'); hzRange('hzRep','rep',repText); hzRange('hzShift','shift');
hzRange('hzRim','rim'); hzRange('hzRimW','rimw'); hzRange('hzRelief','relief'); hzRange('hzRN','rn'); hzRange('hzRStr','rstr'); hzRange('hzBevel','bevel'); hzRange('hzFringe','fringe'); hzRange('hzAngle','rangle',v=>v+'°');
$('hzRep').addEventListener('input',()=>hzSync());
function hzToggle(id,key,after){ $(id).onclick=()=>{ S.hz[key]=!S.hz[key]; hzSync(); if(after) after(); }; }
hzToggle('hzAll','all'); hzToggle('hzSweep','sweep'); hzToggle('hzShape','shape'); hzToggle('hzBrush','brush'); hzToggle('hzGrad','grad'); hzToggle('hzOver','over'); hzToggle('hzDrift','drift');
hzToggle('hzSnap','snap'); hzToggle('hzDepth','depth'); hzToggle('hzRefract','refract');
$('hzEn').onchange=e=>{ S.hz.en=e.target.value; hzSync(); };
function hzSeg(id,key){ $(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{ S.hz[key]=b.dataset.v; hzSync(); }); }
hzSeg('hzBySeg','by'); hzSeg('hzKindSeg','rkind'); hzSeg('hzShapeSeg','sin'); hzRange('hzShapeSoft','soft');
$('hzShapeIn').onchange=e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return;
  const rd=new FileReader(), svg=/svg/.test(f.type)||/\.svg$/i.test(f.name);
  rd.onload=()=>{ const v=rd.result; if(v.length>600000){ status('That file is large – it works, but won’t be kept in presets'); }
    S.hz.svg=v; S.hz.sname=f.name; S.hz.shape=true;
    /* the first shape takes over from the Sweep, so the haze follows it straight away */
    if(S.hz.sweep&&!S.hz.spots.length&&!painted){ S.hz.sweep=false; status('The haze now follows '+f.name+' – the Sweep is off'); }
    loadShape(v); hzSync(); if(window.ttiCommit) ttiCommit('Shape'); };
  if(svg) rd.readAsText(f); else rd.readAsDataURL(f); };
$('hzPaintSeg').querySelectorAll('button').forEach(b=>b.onclick=()=>{ S.hz.paint=b.dataset.v; hzSync(); });
$('hzPal').innerHTML=Object.keys(HZP).map(k=>'<option value="'+k+'">'+k+'</option>').join('')+'<option value="Custom" disabled>Custom</option>';
$('hzPal').onchange=e=>{ const p=HZP[e.target.value]; if(!p) return; S.hz.pal=e.target.value; S.hz.stops=p.slice(); hzSync(); };
function stopsEdited(){ const p=HZP[S.hz.pal]; if(!p||p.join()!==S.hz.stops.join()) S.hz.pal='Custom'; }
function buildStops(){
  const el=$('hzStops'), st=S.hz.stops;
  if(el.children.length!==st.length){ el.innerHTML=st.map((c,i)=>'<div class="cswatch"><input type="color" data-i="'+i+'" aria-label="Haze colour '+(i+1)+'"></div>').join('');
    el.querySelectorAll('input').forEach(inp=>inp.oninput=e=>{ const i=+e.target.dataset.i; S.hz.stops[i]=e.target.value; e.target.parentElement.style.background=e.target.value; stopsEdited(); $('hzPal').value=S.hz.pal; $('hzBar').style.background='linear-gradient(to right,'+S.hz.stops.join(',')+')'; }); }
  el.querySelectorAll('input').forEach((inp,i)=>{ if(document.activeElement!==inp&&inp.value!==st[i]) inp.value=st[i]; inp.parentElement.style.background=st[i]; });
  $('hzStopMinus').disabled=st.length<=2; $('hzStopPlus').disabled=st.length>=6;
  $('hzStopN').textContent=st.length; $('hzBar').style.background='linear-gradient(to right,'+st.join(',')+')';
}
$('hzStopMinus').onclick=()=>{ if(S.hz.stops.length>2){ syncPts(); S.hz.stops.splice(S.hz.stops.length-2,1); S.hz.pts.splice(S.hz.pts.length-2,1); stopsEdited(); hzSync(); } };
$('hzStopPlus').onclick=()=>{ const s=S.hz.stops; if(s.length<6){ syncPts(); const a=S.hz.pts[s.length-2],b=S.hz.pts[s.length-1]; s.splice(s.length-1,0,mixHex(s[s.length-2],s[s.length-1]));
  S.hz.pts.splice(S.hz.pts.length-1,0,[+((a[0]+b[0])/2).toFixed(3),+((a[1]+b[1])/2).toFixed(3),0.3]); stopsEdited(); hzSync(); } };
$('hzReverse').onclick=()=>{ S.hz.stops.reverse(); stopsEdited(); hzSync(); };
function mixHex(a,b){ const A=rgb01(a),B=rgb01(b); return '#'+A.map((v,i)=>Math.round((v+B[i])/2*255).toString(16).padStart(2,'0')).join(''); }
$('hzAdd').onclick=()=>{ addSpot(0.5+(Math.random()-.5)*.3,0.5+(Math.random()-.5)*.3); };
$('hzRemove').onclick=()=>removeSpot();
function addSpot(x,y){ S.hz.spots.push([+x.toFixed(4),+y.toFixed(4),0.18]); hzSel=S.hz.spots.length-1; hzSync(); }
function removeSpot(){ const s=S.hz.spots; if(!s.length) return; const i=hzSel>=0&&hzSel<s.length?hzSel:s.length-1; s.splice(i,1); hzSel=-1; hzSync(); if(window.ttiCommit) ttiCommit('Remove spot'); }
$('hzClearPaint').onclick=()=>{ pnctx.clearRect(0,0,PAINT.width,PAINT.height); painted=false; hzPaintVer++; hzSync(); status('Painting cleared'); };
function hzSummary(){ const h=S.hz, w=[];
  if(!hazeOn()) w.push('None'); else { w.push($('hzEn').selectedOptions[0]?$('hzEn').selectedOptions[0].text:''); if(h.all) w.push('Whole canvas'); else if(h.sweep) w.push('Sweep'); if(h.shape&&h.svg) w.push(h.sname||'Shape'); if(h.spots.length) w.push(h.spots.length+(h.spots.length===1?' spot':' spots')); if(painted) w.push('Painted'); w.push(h.grad?h.pal:'Own colours'); if(h.depth) w.push('Depth'); if(h.refract) w.push(h.rkind==='flutes'?'Flutes':'Ribs'); if(h.drift) w.push('Drift'); }
  hzSummary.text=w.join(' · '); }
/* everything in the section from S.hz – after Undo, a preset, or a change made on the canvas */
function hzSync(){
  const h=S.hz;
  syncPts();
  [['hzBlur','blur'],['hzMelt','melt'],['hzGlow','glow'],['hzFlow','flow'],['hzGrain','grain'],['hzSize','size',v=>v+'%'],['hzSpeed','speed'],['hzAmount','amount'],
   ['hzN','n'],['hzW','w'],['hzSteps','steps'],['hzCell','cell'],['hzRep','rep',repText],['hzShift','shift'],['hzRim','rim'],['hzRimW','rimw'],['hzRelief','relief'],
   ['hzRN','rn'],['hzRStr','rstr'],['hzBevel','bevel'],['hzFringe','fringe'],['hzAngle','rangle',v=>v+'°'],['hzShapeSoft','soft']].forEach(([id,k,f])=>{
    const el=$(id); if(!el) return; if(+el.value!==h[k]) el.value=h[k]; $(id+'V').textContent=f?f(h[k]):h[k]; });
  $('hzAll').classList.toggle('on',h.all); $('hzSweep').classList.toggle('on',h.sweep);
  $('hzShape').classList.toggle('on',h.shape); $('hzShapeGrp').hidden=!h.shape; $('hzShapeName').textContent=h.sname||'None yet';
  $('hzShapeSeg').querySelectorAll('button').forEach(b=>{ const on=b.dataset.v===h.sin; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  if((h.svg||'')!==(shapeImg.src||'')){ shapeImg.src=h.svg||''; loadShape(h.svg); } $('hzBrush').classList.toggle('on',h.brush); $('hzBrushGrp').hidden=!h.brush;
  $('hzGrad').classList.toggle('on',h.grad); $('hzGradRow').classList.toggle('on',h.grad); $('hzGradGrp').hidden=!h.grad;
  $('hzOver').classList.toggle('on',h.over);
  $('hzDrift').classList.toggle('on',h.drift); $('hzDriftRow').classList.toggle('on',h.drift); $('hzDriftGrp').hidden=!h.drift;
  $('hzDepth').classList.toggle('on',h.depth); $('hzDepthRow').classList.toggle('on',h.depth); $('hzDepthGrp').hidden=!h.depth;
  $('hzRefract').classList.toggle('on',h.refract); $('hzRefractRow').classList.toggle('on',h.refract); $('hzRefractGrp').hidden=!h.refract;
  $('hzSnap').classList.toggle('on',h.snap);
  if($('hzEn').value!==h.en) $('hzEn').value=h.en;
  [['hzBySeg','by'],['hzKindSeg','rkind']].forEach(([id,k])=>$(id).querySelectorAll('button').forEach(b=>{ const on=b.dataset.v===h[k]; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }));
  /* only what the chosen energy, colouring and glass use */
  /* a slider is wrapped by the frame (frame.js) after the first sync: hide the wrapper when there is one,
     and never leave the slider itself hidden from before */
  const show=(id,on)=>{ const e=$(id); if(!e) return; const w=e.closest('.ctl'), row=e.previousElementSibling;
    if(w){ w.style.display=on?'':'none'; e.style.display=''; if(row) row.style.display=''; }
    else { e.style.display=on?'':'none'; if(row&&row.classList.contains('row')) row.style.display=on?'':'none'; } };
  show('hzN',h.en==='contour'); show('hzW',h.en==='contour'); show('hzSteps',h.en==='bands'); show('hzCell',h.en==='dots'||h.en==='particles');
  const dens=h.by!=='place'; show('hzRep',dens); $('hzSnap').style.display=dens&&h.rep>1.001?'':'none'; show('hzAngle',h.rkind==='flutes');
  $('hzPaintSeg').querySelectorAll('button').forEach(b=>{ const on=b.dataset.v===h.paint; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
  if(!HZP[h.pal]) h.pal='Custom'; $('hzPal').value=h.pal;
  buildStops();
  if(hzSel>=h.spots.length) hzSel=-1;
  $('hzRemove').disabled=!h.spots.length;
  hzSummary(); hzPlace();
}

/* ---- the handles, over the canvas (never in it, so nothing of them reaches an export) ---- */
const NS='http://www.w3.org/2000/svg', VIEW=$('view');
const OV=document.createElementNS(NS,'svg'); OV.setAttribute('class','hz-ov'); OV.setAttribute('aria-hidden','true'); VIEW.appendChild(OV);
const OVC=document.createElementNS(NS,'svg'); OVC.setAttribute('class','hz-ovc'); OVC.setAttribute('aria-hidden','true'); VIEW.appendChild(OVC);
if(getComputedStyle(VIEW).position==='static') VIEW.style.position='relative';
function hzShown(){ const c=document.querySelector('.card[data-id="haze"]');
  return !!S.kind&&!!c&&!c.classList.contains('collapsed')&&!recording&&!gifRecording&&!prerollActive; }
let ovW=0, ovH=0, ovKey='';
function hzPlace(){
  const show=hzShown(); OV.style.display=OVC.style.display=show?'':'none'; if(!show){ ovKey=''; return; }
  const w=out.offsetWidth, h=out.offsetHeight;
  [OV,OVC].forEach(o=>{ o.style.left=out.offsetLeft+'px'; o.style.top=out.offsetTop+'px'; o.style.width=w+'px'; o.style.height=h+'px'; o.setAttribute('viewBox','0 0 '+w+' '+h); });
  ovW=w; ovH=h; OV.classList.toggle('paint',S.hz.brush);
  hzDraw();
}
function hzDraw(){
  if(!ovW) return;
  const h=S.hz, md=Math.min(ovW,ovH), place=h.grad&&h.by==='place', shp=h.shape&&shapeImg.ok, key=JSON.stringify([ovW,ovH,h.sweep,h.sa,h.sb,h.spots,hzSel,h.brush,place,place&&h.pts,place&&h.stops,shp&&[h.sx,h.sy,h.sw,shapeImg.ver]]);
  if(key===ovKey) return; ovKey=key;
  const X=v=>(v*ovW).toFixed(1), Y=v=>(v*ovH).toFixed(1); let g='';
  let dots='';   /* every ring first, every dot on top – a ring never takes a dot's drag */
  h.spots.forEach((p,i)=>{ const r=(p[2]*md).toFixed(1), sel=i===hzSel?' sel':'';
    g+='<circle class="hz-ring'+sel+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="'+r+'"/>'+
       '<circle class="hz-grab" data-k="r" data-i="'+i+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="'+r+'"/>';
    dots+='<circle class="hz-h hz-c'+sel+'" data-k="c" data-i="'+i+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="6"/>'; });
  if(h.sweep){ g+='<line class="hz-line" x1="'+X(h.sa[0])+'" y1="'+Y(h.sa[1])+'" x2="'+X(h.sb[0])+'" y2="'+Y(h.sb[1])+'"/>';
    dots+='<circle class="hz-h hz-a" data-k="a" cx="'+X(h.sa[0])+'" cy="'+Y(h.sa[1])+'" r="7"><title>Sharp</title></circle>'+
    '<circle class="hz-h hz-b" data-k="b" cx="'+X(h.sb[0])+'" cy="'+Y(h.sb[1])+'" r="7"><title>Full haze</title></circle>'; }
  /* colour points: a dot of the colour (drawn on a layer of its own, so it shows true) and a ring to spread it */
  let pc='';
  if(place){ syncPts(); h.stops.forEach((col,i)=>{ const p=h.pts[i], r=(p[2]*md).toFixed(1);
    g+='<circle class="hz-ring pt" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="'+r+'"/><circle class="hz-grab" data-k="pr" data-i="'+i+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="'+r+'"/>';
    dots+='<circle class="hz-h hz-p" data-k="p" data-i="'+i+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="9"><title>Colour '+(i+1)+'</title></circle>';
    pc+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="6" fill="'+col+'"/>'; }); }
  if(shp){ const [bx,by,bw,bh]=shapeBox(ovW,ovH);
    g+='<rect class="hz-line" x="'+bx.toFixed(1)+'" y="'+by.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'"/>';
    dots+='<circle class="hz-h hz-c" data-k="sm" cx="'+(bx+bw/2).toFixed(1)+'" cy="'+(by+bh/2).toFixed(1)+'" r="6"><title>Move the shape</title></circle>'+
      '<rect class="hz-h hz-sz" data-k="ss" x="'+(bx+bw-6).toFixed(1)+'" y="'+(by+bh-6).toFixed(1)+'" width="12" height="12" rx="2"><title>Size the shape</title></rect>'; }
  g+=dots+'<circle class="hz-cur" id="hzCur" r="0" cx="-99" cy="-99"/>';
  OV.innerHTML=g; OVC.innerHTML=pc;
}
const at=e=>{ const r=out.getBoundingClientRect(); return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]; };
const clamp01=v=>Math.max(-.25,Math.min(1.25,v));
let hzDrag=null;
OV.addEventListener('pointerdown',e=>{
  if(e.button) return;
  const t=e.target, k=t.dataset&&t.dataset.k, p=at(e);
  if(k){ e.preventDefault(); e.stopPropagation(); OV.setPointerCapture(e.pointerId);
    const i=+t.dataset.i; if(k==='c'||k==='r'){ hzSel=i; $('hzRemove').disabled=false; }
    const s=k==='c'||k==='r'?S.hz.spots[i]:k==='p'||k==='pr'?S.hz.pts[i]:null;
    hzDrag={k,i,p0:p,o:k==='a'?S.hz.sa.slice():k==='b'?S.hz.sb.slice():k==='sm'||k==='ss'?[S.hz.sx,S.hz.sy,S.hz.sw]:s.slice()}; ovKey=''; hzDraw(); return; }
  if(S.hz.brush){ e.preventDefault(); OV.setPointerCapture(e.pointerId); hzDrag={k:'paint',last:p}; dab(p); }
});
OV.addEventListener('pointermove',e=>{
  const p=at(e);
  if(S.hz.brush){ const c=document.getElementById('hzCur'); if(c){ const md=Math.min(ovW,ovH); c.setAttribute('cx',p[0]*ovW); c.setAttribute('cy',p[1]*ovH); c.setAttribute('r',S.hz.size/100*md); } }
  if(!hzDrag) return;
  const d=hzDrag, dx=p[0]-d.p0?.[0], dy=p[1]-d.p0?.[1];
  if(d.k==='a'||d.k==='b'){ const v=[+clamp01(d.o[0]+dx).toFixed(4),+clamp01(d.o[1]+dy).toFixed(4)]; if(d.k==='a') S.hz.sa=v; else S.hz.sb=v; }
  else if(d.k==='c'){ S.hz.spots[d.i]=[+clamp01(d.o[0]+dx).toFixed(4),+clamp01(d.o[1]+dy).toFixed(4),d.o[2]]; }
  else if(d.k==='r'){ const s=S.hz.spots[d.i], md=Math.min(ovW,ovH), ex=(p[0]-s[0])*ovW, ey=(p[1]-s[1])*ovH; s[2]=+Math.max(.02,Math.min(1.5,Math.hypot(ex,ey)/md)).toFixed(4); }
  else if(d.k==='sm'){ S.hz.sx=+clamp01(d.o[0]+dx).toFixed(4); S.hz.sy=+clamp01(d.o[1]+dy).toFixed(4); }
  else if(d.k==='ss'){ /* the corner sets the width; the middle stays put */ S.hz.sw=+Math.max(.03,Math.min(3,Math.abs(p[0]-d.o[0])*2)).toFixed(4); }
  else if(d.k==='p'){ S.hz.pts[d.i]=[+clamp01(d.o[0]+dx).toFixed(4),+clamp01(d.o[1]+dy).toFixed(4),d.o[2]]; }
  else if(d.k==='pr'){ const s=S.hz.pts[d.i], md=Math.min(ovW,ovH), ex=(p[0]-s[0])*ovW, ey=(p[1]-s[1])*ovH; s[2]=+Math.max(.04,Math.min(2,Math.hypot(ex,ey)/md)).toFixed(4); }
  else if(d.k==='paint'){ const a=d.last, md=Math.min(ovW,ovH), step=Math.max(.15,S.hz.size/100*.25*md), dist=Math.hypot((p[0]-a[0])*ovW,(p[1]-a[1])*ovH), n=Math.floor(dist/step);
    for(let j=1;j<=n;j++){ const q=[a[0]+(p[0]-a[0])*j/n,a[1]+(p[1]-a[1])*j/n]; dab(q); d.last=q; } return; }
  hzDraw(); hzSummary();
});
function endDrag(){ if(!hzDrag) return; const k=hzDrag.k; hzDrag=null;
  if(window.ttiCommit) ttiCommit(k==='paint'?'Paint':k==='a'||k==='b'?'Sweep':k==='p'||k==='pr'?'Colour point':k==='sm'||k==='ss'?'Shape':'Spot'); hzSync(); }
OV.addEventListener('pointerup',endDrag); OV.addEventListener('pointercancel',endDrag);
OV.addEventListener('pointerleave',()=>{ const c=document.getElementById('hzCur'); if(c) c.setAttribute('r',0); });
/* the brush: soft dabs that build up where you go over them again */
function dab(p){
  sizeMask(); const md=Math.min(PAINT.width,PAINT.height), r=Math.max(2,S.hz.size/100*md), x=p[0]*PAINT.width, y=p[1]*PAINT.height;
  const g=pnctx.createRadialGradient(x,y,0,x,y,r); SMOOTH.forEach(([s,v])=>g.addColorStop(s,'rgba(255,255,255,'+((1-v)*.14).toFixed(3)+')'));
  pnctx.globalCompositeOperation=S.hz.paint==='erase'?'destination-out':'lighter'; pnctx.fillStyle=g; pnctx.fillRect(x-r,y-r,2*r,2*r);
  pnctx.globalCompositeOperation='source-over'; painted=true; hzPaintVer++; hzSummary();
}
/* a double-click on the canvas puts a spot there */
VIEW.addEventListener('dblclick',e=>{ if(!hzShown()||S.hz.brush) return; if(e.target!==out&&e.target!==OV) return; const p=at(e);
  if(p[0]<0||p[0]>1||p[1]<0||p[1]>1) return; addSpot(p[0],p[1]); if(window.ttiCommit) ttiCommit('Add spot'); });
window.addEventListener('keydown',e=>{ if((e.key==='Delete'||e.key==='Backspace')&&hzSel>=0&&hzShown()){ const tg=e.target;
  if(tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName)||tg.isContentEditable)) return; e.preventDefault(); removeSpot(); } });
/* the handles follow the canvas as the window, the panel or the zoom change, and show only with the section open */
setInterval(hzPlace,250);
document.querySelectorAll('.card[data-id="haze"] .card-toggle').forEach(b=>b.addEventListener('click',()=>setTimeout(hzPlace,0)));

/* type as the source: drawn again once the fonts arrive, so it's never left in a stand-in face */
if(document.fonts){ if(document.fonts.ready) document.fonts.ready.then(()=>{ if(S.kind==='type') renderType(); });
  if(document.fonts.addEventListener) document.fonts.addEventListener('loadingdone',()=>{ if(S.kind==='type') renderType(); }); }
hzSync();
/* it opens on Type, so there's something to work with straight away */
$('typeBtn').click();
