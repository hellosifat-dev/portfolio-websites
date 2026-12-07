// About page: career git log, experience list, skill bars, repos, uptime strip and FAQ, all from data.js.
import { $, esc, still, revealAll, interactive } from './core.js';
import { gitlog, uptime } from './graphics.js';
import { experience, oss, skills, faqs } from './data.js';

const ym = (s) => { if (!s) return 'now'; const [y, m] = s.split('-'); return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m - 1]} ${y}`; };

$('#gitlog').innerHTML = gitlog(experience, oss);
$('#xp').innerHTML = [...experience].reverse().map((e) => `<article class="xp fade"><div class="when">${ym(e.from)} to ${ym(e.to)}</div><div><h3>${esc(e.title)} <span>at ${esc(e.org)}</span></h3><p>${esc(e.text)}</p></div></article>`).join('');
$('#skills').innerHTML = skills.map((s, i) => `<div class="sk" style="--i:${i}"><b>${esc(s.name)}<small>${esc(s.note)}</small></b><div class="sk-bar" role="img" aria-label="${esc(s.name)}: ${s.level} out of 100"><i style="--v:${s.level}%"></i></div><span class="yrs">${s.years} years</span></div>`).join('');
$('#repos').innerHTML = oss.map((o) => `<article class="repo fade"><h3 class="nm"><em>arif/</em>${esc(o.name)}</h3><p>${esc(o.desc)}</p><div class="meta"><span class="stars">★ ${o.stars.toLocaleString('en-US')}</span><span>${esc(o.lang)}</span><span>since ${o.date.slice(0, 4)}</span></div></article>`).join('');
uptime($('#uptime'));
$('#faq').innerHTML = faqs.map((f) => `<details class="fade"><summary>${esc(f.q)}</summary><div class="ans"><p>${esc(f.a)}</p></div></details>`).join('');

// FAQ: the answer slides in; closing is a faster fade. Only opacity and transform animate.
document.querySelectorAll('#faq details').forEach((d) => {
  const s = d.querySelector('summary'), a = d.querySelector('.ans');
  s.addEventListener('click', (e) => {
    if (still) return;
    if (d.open) {
      e.preventDefault();
      a.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 120, easing: 'cubic-bezier(.5,0,.75,0)' }).onfinish = () => { d.open = false; };
    } else requestAnimationFrame(() => a.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.16,1,.3,1)' }));
  });
});

revealAll();
interactive();
