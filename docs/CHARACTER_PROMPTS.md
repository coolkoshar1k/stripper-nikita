# Промпты для картинок персонажей

Промпты на английском: генераторы картинок (SpriteCook, Midjourney, DALL·E, Gemini) понимают его лучше.
У каждого героя два промпта:

- **портрет** — для окна диалога (по плечи, квадрат);
- **лист спрайтов** — четыре вида для ходьбы по карте.

## Как получить такой же стиль, как в игре

- Прикрепите образцом стиля спрайт из игры: `assets/characters/nikita_front.png`.
  В SpriteCook он уже загружен, ассет `c417e28d-9919-4f8f-b7f3-cc859d8aa511` (поле `style_asset_ids`).
- Портреты: 1:1, 512×512, фон прозрачный. Листы: 16:9, фон прозрачный, `smart_crop` выключен.
- Лица реальных людей не копируйте: описывайте внешность словами. Так картинка остаётся игровым персонажем, а не фотографией конкретного человека.
- Готовый лист положите в `assets/part2/characters/`. Нарезку по видам впишите в `P2_SHEETS` в `src/part2.js`: координаты измеряются в браузере по прозрачности, так уже сделано для Серебриты и отчимов.

Общий хвост, его стоит дописывать к каждому промпту:

> chibi top-down RPG pixel art, big head and small body, thick dark outline, soft shading, limited palette, transparent background, same proportions as the reference sprite

## Никита

Портрет:
> pixel art portrait, head and shoulders, young man about 20, very short brown buzz cut, round face, calm slightly tired look, white short-sleeve shirt with a thin dark navy tie, front view

Лист спрайтов:
> character sprite sheet, 4 views in one row evenly spaced: front, back, left side, right side. Young man with a very short brown buzz cut, white short-sleeve shirt, thin dark navy tie, black trousers, black shoes

## Сергей

Портрет:
> pixel art portrait, head and shoulders, young man about 20, short dark hair with a fringe, narrow smiling eyes, tanned skin, white short-sleeve shirt, black backpack straps on the shoulders, front view

Лист спрайтов:
> character sprite sheet, 4 views in one row evenly spaced: front, back, left side, right side. Young man with short dark hair and a fringe, tanned skin, white short-sleeve shirt, black backpack, black trousers, grey sneakers

## Папа Никиты

Портрет:
> pixel art portrait, head and shoulders, bald man about 45, thick dark brown beard, stern but kind eyes, dark grey hoodie, front view

Лист спрайтов:
> character sprite sheet, 4 views in one row evenly spaced: front, back, left side, right side. Bald man about 45 with a thick dark beard, dark grey hoodie, black trousers, dark sneakers

## Серебрита

Спрайты нарисовал автор: `assets/part2/characters/serebrita_front|back|left|right|portrait.png` (лысый, гавайская рубашка нараспашку поверх белой футболки, синие джинсы, чёрные кеды). Промпты ниже — если понадобятся новые позы.

Портрет:
> pixel art portrait, head and shoulders, bald stocky man about 40, light skin, heavy brows, serious look, open teal Hawaiian shirt with pink hibiscus flowers over a white T-shirt, front view

Лист спрайтов:
> character sprite sheet, 4 views in one row evenly spaced: front, back, left side, right side. Bald stocky man, open teal Hawaiian shirt with pink hibiscus flowers over a white T-shirt, blue jeans, black sneakers

## Отчим 1 (толстый)

Портрет:
> pixel art portrait, head and shoulders, big heavyset man about 45, short black beard, angry frown, black tracksuit jacket with white stripes, front view, dim night lighting

Лист спрайтов (ассет `fbccb43f-280e-4941-93fc-3a278a54fb20`, верхний ряд):
> character sprite sheet, 4 views in one row evenly spaced: front, back, left side, right side. Big heavyset angry man with a short black beard, black tracksuit with white stripes, holding a flashlight

## Отчим 2 (худой)

Портрет:
> pixel art portrait, head and shoulders, tall thin man about 50, thick moustache, flat cap, brown leather jacket, narrow suspicious eyes, front view, dim night lighting

Лист спрайтов (тот же ассет, нижний ряд):
> character sprite sheet, 4 views in one row evenly spaced: front, back, left side, right side. Tall thin angry man with a moustache, flat cap, brown leather jacket, dark jeans, holding a flashlight

## Третий герой (пока силуэт)

Когда автор решит, кто это, впишите внешность по тому же образцу. Пока в окне смены персонажа стоит чёрный силуэт.

## Анимация ходьбы

Если хватает кредитов SpriteCook, анимацию можно сделать из готового вида: `animate_game_art`, промпт
> walking cycle, 4 frames, same character, same view, loop

Без анимации игра покачивает спрайт при ходьбе, этого хватает.

## Часть 2, глава 2 — костюмы на фестиваль

Костюм берётся с фотографии, а не из описания. В Gemini (nano banana) прикрепите две картинки:

1. **Спрайт героя** из `assets/characters/`: четыре вида (`_front`, `_back`, `_left`, `_right`), лучше склеенные в один ряд.
2. **Фото костюма**: любая фотография настоящего костюма — банана, утеплителя из стекловаты, гангстерского образа, качка. Подойдёт картинка из поиска или своё фото.

Промпт один для всех четверых, меняется только имя файла. Фон — розовый `#FF00FF`, как у спрайтов махалли.
Готовые виды положите в `assets/part2/characters/` под именами из таблицы, игра подхватит их сама. Можно прислать лист целиком — Claude нарежет. Пока файлов нет, в игре стоит заглушка: исходный спрайт с подкраской.
Диана в бургере уже есть (`diana_burger_*.png`, спрайты автора).

| Герой | Что на фото | Файлы |
|---|---|---|
| Никита | костюм банана | `nikita_banana_front/back/left/right.png` |
| Сергей | костюм или рулоны утеплителя из стекловаты | `sergey_glasswool_front/back/left/right.png` |
| Абдугудбай | гангстерский образ: худи, цепь, кепка | `abdu_gangster_front/back/left/right.png` |
| Джони | мускулистый «гигачад» | `joni_gigachad_front/back/left/right.png` |

Промпт:
> Image 1 is a pixel art game character sprite sheet. Image 2 is a photo of an outfit. Dress the character from image 1 in the outfit from image 2. Copy the outfit from the photo: its shape, colors, materials and details. Do not invent a different costume. Keep everything else from image 1: the same face, hair, head size, body proportions, pixel size, dark outline and shading style, so the result looks like the same game sprite. Output 4 views in one row, evenly spaced, in the same order as image 1: front, back, left side, right side. Chibi top-down RPG pixel art. Flat solid magenta background #FF00FF, no shadow on the background, no text, no labels.

Для Джони к промпту добавьте одну строку, потому что у него меняется тело, а не только одежда:
> Also take the body build from image 2: broad shoulders, big chest and arms, square jaw. Keep the height of the sprite in image 1.

## Часть 2, глава 2 — трон папы (по желанию)

Сейчас трон нарисован кодом пиксель за пикселем. Чтобы заменить его картинкой, прикрепите в Gemini фото настоящего трона и спрайт папы (`assets/characters/father_front.png`) как образец стиля. Готовый PNG положите в `assets/part2/space/throne.png`, игра подхватит его сама (высота на экране около 200 px, папа садится на сиденье).

> Image 1 is a photo of a throne. Image 2 is a pixel art game sprite, use it only as the style reference. Draw the throne from image 1 as a single pixel art game object in the style of image 2: same pixel size, dark outline and shading. Copy the throne's shape, materials and details from the photo. Front view, empty throne, standing on two low marble steps. Gold and red velvet. Flat solid magenta background #FF00FF, no text, no labels.
