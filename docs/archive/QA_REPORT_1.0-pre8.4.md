# QA report — 1.0-pre8.4

## Changes
- Rebuilt both Chapter 2 apartments with consistent wall/floor layers and corrected sprite source rectangles/aspect ratios for the kitchen, fridge, bed, wardrobe, sofa and table.
- Replaced the incorrect decorative floor crop with the wooden floor tile and arranged furniture in distinct kitchen, living-room and bedroom zones.
- Adjusted the main furniture collision rectangles to match the newly drawn furniture and moved seating away from the Chapter 2 apartment entry positions.
- Moved Abdu's Chapter 2 meeting point to `(1690, 1080)`, outside the declared building/shop footprints and away from the full generated tree-trunk set. Both the first arrival and resumed `fieldMeet` session call the same placement helper.
- Chapter 2 script dialogues use one `Speaker: line` per line and enter the same dialogue queue, portrait area, next-line controls and panel used by Chapter 1. Chapter 1 dialogue/easter-egg data files were not edited.
- The military-door interaction now shows a circular peephole cutaway before the dialogue. Two uniformed pixel-art guards are drawn and animated; the first knocks and the second shifts/checks a folder. The dialogue appears after the short visual beat.

## Automated checks
- `node --check` passed for `src/main.js`, `src/assets.js`, `chapters/chapter1/dialogues.js`, and `chapters/chapter2/dialogues.js`.
- 27 literal Chapter 2 atlas crop calls were checked against the dimensions of all 9 interior PNG atlases; none exceed source bounds.
- All non-empty Chapter 2 script dialogue lines were checked for a non-empty speaker label and the `Speaker: text` structure.
- The Chapter 1 dialogue and easter-egg source files match the preceding 1.0-pre8.3 archive byte-for-byte.
- Abdu's meeting coordinate was checked against all fixed and generated tree trunks plus the declared building/shop footprints.
- A local Python HTTP server returned HTTP 200 for `index.html`, `src/main.js`, and `chapters/chapter2/dialogues.js`.

## Not verified
- Chromium/Playwright navigation in this environment is blocked with `ERR_BLOCKED_BY_ADMINISTRATOR`, so a full rendered browser playthrough and visual inspection could not be completed here.
- Door approach feel, actor visibility in the user's browser, and dialogue timing still need final manual playtesting.

## Assets and licensing
- No new third-party pack was added. Existing bundled Bitglow Pixel Interior LRK/BR assets and original project assets are reused. No new standalone PNG assets were created.
