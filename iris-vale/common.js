// Shared by every page: header state, the mobile menu, line reveals, springy buttons,
// counting numbers and named view transitions to the case pages.
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initHeader({ isSolid } = {}) {
  const head = document.getElementById('site-head');
  if (!head) return () => {};
  const menuBtn = head.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  const menuText = menuBtn.querySelector('.menu-btn-text');

  const onScroll = () => head.classList.toggle('is-scrolled', isSolid ? isSolid() : scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuText.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
    head.classList.toggle('menu-open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  return onScroll;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Wrap each rendered line of an element in a mask, so lines can rise in one by one.
export function splitLines(el) {
  const text = el.dataset.text || el.textContent.replace(/\s+/g, ' ').trim();
  el.dataset.text = text;
  const words = text.split(' ');
  el.innerHTML = words.map(w => `<span class="w">${escapeHtml(w)}</span>`).join(' ');
  const lines = [];
  let top = null;
  el.querySelectorAll('.w').forEach(w => {
    const t = Math.round(w.offsetTop);
    if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
    lines[lines.length - 1].push(w.textContent);
  });
  el.innerHTML = lines.map((l, i) => `<span class="ln"><span class="ln-i" style="--i:${i}">${escapeHtml(l.join(' '))}</span></span>`).join(' ');
}

export function initLineReveals(root = document) {
  const els = [...root.querySelectorAll('[data-lines]')];
  const run = () => els.forEach(splitLines);
  run();
  let t = 0, w = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === w) return; // ignore mobile toolbar height changes
    w = innerWidth;
    clearTimeout(t);
    t = setTimeout(run, 150);
  });
  return run;
}

// Buttons lean toward the cursor and spring back.
export function initMagnetic(selector = '.btn, .nav-cta a, .reel-btn, .study') {
  if (prefersReducedMotion() || !matchMedia('(pointer: fine)').matches) return;
  document.addEventListener('pointermove', e => {
    const el = e.target.closest(selector);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    const k = el.classList.contains('study') ? 4 : 8;
    el.style.setProperty('--mx', `${(dx * k).toFixed(2)}px`);
    el.style.setProperty('--my', `${(dy * k * 0.8).toFixed(2)}px`);
    el.classList.add('is-magnet');
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const el = e.target.closest(selector);
    if (!el || el.contains(e.relatedTarget)) return;
    el.style.setProperty('--mx', '0px');
    el.style.setProperty('--my', '0px');
  });
}

// Count a number up from zero; keeps any prefix and suffix ("−40%", "9 days", "1,280").
export function countUp(el, { duration = 1400 } = {}) {
  const raw = el.dataset.final || el.textContent.trim();
  el.dataset.final = raw;
  const m = raw.match(/^([^\d]*)([\d,.]+)(.*)$/);
  if (!m || prefersReducedMotion()) { el.textContent = raw; return; }
  const [, pre, num, post] = m;
  const target = parseFloat(num.replace(/,/g, ''));
  const decimals = (num.split('.')[1] || '').length;
  const comma = num.includes(',');
  const fmt = v => {
    const s = v.toFixed(decimals);
    return comma ? Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals }) : s;
  };
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - t, 4);
    el.textContent = pre + fmt(target * e) + post;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Name the title (and photo) of the clicked project so the browser morphs them into
// the case page's heading and hero image during the cross-document view transition.
export function initViewTransitionNames({ title, media }) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="project.html"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    document.querySelectorAll('[style*="view-transition-name"]').forEach(el => { el.style.viewTransitionName = ''; });
    const t = title(a);
    const m = media(a);
    if (t) t.style.viewTransitionName = 'case-title';
    if (m) m.style.viewTransitionName = 'case-media';
  });
}
