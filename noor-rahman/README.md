# Noor Rahman

Portfolio of a cut-paper illustrator in Dhaka, told through a pop-up book.

**Live:** https://noor-rahman.sifat.codes/

![Noor Rahman website preview](preview.jpg)

## About
- The home page is a three.js pop-up book. Scrolling turns the pages, and every layer is a real V-fold solved from the page angle, so five paper scenes stand up and lie down as the day goes from dawn to night. At the end the same book comes back and folds shut.
- Minu the cat is a jointed paper puppet: her head follows the pointer, and she jumps from section to section. Paper bands tear as you scroll (or when you pull them), pictures open into their six layers, frames swing on their nails, letters unfold.
- On a phone the menu is a house with a floor for every page, pages turn with a swipe, and shaking the phone (or the button) shakes the book.
- All twelve illustrations are drawn in code (`js/paper.js` and `js/scenes.js`): cut shapes with two shadows each, lit and dark edges and their own run of paper fibres, all under one lamp. There are no stock pictures.
- Scene maker: 30 paper pieces to drag, turn, recolour and stack, with undo, keyboard control and PNG export.
- Print shop with a true-to-scale wall preview and a basket, a fold lab that explains pop-ups and exports a printable template, and a commission quote with dates.
- Eight pages, responsive, keyboard friendly, respects reduced motion, and shows flat pictures when WebGL is missing. Add `?reel` to the home page for an unattended tour.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
