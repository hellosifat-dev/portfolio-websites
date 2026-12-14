// The disc: a plate of wet paint on a loudspeaker. Sound leaves the middle and travels outwards,
// so the surface is always the last two seconds of music. It can also carry drops of other paints
// (the sequencer), take a new colour from any point, and be turned by hand.
const N = 256, RATE = 110; // history samples, samples per second
const V = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec2 a; uniform mat4 uVP; uniform sampler2D uH; uniform float uHead,uSpan,uTime,uPetals; uniform vec4 uTouch[6]; out vec3 vP; out float vU;
#HEIGHT
void main(){ float u=a.x; float r=min(u,1.); vec2 d=vec2(cos(a.y),sin(a.y)); float k=max(0.,u-1.); vec2 p=d*(r+sin(min(k*5.,1.)*1.57)*.035); float y=height(d*r)-k*.55*step(0.,k); vP=vec3(p.x,y,p.y); vU=u; gl_Position=uVP*vec4(vP,1.); }`;
const HEIGHT = `
uniform float uSpin,uCells; uniform int uTouches; uniform sampler2D uC;
// the drop under this point: how full, how lit, distance from its middle (1 = edge), ring number
vec4 cell(vec2 p){ float r=length(p), k=floor((r-.2)/.2); if(k<0.||k>3.||uCells<.01) return vec4(0.,0.,9.,0.); float n=k<1.5?8.:16., rc=.3+k*.2, a=atan(p.x,-p.y)/6.2831853*n, i=floor(a+.5), w=min(.088,3.14159*rc/n*.86);
 vec2 q=vec2((a-i)*6.2831853/n*rc,r-rc)/vec2(w,.088); vec4 c=texelFetch(uC,ivec2(int(mod(i,n)*16./n+.5),int(k)),0); return vec4(c.r,c.g,length(q),k); }
float height(vec2 p){ float r=length(p), an=atan(p.y,p.x)+uSpin; vec4 s=texture(uH,vec2((uHead-.5-r*uSpan)/${N}.,.5));
 float h=s.x*.15*(1.-.5*r)+s.y*.085*cos(an*uPetals+s.w)*smoothstep(.02,.3,r)*(1.-.25*r)+s.z*.012*cos(an*uPetals*4.-s.w)*smoothstep(.2,.55,r);
 h+=.007*sin(r*9.-uTime*1.3)+.006*cos(an*uPetals+uTime*.4)*r;
 for(int i=0;i<uTouches;i++){ float t=uTime-uTouch[i].z; if(uTouch[i].w>0.&&t<2.4){ float q=length(p-uTouch[i].xy); h+=uTouch[i].w*.075*sin((q-t*.75)*26.)*exp(-abs(q-t*.75)*7.)*exp(-t*1.7); } }
 if(uCells>.01){ vec4 c=cell(p); h*=1.-.62*uCells; float e=max(0.,1.-c.z*c.z); h+=uCells*(c.x*(.05+.05*c.y)*sqrt(e)-(1.-c.x)*.012*smoothstep(1.,.7,c.z)); }
 return h*(1.-smoothstep(.86,1.,r))+.028*(smoothstep(.84,.95,r)-smoothstep(.95,1.,r)); }`;
const LIGHT = `
float box(vec2 q,vec2 c,vec2 s,float b){ vec2 d=abs(q-c)-s; return (1.-smoothstep(0.,b,d.x))*(1.-smoothstep(0.,b,d.y)); }
vec3 shade(vec3 P,vec3 n,vec3 paint,vec3 bg,vec3 eye,float deep){ vec3 v=normalize(eye-P), r=reflect(-v,n); float f=.035+.965*pow(1.-max(dot(n,v),0.),5.); vec2 q=r.xz/max(r.y,.08);
 float soft=box(q,vec2(-.9,-1.5),vec2(.5,.45),.3)*.95+box(q,vec2(.75,-1.1),vec2(.1,.95),.05)*.9+box(q,vec2(1.15,-1.1),vec2(.05,.95),.05)*.6+box(q,vec2(-.2,1.6),vec2(1.3,.12),.2)*.35; soft*=1.-.75*box(q,vec2(-.9,-1.5),vec2(.012,.5),.02)-.75*box(q,vec2(-.9,-1.46),vec2(.55,.012),.02); soft*=step(.02,r.y);
 vec3 L=normalize(vec3(-.5,.9,-.35)); float d=max(dot(n,L),0.), w=dot(n,L)*.5+.5;
 vec3 c=paint*(.34+.78*d)+paint*paint*.22*w; c*=mix(.62,1.12,smoothstep(-.05,.09,deep));
 c+=bg*f*.75+vec3(1.)*soft*(.34+f*1.2); float s=pow(max(dot(r,L),0.),240.); return c+s*1.1; }`;
const F = `#version 300 es
precision highp float; precision highp int; in vec3 vP; in float vU; uniform sampler2D uH; uniform float uHead,uSpan,uTime,uPetals; uniform vec4 uTouch[6]; uniform vec3 uPaint,uPaint2,uBg,uEye,uRing[4]; uniform vec4 uWipe; out vec4 o;
#HEIGHT
#LIGHT
void main(){ vec3 n; vec2 p=vP.xz; float e=.0035; float h=0.; if(vU<=1.){ h=height(p); n=normalize(vec3(height(p-vec2(e,0.))-height(p+vec2(e,0.)),2.*e,height(p-vec2(0.,e))-height(p+vec2(0.,e)))); } else { float k=min((vU-1.)*5.,1.); n=normalize(vec3(p.x,cos(k*1.57)*1.1,p.y)); }
 vec3 paint=uPaint; vec4 c0=cell(p); if(vU<=1.) paint=mix(paint,uRing[int(c0.w)],uCells*c0.x*smoothstep(1.02,.94,c0.z));
 if(uWipe.w>0.){ vec2 q=p-uWipe.xy; float a=atan(q.y,q.x), d=uWipe.z*(1.+.07*sin(a*5.+uTime)+.05*sin(a*9.-uTime*2.))-length(q); paint=mix(paint,uPaint2,smoothstep(-.012,.012,d)); n=normalize(n+vec3(q.x,0.,q.y)/max(length(q),.05)*exp(-abs(d)*26.)*.9); }
 float an=atan(p.y,p.x)+uSpin; vec2 t=vec2(cos(an),sin(an))*length(p); float sw=sin(t.x*21.+3.*sin(t.y*13.+h*30.))*sin(t.y*17.+3.*sin(t.x*11.-h*26.)); paint*=1.+.07*sw; vec2 g=floor(t*34.), f=fract(t*34.)-.5; float q=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5); vec2 cc=(vec2(fract(q*57.),fract(q*91.))-.5)*.5; float bb=step(.972,q)*smoothstep(.17,.1,length(f-cc)); if(vU<=1.&&bb>0.) n=normalize(n+vec3((f-cc).x,0.,(f-cc).y)*bb*5.); n=normalize(n+vec3(sin(t.x*61.+t.y*23.),0.,sin(t.y*53.-t.x*29.))*.006);
 vec3 c=shade(vP,n,paint,uBg,uEye,vU<=1.?h:-.02-(vU-1.)*.2); o=vec4(pow(c,vec3(.4545)),1.); }`;
const SV = `#version 300 es
precision highp float; layout(location=0) in vec2 a; uniform mat4 uVP; out vec2 p; void main(){ p=a*2.4; gl_Position=uVP*vec4(p.x,-.205,p.y,1.); }`;
const SF = `#version 300 es
precision highp float; in vec2 p; uniform vec3 uDark; uniform float uLow; out vec4 o; void main(){ float d=length(p-vec2(.2,.16)), e=length(p-vec2(.05,.04)); float a=max((1.-smoothstep(.86,1.46,d))*.56,(1.-smoothstep(.95,1.16,e))*.72); o=vec4(uDark*a,a); }`;
const DV = `#version 300 es
precision highp float; layout(location=0) in vec3 a; layout(location=1) in vec4 i; uniform mat4 uVP; out vec3 vP,vN; void main(){ vN=a; vP=a*i.w+i.xyz; gl_Position=uVP*vec4(vP,1.); }`;
const DF = `#version 300 es
precision highp float; in vec3 vP,vN; uniform vec3 uPaint,uBg,uEye; out vec4 o;
#LIGHT
void main(){ o=vec4(pow(shade(vP,normalize(vN),uPaint,uBg,uEye,.05),vec3(.4545)),1.); }`;
// The plate itself: enamelled steel. Cream inside, a dark lip dipped by hand, chips down to the iron where it has been knocked.
const EV = `#version 300 es
precision highp float; layout(location=0) in vec3 a; layout(location=1) in vec3 b; uniform mat4 uVP; out vec3 vP,vN; void main(){ vP=a; vN=b; gl_Position=uVP*vec4(a,1.); }`;
const EF = `#version 300 es
precision highp float; in vec3 vP,vN; uniform vec3 uPaint,uBg,uEye; uniform float uSpin; out vec4 o;
#LIGHT
float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(vP.xz), an=atan(vP.z,vP.x)+uSpin; vec3 n=normalize(vN); if(dot(n,uEye-vP)<0.) n=-n; vec2 t=vec2(cos(an),sin(an))*r; float out_=step(vN.y,-.02);
 float big=ns(t*9.+3.), fine=ns(t*70.); vec3 cream=vec3(.86,.83,.74)*(.95+.07*big), dark=vec3(.006,.05,.038);
 float dip=r-1.083-.005*sin(an*3.+1.)-.006*ns(vec2(cos(an),sin(an))*8.)+.002; vec3 c=mix(cream,dark,max(out_,smoothstep(-.0025,.0025,dip)));
 vec2 ring=vec2(cos(an),sin(an)); float ch=ns(ring*7.+20.)*.62+ns(t*46.)*.38, lip=smoothstep(.055,.0,abs(r-1.118)); float chip=smoothstep(.655,.67,ch*(.6+.47*lip)), halo=smoothstep(.6,.67,ch*(.6+.47*lip))-chip;
 float sp=smoothstep(.93,.96,ns(t*58.+9.))*(1.-out_); c=mix(c,uPaint*.9,smoothstep(.9,.915,ns(t*26.+51.))*(1.-out_)*.95); c=mix(c,vec3(.2,.17,.12),sp*.35); n=normalize(n+vec3(ns(t*34.)-.5,0.,ns(t*34.+7.)-.5)*.09+vec3(fine-.5,0.,ns(t*70.+5.)-.5)*.02);
 vec3 iron=mix(vec3(.035,.028,.026),vec3(.17,.06,.022),fine*big*1.3); c=mix(c,c*vec3(.62,.45,.33),halo*.7);
 c=mix(c,c*uPaint*1.5+uPaint*.1,(1.-smoothstep(1.,1.075,r))*(1.-out_)*.75); float ao=mix(1.,.5+.5*smoothstep(1.015,1.08,r),1.-out_)*mix(1.,.55+.45*smoothstep(-.2,-.05,vP.y),out_);
 vec3 col=shade(vP,n,c*ao,uBg,uEye,.04); col=mix(col,iron*(.5+.9*max(dot(n,normalize(vec3(-.5,.9,-.35))),0.)),chip); o=vec4(pow(col,vec3(.4545)),1.); }`;
export const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const RINGS = ['#ff4a1f', '#ff7fbb', '#ffcf2e', '#2f6bff'].flatMap(lin); // kick, clap, hat, bell, from the middle out
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export class Disc {
  // view: { tilt (radians above the floor), dist, fov, x, y } moves the disc inside the picture
  constructor(canvas, { view = {}, max = innerWidth < 820 ? 1.5 : 1.75, shadow = true } = {}) {
    this.canvas = canvas; this.max = max; this.shadow = shadow; this.view = { tilt: .72, dist: 4.4, fov: .55, x: 0, y: 0, ...view };
    this.hist = new Float32Array(N * 4); this.head = 0; this.acc = 0; this.lv = [0, 0, 0]; this.turn = 0; this.time = 0; this.drops = []; this.touch = Array.from({ length: 6 }, () => [0, 0, -9, 0]); this.ti = 0; this.petals = 6; this.spin = 0; this.cells = 0; this.cell = new Float32Array(256); this.wipe = [0, 0, 0, 0]; this.q = 1; this.paint = [1, .1, .02]; this.bg = [1, .4, .6];
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl');
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s.replace('#HEIGHT', HEIGHT).replace('#LIGHT', LIGHT)); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= gl.getUniformLocation(p, n) }; };
    this.P = prog(V, F); this.S = prog(SV, SF); this.D = prog(DV, DF); this.E = prog(EV, EF);
    // a round grid, plus a wall that rolls over the edge
    const small = innerWidth < 820, R = small ? 96 : 150, A = small ? 200 : 300, v = [], ix = []; for (let i = 0; i <= R + 8; i++) for (let j = 0; j <= A; j++) v.push(i <= R ? (i / R) ** .85 : 1 + (i - R) / 8 * .3, j / A * Math.PI * 2);
    for (let i = 0; i < R + 8; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    this.vao = (fn) => { const o = gl.createVertexArray(); gl.bindVertexArray(o); fn(); return o; }; const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    this.gridN = ix.length; this.grid = this.vao(() => { buf(new Float32Array(v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(new Uint32Array(ix), gl.ELEMENT_ARRAY_BUFFER); });
    { // the dish, turned on a lathe: under the paint, up the side, over the rolled lip and down to the foot
      const pr = [[.97, -.17], [1.01, -.166], [1.035, -.146], [1.058, -.104], [1.076, -.066], [1.094, -.046], [1.112, -.038], [1.124, -.04], [1.13, -.05], [1.126, -.061], [1.112, -.064], [1.096, -.074], [1.078, -.104], [1.05, -.164], [1.02, -.2], [.94, -.205]], e = [], ei = [], M = small ? 120 : 220, K = pr.length, nr = pr.map((p, i) => { const a = pr[Math.max(0, i - 1)], b = pr[Math.min(K - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [-y / l, x / l]; });
      for (let i = 0; i < K; i++) for (let j = 0; j <= M; j++) { const t = j / M * Math.PI * 2, x = Math.cos(t), z = Math.sin(t), w = 1 + .0016 * Math.sin(t * 2 + 1); e.push(x * pr[i][0] * w, pr[i][1] + .003 * Math.sin(t * 3), z * pr[i][0] * w, x * nr[i][0], nr[i][1], z * nr[i][0]); } for (let i = 0; i < K - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ei.push(a, a + 1, b, b, a + 1, b + 1); }
      this.dishN = ei.length; this.dish = this.vao(() => { buf(new Float32Array(e)); for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 24, k * 12); } buf(new Uint16Array(ei), gl.ELEMENT_ARRAY_BUFFER); });
    }
    this.quad = this.vao(() => { buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); });
    const s = [], si = []; for (let i = 0; i <= 14; i++) for (let j = 0; j <= 20; j++) { const a = i / 14 * Math.PI, b = j / 20 * Math.PI * 2; s.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); } for (let i = 0; i < 14; i++) for (let j = 0; j < 20; j++) { const a = i * 21 + j; si.push(a, a + 1, a + 21, a + 21, a + 1, a + 22); }
    this.ballN = si.length; this.ball = this.vao(() => { buf(new Float32Array(s)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); buf(new Uint16Array(si), gl.ELEMENT_ARRAY_BUFFER); this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferData(gl.ARRAY_BUFFER, 64 * 16, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); }); gl.bindVertexArray(null);
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, 1, 0, gl.RGBA, gl.FLOAT, this.hist); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    this.ctex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.ctex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 16, 4, 0, gl.RGBA, gl.FLOAT, this.cell); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.enable(gl.DEPTH_TEST); this.size(); new ResizeObserver(() => { this.size(); this.onresize?.(); }).observe(canvas);
  }
  size() { const c = this.canvas, r = Math.min(devicePixelRatio || 1, this.max) * this.q, w = c.clientWidth || c.width, h = c.clientHeight || c.height; if (c.clientWidth) { c.width = Math.round(w * r); c.height = Math.round(h * r); } }
  // Slow frames: draw fewer pixels. Called with the length of every frame in seconds.
  pace(dt) { if (dt <= 0 || dt > .2) return; this.avg = (this.avg ?? .016) * .95 + dt * .05; if ((this.n = (this.n || 0) + 1) > 45 && this.avg > .0195 && this.q > .45) { this.q *= .8; this.n = 0; this.avg = .016; this.size(); } }
  // Pour the paint of another record from a point on the plate
  pour(t, x = 0, z = 0) { if (this.wipe[3]) this.paint = this.paint2; this.paint2 = lin(t.paint); this.wipe = [x, z, 0, 1]; this.to = { paint: this.paint, bg: lin(t.bg) }; this.petals = t.petals; this.seen = true; this.poke(x, z, 1.5); this.splash(16, 1.25, x, z); }
  colour(t, now) { this.wipe[3] = 0; this.to = { paint: lin(t.paint), bg: lin(t.bg) }; this.petals = t.petals; if (now || !this.seen) { this.paint = this.to.paint; this.bg = this.to.bg; this.seen = true; } }
  // Add sound. lv = [low, mid, high]
  feed(lv, dt) {
    this.time += dt; this.acc += dt * RATE;
    while (this.acc >= 1) { this.acc--; const k = [.16, .12, .4]; for (let i = 0; i < 3; i++) this.lv[i] += (lv[i] - this.lv[i]) * (lv[i] > this.lv[i] ? k[i] : k[i] * .8); this.turn += .004 + this.lv[1] * .02; const i = (++this.head % N) * 4; this.hist.set([this.lv[0], this.lv[1], this.lv[2], this.turn], i); }
    if (this.wipe[3]) { this.wipe[2] += dt * (.5 + this.wipe[2] * 2.2); if (this.wipe[2] > 2.6) { this.paint = this.to.paint = this.paint2; this.wipe[3] = 0; } }
    for (const d of this.drops) { d.v -= 5.2 * dt; d.y += d.v * dt; d.x += d.dx * dt; d.z += d.dz * dt; } this.drops = this.drops.filter(d => { if (d.y > -.04) return true; if (d.big) { this.poke(d.x, d.z, 1.7); this.splash(18, 1.35, d.x, d.z); d.big(); } return false; });
    if (this.to) { const k = 1 - Math.exp(-dt * 5); for (const n of ['paint', 'bg']) this[n] = this[n].map((c, i) => c + (this.to[n][i] - c) * k); }
  }
  splash(n, force = 1, ox = 0, oz = 0) { for (let i = 0; i < n && this.drops.length < 60; i++) { const a = Math.random() * 6.28, r = .05 + Math.random() * .5, s = Math.random(); this.drops.push({ x: ox + Math.cos(a) * r * (ox || oz ? .5 : 1), z: oz + Math.sin(a) * r * (ox || oz ? .5 : 1), y: .05, v: (.9 + s * 1.2) * force, dx: Math.cos(a) * .25 * Math.random(), dz: Math.sin(a) * .25 * Math.random(), s: .012 + (1 - s) * .03 }); } }
  camera() {
    const { tilt, dist, fov, x, y } = this.view, c = this.canvas, as = c.width / c.height, e = [0, Math.sin(tilt) * dist, Math.cos(tilt) * dist], z = norm(e), r = norm(cross([0, 1, 0.0001], z)), u = cross(z, r);
    const view = [r[0], u[0], z[0], 0, r[1], u[1], z[1], 0, r[2], u[2], z[2], 0, -dot(r, e), -dot(u, e), -dot(z, e), 1], f = this.view.f || 1 / Math.tan(fov / 2) * Math.min(1, as / (this.fit || 1.2)), n = .1, F = 30;
    this.eye = e; this.basis = { r, u, z, f, as }; return mul([f / as, 0, 0, 0, 0, f, 0, 0, -x, -y, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0], view);
  }
  // Screen point (0..1) to a point on the plate, or null
  pick(px, py) { if (!this.basis) return null; const { r, u, z, f, as } = this.basis, { x, y } = this.view, a = (px * 2 - 1 - x) * as / f, b = (1 - py * 2 - y) / f, d = [0, 1, 2].map(i => r[i] * a + u[i] * b - z[i]), t = -this.eye[1] / d[1]; const X = this.eye[0] + d[0] * t, Z = this.eye[2] + d[2] * t; return t > 0 && Math.hypot(X, Z) < 1.02 ? [X, Z] : null; }
  poke(x, z, w = 1) { this.touch[this.ti++ % 6] = [x, z, this.time, w]; }
  render() {
    const gl = this.gl, c = this.canvas, vp = this.camera(); if (gl.isContextLost()) return;
    gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.under?.(gl); if (this.hidden) return;
    if (this.shadow) { gl.useProgram(this.S.p); gl.uniformMatrix4fv(this.S.u('uVP'), false, vp); gl.uniform3fv(this.S.u('uDark'), this.bg.map(v => (v * .16) ** .4545)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.useProgram(this.P.p); const u = n => this.P.u(n); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, 1, gl.RGBA, gl.FLOAT, this.hist);
    gl.uniformMatrix4fv(u('uVP'), false, vp); gl.uniform1f(u('uHead'), (this.head % N) + this.acc); gl.uniform1f(u('uSpan'), 170); gl.uniform1f(u('uTime'), this.time); gl.uniform1f(u('uPetals'), this.petals); const live = this.touch.filter(t => t[3] && this.time - t[2] < 2.4); gl.uniform1i(u('uTouches'), live.length); if (live.length) gl.uniform4fv(u('uTouch'), live.flat()); gl.uniform1f(u('uSpin'), this.spin); gl.uniform1f(u('uCells'), this.cells); gl.uniform4fv(u('uWipe'), this.wipe); gl.uniform3fv(u('uPaint2'), this.paint2 || this.paint); gl.uniform3fv(u('uRing'), RINGS);
    gl.uniform1i(u('uH'), 0); gl.uniform1i(u('uC'), 1); if (this.cells > .01) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.ctex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 16, 4, gl.RGBA, gl.FLOAT, this.cell); gl.activeTexture(gl.TEXTURE0); } gl.uniform3fv(u('uPaint'), this.paint); gl.uniform3fv(u('uBg'), this.bg); gl.uniform3fv(u('uEye'), this.eye);
    gl.bindVertexArray(this.grid); gl.drawElements(gl.TRIANGLES, this.gridN, gl.UNSIGNED_INT, 0);
    gl.useProgram(this.E.p); gl.uniformMatrix4fv(this.E.u('uVP'), false, vp); gl.uniform1f(this.E.u('uSpin'), this.spin); gl.uniform3fv(this.E.u('uPaint'), this.wipe[3] && this.wipe[2] > 1 ? this.paint2 : this.paint); gl.uniform3fv(this.E.u('uBg'), this.bg); gl.uniform3fv(this.E.u('uEye'), this.eye); gl.bindVertexArray(this.dish); gl.drawElements(gl.TRIANGLES, this.dishN, gl.UNSIGNED_SHORT, 0);
    if (this.drops.length) { gl.useProgram(this.D.p); gl.uniformMatrix4fv(this.D.u('uVP'), false, vp); gl.uniform3fv(this.D.u('uPaint'), this.paint); gl.uniform3fv(this.D.u('uBg'), this.bg); gl.uniform3fv(this.D.u('uEye'), this.eye); gl.bindVertexArray(this.ball); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(this.drops.flatMap(d => [d.x, d.y, d.z, d.s]))); gl.drawElementsInstanced(gl.TRIANGLES, this.ballN, gl.UNSIGNED_SHORT, 0, this.drops.length); }
    gl.bindVertexArray(null);
  }
}

// The same plate drawn flat, for browsers without WebGL: each ring is one moment of the music.
export function flat(canvas, t, hist, squash = 1, at) {
  const x = canvas.getContext('2d'), w = canvas.width, h = canvas.height, R = at ? at[2] : Math.min(w / 2, h / 2 / squash) * .94, rings = 34; x.clearRect(0, 0, w, h); x.save(); x.translate(at ? at[0] : w / 2, at ? at[1] : h / 2); x.scale(1, squash);
  for (let k = rings; k >= 0; k--) {
    const r = k / rings, [lo, mi, hi, ph] = hist(r); x.beginPath();
    for (let i = 0; i <= 180; i++) { const a = i / 180 * Math.PI * 2, e = k === rings ? 0 : 1, rr = R * (r * .97 + .02 + e * (lo * .03 + mi * .035 * Math.cos(a * t.petals + ph) * r + hi * .008 * Math.cos(a * t.petals * 4) * r)); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const l = Math.min(1, lo * .7 + mi * .35); x.fillStyle = k % 2 ? t.paint : `color-mix(in srgb, ${t.paint} ${Math.round(88 - l * 42)}%, ${k % 4 ? '#fff' : '#00382b'})`; x.fill();
  }
  x.restore();
}

// Play a release silently from a given bar and leave the result on the plate: used for the covers
export function press(disc, t, src, bar, secs = 2.4) {
  const d = 15 / t.bpm, env = [0, 0, 0], P = { kick: [1, 0, 0], clap: [.12, .5, .5], hat: [0, 0, .45], open: [0, .1, .8], rim: [0, .35, .3], bass: [.3, .28, 0], chords: [.1, .62, .1], lead: [0, .75, .15], bell: [0, .7, .35] };
  let s = bar * 16, acc = 0; for (let k = 0; k < secs * 120; k++) { acc += 1 / 120; if (acc >= d) { acc -= d; for (const e of src.at(s++ % src.steps)) P[e.v].forEach((p, i) => { env[i] = Math.max(env[i], p * e.a); }); } [5.5, 3.4, 11].forEach((f, i) => { env[i] *= Math.exp(-f / 120); }); disc.feed(env, 1 / 120); }
}
