# QA report — 1.0-pre8.11

## Automated checks

- `node --check src/main.js` — passed.
- `node --check src/assets.js` — passed.
- Chapter 1 supplies: 10 total (5 water, 5 food), unique IDs, all coordinates on walkable ground and outside the lake/canal/buildings/fences/tree-trunk collision bounds; the three roadside items sit on safe shoulders near the route.
- Shared survival state is saved in `sessionStorage`; Chapter 1 pickup flags and the two survival bars are carried into Chapter 2.
- Chapter 1 dialogues and easter-egg source files remain byte-identical to the 1.0-pre8.10 source archive.
- Original Chapter 2 audio files remain unchanged.
- 153 registered asset paths in `src/assets.js` — all exist.
- 34 audio files from the base archive — byte-identical.
- ZIP integrity test passed.

## Manual/browser verification limitation

A complete browser playthrough was not available in the build environment. Local HTTP requests returned `200 OK`, but the headless Chromium process did not finish its DOM capture within the test window, so the final visual pickup test and live gameplay verification remain unconfirmed.
