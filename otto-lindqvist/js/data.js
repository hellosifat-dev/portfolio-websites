// All copy and numbers live here. Every client below is fictional.
export const U = (id, w = 1200, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;

// Two inks per screen, never more. [paper, ink]
export const PAIRS = {
  ice: ['#cfe3ec', '#5b0f22'], ox: ['#5b0f22', '#cfe3ec'], pink: ['#f7c9d4', '#0d4a38'], forest: ['#0d4a38', '#f7c9d4'], butter: ['#f3d35b', '#43164f'],
  plum: ['#43164f', '#f3d35b'], lilac: ['#c9bbf2', '#2d3a10'], moss: ['#2d3a10', '#c9bbf2'], tomato: ['#ee6a4c', '#2c0616'], mint: ['#a9dcc0', '#33124d']
};
export const PAIR_NAMES = { ice: 'Oxblood on ice', ox: 'Ice on oxblood', pink: 'Forest on pink', forest: 'Pink on forest', butter: 'Plum on butter', plum: 'Butter on plum', lilac: 'Moss on lilac', moss: 'Lilac on moss', tomato: 'Wine on tomato', mint: 'Violet on mint' };

export const CASES = [
  { id: 'farja', name: 'Färja', what: 'Archipelago ferries', year: 2026, place: 'Stockholm', pair: 'ice', things: ['Wordmark', 'Boat livery', 'Signs at 41 piers', 'Tickets'], part: 'Boat speed', unit: (v) => `${Math.round(v * 32)} knots`, v: 0.55,
    line: 'A ferry logo that leaves a wake.', photo: ['1508189860359-777d945909ef', 'Stockholm seen from the water at dusk, with ferries at the quay'],
    problem: 'Four ferry companies became one. Passengers were missing boats because every pier had a different sign, in a different blue.', idea: 'The word is the boat. At the pier it stands square. Under way the last letters are dragged out behind the first, exactly as far as the boat is fast.',
    rule: 'The first letter never moves. On printed signs the stretch shows how quick the line is: short for the slow boat, long for the express.', quote: 'People point at the long one and say, that is ours, the fast one.', by: 'Maja Öberg, head of traffic, Färja', mocks: ['ferry', 'poster', 'card'] },
  { id: 'kanel', name: 'Kanel', what: 'Eleven bakeries', year: 2025, place: 'Göteborg', pair: 'butter', things: ['Wordmark', 'Bags and boxes', 'Shop fronts', 'Weekly posters'], part: 'Proving time', unit: (v) => `${Math.floor(v * 16)} h ${String(Math.round((v * 16 % 1) * 60)).padStart(2, '0')} min`, v: 0.85,
    line: 'It rises overnight, like the dough.', photo: ['1555507036-ab1f4038808a', 'Sugar falling on two fresh croissants'],
    problem: 'Kanel lets its dough prove for sixteen hours and nobody knew. The bags said fresh, like every other bag in the street.', idea: 'So the logo proves too. At six in the evening it is a thin line of letters. By opening time it has filled the window.',
    rule: 'Use the weight that matches the hour. Bags printed for the morning are the fattest, the evening menu is the thinnest.', quote: 'The first week a customer asked if the letters were bigger today. They were.', by: 'Elin Hagström, baker and owner, Kanel', mocks: ['bag', 'poster', 'card'] },
  { id: 'hiss', name: 'Hiss', what: 'Lifts and lift repair', year: 2025, place: 'Malmö', pair: 'forest', things: ['Wordmark', 'Button panels', 'Floor numbers', 'Service vans'], part: 'Floor', unit: (v) => `${Math.round(v * 24)} of 24`, v: 0.3,
    line: 'Hiss is Swedish for lift. So it goes up.', photo: ['1486406146926-c627a92ad1ab', 'Tall office buildings seen from the street'],
    problem: 'A sixty-year-old lift company with a logo of a lift. It looked like every other lift company with a logo of a lift.', idea: 'Four letters, four shafts. Each letter rides on its own and is as tall as the floor it has reached.',
    rule: 'No two letters stop at the same height, except on the ground floor, where everything lines up and the doors open.', quote: 'Our engineers argued for an hour about which letter is the service lift.', by: 'Per Nyström, managing director, Hiss', mocks: ['panel', 'van', 'poster'] },
  { id: 'midvinter', name: 'Midvinter', what: 'Night radio', year: 2024, place: 'Luleå', pair: 'plum', things: ['Wordmark', 'App', 'Studio signs', 'A typeface in four weights'], part: 'Sound level', unit: (v) => `${Math.round(-60 + v * 60)} dB`, v: 0.75,
    line: 'A station you can hear by looking.', photo: ['1478737270239-2f02b77fc618', 'A studio microphone in the dark'],
    problem: 'Radio Midvinter sends from ten at night until the sun comes up, which in December is a long shift. It needed to look awake.', idea: 'Nine letters, nine frequency bands. Each stem gets heavier when its band is loud, live, from the signal on air.',
    rule: 'Silence is a logo too. When nobody speaks the letters go down to a hairline, and stay readable.', quote: 'We keep it on the studio wall. If it goes thin, somebody forgot to talk.', by: 'Aili Niemi, presenter, Midvinter', mocks: ['phone', 'poster', 'card'] },
  { id: 'talt', name: 'Tält', what: 'Tents for bad weather', year: 2024, place: 'Östersund', pair: 'tomato', things: ['Wordmark', 'Sewn labels', 'Catalogue', 'Wind scale'], part: 'Wind', unit: (v) => `${Math.round(v * 30)} m/s`, v: 0.5,
    line: 'It leans. It does not fall.', photo: ['1504280390367-361c6d9f38f4', 'View of a forest from inside an orange tent'],
    problem: 'Tält sews expedition tents and sold them with sunny pictures. The people who buy them are planning for a storm.', idea: 'The logo stands in the weather you bought it for. Each tent carries the lean of the wind it was tested in.',
    rule: 'The lean is data. Nobody at Tält may tilt the logo for style, only after a day in the wind tunnel.', quote: 'Customers read the angle before they read the price.', by: 'Jonas Fjällgren, founder, Tält', mocks: ['tent', 'poster', 'card'] },
  { id: 'ekot', name: 'Ekot', what: 'A concert hall', year: 2023, place: 'Uppsala', pair: 'lilac', things: ['Wordmark', 'Season posters', 'Tickets', 'Wayfinding'], part: 'Reverb', unit: (v) => `${(0.2 + v * 3.2).toFixed(1)} seconds`, v: 0.6,
    line: 'Every hall has an echo. This one is printed.', photo: ['1465847899084-d164df4dedc6', 'Violinists playing in an orchestra'],
    problem: 'The hall has curtains that change its echo from dry to cathedral. Wonderful for musicians, impossible to explain on a poster.', idea: 'We set the echo in type. A string quartet gets a short one. A choir gets the word eight times, each flatter than the last.',
    rule: 'The sound engineer gives us the number of seconds. We do not round it.', quote: 'Our regulars pick concerts by the length of the tail now.', by: 'Sofia Brandt, programme director, Ekot', mocks: ['ticket', 'poster', 'card'] }
];
export const caseById = (id) => CASES.find((c) => c.id === id);
export const SMALL = [['2026', 'Lumi', 'Wordmark for a sauna raft'], ['2025', 'Västra Lax', 'Labels, forty kinds of salmon'], ['2025', 'Teater Tall', 'Season poster system'], ['2024', 'Norra Cykel', 'Head badge and frame lettering'], ['2023', 'Tolv', 'Numerals for a watchmaker'], ['2022', 'Skolan i Vik', 'School signs a six-year-old can read']];

export const TYPES = [
  { id: 'brygga', name: 'Brygga', year: 2019, pair: 'ox', note: 'Squarish curves, like the planks and bolts of a jetty. The workhorse: signs, headlines, long names.', sample: 'SÖDERMALM' },
  { id: 'rulle', name: 'Rulle', year: 2022, pair: 'mint', note: 'Full round curves. It wants to roll off the page, so give it a heavy weight and something to lean on.', sample: 'BULLDEG' },
  { id: 'platt', name: 'Plåt', year: 2024, pair: 'moss', note: 'Every curve is a straight cut, as if folded from sheet metal. Good on machines, tickets and scoreboards.', sample: 'VERKSTAD' }
];
export const LICENCES = { size: [['solo', 'Just me', 1], ['small', '2 to 20 people', 2.4], ['mid', '21 to 200 people', 6], ['big', 'More than 200', 14]], use: [['print', 'Print and logos', 900], ['web', 'Website', 700], ['app', 'Apps and screens', 1200]] };

export const MODULES = [
  { id: 'logo', word: 'LOGO', name: 'Wordmark', note: 'Drawn from scratch, three rounds', price: 60000, weeks: 3, fixed: true },
  { id: 'move', word: 'MOTION', name: 'The moving part', note: 'One rule, working code, video files', price: 45000, weeks: 2 },
  { id: 'type', word: 'TYPEFACE', name: 'Your own typeface', note: 'One style, 220 characters, font files', price: 180000, weeks: 9 },
  { id: 'sign', word: 'SIGNS', name: 'Signs', note: 'Drawings the sign maker can use', price: 70000, weeks: 3 },
  { id: 'pack', word: 'PACKAGING', name: 'Packaging', note: 'Up to eight products', price: 55000, weeks: 3 },
  { id: 'web', word: 'WEBSITE', name: 'Website kit', note: 'Type, colour and components for your developer', price: 65000, weeks: 3 },
  { id: 'book', word: 'RULES', name: 'A short rule book', note: 'Twenty pages, not two hundred', price: 30000, weeks: 1 }
];
export const SIZES = [['1 to 10 people', 1], ['11 to 50 people', 1.2], ['51 to 250 people', 1.5], ['More than 250', 2]];
