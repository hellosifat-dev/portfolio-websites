// About page: services, process and CV, rendered from data/studio.js.
import { services, process, cv } from './data/studio.js';
import { initChrome, initPageStage } from './site.js';
import { renderServices, renderProcess, renderCV } from './render.js';

initChrome();
renderServices(document.getElementById('services'), services);
renderProcess(document.getElementById('process'), process);
renderCV(document.getElementById('cv-body'), cv);

document.getElementById('print-cv').addEventListener('click', () => {
  document.body.classList.add('printing-cv');
  window.print();
});
window.addEventListener('afterprint', () => document.body.classList.remove('printing-cv'));

const SHAPE_FOR = { head: 'letters', services: 'lattice', process: 'helix', cv: 'sphere', end: 'sphere' };

let stage = null;
stage = await initPageStage({
  shapes: ['letters', 'lattice', 'helix', 'sphere'],
  cues: (narrow) => (narrow
    ? {
      head: { d: 9, sy: 0.42, fit: [0.92, 0.36], spin: 0.03, glowY: 0.72, glowSize: 3 },
      services: { d: 10, el: 0.3, fit: [1, 0.9], dim: 0.24, dust: 0.4 },
      process: { d: 9, fit: [1, 0.8], dim: 0.3, spin: 0.15 },
      cv: { d: 10, fit: [1, 0.8], dim: 0.14, glowAmt: 0.4 },
      end: { d: 8.6, sy: 0.32, fit: [0.9, 0.45], dim: 0.6 },
    }
    : {
      head: { d: 8, el: 0.06, sx: 0.4, sy: 0.04, fit: [0.42, 0.66], spin: 0.03, glowX: 0.7, glowSize: 3 },
      services: { d: 10, az: 0.5, el: 0.32, fit: [0.95, 0.95], dim: 0.26, dust: 0.45, glowAmt: 0.6 },
      process: { d: 8, el: 0.02, sx: 0.45, fit: [0.42, 0.85], dim: 0.42, spin: 0.18, glowX: 0.75 },
      cv: { d: 9, sx: -0.55, fit: [0.36, 0.7], dim: 0.24, glowX: 0.2, glowAmt: 0.5 },
      end: { d: 8, sx: 0.4, fit: [0.46, 0.8], dim: 0.85, glowX: 0.7 },
    }),
  onSection(name) { if (stage) stage.setShape(SHAPE_FOR[name] || 'sphere'); },
});
