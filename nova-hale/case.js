// Case-study content, rendered from data/projects.js using ?id=<project id>.
// Loaded render-blocking, so the title exists for the page transition.
import { projects, projectById, projectUrl, DISCIPLINES } from './data/projects.js';

const e = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const article = document.getElementById('case');
const id = new URLSearchParams(location.search).get('id');
const index = projects.findIndex((p) => p.id === id);
const p = projectById(id);
const BASE = 'https://nova-hale.sifat.codes/';

function notFound() {
  document.title = 'Project not found, Nova Hale';
  article.innerHTML = `
    <header class="case-head case-missing" data-field="head">
      <p class="page-kicker"><a href="./work.html">Work</a></p>
      <h1 class="case-title">That project is not here</h1>
      <p class="case-summary">The link may be out of date. Every project is listed on the work page.</p>
      <div class="hero-actions"><a class="button button-solid" href="./work.html">See all work</a></div>
    </header>`;
}

function render() {
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const para = (list) => list.map((t) => `<p>${e(t)}</p>`).join('');

  document.title = `${p.title}, a case study by Nova Hale`;
  document.querySelector('meta[name="description"]').setAttribute('content', p.summary);
  document.querySelector('link[rel="canonical"]').setAttribute('href', `${BASE}${projectUrl(p)}`);
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.title,
    abstract: p.summary,
    dateCreated: String(p.year),
    creator: { '@type': 'Person', name: 'Nova Hale', url: BASE },
    sourceOrganization: { '@type': 'Organization', name: p.client },
    url: `${BASE}${projectUrl(p)}`,
    image: `${BASE}${p.gallery[0].src}`,
  });
  document.head.appendChild(ld);

  article.innerHTML = `
    <header class="case-head" data-field="head">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="./work.html">Work</a><span aria-hidden="true">/</span><span aria-current="page">${e(p.title)}</span>
      </nav>
      <p class="case-kind">${e(p.kind)}, ${p.year}</p>
      <h1 class="case-title" style="view-transition-name: title-${p.id}">${e(p.title)}</h1>
      <p class="case-summary">${e(p.summary)}</p>
      <dl class="case-facts">
        <div><dt>Client</dt><dd>${e(p.client)}</dd></div>
        <div><dt>Role</dt><dd>${e(p.role)}</dd></div>
        <div><dt>Timeline</dt><dd>${e(p.timeline)}</dd></div>
        <div><dt>Team</dt><dd>${e(p.team)}</dd></div>
      </dl>
      <p class="case-shape" data-needs-webgl><span>In the field:</span> ${e(p.shapeNote)}</p>
    </header>

    <section class="case-stats" data-field="body" aria-label="Results in numbers">
      <ul>${p.outcomes.map((o) => `<li><span class="stat-value" data-count>${e(o.value)}</span><span class="stat-label">${e(o.label)}</span></li>`).join('')}</ul>
    </section>

    <section class="case-section" data-field="body" aria-labelledby="s-problem">
      <h2 id="s-problem" class="case-h2">The problem</h2>
      <div class="case-text">${para(p.problem)}</div>
    </section>

    <section class="case-section" data-field="body" aria-labelledby="s-approach">
      <h2 id="s-approach" class="case-h2">Approach</h2>
      <div class="case-text">
        ${para(p.approach)}
        <h3 class="case-h3">Key decisions</h3>
        <ul class="decisions">${p.decisions.map((d) => `<li>${e(d)}</li>`).join('')}</ul>
      </div>
    </section>

    <section class="case-gallery" data-field="gallery" aria-labelledby="s-gallery">
      <h2 id="s-gallery" class="case-h2">Gallery</h2>
      <div class="gallery-grid">${p.gallery.map((g, i) => `
        <figure class="gallery-item${i === 0 ? ' gallery-wide' : ''}">
          <img src="./${g.src}" alt="${e(g.alt)}" width="1200" height="800" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async">
          <figcaption>${e(g.caption)}</figcaption>
        </figure>`).join('')}
      </div>
    </section>

    <section class="case-section" data-field="body" aria-labelledby="s-outcome">
      <h2 id="s-outcome" class="case-h2">Outcome</h2>
      <div class="case-text">
        <p>${e(p.outcomeText)}</p>
        <blockquote class="case-quote">
          <p>“${e(p.quote.text)}”</p>
          <footer>${e(p.quote.by)}</footer>
        </blockquote>
      </div>
    </section>

    <section class="case-section" data-field="body" aria-labelledby="s-tools">
      <h2 id="s-tools" class="case-h2">Tools and tags</h2>
      <div class="case-text">
        <ul class="tool-list">${p.tools.map((t) => `<li>${e(t)}</li>`).join('')}</ul>
        <p class="case-tags">Filed under ${p.tags.map((t) => `<a href="./work.html?tag=${t}">${e(DISCIPLINES[t])}</a>`).join(' and ')}.</p>
      </div>
    </section>

    <nav class="case-pager" data-field="end" aria-label="More projects">
      <a class="pager-link pager-prev" href="./${projectUrl(prev)}" rel="prev">
        <span class="pager-dir">Previous project</span>
        <span class="pager-title">${e(prev.title)}</span>
        <span class="pager-kind">${e(prev.kind)}, ${prev.year}</span>
      </a>
      <a class="pager-link pager-next" href="./${projectUrl(next)}" rel="next">
        <span class="pager-dir">Next project</span>
        <span class="pager-title">${e(next.title)}</span>
        <span class="pager-kind">${e(next.kind)}, ${next.year}</span>
      </a>
      <p class="key-hint key-hint-inline">Press <kbd>K</kbd> for the previous project and <kbd>J</kbd> for the next</p>
    </nav>

    <section class="case-cta" data-field="end" aria-labelledby="s-cta">
      <h2 id="s-cta" class="section-title">Something like this in mind?</h2>
      <p class="section-lede">Tell me about it. I reply to every brief within two working days.</p>
      <div class="hero-actions">
        <a class="button button-solid" href="./#contact">Start a project</a>
        <a class="button button-ghost" href="./work.html">All work</a>
      </div>
    </section>`;

}

if (p) render();
else notFound();

