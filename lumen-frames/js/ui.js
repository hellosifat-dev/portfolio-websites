// Small render helpers shared by several pages.
import { esc, eur } from './core.js';
import { frame, story, src, srcset, SIZES, printDims } from './data.js';
import { routeGlyph } from './map.js';

export const monthYear = d => new Date(d).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/** 25 ticks, filled for sold copies: an edition at a glance. */
export function editionTicks(p) {
  const left = p.edition - p.sold;
  return `<span class="ticks" aria-hidden="true">${Array.from({ length: p.edition }, (_, i) => `<i class="${i < p.sold ? 'sold' : ''}"></i>`).join('')}</span><span class="left num">${left} of ${p.edition} left</span>`;
}

export function printCard(p, { vt = true, sizes = '(max-width: 600px) 90vw, (max-width: 1100px) 45vw, 24vw' } = {}) {
  const f = frame(p.frame), [w, h] = printDims('s', f.ar);
  return `<a class="pr-card" href="print.html?id=${p.id}" data-af="Open">
    <span class="pr-wall"><span class="pr-mat" style="aspect-ratio:${f.ar};${vt ? `view-transition-name:pr-${p.id}` : ''}"><img src="${src(f.img, 800)}" srcset="${srcset(f.img, [400, 800, 1200])}" sizes="${sizes}" alt="${esc(f.alt)}" loading="lazy" decoding="async"></span></span>
    <span class="pr-meta"><span class="pr-t">${esc(f.title)}</span><span class="pr-p num">from ${eur(SIZES[0].price)}</span></span>
    <span class="pr-sub">${esc(f.place)}, ${f.year}. ${w} × ${h} cm and up</span>
    <span class="pr-ed">${editionTicks(p)}</span>
  </a>`;
}

export function storyCard(s, i) {
  const c = frame(s.cover);
  return `<article class="sc">
    <a class="sc-img plate" href="story.html?id=${s.id}" data-af="Read" style="view-transition-name:st-${s.id}" tabindex="-1" aria-hidden="true"><img src="${src(c.img, 1200)}" srcset="${srcset(c.img, [600, 900, 1200, 1600])}" sizes="(max-width: 900px) 92vw, 46vw" alt="" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></a>
    <div class="sc-body">
      <p class="sc-when small">${esc(s.dates)}</p>
      <h2 class="h3"><a href="story.html?id=${s.id}">${esc(s.title)}</a></h2>
      <p class="sc-reg">${esc(s.region)}</p>
      <p class="body">${esc(s.lede)}</p>
      <dl class="sc-stats num"><div><dt>Days</dt><dd>${s.days}</dd></div><div><dt>Distance</dt><dd>${s.km.toLocaleString('en-GB')} km</dd></div><div><dt>Frames in the book</dt><dd>${s.frames}</dd></div></dl>
      ${routeGlyph(s, 160, 70)}
    </div>
  </article>`;
}

/** FAQ as native disclosure widgets; the answer slides open (CSS) and only one stays open. */
export function faqHTML(list, name = 'faq') {
  return list.map(([q, a], i) => `<details class="qa" name="${name}"${i === 0 ? ' open' : ''}><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><div class="qa-a"><p class="body">${esc(a)}</p></div></details>`).join('');
}

/** Previous / next links for detail pages. */
export function prevNext(prev, next) {
  const one = (x, dir) => x ? `<a class="pn-a pn-${dir}" href="${x.href}"><span class="small">${dir === 'prev' ? 'Previous' : 'Next'}</span><span class="pn-t">${esc(x.title)}</span></a>` : '<span></span>';
  return one(prev, 'prev') + one(next, 'next');
}

/** Set a stat value and arm the count-up. */
export function setStat(el, n) { if (!el) return; el.dataset.count = n; el.textContent = n.toLocaleString('en-GB'); }

export { story };
