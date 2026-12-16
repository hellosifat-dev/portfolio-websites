import { $, $$, esc, clamp, store, toast, onFrame, kick, onScreen, REDUCE } from './core.js';
import './end.js';
import { GRADES, MM, RATIOS, describe } from './looks.js';

const SCENES = [
  ['1500522144261-ea64433bbe27', 'Rooftop, dusk', .5, .42], ['1469854523086-cc02fe5d8800', 'Desert road, noon', .3, .62], ['1553284965-83fd3e82fa5a', 'Forest, one lamp', .62, .45],
  ['1518105779142-d975f22f1b0a', 'Street, afternoon', .5, .62], ['1526510747491-58f928ec870f', 'Red room', .62, .42], ['1444723121867-7a241cacace9', 'City, night', .5, .45],
];
const url = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=${w}&q=${w > 1000 ? 76 : 60}`;
const saved = store.get('look', null);
const S = Object.assign({ scene: 1, ratio: 1.85, side: 'a', a: { grade: 'clean', mm: 1, exp: 0, grain: 10, hal: 0 }, b: { grade: 'copal', mm: 3, exp: 0, grain: 45, hal: 50 } }, saved || {});
const frame = $('#frame'), canvas = $('#lab'), split = $('#split');
let draw = () => {}, setScene = () => {};

$('#grades').innerHTML = Object.entries(GRADES).map(([k, g]) => `<button type="button" data-g="${k}">${g.name}</button>`).join('');
$('#ratios').innerHTML = RATIOS.map(r => `<button type="button" data-r="${r}"><i style="aspect-ratio:${r}"></i>${r.toFixed(2)}</button>`).join('');
$('#scenes').innerHTML = SCENES.map(([id, t], i) => `<button type="button" data-s="${i}"><img src="${url(id, 320)}" alt=""><span>${t}</span></button>`).join('');

let ratioNow = S.ratio, splitNow = .5, raf = false;
function paint() {
  const l = S[S.side];
  $$('[data-side]').forEach(b => b.setAttribute('aria-pressed', b.dataset.side === S.side));
  $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === l.grade));
  $$('[data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.ratio));
  $$('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === S.scene));
  for (const k of ['mm', 'exp', 'grain', 'hal']) $('#' + k).value = l[k];
  $('#mm-out').textContent = MM[l.mm] + ' mm'; $('#exp-out').textContent = (l.exp > 0 ? '+' : '') + (+l.exp).toFixed(1) + ' stops'; $('#grain-out').textContent = l.grain + '%'; $('#hal-out').textContent = l.hal + '%';
  $('#grade-hint').textContent = GRADES[l.grade].hint;
  $('#sum').innerHTML = `<b>A</b> ${esc(describe(S.a))} <b>B</b> ${esc(describe(S.b))}`;
  $('.lab-panel').dataset.on = S.side;
  store.set('look', { scene: S.scene, ratio: S.ratio, side: S.side, a: S.a, b: S.b }); raf = true; kick();
}
$('.ab').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.side = b.dataset.side; const v = +split.value; if (S.side === 'a' && v < 30) split.value = 60; if (S.side === 'b' && v > 70) split.value = 40; paint(); } });
$('#grades').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S[S.side].grade = b.dataset.g; paint(); } });
$('#ratios').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.ratio = +b.dataset.r; paint(); } });
$('#scenes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.scene = +b.dataset.s; setScene(S.scene); paint(); } });
for (const k of ['mm', 'exp', 'grain', 'hal']) $('#' + k).addEventListener('input', e => { S[S.side][k] = +e.target.value; paint(); });
split.addEventListener('input', () => { raf = true; kick(); });
$('#panel').addEventListener('submit', e => {
  e.preventDefault(); const l = S[S.side];
  store.set('brief-look', { ...l, ratio: S.ratio, scene: SCENES[S.scene][0], sceneName: SCENES[S.scene][1], text: describe(l) });
  toast(`Look ${S.side.toUpperCase()} is in your brief.`);
  let a = $('.to-brief'); if (!a) { a = document.createElement('a'); a.className = 'to-brief'; a.href = 'treatment.html'; a.textContent = 'Open the brief'; $('#panel').append(a); }
});

async function start() {
  const size = () => { const w = frame.clientWidth; frame.style.setProperty('--x', split.value + '%'); return [w, frame.clientHeight]; };
  try {
    const THREE = await import('../vendor/three.min.js');
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); r.debug.checkShaderErrors = false;
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const side = () => ({ exp: 0, c: 1, s: 1, lift: new THREE.Vector3(), gain: new THREE.Vector3(1, 1, 1), zoom: 1, grain: 0, hal: 0, dof: 0 });
    const cur = { a: side(), b: side() };
    const pack = k => ({ ['p' + k]: { value: new THREE.Vector4() }, ['q' + k]: { value: new THREE.Vector4() }, ['l' + k]: { value: new THREE.Vector3() }, ['g' + k]: { value: new THREE.Vector3() }, ['m' + k]: { value: 0 } });
    const U = { t: { value: null }, prev: { value: null }, mixT: { value: 1 }, imgA: { value: 1.5 }, prevA: { value: 1.5 }, frA: { value: 1.85 }, foc: { value: new THREE.Vector2(.5, .5) }, foc0: { value: new THREE.Vector2(.5, .5) }, x: { value: .5 }, tm: { value: 0 }, px: { value: new THREE.Vector2() }, ...pack('A'), ...pack('B') };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 v; uniform sampler2D t,prev; uniform float mixT,imgA,prevA,frA,x,tm,mA,mB; uniform vec2 foc,foc0,px; uniform vec4 pA,pB,qA,qB; uniform vec3 lA,lB,gA,gB;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      vec2 fit(vec2 u,float ia,vec2 f,float zoom){ vec2 s=frA>ia?vec2(1.,ia/frA):vec2(frA/ia,1.); s*=zoom; vec2 c=clamp(f,s*.5,1.-s*.5); return c+(u-.5)*s; }
      vec3 smp(sampler2D tx,vec2 u,float bl){ if(bl<.0008) return texture2D(tx,u).rgb; vec3 a=vec3(0.); for(int i=0;i<14;i++){ float k=float(i),r=sqrt((k+.5)/14.)*bl,an=k*2.39996; a+=texture2D(tx,u+vec2(cos(an),sin(an)*imgA)*r,1.5).rgb; } return a/14.; }
      void main(){ bool L=v.x<x; vec4 p=L?pA:pB,q=L?qA:qB; vec3 lift=L?lA:lB,gain=L?gA:gB; float mono=L?mA:mB;
        // p: exposure, contrast, saturation, zoom   q: grain, halation, depth, -
        vec2 cc=v-.5; float r2=dot(cc,cc); vec2 u=.5+cc*(1.+(p.w>.8?.10:.0)*(r2-.25));
        vec2 ua=fit(u,imgA,foc,p.w); float d=length((ua-foc)*vec2(1.,1./imgA)); float bl=q.z*smoothstep(.06,.5,d/p.w)*.016;
        vec3 c=smp(t,ua,bl); vec3 gl=vec3(0.); float w=0.;
        for(int i=0;i<18;i++){ float k=float(i),rr=sqrt((k+.5)/18.)*.05*p.w,an=k*2.39996; vec3 s=texture2D(t,ua+vec2(cos(an),sin(an)*imgA)*rr,4.).rgb; float f=1.-k/22.; gl+=max(s-.62,0.)*f; w+=f; } gl/=w;
        if(mixT<1.){ vec2 ub=fit(u,prevA,foc0,p.w); vec3 c0=texture2D(prev,ub).rgb; c=mix(c0,c,smoothstep(0.,1.,clamp(mixT*1.6-v.y*.6,0.,1.))); }
        c=pow(c,vec3(2.2)); c*=pow(2.,p.x); c+=gl*vec3(2.4,.95,.42)*q.y*.62; c=c/(1.+max(c-.8,0.)*.55); c=pow(max(c,0.),vec3(1./2.2));
        float y=mix(dot(c,vec3(.2126,.7152,.0722)),dot(c,vec3(.62,.34,.04)),mono); c=mix(vec3(y),c,p.z); c*=gain; c+=lift*(1.-y)*1.6; c=(c-.46)*p.y+.46;
        float g=h(floor(v*px/1.35)+fract(tm)*97.)+h(floor(v*px/2.1)+fract(tm*1.3)*71.)-1.; c+=g*q.x*.15*(1.-abs(y-.45)*.9);
        c*=1.-r2*(p.w<.6?.42:.26); gl_FragColor=vec4(clamp(c,0.,1.),1.); }` }));
    scene.add(mesh); r.outputColorSpace = THREE.LinearSRGBColorSpace;
    const cache = {}, load = i => cache[i] || (cache[i] = new THREE.TextureLoader().setCrossOrigin('anonymous').loadAsync(url(SCENES[i][0], 2400)).then(t => { t.anisotropy = 4; return t; }));
    let shown = -1;
    setScene = async i => { const t = await load(i); if (S.scene !== i || shown === i) return; if (shown >= 0) { U.prev.value = U.t.value; U.prevA.value = U.imgA.value; U.foc0.value.copy(U.foc.value); U.mixT.value = REDUCE ? 1 : 0; } shown = i; U.t.value = t; U.imgA.value = t.image.width / t.image.height; U.foc.value.set(SCENES[i][2], 1 - SCENES[i][3]); raf = true; kick(); };
    const want = l => { const g = GRADES[l.grade], mm = MM[l.mm]; return { exp: l.exp, c: g.c, s: g.s, lift: g.lift, gain: g.gain, mono: g.mono, zoom: Math.pow(24 / mm, .72), grain: l.grain / 100, hal: l.hal / 100, dof: clamp((mm - 32) / 60) }; };
    let first = true, vis = true; onScreen(frame, v => { vis = v; if (v) kick(); });
    const step = (c, w, k) => { let d = 0; for (const n of ['exp', 'c', 's', 'zoom', 'grain', 'hal', 'dof', 'mono']) { c[n] = c[n] === undefined ? w[n] : c[n] + (w[n] - c[n]) * k; d += Math.abs(w[n] - c[n]); } ['x', 'y', 'z'].forEach((a, i) => { c.lift[a] += (w.lift[i] - c.lift[a]) * k; c.gain[a] += (w.gain[i] - c.gain[a]) * k; d += Math.abs(w.gain[i] - c.gain[a]); }); return d; };
    const put = (K, c) => { U['p' + K].value.set(c.exp, c.c, c.s, c.zoom); U['q' + K].value.set(c.grain, c.hal, c.dof, 0); U['l' + K].value.copy(c.lift); U['g' + K].value.copy(c.gain); U['m' + K].value = c.mono; };
    let lastT = 0;
    onFrame(now => {
      if (!vis || !U.t.value) return false;
      const k = first || REDUCE ? 1 : .16; first = false;
      const d = step(cur.a, want(S.a), k) + step(cur.b, want(S.b), k) + Math.abs(S.ratio - ratioNow); put('A', cur.a); put('B', cur.b);
      ratioNow += (S.ratio - ratioNow) * k; if (Math.abs(S.ratio - ratioNow) < .002) ratioNow = S.ratio;
      const tx = split.value / 100; splitNow += (tx - splitNow) * (REDUCE ? 1 : .35); U.x.value = splitNow; frame.style.setProperty('--x', splitNow * 100 + '%');
      frame.style.setProperty('--r', ratioNow);
      const W = frame.clientWidth, H = W / ratioNow, pr = Math.min(devicePixelRatio, 2);
      if (Math.abs(canvas.width - Math.round(W * pr)) > 1 || Math.abs(canvas.height - Math.round(H * pr)) > 1) { r.setPixelRatio(pr); r.setSize(W, H, false); }
      U.frA.value = ratioNow; U.px.value.set(W, H); if (U.mixT.value < 1) U.mixT.value = Math.min(1, U.mixT.value + .03);
      if (now - lastT > 80) { U.tm.value = REDUCE ? 0 : now / 1000 % 31; lastT = now; }
      r.render(scene, cam); const more = raf; raf = false;
      return more || d > .002 || U.mixT.value < 1 || !REDUCE && (S.a.grain > 0 || S.b.grain > 0);
    });
    new ResizeObserver(() => { raf = true; kick(); }).observe(frame);
    setScene(S.scene);
    $('#png').addEventListener('click', () => { r.render(scene, cam); canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mateo-rivas-look.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Saved the frame as a PNG.'); }); });
  } catch {
    // No WebGL: two stacked photos with CSS filters
    canvas.remove(); $('#png').remove();
    const mk = c => { const d = document.createElement('div'); d.className = c; d.innerHTML = '<img alt="">'; frame.prepend(d); return d.firstChild; };
    const b = mk('css-b'), a = mk('css-a');
    onFrame(() => { size(); frame.style.setProperty('--r', S.ratio); for (const [el, l] of [[a, S.a], [b, S.b]]) { const s = url(SCENES[S.scene][0], 1600); if (el.src !== s) el.src = s; el.style.filter = `${GRADES[l.grade].css === 'none' ? '' : GRADES[l.grade].css} brightness(${Math.pow(2, l.exp * .6)})`; el.style.transform = `scale(${Math.pow(MM[l.mm] / 24, .72)})`; } return false; });
  }
}
paint(); start();
