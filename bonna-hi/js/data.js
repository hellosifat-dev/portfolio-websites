// Everything the pages share: the six seasons, the prints, the commission prices.
// focus = where her face is in the picture (0..1 from the left and from the top), rad = how big it is.
export const SEASONS = [
  { id: 'grishmo', name: 'Grishmo', bn: 'Summer', en: 'Summer', months: 'Boishakh and Joishtho', greg: 'mid April to mid June',
    img: 'img/1-grishmo.jpg', focus: [0.76, 0.47], eyes: [0.73, 0.4], rad: .2, weather: 'pollen',
    ink: '#3b2a05', accent: '#ffcf33', deep: '#8a5a00', swatches: ['#f6d66b', '#e9a23b', '#6f8f2e', '#c8481f', '#fff3cf'],
    line: 'Noon in the mango orchard, when the shade is the only cool thing for miles.',
    story: 'I painted this one outdoors and paid for it. The gouache dried on the brush before it reached the paper, so the leaf shadows are three strokes each and nothing was corrected. The green mango is the one I ate afterwards with salt and chilli.',
    notes: ['Painted in one sitting, 11 to 2', 'Leaf shadows cut with a flat 12 brush', 'Mustard ground laid first, everything else on top'] },
  { id: 'borsha', name: 'Borsha', bn: 'Monsoon', en: 'Monsoon', months: 'Asharh and Srabon', greg: 'mid June to mid August',
    img: 'img/2-borsha.jpg', focus: [0.235, 0.45], eyes: [0.24, 0.37], rad: .2, weather: 'rain',
    ink: '#eaf3f7', accent: '#8fe3d0', deep: '#16314a', swatches: ['#6d8ea3', '#2f4d6b', '#3f7d4d', '#e8edf0', '#f2d24b'],
    line: 'The first real rain, a taro leaf for an umbrella, and no intention of going inside.',
    story: 'Every child in the delta has used a kochu leaf this way. I wanted the moment just before she opens her eyes. The rain is scratched out of the wet paint with the wrong end of the brush, which is the only honest way I know to draw rain.',
    notes: ['Rain scratched out, not painted in', 'Two blues only: indigo and Payne’s grey', 'Kadam flowers added last, with a dry brush'] },
  { id: 'shorot', name: 'Shorot', bn: 'Early autumn', en: 'Early autumn', months: 'Bhadro and Ashshin', greg: 'mid August to mid October',
    img: 'img/3-shorot.jpg', focus: [0.51, 0.47], eyes: [0.51, 0.415], rad: .2, weather: 'fluff',
    ink: '#0d2a45', accent: '#ffffff', deep: '#0f4f8a', swatches: ['#5aa7e6', '#bfe0f7', '#ffffff', '#d8362b', '#f1c84c'],
    line: 'Kash grass taller than she is, a sky scrubbed clean, and drums somewhere across the river.',
    story: 'Shorot is the easy one to love: blue, white and one red border. The difficulty is the white. There are eleven different whites in this picture and none of them is the paper. She looks straight at you because in this season nobody is hiding from the weather.',
    notes: ['Eleven whites, mixed and numbered', 'Shiuli stems are the only orange', 'Clouds lifted out with a damp sponge'] },
  { id: 'hemonto', name: 'Hemonto', bn: 'Late autumn', en: 'Late autumn', months: 'Kartik and Ogrohayon', greg: 'mid October to mid December',
    img: 'img/4-hemonto.jpg', focus: [0.72, 0.49], eyes: [0.696, 0.42], rad: .2, weather: 'chaff',
    ink: '#2e1404', accent: '#ffb347', deep: '#7a3410', swatches: ['#f3b24a', '#d97a2b', '#7a4a5a', '#fbe3a8', '#3d2a1c'],
    line: 'Harvest light, a sheaf on her shoulder, and the whole field the colour of a brass plate.',
    story: 'The quiet season that city people forget exists. I drew her in profile because harvest is work and she is not posing for it. The mist is the unpainted paper showing through a thin wash of mauve, about as much as I dared.',
    notes: ['Profile, because she is busy', 'Mist is bare paper under one wash', 'Sun placed with a coin and a pencil'] },
  { id: 'sheet', name: 'Sheet', bn: 'Winter', en: 'Winter', months: 'Poush and Magh', greg: 'mid December to mid February',
    img: 'img/5-sheet.jpg', focus: [0.22, 0.49], eyes: [0.222, 0.41], rad: .2, weather: 'fog',
    ink: '#2a0d12', accent: '#ffd84a', deep: '#6b1a26', swatches: ['#e9e6e1', '#c9cfd6', '#e3c64a', '#7a1f2b', '#f3b9a5'],
    line: 'Fog you could lean on, date palm juice dripping into clay pots, and tea too hot to hold.',
    story: 'Winter here is not snow, it is fog and mustard. I kept the maroon shawl as the only dark shape so the eye has somewhere to stand. The steam and her breath are the same white, which pleased me more than it should.',
    notes: ['One dark shape, on purpose', 'Mustard field fades with clean water', 'Steam and breath share one white'] },
  { id: 'boshonto', name: 'Boshonto', bn: 'Spring', en: 'Spring', months: 'Falgun and Choitro', greg: 'mid February to mid April',
    img: 'img/6-boshonto.jpg', focus: [0.505, 0.51], eyes: [0.505, 0.5], rad: .34, weather: 'petals',
    ink: '#3a0a1c', accent: '#ffe14d', deep: '#b3261e', swatches: ['#ffd23f', '#f0562a', '#e23d8a', '#3f9b4b', '#fff0c2'],
    line: 'Palash on every branch, colour on every cheek, and marigolds wherever marigolds will go.',
    story: 'The last painting and the closest. After five seasons of landscape I wanted nothing but her face and the flowers pushing in from every side. The powder on her cheek is real abir, pressed on with a thumb while the paint was wet.',
    notes: ['Face first, flowers pushed in after', 'Real abir powder on the cheek', 'Yellow so strong it needed two coats'] },
];
const selection = [{"name":"Last ferry","en":"River","story":"The boat turns towards the village just as the sun slips behind a thin strip of cloud.","bn":"Bonna","months":"Bangladesh","line":"Last ferry","notes":["River","Landscape portrait","Digital illustration"],"img":"img/river.jpg","focus":[0.3,0.3],"eyes":[0.3,0.25]},{"name":"First crossing","en":"River","story":"A kingfisher skims the water hyacinths. The ferry leaves its first long ripple of the morning.","bn":"Bonna","months":"Bangladesh","line":"First crossing","notes":["River","Landscape portrait","Digital illustration"],"img":"img/portrait-9.jpg","focus":[0.3,0.3],"eyes":[0.3,0.25]},{"name":"Lotus season","en":"Wetlands","story":"The stems are still wet. In the pond behind her, the last unopened buds stand above the pads.","bn":"Bonna","months":"Bangladesh","line":"Lotus season","notes":["Wetlands","Landscape portrait","Digital illustration"],"img":"img/portrait-10.jpg","focus":[0.8,0.3],"eyes":[0.8,0.25]},{"name":"Lamps at the ghat","en":"River","story":"One small flame joins a line of lights on the water. Each wake breaks the line into gold flecks.","bn":"Bonna","months":"Bangladesh","line":"Lamps at the ghat","notes":["River","Landscape portrait","Digital illustration"],"img":"img/portrait-12.jpg","focus":[0.32,0.3],"eyes":[0.32,0.25]},{"name":"A night raga","en":"Wetlands","story":"One string hums against the next. Across the pond the last lit window goes dark.","bn":"Bonna","months":"Bangladesh","line":"A night raga","notes":["Wetlands","Landscape portrait","Digital illustration"],"img":"img/portrait-14.jpg","focus":[0.74,0.3],"eyes":[0.74,0.25]},{"name":"Where the tide turns","en":"Coast","story":"Fishing boats rest on the sand. The first wash of foam reaches the hem of her green sari.","bn":"Bonna","months":"Bangladesh","line":"Where the tide turns","notes":["Coast","Landscape portrait","Digital illustration"],"img":"img/portrait-15.jpg","focus":[0.71,0.3],"eyes":[0.71,0.25]}]
SEASONS.forEach((s,i)=>Object.assign(s,selection[i]))
export const byId = (id) => SEASONS.find((s) => s.id === id) || SEASONS[0];

export const PRINTS = SEASONS.map((s, i) => ({ id: s.id, title: `${s.name}, ${s.en.toLowerCase()}`, season: s, edition: [120, 120, 150, 90, 120, 200][i], left: [34, 61, 12, 48, 77, 5][i] }));
export const SIZES = [ { id: 'a4', label: 'A4', dim: '21 × 29.7 cm', price: 1800 }, { id: 'a3', label: 'A3', dim: '29.7 × 42 cm', price: 3200 }, { id: 'wide', label: 'Panorama', dim: '84 × 36 cm', price: 6500 } ];
export const PAPERS = [ { id: 'cotton', label: 'Cotton rag, matt', add: 0 }, { id: 'handmade', label: 'Handmade jute paper', add: 700 }, { id: 'canvas', label: 'Canvas, stretched', add: 2400 } ];
export const FRAMES = [ { id: 'none', label: 'No frame', add: 0, col: 'transparent' }, { id: 'teak', label: 'Teak', add: 2200, col: '#8a5a33' }, { id: 'black', label: 'Black ash', add: 1900, col: '#1b1715' }, { id: 'white', label: 'White', add: 1900, col: '#f3efe6' } ];

export const JOBS = [
  { id: 'cover', label: 'Book cover', base: 45000, days: 18 }, { id: 'portrait', label: 'Portrait', base: 18000, days: 9 },
  { id: 'pack', label: 'Packaging', base: 60000, days: 24 }, { id: 'mural', label: 'Mural', base: 140000, days: 40 },
  { id: 'series', label: 'A series like this one', base: 210000, days: 70 } ];
export const taka = (n) => 'BDT ' + Math.round(n).toLocaleString('en-IN');
