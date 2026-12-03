# Chapter 1 — Hunger, thirst and supplies (1.0-pre8.11)

- Chapter 1 now uses the same survival values as Chapter 2: hunger falls from full to empty in about 12 minutes, thirst in about 8 minutes.
- Ten supplies are placed along the existing map: five water bottles and five food portions. Each pickup is collected once; press `E` when close.
- Water restores 58 thirst points; food restores 48 hunger points. Pickup prompts identify the item type.
- Movement gradually slows as either bar falls, down to 45% of normal speed. When either bar reaches zero, the survival game-over screen appears.
- Hunger, thirst and Chapter 1 pickup flags are stored in `sessionStorage` and survive a page reload in the same tab. They also carry into Chapter 2; the chapter transition no longer resets the bars.
- Survival decay pauses during dialogue, intro/title screens, the swimming minigame and cinematic/ending transitions. Chapter 2 retains its existing rule: decay occurs outdoors in the neighborhood and pauses indoors / in scripted scenes.
- The first-chapter dialogue files, easter-egg definitions, original textures, music and story coordinates were not edited.
