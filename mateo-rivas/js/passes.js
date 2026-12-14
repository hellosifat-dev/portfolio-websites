// Ten years of festival passes on one rail. Brush past them, flick one, or turn it over to see which film it was for.
import { $, $$, esc, clamp, REDUCE, onFrame, onScreen, kick } from './core.js';
import { FILMS, ph } from './data.js';
const INK = { '#f2a516': '#1e0b1c', '#fff3ef': '#1e0b1c' };
export function passes(box) {
  const list = FILMS.flatMap(f => f.laurels.filter(l => !l.startsWith('Premiere')).map(l => { const p = l.split(', '); return { f, fest: p[0], year: p.at(-1), what: p.slice(1, -1).join(', ') }; })), hues = ['#e0217e', '#1f3fd1', '#f2a516', '#0b8f76', '#8a63d8', '#fff3ef'];
  box.innerHTML = `<ul class="pass-row">${list.map((p, i) => { const c = hues[i % 6]; return `<li class="pass" style="--c:${c};--on:${INK[c] || '#fff'};--len:${[0, 46, 14, 64, 28, 52, 8, 38, 70, 20, 44][i % 11]}px"><i class="lace"></i><div class="card"><button type="button" class="face" aria-label="${esc(p.fest)}, ${esc(p.what)}, ${p.year}. Turn it over"><b>${esc(p.fest)}</b><span>${esc(p.what[0].toUpperCase() + p.what.slice(1))}</span><em>${p.year}</em></button><a class="face back" href="film.html?id=${p.f.id}" inert draggable="false"><img src="${ph(p.f.shots[0].img, 360, 1.1, 66)}" alt="" width="360" height="327" loading="lazy" draggable="false"><b>${esc(p.f.title)}</b><span>See the film</span></a></div></li>`; }).join('')}</ul>`;
  const row = $('.pass-row', box), B = $$('.pass', row).map((el, i) => ({ el, card: $('.card', el), faces: $$('.face', el), a: 0, v: 0, t: 0, tv: 0, turned: 0, k: 26 + (i % 5) * 2.4, at: 0 }));
  let seen = false, hold = null, lx = 0, sl = 0, last = 0;
  const flip = b => { b.turned ^= 1; b.faces[0].inert = !!b.turned; b.faces[1].inert = !b.turned; if (REDUCE) b.t = b.turned * 180; kick(); setTimeout(() => b.faces[b.turned].focus({ preventScroll: true }), 30); };
  const gust = (s = 1) => { B.forEach((b, i) => setTimeout(() => { b.v += s * (170 + i % 3 * 40); b.tv += s * 120; kick(); }, i * 45)); };
  B.forEach(b => { b.faces[0].addEventListener('click', () => { if (!b.el.dataset.drag) flip(b); }); b.faces[1].addEventListener('click', e => { if (b.el.dataset.drag) e.preventDefault(); }); });
  row.addEventListener('pointerdown', e => { if (e.button || e.pointerType !== 'mouse') return; const b = B.find(b => b.el.contains(e.target)); if (!b) return; const r = b.el.getBoundingClientRect(); hold = { b, x: r.left + r.width / 2, y: r.top, sx: e.clientX, moved: 0, off: 0 }; kick(); });
  addEventListener('pointermove', e => { const dx = e.clientX - lx; lx = e.clientX; if (hold) { hold.moved = Math.max(hold.moved, Math.abs(e.clientX - hold.sx)); hold.aim = -Math.atan2(e.clientX - hold.sx, 260) * 180 / Math.PI; kick(); } else if (seen && e.pointerType === 'mouse' && !REDUCE) { const b = B.find(b => b.el.contains(e.target)); if (b) { b.v -= clamp(dx, -30, 30) * 3.4; b.tv += clamp(dx, -30, 30) * 5; kick(); } } });
  const up = () => { if (!hold) return; const { b, moved } = hold; hold = null; if (moved > 6) { b.el.dataset.drag = 1; setTimeout(() => delete b.el.dataset.drag, 60); b.tv += b.v * 1.5; } kick(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  row.addEventListener('scroll', () => { const d = row.scrollLeft - sl; sl = row.scrollLeft; if (!REDUCE) B.forEach(b => { b.v += clamp(d, -40, 40) * 1.1; }); kick(); }, { passive: true });
  onScreen(row, v => { if (v && !seen && !REDUCE) gust(.8); seen = v; kick(); }, '-12% 0px');
  onFrame(now => {
    const dt = clamp((now - last) / 1000, .004, .034); last = now; if (!seen) return false; let busy = !!hold;
    for (const b of B) {
      if (hold?.b === b && hold.moved > 4) { const p = b.a; b.a += (clamp(hold.aim, -55, 55) - b.a) * Math.min(1, dt * 16); b.v = (b.a - p) / dt; }
      else b.v += (-b.k * b.a - 1.5 * b.v) * dt, b.a = clamp(b.a + b.v * dt, -60, 60);
      const to = b.turned * 180; b.tv += ((to - b.t) * 30 - b.tv * 4.2) * dt; b.t += b.tv * dt;
    }
    for (let i = 0; i < B.length - 1; i++) { const d = B[i].a - B[i + 1].a, e = -d - 15; if (e > 0) { B[i].a += e / 2; B[i + 1].a -= e / 2; const m = (B[i].v + B[i + 1].v) / 2; B[i].v = B[i + 1].v = m; } } // two neighbours bump, never cross
    for (const b of B) { if (Math.abs(b.v) > .6 || Math.abs(b.a) > .1 || Math.abs(b.tv) > 2 || Math.abs(b.t - b.turned * 180) > .4) busy = true; if (REDUCE) { b.a = 0; b.t = b.turned * 180; } b.el.style.transform = `rotate(${b.a.toFixed(2)}deg)`; b.card.style.transform = `rotateY(${b.t.toFixed(1)}deg)`; }
    return busy && !REDUCE;
  });
  return { gust };
}
