import { $, $$, esc, reduce, clamp, reveal } from './site.js';
import { services, career, talks, faqs } from './data.js';

// career timeline with a line that fills as you read
const tl = $('#timeline');
tl.insertAdjacentHTML('beforeend', career.map(c => `<li><span class="yrs">${esc(c.years)}</span><h3>${esc(c.place)}<small>${esc(c.role)}</small></h3><p>${esc(c.text)}</p></li>`).join(''));
const items = $$('li', tl);
const upTl = () => {
  const r = tl.getBoundingClientRect();
  const p = clamp((innerHeight * .6 - r.top) / r.height);
  tl.style.setProperty('--tl', reduce ? 1 : p.toFixed(3));
  items.forEach(li => li.classList.toggle('on', reduce || li.getBoundingClientRect().top < innerHeight * .6));
};
let tk = false;
addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { upTl(); tk = false; }); } }, { passive: true });
upTl();

// services and fees
$('#svcCards').innerHTML = services.map((s, i) => `<article class="svc-card${i === 0 ? ' hl on-dark' : ''}"><h3>${esc(s.name)}</h3><div class="pr">${esc(s.price)}<small>${esc(s.weeks)}</small></div><p>${esc(s.text)}</p><ul>${s.includes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>`).join('');

// twelve-week gantt
const rows = [
  ['Listen', 0, 1, 'c', 'Interviews'],
  ['Frame', 1, 2, '', 'Problem, metric, non-goals'],
  ['Design', 3, 6, 'c', 'Weekly prototypes', true],
  ['Build support', 5, 5, 'l', 'Pairing with engineering'],
  ['Ship and tune', 9, 3, 's', 'Launch, then a month of tuning'],
];
const g = $('#gantt');
g.innerHTML = rows.map(([n, s, w, c, lbl, fri], i) => `<div class="gantt-row"><span>${n}</span><div class="gantt-track"><span class="gantt-bar ${c}" style="left:${s / 12 * 100}%;width:${w / 12 * 100}%;--i:${i}">${lbl}${fri ? Array.from({ length: w }, (_, k) => `<i class="fri" style="left:${(k + .82) / w * 100}%"></i>`).join('') : ''}</span></div></div>`).join('');
if (reduce || !('IntersectionObserver' in window)) g.classList.add('is-in');
else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { g.classList.add('is-in'); o.disconnect(); } }), { threshold: .4 }).observe(g);

$('#talks').innerHTML = talks.map(t => `<li><span class="y">${t.year}</span><b>${esc(t.title)}</b><span>${esc(t.where)}</span></li>`).join('');

// FAQ with animated open and close
const faq = $('#faq');
faq.innerHTML = faqs.map(f => `<details><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><div class="ans"><p>${esc(f.a)}</p></div></details>`).join('');
$$('details', faq).forEach(d => {
  const sum = $('summary', d), ans = $('.ans', d);
  sum.addEventListener('click', e => {
    if (reduce) return;
    e.preventDefault();
    if (d.open) {
      const h = ans.offsetHeight;
      ans.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)' }).finished.then(() => { d.open = false; });
    } else {
      d.open = true;
      const h = ans.offsetHeight;
      ans.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  });
});
reveal(document.querySelector('main'));
