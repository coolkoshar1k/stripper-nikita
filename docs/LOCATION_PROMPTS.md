# Махалля: спрайты частных домов и двора (часть 2)

Карты строятся по OpenStreetMap вокруг точек автора (см. «Координаты» внизу). Почти все дома там частные,
а в игре есть только деревенские дома из части 1. Этот файл — промпты для недостающих спрайтов.

## Где генерировать бесплатно
- **Gemini** (gemini.google.com) или **Google AI Studio** (aistudio.google.com, модель Gemini 2.5 Flash Image —
  это и есть «nano banana»). Нужен только Google-аккаунт, есть дневной лимит.
- Запасной вариант — Bing Image Creator (bing.com/create), тоже бесплатно с аккаунтом Microsoft.

## Как генерировать, чтобы спрайты встали в игру
1. Прикрепите образец стиля: `assets/world/house_1.png` (вид сверху, как дома в части 1).
   Для деревьев и мелочей — ещё `assets/world/tree_1.png`.
2. Один объект на картинку. Сетка из нескольких объектов у Gemini получается неровной.
3. Фон — сплошной ярко-розовый `#FF00FF`. Прозрачный фон Gemini не делает, а чёрный сливается с обводкой.
   Розовый я вырежу без потерь.
4. Присылайте как есть, большими: обрежу, уменьшу и подгоню масштаб сам.

Хвост к каждому промпту:

> top-down RPG pixel art, view from above at a slight angle like the reference image, thick dark outline,
> soft shading, limited palette, single object centered, solid flat magenta #FF00FF background, no shadow on the background, no text

## Что нужно (по важности)

**1. Частные дома, вид сверху на крышу** (3–4 разных, двор при доме — отдельно):
> single-storey Uzbek private house seen from above, hip roof of green corrugated metal sheets, short chimney, satellite dish, rectangular plan

Варианты: `roof of red-brown corrugated metal`, `flat roof with grey roofing felt and a water tank`, `L-shaped plan, blue metal roof`.

**2. Ворота и стена двора:**
> straight courtyard wall segment, plastered and painted beige, seen from above at a slight angle, about 6 times longer than tall

> double metal gate of an Uzbek courtyard, painted blue, with a small door in one leaf, closed, front view at a slight angle from above

**3. Жёлтая газовая труба вдоль забора** (как на фото двора):
> long horizontal yellow gas pipe on short metal supports, running along a wall, seen from above at a slight angle

**4. Виноградник над двором (сури / ишком):**
> grapevine trellis over a courtyard, seen from above: green leaves and bunches of dark grapes on a metal frame, square

**5. Топчан:**
> traditional Uzbek wooden platform bed (tapchan) with red patterned blanket and a low table with a teapot, seen from above

**6. Деревья:**
> big plane tree (chinar) crown seen from above, dense dark green leaves, round
> apricot tree with orange fruits, seen from above

**7. Машины, вид сверху** (как во дворе на фото):
> grey modern compact sedan seen from above, parked, pixel art
> old white Soviet sedan (Volga style) seen from above, parked

**8. Арка** (фото с номерами 10/1, 10/2; это не подземный переход, а проход-арка):
> pedestrian arch passage through a low grassy embankment: square portal of concrete painted peach color, flat top, short sloped side walls, dirt path going through, seen from the front at a slight angle from above

Уже сделано (лежит в `assets/part2/mahalla/`): дома, руины, двухэтажки, стены и заборы, пять видов ворот, газовая труба, чинара, абрикос, машины, топчан, виноградник, плющ, трава и сорняки. Не хватает: арка, ташкентская остановка, магазин или киоск махалли.

## Координаты
| Место | Координаты | Где в игре |
|---|---|---|
| Улица у большой дороги (фото: кольцо, переход, склон с кипарисами) | 41.338407, 69.384910 и 41.338419, 69.385568 | часть 2, глава 1: остановка автобуса |
| Дом и двор Никиты | адрес в `.claude/places.md` | часть 2, глава 1 |
| Другой двор | адрес в `.claude/places.md` | часть 2, глава 2 |

Данные карты: OpenStreetMap (© участники OpenStreetMap), скачаны через api.openstreetmap.org.

## Ещё деревья
Один объект на картинку, вид сверху под небольшим углом, как у чинары и абрикоса, ствол внизу по центру.
> mulberry tree (tut) with dark green leaves and small white and purple berries, wide round crown, thick crooked trunk
> tall narrow pyramidal poplar tree, dense upright crown, thin trunk
> walnut tree with a big spreading crown of light green leaves, grey trunk
> pomegranate shrub with glossy leaves and red fruits and a few orange flowers
> weeping willow tree with long hanging branches, for the bank of an irrigation ditch
> young cherry tree with small red cherries, slim trunk
> quince tree with yellow fruits, low wide crown

## Машины (вид строго сверху, капот вверх)
Один объект на картинку, как «Волга» и седан.
> white Chevrolet Nexia style compact sedan seen from directly above, parked
> silver Chevrolet Cobalt style sedan seen from directly above
> small white Daewoo Damas style microvan seen from directly above
> tiny yellow-green Daewoo Matiz style hatchback seen from directly above
> old red Lada 2107 style boxy sedan seen from directly above
> small white Labo style pickup truck with an open cargo bed seen from directly above
> yellow taxi sedan with a checkered sign on the roof seen from directly above
> police car, white with blue stripes and a light bar, seen from directly above

## Ещё для махалли
> irrigation ditch (aryk) segment along a road: narrow concrete channel with water, seen from above, horizontal, tileable
> small corner shop of a mahalla: one-storey building with a big window, a hand-painted sign without letters and a fridge with drinks by the door, front view at a slight angle

## Трава (новая бесшовная текстура, для всех глав)

Сейчас трава `assets/world/grass_tile.png` даёт заметную клетку. Приложите её как **Image 1** (образец стиля), разрешение самое большое, квадрат 1:1.

> Image 1 is a grass ground texture from my pixel art game. Draw a new seamless tileable grass texture in exactly the same pixel art style, pixel size and palette as image 1, seen straight from above. Natural, uneven lawn: several shades of green mixed in small irregular clumps, a few tiny lighter blades and darker patches spread evenly across the whole tile, no single large shape, no flowers, no stones, no paths. The left edge must continue the right edge and the top edge must continue the bottom edge so the tile repeats with no visible seams or grid. Fill the whole square, no border, no background, no text.

Сделайте 3–4 варианта и пришлите лучший: проверю стыки, повторив тайл 4×4.
