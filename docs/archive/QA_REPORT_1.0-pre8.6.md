# QA report — 1.0-pre8.5

## Changes
- Apartment collision uses compact feet-level furniture footprints and a 7 px indoor collision radius; furniture art remains unchanged but is no longer treated as one large solid rectangle.
- Chapter 2 ambient particles: drifting leaves in the neighborhood, dust in indoor/basement scenes, and pollen over the fields.
- Reflection effects: low-contrast puddle highlights, irrigation-channel shimmer and animated window sheen.
- Tree-shaking event has a swaying silhouette visible from the third-floor landing.
- Added optional Chapter 2 soundtrack, ambience and one-shot SFX slots. Exact filenames and installation notes are in `audio/CHAPTER2_AUDIO_README.md`.
- Chapter 1 music files and its scene-music routing are retained.

## Static checks
- `node --check src/main.js` — passed.
- `node --check src/assets.js` — passed.
- All existing image / game asset paths in the registry resolve. The 15 new Chapter 2 audio paths are intentionally optional and are expected to be supplied by the user.
- Local HTTP server returned HTTP 200 for `index.html`, `src/main.js`, `src/assets.js` and `audio/CHAPTER2_AUDIO_README.md`.
- ZIP integrity test passed.

## Not verified
- Full interactive browser playthrough and subjective furniture navigation still require manual testing in a normal browser.
- Chapter 2 music / ambience playback cannot be tested until the user supplies the listed audio files.
- Visual performance of particles and reflections on the target device is not yet measured.


## Follow-up patch 1.0-pre8.6
- Added subtle idle breathing/sway to Chapter 2 actors; retained the existing four-frame walking cycles.
- Added `neighbor_door_enter_sfx.mp3` playback when entering Nikita's apartment through the third-floor door.
- Removed the room headings from both apartment interiors.
- Browser playthrough and the actual door sound remain subject to manual verification with the user's audio file.
