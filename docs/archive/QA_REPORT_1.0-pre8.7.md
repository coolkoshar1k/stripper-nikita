# QA report — 1.0-pre8.7

## Source archive
Based on the user-supplied `1.288.zip` (version marker 1.0-pre8.6). Original Chapter 1 audio tracks, supplied Chapter 2 music tracks, images and story files were retained.

## Fixes
- `syncSoundForScene()` returns immediately during Chapter 2. Previously it ran every animation frame and kept requesting Chapter 1 tracks while Chapter 2 attempted to play its own music. Because the old music function created a new Audio instance on every request and cancelled only the fade callback, interrupted fades could leave old instances playing. This caused stacked tracks.
- Music now uses one persistent `Audio` element; track changes perform fade-out, source replacement, and fade-in on that element.
- Added six local ambient loops and three one-shot effects generated specifically for this project.
- Character idle breathing and walk-cycle bounce are more visible. Chapter 2 trees and field plants now have subtle sway.

## Static checks
- `node --check src/main.js` — passed.
- `node --check src/assets.js` — passed.
- Every audio path in the registry resolves to a local file.
- Audio files were checked by `ffprobe`; all are MP3, stereo, 44.1 kHz.
- ZIP integrity test passed.

## Browser QA
Headless Chromium is installed, but Playwright navigation to both `http://127.0.0.1:8899/index.html` and the local `file://` page was rejected by the environment with `net::ERR_BLOCKED_BY_ADMINISTRATOR` before the page loaded. This is an execution-environment restriction, not a game JavaScript error. A real visual/playthrough browser QA could not be completed here. The local HTTP server itself is reachable from command-line HTTP checks.
