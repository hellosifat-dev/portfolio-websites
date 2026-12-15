# By the water

A river journal from the haor to the Bay of Bengal, painted on real moving water.

**Live:** https://hi.bonna.cloud

![By the water](preview.jpg)

- Touch the water in any painting: it is a small height field, so rings spread, reflect and catch the sun.
- Scroll and the tide comes up, foam first, with the next page underneath.
- The journal has a river running down it. It leaves a pond, widens past every picture and opens into the sea, with a boat that follows your scroll.
- Pull a boat down the chart past seven landings, or let the current take it.

Built with plain HTML, CSS and JavaScript modules. The pictures are drawn by one WebGL 2 file, `js/stage.js`, with no libraries. Without WebGL or with reduced motion the site shows still paintings and everything stays usable.

## Run locally

Run `npx serve .` in this folder and open the address it prints. There is no build step. Pictures and their focus points are in `js/shots.js` and `js/data.js`.

This is a fictional artist. The forms check themselves in the page and send nothing.

Code under the [MIT license](LICENSE).

[All demos](https://sifat.codes/#websites) · [Instagram](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes).
