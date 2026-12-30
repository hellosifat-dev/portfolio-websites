# Sifat Ahmed — Developer Studio

[Open the studio](https://studio.sifat.codes/) · [Selected work](https://studio.sifat.codes/#work) · [Interactive portrait](https://studio.sifat.codes/#about)

This is a self-contained static site. Open index.html directly, or serve this directory from a static host. No build is needed to publish the checked-in version.

* Use the wheel, swipe vertically, or press the arrow keys to move between scenes. The project index previews each selection on hover or keyboard focus.
* Drag the retro computer to rotate it. Use the screen arrows to choose a project. Click the computer or press Enter to open it.
* In About, move the pointer to guide the character’s gaze. Wave, Peace and Code share one animated character. Click the illustration to wink, or expand it for a close-up. Escape exits the expanded view.
* Pause controls work independently. The two scenes respect reduced-motion preferences and stop rendering off screen.

## Files

* portrait.js draws the character, city and desk with Canvas 2D. Animation follows elapsed time with separate joint, expression and gesture timing. The skyline is cached at the current screen resolution.
* work.js and slides.js hold the project details, project index and navigation.
* scene.js is the Three.js source for the computer. bundle.js is its browser build. To rebuild after editing scene.js, install three@0.188.0 and esbuild@0.28.2 outside the published directory. With those packages resolvable, run esbuild scene.js --bundle --minify --outfile=bundle.js.
* style.css, responsive.css and atelier.css cover the base site, device layouts and portrait view. Local fonts and dependency notices are in assets.
