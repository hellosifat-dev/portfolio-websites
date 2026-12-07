// Full-screen viewer: keyboard (arrows, Home/End, Esc, I for info, F for favourite), swipe and drag,
// double-click zoom with pan, a filmstrip of the current set, EXIF and a live RGB histogram of the frame.
import { $, $$, esc, icon, spinner, trap, store, clamp, REDUCE, src, story, toast } from './core.js';
import { printForFrame } from './data.js';

export const favs = {
  all: () => store.get('fav', []),
  has: id => favs.all().includes(id),
  toggle(id) { const a = favs.all(); const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); store.set('fav', a); document.dispatchEvent(new CustomEvent('favs')); return i < 0; },
};

let lb, list = [], idx = 0, origin = null, release, lastFocus, onChange;
const W = () => Math.min(2400, Math.round(innerWidth * Math.min(devicePixelRatio || 1, 2) / 400) * 400 || 1600);

function build() {
  lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = `
    <div class="lb-bar">
      <p class="lb-count" aria-live="polite"></p>
      <button class="lb-tool" type="button" data-fav aria-pressed="false">${icon.heart}<span class="t">Light table</span></button>
      <button class="lb-tool" type="button" data-info aria-pressed="false" aria-controls="lb-info">${icon.info}<span class="t">Details</span></button>
      <button class="x" type="button" data-close aria-label="Close viewer">${icon.x}</button>
    </div>
    <div class="lb-stage">
      <div class="lb-track"></div>
      <div class="lb-spin" aria-hidden="true">${spinner}</div>
      <button class="lb-nav lb-prev" type="button" aria-label="Previous photo">${icon.left}</button>
      <button class="lb-nav lb-next" type="button" aria-label="Next photo">${icon.right}</button>
      <p class="lb-cap"></p>
    </div>
    <aside class="lb-info" id="lb-info"><div class="lb-info-in"></div></aside>
    <div class="lb-strip" role="group" aria-label="Photos in this set"></div>`;
  document.body.append(lb);
  lb.querySelector('[data-close]').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => go(idx - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => go(idx + 1));
  lb.querySelector('[data-info]').addEventListener('click', toggleInfo);
  lb.querySelector('[data-fav]').addEventListener('click', toggleFav);
  lb.querySelector('.lb-strip').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  lb.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(list.length - 1); }
    else if (e.key.toLowerCase() === 'i') toggleInfo();
    else if (e.key.toLowerCase() === 'f') toggleFav();
  });
  gestures(lb.querySelector('.lb-stage'));
}

function toggleInfo() {
  const on = !lb.classList.contains('info');
  lb.classList.toggle('info', on);
  lb.querySelector('[data-info]').setAttribute('aria-pressed', on);
  store.set('lbinfo', on);
  if (on) histogram(list[idx]);
}
function toggleFav() {
  const f = list[idx]; const on = favs.toggle(f.id);
  paintFav();
  toast(on ? `Added "${f.title}" to your light table.` : 'Removed from your light table.');
}
function paintFav() { const b = lb.querySelector('[data-fav]'); const on = favs.has(list[idx].id); b.setAttribute('aria-pressed', on); b.querySelector('svg path').setAttribute('fill', on ? 'currentColor' : 'none'); }

function imgFor(f, i) {
  const im = new Image();
  im.className = 'lb-img';
  im.alt = f.alt;
  im.decoding = 'async';
  im.draggable = false;
  im.src = src(f.img, W());
  im.dataset.i = i;
  return im;
}

function render(dir = 0) {
  const f = list[idx];
  const track = lb.querySelector('.lb-track'), stage = lb.querySelector('.lb-stage');
  const old = track.querySelector('.lb-img:not(.leaving)');
  const im = imgFor(f, idx);
  stage.classList.add('loading');
  const ready = () => stage.classList.remove('loading');
  if (im.complete) ready(); else im.addEventListener('load', ready, { once: true });
  if (old && !REDUCE) {
    old.classList.add('leaving');
    old.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-dir * 6}%)` }], { duration: 220, easing: 'cubic-bezier(.55,0,.8,.25)', fill: 'forwards' }).onfinish = () => old.remove();
    im.animate([{ opacity: 0, transform: `translateX(${dir * 8}%)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  } else if (old) old.remove();
  track.append(im);
  zoom = 1; pan = [0, 0]; stage.classList.remove('zoomed');
  lb.querySelector('.lb-count').innerHTML = `<b>${esc(f.code)}</b>&nbsp;&nbsp;${idx + 1} of ${list.length}`;
  lb.querySelector('.lb-cap').innerHTML = `<b>${esc(f.title)}</b>, ${esc(f.place)}, ${f.year}`;
  $$('.lb-strip button', lb).forEach((b, i) => b.setAttribute('aria-current', i === idx ? 'true' : 'false'));
  const cur = lb.querySelector(`.lb-strip button[data-i="${idx}"]`);
  if (cur) cur.parentElement.scrollTo({ left: cur.offsetLeft - lb.clientWidth / 2 + 36, behavior: REDUCE ? 'auto' : 'smooth' });
  info(f);
  paintFav();
  // preload neighbours
  [idx - 1, idx + 1].forEach(j => { const n = list[(j + list.length) % list.length]; if (n) { const p = new Image(); p.src = src(n.img, W()); } });
  if (onChange) onChange(f);
}

function info(f) {
  const e = f.exif, st = f.story && story(f.story), pr = printForFrame(f.id);
  lb.querySelector('.lb-info-in').innerHTML = `
    <p class="edge">Frame ${esc(f.code)}${st ? `, ${esc(st.title)}` : f.type === 'portrait' ? ', portraits' : ''}</p>
    <h2>${esc(f.title)}</h2>
    <p class="where">${esc(f.place)}, ${esc(f.country)}<br><span class="small num">${new Date(f.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, ${Math.abs(f.lat).toFixed(3)}° ${f.lat >= 0 ? 'N' : 'S'}, ${Math.abs(f.lon).toFixed(3)}° ${f.lon >= 0 ? 'E' : 'W'}</span></p>
    <p class="note">${esc(f.note)}</p>
    <dl class="exif">
      <div class="wide"><dt>Camera</dt><dd>${esc(e.camera)}</dd></div>
      <div class="wide"><dt>Lens</dt><dd>${esc(e.lens)}</dd></div>
      <div><dt>Aperture</dt><dd>f/${e.aperture}</dd></div>
      <div><dt>Shutter</dt><dd>${esc(e.shutter)}</dd></div>
      <div><dt>ISO</dt><dd>${e.iso}</dd></div>
      <div><dt>Focal length</dt><dd>${e.focal} mm</dd></div>
      <div class="wide"><dt>${e.film === 'Digital' ? 'Capture' : 'Film'}</dt><dd>${esc(e.film === 'Digital' ? 'Digital, 14-bit RAW' : e.film)}</dd></div>
    </dl>
    <div class="histo"><canvas width="320" height="92" aria-hidden="true"></canvas><span>Histogram</span></div>
    <div class="lb-links">${pr ? `<a class="btn btn-solid btn-sm" href="print.html?id=${pr.id}">Buy this as a print</a>` : ''}${st ? `<a class="textbtn" href="story.html?id=${st.id}">Read the story: ${esc(st.title)}</a>` : ''}</div>`;
  if (lb.classList.contains('info')) histogram(f);
}

// RGB histogram from a small CORS-enabled copy of the frame; hides itself if pixels are not readable
const hcache = new Map();
function histogram(f) {
  const cv = lb.querySelector('.histo canvas'); if (!cv) return;
  const draw = data => {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
    const max = Math.max(...data.r, ...data.g, ...data.b) || 1;
    const t0 = performance.now();
    const frameFn = now => {
      const k = REDUCE ? 1 : clamp((now - t0) / 500); const e = 1 - Math.pow(1 - k, 3);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      [['r', 'rgba(220,70,60,.55)'], ['g', 'rgba(90,190,110,.5)'], ['b', 'rgba(80,130,240,.55)']].forEach(([c, col]) => {
        ctx.beginPath(); ctx.moveTo(0, h);
        data[c].forEach((v, i) => ctx.lineTo(i / 63 * w, h - Math.pow(v / max, .6) * (h - 6) * e));
        ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      if (k < 1) requestAnimationFrame(frameFn);
    };
    requestAnimationFrame(frameFn);
  };
  if (hcache.has(f.id)) { const d = hcache.get(f.id); if (d) draw(d); else cv.parentElement.hidden = true; return; }
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = 120; c.height = Math.round(120 / f.ar);
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height);
      const px = x.getImageData(0, 0, c.width, c.height).data, d = { r: new Array(64).fill(0), g: new Array(64).fill(0), b: new Array(64).fill(0) };
      for (let i = 0; i < px.length; i += 4) { d.r[px[i] >> 2]++; d.g[px[i + 1] >> 2]++; d.b[px[i + 2] >> 2]++; }
      hcache.set(f.id, d);
      if (list[idx] && list[idx].id === f.id) draw(d);
    } catch { hcache.set(f.id, null); cv.parentElement.hidden = true; }
  };
  im.onerror = () => { hcache.set(f.id, null); cv.parentElement.hidden = true; };
  im.src = src(f.img, 160);
}

function go(i) {
  if (!list.length) return;
  const n = (i + list.length) % list.length;
  if (n === idx) return;
  const dir = i > idx ? 1 : -1;
  idx = n; render(dir);
}

// gestures: swipe left/right to change, drag down to close, double-click/tap to zoom, drag to pan when zoomed
let zoom = 1, pan = [0, 0];
function gestures(stage) {
  let sx = 0, sy = 0, dx = 0, dy = 0, down = false, axis = null, lastTap = 0, p0 = [0, 0];
  const img = () => stage.querySelector('.lb-img:not(.leaving)');
  const applyZoom = () => { const im = img(); if (im) im.style.transform = zoom > 1 ? `translate(${pan[0]}px, ${pan[1]}px) scale(${zoom})` : ''; stage.classList.toggle('zoomed', zoom > 1); };
  const toggleZoom = (x, y) => {
    const im = img(); if (!im) return;
    if (zoom > 1) { zoom = 1; pan = [0, 0]; }
    else { const r = im.getBoundingClientRect(); zoom = 2.2; pan = [(r.left + r.width / 2 - x) * (zoom - 1), (r.top + r.height / 2 - y) * (zoom - 1)]; }
    applyZoom();
  };
  stage.addEventListener('dblclick', e => { if (e.target.closest('button')) return; toggleZoom(e.clientX, e.clientY); });
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || e.button !== 0) return;
    down = true; sx = e.clientX; sy = e.clientY; dx = dy = 0; axis = null; p0 = [...pan];
    stage.setPointerCapture(e.pointerId);
    if (e.pointerType !== 'mouse') { const now = Date.now(); if (now - lastTap < 280) { toggleZoom(e.clientX, e.clientY); down = false; } lastTap = now; }
  });
  stage.addEventListener('pointermove', e => {
    if (!down) return;
    dx = e.clientX - sx; dy = e.clientY - sy;
    const im = img(); if (!im) return;
    if (zoom > 1) { pan = [p0[0] + dx, p0[1] + dy]; im.style.transition = 'none'; applyZoom(); return; }
    if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    im.style.transition = 'none';
    if (axis === 'x') im.style.transform = `translateX(${dx}px) rotate(${dx / 120}deg)`;
    if (axis === 'y' && dy > 0) { im.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 300) / 1200})`; lb.style.backgroundColor = `rgba(8,8,9,${.97 - Math.min(dy, 300) / 500})`; }
  });
  const end = () => {
    if (!down) return; down = false;
    const im = img(); if (!im) return;
    im.style.transition = '';
    lb.style.backgroundColor = '';
    if (zoom > 1) return;
    if (axis === 'x' && Math.abs(dx) > Math.min(120, innerWidth * .18)) { im.style.transform = ''; go(idx + (dx < 0 ? 1 : -1)); }
    else if (axis === 'y' && dy > 140) close();
    else im.style.transform = '';
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
}

/** Open the viewer on `frames` at index `i`. `fromEl` is the clicked thumbnail for the opening flight. */
export function openLightbox(frames, i, fromEl, cb) {
  if (!lb) build();
  list = frames; idx = clamp(i, 0, frames.length - 1); origin = fromEl; onChange = cb;
  lastFocus = document.activeElement;
  lb.querySelector('.lb-strip').innerHTML = list.map((f, j) => `<button type="button" data-i="${j}" aria-label="${esc(f.title)}"><img src="${src(f.img, 160, 116)}" alt="" loading="lazy"></button>`).join('');
  lb.querySelector('.lb-track').innerHTML = '';
  if (store.get('lbinfo', false) && innerWidth > 920) { lb.classList.add('info'); lb.querySelector('[data-info]').setAttribute('aria-pressed', 'true'); }
  render(0);
  document.body.style.overflow = 'hidden';
  lb.classList.add('on');
  release = trap(lb, close);
  setTimeout(() => lb.querySelector('[data-close]').focus(), 30);
  // the thumbnail flies to its place in the viewer
  const im = lb.querySelector('.lb-img');
  if (fromEl && !REDUCE) {
    const a = fromEl.getBoundingClientRect();
    const fly = () => {
      const b = im.getBoundingClientRect(); if (!b.width) return;
      im.animate([{ transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width}, ${a.height / b.height})`, clipPath: 'inset(0)' }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    if (im.complete) fly(); else im.addEventListener('load', fly, { once: true });
  }
}
export function close() {
  if (!lb || !lb.classList.contains('on')) return;
  lb.classList.remove('on');
  document.body.style.overflow = '';
  release && release();
  if (onChange) onChange(null);
  const target = origin && document.contains(origin) ? origin : lastFocus;
  target && target.focus && target.focus({ preventScroll: true });
}
