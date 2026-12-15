# Amara Okoye

Website for a fictional fashion designer in Lagos. Live at https://amara-okoye.sifat.codes/

The idea: you can see how the cloth behaves before you order it. The home page hangs full-width cloths on a washing line, and each collection's cloth answers the pointer and the wind.

## What is inside

- **Home:** a simulated cloth for each collection, sixteen dress forms on a rail you can push (tap one and it becomes a live 3D dress), paper sleeves you pin on, eight bolts you pull down, and a last cloth that takes your name
- **Collections** and **look pages** (`look.html?id=late-guest`): a 3D dress form you can turn, colour changes, metres, hours and price
- **Cloth room:** pull a cloth, turn the wind up, compare eight fabrics, order a swatch box
- **Made to measure:** neckline, sleeves, skirt, length, cloth and body measurements, with a live price and a PNG download
- **Atelier** and **fitting** pages, with a calendar that follows each city's dates
- `index.html?reel` plays the home page on its own for screen recording

## How it works

- `js/cloth.js` is a Verlet cloth solver: threads, shear, bending, air pressure along the surface normal and length limits
- `js/fabrics.js` draws every fabric on a canvas (colour, weave height and lace holes). There are no image textures
- `js/form.js` builds a body from measurements, cuts the bodice and drapes simulated skirts, capes and boubous on it
- All scenes on a page share one WebGL renderer (`makeRenderer` in `js/cloth.js`), and each lowers its own sharpness if frames come late
- `js/rail.js`, `js/bolts.js` and `js/end.js` are the rail, the bolts and the ending
- `js/data.js` holds the collections, looks, prices and dates

Plain HTML, CSS and JavaScript with [three.js](https://threejs.org/) (MIT, in `vendor/`). No build step: serve the folder with any static server.

Portrait photos are from [Unsplash](https://unsplash.com/license). The people in them are not connected to this project. The linen and walnut of the dress form, the weave on the cloth and the studio light come from [Poly Haven](https://polyhaven.com) (CC0), in `media/tex/`. Everything else is drawn by the code.

## License

MIT © 2026 Sifat Ahmed
