# Chapter 3 asset integration — 1.0-pre11

## Imported source packs
The three user-supplied ZIPs are preserved unmodified after extraction under `assets/chapter3/farm_packs/`:
- `farm-crops/` — cotton crop stages, harvest and sway frames, plus the complete crop pack.
- `orchard-vol2/` — orchard ground, trees, props and supporting assets.
- `orchard-vol3/` — apple/pear/cherry/peach trees, well, tractor and collectibles.

## Runtime use
Selected source PNGs are mirrored into `assets/chapter3/tiles/` for stable runtime paths. Chapter 3 renders cotton sway frames across the large field, orchard tree sprites, orchard ground texture, a well and tractor.

## Legacy art
The original `assets/world/classic/` folder from the supplied pre10 project is preserved (34 PNG files). The existing Classic / Mixed / Modern texture selector and asset mappings were retained.

## Joni
Chapter 3 now renders the existing four-direction idle and walk sprite set (`assets/characters/joni_*.png`) instead of the procedural rectangle figure. `joni_portrait.png` is a dedicated upper-body crop of the Joni front sprite included in pre10, and dialogue routing selects it for Joni/Jonathan speakers.
