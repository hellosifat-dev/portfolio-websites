# Juno Vance

Portfolio of a fictional music producer and DJ in Berlin. Live at https://juno-vance.sifat.codes/

Every sound is synthesised live with the Web Audio API and every sound moves a plate of wet paint. Nothing plays until the visitor asks for it, and the button in the header mutes everything at once.

## Pages
- `index.html` one plate of paint that travels through the page: pull a record out of its sleeve and drop it on the plate, play the plate as a round sequencer, tear tickets, rub the portrait, pull the strings of paint at the end
- `releases.html` and `release.html?id=` spin a record to play it, turn the plate by hand, jump between parts, four-channel mixer
- `machine.html` step sequencer with eight sounds, shareable link and WAV export
- `gigs.html` dates as tickets on a line, the stub tears off into your calendar
- `studio.html` one film scene in dots with four different scores
- `booking.html` booking and commission form with a live estimate

## How it works
- `js/synth.js` drums, bass, chords and bells from oscillators and noise, plus the WAV writer
- `js/engine.js` the scheduler. With sound off it still runs, so the paint can move in silence
- `js/disc.js` plain WebGL 2. The last two seconds of sound are stored in a small texture and read from the middle outwards. The paint sits in an enamelled steel dish with a hand-dipped lip and chips
- `js/stage.js` moves the plate between the places the sections keep for it, and `js/dots.js` turns headings into loose dots, both in the same WebGL canvas
- `js/card.js` prints the record sleeves, and `js/warm.js` prepares the letters of the display typeface a few at a time, so the first layout never blocks
- `js/harp.js`, `js/tickets.js`, `js/crate.js`, `js/ring.js`, `js/halftone.js` one physical thing each
- `js/data.js` the scores of the six records, gigs and prices

No build step and no libraries. Open with any static server. Add `?reel` to the home page for a hands-free demo.

Photos from Unsplash. Fonts: Handjet and Onest. MIT licensed. Website by Sifat Ahmed, https://sifat.codes/
