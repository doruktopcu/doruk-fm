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

Font licences are in `docs/font-licenses.txt`.
