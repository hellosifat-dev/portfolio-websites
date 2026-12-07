// Case-study page: renders one project from data/projects.js (project.html?id=...)
// and runs the gallery lightbox.
import { initHeader, escapeHtml as e, initMagnetic, countUp } from './common.js';
import { projects, TYPES, STUDIES, photo } from './data/projects.js';

initHeader();
initMagnetic();

const main = document.getElementById('main');
const id = new URLSearchParams(location.search).get('id');
const index = projects.findIndex(p => p.id === id);

if (index === -1) renderMissing();
else renderProject(projects[index], index);

function renderMissing() {
  document.title = 'Project not found · Iris Vale';
  main.innerHTML = `
    <div class="case-missing">
      <h1>That project is not here</h1>
      <p>The link may be old, or the project may have been renamed. These are the case studies we have:</p>
      <ul class="missing-list">
        ${projects.map(p => `<li><a href="./project.html?id=${p.id}">${e(p.title)}</a><span>${TYPES[p.type]}, ${p.year}</span></li>`).join('')}
      </ul>
      <a class="btn btn-solid" href="./index.html#all-work">Back to all work</a>
    </div>`;
}

function renderProject(p, i) {
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const study = p.study ? STUDIES[p.study] : null;

  document.title = `${p.title} · Iris Vale`;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', `${p.title} for ${p.client}, ${p.year}. ${p.summary}`);

  main.innerHTML = `
    <article class="case-article">
      <header class="case-head">
        <nav class="crumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="./index.html#work">Work</a></li>
            <li><a href="./index.html?kind=${p.type}#all-work">${TYPES[p.type]}</a></li>
            <li aria-current="page">${e(p.title)}</li>
          </ol>
        </nav>
        <h1>${e(p.title)}</h1>
        <p class="case-lede">${e(p.summary)}</p>
        <dl class="case-facts">
          <div><dt>Client</dt><dd>${e(p.client)}</dd></div>
          <div><dt>Year</dt><dd>${p.year}</dd></div>
          <div><dt>Kind</dt><dd>${TYPES[p.type]}</dd></div>
          <div><dt>Material</dt><dd>${e(p.material)}</dd></div>
          <div class="fact-wide"><dt>Role</dt><dd>${e(p.role)}</dd></div>
        </dl>
      </header>

      <figure class="case-hero">
        <img src="${photo(p.image.id, 2000)}" alt="${e(p.image.alt)}" width="2000" height="1250" fetchpriority="high" decoding="async">
      </figure>

      <section class="case-sec case-problem" aria-labelledby="h-problem">
        <h2 id="h-problem">The problem</h2>
        <p>${e(p.problem)}</p>
      </section>

      <section class="case-sec case-process" aria-labelledby="h-process">
        <h2 id="h-process">Process</h2>
        <ol class="case-steps">
          ${p.process.map((s, n) => `
            <li>
              <span class="cs-num" aria-hidden="true">${String(n + 1).padStart(2, '0')}</span>
              <h3>${e(s.title)}</h3>
              <p>${e(s.text)}</p>
            </li>`).join('')}
        </ol>
      </section>

      <section class="case-sec case-outcome" aria-labelledby="h-outcome">
        <h2 id="h-outcome">Outcome</h2>
        <div class="outcome-body">
          <ul class="metrics">
            ${p.outcome.map(m => `<li><span class="m-val">${e(m.value)}</span><span class="m-label">${e(m.label)}</span></li>`).join('')}
          </ul>
          <p class="outcome-text">${e(p.outcomeText)}</p>
          ${study ? `<a class="study-cta" href="./index.html#study=${p.study}"><span class="swatch swatch-${p.study}" aria-hidden="true"></span>Turn the ${e(study.name.toLowerCase())} study in 3D</a>` : ''}
        </div>
      </section>

      <section class="case-sec case-gallery" aria-labelledby="h-gallery">
        <h2 id="h-gallery">Gallery</h2>
        <ul class="gallery">
          ${p.gallery.map((g, n) => `
            <li>
              <button class="g-item" type="button" data-index="${n}" aria-haspopup="dialog">
                <img src="${photo(g.id, 900)}" alt="${e(g.alt)}" width="900" height="675" loading="lazy" decoding="async">
                <span class="g-caption">${e(g.caption)}</span>
                <span class="sr-only">Open larger image</span>
              </button>
            </li>`).join('')}
        </ul>
      </section>

      <nav class="case-pager" aria-label="More projects">
        <a class="pager-link pager-prev" href="./project.html?id=${prev.id}" rel="prev">
          <span class="pager-dir">Previous project</span>
          <span class="pager-title">${e(prev.title)}</span>
        </a>
        <a class="pager-link pager-next" href="./project.html?id=${next.id}" rel="next">
          <span class="pager-dir">Next project</span>
          <span class="pager-title">${e(next.title)}</span>
        </a>
      </nav>

      <aside class="case-cta" aria-labelledby="h-cta">
        <h2 id="h-cta">Have an object in mind?</h2>
        <p>We take on four or five new projects a year, from a single lamp to a family of furniture.</p>
        <a class="btn btn-solid" href="./index.html#contact">Start an enquiry</a>
      </aside>
    </article>`;

  initLightbox(p);
  initCountUps();
}

function initLightbox(p) {
  const dlg = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const cap = document.getElementById('lb-caption');
  const num = document.getElementById('lb-count');
  let at = 0;
  let opener = null;

  const show = n => {
    at = (n + p.gallery.length) % p.gallery.length;
    const g = p.gallery[at];
    img.src = photo(g.id, 2000);
    img.alt = g.alt;
    cap.textContent = g.caption;
    num.textContent = `${at + 1} of ${p.gallery.length}`;
  };

  main.querySelectorAll('.g-item').forEach(btn => btn.addEventListener('click', () => {
    opener = btn;
    show(+btn.dataset.index);
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
    dlg.querySelector('[data-lb="close"]').focus();
  }));

  dlg.addEventListener('click', ev => {
    const b = ev.target.closest('[data-lb]');
    if (b) {
      if (b.dataset.lb === 'prev') show(at - 1);
      else if (b.dataset.lb === 'next') show(at + 1);
      else dlg.close();
      return;
    }
    if (ev.target === dlg) dlg.close(); // click on the backdrop
  });
  dlg.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); show(at - 1); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); show(at + 1); }
  });
  dlg.addEventListener('close', () => { if (opener) opener.focus(); });
}

// Outcome figures count up the first time they scroll into view.
function initCountUps() {
  const vals = [...main.querySelectorAll('.m-val')];
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    countUp(en.target, { duration: 1600 });
  }), { threshold: 0.6 });
  vals.forEach(v => io.observe(v));
}
