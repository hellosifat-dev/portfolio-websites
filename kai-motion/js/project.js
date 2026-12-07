// Project page: renders ?id= from data.js. Loaded with blocking="render" so the
// view-transition names (m-id, t-id) exist on the very first frame.
import { projects, getProject, disciplineLabel } from './data.js';
import { boot, sceneHTML, playWhenVisible, reduce } from './site.js';
import { cardHTML, bindTilt } from './cards.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const id = new URLSearchParams(location.search).get('id');
const p = getProject(id);
const root = document.getElementById('proj');
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const crumbs = (last) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="work.html">Work</a><span aria-hidden="true">/</span><span>${esc(last)}</span></nav>`;

function setMeta(title, desc) {
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', desc);
}

function missing() {
  setMeta('Project not found | Kai Motion', 'This project is not in the Kai Motion work index.');
  root.innerHTML = `<section class="phead p-missing">
    <div class="wrap">
      ${crumbs('Not found')}
      <h1 class="kin" data-auto>Lost frame</h1>
      <p class="lead">${id ? `There is no project called “${esc(id)}”. It may have been renamed or retired from the reel.` : 'No project was picked. Choose one from the work index.'}</p>
      <div class="p-missing-btns"><a class="btn btn-milk" href="work.html">See all work</a><a class="btn btn-ghost" href="index.html">Back to the start</a></div>
    </div>
  </section>
  <section class="p-rel wrap" aria-labelledby="relH"><h2 class="h2" id="relH">Try one of these</h2><div class="rel-grid">${projects.filter((x) => x.featured).slice(0, 2).map((x) => cardHTML(x)).join('')}</div></section>`;
}

// styleframes: the same scene, frozen at three moments with three camera moves
const cams = [
  '--ox:50%;--oy:62%;transform:scale(1.32) rotate(-4deg)',
  '--ox:46%;--oy:42%;transform:scale(1.9) rotate(3deg)',
  '--ox:60%;--oy:50%;transform:scale(1.12) rotate(6deg) translateX(-5%)',
];

function render() {
  const i = projects.indexOf(p);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const related = projects.filter((x) => x.id !== p.id && x.discipline === p.discipline);
  const fill = projects.filter((x) => x.id !== p.id && x.discipline !== p.discipline && x.featured);
  const rel = [...related, ...fill].slice(0, 2);
  setMeta(`${p.title}: ${p.summary} | Kai Motion`, `${p.summary}. ${p.challenge.split('. ')[0]}.`);

  const specs = [
    ['Client', p.client],
    ['Role', p.role],
    ['Team', p.team],
    ['Tools', p.tools.join(', ')],
    ['Frame rate', `${p.fps} fps`],
    ['Resolution', p.resolution],
    ['Formats', p.formats.join(', ')],
    ['Runtime', `${mmss(p.runtime)} (${p.frames.toLocaleString('en-IE')} frames)`],
    ['Schedule', `${p.weeks} weeks, kickoff to delivery`],
  ];

  root.innerHTML = `
  <section class="phead p-hero" style="--pc:${p.color}">
    <div class="wrap">
      ${crumbs(p.title)}
      <div class="p-top">
        <h1 class="p-title" style="view-transition-name:t-${p.id}">${esc(p.title)}</h1>
        <p class="p-sum">${esc(p.summary)}</p>
      </div>
    </div>
  </section>
  <div class="p-stage-wrap wrap">
    <div class="p-stage" id="stage" style="view-transition-name:m-${p.id}">
      ${sceneHTML(p.scene, { alt: '' })}
      <div class="hud" aria-hidden="true">
        <span class="hud-l"><i class="hud-rec"></i>PLAY <b class="tnum" id="hudFr">FR 0001</b></span>
        <span class="hud-r tnum">${p.fps} fps · ${p.resolution.replace(' x ', '×')}</span>
        <span class="hud-tc tnum" id="hudTc">00:00:00</span>
        <span class="hud-bar"><i id="hudBar"></i></span>
      </div>
      <button type="button" class="hud-toggle" id="hudToggle" aria-pressed="false">Show safe areas</button>
      <div class="safe" aria-hidden="true"><i></i><i></i></div>
    </div>
    <dl class="p-meta">
      <div><dt>Client</dt><dd>${esc(p.client)}</dd></div>
      <div><dt>Year</dt><dd>${p.year}</dd></div>
      <div><dt>Discipline</dt><dd><a class="link" href="work.html?d=${p.discipline}">${disciplineLabel(p.discipline)}</a></dd></div>
      <div><dt>Runtime</dt><dd class="tnum">${mmss(p.runtime)}</dd></div>
    </dl>
  </div>

  <section class="p-brief" aria-label="Brief and approach">
    <div class="wrap p-brief-in">
      <div><h2 class="p-k">The brief</h2><p class="p-lead lines">${esc(p.challenge)}</p></div>
      <div><h2 class="p-k">The approach</h2><p class="p-body">${esc(p.approach)}</p></div>
    </div>
  </section>

  <section class="p-frames" aria-labelledby="sfH">
    <div class="wrap">
      <div class="shead"><h2 class="h2" id="sfH">Styleframes</h2><p class="lead muted">Three stills from the board, signed off before a single frame was animated.</p></div>
      <div class="sf-row">
        ${p.frames3.map((c, k) => `<figure class="sf sf-${k}">
          <div class="sf-media rv-clip">${sceneHTML(p.scene, { cam: cams[k] })}<span class="sf-n tnum" aria-hidden="true">${String(k + 1).padStart(2, '0')}</span></div>
          <figcaption><span class="sf-k">Frame ${k + 1}</span>${esc(c)}</figcaption>
        </figure>`).join('')}
      </div>
    </div>
  </section>

  <section class="p-results" aria-labelledby="resH">
    <div class="wrap">
      <h2 class="h2" id="resH">What happened next</h2>
      <ul class="res">
        ${p.results.map((r, k) => {
          const dec = String(r.n).includes('.') ? String(r.n).split('.')[1].length : 0;
          return `<li style="--k:${k}"><p class="res-n tnum"><span data-count="${r.n}" data-dec="${dec}">${r.n.toLocaleString('en-IE', { minimumFractionDigits: dec })}</span>${esc(r.unit)}</p><p class="res-l">${esc(r.label)}</p></li>`;
        }).join('')}
      </ul>
    </div>
  </section>

  <section class="p-quote" style="--qc:${p.color};--qi:${p.ink}" aria-label="Client quote">
    <div class="wrap">
      <figure>
        <blockquote><p>“${esc(p.quote.text)}”</p></blockquote>
        <figcaption><strong>${esc(p.quote.name)}</strong> · ${esc(p.quote.role)}</figcaption>
      </figure>
    </div>
  </section>

  <section class="p-specs" aria-labelledby="specH">
    <div class="wrap p-specs-in">
      <h2 class="h2" id="specH">Specs and credits</h2>
      <table class="specs">
        <caption class="sr">Production details for ${esc(p.title)}</caption>
        <tbody>${specs.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </section>

  <nav class="p-nav wrap" aria-label="Previous and next project">
    <a class="pn pn-prev" href="project.html?id=${prev.id}" data-cursor="Prev"><span class="pn-k">Previous project</span><span class="pn-t">${esc(prev.title)}</span><span class="pn-dot" style="background:${prev.color}" aria-hidden="true"></span></a>
    <a class="pn pn-next" href="project.html?id=${next.id}" data-cursor="Next"><span class="pn-k">Next project</span><span class="pn-t">${esc(next.title)}</span><span class="pn-dot" style="background:${next.color}" aria-hidden="true"></span></a>
  </nav>

  <section class="p-rel wrap" aria-labelledby="relH">
    <div class="shead"><h2 class="h2" id="relH">More like this</h2><a class="btn btn-line" href="work.html?d=${p.discipline}">All ${disciplineLabel(p.discipline).toLowerCase()} work</a></div>
    <div class="rel-grid">${rel.map((x) => cardHTML(x)).join('')}</div>
  </section>`;

  // JSON-LD for this project
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoObject', name: p.title, description: p.summary, duration: `PT${p.runtime}S`, uploadDate: `${p.year}-${String(p.month).padStart(2, '0')}-01`, thumbnailUrl: 'https://kai-motion.sifat.codes/og.jpg', creator: { '@type': 'Person', name: 'Kai Ferreira' } });
  document.head.appendChild(ld);
}

// the stage plays like a viewer: frame counter, timecode and a progress bar, paused off-screen
function runStage() {
  const stage = document.getElementById('stage');
  if (!stage) return;
  playWhenVisible(stage);
  const toggle = document.getElementById('hudToggle');
  toggle.addEventListener('click', () => {
    const on = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', on);
    toggle.textContent = on ? 'Hide safe areas' : 'Show safe areas';
    stage.classList.toggle('show-safe', on);
  });
  if (reduce) return;
  const fr = document.getElementById('hudFr'), tc = document.getElementById('hudTc'), bar = document.getElementById('hudBar');
  let raf = 0, t0 = 0, on = false;
  const tick = (now) => {
    if (!t0) t0 = now;
    const s = ((now - t0) / 1000) % p.runtime;
    const f = Math.floor(s * p.fps);
    fr.textContent = 'FR ' + String(f + 1).padStart(4, '0');
    tc.textContent = `00:${String(Math.floor(s)).padStart(2, '0')}:${String(f % p.fps).padStart(2, '0')}`;
    bar.style.transform = `scaleX(${s / p.runtime})`;
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on && !raf) raf = requestAnimationFrame(tick); }).observe(stage);
}

if (p) render(); else missing();
// boot after the DOM is filled so reveals, counters and the cursor find everything
boot();
bindTilt();
runStage();
