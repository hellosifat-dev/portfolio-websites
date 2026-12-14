// Collections, looks, dates and prices. Change the site's content here.
import { FABRICS, fabric } from './fabrics.js';
import { LENGTHS, NECKS, SLEEVES, SKIRTS, TOPS } from './names.js';

export const COLLECTIONS = [
  { id: 'rain', name: 'Rainy Season', year: '2026', bg: '#f4b324', ink: '#24103a', deep: '#7a4a00', cloth: { fabric: 'eleko', colour: 0 }, line: 'Indigo cotton from Abeokuta and Osogbo, painted or tied by hand, worn until it fades to sky.', text: 'Made for the months when Lagos smells of wet dust. Cotton that dries fast, skirts with pockets, and indigo that gets better every time you are caught in a downpour.' },
  { id: 'owambe', name: 'Owambe', year: '2025', bg: '#cbb8ea', ink: '#24103a', deep: '#4c2a80', cloth: { fabric: 'asooke', colour: 0 }, line: 'Party clothes in hand-woven aso-oke, for guests who plan to arrive late and leave last.', text: 'An owambe is a Saturday party with a live band, three outfits and no end time. These are clothes for dancing in: strong cloth, big sleeves, seams that hold.' },
  { id: 'lagoon', name: 'Lagoon', year: '2025', bg: '#ffb39d', ink: '#24103a', deep: '#034a36', cloth: { fabric: 'silk', colour: 0 }, line: 'Silk cut on the bias, dyed in small baths the colours of the water under Third Mainland Bridge.', text: 'We watched the lagoon from the bridge for a year and wrote down its colours. Then we dyed silk until it matched, and cut it so that it never hangs still.' },
  { id: 'sunday', name: 'Sunday', year: '2024', bg: '#8c1c2e', ink: '#fff3ea', deep: '#ffd9cf', cloth: { fabric: 'lace', colour: 0 }, line: 'Corded lace for church, thanksgiving and anybody who likes to be looked at politely.', text: 'My grandmother had one lace for each Sunday of the month. This collection borrows her rules: cover the shoulders, show the workmanship, sit down carefully.' },
];
export const collection = id => COLLECTIONS.find(c => c.id === id) || COLLECTIONS[0];

const D = (top, neck, sleeve, skirt, length, fabric, colour, more = {}) => ({ top, neck, sleeve, skirt, length, fabric, colour, ...more });
export const LOOKS = [
  { id: 'abeokuta', name: 'Abeokuta', of: 'rain', for: 'Day', spec: D('dress', 'scoop', 'none', 'full', 'floor', 'eleko', 0, { sash: ['silk', 1, 1] }), text: 'The dress that started the studio. Eleven metres of hand-painted adire gathered into a narrow waist, with a sash of orange silk and two deep pockets.' },
  { id: 'pothole', name: 'Pothole', of: 'rain', for: 'Day', spec: D('dress', 'square', 'cap', 'aline', 'midi', 'oniko', 0), text: 'Short enough to jump a puddle. Tie-dyed rings run around the skirt like drops on a flooded road.' },
  { id: 'third-dip', name: 'Third Dip', of: 'rain', for: 'Work', spec: D('dress', 'v', 'long', 'column', 'midi', 'eleko', 1), text: 'The same cloth lifted out of the pot early, after three dips in place of nine. A quiet office dress with a loud neckline.' },
  { id: 'umbrella', name: 'Umbrella', of: 'rain', for: 'Day', spec: D('boubou', 'high', 'none', 'column', 'floor', 'oniko', 1), text: 'A full-circle boubou that keeps everything dry underneath, including a toddler and one large handbag.' },
  { id: 'late-guest', name: 'Late Guest', of: 'owambe', for: 'Party', spec: D('dress', 'square', 'puff', 'trumpet', 'floor', 'asooke', 0), text: 'Aso-oke strips turned so the stripes climb the body, then burst into sleeves. You will need the whole doorway.' },
  { id: 'spray', name: 'Spray', of: 'owambe', for: 'Party', spec: D('dress', 'off', 'none', 'full', 'midi', 'asooke', 1, { sash: ['silk', 3, 1] }), text: 'Named after the banknotes people press on a good dancer. Bare shoulders, a skirt that opens on every turn.' },
  { id: 'second-band', name: 'Second Band', of: 'owambe', for: 'Party', spec: D('cape', 'v', 'none', 'column', 'floor', 'asooke', 2, { second: 'organza', secondColour: 0 }), text: 'An organza cape for photographs and a narrow blue column for when the second band starts.' },
  { id: 'aba-road', name: 'Aba Road', of: 'owambe', for: 'Party', spec: D('dress', 'off', 'none', 'aline', 'knee', 'akwete', 0), text: 'Akwete from my mother’s side. The weaver chose the order of the bands and did not ask us.' },
  { id: 'third-mainland', name: 'Third Mainland', of: 'lagoon', for: 'Evening', spec: D('dress', 'v', 'none', 'aline', 'floor', 'silk', 0), text: 'Seven metres of green silk cut on the bias. It moves a half second after you do.' },
  { id: 'agbalumo', name: 'Agbalumo', of: 'lagoon', for: 'Evening', spec: D('cape', 'off', 'none', 'column', 'floor', 'silk', 1, { second: 'organza', secondColour: 1 }), text: 'The orange of a ripe agbalumo, under a guava-pink cape you can read a menu through.' },
  { id: 'makoko', name: 'Makoko', of: 'lagoon', for: 'Evening', spec: D('dress', 'scoop', 'bell', 'trumpet', 'floor', 'silk', 2, { second: 'organza', secondColour: 0 }), text: 'Plum silk close to the body and lilac organza sleeves that catch the air like a small sail.' },
  { id: 'low-tide', name: 'Low Tide', of: 'lagoon', for: 'Work', spec: D('dress', 'square', 'cap', 'aline', 'midi', 'silk', 3), text: 'Oyster silk, square neck, no jewellery needed. Our most altered dress, because clients keep bringing it back for another ten years.' },
  { id: 'thanksgiving', name: 'Thanksgiving', of: 'sunday', for: 'Ceremony', spec: D('dress', 'high', 'bell', 'column', 'floor', 'lace', 0), text: 'White corded lace cut flower by flower, so there is no seam to find. Wide sleeves for wide gestures.' },
  { id: 'front-pew', name: 'Front Pew', of: 'sunday', for: 'Ceremony', spec: D('dress', 'square', 'puff', 'full', 'floor', 'lace', 1, { sash: ['silk', 0, 1] }), text: 'Butter lace with a green sash. Arrive early, you need the space beside you.' },
  { id: 'choir', name: 'Choir', of: 'sunday', for: 'Ceremony', spec: D('boubou', 'high', 'none', 'column', 'floor', 'brocade', 1), text: 'Beaten brocade that shines like paper and crackles on the high notes.' },
  { id: 'bride', name: 'Second Dress', of: 'sunday', for: 'Ceremony', spec: D('cape', 'off', 'none', 'trumpet', 'floor', 'lace', 0, { second: 'organza', secondColour: 2 }), text: 'For brides who change after the vows. The cape comes off, the trumpet skirt stays up, the party starts.' },
];
export const look = id => LOOKS.find(l => l.id === id) || LOOKS[0];

/** Metres of each cloth, hours at the table, price in dollars. */
export function estimate(g, m = { bust: 92, waist: 74, hip: 100, height: 170 }) {
  const k = m.height / 170, size = Math.pow(m.hip / 100, .6), boubou = g.top === 'boubou', len = { knee: .62, midi: .85, floor: 1.12 }[g.length] || 1.12;
  const skirt = boubou ? 5.4 : { column: 1.7, aline: 2.7, full: 5.2, trumpet: 3.1 }[g.skirt] * len, sleeve = boubou ? 0 : g.neck === 'off' ? 0 : { none: 0, cap: .3, puff: 1.5, bell: 1.9, long: 1 }[g.sleeve], cape = g.top === 'cape' ? 2.6 : 0;
  const narrow = f => 114 / Math.max(60, fabric(f).id === 'asooke' ? 80 : fabric(f).width), two = !!g.second && (sleeve || cape);
  const a = Math.ceil((skirt + (boubou ? 0 : 1.1) + (two ? 0 : sleeve + cape)) * k * size * narrow(g.fabric) * 2) / 2, b = two ? Math.ceil((sleeve + cape) * k * narrow(g.second) * 2) / 2 : 0;
  const hours = Math.round((boubou ? 16 : 22) + skirt * 2.6 + sleeve * 5 + cape * 3 + (fabric(g.fabric).holes ? 26 : 0) + (g.sash ? 2 : 0) + (g.neck === 'high' || g.neck === 'off' ? 3 : 0));
  const cloth = Math.round(a * fabric(g.fabric).price + b * (b ? fabric(g.second).price : 0)), work = hours * 14, total = Math.round((cloth + work + 60) / 10) * 10, weeks = Math.max(4, Math.round(hours / 9) + (g.fabric === 'asooke' || g.fabric === 'akwete' ? 3 : 1));
  return { a, b, hours, cloth, work, total, weeks };
}
export const money = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, ',');
export function describe(g) {
  const f = fabric(g.fabric), c = f.colours[g.colour][0].toLowerCase(), b = g.second && fabric(g.second);
  const cut = g.top === 'boubou' ? 'Full-circle boubou' : `${LENGTHS[g.length][0]}-length ${SKIRTS[g.skirt].toLowerCase()} dress, ${NECKS[g.neck].toLowerCase()} neckline${g.neck === 'off' ? '' : ', ' + (g.sleeve === 'none' ? 'sleeveless' : SLEEVES[g.sleeve].toLowerCase() + ' sleeves')}`;
  return `${cut.replace('off the shoulder neckline', 'off the shoulder').replace('high collar neckline', 'high collar').replace('deep v neckline', 'deep V neckline').replace('narrow, long', 'narrow long').replace('a-line', 'A-line')} in ${c} ${f.name.toLowerCase()}${b && (g.top === 'cape' || (g.sleeve !== 'none' && g.neck !== 'off')) ? `, with the ${g.top === 'cape' ? 'cape' : 'sleeves'} in ${b.colours[g.secondColour || 0][0].toLowerCase()} ${b.name.toLowerCase()}` : ''}`;
}

export const CITIES = [
  { id: 'lagos', name: 'Lagos', place: 'The atelier, 14 Raymond Njoku Street, Ikoyi', when: 'Tuesday to Saturday', days: [2, 3, 4, 5, 6], slots: ['10:00', '11:30', '14:00', '15:30', '17:00'] },
  { id: 'abuja', name: 'Abuja', place: 'Suite 4, 22 Gana Street, Maitama', when: 'First week of each month', days: [1, 2, 3, 4, 5, 6], range: d => d.getDate() <= 7, slots: ['11:00', '13:00', '15:00', '17:00'] },
  { id: 'london', name: 'London', place: 'A room above 61 Bellenden Road, Peckham', when: '12 to 20 February, 14 to 22 May 2027', days: [0, 1, 2, 3, 4, 5, 6], range: d => d.getFullYear() === 2027 && ((d.getMonth() === 1 && d.getDate() >= 12 && d.getDate() <= 20) || (d.getMonth() === 4 && d.getDate() >= 14 && d.getDate() <= 22)), slots: ['10:00', '12:00', '14:00', '16:00', '18:00'] },
  { id: 'video', name: 'Video call', place: 'You measure with a friend, we guide you', when: 'Monday to Friday', days: [1, 2, 3, 4, 5], slots: ['09:00', '12:00', '16:00', '19:00'] },
];
export { FABRICS };
