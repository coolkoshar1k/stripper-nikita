# Chapter 3 interiors, night scene and lagoon — 1.0-pre13

## Changes
- Added a separate walkable dacha interior, using the same room construction and interior atlas assets as Chapter 2.
- Added furniture zones: kitchen counter and table, bedroom beds, wardrobe, lamps, and a clear exit door back to the yard.
- Added a fade-to-black transition when entering/leaving the dacha and when Sergey goes to sleep.
- The midnight knock now happens after the sleep sequence, not while the player is still exploring the yard.
- Replaced the flat oval pond with a lake-water texture, a stone shoreline, and reed beds using existing project assets.
- Replaced the floating oval at the window with a rectangular window-inspection scene. The figure outside is rendered from Nikita's actual character sprite with a black silhouette filter.
- The player must inspect the window and then open it to reveal Nikita and start the existing dialogue.

## Assets reused
- Chapter 2 interior atlases: floors/walls, kitchen, living room, beds, wardrobe and decorations.
- Chapter 1 world assets: lake water, reeds and stone clusters.
- Chapter 3 farm pack: farmhouse wall, roof and window tiles.

## Validation
- JavaScript syntax checked with Node for all source and chapter scripts.
- PNG assets checked for readability.
- ZIP integrity checked after packaging.
- Full browser playthrough was not available in this environment; the new scene transitions and interactions still need an in-game test.
