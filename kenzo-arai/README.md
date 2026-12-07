# Kenzo Arai

Portfolio for an Osaka travel and street photographer, built as a film you scroll: you walk into a rainy Osaka night where his photographs hang as lit lightboxes in a ring.

**Live:** https://kenzo-arai.sifat.codes/

![Kenzo Arai website preview](preview.jpg)

## About
- A full-screen three.js street: wet asphalt that mirrors the photos with blurred, rippled reflections, rain, neon bokeh at several depths, drifting mist and a tall neon sign spelling KENZO ARAI behind a ring of lightboxes. Drag, swipe, use the arrow buttons or arrow keys to turn the ring; Enter or a tap opens a full-screen viewer with place, camera, lens and exposure.
- Scroll is the timeline: the camera walks through the ring and into each of the five series in turn, the series colour bleeds into the neon and the puddles, and the prints chapter slides the chosen photo onto a 3D frame and paper that follow the picker. A preloader holds until the shaders are compiled, then parts into a letterbox intro; film grain, a chromatic edge, line-by-line reveals, counting numbers and magnetic buttons finish it, and a View Transition morphs the clicked photo into the series page cover.
- Five photo series live in one data module (`data/series.js`) that drives everything: the ring (switch series from it, deep-link a photo with `#ring/<series>/<n>`, toggle a plain grid view), the scroll chapters and a page per series (`series.html?id=kuroshio`) with an editorial layout, a keyboard and swipe lightbox, and next and previous series.
- Prints: pick a photograph, size, paper and frame with a live yen total, add it to a request list kept in localStorage, then send it with the booking enquiry. About, exhibitions and press, commissions and booking rates sit on the home page.
- The contact form validates each field as you go and shows an inline success state; nothing is sent anywhere.
- Responsive from phones to wide screens, keyboard accessible, with a reduced-motion still frame (chapters become plain sections), a no-WebGL fallback, a skip link and a 404 page. All internal paths are relative, so it runs from any sub-path.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
