// A painting that answers the hand. One small simulation runs behind every picture:
//   wind  - the pointer pushes air, and hair, grass and light follow it
//   paint - the pointer is a bristle brush that lays colour over the pencil drawing
//   water - the pointer touches a real height field, and the rings bounce off the boat
// Plain WebGL 2, no library. createStage returns null when the browser cannot run it.
const VERT = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const HEAD = `#version 300 es
precision highp float;
in vec2 v;out vec4 o;
float h1(vec2 x){x=fract(x*vec2(123.34,345.45));x+=dot(x,x+34.345);return fract(x.x*x.y);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 x){return n2(x)*.55+n2(x*2.1+7.)*.3+n2(x*4.3+3.)*.15;}
vec2 cover(vec2 uv,float box,vec2 img,vec2 foc){float ia=img.x/img.y;vec2 r=box>ia?vec2(1.,ia/box):vec2(box/ia,1.);vec2 q=clamp(foc-r*.5,vec2(0.),1.-r);return q+uv*r;}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float l=dot(d,d);return length(p-a-d*(l>0.?clamp(dot(p-a,d)/l,0.,1.):0.));}
`;

// v is bottom-up in every pass; pictures are read with y flipped
const SIM = {
  wind: `uniform sampler2D S;uniform vec2 px,P,Q,D;uniform float asp,on;
void main(){vec2 u=v-texture(S,v).xy*.012;
  vec4 s=texture(S,u)*.5+(texture(S,u+vec2(px.x,0.))+texture(S,u-vec2(px.x,0.))+texture(S,u+vec2(0.,px.y))+texture(S,u-vec2(0.,px.y)))*.125;
  s.xy*=.975;s.z*=.97;vec2 a=vec2(asp,1.);float d=seg(v*a,Q*a,P*a),g=exp(-d*d/.011)*on;
  s.xy=clamp(s.xy+D*g,-1.6,1.6);s.z=min(1.,s.z+g*.09);o=s;}`,
  paint: `uniform sampler2D S;uniform vec2 px,P,Q,D;uniform float asp,on,size,fade;
void main(){vec4 s=texture(S,v);vec2 a=vec2(asp,1.),p=v*a,dir=normalize(D*a+vec2(1e-5,0.)),nr=vec2(-dir.y,dir.x);
  float d=seg(p,Q*a,P*a),br=n2(vec2(dot(p,nr)*95.,dot(p,dir)*5.)),g=(1.-smoothstep(size*.55,size,d+(br-.35)*size*.75))*on;
  s.x=max(s.x*fade,g);s.y=max(s.y*.982,g*(.45+.55*br));s.z=mix(s.z,br,g);o=s;}`,
  water: `uniform sampler2D S,M;uniform vec2 px,P,Q,D,img,foc;uniform float asp,on,size,box;
void main(){float t=texture(S,v).y;vec2 a=vec2(asp,1.);
  float n=(texture(S,v+vec2(px.x,0.)).x+texture(S,v-vec2(px.x,0.)).x+texture(S,v+vec2(0.,px.y)).x+texture(S,v-vec2(0.,px.y)).x)*.5-t;
  n*=.982;float d=seg(v*a,Q*a,P*a);n-=on*exp(-d*d/(size*size));
  vec2 q=cover(vec2(v.x,1.-v.y),box,img,foc);n*=smoothstep(.1,.6,texture(M,q).r);
  o=vec4(clamp(n,-1.5,1.5),texture(S,v).x,0.,1.);}`,
};

const LOOK = {
  wind: `uniform sampler2D A,B,S;uniform vec2 iA,iB,fA,fB,L,tilt;uniform float rA,rB,F,time,asp,lit,calm;
vec3 pic(sampler2D t,vec2 uv,vec2 img,vec2 foc,float rad,float zoom){
  vec2 q=cover(vec2(uv.x,1.-uv.y),asp,img,foc);float ia=img.x/img.y,m=smoothstep(rad*.45,rad*1.7,length((q-foc)*vec2(ia,1.)));
  vec2 k=vec2(3.*ia,3.);float tt=time*(1.-calm);
  vec2 w=vec2(fbm(q*k+vec2(tt*.23,1.)),fbm(q*k+vec2(6.,tt*.18)))-.5;w+=.5*(vec2(n2(q*k*4.+tt*.9),n2(q*k*4.-tt*.8))-.5);
  vec2 g=texture(S,uv).xy;g*=.55+.9*n2(q*k*6.+tt);
  q+=w*.007*m*(1.-calm)-vec2(g.x,-g.y)*.018*m;
  q+=vec2(tilt.x,-tilt.y)*(.006+.016*m);q=(q-foc)*zoom+foc;
  return texture(t,clamp(q,.001,.999)).rgb;}
void main(){vec2 a=vec2(asp,1.);
  vec3 c=pic(A,v,iA,fA,rA,.965-.03*F);
  if(F>.0005){float far=length(max(L,1.-L)*a),d=length((v-L)*a)/far;
    float n=fbm(v*a*4.5+3.)*.34+n2(v*a*26.)*.07,e=F*1.62-.1-d-n;
    vec3 b=pic(B,v,iB,fB,rB,.935+.03*F);
    float rim=smoothstep(0.,.02,e)*(1.-smoothstep(.02,.13,e)),wet=smoothstep(-.12,0.,e)*step(e,0.);
    c=mix(c,vec3(.97,.94,.87),wet*.62*(.7+.3*n2(v*a*60.)));
    b=mix(b,b*b*1.15,rim*.85);c=mix(c,b,smoothstep(0.,.012,e));}
  // the light: brush texture is read as relief, so the paint itself catches it
  float ld=length((v-L)*a),glow=exp(-ld*ld*9.)*lit;
  float l0=dot(c,vec3(.3,.59,.11));vec2 gr=vec2(dFdx(l0),dFdy(l0))*9.;vec2 to=normalize(L-v+1e-4);
  c*=1.-.1*lit+glow*(.22+clamp(dot(gr,to),-.16,.32));c+=vec3(1.,.72,.34)*glow*.06;
  o=vec4(c+(h1(v*900.+0.)-.5)*.012,1.);}`,

  // two sheets of paper; the top one is turned over a cylinder that rolls across it
  paint: `uniform sampler2D A,B,S;uniform vec2 iA,iB,fA,fB,L,tilt;uniform float F,time,asp,lit,calm,pad,card,fill;
const float PI=3.14159;
vec2 sz;float bd;
float sk(sampler2D t,vec2 q){return dot(textureLod(t,q,1.).rgb,vec3(.3,.59,.11));}
vec3 pencil(sampler2D t,vec2 q){vec2 e=vec2(1./1150.,1./770.);
  float a=sk(t,q-e),b=sk(t,q+vec2(0.,-e.y)),c=sk(t,q+vec2(e.x,-e.y)),d=sk(t,q-vec2(e.x,0.)),f=sk(t,q+vec2(e.x,0.)),g=sk(t,q+vec2(-e.x,e.y)),h=sk(t,q+vec2(0.,e.y)),i=sk(t,q+e);
  float gx=c+2.*f+i-a-2.*d-g,gy=g+2.*h+i-a-2.*b-c,l=smoothstep(.07,.55,length(vec2(gx,gy)));
  float m=sk(t,q),ht=smoothstep(.35,.75,n2(vec2((q.x*1.5+q.y)*260.,(q.x-q.y)*18.)))*(1.-smoothstep(.12,.5,m))*.5;
  return mix(vec3(.972,.95,.895),vec3(.21,.17,.16),clamp(l*(.75+.4*n2(q*700.))+ht,0.,.95));}
// p in sheet units: x 0..sz.x, y 0..1, y down. k: how much of the sheet is already coloured
vec3 sheet(sampler2D t,vec2 p,vec2 img,vec2 foc,float k,vec4 s){
  vec3 paper=vec3(.985,.97,.93)-.035*n2(p*340.)-.02*n2(p*46.);
  vec2 inr=sz-2.*bd,u=(p-bd)/inr;
  if(bd>0.&&(u.x<0.||u.y<0.||u.x>1.||u.y>1.))return paper;
  vec2 q=cover(u,inr.x/inr.y,img,foc);vec3 c=textureLod(t,q,.0).rgb;
  if(card>.5){float m=smoothstep(.25,.55,s.x);return mix(c,pencil(t,q),m)*(1.-.22*m*(1.-smoothstep(.5,.8,s.x)));}
  // an unfinished gouache: strokes fill the middle and stop short of the edges
  vec2 w=u-.5;float row=floor(u.y*9.+.6*n2(vec2(u.x*3.,u.y*9.))),st=n2(vec2(u.x*5.+row*7.3,u.y*120.)),rg=h1(vec2(row,4.));
  float r=max(abs(w.x)*(1.82+.3*rg),abs(w.y)*1.86)+(st-.5)*.16,al=smoothstep(.0,.035,k*.76-r);
  float m=max(al,smoothstep(.2,.5,s.x));m=max(m,fill);
  vec3 dry=c*(.93+.14*st);vec3 x=mix(pencil(t,q),mix(dry,c,.6),m);
  x*=1.-.3*smoothstep(.02,.3,m)*(1.-smoothstep(.3,.98,m));
  x+=s.y*(.10+.5*pow(s.z,5.))*step(.2,s.x);return x;}
float box(vec2 p,vec2 c,vec2 b){vec2 d=abs(p-c)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){
  vec2 full=vec2(asp,1.),uv=vec2(v.x,1.-v.y);vec4 s=texture(S,v);
  if(card>.5){sz=full;bd=0.;o=vec4(sheet(A,uv*full,iA,fA,1.,s),1.);return;}
  float sc=1./(1.-2.*pad);sz=vec2((asp-2.*pad)*sc,1.);bd=.026;
  vec2 p=(uv*full-pad)*sc;vec4 c=vec4(0.);vec2 mid=sz*.5;
  float sh=box(p-vec2(-.012,.03),mid,mid-.02);c=vec4(.2,.07,.03,1.)*(.34*exp(-max(sh,0.)*26.));
  vec2 p3=p-vec2(-.026,.026),p2=p-vec2(-.013,.013);
  float a3=1.-smoothstep(0.,.0022,box(p3,mid,mid)),a2=1.-smoothstep(0.,.0022,box(p2,mid,mid));
  c=mix(c,vec4(vec3(.66,.06,.30)*(.96+.06*n2(p*200.)),1.),a3);c=mix(c,vec4(vec3(.96,.81,.55)*(.96+.06*n2(p*200.)),1.),a2);
  float in0=1.-smoothstep(0.,.0022,box(p,mid,mid));
  if(F<.0005){c=mix(c,vec4(sheet(A,p,iA,fA,1.,s),1.),in0);}
  else{
    c=mix(c,vec4(sheet(B,p,iB,fB,smoothstep(.42,1.,F),vec4(0.)),1.),in0);
    vec2 dr=normalize(vec2(1.,.62));float R=.13,mx=dot(sz,dr),pos=mix(mx,-PI*R-.12,F),x=dot(p,dr)-pos;
    float gone=1.-smoothstep(.86,1.,F);
    float shd=in0*exp(-max(x-R*.6,0.)*9.)*step(0.,x)*.5*gone;c.rgb*=1.-shd;
    if(x<=0.){c=mix(c,vec4(sheet(A,p,iA,fA,1.,s),1.),in0);c.rgb*=1.-.35*exp(x*16.)*in0*gone;}
    else if(x<R){vec2 f=p+dr*(asin(x/R)*R-x);float i=1.-smoothstep(0.,.002,box(f,mid,mid));vec3 k=sheet(A,f,iA,fA,1.,vec4(0.));k*=1.-.45*pow(x/R,2.);c=mix(c,vec4(k,1.),i);}
    float ub=x<0.?PI*R-x:(PI-asin(min(x/R,1.)))*R;
    if(x<R){vec2 f=p+dr*(ub-x);float i=(1.-smoothstep(0.,.002,box(f,mid,mid)))*gone;
      vec3 k=vec3(.95,.925,.87)-.04*n2(f*300.);vec2 fu=(f-bd)/(sz-2.*bd);if(fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.)k=mix(k,k*textureLod(A,cover(fu,(sz.x-2.*bd)/(1.-2.*bd),iA,fA),4.).rgb,.22);
      float b=x<0.?1.-.16*exp(x*9.):.84+.3*sin((x/R)*PI)-.38*pow(x/R,3.);c=mix(c,vec4(k*b,1.),i);}
  }
  float beam=(p.x/sz.x+p.y*.55-.75-tilt.x*1.5+tilt.y*.8)*3.2;float gl=exp(-beam*beam);c.rgb+=gl*.055*in0*c.a*lit;
  o=c;}`,

  water: `uniform sampler2D A,B,S,M,N;uniform vec2 iA,iB,fA,fB,L,tilt,px;uniform vec3 sunA,sunB;uniform float F,time,asp,lit,calm,card;
vec3 pic(sampler2D t,sampler2D mk,vec2 uv,vec2 img,vec2 foc,vec3 sun,vec2 n,float zoom){
  vec2 q=cover(vec2(uv.x,1.-uv.y),asp,img,foc);q=(q-foc)*zoom+foc+vec2(tilt.x,-tilt.y)*.012;q=clamp(q,.001,.999);
  float w=texture(mk,q).r,tt=time*(1.-calm),near=smoothstep(.35,1.,q.y);
  // swell: long flat waves that get bigger towards the viewer
  vec2 k=vec2(7.,46.-22.*near);float s1=n2(q*k+vec2(tt*.35,tt*1.1)),s2=n2(q*k*1.9+vec2(-tt*.5,tt*1.5));
  vec2 sw=vec2(s1-s2,(s1+s2-1.)*.4)*(.0045+.012*near);
  vec2 air=(vec2(fbm(q*5.+tt*.2),fbm(q*5.-tt*.17+4.))-.5)*.006*(1.-w)*smoothstep(.1,.32,length((q-foc)*vec2(1.5,1.)))*(1.-calm);
  vec2 r=q+air+(sw*(1.-calm)+vec2(n.x,-n.y)*.11)*w;r=mix(q+air,r,smoothstep(.0,.5,texture(mk,clamp(r,.001,.999)).r));
  vec3 c=texture(t,clamp(r,.001,.999)).rgb;
  float sl=n.y*.9+n.x*.45;c*=1.+clamp(sl*1.5,-.35,.5)*w;
  vec3 nn=normalize(vec3(-n*7.-vec2(sw.x,sw.y)*30.,1.));float sp=pow(max(dot(nn,normalize(vec3(.28,.42,.86))),0.),70.);
  c+=sun*(sp*smoothstep(.015,.09,length(n))*.9)*w;
  float crest=smoothstep(.64,.93,s1*.65+s2*.35);
  float sunlight=smoothstep(.50,.94,dot(c,vec3(.54,.36,.1)));
  c+=sun*crest*sunlight*(.12+.38*near)*w*(1.-calm);
  float gl=smoothstep(.83,.97,n2(vec2(q.x*70.,q.y*190.)+vec2(tt*.8,tt*2.2)))*smoothstep(.3,.75,dot(c,vec3(.4,.45,.15)));c+=sun*gl*.42*w*(1.-calm);
  return c;}
void main(){
  vec2 n=vec2(texture(S,v-vec2(px.x,0.)).x-texture(S,v+vec2(px.x,0.)).x,texture(S,v-vec2(0.,px.y)).x-texture(S,v+vec2(0.,px.y)).x);
  vec3 c=pic(A,M,v,iA,fA,sunA,n,.96);
  if(F>.0005){float tt=time*(1.-calm),y=v.y,fr=F*1.42-.17+.045*sin(v.x*6.+tt*1.3)+.02*sin(v.x*15.-tt*2.1)+.012*n2(vec2(v.x*40.,tt*2.));
    float d=fr-y,act=1.-smoothstep(.82,1.,F),e=exp(-max(d,0.)*6.)*act;
    vec2 uv=v+vec2(sin(y*38.+tt*4.),cos(v.x*26.+tt*3.))*.016*e;
    vec3 b=pic(B,N,clamp(uv,0.,1.),iB,fB,sunB,n,.96);
    b=mix(b,vec3(.10,.42,.46)*(.55+b),exp(-max(d,0.)*9.)*act*.8);
    float cau=pow(1.-abs(2.*fbm(v*vec2(asp*.7,1.9)*9.+vec2(tt*.5,tt*.9))-1.),9.);b+=vec3(.75,.95,.9)*cau*e*.34;
    float fo=smoothstep(.0,.006,d)*(1.-smoothstep(.012,.075,d+.05*n2(v*vec2(asp,1.)*34.-vec2(0.,tt*1.6))));
    c*=1.-.3*smoothstep(-.06,0.,d)*step(d,0.);c=mix(c,b,smoothstep(-.001,.002,d));c=mix(c,vec3(1.,.985,.95),fo*.92*smoothstep(0.,.06,F));}
  c+=vec3(1.,.82,.5)*exp(-dot((v-L)*vec2(asp,1.),(v-L)*vec2(asp,1.))*14.)*lit*.07;
  float al=1.;if(card<.5){float tt=time*(1.-calm),e=.035+.014*sin(v.x*8.+tt*1.1)+.008*sin(v.x*17.-tt*1.7);al=smoothstep(e,e+.004,v.y);c=mix(c,vec3(1.,.99,.96),(1.-smoothstep(e+.004,e+.022,v.y))*.75);}
  o=vec4(c*al,al);}`,
};

const soft = (polys) => { // shoreline mask, drawn once per picture and blurred
  const c = document.createElement('canvas'); c.width = 384; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 384, 256); g.fillStyle = '#fff'; g.filter = 'blur(3px)';
  for (const p of polys || []) { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * 3.84, y * 2.56)); g.closePath(); g.fill(); }
  return c; };

export function createStage(canvas, shots, { mode, card = false, pad = 0 } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
  const prog = (fs) => { const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, HEAD + fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(x)); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u }; };
  const sim = prog(SIM[mode]), look = prog(LOOK[mode]); if (!sim || !look) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (min, src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t; };
  const pics = shots.map(() => null), waits = shots.map(() => null), used = [];
  const load = (i) => waits[i] || (waits[i] = new Promise((ok) => { const im = new Image(); im.decoding = 'async'; im.src = shots[i].img;
    im.decode().then(() => { const t = texture(gl.LINEAR_MIPMAP_LINEAR, im); gl.generateMipmap(gl.TEXTURE_2D);
      pics[i] = { t, size: [im.naturalWidth, im.naturalHeight], mask: mode === 'water' ? texture(gl.LINEAR, soft(shots[i].water)) : null };
      used.push(i); if (used.length > 8) { const k = used.shift(); if (pics[k] && k !== i) { gl.deleteTexture(pics[k].t); if (pics[k].mask) gl.deleteTexture(pics[k].mask); pics[k] = waits[k] = null; } }
      ok(true); }).catch(() => ok(false)); }));

  let W = 0, H = 0, sw = 0, sh = 0, fbo = [], cur = 0, scale = 1, slow = 0;
  function clear() { for (const f of fbo) { gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 1.6) * scale; W = canvas.width = Math.round(w * d); H = canvas.height = Math.round(h * d);
    const n = mode === 'paint' ? 560 : 300, a = w / h, nw = Math.round(a > 1 ? n : n * a), nh = Math.round(a > 1 ? n / a : n);
    if (nw === sw && nh === sh) return; sw = nw; sh = nh; for (const f of fbo) { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t); }
    fbo = [0, 1].map(() => { const t = texture(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sw, sh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; }); clear(); }
  const bind = (unit, t, loc) => { if (!loc) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
  const hand = { x: .5, y: .5, lx: .5, ly: .5, on: 0, lit: 0, want: 0 }, taps = [];
  const foc = (i) => shots[i].focus || [.5, .4];
  function step(a, P, Q, on, size) { const U = sim.u, to = fbo[1 - cur], pic = pics[a]; gl.useProgram(sim.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, sw, sh); gl.disable(gl.BLEND);
    bind(0, fbo[cur].t, U.S); gl.uniform2f(U.px, 1 / sw, 1 / sh); gl.uniform2f(U.P, P[0], P[1]); gl.uniform2f(U.Q, Q[0], Q[1]);
    gl.uniform2f(U.D, mode === 'wind' ? (P[0] - Q[0]) * 16 : P[0] - Q[0], mode === 'wind' ? (P[1] - Q[1]) * 16 : P[1] - Q[1]); gl.uniform1f(U.asp, W / H); gl.uniform1f(U.on, on);
    if (U.size) gl.uniform1f(U.size, size); if (U.fade) gl.uniform1f(U.fade, card ? .9905 : 1);
    if (mode === 'water') { bind(1, pic.mask, U.M); gl.uniform2f(U.img, ...pic.size); gl.uniform2f(U.foc, ...foc(a)); gl.uniform1f(U.box, W / H); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cur = 1 - cur; }

  let base = -1, last = 0, owed = 0;
  const api = {
    load, clear, resize,
    get ready() { return (i) => !!pics[i]; },
    // pointer in canvas fractions, y down. press = strength of the touch
    move(x, y, press = 1) { hand.x = x; hand.y = 1 - y; hand.on = Math.max(hand.on, press); hand.want = 1; },
    jump(x, y) { hand.x = hand.lx = x; hand.y = hand.ly = 1 - y; },
    leave() { hand.want = 0; },
    tap(x, y, f = .9) { taps.push([x, 1 - y, f]); },
    // position 2.4 = picture 2, forty percent of the way to picture 3. Returns false while a picture is still loading.
    draw(position, time, { still = false, tilt = [0, 0], fill = 0 } = {}) {
      const a = Math.min(shots.length - 1, Math.floor(position)), f = position - a, b = Math.min(shots.length - 1, a + 1);
      if (!pics[a]) { load(a); return false; } if (f > .0005 && !pics[b]) load(b);
      if (!W) resize(); if (!W) return false;
      if (!still && !card) { const dt = time - last; slow = dt > .027 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && scale > .55) { scale -= .15; slow = 0; resize(); } }
      owed = Math.min(2.2, owed + Math.max(0, time - last) * 60); last = time;
      if (a !== base) { base = a; if (mode !== 'wind') clear(); }
      if (!still) hand.lit += (hand.want - hand.lit) * .06;
      // the simulation always runs at sixty steps a second, whatever the screen does
      for (; !still && owed >= 1; owed--) {
        const P = [hand.x, hand.y], Q = [hand.lx, hand.ly];
        if (mode === 'water') { const mv = Math.hypot(P[0] - Q[0], P[1] - Q[1]), t = taps.shift();
          step(a, P, Q, hand.on * Math.min(.3, .05 + mv * 5) * (mv > .0006 ? 1 : 0), .013);
          if (t) step(a, t, t, t[2], .018); else step(a, P, P, 0, .01); }
        else step(a, P, Q, hand.on, card ? .13 : .085);
        hand.lx = hand.x; hand.ly = hand.y; hand.on = 0; }
      const U = look.u, A = pics[a], B = pics[b] || A; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(look.p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      bind(0, A.t, U.A); bind(1, B.t, U.B); bind(2, fbo[cur].t, U.S); bind(3, A.mask, U.M); bind(4, B.mask, U.N);
      const set = (n, ...v) => U[n] && gl['uniform' + v.length + 'f'](U[n], ...v);
      set('iA', ...A.size); set('iB', ...B.size); set('fA', ...foc(a)); set('fB', ...foc(b)); set('rA', shots[a].rad || .2); set('rB', shots[b].rad || .2);
      set('sunA', ...(shots[a].sun || [1, .85, .6])); set('sunB', ...(shots[b].sun || [1, .85, .6])); set('px', 1 / sw, 1 / sh);
      set('L', hand.x, hand.y); set('tilt', tilt[0], tilt[1]); set('F', pics[b] ? f : 0); set('time', time % 600); set('asp', W / H); set('lit', still ? 0 : hand.lit); set('calm', still ? 1 : 0); set('pad', pad); set('card', card ? 1 : 0); set('fill', fill);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
    },
  };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.style.display = 'none'; api.lost = true; });
  return api;
}
