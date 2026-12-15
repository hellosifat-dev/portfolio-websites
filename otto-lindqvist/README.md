# Otto Lindqvist

Portfolio of a brand and type designer in Stockholm, where every letter is drawn live and every logo has one moving part.

**Live:** https://otto-lindqvist.sifat.codes/

![Otto Lindqvist website preview](preview.jpg)

## About
- The type is original and made in code: `js/letters.js` draws A to Z, Å Ä Ö, figures and punctuation from a skeleton, so a letter can be pulled to any width or height while its stems keep their weight. Three families come from the same engine.
- The home page is a board of giant letters on springs. They make room for the pointer, lean with its speed, and change rows, colours and words as you scroll. One O then falls out of the headline and rolls down the page: the sentence gets narrower to let it through, it lands in an unfinished word, speaks for the clients and ends in a pile of loose letters that can be thrown (a small rigid-body solver in `js/pile.js`).
- Typefaces can be pulled wider and heavier where they stand, and posters tear off a pad by the corner.
- On phones the menu is a stack of shutters that opens under your thumb, and the pile listens to the phone being tilted.
- Six case studies with living logos: one slider (boat speed, floor, sound level, wind) moves the mark and all its applications together.
- Type tester with draggable letter widths and SVG export, poster maker with PNG and SVG export, licence prices and an identity calculator that prints the quote as a poster.
- Everything is a real material: the pages are printed paper with fibres that run over the ink, the rolling O is a cast letter with a lit edge and a shadow, the left-over letters and the footer are wood type with an inked face, and torn posters show the paper back and the sheets underneath. The paper fibres are made in code; the wood grain is the CC0 "Fine Grained Wood" texture from [Poly Haven](https://polyhaven.com).
- Eight pages, no libraries, responsive, keyboard friendly, respects reduced motion. Add `?reel` to the home page for an unattended tour.

## Use it
Free to use under the MIT license: take the code for your own project. Photos are from Unsplash; the clients are fictional.

    npx serve .

Open http://localhost:3000. It has no build step.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
