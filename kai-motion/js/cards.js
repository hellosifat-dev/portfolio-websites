// Project cards, shared by the home page, the work index and related projects.
import { sceneHTML, fine, reduce } from './site.js';
import { disciplineLabel } from './data.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function cardHTML(p, { h = 'h3', vt = true } = {}) {
  const vtm = vt ? ` style="view-transition-name:m-${p.id}"` : '';
  const vtt = vt ? ` style="view-transition-name:t-${p.id}"` : '';
  return `<a class="pcard" href="project.html?id=${p.id}" data-cursor="View" data-id="${p.id}">
    <div class="pcard-media rv-clip"${vtm}>${sceneHTML(p.scene, { alt: '' })}</div>
    <div class="pcard-meta"><div><${h}${vtt}>${esc(p.title)}</${h}><p>${esc(p.summary)}</p></div>
    <div class="tags"><span>${disciplineLabel(p.discipline)}</span><span>${p.year}</span></div></div>
  </a>`;
}

// Tactile hover: the media tilts toward the cursor and a soft light follows it.
export function bindTilt(scope = document) {
  if (!fine || reduce) return;
  scope.querySelectorAll('.pcard-media').forEach((m) => {
    if (m.dataset.tilt) return;
    m.dataset.tilt = '1';
    m.addEventListener('pointermove', (e) => {
      const r = m.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      m.style.setProperty('--rx', ((x - 0.5) * 7).toFixed(2) + 'deg');
      m.style.setProperty('--ry', ((0.5 - y) * 6).toFixed(2) + 'deg');
      m.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      m.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    m.addEventListener('pointerleave', () => { m.style.setProperty('--rx', '0deg'); m.style.setProperty('--ry', '0deg'); });
  });
}
