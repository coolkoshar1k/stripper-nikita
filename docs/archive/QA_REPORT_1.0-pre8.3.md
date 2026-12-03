# QA report — 1.0-pre8.3

## Changes
- Chapter 2 inventory/story progress moved from persistent `localStorage` to tab-scoped `sessionStorage`.
- Old `pgsn-ch2-progress-v1` localStorage data is no longer read.
- Restored scene coordinates are checked against `c2Collides`; invalid coordinates use a known scene spawn.
- Tree collision uses a compact trunk footprint instead of a canopy-sized circle.

## Checks performed
- JavaScript syntax checked with `node --check`.
- Confirmed Chapter 2 save/load uses only `sessionStorage`.
- Confirmed tree collision no longer uses `t[2] * .7 + playerRadius`.
- Confirmed first-chapter source files and original assets are unchanged from the supplied pre8.2 working tree.

## Not verified
- Full interactive browser playthrough and visual collision feel still require manual testing in a normal browser.
