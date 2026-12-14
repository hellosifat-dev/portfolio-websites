// A full-bleed picture that breathes: wind in everything but the face, depth under the pointer,
// and a change of picture that arrives in bands. Plain WebGL, no library.
const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D A,B;
uniform vec2 res,aA,aB,fA,fB,mouse;
uniform float rA,rB,T,time,bands,mode,wind,split,flash,reduce;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=h(i.x+i.y*57.),b=h(i.x+1.+i.y*57.),c=h(i.x+(i.y+1.)*57.),d=h(i.x+1.+(i.y+1.)*57.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 x){return n2(x)*.6+n2(x*2.1+7.)*.3+n2(x*4.3+3.)*.1;}
// cover-fit: keep the focus point in view
vec2 cover(vec2 uv,vec2 img,vec2 foc){
  float ca=res.x/res.y,ia=img.x/img.y;vec2 r=vec2(1.);
  if(ca>ia)r.y=ia/ca;else r.x=ca/ia;
  vec2 o=clamp(foc-r*.5,vec2(0.),1.-r);
  return o+vec2(uv.x,1.-uv.y)*r;
}
vec3 live(sampler2D t,vec2 uv,vec2 img,vec2 foc,float rad,float seed){
  vec2 q=cover(uv,img,foc);
  float ia=img.x/img.y;
  float d=length((q-foc)*vec2(ia,1.));
  float m=smoothstep(rad*.55,rad*1.9,d);
  float tt=time*(1.-reduce);
  vec2 w=vec2(fbm(q*vec2(3.*ia,3.)+vec2(tt*.22,seed)),fbm(q*vec2(3.*ia,3.)+vec2(seed+5.,tt*.17)))-.5;
  w+=.35*(vec2(fbm(q*vec2(9.*ia,9.)+tt*.5),fbm(q*vec2(9.*ia,9.)-tt*.45))-.5);
  q+=w*.012*wind*m;
  q+=mouse*(.004+.016*m)*vec2(1./ia,1.);
  q=(q-foc)*(1.-.012-.006*sin(tt*.5+seed))+foc;
  vec3 c=texture2D(t,clamp(q,0.,1.)).rgb;
  float dap=fbm(q*vec2(4.*ia,4.)+vec2(tt*.12,-tt*.07));
  c*=.94+.14*dap*m+.03*sin(tt*.8);
  return c;
}
vec3 sketch(sampler2D t,vec2 uv,vec2 img,vec2 foc){
  vec2 q=cover(uv,img,foc);vec2 px=1.4/res;float g[9];
  for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec3 s=texture2D(t,q+vec2(float(i-1),float(j-1))*px).rgb;g[j*3+i]=dot(s,vec3(.3,.59,.11));}
  float gx=g[2]+2.*g[5]+g[8]-g[0]-2.*g[3]-g[6],gy=g[6]+2.*g[7]+g[8]-g[0]-2.*g[1]-g[2];
  float e=smoothstep(.08,.5,length(vec2(gx,gy)));
  float hatch=step(.5,fract((uv.x+uv.y)*res.y*.22))*smoothstep(.55,.2,g[4])*.22;
  float grain=n2(uv*res*.7)*.06;
  vec3 paper=vec3(.965,.94,.885)-grain;
  return mix(paper,vec3(.16,.13,.12),clamp(e+hatch,0.,1.));
}
void main(){
  vec2 uv=v;vec3 a,b;float k=0.,edge=0.;
  if(mode<.5){ // horizontal bands, alternating sides
    float bi=floor((1.-uv.y)*bands);float dl=h(bi+3.)*.38;float t=clamp((T-dl)/.62,0.,1.);t=t*t*(3.-2.*t);
    float dir=mod(bi,2.)<.5?1.:-1.;float x=dir>0.?uv.x:1.-uv.x;
    k=step(x,t);edge=smoothstep(.012,0.,abs(x-t))*step(.001,t)*step(t,.999);
    a=live(A,uv+vec2(dir*t*.05,0.),aA,fA,rA,1.);
    b=live(B,uv-vec2(dir*(1.-t)*.09,0.),aB,fB,rB,2.);
  }else{ // vertical slits with a colour split
    float bi=floor(uv.x*bands);float dl=h(bi+9.)*.45;float t=clamp((T-dl)/.55,0.,1.);t=t*t*(3.-2.*t);
    float dir=mod(bi,2.)<.5?1.:-1.;float y=dir>0.?uv.y:1.-uv.y;
    k=step(y,t);edge=smoothstep(.02,0.,abs(y-t))*step(.001,t)*step(t,.999);
    float s=.012*sin(t*3.1416);
    a=live(A,uv+vec2(0.,dir*t*.06),aA,fA,rA,1.);
    b=vec3(live(B,uv+vec2(s,-dir*(1.-t)*.1),aB,fB,rB,2.).r,live(B,uv-vec2(0.,dir*(1.-t)*.1),aB,fB,rB,2.).g,live(B,uv-vec2(s,dir*(1.-t)*.1),aB,fB,rB,2.).b);
  }
  vec3 c=mix(a,b,k);
  c+=edge*flash;
  if(split>-.5&&uv.x<split){c=mix(sketch(A,uv,aA,fA),sketch(B,uv,aB,fB),k);}
  c+=(h(uv.x*311.+uv.y*173.+floor(time*24.)*7.)-.5)*.028;
  float vg=smoothstep(1.25,.45,length((uv-.5)*vec2(1.,1.15)));
  c*=mix(.82,1.,vg);
  gl_FragColor=vec4(c,1.);
}`;

export function createStage(canvas, looks, opt = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gl;
  try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) {
    // Keep the current artwork and the comparison slider usable without WebGL.
    const paint = (i) => {
      const { img, focus: [x,y] } = looks[i];
      canvas.style.background = 'url(' + img + ') ' + (x*100) + '% ' + (y*100) + '% / cover';
      if (canvas.id === 'sketch') canvas.parentElement.style.background = canvas.style.background;
    };
    return { async start(i = 0) { paint(i); }, set: paint, pointer() {},
      split(x) {
        canvas.style.filter = 'grayscale(1) contrast(1.35) brightness(1.15)';
        canvas.style.clipPath = 'inset(0 ' + ((1-x)*100) + '% 0 0)';
      }
    };
  }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['A', 'B', 'res', 'aA', 'aB', 'fA', 'fB', 'mouse', 'rA', 'rB', 'T', 'time', 'bands', 'mode', 'wind', 'split', 'flash', 'reduce']) U[n] = gl.getUniformLocation(pr, n);

  const tex = looks.map(() => null), size = looks.map(() => [21, 9]), media = looks.map(() => null);
  const mk = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 16, 14, 255])); return t; };
  const blank = mk();
  const load = (i) => new Promise((ok) => {
    if (tex[i] || i < 0 || i >= looks.length) return ok();
    tex[i] = mk();
    const L = looks[i];
    const still = () => { const im = new Image(); im.decoding = 'async';
      im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); size[i] = [im.naturalWidth, im.naturalHeight]; dirty = true; ok(); };
      im.onerror = () => ok(); im.src = L.src || L.img; };
    if (L.video && !reduce) { const vd = document.createElement('video'); vd.muted = true; vd.loop = true; vd.playsInline = true; vd.preload = 'auto';
      vd.oncanplay = () => { if (media[i]) return; media[i] = vd; size[i] = [vd.videoWidth, vd.videoHeight]; ok(); };
      vd.onerror = still; vd.src = L.video; } else still();
  });

  let a = 0, b = 0, T = 0, t0 = 0, dur = 1100, running = false, visible = true, dirty = true, raf = 0, split = -1, mx = 0, my = 0, tx = 0, ty = 0, queued = null;
  const dprCap = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75);
  let scale = 1, slow = 0;
  function resize() { const w = canvas.clientWidth, hh = canvas.clientHeight, d = dprCap() * scale;
    const W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(hh * d));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); dirty = true; } }
  new ResizeObserver(() => { resize(); kick(); }).observe(canvas); resize();

  function draw(now) {
    const L1 = looks[a], L2 = looks[b];
    for (const i of [a, b]) if (media[i] && media[i].readyState >= 2) { gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, media[i]); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[a] || blank); gl.uniform1i(U.A, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[b] || blank); gl.uniform1i(U.B, 1);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2f(U.aA, size[a][0], size[a][1]); gl.uniform2f(U.aB, size[b][0], size[b][1]);
    gl.uniform2f(U.fA, L1.focus[0], L1.focus[1]); gl.uniform2f(U.fB, L2.focus[0], L2.focus[1]);
    gl.uniform1f(U.rA, L1.rad || .2); gl.uniform1f(U.rB, L2.rad || .2);
    gl.uniform2f(U.mouse, mx, my); gl.uniform1f(U.T, T); gl.uniform1f(U.time, now / 1000);
    gl.uniform1f(U.bands, opt.bands || 7); gl.uniform1f(U.mode, opt.mode === 'slits' ? 1 : 0);
    gl.uniform1f(U.wind, media[b] ? 0 : (opt.wind ?? 1)); gl.uniform1f(U.split, split); gl.uniform1f(U.flash, opt.flash ?? .55);
    gl.uniform1f(U.reduce, reduce ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  let last = 0;
  function frame(now) {
    raf = 0; if (!running || !visible) return;
    if (last) { const dt = now - last; if (dt > 26) slow++; else slow = Math.max(0, slow - 1);
      if (slow > 50 && scale > .6) { scale -= .15; slow = 0; resize(); } }
    last = now;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    if (a !== b) { T = Math.min(1, (now - t0) / dur); if (T >= 1) { a = b; T = 0; if (queued !== null) { const q = queued; queued = null; api.set(q); } api.onsettle && api.onsettle(a); } }
    draw(now);
    if (!reduce || a !== b || dirty) { dirty = false; raf = requestAnimationFrame(frame); }
  }
  const kick = () => { if (!raf && running && visible) { last = 0; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; for (const m of media) if (m) visible ? m.play().catch(() => {}) : m.pause(); kick(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { running = !document.hidden && started; kick(); });
  let started = false;

  const api = {
    get index() { return b; },
    async start(i = 0) { a = b = i; await load(i); started = running = true; if (media[i]) media[i].play().catch(() => {}); kick(); load(i + 1); },
    set(i, instant) {
      if (i === b) { queued = null; return; } if (a !== b) { queued = i; return; }
      load(i).then(() => { if (media[i]) media[i].play().catch(() => {}); if (instant || reduce) { a = b = i; T = 0; dirty = true; kick(); api.onsettle && api.onsettle(i); return; }
        b = i; T = 0; t0 = performance.now(); kick(); load(i + 1); load(i - 1); });
    },
    pointer(x, y) { tx = x; ty = y; kick(); },
    split(x) { split = x; dirty = true; kick(); },
    still() { dirty = true; kick(); },
    preload: load, onsettle: null,
  };
  return api;
}
