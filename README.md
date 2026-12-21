# Doruk FM

Doruk Topcu's CV as a radio dial over Ankara, in English and Turkish.

Plain HTML, CSS and JavaScript with no dependencies or build step. The site lives in `docs/`.

| To change | Edit |
| --- | --- |
| Greeting and stations | `docs/stations.js` |
| Work, education, paper, projects, skills, certificates, links | `docs/catalog.js` |
| Inner page layout and summary lines | `docs/reader.js` |
| Colours, both themes | `docs/main.css` (variables at the top) |
| Page title, description, structured data | `docs/index.html` |

Text pairs are always English first, then Turkish.

Preview: `python3 -m http.server 8000 --directory docs`

Each station has its own view, by day and by night: a window (About), a road (Engineering), the skyline (Research) and a rooftop with Ankara Kalesi on the far hill (After hours). Hacettepe is in all four. `python3 tools/scenes.py docs docs` redraws them all from the two skyline plates in `tools/` and sets them on one grid of 3px blocks in a limited palette; it needs numpy and Pillow. What moves in them is in `docs/motion.js`.

Optional single-file copy: `python3 tools/preview.py` writes `Doruk-FM.html`.

Each station plays a short lo-fi loop when the sound is on (`docs/music-*.m4a`, about 200 KB each, loaded only when that station is heard). They are cut from four CC0 (public domain) tracks by [HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/): Spring At Last, Day Jobs, Sense Of Purpose and Fire Place. File names and loop lengths are at the top of `docs/sound.js`.

On About, the arrow at the monitor leads up to the desk (`docs/desk.js`): tasks and the CV search on the laptop, a small code viewer and a taxi game (`docs/taxi.js`) on the monitor. The tasks are listed in `desk.js`; everything else there comes from `catalog.js`.

The tea on About, and the cat and the pigeons on the After hours roof, answer clicks (`docs/clicks.js`). Their sounds are synthesised in `docs/sound.js`.

Font licences are in `docs/font-licenses.txt`.
