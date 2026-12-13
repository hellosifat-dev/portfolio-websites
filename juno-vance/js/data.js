// Releases, gigs and prices. A release is a score: the player reads it, the disc draws it.
import { degree } from './synth.js';

const X = null;
// part letters: k kick, c clap, h hats, r rim, b bass, s chords, l lead
export const TRACKS = [
  {
    id: 'nachtbus', shape: 8, name: 'Nachtbus', year: 2026, kind: 'EP, four tracks', label: 'Lange Leitung 014', bg: '#ff9fcb', paint: '#ff4a1f', petals: 6, bpm: 124, swing: .14, root: 45, scale: 'minor', tone: .5,
    line: 'Written on the N7 with the motor still in my ears.',
    text: 'I missed the last train so often that winter that I learned the gearbox. The bass line is the bus pulling away from Hermannplatz. The chords are everybody inside pretending to be asleep.',
    made: 'Two synths, one broken microphone, eleven nights', mastered: 'Halla Brandt', art: 'Photographed from the disc, bar 33',
    k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.xx', o: '..x...x...x...x.', r: '......x..x......',
    b: [0, X, X, 0, X, X, 2, X, 0, X, X, 4, X, 2, X, X], ch: [0, 5, 3, 4], cr: '..x..x....x..x..', l: [X, X, 7, X, X, 9, X, X, X, X, 11, X, 9, X, X, 7], lv: 'lead',
    form: [['Stop', 4, 'hs'], ['Doors', 4, 'khs'], ['Driving', 8, 'kchbs'], ['Empty road', 4, 'sl'], ['Driving again', 8, 'kchrbsl'], ['Last stop', 4, 'kb']],
  },
  {
    id: 'kaltwasser', shape: 7, name: 'Kaltwasser', year: 2026, kind: 'Single', label: 'Self-released', bg: '#a9e4ef', paint: '#1f35e6', petals: 9, bpm: 134, swing: 0, root: 41, scale: 'phrygian', tone: .75,
    line: 'For people who swim in January and talk about it.',
    text: 'Plötzensee, four degrees, a thermos on the steps. The first thirty seconds are the walk in. After that there is no melody, because at four degrees you do not have one.',
    made: 'One drum machine, one lake', mastered: 'Halla Brandt', art: 'Photographed from the disc, bar 12',
    k: 'x...x...x...x...', c: '............x...', h: '..x...x...x...x.', o: '..x...x...x...x.', r: 'x..x..x...x..x..',
    b: [0, 0, X, 0, X, 0, 1, X, 0, 0, X, 0, X, 3, 1, X], ch: [0, 0, 1, 0], cr: 'x...............', l: [X, 7, X, X, 8, X, X, 7, X, X, 10, X, 8, X, X, X], lv: 'bell',
    form: [['Steps', 4, 'rs'], ['Knees', 4, 'krs'], ['Under', 8, 'khrb'], ['Breathe', 4, 'rsl'], ['Under again', 12, 'kchrbl'], ['Thermos', 4, 'ks']],
  },
  {
    id: 'softeis', shape: 16, name: 'Softeis', year: 2025, kind: 'Single', label: 'Lange Leitung 011', bg: '#fff0a3', paint: '#ff5fa2', petals: 5, bpm: 116, swing: .2, root: 48, scale: 'major', tone: .62,
    line: 'A happy song. It happens.',
    text: 'The van outside my studio plays the same nine notes from April to September. I wrote to the driver, asked for permission to answer him, and this is the answer.',
    made: 'A toy keyboard, hand claps from four neighbours', mastered: 'Own ears', art: 'Photographed from the disc, bar 20',
    k: 'x...x...x...x...', c: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx', o: '..x...x...x...x.', r: '................',
    b: [0, X, 0, X, X, 2, X, 4, X, X, 5, X, 4, X, 2, X], ch: [0, 5, 1, 4], cr: 'x..x..x...x..x..', l: [7, X, 9, X, 11, X, X, 9, 7, X, X, 9, X, 4, X, X], lv: 'bell',
    form: [['Queue', 4, 'hl'], ['Two scoops', 8, 'kchbs'], ['Sprinkles', 8, 'kchbsl'], ['It melts', 4, 'sl'], ['Again please', 8, 'kchbsl']],
  },
  {
    id: 'tempelhof', shape: 13, name: 'Tempelhof', year: 2025, kind: 'Album, nine tracks', label: 'Lange Leitung 009', bg: '#a6ecc0', paint: '#6b34ea', petals: 7, bpm: 102, swing: .1, root: 43, scale: 'dorian', tone: .4,
    line: 'An airport without planes has very good bass.',
    text: 'Nine tracks recorded outside, on the old runway, between March and the first kites. If you listen on headphones you can hear a skateboard go from left to right in every one of them.',
    made: 'A generator, a cargo bike, a lot of wind', mastered: 'Tomke Ahlers', art: 'Photographed from the disc, bar 27',
    k: 'x.....x...x.....', c: '....x.......x...', h: 'x.x.x.xxx.x.x.x.', o: '..............x.', r: '...x.....x....x.',
    b: [0, X, X, X, X, X, 0, X, 3, X, 4, X, X, X, 6, X], ch: [0, 3, 6, 4], cr: 'x.......x.......', l: [X, X, X, X, 11, X, X, 9, X, X, 7, X, X, X, 9, X], lv: 'lead',
    form: [['Gate open', 4, 'sh'], ['Runway', 8, 'kchbs'], ['Kites', 8, 'kchrbsl'], ['Wind', 4, 's'], ['Runway north', 8, 'kchrbsl']],
  },
  {
    id: 'halogen', shape: 1, name: 'Halogen', year: 2024, kind: 'EP, three tracks', label: 'Lange Leitung 006', bg: '#ff7d4d', paint: '#ffe14a', petals: 12, bpm: 140, swing: 0, root: 40, scale: 'minor', tone: .9,
    line: 'Three tracks for rooms where somebody switched the lights on too early.',
    text: 'Fast, bright and slightly rude. Made for the last hour, when the bar is already being cleaned and nobody has gone home.',
    made: 'One distortion pedal, used on everything', mastered: 'Halla Brandt', art: 'Photographed from the disc, bar 18',
    k: 'x...x...x...x.x.', c: '....x..x....x...', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.', r: '..x..x..x..x..x.',
    b: [0, X, 0, 0, X, 0, 0, X, 0, X, 0, 3, X, 0, 2, X], ch: [0, 0, 5, 6], cr: '..x...x...x...x.', l: [7, 9, X, 11, X, 9, 7, X, 11, X, 14, X, 11, 9, X, 7], lv: 'lead',
    form: [['Switch', 4, 'kh'], ['Bright', 8, 'kchb'], ['Brighter', 8, 'kchrbl'], ['Flicker', 4, 'hls'], ['Brightest', 12, 'kchrbsl']],
  },
  {
    id: 'quitte', shape: 12, name: 'Quitte', year: 2023, kind: 'Six pieces', label: 'Self-released', bg: '#d5c6ff', paint: '#00a56a', petals: 4, bpm: 82, swing: 0, root: 45, scale: 'major', tone: .28,
    line: 'Slow music for a kitchen with the window open.',
    text: 'My neighbour leaves a bag of quinces on my door every October. They are no good raw and they need five hours. So does this record.',
    made: 'A harmonium, a pan, patience', mastered: 'Own ears', art: 'Photographed from the disc, bar 9',
    k: 'x...............', c: '................', h: '..x...x...x...x.', o: '................', r: '......x.......x.',
    b: [0, X, X, X, X, X, X, X, 4, X, X, X, X, X, X, X], ch: [0, 3, 5, 4], cr: 'x...............', l: [4, X, X, 7, X, X, 9, X, X, X, 7, X, 11, X, X, X], lv: 'bell',
    form: [['Wash', 4, 'sl'], ['Cut', 4, 'sbl'], ['Cook', 8, 'khrsbl'], ['Wait', 4, 's'], ['Jar', 4, 'sbl']],
  },
];
export const track = id => TRACKS.find(t => t.id === id) || TRACKS[0];
export const bars = t => t.form.reduce((a, s) => a + s[1], 0);
export const seconds = t => bars(t) * 240 / t.bpm;
export const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const sectionAt = (t, bar) => { let b = 0; for (const s of t.form) { if (bar < b + s[1]) return s; b += s[1]; } return t.form[t.form.length - 1]; };

// Turn a release into a source for the engine
export function source(t) {
  const steps = bars(t) * 16;
  return {
    id: t.id, bpm: t.bpm, swing: t.swing, steps,
    at(s) {
      const bar = s >> 4, i = s & 15, [, , parts] = sectionAt(t, bar), has = p => parts.includes(p), out = [], ch = t.ch[(bar >> 1) % t.ch.length], d = (n, o = 0) => degree(t.root + o, t.scale, n);
      if (has('k') && t.k[i] === 'x') out.push({ v: 'kick', a: 1 });
      if (has('c') && t.c[i] === 'x') out.push({ v: 'clap', a: .9 });
      if (has('h')) { if (t.o[i] === 'x') out.push({ v: 'open', a: .7 }); else if (t.h[i] === 'x') out.push({ v: 'hat', a: i % 4 ? .6 : .9 }); }
      if (has('r') && t.r[i] === 'x') out.push({ v: 'rim', a: .8 });
      if (has('b') && t.b[i] !== X) out.push({ v: 'bass', n: d(t.b[i] + (bar % 2 && i > 11 ? ch : 0), -12), a: .9, len: t.bpm < 90 ? 6 : 1.6, c: t.tone });
      if (has('s') && t.cr[i] === 'x') out.push({ v: 'chords', n: [0, 2, 4, 6].map(k => d(ch + k, 12)), a: .9, len: t.cr.indexOf('x', 1) < 0 ? 14 : 1.8, c: t.tone });
      if (has('l')) { const n = t.l[(i + (bar % 4 === 3 ? 5 : 0)) & 15]; if (n !== X) out.push({ v: t.lv, n: d(n, 12), a: .75, len: 1.4, c: t.tone }); }
      return out;
    },
  };
}

export const GIGS = [
  { id: 'g1', date: '2026-10-31', end: '06:00', start: '23:30', venue: 'Kesselhaus Nord', city: 'Hamburg', land: 'Germany', what: 'DJ set, three hours', price: 18, state: 'past' },
  { id: 'g2', date: '2026-11-21', end: '04:00', start: '22:00', venue: 'Sala Cobalto', city: 'Barcelona', land: 'Spain', what: 'Live with the disc', price: 22, state: 'past' },
  { id: 'g3', date: '2027-01-16', end: '05:00', start: '23:00', venue: 'Fernwerk', city: 'Berlin', land: 'Germany', what: 'DJ set, all night', price: 20, note: 'I open and I close. Come early once in your life, the first hour is the strange one.' },
  { id: 'g4', date: '2027-02-06', end: '23:30', start: '20:00', venue: 'Wasserturm', city: 'Leipzig', land: 'Germany', what: 'Live with the disc, seated', price: 24, note: 'Round room, forty seconds of echo. Cushions are provided, shoes stay at the door.' },
  { id: 'g5', date: '2027-02-27', end: '04:00', start: '22:30', venue: 'De Sluis', city: 'Rotterdam', land: 'Netherlands', what: 'DJ set, two hours', price: 19, full: true, note: 'Sold out. The venue keeps thirty tickets for the door.' },
  { id: 'g6', date: '2027-03-19', end: '03:00', start: '21:00', venue: 'Ångström Hall', city: 'Gothenburg', land: 'Sweden', what: 'Live with the disc', price: 26, note: 'First time in Sweden. I have been practising the vowels.' },
  { id: 'g7', date: '2027-04-10', end: '06:00', start: '23:30', venue: 'Fernwerk', city: 'Berlin', land: 'Germany', what: 'Lange Leitung label night', price: 18, note: 'With Halla Brandt and Tomke Ahlers. Everybody plays everybody else’s records.' },
  { id: 'g8', date: '2027-05-15', end: '22:00', start: '14:00', venue: 'Flugfeld', city: 'Berlin', land: 'Germany', what: 'Open air, two hours at sunset', price: 0, note: 'Free. Bring something to sit on and take it home again.' },
  { id: 'g9', date: '2027-06-26', end: '02:00', start: '18:00', venue: 'Isla Festival', city: 'Lisbon', land: 'Portugal', what: 'Live with the disc, main stage', price: 65, note: 'The biggest disc so far: four metres across, forty litres of paint.' },
];
export const money = v => v ? '€' + v.toLocaleString('en') : 'Free';
