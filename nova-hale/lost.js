// Not-found page: the field never quite settles.
import { initChrome, initPageStage } from './site.js';

initChrome();
await initPageStage({
  shapes: ['scatter'],
  cues: (narrow) => ({
    lost: narrow
      ? { d: 9, sy: 0.4, fit: [1, 0.42], spin: 0.03, noise: 0.12, glowY: 0.72 }
      : { d: 8, sx: 0.42, fit: [0.5, 0.85], spin: 0.03, noise: 0.12, glowX: 0.7 },
  }),
});
