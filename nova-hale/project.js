// Case-study page: the content is rendered by case.js; this module runs the chrome,
// the stage (the project's own form as a full-bleed header) and the counters.
import { projects, projectById, projectUrl } from './data/projects.js';
import { SHAPES } from './shapes.js';
import { initChrome, initPageStage, onStepKeys, setAccent, prefs } from './site.js';
import { countUp, prepareCount } from './craft.js';

initChrome();

const id = new URLSearchParams(location.search).get('id');
const index = projects.findIndex((p) => p.id === id);
const p = projectById(id);
const shape = p ? p.shape : 'scatter';
setAccent(SHAPES[shape].palette);

if (p) {
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  onStepKeys((dir) => {
    location.href = `./${projectUrl(dir > 0 ? next : prev)}`;
    return true;
  });
}

// Numbers count up once, when the stats band scrolls into view.
const stats = [...document.querySelectorAll('.case-stats .stat-value[data-count]')];
stats.forEach(prepareCount);
if (stats.length && !prefs.calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((en) => en.isIntersecting)) return;
    io.disconnect();
    stats.forEach((el, k) => setTimeout(() => countUp(el), k * 120));
  }, { threshold: 0.4 });
  io.observe(stats[0].closest('section'));
}

const MOVES = {
  wave: { az: 0.3, el: 0.36, face: 1 },
  knot: { az: -0.35, el: 0.12, spin: 0.14 },
  bloom: { az: 0.25, el: 0.46, spin: 0.08 },
  galaxy: { az: -0.25, el: 0.3, spin: 0.05 },
  helix: { az: 0.35, el: 0.02, spin: 0.22 },
  rings: { az: -0.3, el: 0.16, spin: 0.1 },
};
const m = MOVES[shape] || {};

await initPageStage({
  shapes: [shape, 'sphere'],
  cues: (narrow) => (narrow
    ? {
      head: { ...m, d: 8.6, sy: 0.42, fit: [0.92, 0.4], glowY: 0.75, glowSize: 3 },
      body: { ...m, d: 9, sy: 0.1, fit: [1, 0.8], dim: 0.2, dust: 0.4 },
      gallery: { ...m, d: 9, fit: [1, 0.8], dim: 0.1, dust: 0.3 },
      end: { ...m, d: 8.6, sy: 0.3, fit: [0.9, 0.5], dim: 0.55 },
    }
    : {
      head: { ...m, d: 7.8, sx: 0.42, sy: 0.04, fit: [0.48, 0.82], glowX: 0.72, glowY: 0.5, glowSize: 3 },
      body: { ...m, d: 9, sx: 0.55, fit: [0.42, 0.75], dim: 0.24, dust: 0.45, glowX: 0.8, glowAmt: 0.6 },
      gallery: { ...m, d: 10, sx: 0.55, fit: [0.42, 0.75], dim: 0.12, dust: 0.35, glowAmt: 0.4 },
      end: { ...m, d: 8, sx: 0.3, fit: [0.5, 0.8], dim: 0.85, glowX: 0.66 },
    }),
});
