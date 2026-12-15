// focus = her face in the picture (0..1 from the left and top), rad = how large it is
const T = { focus: [.5, .3], rad: .17 };
const ART = {
  '2-borsha': { focus: [.235, .37], rad: .16 }, '3-shorot': { focus: [.51, .42], rad: .16 }, '4-hemonto': { focus: [.7, .42], rad: .16 }, '5-sheet': { focus: [.22, .41], rad: .16 },
  '6-boshonto': { focus: [.505, .49], rad: .2 }, '1-grishmo': { focus: [.74, .39], rad: .16 }, 'portrait-13': { focus: [.78, .36], rad: .14 }, 'portrait-17': { focus: [.69, .28], rad: .13 }, 'portrait-18': { focus: [.27, .3], rad: .14 },
};
export const art = (src) => { const k = src.match(/([^/]+)\.webp/)[1]; return { img: 'img/' + k + '.webp', ...(ART[k] || T) }; };
export const HERO = [
  ['2-borsha', 'Monsoon', 'বর্ষা', 'rain'], ['3-shorot', 'Autumn', 'শরৎ', 'fluff'], ['4-hemonto', 'Harvest', 'হেমন্ত', 'chaff'],
  ['5-sheet', 'Winter', 'শীত', 'fog'], ['6-boshonto', 'Spring', 'বসন্ত', 'petals'], ['1-grishmo', 'Summer', 'গ্রীষ্ম', 'pollen'],
].map(([k, name, bn, air]) => ({ ...art(k + '.webp'), name, bn, air }));
