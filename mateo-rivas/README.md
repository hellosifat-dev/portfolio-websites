# Mateo Rivas

Portfolio for a Mexico City film director and cinematographer. Scroll pulls a 35 mm strip through a projector gate, and the frame in the light becomes the shot.

**Live:** https://mateo-rivas.sifat.codes/

![Mateo Rivas website preview](preview.jpg)

## About
- **The projector:** a three.js film strip with real perforations, edge print and sprockets runs in front of a painted courtyard wall in hard sun. Frames are orange-masked negatives until they reach the lit gate, where they turn positive. Scrolling pulls the strip with the stop-and-go of a camera claw, the camera moves into the frame until it fills the screen, and the wall is repainted for the next film.
- **Films index and film pages:** eight films with filters and sorting. Each shot has its lens, stop, colour temperature and a drawn lighting plan.
- **Look lab:** compare two looks on a real frame: five grades, eight focal lengths, four aspect ratios, exposure, grain and halation, all in one shader. Save a PNG or carry the look into the brief.
- **Sun courtyard:** a small 3D courtyard lit by the true sun position over Mexico City for any month and hour, with colour temperature and the stop to set.
- **Light table:** eight films cut into strips of negative you push around, with a loupe that shows the frame under it as a positive.
- **Clapperboards, festival passes and a film can:** sticks you lift and let go, passes that swing on their lanyards and turn over, and a strip that winds into a can with the title you give your film on the lid.
- **The page change is a film advance:** the claw pulls one page up and the next stops in the gate; the phone menu is a strip with a frame for each page.
- **Treatment request:** a four-step brief with a live estimate of shooting days, crew and budget.
- Works without WebGL and with reduced motion, keyboard friendly, and `?reel` plays an unattended tour for screen recording.

## Use it
Free to use under the MIT license: take the code for your own project.

    npx serve .

Open http://localhost:3000. It has no build step; three.js is bundled in `vendor/`. Mateo, his films and all contacts are fictional. Photos are from Unsplash, plaster textures from Poly Haven (CC0).

All demos: https://sifat.codes/#websites · Instagram: [@sifat.ahmed_](https://www.instagram.com/sifat.ahmed_/) · hello@sifat.email

Built by [Sifat Ahmed](https://sifat.codes), full-stack developer.
