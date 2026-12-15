# Bonna Studio

A studio wall of prints that all start as pencil, and a brush to finish them with.

**Live:** https://hey.bonna.cloud

![Bonna Studio](preview.jpg)

- Scroll and the top sheet peels away; the next print paints itself in.
- The pointer is a bristle brush. Colour in the unfinished edges while the sheet tilts in 3D.
- The prints hang on a real rope. Brush past one, pull it or scroll by, and it swings and tugs its neighbours.
- At the table you can paint a whole drawing with five pots, three brushes and clean water, then save it as a PNG.

Built with plain HTML, CSS and JavaScript modules. The pictures are drawn by one WebGL 2 file, `js/stage.js`, with no libraries. Without WebGL or with reduced motion the site shows still paintings and everything stays usable.

## Run locally

Run `npx serve .` in this folder and open the address it prints. There is no build step. Pictures and their focus points are in `js/shots.js` and `js/data.js`.

This is a fictional artist. The forms check themselves in the page and send nothing.

Code under the [MIT license](LICENSE).

[All demos](https://sifat.codes/#websites) · [Instagram](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes).
