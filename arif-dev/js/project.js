// Case study page, rendered from data.js by ?id=. Unknown ids get a friendly not-found state.
import { $, esc, img, cover, highlight, revealAll, interactive, toast } from './core.js';
import { archSVG, loopPackets, lineChart } from './graphics.js';
import { projects } from './data.js';

const root = $('#pj');
const id = new URLSearchParams(location.search).get('id') || projects[0].id;
const i = projects.findIndex((p) => p.id === id);

if (i < 0) {
  document.title = 'Project not found, arif.dev';
  root.innerHTML = `<section class="pj-hero" aria-labelledby="pj-h"><div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="work.html">work</a><span aria-hidden="true">/</span><span>${esc(id)}</span></nav>
    <h1 id="pj-h" class="d1" data-split>No project called that</h1>
    <div class="empty" style="text-align:left"><pre><span class="m">$</span> open ./work/${esc(id)}
<span class="e">error: no such project</span></pre>
    <p class="lede">The link may be old. Here is everything that is public.</p>
    <div class="cta-row" style="margin-top:22px"><a class="btn btn-acc mag" href="work.html"><span>See all projects</span></a><a class="btn btn-ghost" href="project.html?id=${projects[0].id}">Open the latest</a></div></div>
  </div></section>`;
  root.removeAttribute('aria-busy');
  revealAll(root);
  interactive(root);
} else render(projects[i]);

function render(p) {
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  document.title = `${p.name}, a case study by Arif Haque`;
  $('meta[name="description"]')?.setAttribute('content', p.summary);
  $('link[rel="canonical"]')?.setAttribute('href', `https://arif-dev.sifat.codes/project.html?id=${p.id}`);

  const related = projects.filter((x) => x.id !== p.id)
    .map((x) => ({ x, s: (x.sector === p.sector ? 3 : 0) + x.stack.filter((t) => p.stack.includes(t)).length }))
    .sort((a, b) => b.s - a.s).slice(0, 3).map((r) => r.x);

  const chart = lineChart(p.chart);
  const code = highlight(p.code.src, p.code.lang).map((l, n) => `<div class="cl"><span class="no">${n + 1}</span>${l}</div>`).join('');

  root.innerHTML = `
<section class="pj-hero" aria-labelledby="pj-h">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="work.html">work</a><span aria-hidden="true">/</span><span>${esc(p.id)}</span></nav>
    <div class="pj-title">
      <div><span class="path">${esc(p.sector.toLowerCase())}, ${p.year}</span><h1 id="pj-h" class="d1" style="view-transition-name:t-${p.id}" data-split>${esc(p.name)}</h1></div>
      <p class="lede fade">${esc(p.lede)}</p>
    </div>
    <dl class="specs fade">
      <div><dt>client</dt><dd>${esc(p.client)}</dd></div>
      <div><dt>role</dt><dd>${esc(p.role)}</dd></div>
      <div><dt>duration</dt><dd>${esc(p.duration)}</dd></div>
      <div><dt>team</dt><dd>${esc(p.team)}</dd></div>
      <div><dt>stack</dt><dd>${p.stack.map(esc).join(', ')}</dd></div>
    </dl>
    <div class="pj-cover" style="view-transition-name:v-${p.id}">${cover(p)}</div>
  </div>
</section>

<section aria-label="Results">
  <div class="wrap"><div class="metrics">
    ${p.metrics.map((m) => `<div><b data-count="${m.to}" data-dec="${m.dec || 0}" data-pre="${esc(m.pre || '')}" data-suf="${esc(m.suf || '')}">${esc(m.pre || '')}0${esc(m.suf || '')}</b><span>${esc(m.label)}</span></div>`).join('')}
  </div></div>
</section>

<section class="sec" aria-labelledby="pj-prob">
  <div class="wrap two">
    <h2 id="pj-prob" class="d3" data-split>The problem</h2>
    <div class="fade">${p.problem.map((t) => `<p class="lede" style="max-width:62ch;margin-bottom:18px">${esc(t)}</p>`).join('')}</div>
  </div>
</section>

<section class="sec" style="padding-top:0" aria-labelledby="pj-built">
  <div class="wrap two">
    <h2 id="pj-built" class="d3" data-split>What I built</h2>
    <ol class="steps-p">${p.approach.map((s) => `<li class="fade"><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="sec" style="padding-top:0" aria-labelledby="pj-vis">
  <div class="wrap">
    <div class="sec-head"><div><span class="path">system</span><h2 id="pj-vis" class="d2" data-split>How it fits together</h2></div><p class="lede fade">Packets show where requests travel. Hover the chart to read each month.</p></div>
    <div class="vis-grid">
      <figure class="panel fade"><div class="panel-h"><h3>Architecture</h3><span>live view</span></div><div id="arch">${archSVG(p.arch, { label: `${p.name} architecture: ${p.arch.nodes.map((n) => n.t).join(', ')}` })}</div></figure>
      <figure class="panel fade"><div class="panel-h"><h3>${esc(p.chart.title)}</h3><span>${esc(p.chart.unit)}</span></div><div id="chart">${chart.svg}</div></figure>
    </div>
  </div>
</section>

<section class="sec" style="padding-top:0" aria-labelledby="pj-code">
  <div class="wrap two">
    <div><h2 id="pj-code" class="d3" data-split>The core of it</h2><p class="lede fade" style="margin-top:18px">${esc(p.outcome)}</p></div>
    <div class="code fade"><div class="code-h"><span>${esc(p.code.file)}</span><button type="button" id="copy-code">Copy code</button></div><pre><code>${code}</code></pre></div>
  </div>
</section>

<section class="sec" style="padding-top:0" aria-label="Photos">
  <div class="wrap gallery">
    ${p.images.map((m, n) => `<figure class="clip"><img src="${img(m.id, n ? 900 : 1400, 75)}" alt="${esc(m.alt)}" loading="lazy" width="${n ? 900 : 1400}" height="${n ? 600 : 1000}"><figcaption>fig. ${n + 1}</figcaption></figure>`).join('')}
    <div class="panel fade" style="display:flex;flex-direction:column;justify-content:center;gap:12px"><span class="path" style="margin:0">outcome</span><p style="font-size:clamp(20px,1.6vw,26px);line-height:1.35;letter-spacing:-.02em">${esc(p.summary)}</p></div>
  </div>
</section>

<section class="sec" style="padding-top:0" aria-label="Client quote">
  <div class="wrap"><figure class="bigq fade"><blockquote>${esc(p.quote.text)}</blockquote><figcaption><cite>${esc(p.quote.name)}</cite>, ${esc(p.quote.role)}</figcaption></figure></div>
</section>

<section class="sec" style="padding-top:0" aria-labelledby="pj-rel">
  <div class="wrap">
    <div class="sec-head" style="margin-bottom:40px"><div><span class="path">related</span><h2 id="pj-rel" class="d2" data-split>More like this</h2></div></div>
    <div class="related">${related.map((x) => `<article class="card fade">${cover(x)}<div class="card-b"><div class="card-top"><h3><a class="stretch" href="project.html?id=${x.id}">${esc(x.name)}</a></h3><span class="yr">${x.year}</span></div><p>${esc(x.summary)}</p></div></article>`).join('')}</div>
  </div>
</section>

<nav class="wrap" aria-label="Previous and next project" style="padding-bottom:clamp(80px,10vw,140px)">
  <div class="pager">
    <a href="project.html?id=${prev.id}" rel="prev"><small>← previous</small><b>${esc(prev.name)}</b></a>
    <a href="project.html?id=${next.id}" rel="next"><small>next →</small><b>${esc(next.name)}</b></a>
  </div>
</nav>`;
  root.removeAttribute('aria-busy');

  const svg = $('#arch svg');
  loopPackets(svg);
  const ch = $('#chart');
  chart.bind(ch);
  $('#copy-code').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(p.code.src); toast('Code copied', p.code.file); } catch { toast('Copy is blocked here', 'Select the code instead'); }
  });
  revealAll(root);
  interactive(root);
}

// keyboard: left and right arrows move between projects
addEventListener('keydown', (e) => {
  if (i < 0 || e.target.closest('input, textarea, select, dialog') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight') $('a[rel="next"]')?.click();
  if (e.key === 'ArrowLeft') $('a[rel="prev"]')?.click();
});
