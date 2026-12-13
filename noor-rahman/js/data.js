// All the content of the site lives here: works, prints, prices and the numbers behind the quote tool.
export const taka = (n) => '৳' + Math.round(n).toLocaleString('en-IN');

/* the five spreads of the pop-up book, in the order the pages turn */
export const CHAPTERS = [
  { id: 'dawn', word: 'Noor Rahman', time: '5:40', name: 'First boats', text: 'I cut paper for a living: children’s books, covers, packaging and walls. This is my pop-up book. Scroll to turn its pages.' },
  { id: 'morning', word: 'Rush hour', time: '8:30', name: 'Old Dhaka wakes up', text: 'Seven balconies, two rickshaws, one cat who owns the street. The tallest building folds down to the size of your hand.' },
  { id: 'noon', word: 'Kite day', time: '12:15', name: 'Kites over the tea hills', text: 'The whole village is on the slope and the wind is finally good. Five kites, all cut from sweet wrappers.' },
  { id: 'dusk', word: 'Tiger hour', time: '18:05', name: 'Sundarbans, low tide', text: 'The mangroves are nine separate trees. The tiger stands in the fold, so it steps forward when the page opens.' },
  { id: 'night', word: 'Power cut', time: '21:20', name: 'Everyone on the roof', text: 'When the electricity goes, the neighbours come up with lanterns and gossip. My favourite page, and the hardest to cut.' }
];

export const CATS = { book: 'Children’s books', editorial: 'Editorial', packaging: 'Packaging', mural: 'Murals' };

export const WORKS = [
  { id: 'dawn', title: 'First boats', cat: 'book', client: 'Kagoj Press', year: 2026, size: 'Pop-up spread, 44 x 31 cm', hours: 62, pieces: 214, print: true,
    alt: 'Cut-paper picture of sailing boats on the river in front of a pink palace, with a huge rising sun made of paper rings',
    intro: 'The opening spread of One Day in the Delta. A sunrise made of five half circles stands up behind the pink palace on the Buriganga.',
    story: ['Kagoj Press wanted a book that a child could open on the floor and walk into. We planned one ordinary day, from the first ferry to the last lantern, and gave every page its own light.', 'The sun was the problem. One big disc looked heavy, so I cut five half circles and left three millimetres of air between them. The shadows do the glowing.'],
    layers: ['Five-ring sunrise and clouds', 'Pink palace, palms and old houses', 'Two boats under sail', 'Ferry boat and lotus', 'Reeds, egret and lily pads'], quote: ['My daughter opens it and whispers to the boatman.', 'Farhana Islam, editor at Kagoj Press'] },
  { id: 'monsoon', title: 'Everybody’s umbrella', cat: 'editorial', client: 'The Delta Review', year: 2026, size: 'Magazine cover, 21 x 28 cm', hours: 28, pieces: 163, print: true,
    alt: 'A crowd of people in a flooded street under eleven bright striped paper umbrellas in the rain',
    intro: 'Cover for the monsoon issue. Eleven strangers share one flooded street, and every umbrella has a different opinion.',
    story: ['The article was about how a city behaves when it rains for nine days. The editor asked for something wet that was not sad.', 'I cut the umbrellas first, at three times the size of the people. Once they filled the page, the street below became quiet and you could almost hear the rain.'],
    layers: ['Rain clouds and falling rain', 'Wet houses', 'Back row of umbrellas', 'Front row of umbrellas', 'Puddles'], quote: ['It sold out at the airport. That has never happened to us.', 'Imran Kabir, art director'] },
  { id: 'dusk', title: 'Tiger hour', cat: 'book', client: 'Kagoj Press', year: 2026, size: 'Pop-up spread, 44 x 31 cm', hours: 74, pieces: 256, print: true,
    alt: 'A paper tiger stands on a mudbank between mangrove trees while a purple and orange sun goes down',
    intro: 'Spread four of the pop-up book. The page opens and the tiger takes one step towards you.',
    story: ['A tiger in a picture book is easy to make frightening and easy to make silly. I wanted the moment when it has seen you and has not decided yet.', 'It stands exactly on the centre fold. Paper in that spot moves the most when the page opens, so the tiger arrives last and closest.'],
    layers: ['Setting sun and birds', 'Far mangroves in plum', 'Near mangroves', 'The tiger on its mudbank', 'Banana leaves and egret'], quote: null },
  { id: 'mango', title: 'Aam Bagan', cat: 'packaging', client: 'Aam Bagan Foods', year: 2025, size: 'Jar and crate label', hours: 22, pieces: 71, print: true,
    alt: 'Product label with three large paper mangoes, a sunburst of leaves and a pink ribbon with the name Aam Bagan',
    intro: 'A label for a family mango business in Rajshahi that sells pulp, pickle and one excellent chutney.',
    story: ['Three mangoes for the three things they make: ripe, riper, and green for the pickle.', 'The label had to work at four centimetres on a jar and at sixty on a crate. I cut it once at crate size and photographed it with a low light, so the small version keeps its shadows.'],
    layers: ['Green sunburst and yellow sun', 'Ring of leaves', 'Ripe and green mango', 'The big one', 'Ribbon'], quote: ['People keep the empty jars. We now sell the empty jars.', 'Selina Akter, Aam Bagan'] },
  { id: 'morning', title: 'Old Dhaka wakes up', cat: 'book', client: 'Kagoj Press', year: 2026, size: 'Pop-up spread, 44 x 31 cm', hours: 81, pieces: 402, print: true,
    alt: 'A busy street of colourful paper houses with rickshaws, a green auto rickshaw, people and a black cat',
    intro: 'Eleven houses, two rickshaws, forty-one shutters. The busiest page of the book.',
    story: ['I spent three mornings on a stool in Shankhari Bazar drawing balconies. Almost every house here is a real one, painted the colour its owner told me they would have liked.', 'Children look for the cat. There are two.'],
    layers: ['Sky, sun and clouds', 'Seven tall houses', 'Front houses and bunting', 'Rickshaws and traffic', 'Pavement, books and a cat'], quote: null },
  { id: 'library', title: 'The floating library', cat: 'mural', client: 'Nodi Pathagar', year: 2025, size: 'Painted wall, 14 x 9 m', hours: 190, pieces: 148, print: true,
    alt: 'A boat carrying a full bookcase under a pink roof, with readers arriving in smaller boats',
    intro: 'A school wall in Barishal for the boat that brings books to villages the road does not reach.',
    story: ['I made the picture in paper first, the size of a tabletop. Then six painters and I scaled it up over twelve days, shadows included, so the wall looks cut out and glued on.', 'Every book on the boat has a real title. The pupils chose them by vote, and the football almanac won.'],
    layers: ['Clouds and far hills', 'Village on the bank', 'The library boat', 'Readers in their boats', 'Reeds and lotus'], quote: ['The pupils tell visitors which book is theirs.', 'Rafiq Uddin, head teacher'] },
  { id: 'noon', title: 'Kites over the tea hills', cat: 'book', client: 'Kagoj Press', year: 2026, size: 'Pop-up spread, 44 x 31 cm', hours: 66, pieces: 318, print: true,
    alt: 'Kites fly over green tea hills while four people carry baskets of leaves past village huts',
    intro: 'The middle of the day and the middle of the book, where everything is in the air.',
    story: ['The kites hang on fishing line, so they swing when you turn the page. It took eleven tries to find a line that moves and does not tangle.', 'For the hills I used the offcuts of every other green in the book. Nothing was wasted except my wrists.'],
    layers: ['Sky, sun and kites', 'Hills and far trees', 'Huts and banana trees', 'Tea pickers', 'Hedge, mangoes and lotus'], quote: null },
  { id: 'ilish', title: 'Eight fish and a king', cat: 'editorial', client: 'Plate Magazine', year: 2025, size: 'Poster, 50 x 70 cm', hours: 31, pieces: 188, print: true,
    alt: 'Round plate design with eight paper fish swimming around one larger hilsa fish in the centre',
    intro: 'A pull-out poster for a story about hilsa season, the six weeks when nobody in Dhaka talks about anything else.',
    story: ['The writer counted eight ways her family cooks hilsa. I gave each one a fish and let them swim around the plate in the order she eats them.', 'All the scales are drawn with the point of a compass. There are 324 of them and I would do it differently next time.'],
    layers: ['The plate', 'Eight fish', 'Ring of chilli leaves', 'The hilsa', 'Corner leaves'], quote: null },
  { id: 'night', title: 'Power cut', cat: 'book', client: 'Kagoj Press', year: 2026, size: 'Pop-up spread, 44 x 31 cm', hours: 93, pieces: 377, print: true,
    alt: 'Night-time city of indigo paper houses with lit windows, lanterns on a roof and a large moon over the river',
    intro: 'The last spread. The city goes dark, so you finally see who is sitting on the roof.',
    story: ['Each lit window is a hole with yellow tissue behind it. Hold the book up to a lamp and the whole street switches on.', 'The family on the middle roof is mine. The cat insisted.'],
    layers: ['Moon, stars and night sky', 'Tall houses', 'Roof party with lanterns', 'Boats on the dark river', 'Garden in the shade'], quote: ['We had to reprint before the launch party.', 'Farhana Islam, editor at Kagoj Press'] },
  { id: 'train', title: 'The slow train north', cat: 'book', client: 'Choto Boi', year: 2024, size: 'Picture book, 24 x 24 cm', hours: 140, pieces: 265, print: true,
    alt: 'A green train crosses a brick viaduct above a river while two people watch from the bank',
    intro: 'Sixteen pages about a seven-hour journey to Sylhet in which nothing goes wrong and everything happens.',
    story: ['The train runs across every page without stopping, so I cut it as one strip more than four metres long and photographed it in pieces.', 'Readers send me photos of themselves at the window. I have started cutting them in for the second edition.'],
    layers: ['Morning sun and hills', 'Palms on the ridge', 'Train and viaduct', 'River', 'Two people waving'], quote: ['A whole class asked when the next train leaves.', 'Nabila Chowdhury, Choto Boi'] },
  { id: 'tea', title: 'Second flush', cat: 'packaging', client: 'Pahar Tea', year: 2024, size: 'Tin and gift box', hours: 36, pieces: 231, print: true,
    alt: 'Tea pickers carry baskets through green terraces below purple hills and a pink sun',
    intro: 'A tin for the summer harvest of a small garden in Srimangal. The hills go all the way around.',
    story: ['Wrap-around pictures need a place to hide the join. Mine is behind the big tree, and now you will always look for it.', 'The pickers are portraits. Pahar printed their names under the lid.'],
    layers: ['Pink sun and far hills', 'Terraces in the mist', 'Shade trees', 'Four pickers', 'Fresh leaves'], quote: null },
  { id: 'rooftop', title: 'Minu on the roof', cat: 'editorial', client: 'Weekend Dhaka', year: 2025, size: 'Full page, 25 x 34 cm', hours: 24, pieces: 119, print: true,
    alt: 'A large black cat sits on a rooftop between flower pots and washing lines in front of a giant yellow sun',
    intro: 'Illustration for a column about the animals who really run an apartment building.',
    story: ['Minu belongs to nobody on the fourth floor. She agreed to pose for the price of one sardine.', 'I kept her in a single sheet of ink-blue paper. Everything around her has pattern, so your eye goes straight to the quiet shape.'],
    layers: ['Evening sun', 'Neighbours’ houses', 'Washing lines', 'Minu', 'Flower pots'], quote: null }
];
export const workById = (id) => WORKS.find((w) => w.id === id);

/* ---------- print shop ---------- */
export const SIZES = [{ id: 'a4', label: 'A4', cm: [29.7, 20.4], price: 1400 }, { id: 'a3', label: 'A3', cm: [42, 28.9], price: 2300 }, { id: 'a2', label: 'A2', cm: [59.4, 40.8], price: 3900 }];
export const PAPERS = [{ id: 'matte', label: 'Matte cotton', note: '310 g cotton rag, ink lasts about 80 years', add: 0 }, { id: 'relief', label: 'Cut relief', note: 'Three layers cut and stacked by hand, signed', add: 4200 }];
export const FRAMES = [{ id: 'none', label: 'No frame', color: null, add: 0 }, { id: 'oak', label: 'Oak', color: '#b98552', add: 1900 }, { id: 'ink', label: 'Ink blue', color: '#1d1b4c', add: 1900 }, { id: 'pink', label: 'Pink', color: '#ef3f74', add: 2100 }, { id: 'white', label: 'White', color: '#fffaf1', add: 1900 }];
export const WALLS = [{ id: 'lilac', label: 'Lilac', color: '#cdbdf0' }, { id: 'mint', label: 'Mint', color: '#a9dcc6' }, { id: 'sun', label: 'Sunny yellow', color: '#ffd05c' }, { id: 'rose', label: 'Rose', color: '#f9a8a0' }, { id: 'night', label: 'Night blue', color: '#34358f' }];
export const EXTRAS = [
  { id: 'book', name: 'One Day in the Delta', kind: 'Pop-up book, signed', price: 2800, art: 'night', note: 'Five spreads, hardback, 22 x 31 cm closed. Second printing ships in January 2027.' },
  { id: 'cards', name: 'Twelve postcards', kind: 'One of each picture', price: 650, art: 'mango', note: 'Printed on thick uncoated card with kraft envelopes.' },
  { id: 'kit', name: 'Cut-it-yourself kit', kind: 'Paper, templates, bone folder', price: 1200, art: 'rooftop', note: 'Make Minu and her roof. About three hours, ages nine and up.' }
];
export const SHIP = 120, FREE_SHIP = 5000;

/* ---------- commissions ---------- */
export const JOBS = [
  { id: 'book', label: 'Children’s book', unit: 'spreads', min: 8, max: 24, start: 12, each: 14000, days: 3.2, base: 25000 },
  { id: 'popup', label: 'Pop-up book or card', unit: 'spreads', min: 1, max: 8, start: 5, each: 42000, days: 8, base: 30000 },
  { id: 'editorial', label: 'Cover or article', unit: 'pictures', min: 1, max: 8, start: 1, each: 24000, days: 4, base: 0 },
  { id: 'packaging', label: 'Packaging', unit: 'labels', min: 1, max: 10, start: 3, each: 21000, days: 4, base: 18000 },
  { id: 'mural', label: 'Mural', unit: 'square metres', min: 6, max: 120, start: 30, each: 3600, days: 0.4, base: 40000 }
];
export const DEPTHS = [{ id: 3, label: 'Three layers', note: 'Clean and graphic', k: 0.8 }, { id: 5, label: 'Five layers', note: 'Like most work on this site', k: 1 }, { id: 8, label: 'Eight layers', note: 'Deep, full of things to find', k: 1.45 }];
export const RIGHTS = [{ id: 'one', label: 'One use, one country', k: 1 }, { id: 'world', label: 'One use, worldwide', k: 1.2 }, { id: 'all', label: 'All uses, worldwide', k: 1.6 }];

export const STEPS = [
  { name: 'Pencil', days: 'Days 1 to 4', text: 'I draw the picture small, about the size of a matchbox, six or seven times. You choose one and we argue about the cat.' },
  { name: 'Colour', days: 'Day 5', text: 'I pull sheets from the drawers and lay them next to each other in daylight. You get a photo of the real papers, not a screen palette.' },
  { name: 'Cut', days: 'Days 6 to 12', text: 'Scalpel, fresh blade every forty minutes, radio on. Each shape is cut once. If it goes wrong it becomes a leaf.' },
  { name: 'Stack', days: 'Days 13 and 14', text: 'Foam pads lift the layers three to nine millimetres apart. This is where a flat drawing turns into a place.' },
  { name: 'Light', days: 'Day 15', text: 'One lamp, low on the left, like late afternoon. I photograph it, clean up the dust and send you the files.' }
];
export const FAQ = [
  ['Is everything really cut by hand?', 'Yes, for books, covers and originals. For very large print runs of die-cut packaging I draw the cutting lines and the printer makes the tool.'],
  ['Do I get the original?', 'You get the files and the rights we agreed on. The paper original is yours for an extra fee, framed behind glass, or it goes into my flat drawer.'],
  ['How do revisions work?', 'Change anything while it is still pencil. After colour is approved, two rounds of small changes are included. Moving a palm tree is small. Moving the palace is not.'],
  ['Can you match our brand colours?', 'I work with about 340 papers. I will find the nearest ones and show you a photo. Paper is never an exact code, and that is most of its charm.'],
  ['Do you teach?', 'On the first Saturday of the month, in Dhanmondi, ten seats. Write to me with the word workshop and I will send the next dates.']
];
export const CONTACT = { email: 'noor@noorrahman.studio', phone: '+880 1700 555 014', studio: 'Flat 4B, Road 27, Dhanmondi, Dhaka 1209' };
