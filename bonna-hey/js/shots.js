// focus = her face in the picture (0..1 from the left and top)
const ART = { studio: { focus: [.67, .42] }, 'portrait-11': { focus: [.78, .42] }, 'portrait-8': { focus: [.34, .42] }, 'portrait-16': { focus: [.3, .42] } };
export const art = (src) => { const k = src.match(/([^/]+)\.webp/)[1]; return { img: 'img/' + k + '.webp', ...(ART[k] || { focus: [.5, .4] }) }; };
export const HERO = [['studio', 'The studio window'], ['portrait-11', 'A red sketchbook'], ['27', 'Alpana'], ['portrait-8', 'One more page'], ['portrait-16', 'Terracotta flowers'], ['24', 'Garden in oils']]
  .map(([k, name]) => ({ ...art(k + '.webp'), name }));
