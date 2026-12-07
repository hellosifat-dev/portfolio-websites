// 404: an aperture that opens, hunts for focus and settles half closed.
import { $, REDUCE, reveal, magnetic } from './core.js';
import { createIris } from './iris.js';

const svg = $('.lost-iris');
const iris = createIris(svg, { blades: 9, reach: 400, shade: ['#2b2c31', '#141417'], edge: 'rgba(236,230,218,.25)' });
svg.append($('.lost-ring', svg));
if (REDUCE) iris.set(42, .3);
else {
  const t0 = performance.now();
  let raf = 0;
  const step = now => {
    const t = (now - t0) / 1000;
    const open = t < 1.6 ? 4 + 70 * (1 - Math.pow(1 - t / 1.6, 3)) : 42 + 32 * Math.exp(-(t - 1.6) * 1.4) * Math.cos((t - 1.6) * 5) + 3 * Math.sin(t * .9);
    iris.set(open, .3 + t * .05);
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(step); });
}
reveal(); magnetic();
