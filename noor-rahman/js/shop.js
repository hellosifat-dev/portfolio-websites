// Print shop: choose picture, size, paper and frame, see it on a wall at true scale, then order.
import { $, artImg, esc, basket, openBag, toast, form, watch, reduced } from './core.js';
import { WORKS, SIZES, PAPERS, FRAMES, WALLS, EXTRAS, taka, workById } from './data.js';

const want = new URLSearchParams(location.search).get('print');
const st = { art: workById(want) ? want : 'night', size: 'a2', paper: 'matte', frame: 'oak', wall: 'lilac' };
const by = (l, id) => l.find((x) => x.id === id);
const price = () => by(SIZES, st.size).price + by(PAPERS, st.paper).add + by(FRAMES, st.frame).add;
const radios = (name, list, html) => list.map((o) => `<label class="opt"><input type="radio" name="${name}" value="${o.id}" ${st[name] === o.id ? 'checked' : ''}><span>${html(o)}</span></label>`).join('');
$('#o-art').innerHTML = radios('art', WORKS, (w) => `<img src="art/${w.id}.webp" width="120" height="82" alt="${esc(w.title)}" loading="lazy">`);
$('#o-size').innerHTML = radios('size', SIZES, (s) => `<b>${s.label}</b><small>${s.cm[0]} × ${s.cm[1]} cm</small>`);
$('#o-paper').innerHTML = radios('paper', PAPERS, (p) => `<b>${p.label}</b><small>${p.note}${p.add ? `, +${taka(p.add)}` : ''}</small>`);
$('#o-frame').innerHTML = radios('frame', FRAMES, (f) => `<i style="--c:${f.color || 'transparent'}" class="${f.color ? '' : 'nil'}"></i>${f.label}`);
$('#o-wall').innerHTML = radios('wall', WALLS, (w) => `<i style="--c:${w.color}"></i><span class="sr">${w.label}</span>`);

const room = $('#room'), pic = $('#hung');
function paint() {
  const w = workById(st.art), s = by(SIZES, st.size), f = by(FRAMES, st.frame);
  room.style.setProperty('--wall', by(WALLS, st.wall).color); pic.style.setProperty('--w', s.cm[0]); pic.style.setProperty('--h', s.cm[1]); pic.style.setProperty('--f', f.color || 'transparent'); pic.classList.toggle('framed', !!f.color); pic.classList.toggle('relief', st.paper === 'relief');
  const im = $('img', pic); if (!im.src.endsWith(`${w.id}.webp`)) { im.src = `art/${w.id}.webp`; im.alt = `${w.title}, shown on a wall above a sofa`; if (!reduced) pic.animate([{ transform: 'translateX(-50%) rotate(-5deg)' }, { transform: 'translateX(-50%) rotate(3deg)' }, { transform: 'translateX(-50%) rotate(-1deg)' }, { transform: 'translateX(-50%)' }], { duration: 900, easing: 'ease-out' }); }
  $('#p-name').textContent = w.title; $('#p-price').textContent = taka(price()); $('#p-sum').textContent = `${s.label}, ${by(PAPERS, st.paper).label.toLowerCase()}, ${f.color ? `${f.label.toLowerCase()} frame` : 'unframed'}. The sofa is 180 cm wide, the print is to scale.`;
}
$('#config').addEventListener('change', (e) => { if (e.target.name in st) { st[e.target.name] = e.target.value; paint(); } });
$('#config').addEventListener('submit', (e) => { e.preventDefault(); const w = workById(st.art), s = by(SIZES, st.size), p = by(PAPERS, st.paper), f = by(FRAMES, st.frame); basket.add({ key: [w.id, s.id, p.id, f.id].join('-'), name: w.title, art: w.id, price: price(), detail: `${s.label}, ${p.label.toLowerCase()}, ${f.label.toLowerCase()}` }); toast(`${w.title} is in your basket`); });
paint();
$('#extras').innerHTML = EXTRAS.map((x) => `<li>${artImg(x.art, '')}<h3>${x.name}</h3><p class="kind">${x.kind}</p><p>${x.note}</p><div class="row"><strong>${taka(x.price)}</strong><button class="btn small" type="button" data-x="${x.id}">Add to basket</button></div></li>`).join('');
$('#extras').addEventListener('click', (e) => { const x = by(EXTRAS, e.target.closest('[data-x]')?.dataset.x); if (x) { basket.add({ key: x.id, name: x.name, art: x.art, price: x.price, detail: x.kind }); toast(`${x.name} is in your basket`); } });

/* order */
const sum = $('#summary');
const total = () => { const l = basket.all(), s = basket.sums(); sum.innerHTML = l.length ? `<ul>${l.map((i) => `<li><span>${i.qty} × ${esc(i.name)} <small>${esc(i.detail)}</small></span><b>${taka(i.price * i.qty)}</b></li>`).join('')}</ul><p>Delivery <b>${s.ship ? taka(s.ship) : 'Free'}</b></p><p class="big">Total <b>${taka(s.total)}</b></p>` : '<p>Your basket is empty. Add a print above and it shows up here.</p>'; };
document.addEventListener('basket', total); total(); $('#see-bag').addEventListener('click', openBag);
const f = $('#order-form');
f.addEventListener('submit', (e) => { if (!basket.all().length) { e.preventDefault(); e.stopImmediatePropagation(); toast('Add a print to your basket first.'); $('#config').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); } }, true);
form(f, (d) => { const t = taka(basket.sums().total); basket.save([]); return `<h3>Thank you, ${esc(d.name.split(' ')[0])}. Your order is on the desk.</h3><p>I will wrap it this week and write to ${esc(d.email)} when it leaves. You pay ${t} to the courier. This is a demo shop, so nothing was really ordered.</p>`; });
watch();
