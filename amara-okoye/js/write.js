/** Writes words across a cloth and returns the plain band they sit on. */
export const writer = words => (g, W, H, tall) => {
  g.textAlign = 'center'; const lines = tall && words.length > 1 ? words : [words.join(' ')], wide = !(words.length > 1 && !tall);
  const set = s => { g.font = `600 ${s}px Kalnia, serif`; g.fontStretch = wide ? 'expanded' : 'normal'; }; set(200);
  const s = Math.min(...lines.map(l => 200 * W * .9 / g.measureText(l).width), H * (lines.length > 1 ? .28 : .42)); set(s);
  const pitch = s * 1.02, y0 = H * .5 - (lines.length - 1) * pitch / 2 + s * .22; lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * pitch));
  return [y0 - s * .98, s * 1.4 + (lines.length - 1) * pitch];
};
