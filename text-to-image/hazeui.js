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
function hazeOn(){ const h=S.hz; return (h.blur>0&&(h.sweep||h.spots.length>0||painted))||(h.grad&&h.over); }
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
  x.globalCompositeOperation='source-over'; x.fillStyle='#000'; x.fillRect(0,0,w,h);
  x.globalCompositeOperation='lighten';
  if(S.hz.sweep&&(P.sa[0]!==P.sb[0]||P.sa[1]!==P.sb[1])){ const g=x.createLinearGradient(P.sa[0]*w,P.sa[1]*h,P.sb[0]*w,P.sb[1]*h);
    SMOOTH.forEach(([s,v])=>g.addColorStop(s,grey(v))); x.fillStyle=g; x.fillRect(0,0,w,h); }
  for(const p of P.sp){ const r=Math.max(1,p[2]*md), g=x.createRadialGradient(p[0]*w,p[1]*h,0,p[0]*w,p[1]*h,r);
    SMOOTH.forEach(([s,v])=>g.addColorStop(s,grey(1-v))); x.fillStyle=g; x.fillRect(0,0,w,h); }
  if(painted){ x.globalCompositeOperation='lighter'; x.drawImage(PAINT,0,0); }
  x.globalCompositeOperation='source-over';
}
function drawGrad(){ const x=GRAD.getContext('2d'), st=S.hz.stops, g=x.createLinearGradient(0,0,256,0);
  st.forEach((c,i)=>g.addColorStop(st.length>1?i/(st.length-1):0,c)); x.fillStyle=g; x.fillRect(0,0,256,1); }
const rgb01=c=>{ const n=parseInt(String(c).replace('#','').padEnd(6,'0').slice(0,6),16); return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]; };
function plain(){ octx.setTransform(1,0,0,1,0,0); octx.globalAlpha=1; octx.fillStyle=S.bg; octx.fillRect(0,0,out.width,out.height); octx.drawImage(INK,0,0); }
/* the canvas, from the words' layer: the haze over them, or the words straight onto the canvas colour */
function hzCompose(force){
  if(hazeOn()&&!HZ&&!hzTried){ hzTried=true; try{ HZ=makeHaze(); }catch(e){ HZ=null; }
    if(!HZ) status('This browser can’t draw the haze (it needs WebGL) – the words show without it',true); }
  if(!hazeOn()||!HZ){ const k='plain|'+inkVer+'|'+S.bg; if(force||k!==hzLast){ plain(); hzLast=k; } return; }
  const h=S.hz, t=hzMoving()?hzTime():0;
  if(hzInk!==inkVer){ HZ.setInk(INK); hzInk=inkVer; }
  const mk=JSON.stringify([h.sweep,h.sa,h.sb,h.spots,hzPaintVer,out.width,out.height,t,hzMoving()&&[h.speed,h.amount]]);
  if(mk!==hzMaskKey){ drawMask(t); HZ.setMask(MASK); hzMaskKey=mk; }
  const gk=h.stops.join(); if(gk!==hzGradKey){ drawGrad(); HZ.setGradient(GRAD); hzGradKey=gk; }
  const ck=JSON.stringify([inkVer,mk,gk,h.blur,h.melt,h.glow,h.flow,h.grain,h.grad,h.over,S.bg]);
  if(!force&&ck===hzLast) return;
  const c=HZ.draw({blur:h.blur/100,melt:h.melt/100,glow:h.glow/100,grain:h.grain/100,mode:h.grad?1:0,over:h.over?1:0,
    bg:rgb01(S.bg),flow:h.flow/100,time:t*h.speed/30,seed:hzMoving()?Math.floor(t*30)%251:0});
  octx.setTransform(1,0,0,1,0,0); octx.globalAlpha=1; octx.drawImage(c,0,0); hzLast=ck;
}

/* ---- the panel ---- */
function hzRange(id,key,fmt){ const el=$(id); if(!el) return; el.oninput=e=>{ S.hz[key]=+e.target.value; $(id+'V').textContent=fmt?fmt(S.hz[key]):S.hz[key]; hzSummary(); }; }
hzRange('hzBlur','blur'); hzRange('hzMelt','melt'); hzRange('hzGlow','glow'); hzRange('hzFlow','flow'); hzRange('hzGrain','grain');
hzRange('hzSize','size',v=>v+'%'); hzRange('hzSpeed','speed'); hzRange('hzAmount','amount');
function hzToggle(id,key,after){ $(id).onclick=()=>{ S.hz[key]=!S.hz[key]; hzSync(); if(after) after(); }; }
hzToggle('hzSweep','sweep'); hzToggle('hzBrush','brush'); hzToggle('hzGrad','grad'); hzToggle('hzOver','over'); hzToggle('hzDrift','drift');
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
$('hzStopMinus').onclick=()=>{ if(S.hz.stops.length>2){ S.hz.stops.splice(S.hz.stops.length-2,1); stopsEdited(); hzSync(); } };
$('hzStopPlus').onclick=()=>{ const s=S.hz.stops; if(s.length<6){ s.splice(s.length-1,0,mixHex(s[s.length-2],s[s.length-1])); stopsEdited(); hzSync(); } };
$('hzReverse').onclick=()=>{ S.hz.stops.reverse(); stopsEdited(); hzSync(); };
function mixHex(a,b){ const A=rgb01(a),B=rgb01(b); return '#'+A.map((v,i)=>Math.round((v+B[i])/2*255).toString(16).padStart(2,'0')).join(''); }
$('hzAdd').onclick=()=>{ addSpot(0.5+(Math.random()-.5)*.3,0.5+(Math.random()-.5)*.3); };
$('hzRemove').onclick=()=>removeSpot();
function addSpot(x,y){ S.hz.spots.push([+x.toFixed(4),+y.toFixed(4),0.18]); hzSel=S.hz.spots.length-1; hzSync(); }
function removeSpot(){ const s=S.hz.spots; if(!s.length) return; const i=hzSel>=0&&hzSel<s.length?hzSel:s.length-1; s.splice(i,1); hzSel=-1; hzSync(); if(window.ttiCommit) ttiCommit('Remove spot'); }
$('hzClearPaint').onclick=()=>{ pnctx.clearRect(0,0,PAINT.width,PAINT.height); painted=false; hzPaintVer++; hzSync(); status('Painting cleared'); };
function hzSummary(){ const h=S.hz, w=[];
  if(!hazeOn()) w.push('None'); else { if(h.sweep) w.push('Sweep'); if(h.spots.length) w.push(h.spots.length+(h.spots.length===1?' spot':' spots')); if(painted) w.push('Painted'); w.push(h.grad?h.pal:'Own colours'); if(h.drift) w.push('Drift'); }
  hzSummary.text=w.join(' · '); }
/* everything in the section from S.hz – after Undo, a preset, or a change made on the canvas */
function hzSync(){
  const h=S.hz;
  [['hzBlur','blur'],['hzMelt','melt'],['hzGlow','glow'],['hzFlow','flow'],['hzGrain','grain'],['hzSize','size',v=>v+'%'],['hzSpeed','speed'],['hzAmount','amount']].forEach(([id,k,f])=>{
    const el=$(id); if(!el) return; if(+el.value!==h[k]) el.value=h[k]; $(id+'V').textContent=f?f(h[k]):h[k]; });
  $('hzSweep').classList.toggle('on',h.sweep); $('hzBrush').classList.toggle('on',h.brush); $('hzBrushGrp').hidden=!h.brush;
  $('hzGrad').classList.toggle('on',h.grad); $('hzGradRow').classList.toggle('on',h.grad); $('hzGradGrp').hidden=!h.grad;
  $('hzOver').classList.toggle('on',h.over);
  $('hzDrift').classList.toggle('on',h.drift); $('hzDriftRow').classList.toggle('on',h.drift); $('hzDriftGrp').hidden=!h.drift;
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
if(getComputedStyle(VIEW).position==='static') VIEW.style.position='relative';
function hzShown(){ const c=document.querySelector('.card[data-id="haze"]');
  return !!S.kind&&!!c&&!c.classList.contains('collapsed')&&!recording&&!gifRecording&&!prerollActive; }
let ovW=0, ovH=0, ovKey='';
function hzPlace(){
  const show=hzShown(); OV.style.display=show?'':'none'; if(!show){ ovKey=''; return; }
  const w=out.offsetWidth, h=out.offsetHeight;
  OV.style.left=out.offsetLeft+'px'; OV.style.top=out.offsetTop+'px'; OV.style.width=w+'px'; OV.style.height=h+'px';
  OV.setAttribute('viewBox','0 0 '+w+' '+h); ovW=w; ovH=h; OV.classList.toggle('paint',S.hz.brush);
  hzDraw();
}
function hzDraw(){
  if(!ovW) return;
  const h=S.hz, md=Math.min(ovW,ovH), key=JSON.stringify([ovW,ovH,h.sweep,h.sa,h.sb,h.spots,hzSel,h.brush]);
  if(key===ovKey) return; ovKey=key;
  const X=v=>(v*ovW).toFixed(1), Y=v=>(v*ovH).toFixed(1); let g='';
  h.spots.forEach((p,i)=>{ const r=(p[2]*md).toFixed(1), sel=i===hzSel?' sel':'';
    g+='<circle class="hz-ring'+sel+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="'+r+'"/>'+
       '<circle class="hz-grab" data-k="r" data-i="'+i+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="'+r+'"/>'+
       '<circle class="hz-h hz-c'+sel+'" data-k="c" data-i="'+i+'" cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="6"/>'; });
  if(h.sweep) g+='<line class="hz-line" x1="'+X(h.sa[0])+'" y1="'+Y(h.sa[1])+'" x2="'+X(h.sb[0])+'" y2="'+Y(h.sb[1])+'"/>'+
    '<circle class="hz-h hz-a" data-k="a" cx="'+X(h.sa[0])+'" cy="'+Y(h.sa[1])+'" r="7"><title>Sharp</title></circle>'+
    '<circle class="hz-h hz-b" data-k="b" cx="'+X(h.sb[0])+'" cy="'+Y(h.sb[1])+'" r="7"><title>Full haze</title></circle>';
  g+='<circle class="hz-cur" id="hzCur" r="0" cx="-99" cy="-99"/>';
  OV.innerHTML=g;
}
const at=e=>{ const r=out.getBoundingClientRect(); return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]; };
const clamp01=v=>Math.max(-.25,Math.min(1.25,v));
let hzDrag=null;
OV.addEventListener('pointerdown',e=>{
  if(e.button) return;
  const t=e.target, k=t.dataset&&t.dataset.k, p=at(e);
  if(k){ e.preventDefault(); e.stopPropagation(); OV.setPointerCapture(e.pointerId);
    const i=+t.dataset.i; if(k==='c'||k==='r'){ hzSel=i; $('hzRemove').disabled=false; }
    const s=k==='c'||k==='r'?S.hz.spots[i]:null;
    hzDrag={k,i,p0:p,o:k==='a'?S.hz.sa.slice():k==='b'?S.hz.sb.slice():s.slice()}; ovKey=''; hzDraw(); return; }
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
  else if(d.k==='paint'){ const a=d.last, md=Math.min(ovW,ovH), step=Math.max(.15,S.hz.size/100*.25*md), dist=Math.hypot((p[0]-a[0])*ovW,(p[1]-a[1])*ovH), n=Math.floor(dist/step);
    for(let j=1;j<=n;j++){ const q=[a[0]+(p[0]-a[0])*j/n,a[1]+(p[1]-a[1])*j/n]; dab(q); d.last=q; } return; }
  hzDraw(); hzSummary();
});
function endDrag(){ if(!hzDrag) return; const k=hzDrag.k; hzDrag=null;
  if(window.ttiCommit) ttiCommit(k==='paint'?'Paint':k==='a'||k==='b'?'Sweep':'Spot'); hzSync(); }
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
