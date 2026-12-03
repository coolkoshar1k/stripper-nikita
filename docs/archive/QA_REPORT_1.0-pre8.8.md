# QA report — 1.0-pre8.8

## Project basis
- Based on the supplied `1.300.zip` project tree.
- Original user music and ambience files are kept in place; no original audio file was overwritten.

## Changes
- Sound settings include a Chapter 2 audio set selector: original tracks or alternative tracks.
- The selected pack is stored with existing sound preferences and can be changed during play.
- Alternative procedural soundtrack loops were added for neighborhood, apartment, basement, skeleton, military, fields and fields arrival.
- Alternative ambience replaces broad white noise with differentiated layers (low refrigerator hum, muffled traffic, sparse clock/pipe ticks) in apartment; similar tailored beds are used for outdoor/stairwell/basement/fields.
- Deterministic tree placement increased from 65 to 87 placed anchors (+22); filters keep main streets, vertical roads, building/shop clearance and key story locations unobstructed.
- Added flower beds, plant clusters, path strokes and grass verges.

## Static validation
- `node --check src/main.js` — passed.
- `node --check src/assets.js` — passed.
- All referenced local assets checked; new alternative MP3 files exist.
- MP3 streams decoded by FFmpeg without errors.
- Original 1.300 audio tracks were compared against the input archive and remain byte-identical.
- ZIP integrity test passed.
- Local HTTP checks for HTML, JS, CSS and representative audio files returned HTTP 200.

## Limitations
- The newly created alternative tracks/ambiences are procedural compositions and sound design, not third-party recordings downloaded from the web.
- CC0 external sound/music resources were researched and documented in `docs/ONLINE_AUDIO_REFERENCES.md`, but the build environment could not retrieve their direct media files, so they are not falsely represented as bundled.
- Full browser playthrough was not completed; browser launch is blocked by the execution environment. Static and HTTP validations are not a substitute for in-game visual/audio testing.
