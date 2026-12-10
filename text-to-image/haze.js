/* Text to Image – the haze (December 2026, for a client proof of concept).
   A WebGL pass laid over the finished type. The type is drawn as it is in Tutti, on a
   clear layer; here it's blurred by a different amount at every point – how much is
   read from a mask (the sweep, the spots and the brush, drawn by the page) – then the
   blurred tones are remapped:
     Melt  – a contrast push on the blurred ink, so a soft edge becomes a liquid one
     Glow  – a wider blur screened back over it, lifting the haze towards light
     Colour – the type's own colours, or a gradient laid over the haze by density
     Flow  – the mask's edge broken up with noise, and moving with time (Drift)
     Grain – film grain, and a whisper of dither always, so long gradients don't band
   How the blur works: the ink is halved again and again (a 13-tap filter each step),
   then built back up, mixing each level with the blurrier one above it by how much
   haze that point wants. One texture per level, three bound at a time, so it runs on
   WebGL 1 and any Safari that has it. The pyramid is only rebuilt when the type
   changes; moving a spot or drifting only re-runs the build-up and the composite. */
function makeHaze(){
  const cv=document.createElement('canvas'), CO={alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,premultipliedAlpha:false};
  /* WebGL 2 where there is one, else WebGL 1. The blur's levels are kept in half-float where the browser
     can draw into it – 8-bit levels show as steps across a wide, soft haze – and in 8-bit where it can't. */
  let gl=cv.getContext('webgl2',CO); const v2=!!gl; if(!gl) gl=cv.getContext('webgl',CO);
  if(!gl) return null;
  let HF=null;
  if(v2){ if(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')) HF={i:gl.RGBA16F,t:gl.HALF_FLOAT}; }
  else { const e=gl.getExtension('OES_texture_half_float'), l=gl.getExtension('OES_texture_half_float_linear'); gl.getExtension('EXT_color_buffer_half_float'); if(e&&l) HF={i:gl.RGBA,t:e.HALF_FLOAT_OES}; }
  const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const HEAD='precision highp float;varying vec2 v;';
  /* noise for Flow: value noise, four octaves */
  const NOISE=`
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}
    uniform sampler2D uMask;uniform float uFlow,uTime,uAsp,uScale;
    float maskAt(vec2 uv){vec2 q=uv;
      if(uFlow>0.){vec2 s=vec2(uv.x*uAsp,uv.y)*uScale;
        vec2 w=vec2(fbm(s+vec2(uTime*.11,uTime*.07)),fbm(s+vec2(5.2,1.3)+vec2(-uTime*.09,uTime*.12)))-.5;
        q+=w*uFlow*.22;}
      return texture2D(uMask,q).r;}`;
  /* the 13-tap downsample (Jimenez, 2014): smooth, and steady as things move */
  const DOWN=HEAD+`uniform sampler2D uSrc;uniform vec2 uT;
    vec4 t(vec2 o){return texture2D(uSrc,v+o*uT);}
    void main(){
      vec4 e=t(vec2(0)),a=t(vec2(-2,2)),b=t(vec2(0,2)),c=t(vec2(2,2)),d=t(vec2(-2,0)),f=t(vec2(2,0)),
           g=t(vec2(-2,-2)),h=t(vec2(0,-2)),i=t(vec2(2,-2)),j=t(vec2(-1,1)),k=t(vec2(1,1)),l=t(vec2(-1,-1)),m=t(vec2(1,-1));
      gl_FragColor=e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125;}`;
  /* the build-up: this level, or the blurrier one above it, by how much haze is wanted here */
  const UPF=`uniform sampler2D uUp;uniform vec2 uTU;
    vec4 cub(float x){vec4 n=vec4(1,2,3,4)-x,s=n*n*n;float a=s.x,b=s.y-4.*s.x,c=s.z-4.*s.y+6.*s.x;return vec4(a,b,c,6.-a-b-c)/6.;}
    vec4 bic(sampler2D t,vec2 uv,vec2 tx){vec2 sz=1./tx;uv=uv*sz-.5;vec2 f=fract(uv);uv-=f;vec4 xc=cub(f.x),yc=cub(f.y);
      vec4 c=uv.xxyy+vec2(-.5,1.5).xyxy,s=vec4(xc.xz+xc.yw,yc.xz+yc.yw),o=(c+vec4(xc.yw,yc.yw)/s)*tx.xxyy;
      float sx=s.x/(s.x+s.y),sy=s.z/(s.z+s.w);
      return mix(mix(texture2D(t,o.yw),texture2D(t,o.xw),sx),mix(texture2D(t,o.yz),texture2D(t,o.xz),sx),sy);}
    vec4 up(vec2 uv){return bic(uUp,uv,uTU);}`;
  const UP=HEAD+NOISE+UPF+`uniform sampler2D uL;uniform float uK,uB;
    void main(){float l=maskAt(v)*uB;gl_FragColor=mix(texture2D(uL,v),up(v),clamp(l-uK,0.,1.));}`;
  /* the composite */
  const COMP=HEAD+NOISE+UPF+`uniform sampler2D uL,uG,uGrad;uniform vec2 uTG,uRes;
    uniform float uB,uMelt,uGlow,uGrain,uMode,uSeed,uOver;uniform vec3 uBg;
    void main(){
      float m=clamp(maskAt(v),0.,1.),l=m*uB;
      vec4 L=texture2D(uL,v),b=mix(L,up(v),clamp(l,0.,1.));
      float a=b.a;vec3 ink=b.rgb/max(a,.002);
      float hm=smoothstep(0.,1.,m);
      /* a wide blur spreads the words thin: lifted back with a soft curve, so the haze reads as a
         body of tone (and, with Glow, as light), not as the words fading away. None where there's no haze. */
      float k=4.5*hm*(.55+uGlow),ag=k<.01?a:(1.-exp(-a*k))/(1.-exp(-k));
      /* Melt: the blurred words pushed back towards a hard edge, so a soft edge turns liquid – most in
         the middle of the haze, softer again where it's full, and not at all where there's none */
      float t=mix(.5,.32,hm),w=min(t,mix(.03,.2,hm*hm));
      float goo=smoothstep(t-w,t+w,ag),cov=mix(ag,goo,uMelt*smoothstep(0.,.12,m)*(1.-.6*hm*hm));
      /* Glow and the haze's reach: a wider blur of the same */
      vec4 G=bic(uG,v,uTG);
      vec3 gi=G.rgb/max(G.a,.002);
      vec3 sharp=uBg*(1.-L.a)+L.rgb,col;
      if(uMode<.5){
        float g=clamp(G.a*(1.+k),0.,1.)*uGlow*hm;
        col=mix(uBg,ink,cov);
        vec3 gc=mix(gi,vec3(1.),.6);
        col=1.-(1.-col)*(1.-gc*clamp(g*1.2,0.,1.));
      }else{
        /* Gradient: inside the haze, its tones run through the colours, thin to dense – read from the
           blur before Melt, so the inside stays smooth and Melt shapes only the edge. The haze takes
           over at a line of its own (Melt makes that line liquid, Flow makes it curl), and reaches only
           as far as the words' wider blur – beyond that, the canvas colour. */
        float kk=(1.+uGlow*3.)*(.7+.6*hm),val=1.-exp(-mix(ag,cov,.25)*kk);
        float aw=1.-exp(-G.a*kk*2.5),pw=mix(.16,.025,uMelt),pres=max(smoothstep(.2-pw,.2+pw,aw),smoothstep(0.,.06,val));
        vec3 gc=texture2D(uGrad,vec2(clamp(val,0.,1.),.5)).rgb;
        vec3 hz=mix(uBg,gc,pres);
        float ew=mix(.2,.025,uMelt),R=smoothstep(.3-ew,.3+ew,m);
        /* Everywhere: the colours over the sharp words too */
        col=mix(mix(sharp,hz,R),hz,uOver);
      }
      vec2 px=gl_FragCoord.xy;
      float n=h21(px+uSeed)+h21(px*1.37+uSeed+3.1)-1.;
      col+=n*(uGrain*.09+step(.001,m)/255.);
      gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
  function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Haze shader: '+gl.getShaderInfoLog(s));return s;}
  function prog(fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
    gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('Haze program: '+gl.getProgramInfoLog(p));
    const U={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const u=gl.getActiveUniform(p,i);U[u.name]=gl.getUniformLocation(p,u.name);}
    return{p,U};}
  let P;
  try{P={down:prog(DOWN),up:prog(UP),comp:prog(COMP)};}catch(e){console.error(e);return null;}
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  function tex(w,h,hf){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(w){ if(hf&&HF)gl.texImage2D(gl.TEXTURE_2D,0,HF.i,w,h,0,gl.RGBA,HF.t,null); else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null); }
    return t;}
  function fbo(t){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f;}
  /* half-float only if this browser will really draw into it */
  if(HF){ const t=tex(4,4,true),f=fbo(t),ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t);if(!ok)HF=null; }
  const inkT=tex(),maskT=tex(),gradT=tex();
  let W=0,H=0,LV=[],RV=[];
  function upload(t,src){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);}
  function bind(unit,t,loc){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc,unit);}
  function size(w,h){if(w===W&&h===H)return;W=w;H=h;cv.width=w;cv.height=h;
    LV.concat(RV).forEach(o=>{gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);});LV=[];RV=[];
    let lw=w,lh=h;
    for(let k=1;k<=11;k++){lw=Math.max(1,Math.ceil(lw/2));lh=Math.max(1,Math.ceil(lh/2));
      const a=tex(lw,lh,true),b=tex(lw,lh,true);LV.push({t:a,f:fbo(a),w:lw,h:lh});RV.push({t:b,f:fbo(b),w:lw,h:lh});
      if(Math.min(lw,lh)<=3)break;}}
  /* the type changed: take the new layer in and halve it all the way down */
  function setInk(src){size(src.width,src.height);upload(inkT,src);
    gl.useProgram(P.down.p);let from=inkT,fw=W,fh=H;
    for(const L of LV){gl.bindFramebuffer(gl.FRAMEBUFFER,L.f);gl.viewport(0,0,L.w,L.h);
      bind(0,from,P.down.U.uSrc);gl.uniform2f(P.down.U.uT,1/fw,1/fh);gl.drawArrays(gl.TRIANGLES,0,3);from=L.t;fw=L.w;fh=L.h;}}
  function setMask(src){upload(maskT,src);}
  function setGradient(src){upload(gradT,src);}
  function maskUniforms(U,o){gl.uniform1f(U.uFlow,o.flow||0);gl.uniform1f(U.uTime,o.time||0);gl.uniform1f(U.uAsp,W/H);gl.uniform1f(U.uScale,o.flowScale||3);}
  /* o: {blur 0–1 (share of the levels), melt, glow, grain 0–1, mode 0 own | 1 gradient, over 0|1, bg [r,g,b] 0–1, flow, time, seed} */
  function draw(o){
    if(!W)return cv;
    const N=LV.length,B=Math.max(0,Math.min(1,o.blur))*N;
    /* build back up, from the top level down to level 1 */
    gl.useProgram(P.up.p);maskUniforms(P.up.U,o);bind(2,maskT,P.up.U.uMask);gl.uniform1f(P.up.U.uB,B);
    for(let k=N-2;k>=0;k--){const T=RV[k],above=k===N-2?LV[N-1]:RV[k+1];
      gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.viewport(0,0,T.w,T.h);
      bind(0,LV[k].t,P.up.U.uL);bind(1,above.t,P.up.U.uUp);gl.uniform2f(P.up.U.uTU,1/above.w,1/above.h);gl.uniform1f(P.up.U.uK,k+1);
      gl.drawArrays(gl.TRIANGLES,0,3);}
    /* and the last step, at full size, is the composite */
    const C=P.comp,U=C.U,top=N>1?RV[0]:LV[0],gk=Math.min(N-2,Math.max(0,Math.round(N*.5))),G=N>1?RV[gk]:LV[0];
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(C.p);maskUniforms(U,o);
    bind(0,inkT,U.uL);bind(1,top.t,U.uUp);bind(2,maskT,U.uMask);bind(3,G.t,U.uG);bind(4,gradT,U.uGrad);
    gl.uniform2f(U.uTU,1/top.w,1/top.h);gl.uniform2f(U.uTG,1/G.w,1/G.h);gl.uniform2f(U.uRes,W,H);
    gl.uniform1f(U.uB,B);gl.uniform1f(U.uMelt,o.melt||0);gl.uniform1f(U.uGlow,o.glow||0);gl.uniform1f(U.uGrain,o.grain||0);
    gl.uniform1f(U.uMode,o.mode||0);gl.uniform1f(U.uOver,o.over||0);gl.uniform1f(U.uSeed,o.seed||0);
    const bg=o.bg||[1,1,1];gl.uniform3f(U.uBg,bg[0],bg[1],bg[2]);
    gl.drawArrays(gl.TRIANGLES,0,3);
    return cv;}
  return{canvas:cv,setInk,setMask,setGradient,draw,get levels(){return LV.length;},get precision(){return (v2?'WebGL 2':'WebGL 1')+(HF?', half-float':', 8-bit');},lost:()=>gl.isContextLost()};
}
