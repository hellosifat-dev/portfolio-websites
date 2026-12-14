// Dates as paper tickets on a line. They swing when you scroll or brush past them, and the stub tears off:
// that puts the date in your calendar.
import { $, $$, esc, toast, REDUCE, clamp, onFrame, kick, store } from './core.js';
import { GIGS, TRACKS, money } from './data.js';

const day = d => new Date(d + 'T12:00'), kept = new Set(store.get('kept', []));
export const over = g => new Date(g.date + 'T23:59') < new Date();
export const ticket = (g, h = 'h3') => {
  const d = day(g.date), past = over(g), torn = past || kept.has(g.id), name = `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'long' })}`, i = GIGS.indexOf(g);
  return `<li class="tk${past ? ' past' : ''}${torn ? ' torn' : ''}" data-id="${g.id}" style="--c:${TRACKS[[0, 3, 2, 1, 5, 4][i % 6]].bg}"><div class="tk-in"><div class="tk-a"><time datetime="${g.date}"><b>${d.getDate()}</b><span>${d.toLocaleDateString('en-GB', { month: 'long' })}<br>${d.getFullYear()}</span></time><${h}>${esc(g.city)}</${h}><p class="tk-v">${esc(g.venue)}, ${g.start} to ${g.end}</p><p>${esc(g.what)}</p>${g.note ? `<p class="tk-n">${esc(g.note)}</p>` : ''}<p class="tk-p">${past ? 'Played' : g.full ? 'Sold out' : money(g.price)}</p></div>${past ? '' : `<button class="tk-s" type="button" data-grab aria-label="Tear off the stub and save ${esc(g.city)}, ${name}, to your calendar"><b>Tear off</b><span>${name}, ${esc(g.city)}</span></button><button class="tk-re" type="button">Kept. Save it again</button>`}</div></li>`;
};
function save(g) {
  const z = (d, t) => d.replaceAll('-', '') + 'T' + t.replace(':', '') + '00';
  let end = g.date; if (g.end <= g.start) { const d = day(g.date); d.setDate(d.getDate() + 1); end = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Juno Vance//Gigs//EN', 'BEGIN:VEVENT', `UID:${g.id}-${g.date}@junovance.example`, `DTSTAMP:${z(g.date, '12:00')}`, `DTSTART:${z(g.date, g.start)}`, `DTEND:${z(end, g.end)}`, `SUMMARY:Juno Vance at ${g.venue}`, `LOCATION:${g.venue}\\, ${g.city}\\, ${g.land}`, `DESCRIPTION:${g.what}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.href = u; a.download = `juno-vance-${g.city.toLowerCase()}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast(`${g.city} is saved as a calendar file.`);
}
export function wireTickets(el) {
  let T = [], drag = null, last = 0, sy = scrollY, lx = null; const falling = [];
  const scan = () => { T = $$('.tk', el).map(li => ({ li, box: $('.tk-in', li), a: 0, v: 0, y: 0, seen: false })); const io = new IntersectionObserver(es => es.forEach(e => { const t = T.find(q => q.li === e.target); if (t) { t.seen = e.isIntersecting; if (t.seen && !REDUCE) t.v += (Math.random() - .5) * 40; } kick(); })); T.forEach(t => io.observe(t.li)); };
  function tear(t, x = 0, y = 0, rot = 0) {
    const g = GIGS.find(q => q.id === t.li.dataset.id), s = $('.tk-s', t.li), b = s.getBoundingClientRect(), c = s.cloneNode(true); c.className = 'tk-s loose'; c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `--c:${t.li.style.getPropertyValue('--c')};left:${b.left}px;top:${b.top}px;width:${s.offsetWidth}px;height:${s.offsetHeight}px`; document.body.append(c);
    const f = { c, x: 0, y: 0, r: rot, vx: x * 2.2, vy: -140, vr: (x || 60) * 1.4 }; if (REDUCE) c.remove(); else falling.push(f); t.li.classList.add('torn'); t.v += (x || 30) * -1.6; t.y = -14; kept.add(g.id); store.set('kept', [...kept]); save(g); kick(); return f;
  }
  el.addEventListener('pointerdown', e => { const s = e.target.closest('.tk-s'); if (!s) return; const t = T.find(q => q.li.contains(s)); drag = { t, s, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; s.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (drag) { drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; if (Math.hypot(drag.dx, drag.dy) > 8) drag.did = true; if (drag.dy > 74 || Math.abs(drag.dx) > 130) { tear(drag.t, drag.dx, drag.dy, drag.t.a); drag = null; muteClick = performance.now(); } kick(); return; }
    const li = e.pointerType === 'mouse' && e.target.closest('.tk'); if (li && lx !== null && !REDUCE) { const t = T.find(q => q.li === li); if (t) { t.v -= clamp(e.clientX - lx, -30, 30) * 1.3; kick(); } } lx = e.clientX;
  });
  let muteClick = 0; const up = () => { if (drag) { if (drag.did) { drag.t.v += drag.dx * -1.5; muteClick = performance.now(); } drag = null; kick(); } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('click', e => { const li = e.target.closest('.tk'); if (!li) return; if (e.target.closest('.tk-re')) return save(GIGS.find(q => q.id === li.dataset.id)); if (li.classList.contains('torn') || !e.target.closest('.tk-s') || performance.now() - muteClick < 350) return; const f = document.activeElement === e.target.closest('.tk-s') && e.detail === 0; tear(T.find(q => q.li === li)); if (f) $('.tk-re', li).focus(); });
  onFrame(now => {
    const dt = Math.min(.033, (now - last) / 1000); last = now; const s = scrollY - sy; sy = scrollY; let busy = false;
    for (const t of T) {
      if (!t.seen) continue; const d = drag && drag.t === t ? drag : null; if (REDUCE) { t.box.style.transform = d ? `translateY(${d.dy * .2}px)` : ''; continue; }
      t.v += clamp(s, -60, 60) * ((T.indexOf(t) % 2) ? -.5 : .42); const goal = d ? clamp(-d.dx * .12, -16, 16) : 0; t.v += (-(t.a - goal) * (d ? 160 : 34) - t.v * (d ? 14 : 1.5)) * dt; t.a = clamp(t.a + t.v * dt, -24, 24); const gy = d ? clamp(d.dy, -10, 90) * .3 : 0; t.y += (gy - t.y) * Math.min(1, dt * 14);
      if (Math.abs(t.a) + Math.abs(t.v) * .05 + Math.abs(t.y) > .06 || d) { busy = true; t.box.style.transform = `rotate(${t.a.toFixed(2)}deg) translateY(${t.y.toFixed(1)}px)`; }
    }
    for (const f of falling) { f.vy += 2300 * dt; f.vx *= .985; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.c.style.transform = `translate(${f.x}px,${f.y}px) rotate(${f.r}deg)`; if (f.y > innerHeight) { f.c.remove(); falling.splice(falling.indexOf(f), 1); } busy = true; }
    return busy;
  });
  scan(); return scan;
}
