// Studio page: mascot, timeline, process pipeline, easing playground, FAQ.
import { stats, timeline, process, toolkit, awards, faq } from './data.js';
import { boot, reduce, fine, toast, playWhenVisible, clamp } from './site.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ------------------------------------------------ content */
$('#stStats').innerHTML = stats.map((s) => `<li><p class="st-n tnum"><span data-count="${s.n}">${s.n}</span>${s.unit}</p><p>${esc(s.label)}</p></li>`).join('');
$('#tl').innerHTML = timeline.map((t, i) => `<li class="tl-i rise" style="--c:${['var(--tangerine)', 'var(--bubble)', 'var(--butter)', 'var(--cobalt)', 'var(--mint)', 'var(--tangerine)'][i % 6]}">
  <p class="tl-y tnum">${t.year}</p><div class="tl-b"><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p></div><span class="tl-dot" aria-hidden="true"></span></li>`).join('');
$('#steps').innerHTML = process.map((s, i) => `<li class="step" data-i="${i}"><p class="step-n tnum" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p><h3>${esc(s.title)}</h3><p class="step-w">${esc(s.when)}</p><p>${esc(s.body)}</p></li>`).join('');
$('#kit').innerHTML = toolkit.map((t) => `<li><strong>${esc(t.name)}</strong><span>${esc(t.use)}</span></li>`).join('');
$('#aw').innerHTML = awards.map((a) => `<li><span class="tnum">${a.year}</span><strong>${esc(a.title)}</strong><span>${esc(a.body)}</span></li>`).join('');
$('#faqList').innerHTML = faq.map((f, i) => `<details class="qa"${i === 0 ? ' open' : ''}><summary><span>${esc(f.q)}</span><i aria-hidden="true"></i></summary><div class="qa-a"><p>${esc(f.a)}</p></div></details>`).join('');

/* ------------------------------------------------ mascot: eyes follow the pointer, a poke squashes */
function mascot() {
  const m = $('#mascot');
  const body = m.querySelector('.m-body');
  const eyes = [...m.querySelectorAll('.m-eye b')];
  if (!reduce) m.classList.add('alive');
  if (!fine || reduce) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const loop = () => {
    x += (tx - x) * 0.18; y += (ty - y) * 0.18;
    eyes.forEach((e) => { e.style.translate = `${x * 34}% ${y * 30}%`; });
    body.style.setProperty('--lean', (x * 6).toFixed(2) + 'deg');
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', (e) => {
    const r = body.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.36);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 260);
    tx = (dx / d) * k; ty = (dy / d) * k;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  body.addEventListener('pointerdown', () => {
    body.classList.remove('poke'); void body.offsetWidth; body.classList.add('poke');
  });
}

/* ------------------------------------------------ process pipeline: a path that draws itself, a ball that travels it */
function pipeline() {
  const host = $('#pipe');
  const n = process.length;
  const W = 1200, H = 220;
  const pts = Array.from({ length: n }, (_, i) => [80 + i * ((W - 160) / (n - 1)), i % 2 ? 150 : 70]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < n; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2;
    d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  }
  host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" focusable="false">
    <path class="pipe-bed" d="${d}"/>
    <path class="pipe-line" d="${d}" pathLength="1"/>
    ${pts.map(([x, y], i) => `<g class="pipe-node" data-i="${i}" transform="translate(${x} ${y})"><circle r="30"/><text dy="9" text-anchor="middle">${i + 1}</text></g>`).join('')}
    <g class="pipe-ball"><ellipse class="pipe-shadow" rx="16" ry="5" cy="34"/><circle r="15"/></g>
  </svg>`;
  const path = host.querySelector('.pipe-line');
  const ball = host.querySelector('.pipe-ball');
  const nodes = [...host.querySelectorAll('.pipe-node')];
  const steps = [...document.querySelectorAll('.step')];
  const L = path.getTotalLength();
  // node positions along the path
  const at = pts.map(([px, py]) => {
    let best = 0, bd = 1e9;
    for (let s = 0; s <= 400; s++) { const q = path.getPointAtLength((s / 400) * L); const dd = (q.x - px) ** 2 + (q.y - py) ** 2; if (dd < bd) { bd = dd; best = s / 400; } }
    return best;
  });
  let active = -1;
  const light = (k) => {
    if (k === active) return;
    active = k;
    nodes.forEach((g, i) => g.classList.toggle('on', i === k));
    steps.forEach((s, i) => s.classList.toggle('on', i === k));
  };
  new IntersectionObserver(([en]) => { if (en.isIntersecting) host.classList.add('in'); }, { threshold: 0.4 }).observe(host);
  if (reduce) { const q = path.getPointAtLength(0); ball.setAttribute('transform', `translate(${q.x} ${q.y})`); host.classList.add('in'); return; }

  // each leg: travel 0.9 s with ease-in-out, then a 0.7 s hold on the node with a squash
  const LEG = 0.9, HOLD = 0.7, CYCLE = (n - 1) * (LEG + HOLD) + HOLD;
  let raf = 0, on = false, t0 = 0;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const tick = (now) => {
    if (!t0) t0 = now;
    const t = ((now - t0) / 1000) % CYCLE;
    const leg = Math.floor(t / (LEG + HOLD));
    const lt = t - leg * (LEG + HOLD);
    let u, sq = 1, k;
    if (lt < HOLD || leg >= n - 1) { u = at[Math.min(leg, n - 1)]; k = Math.min(leg, n - 1); const h = lt / HOLD; sq = 1 + Math.sin(h * Math.PI) * 0.25 * (1 - h); }
    else { const m = easeIO((lt - HOLD) / LEG); u = at[leg] + (at[leg + 1] - at[leg]) * m; k = -1; }
    const q = path.getPointAtLength(u * L);
    const hop = k === -1 ? Math.sin(((lt - HOLD) / LEG) * Math.PI) * 34 : 0;
    ball.setAttribute('transform', `translate(${q.x.toFixed(1)} ${(q.y - hop).toFixed(1)})`);
    ball.firstElementChild.nextElementSibling.setAttribute('transform', `scale(${sq.toFixed(3)} ${(1 / sq).toFixed(3)})`);
    ball.firstElementChild.setAttribute('cy', (34 + hop).toFixed(1));
    light(k === -1 ? active : k);
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(host);
}

/* ------------------------------------------------ easing playground */
function easing() {
  const KEY = 'km-ease';
  const presets = [
    { id: 'settle', label: 'Settle', v: [0.16, 1, 0.3, 1], note: 'Entrances on this site' },
    { id: 'swing', label: 'Swing', v: [0.65, 0, 0.35, 1], note: 'A to B moves' },
    { id: 'pop', label: 'Pop', v: [0.34, 1.56, 0.64, 1], note: 'Overshoot' },
    { id: 'anticipate', label: 'Anticipate', v: [0.6, -0.4, 0.4, 1.4], note: 'Wind up, then go' },
    { id: 'exit', label: 'Exit', v: [0.55, 0, 0.8, 0.25], note: 'Get out of the way' },
    { id: 'linear', label: 'Linear', v: [0, 0, 1, 1], note: 'Robots only' },
  ];
  const def = { v: presets[0].v, dur: 700 };
  let st;
  try { st = { ...def, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { st = { ...def }; }
  if (!Array.isArray(st.v) || st.v.length !== 4 || st.v.some((n) => typeof n !== 'number' || !isFinite(n))) st = { ...def };

  const graph = $('#ezGraph'), h1 = $('#ezH1'), h2 = $('#ezH2');
  const curve = $('#ezCurve'), arm1 = $('#ezArm1'), arm2 = $('#ezArm2'), dot = $('#ezDot');
  const code = $('#ezCode'), dur = $('#ezDur'), durOut = $('#ezDurOut'), pres = $('#ezPresets');
  const stage = document.querySelector('.ez-stage');
  // graph space: x 0..1 -> 50..350, y 0..1 -> 300..100 (room above and below for overshoot)
  const X = (x) => 50 + x * 300, Y = (y) => 300 - y * 200;
  const fx = (px) => (px - 50) / 300, fy = (py) => (300 - py) / 200;
  const r2 = (n) => Math.round(n * 100) / 100;
  const fmt = (n) => String(r2(n)).replace(/^0\./, '.').replace(/^-0\./, '-.');

  pres.innerHTML = presets.map((p) => `<button type="button" class="chip" data-p="${p.id}" aria-pressed="false" title="${p.note}">${p.label}</button>`).join('');

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* ignore */ } };
  const draw = () => {
    const [a, b, c, d] = st.v;
    curve.setAttribute('d', `M50 300 C${X(a)} ${Y(b)} ${X(c)} ${Y(d)} 350 100`);
    arm1.setAttribute('x2', X(a)); arm1.setAttribute('y2', Y(b));
    arm2.setAttribute('x2', X(c)); arm2.setAttribute('y2', Y(d));
    h1.style.left = (X(a) / 4) + '%'; h1.style.top = (Y(b) / 4) + '%';
    h2.style.left = (X(c) / 4) + '%'; h2.style.top = (Y(d) / 4) + '%';
    h1.setAttribute('aria-label', `First handle, x ${fmt(a)}, y ${fmt(b)}`);
    h2.setAttribute('aria-label', `Second handle, x ${fmt(c)}, y ${fmt(d)}`);
    const css = `cubic-bezier(${st.v.map(fmt).join(', ')})`;
    code.textContent = css;
    stage.style.setProperty('--ez', css);
    stage.style.setProperty('--ezd', st.dur + 'ms');
    dur.value = st.dur; durOut.textContent = st.dur + ' ms';
    dur.style.setProperty('--v', (st.dur - 200) / 1800);
    pres.querySelectorAll('.chip').forEach((b) => {
      const p = presets.find((x) => x.id === b.dataset.p);
      b.setAttribute('aria-pressed', p.v.every((n, i) => Math.abs(n - st.v[i]) < 0.005));
    });
  };

  // dragging
  const drag = (btn, ix) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      btn.classList.add('grab');
      const move = (ev) => {
        const r = graph.getBoundingClientRect();
        const px = ((ev.clientX - r.left) / r.width) * 400, py = ((ev.clientY - r.top) / r.height) * 400;
        st.v[ix] = r2(clamp(fx(px), 0, 1));
        st.v[ix + 1] = r2(clamp(fy(py), -0.5, 1.5));
        draw();
      };
      const up = () => { btn.classList.remove('grab'); btn.removeEventListener('pointermove', move); save(); play(); };
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerup', up, { once: true });
      btn.addEventListener('pointercancel', up, { once: true });
    });
    btn.addEventListener('keydown', (e) => {
      const s = e.shiftKey ? 0.1 : 0.02;
      const map = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] };
      if (!map[e.key]) return;
      e.preventDefault();
      st.v[ix] = r2(clamp(st.v[ix] + map[e.key][0], 0, 1));
      st.v[ix + 1] = r2(clamp(st.v[ix + 1] + map[e.key][1], -0.5, 1.5));
      draw(); save();
    });
  };
  drag(h1, 0); drag(h2, 2);

  // preview: the ball, box and bar all run on the curve; a dot rides the graph
  function play() {
    if (reduce) { stage.classList.add('end'); return; }
    stage.classList.remove('run', 'end'); void stage.offsetWidth; stage.classList.add('run');
    const t0 = performance.now();
    const [a, b, c, d] = st.v;
    const bez = (t, p1, p2) => 3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;
    const solve = (x) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (bez(m, a, c) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
    const step = (now) => {
      const x = clamp((now - t0) / st.dur);
      const y = bez(solve(x), b, d);
      dot.setAttribute('cx', X(x)); dot.setAttribute('cy', Y(y));
      if (x < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  pres.addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    st.v = [...presets.find((p) => p.id === b.dataset.p).v];
    draw(); save(); play();
  });
  dur.addEventListener('input', () => { st.dur = +dur.value; draw(); save(); });
  dur.addEventListener('change', play);
  $('#ezPlay').addEventListener('click', play);
  $('#ezReset').addEventListener('click', () => { st = { v: [...def.v], dur: def.dur }; draw(); save(); play(); toast('Curve reset to Settle'); });
  $('#ezCopy').addEventListener('click', async () => {
    const txt = `transition-timing-function: ${code.textContent};\ntransition-duration: ${st.dur}ms;`;
    try { await navigator.clipboard.writeText(txt); toast('CSS copied to your clipboard'); }
    catch { toast('Copy blocked here. Select the code and copy it by hand.'); }
  });
  draw();
  // first play when the playground scrolls into view
  new IntersectionObserver(([en], o) => { if (en.isIntersecting) { play(); o.disconnect(); } }, { threshold: 0.5 }).observe(graph);
}

/* ------------------------------------------------ FAQ: animated open and close */
function faqs() {
  document.querySelectorAll('.qa').forEach((d) => {
    const s = d.querySelector('summary'), a = d.querySelector('.qa-a');
    s.addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.dataset.busy) return;
      d.dataset.busy = '1';
      if (d.open) {
        d.classList.add('closing');
        a.animate([{ height: a.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.55, 0, .8, .25)' })
          .onfinish = () => { d.open = false; d.classList.remove('closing'); delete d.dataset.busy; };
      } else {
        d.open = true;
        const h = a.offsetHeight;
        a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' })
          .onfinish = () => { delete d.dataset.busy; };
      }
    });
  });
}

boot();
mascot();
pipeline();
easing();
faqs();
playWhenVisible(document.querySelector('.phead-scene'));
