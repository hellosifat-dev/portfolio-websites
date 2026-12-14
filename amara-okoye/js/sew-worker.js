// Seams and folds are worked out here, away from the page, so scrolling never waits for them.
import * as sew from './sew.js';
onmessage = e => { const { id, kind, o } = e.data, r = sew[kind](o); postMessage({ id, ...r }, [r.d.buffer]); };
