# Часть 2, глава 3 «Майами»: спрайты и план карты

Майами в игре похож на греческий остров **[автор]**: белые дома, холмы, лестницы, много зелени и цветов. Ниже промпты для Gemini (nano banana), план карты и логика главы.

## Готово (2026-12-21, лежат в `assets/part2/miami/`)

Постройки: дома 1 этаж А, Б, В, дом 2 этажа Б, часовня, таверна, отель, мельница, маяк. Остальное: № 8–27.
Герои в летнем: Никита, Сергей, Джони (`assets/part2/characters/*_summer_*.png`; у Джони левый вид — зеркало правого).
Местные: официант, бабушка, продавец (мужчина в полосатой футболке), рыбак — `assets/part2/characters/local_*`.

Осталось (не обязательно): дом 2 этажа А, кошка 28, амфоры 29, сети 30. Ещё ждём костюмы главы 2.

## Как генерировать

1. **Прикладывайте образцы.** У каждого промпта написано, какие картинки приложить и в каком порядке. Порядок важен: в промпте написано «Image 1», «Image 2».
2. **Один объект на картинку.** Фон — сплошной розовый `#FF00FF`, его я вырежу без потерь.
3. **Качество.** Ставьте самое большое разрешение и квадрат 1:1. Делайте по 3–4 варианта каждого спрайта и присылайте лучший (или два, если не можете выбрать).
4. **Один стиль на всю главу.** Когда будет готов первый белый дом, который вам нравится, прикладывайте его вторым образцом (Image 2) ко всем остальным постройкам. Как именно — написано под домами в разделе 1.
5. **Что проверить перед отправкой:** у объекта целая тёмная обводка, нет текста и надписей, нет тени на розовом фоне, объект не обрезан краем картинки.

Промпты на английском: так Gemini точнее. Копируйте блок целиком.

## 1. Дома и постройки (делать первыми)

Прикладывать: **Image 1** — `assets/world/house_1.png`. После первого удачного дома — ещё и он, как **Image 2** (см. под вариантами двухэтажного дома).

**1. Белый дом, 1 этаж** (нужно 3 разных, варианты под блоком)
```
Image 1 is a pixel art building from my game. Draw a new building in exactly the same style, pixel size, outline thickness, shading and camera angle as image 1: top-down RPG view from above at a slight angle.
The building: a small whitewashed Greek island house, one storey, flat roof, blue wooden door, blue window shutters, a pot of red geraniums by the door.
Bright Mediterranean summer light. One object, centered, not cut off by the image edges. Solid flat magenta #FF00FF background with no shadow on it. No text, no letters, no logo.
```

Варианты: блок тот же, в строке `The building:` меняется только всё, что идёт после слов `flat roof,`.

| Вариант | Файл | Вставить после `flat roof,` |
|---|---|---|
| А | `miami_house1_a.png` | blue wooden door, blue window shutters, a pot of red geraniums by the door. |
| Б | `miami_house1_b.png` | turquoise door, small round window, pink bougainvillea over the doorway, a wooden bench by the wall. |
| В | `miami_house1_c.png` | yellow door with an arched top, two small square windows with yellow shutters, a lemon tree in a blue pot by the door. |

**2. Белый дом, 2 этажа** (нужно 2 разных, варианты под блоком)
```
Image 1 is a pixel art building from my game. Draw a new building in exactly the same style, pixel size, outline thickness, shading and camera angle as image 1: top-down RPG view from above at a slight angle.
The building: a two-storey whitewashed Greek island house with a flat roof terrace surrounded by a low white wall, a blue balcony railing and an outside stone staircase running up along the wall.
Bright Mediterranean summer light. One object, centered, not cut off by the image edges. Solid flat magenta #FF00FF background with no shadow on it. No text, no letters, no logo.
```

Варианты: в строке `The building:` меняется только всё, что идёт после слов `low white wall,`.

| Вариант | Файл | Вставить после `low white wall,` |
|---|---|---|
| А | `miami_house2_a.png` | a blue balcony railing and an outside stone staircase running up along the wall. |
| Б | `miami_house2_b.png` | a small white chimney, green wooden shutters, a grape vine over the roof terrace and a staircase on the right side. |

Чтобы весь город вышел одного стиля: после первого удачного дома прикладывайте его вторым образцом (**Image 2**) ко всем остальным постройкам и добавьте в начало промпта строку `Image 2 is another building from the same town: match its colors and level of detail.`

Для остальных построек берите тот же блок и меняйте только строку `The building:`:

| № | Что | Строка `The building:` |
|---|---|---|
| 3 | Часовня с синим куполом | a small whitewashed Greek chapel with a round deep-blue dome, a little white bell arch with one bell on top, a blue door |
| 4 | Таверна | a whitewashed Greek seaside taverna with a blue and white striped awning over a terrace with small tables and chairs |
| 5 | Отель | a three-storey white Mediterranean hotel with blue shutters, small balconies with flowers and a blank sign board |
| 6 | Мельница | a white round Cycladic windmill with a conical thatched roof and four wooden sails |
| 7 | Маяк | a small white and blue lighthouse standing on light grey rocks |
| 8 | Лоток на рынке | a market stall with a blue canvas roof and wooden crates of oranges, lemons and watermelons |

## 2. Земля и рельеф

Прикладывать: **Image 1** — `assets/world/path_tile.png` для тайлов 9–11, `assets/world/house_1.png` для 12–15.

**Тайлы (бесшовные текстуры) 9–11**
```
Image 1 is a ground texture from my pixel art game. Draw a new seamless tileable texture in exactly the same pixel art style and pixel size as image 1, seen straight from above.
The texture: <ВСТАВИТЬ ИЗ ТАБЛИЦЫ>.
The left edge must continue the right edge and the top edge must continue the bottom edge, so the tile repeats without visible seams. Fill the whole square image, no border, no background, no text.
```

| № | Что | Вставить в `The texture:` |
|---|---|---|
| 9 | Белая мостовая | whitewashed stone paving, irregular flat stones with thin light grey seams |
| 10 | Песок | warm golden beach sand with tiny pebbles |
| 11 | Море | clear turquoise Mediterranean sea water with small light ripples |

**Детали рельефа 12–15:** блок как у построек (раздел 1), но строка начинается с `The object:` вместо `The building:`.

| № | Что | Строка `The object:` |
|---|---|---|
| 12 | Подпорная стена террасы | a long low whitewashed stone retaining wall for a hillside terrace, straight horizontal segment |
| 13 | Лестница | a wide whitewashed stone staircase going up the hill, seven steps, low white side walls |
| 14 | Причал | a straight segment of a wooden pier with posts in the water |
| 15 | Скалы | a cluster of light grey coastal rocks with a little white sea foam |

## 3. Растения и мелочи

Прикладывать: **Image 1** — `assets/world/tree_1.png`.

```
Image 1 is a pixel art object from my game. Draw a new object in exactly the same style, pixel size, outline thickness, shading and camera angle as image 1: top-down RPG view from above at a slight angle.
The object: <ВСТАВИТЬ ИЗ ТАБЛИЦЫ>.
Bright Mediterranean summer light. One object, centered, not cut off by the image edges. Solid flat magenta #FF00FF background with no shadow on it. No text, no letters, no logo.
```

| № | Что | Вставить в `The object:` |
|---|---|---|
| 16 | Бугенвиллея | a bright pink bougainvillea bush climbing over a short white wall |
| 17 | Олива | an old olive tree with a twisted trunk and silver-green leaves |
| 18 | Пальма | a tall palm tree |
| 19 | Лимон в кадке | a small lemon tree in a big blue ceramic pot |
| 20 | Агава | an agave plant |
| 21 | Лаванда | a lavender bush with purple flowers |
| 22 | Цветы на ступени | three small blue flower pots with red and pink geraniums in a row |
| 23 | Пляжный зонт | a beach umbrella with white and blue stripes over a wooden sunbed |
| 24 | Лодка | a small wooden fishing boat painted blue and white, bow pointing up |
| 25 | Яхта | a white sailing yacht, bow pointing up |
| 26 | Столик кафе | a small round cafe table with two blue wooden chairs |
| 27 | Фонарь | an old black iron street lamp |
| 28 | Кошка | a ginger cat lying in the sun |
| 29 | Амфоры | two old clay amphoras |
| 30 | Рыболовные сети | a pile of fishing nets with orange floats |

## 4. Персонажи — только по фото

Персонажей не описываем текстом: всё, что на них надето, Gemini берёт с фотографии.

### Летняя одежда героев (Сергей, Никита, Джони)

Прикладывать: **Image 1** — четыре вида героя из `assets/characters/` (`<имя>_front`, `_back`, `_left`, `_right`), лучше склеенные в один ряд. **Image 2** — фото летней одежды: шорты, футболка, панама, сандалии. Подойдёт фото из магазина или с человеком.

```
Image 1 is a pixel art character sprite sheet from my game: the same character in 4 views. Image 2 is a photo of an outfit.
Dress the character from image 1 in the outfit from image 2. Copy the clothes from the photo exactly: their shapes, colors, patterns, materials and accessories. Do not invent different clothes.
Keep everything else from image 1 unchanged: face, hair, skin, head size, body proportions and height, pixel size, dark outline and shading style. The result must look like the same game character in new clothes.
Output 4 views in one row, evenly spaced, in the same order as image 1: front, back, left side, right side. Same size as in image 1. Flat solid magenta #FF00FF background with no shadow on it. No text, no labels.
```

Промпт один на троих. Для каждого героя меняются только картинки и имя файла:

| Герой | Image 1 (из `assets/characters/`) | Image 2 | Файл |
|---|---|---|---|
| Сергей | `sergey_front`, `sergey_back`, `sergey_left`, `sergey_right` | фото летней одежды для Серёги | `sergey_summer.png` |
| Никита | `nikita_front`, `nikita_back`, `nikita_left`, `nikita_right` | фото летней одежды для Никиты | `nikita_summer.png` |
| Джони | `joni_front`, `joni_back`, `joni_left`, `joni_right` | фото летней одежды для Джони | `joni_summer.png` |

Лист с четырьмя видами присылайте целиком, на отдельные виды разрежу сам.

### Местные жители (рыбак, продавщица фруктов, бабушка, официант)

Прикладывать: **Image 1** — четыре вида любого героя из `assets/characters/` (образец стиля и размера). **Image 2** — фото человека в нужном образе: рыбак в кепке и жилете, продавщица в фартуке, бабушка в чёрном платке, официант в белой рубашке.

```
Image 1 is a pixel art character sprite sheet from my game: one character in 4 views. Use it only as the reference for style, pixel size, proportions and height. Image 2 is a photo of a person.
Draw a new game character based on image 2: copy the clothes, colors, hairstyle, body type and age from the photo. Do not copy the face from the photo: give the character a simple generic face in the style of image 1.
Output 4 views in one row, evenly spaced: front, back, left side, right side. Same proportions and same height as the character in image 1, chibi top-down RPG pixel art, dark outline, soft shading. Flat solid magenta #FF00FF background with no shadow on it. No text, no labels.
```

Промпт один на всех. Image 1 всегда один и тот же (например, четыре вида `nikita_*`), меняются только фото и имя файла:

| Кто | Image 2 — какое фото найти | Файл |
|---|---|---|
| Рыбак | пожилой загорелый мужчина в кепке, рыбацком жилете и резиновых сапогах | `local_fisher.png` |
| Продавщица фруктов | женщина средних лет в цветастом платье и фартуке | `local_seller.png` |
| Бабушка | пожилая женщина в чёрном платье и чёрном платке | `local_granny.png` |
| Официант таверны | молодой мужчина в белой рубашке, чёрных брюках и длинном фартуке | `local_waiter.png` |

## План карты

Карта примерно 3000×2400 px. Снизу море, наверх — холм со старым городом. Игрок прилетает самолётом (сцена в салоне), потом попадает на причал.

- **Порт (юг).** Причал, лодки и яхты, рыбацкие сети, кошки. Отсюда начинается глава.
- **Набережная.** Таверна, фонари, пальмы, лотки рынка. Здесь официант, которому «Никита не заплатил».
- **Пляж (восток).** Песок, зонты, лежаки. Можно купаться: плавание из главы 1 части 2 уже есть.
- **Старый город (центр).** Белые дома уступами, узкие лестницы между ними, бугенвиллея на стенах, синие двери. Отель.
- **Верх холма (север).** Часовня с синим куполом, мельницы и смотровая площадка. Оттуда видно весь город и закат. Тут Серёга видит второго Никиту в толпе.
- **Оливковая роща (запад).** Тихое место, лаванда, агавы. Ночная сцена главы.
- **Маяк** на скалах у края карты, побочное задание.

Чтобы игрок восхищался:
- плавный закат (свет меняется от дня к вечеру);
- блики на море и волны у берега;
- лепестки бугенвиллеи на ветру;
- чайки над портом и кошки на ступенях;
- музыка от таверны, которая слышнее, когда подходишь ближе.

## Логика главы (по черновику `docs/PART2_STORY_DRAFT.md`)

1. Сцена в самолёте (Серёга и Джони), мини-игра с креслами.
2. Прилёт, причал. Никита встречает друзей. Дальше Tab переключает Серёгу и Никиту.
3. Странности: отменённая бронь в отеле, обиженный официант, новое сообщение «Это ещё не конец», второй Никита в толпе на смотровой.
4. Задания: вернуть деньги официанту, найти паспорт Никиты на крыше. Побочные: маяк, рыбалка, рынок, купание.
5. Ночь за Никиту: роща, сложенная одежда у моря, сообщение «Приятного отдыха». Конец главы.

## 6. Текстуры для отеля и сна «закулисье»

Бесшовные, как тайлы раздела 2. Прикладывать: **Image 1** — `assets/world/path_tile.png` (образец стиля и размера пикселя). Блок промпта тот же, что у тайлов 9–11, меняется только строка `The texture:`.

| № | Что | Файл | Вставить в `The texture:` |
|---|---|---|---|
| 31 | Ковёр коридора отеля | `miami_carpet_tile.png` | old hotel corridor carpet, dull mustard yellow with a faded small brown diamond pattern, slightly worn |
| 32 | Обои коридора | `miami_wallpaper_tile.png` | old hotel wallpaper, pale yellow with thin vertical beige stripes and a faint stained texture, seen straight on |
| 33 | Белая плитка бассейнов | `miami_pool_tile.png` | small square white ceramic pool tiles with thin light grey grout, clean and slightly glossy |
| 34 | Плитка под водой | `miami_pool_water_tile.png` | small square white pool tiles seen through clear shallow turquoise water, soft light ripples |
