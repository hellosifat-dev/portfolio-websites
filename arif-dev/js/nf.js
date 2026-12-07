import { $, still, esc } from './core.js';

// Type the terminal out, using the path the visitor actually asked for.
const term = $('#nf-term');
const path = (location.pathname.replace(/^.*\//, '/') || '/that-page').slice(0, 40);
const lines = [
  `<span class="m">$</span> <span class="f">cd</span> ${esc(path)}`,
  `<span class="e">bash: cd: ${esc(path)}: No such file or directory</span>`,
  '',
  '<span class="m">$</span> <span class="f">git bisect</span> start',
  '<span class="c"># the page was last seen in an older version of this site</span>',
  '',
  '<span class="m">$</span> <span class="f">ls</span> ~/arif',
  'index.html  work.html  about.html  contact.html',
];
if (still) term.innerHTML = lines.join('\n');
else {
  term.innerHTML = '';
  let i = 0;
  const next = () => { term.innerHTML = lines.slice(0, ++i).join('\n') + (i < lines.length ? '\n<span class="cur" style="display:inline-block;width:9px;height:18px;background:var(--cyan);vertical-align:-3px"></span>' : ''); if (i < lines.length) setTimeout(next, lines[i - 1] === '' ? 120 : 260); };
  setTimeout(next, 400);
}

// quiet dot field
const cv = $('.field'), ctx = cv.getContext('2d');
let w, h, dpr, raf;
const m = { x: -999, y: -999 };
const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; };
const draw = (now) => {
  const t = now / 1000;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#4be6ff';
  for (let y = 14; y < h; y += 28) for (let x = 14; x < w; x += 28) {
    const d = Math.hypot(x - m.x, y - m.y);
    const g = d < 220 ? 1 - d / 220 : 0;
    // a slow "missing" hole drifts across the grid
    const hx = w * (0.5 + 0.3 * Math.sin(t * 0.2)), hy = h * (0.5 + 0.25 * Math.cos(t * 0.27));
    const hole = Math.min(1, Math.hypot(x - hx, y - hy) / 160);
    ctx.globalAlpha = (0.08 + g * g * 0.55) * hole;
    ctx.fillRect(x - 0.7, y - 0.7, 1.4 + g * 1.6, 1.4 + g * 1.6);
  }
  if (!still && !document.hidden) raf = requestAnimationFrame(draw);
};
size();
addEventListener('resize', size);
addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !still) raf = requestAnimationFrame(draw); });
raf = requestAnimationFrame(draw);
