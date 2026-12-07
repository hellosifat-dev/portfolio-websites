// Print detail (?id=): a configurator with a to-scale wall preview. The print hangs above a 220 cm sofa,
// so size changes read as real centimetres; frame and wall colour change in place.
import { $, $$, esc, eur, params, store, REDUCE, reveal, plates, magnetic, toast, addToCart } from './core.js';
import { PRINTS, SIZES, PAPERS, FRAMINGS, SHIPPING, frame, story, src, srcset, printDims, printPrice } from './data.js';
import { printCard, editionTicks, prevNext, monthYear } from './ui.js';
import { openLightbox } from './lightbox.js';

const i = PRINTS.findIndex(p => p.id === params.get('id'));
const p = PRINTS[i];

if (!p) {
  document.title = 'Print not found | Lumen Frames';
  $('[data-pd]').innerHTML = `<div class="nf-inline">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="prints.html">Prints</a></nav>
    <h1 class="h1">That edition is not in the shop</h1>
    <p class="lede">It may have sold out, or the link was cut short. All twelve editions are on the prints page.</p>
    <div class="hero-ctas"><a class="btn btn-solid" href="prints.html"><span class="btn-in">See every edition</span></a></div></div>`;
  $$('.pd-more, .related').forEach(s => s.remove());
} else render();

function render() {
  const f = frame(p.frame), s = f.story ? story(f.story) : null;
  const WALL_CM = 330, XL = SIZES[SIZES.length - 1].id;
  document.title = `${f.title}, signed print | Lumen Frames`;
  $('meta[name="description"]').setAttribute('content', `${f.title}, ${f.place}. ${p.text}`);
  $('[data-crumb]').textContent = f.title;
  $('[data-code]').textContent = `Frame ${f.code}, edition of ${p.edition}, released ${p.released}`;
  $('[data-title]').textContent = f.title;
  $('[data-place]').innerHTML = `${esc(f.place)}, ${esc(f.country)}, ${monthYear(f.date)}${s ? `. From <a class="link" href="story.html?id=${s.id}">${esc(s.title)}</a>` : ''}`;
  $('[data-text]').textContent = p.text;
  $('[data-ed]').innerHTML = editionTicks(p);
  $('[data-note]').textContent = f.note;

  const ex = f.exif;
  $('[data-spec]').innerHTML = [['Frame', f.code], ['Camera', ex.camera], ['Lens', ex.lens], ['Exposure', `f/${ex.aperture}, ${ex.shutter}${/s$/.test(ex.shutter) ? '' : ' s'}, ISO ${ex.iso}`], ['Film', ex.film], ['Sizes', SIZES.map(z => printDims(z.id, f.ar).join(' × ')).join(', ') + ' cm'], ['Edition', `${p.edition} across all sizes, plus 2 artist proofs`]]
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');

  // ---- configurator ----
  const key = 'cfg-' + p.id;
  const cfg = Object.assign({ size: 'm', paper: 'rag', framing: 'oak', tone: 'plaster' }, store.get(key, {}));
  const opt = (name, x, label, meta, price) => `<label class="opt"><input type="radio" name="${name}" value="${x}"${cfg[name] === x ? ' checked' : ''}><b>${esc(label)}</b><span class="meta">${esc(meta)}</span>${price != null ? `<span class="pr num">${price}</span>` : ''}</label>`;
  $('[data-sizes]').innerHTML = SIZES.map(z => opt('size', z.id, z.label, printDims(z.id, f.ar).join(' × ') + ' cm', 'from ' + eur(z.price))).join('');
  $('[data-papers]').innerHTML = PAPERS.map(x => opt('paper', x.id, x.label, x.note, x.add ? `+${Math.round(x.add * 100)}%` : 'Included')).join('');
  $('[data-framings]').innerHTML = FRAMINGS.map(x => opt('framing', x.id, x.label, x.note)).join('');
  const TONES = [['plaster', 'Plaster', '#e7e1d6'], ['sage', 'Sage', '#a8b09c'], ['ink', 'Ink', '#2b2d33']];
  $('[data-tones]').innerHTML = TONES.map(([k, t, c]) => `<button class="tone" type="button" data-tone="${k}" aria-pressed="${cfg.tone === k}" style="--c:${c}"><span aria-hidden="true"></span>${t}</button>`).join('');

  const wall = $('[data-wall]'), wp = $('[data-wp]'), priceEl = $('[data-price]'), scaleEl = $('[data-scale]');
  $('[data-wp-img]').innerHTML = `<img src="${src(f.img, 1200)}" srcset="${srcset(f.img, [600, 1200, 1800])}" sizes="(max-width: 900px) 80vw, 40vw" alt="${esc(f.alt)}" decoding="async">`;
  wp.style.viewTransitionName = `pr-${p.id}`;
  // the print element is laid out at the largest size; smaller sizes are a transform scale
  const [xw, xh] = printDims(XL, f.ar);
  let shown = 0;

  function layout() {
    const W = wall.clientWidth, pxcm = W / WALL_CM;
    const [w, h] = printDims(cfg.size, f.ar);
    const fr = FRAMINGS.find(x => x.id === cfg.framing);
    const border = fr.color ? 4 : 0, mat = fr.color ? Math.round(Math.min(xw, xh) * .09) : 0;
    wp.style.setProperty('--fw', (xw + 2 * (border + mat)) * pxcm + 'px');
    wp.style.setProperty('--fh', (xh + 2 * (border + mat)) * pxcm + 'px');
    wp.style.setProperty('--b', border * pxcm + 'px');
    wp.style.setProperty('--m', mat * pxcm + 'px');
    wp.style.setProperty('--fc', fr.color || 'transparent');
    wp.style.setProperty('--k', (w / xw).toFixed(4));
    wp.classList.toggle('bare', !fr.color);
    wall.dataset.tone = cfg.tone;
    const tw = Math.round(w + 2 * (border + mat)), th = Math.round(h + 2 * (border + mat));
    scaleEl.textContent = `${tw} × ${th} cm on the wall, above a 220 cm sofa`;
  }
  function price() {
    const total = printPrice(cfg.size, cfg.paper, cfg.framing);
    const from = shown; shown = total;
    if (REDUCE || !from) { priceEl.textContent = eur(total); return; }
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 420), e = 1 - Math.pow(1 - k, 3); priceEl.textContent = eur(Math.round((from + (total - from) * e) / 5) * 5); if (k < 1) requestAnimationFrame(step); else priceEl.textContent = eur(total); };
    requestAnimationFrame(step);
  }
  const reg = SHIPPING.find(x => x.id === store.get('region', 'eu')) || SHIPPING[1];
  $('[data-ship-note]').textContent = `Ships ${cfg.framing === 'none' ? 'within 5 working days' : 'framed within 10 working days'}. ${reg.label}: ${reg.price ? eur(reg.price) : 'free'} per order, ${reg.days}.`;
  function update() { layout(); price(); store.set(key, cfg); }

  const form = $('form[data-form="print"]');
  form.addEventListener('change', e => {
    if (!e.target.name) return;
    cfg[e.target.name] = e.target.value;
    update();
    $('[data-ship-note]').textContent = $('[data-ship-note]').textContent.replace(/^Ships [^.]*\./, `Ships ${cfg.framing === 'none' ? 'within 5 working days' : 'framed within 10 working days'}.`);
  });
  $('[data-tones]').addEventListener('click', e => {
    const b = e.target.closest('[data-tone]'); if (!b) return;
    cfg.tone = b.dataset.tone;
    $$('[data-tone]').forEach(x => x.setAttribute('aria-pressed', x === b));
    update();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (p.sold >= p.edition) { toast('This edition is sold out'); return; }
    addToCart({ type: 'print', id: p.id, size: cfg.size, paper: cfg.paper, framing: cfg.framing }, $('[data-wp-img] img'));
    const [w, h] = printDims(cfg.size, f.ar);
    toast(`${f.title}, ${w} × ${h} cm, added to your cart`);
  });
  new ResizeObserver(layout).observe(wall);
  update();

  $('[data-open-lb]').addEventListener('click', e => openLightbox([f], 0, $('[data-wp-img] img')));

  // ---- related and prev/next ----
  const others = PRINTS.filter(x => x.id !== p.id);
  const same = others.filter(x => s && frame(x.frame).story === s.id);
  const rel = [...same, ...others.filter(x => !same.includes(x)).sort((a, b) => b.sold - a.sold)].slice(0, 3);
  $('[data-related]').innerHTML = rel.map(x => printCard(x, { vt: false, sizes: '(max-width: 600px) 90vw, 30vw' })).join('');
  const prev = PRINTS[(i - 1 + PRINTS.length) % PRINTS.length], next = PRINTS[(i + 1) % PRINTS.length];
  $('[data-pn]').innerHTML = prevNext({ title: frame(prev.frame).title, href: `print.html?id=${prev.id}` }, { title: frame(next.frame).title, href: `print.html?id=${next.id}` });

  plates(); reveal(); magnetic();
}
