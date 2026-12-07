# Nova Hale

Portfolio for a Rotterdam creative developer, told as a scrolling film: a field of light that gathers around the name, then takes a new form for every project.

**Live:** https://nova-hale.sifat.codes/

![Nova Hale website preview](preview.jpg)

## About
- Multi-page portfolio for Nova Hale (a fictional creative developer): home, a filterable work index, a case-study page for each of six projects, an about page with services, process and a printable CV, and a designed 404. All project and studio copy lives once in `data/projects.js` and `data/studio.js`.
- The particle field is the whole stage. A curtain shows real loading progress until every shader is compiled and the first frame is drawn; then up to 60,000 points (24,000 on phones) stream in from the distance and settle into a ring around a "Nova Hale" wordmark that lives in the scene, so the light passes in front of and behind the letters.
- One scroll director runs the home page: each of six projects is a pinned chapter where the field flows into that project's form (wave, torus knot, bloom, galaxy, double helix, orbit rings) while the camera dollies and orbits and the colour grade shifts. Native scroll, only the values are smoothed. Tone mapping, bloom, depth of field, a vignette and film grain make the points read as light; the cursor is a gravity well and a click sends a shockwave.
- Line-by-line text reveals, numbers that count up, magnetic buttons and cross-document View Transitions between pages (the project title carries over into its case study). Case studies open with the project's own form and grade as a full-bleed header; the work index morphs the field as you hover projects. J and K (or the arrow keys) step through projects on home, the work index and between case studies. Work filters (discipline and year) live in the URL (`?tag=data&year=2025`) and survive reload.
- Light and dark themes plus a "calm motion" mode, both remembered in localStorage; calm motion and `prefers-reduced-motion` render still frames, and the pinned chapters become plain sections. Without WebGL a designed dotted-orb fallback appears. Phones get fewer points and a lower pixel ratio, rendering pauses in a hidden tab, and quality steps down on slow GPUs.
- Plain HTML, CSS and ES modules, no build step, all paths relative so it runs from a sub-folder (GitHub Pages). Responsive from 360px to wide screens, keyboard accessible, a brief form with per-field validation messages and a success state, Open Graph tags and Person / CreativeWork structured data.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
