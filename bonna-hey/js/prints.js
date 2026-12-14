import { PRINTS, SIZES, PAPERS, FRAMES, taka } from './data.js';
import { $, $$, qs, wear, eyeStrip, wireForm } from './core.js';
const st = { p: PRINTS.find((p) => p.id === qs.get('p')) || PRINTS[0], size: SIZES[1], paper: PAPERS[0], frame: FRAMES[1] };
const chips = (el, list, key, name) => { list.forEach((o) => { const l = document.createElement('label'); l.className = 'chip'; l.innerHTML = `<input type="radio" name="${name}" value="${o.id}" ${o === st[key] ? 'checked' : ''}><span>${o.label}${o.dim ? ` <small>${o.dim}</small>` : ''}</span>`; el.appendChild(l); });
  el.addEventListener('change', (e) => { st[key] = list.find((o) => o.id === e.target.value); draw(true); }); };
chips($('#sizes'), SIZES, 'size', 'size'); chips($('#papers'), PAPERS, 'paper', 'paper'); chips($('#frames'), FRAMES, 'frame', 'frame');
const picks = $('#picks'); PRINTS.forEach((p) => { const l = document.createElement('label'); l.className = 'pick'; l.innerHTML = `<input type="radio" name="print" value="${p.id}" ${p === st.p ? 'checked' : ''}><i></i><span>${p.season.name}</span>`; picks.appendChild(l); eyeStrip($('i', l), p.season, 1.1); });
picks.addEventListener('change', (e) => { st.p = PRINTS.find((p) => p.id === e.target.value); draw(true); });
const framed = $('#framed'), fimg = $('#fimg');
function draw(bump) { const s = st.p.season; wear(s); const wide = st.size.id === 'wide';
  const w = { a4: 15, a3: 21, wide: 46 }[st.size.id]; framed.style.setProperty('--w', w + '%'); framed.style.setProperty('--ar', wide ? '21/9' : '210/297');
  framed.style.setProperty('--frame', st.frame.col); framed.dataset.frame = st.frame.id; framed.dataset.paper = st.paper.id;
  fimg.style.backgroundImage = `url(${s.img})`; fimg.style.backgroundPosition = `${s.focus[0] * 100}% 50%`;
  $('#scale').textContent = `${st.size.dim}, next to a two-seat sofa`;
  $('#tname').textContent = `${st.p.title}, ${st.size.label}, ${st.paper.label.toLowerCase()}${st.frame.id === 'none' ? '' : ', ' + st.frame.label.toLowerCase() + ' frame'}. No. ${st.p.edition - st.p.left + 1} of ${st.p.edition}.`;
  $('#total').textContent = taka(st.size.price + st.paper.add + st.frame.add * (wide ? 1.6 : 1));
  if (bump) { framed.classList.remove('hung'); void framed.offsetWidth; framed.classList.add('hung'); } }
draw(true);
wireForm($('.order'), (fd) => { const t = $('#thanks'); t.textContent = `Reserved, ${fd.get('name').split(' ')[0]}. ${st.p.title} is held for you for seven days. A note with payment details is on its way to ${fd.get('email')}.`; t.classList.add('on'); t.focus(); });
