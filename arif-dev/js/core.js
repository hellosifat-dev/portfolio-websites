// Shared behaviour for every page: header, menu, reveals, counters, magnetic buttons,
// toasts, the command palette and the smoothed scroll-progress loop for pinned sections.
import { projects, person } from './data.js';

const root = document.documentElement;
const params = new URLSearchParams(location.search);
export const reel = params.has('reel');
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const sda = !still && CSS.supports('animation-timeline: view()');
if (sda) root.classList.add('sda');
if (reel) root.classList.add('reel');

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  out: (t) => 1 - Math.pow(1 - t, 3),
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  expo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
};
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const img = (id, w, q = 75) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

/* ---------- header ---------- */
const hd = $('.hd');
const bar = $('.progress');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  if (hd) {
    hd.classList.toggle('solid', y > 12);
    const open = root.classList.contains('menu-open');
    const away = !open && y > 240 && y > lastY + 2 && !document.body.dataset.keephd;
    if (away) hd.classList.add('away');
    else if (y < lastY - 4 || y < 240) hd.classList.remove('away');
    root.classList.toggle('hd-hidden', hd.classList.contains('away'));
  }
  if (bar) {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
  }
  lastY = y;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- mobile menu ---------- */
const burger = $('.burger');
const mnav = $('#mnav');
function setMenu(open) {
  root.classList.toggle('menu-open', open);
  burger?.setAttribute('aria-expanded', String(open));
  burger?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (mnav) mnav.inert = !open;
  if (open) hd?.classList.remove('away');
}
if (burger && mnav) {
  mnav.inert = true;
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('a', mnav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 1023 && root.classList.contains('menu-open')) setMenu(false); });
}

/* ---------- split text into word masks, staggered by line ---------- */
export function split(el) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const o = document.createElement('span');
          o.className = 'ln';
          const i = document.createElement('span');
          i.textContent = p;
          o.appendChild(i);
          frag.appendChild(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('ln')) walk(n);
    });
  };
  walk(el);
  measure(el);
}
function measure(el) {
  let line = -1, top = null;
  $$('.ln', el).forEach((w) => {
    const t = Math.round(w.offsetTop);
    if (top === null || Math.abs(t - top) > 4) { line++; top = t; }
    w.style.setProperty('--l', line);
  });
}

/* ---------- reveals ---------- */
const hooks = new WeakMap();
export function onReveal(el, fn) { hooks.set(el, fn); io.observe(el); }
const io = new IntersectionObserver((es) => es.forEach((en) => {
  if (!en.isIntersecting) return;
  en.target.classList.add('in');
  hooks.get(en.target)?.(en.target);
  io.unobserve(en.target);
}), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });

export function revealAll(scope = document) {
  $$('[data-split]', scope).forEach(split);
  const els = $$('.split, .fade, .heat, .gitlog, .chart, .skills, .uptime, [data-count]' + (sda ? '' : ', .clip'), scope).filter((e) => !e.closest('[data-manual]'));
  if (still) { els.forEach((e) => { e.classList.add('in'); hooks.get(e)?.(e); }); return; }
  els.forEach((e) => { if (e.matches('[data-count]')) { if (!hooks.has(e)) hooks.set(e, countUp); } io.observe(e); });
}
if (document.fonts) document.fonts.ready.then(() => $$('[data-split-done]').forEach(measure));

/* ---------- counters (final value lives in the HTML) ---------- */
export function fmt(v, dec = 0) { return dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US'); }
export function countUp(el) {
  const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  if (still) { el.textContent = pre + fmt(to, dec) + suf; return; }
  const t0 = performance.now(), dur = 1400;
  const f = (now) => {
    const k = clamp((now - t0) / dur);
    el.textContent = pre + fmt(to * ease.expo(k), dec) + suf;
    if (k < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

/* ---------- magnetic buttons and card light ---------- */
export function interactive(scope = document) {
  if (!fine || still) return;
  $$('.mag', scope).forEach((b) => {
    if (b.dataset.magOn) return;
    b.dataset.magOn = '1';
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  $$('.cover', scope).forEach((c) => {
    const host = c.closest('a, .card, .rcard') || c;
    if (host.dataset.lightOn) return;
    host.dataset.lightOn = '1';
    host.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ---------- toasts ---------- */
let toastBox;
export function toast(msg, sub = '') {
  if (!toastBox) {
    toastBox = document.createElement('div');
    toastBox.className = 'toasts';
    toastBox.setAttribute('role', 'status');
    toastBox.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastBox);
  }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="ti" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8.5 6.5 12 13 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div>${esc(msg)}${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  toastBox.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 260); }, 2800);
}
export async function copyEmail() {
  try { await navigator.clipboard.writeText(person.email); toast(`Copied ${person.email}`, 'Paste it into any mail app'); }
  catch { location.href = `mailto:${person.email}`; }
}
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) { e.preventDefault(); copyEmail(); }
});

/* ---------- command palette ---------- */
const pages = [
  { g: 'Pages', t: 'Home', s: '/', href: './' },
  { g: 'Pages', t: 'Work', s: 'all projects', href: 'work.html' },
  { g: 'Pages', t: 'About', s: 'story, stack, open source', href: 'about.html' },
  { g: 'Pages', t: 'Contact', s: 'estimate, book a call', href: 'contact.html' },
];
const actions = [
  { g: 'Actions', t: 'Copy email address', s: person.email, run: copyEmail },
  { g: 'Actions', t: 'Estimate a project', s: 'contact', href: 'contact.html#estimate' },
  { g: 'Actions', t: 'Book a scope call', s: 'contact', href: 'contact.html#book' },
  { g: 'Actions', t: 'Request résumé by email', s: 'mailto', href: `mailto:${person.email}?subject=R%C3%A9sum%C3%A9%20request` },
];
const items = [...pages, ...projects.map((p) => ({ g: 'Projects', t: p.name, s: `${p.sector}, ${p.year}`, href: `project.html?id=${p.id}`, k: p.stack.join(' ') })), ...actions];
let pal, palInput, palList, sel = 0, shown = [];
function buildPal() {
  pal = document.createElement('dialog');
  pal.className = 'pal';
  pal.setAttribute('aria-label', 'Command menu');
  pal.innerHTML = `<div class="pal-in"><span aria-hidden="true">&gt;</span><label class="sr" for="pal-q">Search pages, projects and actions</label><input id="pal-q" type="text" autocomplete="off" spellcheck="false" placeholder="Jump to a page, project or action" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list"></div><div class="pal-list" id="pal-list" role="listbox"></div><div class="pal-foot" aria-hidden="true"><span>↑↓ move</span><span>↵ open</span><span>esc close</span></div>`;
  document.body.appendChild(pal);
  palInput = $('input', pal);
  palList = $('.pal-list', pal);
  palInput.addEventListener('input', () => { sel = 0; renderPal(); });
  palInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); renderPal(false); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); renderPal(false); }
    else if (e.key === 'Enter') { e.preventDefault(); run(shown[sel]); }
  });
  palList.addEventListener('click', (e) => { const b = e.target.closest('.pal-item'); if (b) run(shown[+b.dataset.i]); });
  pal.addEventListener('click', (e) => { if (e.target === pal) closePal(); });
  pal.addEventListener('cancel', (e) => { e.preventDefault(); closePal(); });
}
function renderPal(rebuild = true) {
  const q = palInput.value.trim().toLowerCase();
  if (rebuild) shown = items.filter((i) => !q || (i.t + ' ' + i.s + ' ' + (i.k || '')).toLowerCase().includes(q));
  if (!shown.length) { palList.innerHTML = `<p class="pal-empty">Nothing matches “${esc(q)}”. Try a project name, a technology like Go, or “email”.</p>`; palInput.removeAttribute('aria-activedescendant'); return; }
  let g = '', html = '';
  shown.forEach((it, i) => {
    if (it.g !== g) { g = it.g; html += `<div class="pal-group" role="presentation">${g}</div>`; }
    html += `<button type="button" class="pal-item" role="option" id="po-${i}" data-i="${i}" aria-selected="${i === sel}">${esc(it.t)}<small>${esc(it.s)}</small></button>`;
  });
  palList.innerHTML = html;
  palInput.setAttribute('aria-activedescendant', `po-${sel}`);
  $(`#po-${sel}`, palList)?.scrollIntoView({ block: 'nearest' });
}
function run(it) {
  if (!it) return;
  closePal();
  if (it.run) it.run();
  else location.href = it.href;
}
export function openPal() {
  if (!pal) buildPal();
  if (pal.open) return;
  palInput.value = '';
  sel = 0;
  renderPal();
  pal.showModal();
  palInput.focus();
}
function closePal() {
  if (!pal?.open) return;
  if (still) { pal.close(); return; }
  pal.classList.add('closing');
  setTimeout(() => { pal.classList.remove('closing'); pal.close(); }, 200);
}
$$('[data-cmdk]').forEach((b) => b.addEventListener('click', openPal));
addEventListener('keydown', (e) => {
  const typing = /input|textarea|select/i.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
  if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openPal(); return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); openPal(); }
  else if (e.key === 'h' || e.key === 'H') location.href = 'contact.html';
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) {} else $$('[data-cmdk] kbd').forEach((k) => { k.textContent = 'Ctrl K'; });

/* ---------- pinned sections: smoothed scroll progress ---------- */
const pins = [];
let looping = false, lastT = 0;
export function pin(el, render, { smooth = 9 } = {}) {
  const p = { el, render, cur: 0, target: 0, smooth, near: false };
  pins.push(p);
  new IntersectionObserver(([en]) => { p.near = en.isIntersecting; if (p.near) kick(); }, { rootMargin: '20% 0px' }).observe(el);
  measurePin(p);
  p.cur = p.target;
  render(p.cur);
  return p;
}
function measurePin(p) {
  const r = p.el.getBoundingClientRect();
  const span = r.height - innerHeight;
  p.target = span > 0 ? clamp(-r.top / span) : clamp((innerHeight - r.top) / (innerHeight + r.height));
}
function kick() { if (!looping) { looping = true; lastT = performance.now(); requestAnimationFrame(loop); } }
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  let active = false;
  for (const p of pins) {
    if (!p.near) continue;
    measurePin(p);
    const k = still ? 1 : 1 - Math.exp(-dt * p.smooth);
    p.cur += (p.target - p.cur) * k;
    if (Math.abs(p.target - p.cur) < 0.0004) p.cur = p.target;
    p.render(p.cur);
    if (p.cur !== p.target) active = true;
  }
  if (active) requestAnimationFrame(loop);
  else looping = false;
}
addEventListener('scroll', () => { if (pins.some((p) => p.near)) kick(); }, { passive: true });
addEventListener('resize', () => kick());

/* ---------- simple syntax colouring for code blocks ---------- */
const KW = {
  go: /\b(func|return|if|err|nil|for|range|select|case|default|var|package|import|type|struct)\b/g,
  ts: /\b(export|function|const|let|return|await|async|import|from|new|type)\b/g,
  sql: /\b(CREATE|INDEX|CONCURRENTLY|IF|NOT|EXISTS|ON|ALTER|TABLE|ADD|CONSTRAINT|EXCLUDE|USING|WITH|DESC)\b/g,
  sh: /^(\$)/gm,
};
export function highlight(src, lang) {
  const lines = src.split('\n');
  return lines.map((line) => {
    let h = esc(line);
    const cm = lang === 'sql' || lang === 'sh' ? /(--.*$)/ : /(\/\/.*$)/;
    let comment = '';
    const m = h.match(cm);
    if (m) { comment = m[1]; h = h.slice(0, m.index); }
    if (lang === 'sh') {
      h = h.replace(/^(\$) (\S+)/, '<span class="m">$1</span> <span class="f">$2</span>').replace(/^(✓)/, '<span class="s">$1</span>').replace(/^(!)/, '<span class="n">$1</span>');
    } else {
      h = h.replace(/(&quot;.*?&quot;|'.*?'|`.*?`)/g, '\u0001s$1\u0002')
        .replace(KW[lang] || KW.ts, '\u0001k$1\u0002')
        .replace(/\b(\d+(?:\.\d+)?)\b/g, '\u0001n$1\u0002')
        .replace(/\b([A-Za-z_]\w*)(?=\()/g, '\u0001f$1\u0002');
      h = h.replace(/\u0001(\w)/g, '<span class="$1">').replace(/\u0002/g, '</span>');
    }
    if (comment) h += `<span class="c">${comment}</span>`;
    return h || ' ';
  });
}

/* ---------- coded covers for projects ---------- */
export function cover(p) {
  const m = {
    ledger: `<div class="mk"><div class="mk-side"><i></i><i></i><i></i><i></i><i></i></div><div class="mk-main"><div class="mk-kpis"><div class="mk-kpi">MRR<b>€412k <em>+8%</em></b></div><div class="mk-kpi">Due<b>1,284</b></div><div class="mk-kpi">Month-end<b>40 s</b></div></div><div class="mk-bars">${[42, 55, 48, 62, 58, 71, 66, 79, 74, 88, 83, 92].map((h) => `<i style="--h:${h}%"></i>`).join('')}</div></div></div>`,
    terminal: `<div class="mk mk-term"><span class="m">$</span> <span class="f">npx parcelkit</span> init shop-api
<span class="s">✓</span> Detected Hono + Drizzle
<span class="s">✓</span> Generated 14 typed routes
<span class="s">✓</span> Wrote openapi.json <span class="m">(2.1kb)</span>
<span class="n">!</span> 1 route has no auth guard
  <span class="m">src/routes/webhooks.ts:12</span>

<span class="m">$</span> <span class="f">parcelkit</span> check --strict
<span class="s">✓</span> 0 breaking changes vs main</div>`,
    map: `<div class="mk"><div class="mk-map"><div class="mk-coast"></div>${[[22, 38, 0], [34, 62, .6], [48, 44, 1.2, 'w'], [16, 72, .3], [58, 76, 1.8], [40, 30, 2.2], [70, 58, .9]].map(([x, y, d, w]) => `<span class="mk-dot ${w || ''}" style="left:${x}%;top:${y}%;--dl:${d}s"></span>`).join('')}<div class="mk-card">Buoy 0417, swell<b>2.4 m</b><svg viewBox="0 0 140 30" fill="none" preserveAspectRatio="none"><path d="M0 20 C 15 8, 25 8, 35 16 S 55 26, 70 14 S 95 4, 105 12 S 125 22, 140 10" stroke="#4be6ff" stroke-width="2"/></svg></div></div></div>`,
    phones: `<div class="mk mk-phones"><div class="mk-phone"><div class="bar"></div><strong class="mh">Today’s visits</strong><div class="mk-slot on"><b>08:30 Maria L.</b>Medication check</div><div class="mk-slot"><b>10:15 João P.</b>Physio, 45 min</div><div class="mk-slot"><b>13:00 Inês R.</b>Wound dressing</div><div class="mk-slot"><b>15:30 Rui C.</b>Weekly review</div></div><div class="mk-phone"><div class="bar"></div><strong class="mh">Route progress</strong><div class="mk-ring"><span>72%</span></div><div class="mk-slot"><b>3 of 5 done</b>Next in 14 min</div><div class="mk-slot"><b>Offline</b>Syncs on signal</div></div></div>`,
    editor: `<div class="mk mk-ed"><strong class="mh">Launch plan, draft 3</strong><p>The beta opens to <mark>two hundred writers</mark><span class="cur" data-n="Lena"></span> on the first Monday of March, with a waitlist for everyone else.</p><p>Pricing stays flat for the first year, and every<span class="cur b" data-n="Tiago"></span> workspace gets version history by default.</p></div>`,
    events: `<div class="mk mk-ev"><div class="r"><span>time</span><span>event</span><span>carrier</span></div><div class="r"><span>14:02:11</span><span class="st2">arrived.port</span><span>MSC</span></div><div class="r"><span>14:02:09</span><span>gate.out</span><span>DHL</span></div><div class="r"><span>14:01:58</span><span class="ok2">delivered</span><span>CTT</span></div><div class="r"><span>14:01:51</span><span>customs.hold</span><span>Maersk</span></div><div class="r"><span>14:01:40</span><span class="st2">loaded</span><span>CMA</span></div><div class="r"><span>14:01:33</span><span class="ok2">delivered</span><span>UPS</span></div></div>`,
    migration: `<div class="mk mk-diff"><div class="c">-- 0042_orders_idx.sql</div><div class="del">- CREATE INDEX orders_customer_idx</div><div class="add">+ CREATE INDEX CONCURRENTLY</div><div class="add">+   IF NOT EXISTS orders_customer_idx</div><div>    ON orders (customer_id, created_at);</div><div> </div><div class="m">pg-tidy: SHARE lock avoided</div><div class="s">✓ safe to run on 41M rows</div></div>`,
    booking: `<div class="mk mk-book"><div class="h">Pick a time, Alvalade clinic</div>${['09:00', '09:45', '10:30', '11:15', '12:00', '14:00', '14:45', '15:30', '16:15', '17:00', '17:45', '18:30'].map((t, i) => `<i class="${i === 6 ? 'on' : i % 4 === 1 ? 'x' : ''}">${t}</i>`).join('')}</div>`,
  }[p.mock] || '';
  return `<div class="cover cv-${p.hue}" aria-hidden="true"><div class="glow"></div><div class="scr">${m}</div><div class="light"></div></div>`;
}

/* ---------- boot ---------- */
revealAll();
interactive();
