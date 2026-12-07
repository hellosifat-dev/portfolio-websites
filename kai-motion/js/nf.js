// 404: the ball keeps bouncing out of frame while the counter hunts for frame 404.
import { boot, reduce } from './site.js';

boot();
const fr = document.getElementById('nfFr');
if (fr && !reduce) {
  let f = 380, raf = 0, last = 0;
  const tick = (now) => {
    if (now - last > 40) {
      last = now;
      f = f >= 403 ? 380 : f + 1;
      fr.textContent = 'FR ' + String(f).padStart(4, '0');
    }
    raf = document.hidden ? 0 : requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(tick); });
}
