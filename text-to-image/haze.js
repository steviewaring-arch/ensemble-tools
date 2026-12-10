/* Text to Image – the haze (December 2026, for a client proof of concept).
   A WebGL pass laid over the finished type. The type is drawn as it is in Tutti, on a
   clear layer; here it's blurred by a different amount at every point – how much is
   read from a mask (the sweep, the spots and the brush, drawn by the page) – then the
   blurred tones are remapped:
     Melt  – a contrast push on the blurred ink, so a soft edge becomes a liquid one
     Glow  – a wider blur screened back over it, lifting the haze towards light
     Flow  – the mask's edge broken up with noise, and moving with time (Drift)
   0.3 – two passes at full size:
     Colour – the Energy (how the field is drawn: Cloud, Liquid, Contour, Bands, Dots,
       Particles, Volume), coloured in OKLab: the words' own colours, a gradient by density
       (run once or repeated, snapping back or mirrored), or colour points across the canvas;
       Depth adds a rim just inside each edge and a soft relief from the field's slope.
       The field goes out with it (in alpha) for the next pass.
     Finish – Refract (the colour seen through glass: ribs that follow the field, or flutes
       across the canvas, with bevel lines and colour fringing), then grain, and a whisper of
       dither always, so long gradients don't band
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
  /* colour, in OKLab (Björn Ottosson, 2020): a space where mixing two colours goes through what the eye
     expects between them, not through grey */
  const OK=`
    vec3 s2l(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
    vec3 l2s(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
    vec3 toOk(vec3 c){c=s2l(clamp(c,0.,1.));float l=.4122214708*c.r+.5363325363*c.g+.0514459929*c.b,m=.2119034982*c.r+.6806995451*c.g+.1073969566*c.b,s=.0883024619*c.r+.2817188376*c.g+.6299787005*c.b;
      l=pow(max(l,0.),1./3.);m=pow(max(m,0.),1./3.);s=pow(max(s,0.),1./3.);
      return vec3(.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s);}
    vec3 fromOk(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.2914855480*c.z;
      l=l*l*l;m=m*m*m;s=s*s*s;return clamp(l2s(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s)),0.,1.);}`;
  /* the colour pass */
  const COL=HEAD+NOISE+UPF+OK+`uniform sampler2D uL,uG,uGrad;uniform vec2 uTG,uRes;
    uniform float uB,uMelt,uGlow,uMode,uOver,uEnergy,uN,uW,uCell,uRep,uSnap,uShift,uRim,uRimW,uRelief,uTone;uniform vec3 uBg;
    uniform vec3 uPC[8];uniform vec3 uPP[8];uniform float uNP;
    /* the field at a point: the blur that point gets, lifted with a soft curve – a wide blur spreads the words
       thin, and lifted back the haze reads as a body of tone (and, with Glow, as light), not as fading */
    /* how dense the field is: the words' coverage – or, for a photo (Tone), how dark it is */
    float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    float dens(vec4 b){return uTone<.5?b.a:(1.-lum(b.rgb/max(b.a,.002)))*b.a;}
    float fieldAt(vec2 uv,out vec4 b){float m=clamp(maskAt(uv),0.,1.),l=m*uB;b=mix(texture2D(uL,uv),up(uv),clamp(l,0.,1.));
      float a=dens(b),k=uTone>.5?0.:4.5*smoothstep(0.,1.,m)*(.55+uGlow);return k<.01?a:(1.-exp(-a*k))/(1.-exp(-k));}
    /* (a photo's field is its darkness, straight – no build-up, or a full frame would all read as dense) */
    vec3 gradOk(float t){return toOk(texture2D(uGrad,vec2(clamp(t,.0005,.9995),.5)).rgb);}
    /* the gradient run once, or repeated: Snap back starts it again each time round (a crisp ridge), else it
       runs back down (smooth). Shift slides it along. */
    float runT(float t){if(uRep>1.001){float k=t*uRep+uShift;return uSnap>.5?fract(k):1.-abs(fract(k*.5)*2.-1.);}return clamp(t+uShift,0.,1.);}
    /* colour points: a smooth mix with no seams, given back the strength mixing takes away (capped, so where
       opposite colours balance it can't spin into a pinwheel) */
    vec3 pointsOk(vec2 uv){vec3 acc=vec3(0.);float ws=0.,cs=0.;
      for(int i=0;i<8;i++){if(float(i)>=uNP)break;vec2 d=(uv-uPP[i].xy)*vec2(uAsp,1.);float wi=pow(exp(-dot(d,d)/max(uPP[i].z*uPP[i].z,1e-4)),1.3)+1e-6;
        acc+=uPC[i]*wi;cs+=length(uPC[i].yz)*wi;ws+=wi;}
      vec3 c=acc/ws;float ch=cs/ws,c0=length(c.yz);c.yz*=min(ch/max(c0,1e-4),2.2);return c;}
    vec3 colourOk(float t,vec3 inkOk){if(uMode<.5)return inkOk;if(uMode<1.5)return gradOk(runT(t));vec3 c=pointsOk(v);c.x*=mix(.9,1.04,t);return c;}
    /* Depth: a rim just inside each edge (the gradient's far end, or the words' own colour lifted), and a
       soft relief from the field's slope – lightness only, so the colours hold */
    vec3 depthOk(vec3 c,float F){
      if(uRim>0.){float e=1.-smoothstep(.5,.5+uRimW,F);vec3 rc=uMode<.5?vec3(min(c.x+.22,.98),c.y*.55,c.z*.55):gradOk(uMode<1.5?runT(1.):1.);c=mix(c,rc,e*uRim);}
      if(uRelief>0.){vec4 bb;vec2 px=2.5/uRes;float fx=fieldAt(v+vec2(px.x,0.),bb)-fieldAt(v-vec2(px.x,0.),bb),fy=fieldAt(v+vec2(0.,px.y),bb)-fieldAt(v-vec2(0.,px.y),bb);
        vec3 n=normalize(vec3(-fx*24.,-fy*24.,1.)),Lt=normalize(vec3(-.5,.6,.65));float d=dot(n,Lt),s=pow(max(dot(reflect(-Lt,n),vec3(0,0,1)),0.),40.);
        c.x+=(d-.55)*uRelief*.22+s*uRelief*.12;}
      return c;}
    void main(){
      float m=clamp(maskAt(v),0.,1.),hm=smoothstep(0.,1.,m);vec4 b;float ag=fieldAt(v,b);
      float a=b.a;vec3 ink=b.rgb/max(a,.002);
      vec4 L=texture2D(uL,v);vec3 sharp=uBg*(1.-L.a)+L.rgb,col;
      /* Melt: the blurred words pushed back towards a hard edge, so a soft edge turns liquid – most in the middle
         of the haze, softer again where it's full, and not at all where there's none */
      float t=mix(.5,.32,hm),w=min(t,mix(.03,.2,hm*hm));
      float goo=smoothstep(t-w,t+w,ag),cov=mix(ag,goo,uMelt*smoothstep(0.,.12,m)*(1.-.6*hm*hm));
      /* the wider blur – Glow's bloom, and how far the haze reaches */
      vec4 G=bic(uG,v,uTG);vec3 gi=G.rgb/max(G.a,.002);
      float kk=(1.+uGlow*3.)*(.7+.6*hm),val=uTone>.5?smoothstep(0.,1.,mix(ag,cov,.25)):1.-exp(-mix(ag,cov,.25)*kk);
      /* where the haze takes over from the sharp words: a line of its own, liquid with Melt, curling with Flow */
      float ew=mix(.2,.025,uMelt),R=uOver>.5?1.:smoothstep(.3-ew,.3+ew,m);
      bool depth=uRim>0.||uRelief>0.;
      vec3 inkOk=toOk(ink);vec2 q=gl_FragCoord.xy;
      if(uEnergy<.5){
        /* Cloud – soft light */
        /* a photo keeps its own picture, softened; its highlights bloom (Glow), where type's ink glows */
        if(uMode<.5){float gs=uTone>.5?lum(gi)*G.a:G.a,g=clamp(gs*(1.+4.5*hm*(.55+uGlow)),0.,1.)*uGlow*hm;
          col=mix(uBg,ink,uTone>.5?b.a:cov);vec3 gc=mix(gi,vec3(1.),.6);col=1.-(1.-col)*(1.-gc*clamp(g*1.2,0.,1.));
          if(depth)col=mix(col,fromOk(depthOk(toOk(col),ag)),step(.02,cov));}
        else{float aw=1.-exp(-dens(G)*kk*2.5),pw=mix(.16,.025,uMelt),pres=max(smoothstep(.2-pw,.2+pw,aw),smoothstep(0.,.06,val));
          if(uTone>.5)pres=1.;   /* a photo is coloured everywhere – its light parts take the first colour */
          vec3 c=colourOk(val,inkOk);if(depth)c=depthOk(c,ag);
          col=mix(sharp,mix(uBg,fromOk(c),pres),R);}
      }else{
        float on;vec3 c;
        if(uEnergy<1.5){/* Liquid – one hard, merged edge */
          float aa=mix(.06,.012,uMelt);on=smoothstep(.3-aa,.3+aa,ag);c=colourOk(val,inkOk);}
        else if(uEnergy<2.5){/* Contour – the field as rings */
          float kq=val*uN,d=abs(fract(kq+.5)-.5),lw=.03+uW*.32;on=(1.-smoothstep(lw,lw+.07,d))*smoothstep(.02,.06,val);
          c=uMode<.5?inkOk:(uMode<1.5?gradOk(runT(clamp(floor(kq+.5)/uN,0.,1.))):colourOk(val,inkOk));}
        else if(uEnergy<3.5){/* Bands – stepped */
          float st=floor(val*uN+.5)/uN;on=step(.5/uN,val);c=uMode<.5?toOk(mix(uBg,ink,st)):colourOk(st,inkOk);}
        else if(uEnergy<4.5){/* Dots – halftone */
          vec2 g=mod(q,uCell)-uCell*.5;float r=sqrt(val)*uCell*.62;on=(1.-smoothstep(r-.8,r+.8,length(g)))*step(.03,val);c=colourOk(val,inkOk);}
        else if(uEnergy<5.5){/* Particles – a dissolve */
          on=step(h21(floor(q/uCell)+3.7),val*1.15)*step(.02,val);c=colourOk(val,inkOk);}
        else{/* Volume – the sharp shapes themselves, filled with the colour, thin at the edge to full inside */
          on=L.a;c=colourOk(clamp((ag-.42)/.58,0.,1.),inkOk);}
        if(depth)c=depthOk(c,ag);
        col=mix(sharp,mix(uBg,fromOk(c),on),R);
      }
      gl_FragColor=vec4(clamp(col,0.,1.),ag);}`;
  /* the finish: Refract, then grain */
  const FIN=HEAD+NOISE+`uniform sampler2D uC;uniform vec2 uRes;uniform float uKind,uN,uStr,uDisp,uBevel,uGrain,uSeed,uAngle,uShift,uOver;
    vec3 at(vec2 uv){return texture2D(uC,uv).rgb;}
    void main(){
      vec3 col;
      if(uKind<.5)col=at(v);
      else{
        /* the glass is only where the haze is (or everywhere, with the colours Everywhere) */
        vec2 px=1./uRes,dir;float f,wt=max(uOver,smoothstep(.25,.6,clamp(maskAt(v),0.,1.)));
        if(uKind<1.5){/* Ribs: the field's own steps, each a lens – only where the field slopes */
          float F=texture2D(uC,v).a,fx=texture2D(uC,v+vec2(px.x*4.,0.)).a-texture2D(uC,v-vec2(px.x*4.,0.)).a,fy=texture2D(uC,v+vec2(0.,px.y*4.)).a-texture2D(uC,v-vec2(0.,px.y*4.)).a;
          f=fract(F*uN+uShift);dir=normalize(vec2(fx,fy)+1e-6);wt*=smoothstep(.0008,.006,length(vec2(fx,fy)));}
        else{/* Flutes: strips across the canvas at an angle, each its own lens */
          vec2 r=vec2(cos(uAngle),sin(uAngle)),t=vec2(-r.y,r.x),s=vec2((v.x-.5)*uAsp,v.y-.5);
          f=fract(dot(s,t)*uN);dir=vec2(t.x/uAsp,t.y)*.4;}
        vec2 off=dir*(f-.5)*uStr*.06*wt;
        /* Fringe: red and blue bend a little differently */
        col=vec3(at(v-off*(1.+uDisp)).r,at(v-off).g,at(v-off*(1.-uDisp)).b);
        /* Bevel: a light line on one side of each step, a dark one on the other */
        float eL=smoothstep(.965,1.,f),eD=1.-smoothstep(0.,.028,f);
        col=mix(col,col*.55,eD*uBevel*.8*wt);col=mix(col,1.-(1.-col)*.45,eL*uBevel*.7*wt);
      }
      vec2 p=gl_FragCoord.xy;float n=h21(p+uSeed)+h21(p*1.37+uSeed+3.1)-1.;
      col+=n*(uGrain*.09+1./255.);
      gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
  function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('Haze shader: '+gl.getShaderInfoLog(s));return s;}
  function prog(fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
    gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('Haze program: '+gl.getProgramInfoLog(p));
    const U={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const u=gl.getActiveUniform(p,i);U[u.name]=gl.getUniformLocation(p,u.name);}
    return{p,U};}
  let P;
  try{P={down:prog(DOWN),up:prog(UP),col:prog(COL),fin:prog(FIN)};}catch(e){console.error(e);return null;}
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
  let CF=null;   /* the colour pass, at full size */
  function size(w,h){if(w===W&&h===H)return;W=w;H=h;cv.width=w;cv.height=h;
    if(CF){gl.deleteTexture(CF.t);gl.deleteFramebuffer(CF.f);}const ct=tex(w,h,true);CF={t:ct,f:fbo(ct)};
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
  /* o: blur 0–1 (share of the levels), melt, glow, grain 0–1, bg [r,g,b] 0–1, flow, time, seed;
     energy 0 Cloud | 1 Liquid | 2 Contour | 3 Bands | 4 Dots | 5 Particles | 6 Volume, n (rings or steps), w (line), cell (px);
     mode 0 own | 1 gradient | 2 points, points [{x,y,r,ok:[L,a,b]}] (y up), rep, snap, shift, over;
     rim, rimW, relief; refract 0 none | 1 ribs | 2 flutes, rn, rstr, disp, bevel, angle (radians) */
  function draw(o){
    if(!W)return cv;
    const N=LV.length,B=Math.max(0,Math.min(1,o.blur))*N,f1=(U,k,val)=>{if(U[k])gl.uniform1f(U[k],val);};
    /* build back up, from the top level down to level 1 */
    gl.useProgram(P.up.p);maskUniforms(P.up.U,o);bind(2,maskT,P.up.U.uMask);gl.uniform1f(P.up.U.uB,B);
    for(let k=N-2;k>=0;k--){const T=RV[k],above=k===N-2?LV[N-1]:RV[k+1];
      gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.viewport(0,0,T.w,T.h);
      bind(0,LV[k].t,P.up.U.uL);bind(1,above.t,P.up.U.uUp);gl.uniform2f(P.up.U.uTU,1/above.w,1/above.h);gl.uniform1f(P.up.U.uK,k+1);
      gl.drawArrays(gl.TRIANGLES,0,3);}
    /* colour, at full size, into a layer of its own */
    let C=P.col,U=C.U;const top=N>1?RV[0]:LV[0],gk=Math.min(N-2,Math.max(0,Math.round(N*.5))),G=N>1?RV[gk]:LV[0];
    gl.bindFramebuffer(gl.FRAMEBUFFER,CF.f);gl.viewport(0,0,W,H);gl.useProgram(C.p);maskUniforms(U,o);
    bind(0,inkT,U.uL);bind(1,top.t,U.uUp);bind(2,maskT,U.uMask);bind(3,G.t,U.uG);bind(4,gradT,U.uGrad);
    gl.uniform2f(U.uTU,1/top.w,1/top.h);gl.uniform2f(U.uTG,1/G.w,1/G.h);gl.uniform2f(U.uRes,W,H);gl.uniform1f(U.uB,B);
    [['uMelt','melt'],['uGlow','glow'],['uMode','mode'],['uOver','over'],['uEnergy','energy'],['uN','n'],['uW','w'],['uCell','cell'],['uRep','rep'],['uSnap','snap'],
     ['uShift','shift'],['uRim','rim'],['uRimW','rimW'],['uRelief','relief'],['uTone','tone']].forEach(([k,n])=>f1(U,k,+o[n]||0));
    const bg=o.bg||[1,1,1];gl.uniform3f(U.uBg,bg[0],bg[1],bg[2]);
    const pts=(o.points||[]).slice(0,8);f1(U,'uNP',pts.length);
    if(pts.length){const pc=new Float32Array(24),pp=new Float32Array(24);pts.forEach((p,i)=>{pc.set(p.ok,i*3);pp.set([p.x,p.y,p.r],i*3);});
      gl.uniform3fv(U['uPC[0]'],pc);gl.uniform3fv(U['uPP[0]'],pp);}
    gl.drawArrays(gl.TRIANGLES,0,3);
    /* the finish, onto the canvas */
    C=P.fin;U=C.U;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(C.p);
    bind(0,CF.t,U.uC);bind(2,maskT,U.uMask);maskUniforms(U,o);gl.uniform2f(U.uRes,W,H);f1(U,'uOver',+o.over||0);
    [['uKind','refract'],['uN','rn'],['uStr','rstr'],['uDisp','disp'],['uBevel','bevel'],['uGrain','grain'],['uSeed','seed'],['uAngle','angle'],['uShift','rshift']].forEach(([k,n])=>f1(U,k,+o[n]||0));
    gl.drawArrays(gl.TRIANGLES,0,3);
    return cv;}
  return{canvas:cv,setInk,setMask,setGradient,draw,get levels(){return LV.length;},get precision(){return (v2?'WebGL 2':'WebGL 1')+(HF?', half-float':', 8-bit');},lost:()=>gl.isContextLost()};
}
