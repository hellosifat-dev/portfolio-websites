// Product page: project.html?id=<repo>. Content comes from the shared data module.
import { createStage } from './js/stage.js';
import { PRODUCTS, productById, shot } from './js/data.js';
import { initNav, initMagnetic } from './js/ui.js';

const html = document.documentElement;
const cine = html.classList.contains('cine');
const mobile = window.matchMedia('(max-width: 860px)').matches;
const id = new URLSearchParams(location.search).get('id');
const product = productById(id);
const body = document.getElementById('project-body');

const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => { if (k === 'class') n.className = v; else if (k === 'style') Object.entries(v).forEach(([p, val]) => n.style.setProperty(p, val)); else n.setAttribute(k, v); });
  kids.flat().forEach((c) => n.append(c && c.nodeType ? c : document.createTextNode(String(c))));
  return n;
};
const ext = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('class', 'ext'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M5 11L11 5M6 5h5v5'); s.append(p); return s; };

if (!product) renderMissing(); else renderProduct(product);
initNav();
initMagnetic();

function renderMissing() {
  document.title = 'Product not found · Sifat Ahmed';
  document.getElementById('project-hero').remove();
  body.className = 'missing';
  body.append(
    el('p', { class: 'kicker' }, 'Products'),
    el('h1', {}, id ? 'There is no product called “' + id + '”.' : 'Choose a product.'),
    el('p', { class: 'lead' }, 'These are the eight products on this site:'),
    el('ul', {}, PRODUCTS.map((p) => el('li', {}, el('a', { href: 'project.html?id=' + encodeURIComponent(p.id) }, p.name))))
  );
}

function renderProduct(p) {
  const i = PRODUCTS.indexOf(p);
  const next = PRODUCTS[(i + 1) % PRODUCTS.length];
  document.title = `${p.name} · ${p.caption} · Sifat Ahmed`;
  document.querySelector('meta[name="description"]').setAttribute('content', `${p.name}: ${p.caption} ${p.category}. Status: ${p.status}.`);
  const url = new URL('project.html?id=' + encodeURIComponent(p.id), document.querySelector('link[rel="canonical"]').href).href; // follows the canonical base set in the HTML
  document.querySelector('link[rel="canonical"]').setAttribute('href', url);
  document.querySelector('meta[property="og:url"]').setAttribute('content', url);
  document.querySelector('meta[property="og:title"]').setAttribute('content', `${p.name} by Sifat Ahmed`);
  document.body.style.setProperty('--field', p.art.field);
  document.body.style.setProperty('--glow', p.art.glow);
  document.body.style.setProperty('--tint', p.art.ink);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', p.art.field);

  document.getElementById('ph-cat').textContent = p.category;
  document.getElementById('ph-name').textContent = p.name;
  document.getElementById('ph-cap').textContent = p.caption;
  const st = document.getElementById('ph-status');
  st.textContent = ''; st.append(el('span', { class: 'dot', 'aria-hidden': 'true' }), p.status); st.hidden = false;
  const heroShot = document.getElementById('ph-shot');
  heroShot.src = shot(p); heroShot.alt = `The ${p.name} website`;

  const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
  body.append(el('section', { class: 'project-section', 'aria-labelledby': 'what' },
    el('div', { class: 'project-grid' },
      el('div', {}, el('h2', { id: 'what' }, 'What it is'), el('p', { class: 'project-desc' }, p.desc)),
      el('aside', { class: 'project-aside' },
        el('div', {}, el('h2', {}, 'Highlights'), el('ul', { class: 'product-hl' }, p.highlights.map((h) => el('li', {}, h)))),
        el('div', {}, el('h2', {}, 'Built with'), el('ul', { class: 'product-tags' }, p.tags.map((t) => el('li', {}, t)))),
        el('div', {}, el('h2', {}, 'Where it stands'), el('p', {}, p.status)),
        el('div', {}, el('h2', {}, 'Links'), el('div', { class: 'project-links' }, p.links.map((l, k) => el('a', { class: 'btn ' + (k ? 'btn-ghost' : 'btn-solid') + ' magnetic', href: l.url }, l.label, ext()))))
      )
    ),
    el('figure', { class: 'project-figure' },
      el('img', { src: shot(p), alt: `The ${p.name} website as it looks today`, width: '1280', height: '1060', loading: 'lazy', decoding: 'async' }),
      el('figcaption', {}, `The ${p.name} website, ${host(p.links[0].url)}.`)
    ),
    el('a', { class: 'project-next', href: 'project.html?id=' + encodeURIComponent(next.id), style: { '--nfield': next.art.field, '--nglow': next.art.glow } },
      el('span', {}, el('small', {}, 'Next product'), el('strong', {}, next.name), el('em', {}, next.caption)),
      (() => { const s = ext(); s.setAttribute('class', 'ext next-arrow'); return s; })()
    ),
    el('div', { class: 'project-cta' }, el('p', {}, 'Want something built the same careful way?'), el('a', { class: 'btn btn-solid magnetic', href: 'index.html#contact' }, 'Start a brief'))
  ));

  // the stage: this product's screen, word, colour and pieces
  const canvas = document.getElementById('stage');
  createStage(canvas, { mode: 'project', product: i, mobile, still: !cine }).then((stage) => {
    if (!stage) { html.classList.add('no-gl'); return; }
    canvas.classList.add('ready');
    stage.playIntro(); stage.start();
    const hero = document.getElementById('project-hero');
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) stage.start(); else stage.stop(); }).observe(hero);
    window.addEventListener('resize', () => stage.resize());
    window.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') stage.pointerMove((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stage.stop(); else stage.start(); });
  }).catch(() => html.classList.add('no-gl'));
}
