# Музыка из открытых источников

Обе лицензии CC0 (общественное достояние): упоминание автора не обязательно, но оставлено из уважения.

| Файл | Трек | Автор | Источник |
|---|---|---|---|
| `ch5_boss.mp3` | Dark Forces (Loop) — бой с тенью (хорошая концовка) | Pro Sensory | https://opengameart.org/content/dark-forcesloop |
| `ch5_bad_boss.ogg` | Final Stand, phase 1.3 — бой с отцом, фаза 1 | (страница «Final Stand») | https://opengameart.org/content/final-stand-0 |
| `ch5_bad_boss_2.ogg` | Final Stand, phase 2.2 heavy drums — фаза 2 | | там же |
| `ch5_bad_boss_3.ogg` | Final Stand, phase 4.1 final — фаза 3 | | там же |
| `ch5_bad_talk.ogg` | Final Stand, phase 3.3 piano — разговоры между фазами | | там же |

Песня в конце плохой концовки (`ch5_bad_song.mp3` или `.ogg`) и звук закрытия двери (`ch5_door_close.mp3` или `.ogg`) — выбирает автор игры.
Чтобы заменить любой трек, положите свой файл с тем же именем.

## Набор «Мои оригинальные треки», главы 3–6 (CC0, OpenGameArt)

В меню → «Звук» → «Набор музыки». «Альтернативный набор» в главах 3–6 оставляет прежние треки.

| Файл | Где звучит | Трек | Автор | Источник |
|---|---|---|---|---|
| `birds_ambience.mp3` (уже был в игре) | поля и дача (гл. 3), дача (гл. 5), финальная глава | звуки природы вместо музыки: птицы | — | см. docs/CREDITS_AND_LICENSES.md |
| `new_pool_music.mp3` | бассейн и раздевалка (гл. 4) | «Бутырка — Запахло весной» (Gachi Remix) | ремикс: datezrealboi (YouTube); оригинал — группа «Бутырка» | прислал автор игры. **Не свободная лицензия**: ремикс чужой песни, права у авторов. Для публичного репозитория лучше получить разрешение или заменить. Сгенерированный вариант можно вернуть: `node tools/make-pool-ambience.js` и путь `audio/new_pool_ambience.wav` в `src/assets.js` |
| `new_fields_ambience.mp3` | поля и сад соседа (гл. 3) | звук поля | прислал автор игры; похоже на превью с freesound.org (звук №135472) — проверьте лицензию на https://freesound.org и укажите автора, если она этого требует | — |
| `new_ch2_apartment.ogg` | квартира Сергея (гл. 4–5), подъезд в плохой концовке | A Place I Call Home (JRPG Pack 4 Calm) | Juhani Junkala (SubspaceAudio) | https://opengameart.org/content/jrpg-pack-4-calm |
| `new_ch2_neighborhood.ogg` | улица у бассейна (гл. 4) | My Street | congusbongus | https://opengameart.org/content/my-street |
| `new_ch4_dream.ogg` | сон (гл. 4), путь Никиты и автобус (плохая концовка) | Dark Cavern Ambient (loop) | Paul Wortmann | https://opengameart.org/content/dark-cavern-ambient |
| `new_ch2_basement.ogg` | подъезд и подвал (гл. 5) | Dungeon Ambience | yd | https://opengameart.org/content/dungeon-ambience |

Чтобы заменить трек — положите свой файл с тем же именем (или поменяйте путь в `src/assets.js`).
