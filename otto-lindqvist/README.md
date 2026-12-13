# Otto Lindqvist

Portfolio of a brand and type designer in Stockholm, where every letter is drawn live and every logo has one moving part.

**Live:** https://demos.sifat.codes/otto-lindqvist/

![Otto Lindqvist website preview](preview.jpg)

## About
- The type is original and made in code: `js/letters.js` draws A to Z, Å Ä Ö, figures and punctuation from a skeleton, so a letter can be pulled to any width or height while its stems keep their weight. Three families come from the same engine.
- The home page is a board of giant letters on springs. They make room for the pointer, lean with its speed, and change rows, colours and words as you scroll. Further down, loose letters fall, stack and can be thrown (a small rigid-body solver in `js/pile.js`).
- Six case studies with living logos: one slider (boat speed, floor, sound level, wind) moves the mark and all its applications together.
- Type tester with draggable letter widths and SVG export, poster maker with PNG and SVG export, licence prices and an identity calculator that prints the quote as a poster.
- Eight pages, no libraries, responsive, keyboard friendly, respects reduced motion. Add `?reel` to the home page for an unattended tour.

## Use it
Free to use under the MIT license: take the code for your own project. Photos are from Unsplash; the clients are fictional.

    npx serve .

Open http://localhost:3000. It has no build step.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
