// Atelier: pull the thread through the seven weeks, meet the people.
import { $, esc } from './core.js';
import './strip.js';

const WEEKS = [
  ['You talk, we draw', 'Forty-five minutes, two kinds of tea. You leave with a sketch, a price and a list of shoes to bring back.', 'Amara'],
  ['The pattern is cut in paper', 'Twenty-six measurements become eleven pieces of brown paper. Your pattern is kept in a tube with your name on it.', 'Bashir'],
  ['A dress in plain calico', 'We sew the whole thing once in cheap cotton, so that mistakes are cheap too. You try it on and we write on you with a pen.', 'Comfort'],
  ['The real cloth', 'It is washed, rested for two days, and cut by one person with the radio off.', 'Bashir'],
  ['Sewing', 'Seams first, then sleeves, then lining. The same pair of hands stays with your dress until the end.', 'Comfort, Ese or Halima'],
  ['Second fitting', 'Hem, hooks and how you sit down. We film you walking and watch it together.', 'Amara'],
  ['Pressing and packing', 'Steamed, hung for a night, folded in tissue. The name of your maker is sewn inside the left seam.', 'Tunde'],
];
const PEOPLE = [['Amara Okoye', 'Design, fittings'], ['Bashir Lawal', 'Pattern cutting'], ['Comfort Eze', 'Head of sewing'], ['Ese Omoregie', 'Sewing, sleeves'], ['Halima Sani', 'Sewing, lace'], ['Tunde Bello', 'Pressing, repairs'], ['Ifeoma Nwosu', 'Cloth and weavers'], ['Kemi Alade', 'Bookings'], ['Mama Risi', 'Indigo, Abeokuta']];

const week = $('#week');
$('#marks').innerHTML = WEEKS.map((_, i) => `<span>${i + 1}</span>`).join('');
function show() {
  const i = +week.value - 1, w = WEEKS[i];
  week.style.setProperty('--f', i / 6); week.setAttribute('aria-valuetext', `Week ${i + 1}, ${w[0]}`);
  $('#week-panel').innerHTML = `<h3 class="mid">Week ${i + 1}. ${esc(w[0])}</h3><p class="lead">${esc(w[1])}</p><p class="soft">In the hands of ${esc(w[2])}</p>`;
}
week.addEventListener('input', show); show();
$('#names').innerHTML = PEOPLE.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
