# Juno Vance

Portfolio of a fictional music producer and DJ in Berlin. Live at https://demos.sifat.codes/juno-vance/

Every sound is synthesised live with the Web Audio API and every sound moves a plate of wet paint. Nothing plays until the visitor asks for it, and the button in the header mutes everything at once.

## Pages
- `index.html` hero disc with six tracks, the records, a small beat maker, next dates
- `releases.html` and `release.html?id=` generated previews, jump between parts, four-channel mixer
- `machine.html` step sequencer with eight sounds, shareable link and WAV export
- `gigs.html` dates with filters and calendar files
- `studio.html` one film scene with four different scores
- `booking.html` booking and commission form with a live estimate

## How it works
- `js/synth.js` drums, bass, chords and bells from oscillators and noise, plus the WAV writer
- `js/engine.js` the scheduler. With sound off it still runs, so the paint can move in silence
- `js/disc.js` plain WebGL 2. The last two seconds of sound are stored in a small texture and read from the middle outwards
- `js/data.js` the scores of the six records, gigs and prices

No build step and no libraries. Open with any static server. Add `?reel` to the home page for a hands-free demo.

Photos from Unsplash. Fonts: Handjet and Onest. MIT licensed. Website by Sifat Ahmed, https://sifat.codes/
