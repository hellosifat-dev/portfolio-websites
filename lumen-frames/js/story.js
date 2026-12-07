// Story detail (?id=): hero, intro, a pinned route that draws itself with scroll, chapters with
// frames that open in the viewer, the kit and the book, then previous and next stories.
import { $, $$, esc, eur, clamp, lerp, params, REDUCE, pinProgress, reveal, plates, magnetic, toast, addToCart } from './core.js';
import { STORIES, FRAMES, frame, src, srcset } from './data.js';
import { routeMap } from './map.js';
import { openLightbox } from './lightbox.js';
import { prevNext } from './ui.js';

const id = params.get('id');
const i = STORIES.findIndex(s => s.id === id);
const s = STORIES[i];
const root = $('[data-story]');

if (!s) {
  document.title = 'Story not found | Lumen Frames';
  root.innerHTML = `<section class="phead wrap nf-inline" aria-labelledby="nf-title">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="stories.html">Stories</a></nav>
    <h1 class="h1" id="nf-title">That story is not on the shelf</h1>
    <p class="lede">The link may be cut short. These six are:</p>
    <ul class="nf-list">${STORIES.map(x => `<li><a class="textbtn" href="story.html?id=${x.id}">${esc(x.title)}</a></li>`).join('')}</ul>
  </section>`;
  reveal();
} else render();

function render() {
  document.title = `${s.title}, ${s.region} | Lumen Frames`;
  $('meta[name="description"]').setAttribute('content', s.lede);
  const hero = frame(s.hero);
  const img = $('[data-sh-img]');
  img.style.viewTransitionName = `st-${s.id}`;
  img.innerHTML = `<img src="${src(hero.img, 1600)}" srcset="${srcset(hero.img, [800, 1200, 1600, 2400])}" sizes="100vw" alt="${esc(hero.alt)}" fetchpriority="high" decoding="async">`;
  $('[data-crumb]').textContent = s.title;
  $('[data-when]').textContent = s.dates;
  $('[data-title]').textContent = s.title;
  $('[data-region]').textContent = s.region;
  $('[data-lede]').textContent = s.lede;
  $('[data-intro]').innerHTML = s.intro.map(p => `<p>${esc(p)}</p>`).join('');
  $('[data-stats]').innerHTML = [['Days', s.days], ['Kilometres', s.km], ['Frames', s.frames], ['Rolls', s.rolls]]
    .map(([t, n]) => `<div><dt>${t}</dt><dd data-count="${n}">${n.toLocaleString('en-GB')}</dd></div>`).join('');

  // ---- route, drawn by scroll ----
  const map = routeMap($('[data-map]'), s, { labels: true, inset: (w) => w > 920 ? { l: Math.min(.38, 500 / w), r: .05, t: .1, b: .06 } : { l: 0, r: 0, t: .1, b: .36 } });
  const modeWord = { start: 'Start', walk: 'Foot', drive: 'Road', flight: 'Air', boat: 'Boat', ferry: 'Ferry', train: 'Rail', bike: 'Bicycle' };
  const dayEl = $('[data-day]'), kmEl = $('[data-km]'), placeEl = $('[data-place]'), modeEl = $('[data-mode]');
  const n = s.stops.length - 1;
  let lastStop = -1;
  pinProgress($('#route'), p => {
    const q = REDUCE ? n : clamp((p - .05) / .85) * n;
    map.setProgress(q);
    const k = Math.min(Math.floor(q), n - 1), f = q - k, a = s.stops[k], b = s.stops[Math.min(k + 1, n)];
    kmEl.textContent = Math.round(lerp(a.km, b.km, f)).toLocaleString('en-GB');
    dayEl.textContent = Math.max(1, Math.round(lerp(a.day, b.day, f)));
    const near = Math.round(q);
    if (near !== lastStop) {
      lastStop = near;
      placeEl.textContent = s.stops[near].name;
      modeEl.textContent = modeWord[s.stops[Math.max(1, Math.ceil(q))]?.mode] || 'Foot';
      if (!REDUCE) placeEl.animate([{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  });

  // ---- chapters ----
  const storyFrames = FRAMES.filter(f => f.story === s.id);
  $('[data-chapters]').innerHTML = s.chapters.map((c, ci) => {
    const fr = c.frames.map(frame).filter(Boolean);
    return `<li class="ch" data-reveal>
      <div class="ch-head"><span class="edge num">Chapter ${ci + 1}</span><span class="small">${esc(c.when)}, ${esc(s.stops[c.stop].name)}</span></div>
      <h3 class="h3">${esc(c.title)}</h3>
      <p class="body">${esc(c.text)}</p>
      ${fr.length ? `<div class="ch-frames ch-n${Math.min(fr.length, 3)}">${fr.map(f => `<button class="ch-f plate" type="button" data-frame="${f.id}" data-af="View" aria-label="View ${esc(f.title)} full screen" style="aspect-ratio:${f.ar}"><img src="${src(f.img, 900)}" srcset="${srcset(f.img, [480, 900, 1400])}" sizes="(max-width: 900px) 90vw, 30vw" alt="${esc(f.alt)}" loading="lazy" decoding="async"><span class="ch-code edge num">${esc(f.code)}</span></button>`).join('')}</div>` : `<p class="ch-none small">No frames from this stretch made the book. Some roads are for walking.</p>`}
    </li>`;
  }).join('');
  const viewList = storyFrames.length ? storyFrames : s.chapters.flatMap(c => c.frames.map(frame)).filter(Boolean);
  $$('[data-frame]').forEach(b => b.addEventListener('click', () => {
    const at = viewList.findIndex(f => f.id === b.dataset.frame);
    openLightbox(viewList, Math.max(0, at), b.querySelector('img'));
  }));

  // ---- kit and book ----
  $('[data-kit]').innerHTML = s.kit.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  const left = s.book.copies - s.book.sold, cov = frame(s.cover);
  $('[data-book]').innerHTML = `
    <div class="bk-cover bk-cover-lg"><span class="bk-spine" aria-hidden="true"></span><img src="${src(cov.img, 700, 930)}" alt="" loading="lazy" decoding="async"><span class="bk-title" aria-hidden="true">${esc(s.title)}</span></div>
    <div class="book-info">
      <h3 class="h3">The book</h3>
      <p class="body">${s.book.pages} pages, ${esc(s.book.binding.toLowerCase())}. Printed in a run of ${s.book.copies}, numbered by hand.</p>
      <div class="bk-run" style="--p:${Math.round(s.book.sold / s.book.copies * 100)}%"><span class="bk-bar" aria-hidden="true"><i></i></span><span class="small num">${left ? `${left} of ${s.book.copies} left` : 'Sold out'}</span></div>
      <div class="bk-buy"><b class="num">${eur(s.book.price)}</b><button class="btn btn-solid magnetic" type="button" data-buy${left ? '' : ' disabled'}><span class="btn-in">Add the book to cart</span></button></div>
    </div>`;
  $('[data-buy]').addEventListener('click', e => { addToCart({ type: 'book', id: s.id }, $('[data-book] img')); toast(`${s.title} book added to your cart`); });
  $('[data-book]').classList.add('in');

  const prev = STORIES[(i - 1 + STORIES.length) % STORIES.length], next = STORIES[(i + 1) % STORIES.length];
  $('[data-pn]').innerHTML = prevNext({ title: prev.title, href: `story.html?id=${prev.id}` }, { title: next.title, href: `story.html?id=${next.id}` });

  plates(); reveal(); magnetic();
}
