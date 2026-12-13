// A strip of real pattern along the top of the footer.
import { $$, onScreen } from './core.js';
import { swatch } from './fabrics.js';
$$('[data-strip]').forEach(c => onScreen(c, v => { if (v && !c.done) { c.done = 1; swatch(c, c.dataset.strip, +(c.dataset.colour || 0), 150); } }, '50% 0px'));
