// Series page: series.html?id=<series id>
import { SERIES, seriesById, collection, img } from './data/series.js';
import { $, initHeader, createViewer } from './common.js';
import { initGrain, initLines, initReveals, reveal, initMagnetic, canMorph, setHint, morphFromElement } from './cine.js';

initHeader();
initGrain();

const param = new URLSearchParams(location.search).get('id');
const series = param ? seriesById(param) : SERIES[0];

if (!series) renderMissing();
else render(series);
try { sessionStorage.removeItem('kenzo.vt'); } catch { /* storage blocked */ }
initLines();
reveal($('.s-hero'));
initReveals('.reveal-up, .s-cta');
initMagnetic();

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function renderMissing() {
  document.title = 'Series not found | Kenzo Arai';
  $('[data-s-title]').textContent = 'That series is not here.';
  $('[data-s-crumb]').textContent = 'Not found';
  const intro = $('[data-s-intro]');
  intro.textContent = 'The link may be old. These are the series on the site:';
  const facts = $('[data-s-facts]');
  facts.replaceWith(Object.assign(document.createElement('ul'), { className: 's-missing' }));
  const ul = $('.s-missing');
  SERIES.forEach(s => {
    const li = el('li');
    const a = el('a', null, s.title);
    a.href = `series.html?id=${s.id}`;
    li.append(a);
    ul.append(li);
  });
}

function render(s) {
  const photos = collection(s.id);
  const pos = SERIES.indexOf(s);
  document.title = `${s.title}: ${s.place} | Kenzo Arai`;
  document.documentElement.style.setProperty('--accent', s.color);
  const desc = document.querySelector('meta[name="description"]');
  desc.setAttribute('content', `${s.title}, a photo series by Kenzo Arai. ${s.summary}`);
  $('[data-s-crumb]').textContent = s.title;
  $('[data-s-kicker]').textContent = `Series ${pos + 1} of ${SERIES.length}`;
  $('[data-s-title]').textContent = s.title;
  $('[data-s-intro]').textContent = s.intro;
  const facts = $('[data-s-facts]');
  [['Where', s.place], ['When', s.years], ['Frames', `${photos.length} shown here`], ['Cameras', s.camera]].forEach(([k, v]) => {
    const d = el('div'); d.append(el('dt', null, k), el('dd', null, v)); facts.append(d);
  });

  const viewer = createViewer();

  // Cover: the photo the visitor clicked on the home page, or the series cover
  const vt = window.kenzoVT;
  const wanted = vt && vt.id === s.id && photos.some(p => p.id === vt.photo) ? vt.photo : s.cover;
  const coverIndex = Math.max(0, photos.findIndex(p => p.id === wanted));
  const cover = photos[coverIndex];
  const coverImg = $('[data-s-cover-img]');
  const hi = img.crop(cover, 2000, 1000, 74);
  if (vt && vt.src && coverImg.getAttribute('src') === vt.src) {
    // keep the cached frame for the morph, then swap in the full-width file once it is ready
    const pre = new Image();
    pre.onload = () => { coverImg.src = hi; };
    pre.src = hi;
  } else coverImg.src = hi;
  coverImg.alt = cover.alt;
  $('[data-s-cover-cap]').textContent = `${cover.title}. ${cover.place}, ${cover.year}`;
  const coverBtn = $('[data-s-cover-btn]');
  coverBtn.setAttribute('aria-label', `${cover.title}: open full size`);
  coverBtn.addEventListener('click', () => viewer.open(photos, coverIndex, coverBtn));
  $('[data-s-cover]').hidden = false;

  // Editorial sequence: wide frame with side caption, a pair, then text beside a tall frame
  const seq = $('[data-s-seq]');
  const rest = photos.map((p, i) => ({ p, i })).filter(x => x.i !== coverIndex);
  const essay = [...s.essay];
  const pattern = ['wide', 'pair', 'text'];
  let k = 0;
  const shot = ({ p, i }, w, h, cls) => {
    const fig = el('figure', `shot ${cls} reveal-up`);
    const b = el('button', 'shot-open');
    b.type = 'button';
    b.setAttribute('aria-label', `${p.title}, ${p.place}: open full size`);
    const im = el('img');
    im.src = img.crop(p, w, h, 72);
    im.alt = p.alt;
    im.width = w; im.height = h;
    im.loading = 'lazy'; im.decoding = 'async';
    b.append(im);
    b.addEventListener('click', () => viewer.open(photos, i, b));
    const cap = el('figcaption');
    cap.append(el('span', 'shot-title', p.title), el('span', 'shot-place', `${p.place}, ${p.year}`));
    fig.append(b, cap);
    return fig;
  };
  while (rest.length) {
    let type = pattern[k++ % pattern.length];
    if (type === 'pair' && rest.length < 2) type = 'wide';
    const block = el('div', `blk blk-${type}`);
    if (type === 'wide') {
      const item = rest.shift();
      block.append(shot(item, 1500, 1000, 'is-wide'));
      const aside = el('div', 'blk-aside');
      aside.append(el('p', 'aside-note', item.p.note || ''), el('p', 'aside-kit', `${item.p.camera}, ${item.p.lens}`));
      block.append(aside);
    } else if (type === 'pair') {
      block.append(shot(rest.shift(), 800, 1000, 'is-half'), shot(rest.shift(), 800, 1000, 'is-half'));
    } else {
      const text = el('div', 'blk-text');
      text.append(el('p', null, essay.shift() || rest[0].p.note || ''));
      block.append(text, shot(rest.shift(), 900, 1125, 'is-tall'));
    }
    seq.append(block);
  }
  if (essay.length) {
    const tail = el('div', 'blk blk-tail');
    essay.forEach(t => tail.append(el('p', null, t)));
    seq.append(tail);
  }
  $('[data-s-seq-wrap]').hidden = false;

  $('[data-s-print]').href = `index.html?print=${cover.id}#prints`;
  $('[data-s-cta]').hidden = false;

  // Previous and next series
  const pager = $('[data-s-pager]');
  const card = (t, label, cls) => {
    const a = el('a', `pager-card ${cls}`);
    a.href = `series.html?id=${t.id}`;
    const c = collection(t.id).find(p => p.id === t.cover);
    const im = el('img');
    im.src = img.crop(c, 900, 560, 70); im.alt = ''; im.width = 900; im.height = 560; im.loading = 'lazy';
    const body = el('span', 'pager-body');
    body.append(el('span', 'pager-label', label), el('span', 'pager-title', t.title), el('span', 'pager-meta', `${t.place}, ${t.years}`));
    a.append(im, body);
    a.addEventListener('click', e => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      setHint(a.href, c.id, im.complete && im.naturalWidth ? im.currentSrc || im.src : '');
      if (!canMorph()) return;
      e.preventDefault();
      morphFromElement(a.href, im);
    });
    return a;
  };
  const prev = SERIES[(pos - 1 + SERIES.length) % SERIES.length];
  const next = SERIES[(pos + 1) % SERIES.length];
  pager.append(card(prev, 'Previous series', 'is-prev'), card(next, 'Next series', 'is-next'));
  pager.hidden = false;
}
