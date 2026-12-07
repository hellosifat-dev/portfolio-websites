// Stories index: every journey as a large card with its route glyph, then the hand-bound books.
import { $, $$, esc, eur, reveal, plates, magnetic, toast, addToCart, REDUCE } from './core.js';
import { STORIES, frame, src } from './data.js';
import { storyCard, setStat } from './ui.js';

setStat($('[data-stat="days"]'), STORIES.reduce((s, x) => s + x.days, 0));
setStat($('[data-stat="km"]'), STORIES.reduce((s, x) => s + x.km, 0));
setStat($('[data-stat="sold"]'), STORIES.reduce((s, x) => s + x.book.sold, 0));

const list = $('[data-stories]');
list.innerHTML = STORIES.map((s, i) => storyCard(s, i)).join('');
$$('.sc-img', list).forEach(a => a.classList.add('shutter', 'sd'));

// books: covers with the print-run counter
$('[data-books]').innerHTML = STORIES.map(s => {
  const c = frame(s.cover), left = s.book.copies - s.book.sold, pct = Math.round(s.book.sold / s.book.copies * 100);
  return `<article class="bk-card">
    <div class="bk-cover"><span class="bk-spine" aria-hidden="true"></span><img src="${src(c.img, 600, 800)}" alt="" loading="lazy" decoding="async"><span class="bk-title" aria-hidden="true">${esc(s.title)}</span></div>
    <h3 class="h4">${esc(s.title)}</h3>
    <p class="small">${s.book.pages} pages, ${esc(s.book.binding.toLowerCase())}</p>
    <div class="bk-run" style="--p:${pct}%"><span class="bk-bar" aria-hidden="true"><i></i></span><span class="small num">${left ? `${left} of ${s.book.copies} left` : 'Sold out'}</span></div>
    <div class="bk-buy"><b class="num">${eur(s.book.price)}</b><button class="btn btn-sm" type="button" data-book="${s.id}"${left ? '' : ' disabled'}><span class="btn-in">Add to cart</span></button></div>
  </article>`;
}).join('');
$$('[data-book]').forEach(b => b.addEventListener('click', () => {
  addToCart({ type: 'book', id: b.dataset.book }, b.closest('.bk-card').querySelector('img'));
  toast(`${STORIES.find(s => s.id === b.dataset.book).title} book added to your cart`);
}));

// covers settle in as the shelf enters
if (!REDUCE && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.bk-card').forEach((c, i) => { c.style.setProperty('--d', i % 3 * 90 + 'ms'); io.observe(c); });
} else $$('.bk-card').forEach(c => c.classList.add('in'));

plates(); reveal(); magnetic();
