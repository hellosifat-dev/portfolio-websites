// Six sleeves. Pull a record out, drop it on the plate: its paint runs over the old one and it plays.
import { $, $$, REDUCE, clamp, lerp, kick } from './core.js';
import { TRACKS } from './data.js';
import { sleeve } from './card.js';

export function crate(el, spot, { drop, over }) {
  el.innerHTML = TRACKS.map((t, i) => `<li style="--bg:${t.bg};--i:${i}"><button type="button" class="slv" data-grab data-i="${i}" aria-label="Put ${t.name} on the plate"><img src="media/${t.id}.webp" width="900" height="900" alt="" draggable="false"><canvas aria-hidden="true"></canvas><span>${t.name}</span></button></li>`).join('');
  const bs = $$('.slv', el); bs.forEach((b, i) => { $('img', b).decode().catch(() => {}); sleeve($('canvas', b), TRACKS[i], i); }); let d = null, ghost = null, mute = 0;
  const lift = (b, x, y) => { const r = $('img', b).getBoundingClientRect(), size = Math.max(150, r.width * .8); ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.append($('img', b).cloneNode()); document.body.append(ghost); ghost.style.width = size + 'px'; const g = { el: ghost, size, x: r.left + r.width / 2, y: r.top + r.height / 2, tx: x, ty: y, r: 0, b, sc: r.width * .8 / size }; b.classList.add('out'); return g; };
  const put = g => { g.el.style.transform = `translate(${g.x - g.size / 2}px,${g.y - g.size / 2}px) rotate(${g.r}deg) scale(${g.sc},${g.sc * (g.q ?? 1)})`; };
  const follow = g => { if (g.end) return; g.vx = (g.tx - g.x) * .24; g.x += g.vx; g.y += (g.ty - g.y) * .24; g.r += (clamp(g.vx * 1.4, -24, 24) - g.r) * .2; g.sc += (1 - g.sc) * .15; put(g); requestAnimationFrame(() => follow(g)); };
  // let go over the plate: it flattens into the paint
  function land(g, x, y) {
    g.end = true; const p = spot(), i = +g.b.dataset.i, a = { x: g.x, y: g.y, sc: g.sc, r: g.r }, s2 = p.r * .62 / (g.size / 2), t0 = performance.now(), hit = over(x, y) || [0, 0], ms = 260; const tx = x ?? p.x, ty = y ?? p.y;
    const step = n => { const k = clamp((n - t0) / ms), e = k * k; g.x = lerp(a.x, tx, e); g.y = lerp(a.y, ty, e); g.sc = lerp(a.sc, s2, e); g.q = lerp(1, Math.sin(p.tilt), e); g.r = lerp(a.r, 0, e); g.el.style.opacity = k > .8 ? (1 - k) * 5 : 1; put(g); if (k < 1) return requestAnimationFrame(step); g.el.remove(); mark(i); drop(i, hit); };
    requestAnimationFrame(step);
  }
  const back = g => { g.end = true; const r = g.b.getBoundingClientRect(), t0 = performance.now(), a = [g.x, g.y, g.sc]; const step = n => { const k = clamp((n - t0) / 320), e = 1 - (1 - k) ** 3; g.x = lerp(a[0], r.left + r.width / 2, e); g.y = lerp(a[1], r.top + r.height * .3, e); g.sc = lerp(a[2], .8, e); g.r *= .9; put(g); if (k < 1) return requestAnimationFrame(step); g.el.remove(); g.b.classList.remove('out'); }; requestAnimationFrame(step); };
  function mark(i) { bs.forEach((b, j) => { b.classList.toggle('out', j === i); b.setAttribute('aria-pressed', j === i); }); }
  function send(i) { const b = bs[i]; if (b.classList.contains('out')) return; if (REDUCE) { mark(i); drop(i, [0, 0]); return; } const p = spot(), g = lift(b, p.x, p.y - p.r * .9); follow(g); setTimeout(() => land(g), 330); }
  el.addEventListener('pointerdown', e => { const b = e.target.closest('.slv'); if (!b || b.classList.contains('out') || REDUCE) return; d = { b, x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => { if (!d) return; if (!d.g) { const dx = e.clientX - d.x, dy = e.clientY - d.y; if (e.pointerType === 'mouse' ? Math.hypot(dx, dy) < 8 : dy > -12 || Math.abs(dx) > Math.abs(dy) * 1.2) return; d.g = lift(d.b, e.clientX, e.clientY); follow(d.g); try { d.b.setPointerCapture(e.pointerId); } catch { /* pointer is gone */ } } d.g.tx = e.clientX; d.g.ty = e.clientY; spotLight(over(e.clientX, e.clientY)); });
  const spotLight = v => document.documentElement.classList.toggle('over', !!v);
  const end = e => { if (!d) return; const q = d; d = null; spotLight(false); if (!q.g) return; mute = performance.now(); if (e.type === 'pointerup' && over(e.clientX, e.clientY)) land(q.g, e.clientX, e.clientY); else back(q.g); kick(); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  el.addEventListener('click', e => { const b = e.target.closest('.slv'); if (b && performance.now() - mute > 300) send(+b.dataset.i); });
  return { mark, send };
}
