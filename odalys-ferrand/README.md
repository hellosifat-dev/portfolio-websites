# Odalys Ferrand

Portfolio of a fictional graphic and packaging designer in Marseille. The home page is one long table seen from above, and everything on it is a thing with weight.

**Live:** https://odalys-ferrand.sifat.codes/

![Home page](preview.jpg)

## What you can do

- **Pick things up.** Twelve packages, a pencil, a cup and a roll of tape fall on the table. Drag them, throw them, stack them, tap one to open it. Tidy by year, client or colour, or make a mess again. On a phone, shake it.
- **Fold a box** from one flat printed sheet.
- **The three second test.** A shelf of packs turns round for three seconds, then you pick the one you remember.
- **Peel stickers** with the prices on them and stick them anywhere. **Stamp** what clients said on paper.
- **Pack the parcel.** Everything you played with falls into a box at the end. Fill in the label and it is taped shut.
- **Box maker** (`box.html`): real sizes, six patterns, six ink sets, your own name, saved as a cutting line (SVG in millimetres) or as flat artwork.
- **Kitchen scale** (`price.html`): put work in the pan and read euros and weeks off the dial.
- **Plan chest** (`studio.html`): five drawers that show how one pasta box was made.

## How it is made

Plain HTML, CSS and JavaScript modules, no build step. The objects, their movement and all the artwork were drawn in code for this site. `js/table.js` is a small physics table on top of three.js, `js/things.js` holds the objects, `js/surface.js` makes the card, tin, foil, glass and wood they are made of and the light they stand in, `js/carton.js` folds a net and writes the cutting line.

Open `index.html` through any static server, for example `npx serve`.

## Credits

- [three.js](https://threejs.org/) r187, MIT, in `vendor/`
- Fonts: Caprasimo and Albert Sans, SIL Open Font License, from Google Fonts
- Studio lighting: "Studio Small 09" HDRI from [Poly Haven](https://polyhaven.com), CC0, in `img/light/`

People, brands, addresses and numbers are invented. MIT licence. Website by [Sifat Ahmed](https://sifat.codes/).
