// Shared page behaviour: menu, magnetic buttons, line reveals, the brief form, counters.

export function initNav() {
  const nav = document.getElementById('nav');
  const btn = document.getElementById('menu-btn');
  if (!nav || !btn) return;
  const set = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('.nav-links a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
  });
}

export function initMagnetic() {
  if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const step = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) raf = requestAnimationFrame(step); else raf = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * 0.28; ty = (e.clientY - (r.top + r.height / 2)) * 0.38; go();
    });
    el.addEventListener('pointerleave', () => { tx = 0; ty = 0; go(); });
  });
}

/* Split a heading into lines so each can rise on its own. Element children stay whole. */
export function splitLines(el) {
  if (!el.dataset.src) el.dataset.src = el.innerHTML;
  el.innerHTML = el.dataset.src;
  const units = [];
  [...el.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      n.textContent.split(/(\s+)/).forEach((w) => { if (w.trim()) { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; units.push(s); } });
    } else if (n.nodeType === 1) units.push(n.cloneNode(true));
  });
  el.textContent = '';
  units.forEach((u, i) => { el.appendChild(u); if (i < units.length - 1 && u.className === 'w') el.appendChild(document.createTextNode(' ')); else if (i < units.length - 1) el.appendChild(document.createTextNode(' ')); });
  const lines = [];
  let top = null;
  units.forEach((u) => {
    const t = Math.round(u.offsetTop);
    const blockish = getComputedStyle(u).display === 'block';
    if (top === null || Math.abs(t - top) > 4 || blockish || (lines.length && lines[lines.length - 1].block)) { lines.push({ items: [], block: blockish }); top = t; }
    lines[lines.length - 1].items.push(u);
  });
  el.textContent = '';
  lines.forEach((ln, i) => {
    const outer = document.createElement('span'); outer.className = 'line';
    const inner = document.createElement('span'); inner.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
    ln.items.forEach((u, k) => { inner.appendChild(u); if (k < ln.items.length - 1) inner.appendChild(document.createTextNode(' ')); });
    outer.appendChild(inner); el.appendChild(outer);
    if (i < lines.length - 1) el.appendChild(document.createTextNode(' '));
  });
}

export function splitAll(root = document) {
  const els = [...root.querySelectorAll('[data-split]')];
  els.forEach(splitLines);
  let w = window.innerWidth;
  window.addEventListener('resize', () => { if (Math.abs(window.innerWidth - w) > 40) { w = window.innerWidth; els.forEach(splitLines); } });
}

export function countUp(el, dur = 1300) {
  const to = parseFloat(el.dataset.count);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = String(to); return; }
  const t0 = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - t0) / dur);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(tick);
  };
  el.textContent = '0';
  requestAnimationFrame(tick);
}

/* The project brief: validated, then written out as an email addressed to Sifat. */
export function initBrief(form) {
  if (!form) return;
  const done = form.querySelector('.form-done');
  const fields = {
    name: { el: form.elements.name, check: (v) => v.trim().length >= 2 ? '' : 'Please tell me your name.' },
    email: { el: form.elements.email, check: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter an email address I can reply to, like name@example.com.' },
    type: { el: form.elements.type, check: (v) => v ? '' : 'Choose what you need, even if it is “something else”.' },
    msg: { el: form.elements.msg, check: (v) => v.trim().length >= 20 ? '' : 'A few sentences about the project help me reply properly (20 characters or more).' }
  };
  const show = (key, msg) => {
    const f = fields[key]; const err = form.querySelector('#e-' + key);
    if (err) err.textContent = msg;
    f.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) f.el.setAttribute('aria-describedby', err.id);
  };
  Object.keys(fields).forEach((k) => {
    fields[k].el.addEventListener('blur', () => { if (fields[k].el.value) show(k, fields[k].check(fields[k].el.value)); });
    fields[k].el.addEventListener('input', () => { if (fields[k].el.getAttribute('aria-invalid') === 'true') show(k, fields[k].check(fields[k].el.value)); });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    Object.keys(fields).forEach((k) => { const m = fields[k].check(fields[k].el.value); show(k, m); if (m && !first) first = fields[k].el; });
    if (first) { first.focus(); done.hidden = true; return; }
    const v = (k) => form.elements[k].value.trim();
    const subject = `Project brief: ${v('type')} for ${v('name')}`;
    const body = [`Hi Sifat,`, ``, v('msg'), ``, `What I need: ${v('type')}`, `Timeline: ${v('when') || 'No fixed date'}`, ``, `${v('name')}`, `${v('email')}`].join('\n');
    const href = `mailto:hello@sifat.email?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    done.innerHTML = '';
    const h = document.createElement('h3'); h.textContent = 'Your email is written.';
    const p = document.createElement('p'); p.textContent = 'Your email app should open with the brief addressed to hello@sifat.email. Send it from there and I will reply, usually within a day. If nothing opened, use the button below or copy the text.';
    const row = document.createElement('div'); row.className = 'done-actions';
    const a = document.createElement('a'); a.className = 'btn btn-solid'; a.href = href; a.textContent = 'Open the email';
    const c = document.createElement('button'); c.type = 'button'; c.className = 'btn btn-ghost'; c.textContent = 'Copy the brief';
    c.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(`To: hello@sifat.email\nSubject: ${subject}\n\n${body}`); c.textContent = 'Copied'; } catch (err) { c.textContent = 'Copy not allowed here'; }
    });
    row.append(a, c); done.append(h, p, row);
    done.hidden = false; done.focus({ preventScroll: true });
    window.location.href = href;
  });
}
