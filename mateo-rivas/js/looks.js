// Grades, lenses and shapes shared by the look lab and the brief.
export const GRADES = {
  clean: { name: 'Clean', hint: 'What the camera saw, with nothing decided yet.', c: 1, s: 1, lift: [0, 0, 0], gain: [1, 1, 1], mono: 0, css: 'none' },
  copal: { name: 'Copal', hint: 'Amber highlights and brown shadows, like a church at noon.', c: 1.12, s: .92, lift: [.03, .01, -.02], gain: [1.05, .98, .84], mono: 0, css: 'sepia(.38) saturate(1.3) contrast(1.08)' },
  plata: { name: 'Plata', hint: 'Black and white with a red filter. Skies go dark, skin goes bright.', c: 1.28, s: 0, lift: [.01, .01, .014], gain: [1.04, 1.04, 1.03], mono: 1, css: 'grayscale(1) contrast(1.25)' },
  noche: { name: 'Noche', hint: 'Day for night. Two stops down, cold, and only the lamps keep their colour.', c: 1.18, s: .62, lift: [-.015, .0, .05], gain: [.42, .56, .9], mono: 0, css: 'brightness(.55) saturate(.7) hue-rotate(12deg)' },
  lavado: { name: 'Lavado', hint: 'Silver left in the print: hard contrast and half of the colour.', c: 1.42, s: .42, lift: [0, .004, .01], gain: [1.04, 1.04, 1], mono: 0, css: 'saturate(.45) contrast(1.4)' },
  rosa: { name: 'Rosa', hint: 'Pink light in the top, teal in the shadows. Best with white walls.', c: 1.05, s: 1.08, lift: [-.012, .03, .055], gain: [1.14, .9, .97], mono: 0, css: 'saturate(1.25) hue-rotate(-12deg)' },
};
export const MM = [24, 28, 32, 40, 50, 65, 85, 100];
export const RATIOS = [1.33, 1.66, 1.85, 2.39];
export const describe = l => `${GRADES[l.grade].name}, ${MM[l.mm]} mm, ${l.exp > 0 ? '+' : ''}${(+l.exp).toFixed(1)} stops`;
