// Micro-craft shared by every page: line-by-line text reveals, numbers that count
// up, and buttons that lean towards the cursor.

/**
 * Wraps each rendered line of a plain-text element in a mask so it can rise into
 * view. Re-run on resize: lines are measured, not guessed.
 */
export function splitLines(el) {
  const text = el.dataset.lines ?? (el.dataset.lines = el.textContent.trim().replace(/\s+/g, ' '));
  el.textContent = '';
  const words = text.split(' ').map((w, i, arr) => {
    const s = document.createElement('span');
    s.className = 'word';
    s.textContent = w + (i < arr.length - 1 ? ' ' : '');
    el.appendChild(s);
    return s;
  });
  const lines = [];
  let top = null;
  words.forEach((w) => {
    const t = w.offsetTop;
    if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; }
    lines[lines.length - 1].push(w);
  });
  el.textContent = '';
  lines.forEach((ws, i) => {
    const line = document.createElement('span');
    line.className = 'line';
    const inner = document.createElement('span');
    inner.className = 'line-inner';
    inner.style.setProperty('--i', i);
    inner.textContent = ws.map((w) => w.textContent).join('');
    line.appendChild(inner);
    el.appendChild(line);
  });
}

export function splitAll(scope = document) {
  const els = [...scope.querySelectorAll('[data-split]')];
  const run = () => els.forEach(splitLines);
  run();
  let w = window.innerWidth;
  let timer = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === w) return;
    w = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(run, 160);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
}

/**
 * Counts the number inside a stat ("410k", "1.4 s", "99.7%") up from zero.
 * The animated copy is hidden from screen readers; the real value stays readable.
 */
export function prepareCount(el) {
  if (el.dataset.count) return;
  const value = el.textContent.trim();
  const m = value.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
  if (!m) return;
  el.dataset.count = value;
  el.innerHTML = '';
  const shown = document.createElement('span');
  shown.setAttribute('aria-hidden', 'true');
  shown.className = 'count-shown';
  shown.textContent = value;
  const real = document.createElement('span');
  real.className = 'sr-only';
  real.textContent = value;
  el.append(shown, real);
}

export function countUp(el, duration = 1400) {
  prepareCount(el);
  const value = el.dataset.count;
  const shown = el.querySelector('.count-shown');
  if (!value || !shown) return;
  const m = value.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
  const target = parseFloat(m[2]);
  const decimals = (m[2].split('.')[1] || '').length;
  const t0 = performance.now();
  cancelAnimationFrame(Number(el.dataset.raf || 0));
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - p, 4);
    shown.textContent = m[1] + (target * e).toFixed(decimals) + m[3];
    if (p < 1) el.dataset.raf = String(requestAnimationFrame(tick));
  };
  el.dataset.raf = String(requestAnimationFrame(tick));
}

/** Buttons drift a little towards the cursor and spring back when it leaves. */
export function magnetic(els, isCalm) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  els.forEach((el) => {
    el.classList.add('is-magnetic');
    el.addEventListener('pointermove', (e) => {
      if (isCalm()) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.setProperty('--mx', `${(x * 10).toFixed(2)}px`);
      el.style.setProperty('--my', `${(y * 8).toFixed(2)}px`);
      el.style.setProperty('--hx', `${((x + 0.5) * 100).toFixed(1)}%`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
    });
  });
}
