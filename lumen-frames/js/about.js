// About: portrait of the studio, a timeline whose spine draws with scroll, the kit, press and a contact form.
import { $, $$, esc, clamp, store, REDUCE, onFrame, reveal, plates, magnetic, toast, validate, liveValidate, successHTML } from './core.js';
import { STUDIO, TIMELINE, KIT, PRESS, src, srcset, frame } from './data.js';

const studio = frame('alfama'), studioImg = studio.img;
$('[data-ab-img]').innerHTML = `<img src="${src(studioImg, 1400)}" srcset="${srcset(studioImg, [700, 1100, 1600])}" sizes="(max-width: 900px) 92vw, 50vw" alt="${studio.alt}" decoding="async">`;

// timeline: the spine fills as you scroll; each year lights up when the spine reaches it
const tl = $('[data-timeline]');
tl.innerHTML = `<li class="tl-spine" aria-hidden="true"><i></i></li>` + TIMELINE.map(([y, t, d]) => `<li class="tl-item"><span class="tl-y num">${y}</span><div><h3 class="h4">${esc(t)}</h3><p class="body">${esc(d)}</p></div></li>`).join('');
const items = $$('.tl-item', tl), spine = $('.tl-spine i', tl);
if (REDUCE) { spine.style.transform = 'scaleY(1)'; items.forEach(i => i.classList.add('on')); }
else onFrame(() => {
  const r = tl.getBoundingClientRect(), mid = innerHeight * .62;
  const k = clamp((mid - r.top) / r.height);
  spine.style.transform = `scaleY(${k.toFixed(4)})`;
  items.forEach(it => { const y = it.getBoundingClientRect().top + 20; it.classList.toggle('on', y < mid); });
  return false;
});

$('[data-kitlist]').innerHTML = KIT.map(([n, d, img], i) => `<figure class="kit-card" data-reveal style="--d:${i * 90}ms"><div class="kit-img plate"><img src="${src(img, 800, 600)}" alt="" loading="lazy" decoding="async"></div><figcaption><h3 class="h4">${esc(n)}</h3><p class="body">${esc(d)}</p></figcaption></figure>`).join('');
$('[data-press]').innerHTML = PRESS.map(([n, w, y]) => `<li><span class="pl-n">${esc(n)}</span><span class="pl-w">${esc(w)}</span><span class="pl-y num">${y}</span></li>`).join('');
$('[data-hours]').innerHTML = STUDIO.hours.map(([d, h]) => `<div><dt>${esc(d)}</dt><dd>${esc(h)}</dd></div>`).join('');

// contact form: topic chips act as a radio group
const TOPICS = ['A commission', 'A print', 'A portrait session', 'Something else'];
const saved = store.get('contact-topic', TOPICS[0]);
const tEl = $('[data-topics]');
tEl.innerHTML = TOPICS.map(t => `<button type="button" class="chip" role="radio" aria-checked="${t === saved}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
tEl.addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  $$('[data-t]', tEl).forEach(x => x.setAttribute('aria-checked', x === b));
  store.set('contact-topic', b.dataset.t);
});
tEl.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const all = $$('[data-t]', tEl), i = all.indexOf(document.activeElement); if (i < 0) return;
  e.preventDefault(); const n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; n.focus(); n.click();
});

const form = $('form[data-form="contact"]');
liveValidate(form);
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate(form)) return;
  const name = form.elements.name.value.trim().split(' ')[0];
  const topic = ($('[aria-checked="true"]', tEl)?.dataset.t || TOPICS[0]).toLowerCase();
  form.outerHTML = successHTML(`Thank you, ${esc(name)}.`, `Your note about ${esc(topic)} is in the studio inbox. I reply within two working days, usually from ${esc(STUDIO.email)}.`);
  $('.ct-form-wrap .success').focus();
  toast('Message sent to the studio');
});

plates(); reveal(); magnetic();
