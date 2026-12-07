// Project and note cards shared by home, work index, case and writing pages.
import { esc, fine, reduce, reel, fmtDate } from './site.js';
import { Proto } from './proto.js';

export const metricText = m => `${m.prefix || ''}${m.decimals ? m.value.toFixed(m.decimals) : m.value.toLocaleString('en-GB')}${m.suffix || ''}`;

export function cardHTML(p, { vt = true } = {}) {
  return `<a class="wk" href="case.html?id=${p.id}" data-id="${p.id}" data-cursor="Open case study" data-light>
    <div class="wk-panel tint-${p.tint}"${vt ? ` style="view-transition-name:v-${p.id}"` : ''}><div class="wk-par"><div class="wk-dev ${p.device}" data-proto="${p.id}" aria-hidden="true"></div></div></div>
    <div class="wk-meta">
      <div><h3${vt ? ` style="view-transition-name:t-${p.id}"` : ''}>${esc(p.name)}</h3><p>${esc(p.summary)}</p>
        <div class="tags"><span class="tag">${esc(p.sector)}</span>${p.platform.map(x => `<span class="tag">${esc(x)}</span>`).join('')}<span class="tag">${p.year}</span></div></div>
      <div class="wk-res"><b>${metricText(p.metric)}</b><small>${esc(p.metric.label)}</small></div>
    </div>
  </a>`;
}

// mount a prototype in each card; hover plays it (fine pointers), touch and reel autoplay while in view
export function mountCards(root, projects) {
  const auto = !fine || reel;
  return [...root.querySelectorAll('[data-proto]')].map(host => {
    if (host.dataset.mounted) return host._proto;
    const p = projects.find(x => x.id === host.dataset.proto);
    const pr = new Proto(host, p, { autoplay: auto, speed: 1.1 });
    host._proto = pr; host.dataset.mounted = '1';
    if (!auto && !reduce) {
      const card = host.closest('.wk');
      let t;
      card.addEventListener('pointerenter', () => { clearTimeout(t); pr.play(); });
      card.addEventListener('pointerleave', () => { pr.pause(); t = setTimeout(() => pr.reset(), 500); });
      card.addEventListener('focus', () => pr.play());
      card.addEventListener('blur', () => { pr.pause(); pr.reset(); });
    }
    return pr;
  });
}

export function noteCard(n, h = 'h3') {
  return `<a class="note-card" href="note.html?id=${n.id}">
    <div class="nc-meta"><span>${esc(n.tag)}</span><span>${fmtDate(n.date, { day: 'numeric', month: 'short', year: 'numeric' })}, ${n.minutes} min read</span></div>
    <${h}>${esc(n.title)}</${h}><p>${esc(n.excerpt)}</p></a>`;
}
