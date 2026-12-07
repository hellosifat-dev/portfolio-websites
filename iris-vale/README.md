# Iris Vale

A portfolio for a Copenhagen industrial designer that plays as a scroll-driven studio film in 3D.

**Live:** https://iris-vale.sifat.codes/

![Iris Vale website preview](preview.jpg)

## About
- Portfolio for Iris Vale, a fictional industrial and 3D product designer working on lighting, audio objects and furniture. One home page, a case-study page per project (`project.html?id=…`) and a styled 404.
- The home page is a product-photography studio film you scroll through: a procedural ring sculpture turns on a plinth in an endless porcelain cove, with giant serif type standing in the set behind it and a cloud of material samples that drift, shy away from the cursor and regroup for each chapter.
- Seven pinned chapters: the opening, a circling camera and light sweep, four material studies (frosted glass that refracts the type behind it, glazed ceramic, brushed aluminium, iridescent film), the sculpture taken apart into labelled layers, a wireframe that prints into the finished form, pencil sketches hanging on wires for each stage of the process, and the nine projects as small models on plinths that the camera glides along.
- Studio lighting: a softbox environment with a travelling strip light, key and rim lights, soft shadows, gentle bloom, a vignette and film grain. A preloader shows real download and shader-compile progress before a short intro.
- Lines of copy rise in with their chapter, numbers count up, buttons lean toward the cursor, and links to case studies morph the title into the next page with cross-document view transitions.
- The material choice is kept in the URL hash (`#study=film`) and remembered, each study links to the project it became, and "Download still" saves the current frame as a PNG.
- All projects come from one data module (`data/projects.js`): the work reel, the index with kind and year filters (kept in the URL), and case studies with role, problem, process, counting outcome figures, a keyboard-accessible gallery lightbox and next/previous links.
- Also: recognition, an about section with experience timeline and services, and an enquiry form with per-field messages and a success state. Responsive from 390px to 1920px. With reduced motion the film becomes still frames behind ordinary sections; without WebGL the page falls back to illustrated, stacked sections. Rendering pauses off-screen and in hidden tabs, and phones get lighter settings without bloom.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`. All paths are relative, so it also works from a sub-path such as GitHub Pages.

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
