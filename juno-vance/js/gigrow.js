// One date in a list, and the calendar file behind its button.
import { $, esc, toast } from './core.js';
import { GIGS, money } from './data.js';

const day = d => new Date(d + 'T12:00');
export const gigRow = (g, i, all, h = 'h3') => {
  const d = day(g.date), past = new Date(g.date + 'T23:59') < new Date();
  return `<li class="g${past ? ' past' : ''}" data-id="${g.id}"><time datetime="${g.date}"><b>${d.getDate()}</b><span>${d.toLocaleDateString('en-GB', { month: 'long' })}<br>${d.getFullYear()}</span></time><div class="g-w"><${h}>${esc(g.city)}</${h}><p>${esc(g.venue)}</p></div><div class="g-n"><p><b>${esc(g.what)}</b><br>${g.start} to ${g.end}</p>${g.note ? `<p>${esc(g.note)}</p>` : ''}</div><p class="g-p">${past ? 'Played' : g.full ? 'Sold out' : money(g.price)}</p>${past ? '<span></span>' : `<button class="btn line" type="button" data-ics="${g.id}" aria-label="Add ${esc(g.city)}, ${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'long' })}, to calendar">Add to calendar</button>`}</li>`;
};
export function wireGigs(el) {
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-ics]'); if (!b) return; const g = GIGS.find(x => x.id === b.dataset.ics), z = (d, t) => d.replaceAll('-', '') + 'T' + t.replace(':', '') + '00';
    let end = g.date; if (g.end <= g.start) { const d = day(g.date); d.setDate(d.getDate() + 1); end = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Juno Vance//Gigs//EN', 'BEGIN:VEVENT', `UID:${g.id}-${g.date}@junovance.example`, `DTSTAMP:${z(g.date, '12:00')}`, `DTSTART:${z(g.date, g.start)}`, `DTEND:${z(end, g.end)}`, `SUMMARY:Juno Vance at ${g.venue}`, `LOCATION:${g.venue}\\, ${g.city}\\, ${g.land}`, `DESCRIPTION:${g.what}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.href = u; a.download = `juno-vance-${g.city.toLowerCase()}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast(`${g.city} is saved as a calendar file.`);
  });
}
