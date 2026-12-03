# Chapter 3 visual and fieldwork rework — 1.0-pre12

- The chapter map is now 4200 × 3000 world units.
- The cotton field is a separate fenced plot (about 1020 × 760), rather than a map-wide crop carpet.
- The main plain contains scattered trees, flowers, shrubs, paths, small houses and a separate kitchen garden.
- Joni's dacha has a pitched roof, chimney, framed windows, entrance/porch, fenced yard and bathhouse.
- Joni's existing supplied directional sprites are rendered at a larger scale.
- Plowing is no longer an instant interaction: after taking the hand plow, the player must walk across all nine rows. Each completed furrow is shown as worked ground.
- The hand-plow visual is stored at `assets/chapter3/tiles/hand_plow.png`.

## Validation
- JavaScript syntax checks are performed for project source files.
- PNG files are checked for readability.
- Archive integrity is checked after packaging.
- Full in-browser gameplay QA was not possible in this environment, so the chapter still needs a playthrough in the user's browser.
