// One boat on one river. Drag it, send it to a landing, or let the current take it.
const $ = (s) => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
const STOPS = [
  [.02, 'The haor', 'Sunamganj', 'portrait-10', 'Half the year this is a field and half the year it is a sea. The lotus does not seem to mind which.', 'l'],
  [.2, 'Bamboo bridge', 'Kishoreganj', '44', 'One pole for the feet, one for the hand. Everybody crosses it faster than I do.', 'r'],
  [.375, 'The old ghat', 'Dhaka', 'portrait-12', 'After dark the lamps go out on the water one by one, and nobody is in a hurry to see where they land.', 'l'],
  [.535, 'Last ferry', 'Chandpur', 'river', 'Here the big rivers meet and the far bank disappears. The ferryman steers by the sun and then by memory.', 'r'],
  [.685, 'Floating market', 'Jhalokathi', '36', 'You do not walk to the market, the market rows to you. I bought marigolds and was given lotus.', 'r'],
  [.83, 'At low tide', 'The Sundarbans', '46', 'Twice a day the forest stands up out of the water on its roots and shows you its feet.', 'l'],
  [.985, 'The open bay', 'Kuakata', 'portrait-15', 'The river ends here without any announcement. The water simply starts to taste of salt.', 'r'],
];
const path = $('#course'), len = path.getTotalLength(), boat = $('#boat'), hull = $('#hull'), wakes = [...document.querySelectorAll('.wake')], sailed = $('#sailed'), map = $('.map svg');
const pts = Array.from({ length: 501 }, (_, i) => { const p = path.getPointAtLength(len * i / 500); return [p.x, p.y]; }), at = (t) => path.getPointAtLength(Math.max(0, Math.min(1, t)) * len);
sailed.setAttribute('d', path.getAttribute('d'));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('paused');
const marks = STOPS.map(([t, name, where, , , side], i) => { const g = document.createElementNS(NS, 'g'), p = at(t), x = side === 'r' ? 44 : -44; g.setAttribute('class', 'landing'); g.setAttribute('transform', `translate(${p.x} ${p.y})`);
  g.innerHTML = `<circle r="8"/><rect x="${side === 'r' ? 26 : -196}" y="-28" width="170" height="56" fill="transparent"/><text x="${x}" y="-2" text-anchor="${side === 'r' ? 'start' : 'end'}">${name}</text><text class="small" x="${x}" y="18" text-anchor="${side === 'r' ? 'start' : 'end'}">${where}</text>`; g.addEventListener('click', () => send(STOPS[i][0])); $('#landings').append(g); return g; });
let t = 0, goal = 0, v = 0, dragging = false, drifting = false, raf = 0, here = -1, swing = 0, last = 0, seenHeading = 0;
STOPS.forEach((s) => { const im = new Image(); im.loading = 'lazy'; s.im = im; });
function place(now = 0) { const p = at(t), a = at(t - .006), b = at(t + .006); let h = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; if (v < -.0004) h += 180; let d = ((h - seenHeading + 540) % 360) - 180; seenHeading += reduce() ? d : d * .12; swing = Math.sin(now / 700) * 2.2;
  boat.setAttribute('transform', `translate(${p.x} ${p.y})`); hull.setAttribute('transform', `rotate(${seenHeading + swing})`);
  const s = Math.min(1, Math.abs(v) * 260); wakes.forEach((w, i) => { const o = i ? 1 : -1, L = 26 + 74 * s; w.setAttribute('d', `M-20 ${o * 5}Q${-20 - L * .5} ${o * (9 + 12 * s)} ${-20 - L} ${o * (12 + 26 * s)}`); w.style.opacity = s * .95; });
  sailed.style.clipPath = ''; sailed.setAttribute('mask', 'url(#been)'); $('#beenline').setAttribute('stroke-dasharray', `${t * len} ${len}`);
  let n = 0; STOPS.forEach((q, i) => { if (Math.abs(q[0] - t) < Math.abs(STOPS[n][0] - t)) n = i; }); boat.setAttribute('aria-valuenow', Math.round(t * 100));
  if (n !== here) { here = n; const [, name, where, pic, note] = STOPS[n]; marks.forEach((m, i) => m.classList.toggle('at', i === n)); const im = $('#lpic'), src = `img/${pic}.webp`; im.src = src; im.alt = `${name}, ${where}`; if (!reduce()) im.animate([{ clipPath: 'polygon(0 100%,25% 96%,50% 100%,75% 96%,100% 100%,100% 100%,0 100%)' }, { clipPath: 'polygon(0 0,25% -4%,50% 0,75% -4%,100% 0,100% 100%,0 100%)' }], { duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' });
    $('#lwhere').textContent = `${where}, ${Math.round(STOPS[n][0] * 470)} km down`; $('#lname').textContent = name; $('#lnote').textContent = note; boat.setAttribute('aria-valuetext', `${name}, ${where}`); } }
function sail(now) { raf = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; if (drifting) { goal = Math.min(1, goal + dt * .028); if (goal >= 1) drift(false); }
  const want = Math.max(-.22, Math.min(.22, (goal - t) * 3.2)) * dt; v += (want - v) * .14; t = Math.max(0, Math.min(1, t + v)); place(now); if (inView && !reduce()) raf = requestAnimationFrame(sail); else if (Math.abs(goal - t) > .001) { t = goal; v = 0; place(); } }
const go = () => { if (!raf) { last = 0; raf = requestAnimationFrame(sail); } };
function send(x) { drift(false); goal = Math.max(0, Math.min(1, x)); if (reduce()) { t = goal; v = 0; place(); } else go(); }
function drift(on) { drifting = on; $('#drift').textContent = on ? 'Drop anchor' : 'Let it drift'; if (on) { if (goal > .97) goal = 0; go(); } }
const local = (e) => { const m = map.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
boat.addEventListener('pointerdown', (e) => { dragging = true; drift(false); boat.setPointerCapture(e.pointerId); e.preventDefault(); });
boat.addEventListener('pointermove', (e) => { if (!dragging) return; const [x, y] = local(e); let best = goal, bd = 1e9; pts.forEach(([a, b], i) => { const k = i / 500; if (Math.abs(k - goal) > .16) return; const d = (a - x) ** 2 + (b - y) ** 2; if (d < bd) { bd = d; best = k; } }); goal = best; if (reduce()) { t = goal; place(); } else go(); });
const drop = () => dragging = false; boat.addEventListener('pointerup', drop); boat.addEventListener('pointercancel', drop);
boat.addEventListener('keydown', (e) => { const k = { ArrowDown: .02, ArrowRight: .02, ArrowUp: -.02, ArrowLeft: -.02 }[e.key]; if (!k) return; e.preventDefault(); send(goal + k); });
$('#upriver').addEventListener('click', () => send(STOPS[Math.max(0, here - 1)][0])); $('#downriver').addEventListener('click', () => send(STOPS[Math.min(STOPS.length - 1, here + 1)][0])); $('#drift').addEventListener('click', () => drift(!drifting));
let inView = false; t = goal = STOPS[0][0]; place(); new IntersectionObserver((es) => { const first = !inView; inView = es[0].isIntersecting; if (inView) { if (first && goal === STOPS[0][0] && !reduce()) goal = STOPS[1][0]; go(); } }, { threshold: .15 }).observe(map);
