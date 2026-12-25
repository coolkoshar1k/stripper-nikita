## 1.0-pre9.5 — исправлен запуск третьей главы

- Объявлены отсутствовавшие данные точек хлопка, фруктовых деревьев и секретных мест.
- Объявлены состояния найденных секретов, собранных фруктов/хлопка и патруля хозяина сада.
- Исправлена ошибка ReferenceError в строгом режиме JavaScript, из-за которой `c3Start()` прерывался, а первая отрисовка третьей главы останавливала цикл кадров.
- Добавлен локальный smoke-тест: запуск `c3Start()`, первая отрисовка `c3Draw()` и обновление подсказки проходят без исключений.

## 1.0-pre9.4 — парольный выбор главы

- Добавлено секретное окно прямого запуска глав с паролем `nikita_praym`.
- После ввода пароля можно выбрать главу 1, 2 или 3 и начать её напрямую, без прохождения предыдущих глав.
- При прямом запуске главы 2 и 3 временные данные прохождения очищаются, чтобы тестовый старт начинался с безопасной стартовой точки.
- Обычная кнопка «Начать поездку» и последовательное прохождение не изменены.
- Это локальный режим разработчика: пароль проверяется на стороне клиента и не является защитой от просмотра исходного кода.

## 1.0-pre8.10 — Chapter 2 audio sets and greener neighborhood

- Added an in-game Chapter 2 audio-set selector: original user tracks or an alternative soundtrack/ambience set. The choice is saved with audio settings and can be changed at any time.
- Original `ch2_*.mp3` and original ambience files remain untouched.
- Added separate alternative `alt_ch2_*.mp3` soundtrack tracks and alternative ambience files. These are original procedural compositions/sound designs, not downloaded recordings.
- Replaced the default apartment ambience when using the alternative set with a quieter designed room tone (fridge hum, muffled window traffic and sparse room/pipe ticks) rather than broadband white noise.
- Expanded the courtyard from 65 to 87 placed tree anchors (+22), with road, building, shop and story-point clearance, more flower beds / plants, and a wider network of dirt footpaths through lawns.
## 1.0-pre8.7 — audio routing and animation polish

- Fixed the Chapter 1 per-frame music sync from overriding Chapter 2 tracks; Chapter 2 now owns its soundtrack routing.
- Replaced overlapping crossfade Audio instances with one reusable music player that fades out, switches source, and fades in. This prevents old theme instances from remaining audible after rapid changes.
- Added six original local ambience loops (city, birds, stairwell, apartment, basement and field wind) and three original one-shot SFX (Uncle Stepa reveal, tree shake and Nikita apartment door). Optional CC0 / CC-BY-SA natural-recording references are documented in `docs/SOUND_SOURCES.md`.
- Chapter 2 music files from the user's uploaded 1.288.zip are preserved unchanged.
- Increased the readability of character idle and walk animation and added subtle Chapter 2 tree/grass sway.
- The short fields-arrival cue is non-looping and returns to the regular fields theme when its transition ends.

## 1.0-pre8.5 — furniture collision, ambience, particles and audio hooks

- Apartment collision changed to small feet-level furniture footprints; decorative upper sprite bounds and rugs no longer trap Sergey.
- Added Chapter 2 particle ambience (dust, drifting leaves, field pollen) and subtle puddle / irrigation reflections.
- Added animated window sheen and a visible tree-sway cue during the morning tree-shaking event.
- Added chapter-specific music, ambience and one-shot SFX slots with exact user-supplied filenames documented in `audio/CHAPTER2_AUDIO_README.md`.
- Added scene-aware ambience for neighborhood, stairwell, apartment, basement and fields; Chapter 1 music registry and original tracks remain unchanged.
- Added event hooks for Uncle Stepa reveal, tree shaking, skeleton encounter, military peephole scene and arrival at the fields.

## 1.0-pre8.4 — apartment interiors, Abdu placement and peephole scene

- Reworked both Chapter 2 apartment interiors with a consistent cutaway room layout and corrected atlas source rectangles/aspect ratios (full kitchen counter, fridge, bed, wardrobe, sofa and table sprites).
- Replaced the incorrect decorative floor atlas crop with the actual wooden floor tile; added readable wall/floor separation, window, wall art and better furniture grouping.
- Moved Abdu's Chapter 2 meeting spawn to a verified open pavement location outside building/shop footprints and away from tree trunks; both first entry and resumed field-meet state use the same placement helper.
- Unified Chapter 1 and Chapter 2 dialogue startup through one shared dialogue queue/panel flow while retaining the `Name: line` text-file format.
- The military-door interaction now shows a dedicated peephole cutscene first. Two pixel-art uniformed visitors animate (one knocks, the other shifts and checks a folder); the military dialogue appears after the visual beat and stays over the peephole view.

## 1.0-pre8.3 — session saves and tree collision fix

- Chapter 2 progress and inventory now use `sessionStorage`, not `localStorage`: they survive scene changes and page reloads in the same tab, but are cleared when the browser session is closed.
- Legacy persistent Chapter 2 saves are ignored, preventing stale window/building coordinates from being restored.
- Restored player coordinates are checked against the active scene's collision map; invalid positions fall back to a safe scene spawn.
- Tree collision now uses a compact trunk/base hitbox. Canopies no longer block movement, and nearby tree crowns no longer suppress trunk collision based on oversized overlap bounds.

# Changelog

## 1.0-pre8.11 — Chapter 1 survival system
- Added Chapter 1 hunger and thirst, using the same 12-minute hunger and 8-minute thirst drain rates as Chapter 2.
- Added ten one-time food and water pickups across the existing village, lake approach and irrigation-channel route, with proximity prompts and pixel-art item sprites.
- Low hunger or thirst slows movement; reaching zero opens the shared survival game-over screen.
- Hunger, thirst and Chapter 1 pickup state persist across reloads in the current tab and carry forward into Chapter 2 instead of resetting at the chapter transition.
- Survival decay pauses during dialogue, title/intro screens, the swim sequence and ending/cinematic transitions.
- Existing Chapter 1 dialogue, easter-egg data, story triggers and original assets remain unchanged.

## 1.0-pre8.2 — полировка подъезда и третьего этажа
- Исправлена геометрия подъездной лестницы: две лестничные секции Bitglow помещены в отдельный проём с площадкой, нижний марш оформлен перспективными ступенями и поручнями вместо плоской полосы.
- Плитка подъезда и третьего этажа заменена на квадратный терраццо-пол с ровной сеткой швов и мелкими вкраплениями; рисунок больше не имитирует кирпичную кладку.
- На третьем этаже оформлены отдельная ближняя стеновая полоса и передняя площадка, чтобы Сергей при появлении в точке (150, 455) стоял на полу, а не на текстуре стены.
- Двери третьего этажа приведены к целочисленному масштабу 2x от исходных 32×48 пикселей атласа; сохранены исходные центры дверей и сюжетные точки взаимодействия.
- Цветные поля финальной сцены сохранены: зелёные и золотистые ряды культур, грунтовая дорога и растительность остаются частью главы 2.
- Новый пак не требуется: использованы уже подключённые Bitglow Pixel Interior LRK v1.1 и существующие природные текстуры проекта.
- Изменения по-прежнему ограничены визуальными функциями главы 2, метаданными сборки и исправленной точкой появления из окна. Первая глава не изменялась.

## 1.0-pre8.1 — подъезд, третий этаж и выход через окно
- Исправлена точка появления Сергея после выхода из окна: он больше не появляется внутри фасада соседнего девятиэтажного дома; новая точка находится на свободном участке перед домом.
- Полностью переработана отрисовка подъезда: состаренная штукатурка, нижняя окрашенная панель, плиточный пол, лестничные пролёты из атласа Bitglow, почтовые ящики, щитки, объявления, трубы и освещение.
- Переработан третий этаж: две стены коридора, отдельный слой терраццо-пола, квартиры с дверями из Bitglow atlas, таблички, коврики, почтовые ящики, радиатор и пожарный шкаф.
- Сохранены исходные координаты входов, дверей, лестницы, переходов и сюжетных триггеров.
- Поля в финальной сцене получили цветные сельскохозяйственные участки, зелёные/золотистые ряды растений и грунтовую дорогу вместо серого blockout.
- Внешний пак не добавлялся: для лестниц и дверей используется уже включённый Bitglow PixelInterior v1.1; остальные элементы нарисованы средствами Canvas.
- Изменения ограничены визуальными функциями главы 2 и координатой перехода из окна. Глава 1 и её исходные ресурсы не изменялись.

## 1.0-pre7 — polish of Chapter 2 neighborhood
- Increased the visible height and width of apartment-building facades while retaining the original building footprints, entrances and story coordinates.
- Re-anchored facade bottoms, plinths, entrance doors and collision rectangles to one consistent ground baseline; corrected doors on buildings that previously had the north-side flag.
- Removed the decorative pale outline around apartment blocks.
- Rebuilt shop facades as coherent storefronts with one mounted sign, a single striped awning, display windows, goods silhouettes and an entrance door; moved the product shop out of the neighbouring building footprint and kept it off the roadway.
- Added more courtyard trees, shrubs, grass tufts, wildflowers, planted beds and worn pedestrian paths. Plant placement avoids building facades, shop fronts, doors and roads.
- Chapter 2 dialogue now uses the same portrait-left dialogue window as Chapter 1 instead of hiding the portrait in placeholder conversations.
- Added optional examination descriptions for trees and flowerbeds and short ambient conversations with courtyard residents.
- Chapter 1 scenes, asset files, dialogue files, easter eggs and story coordinates were not edited.

## 1.0-pre5 — Chapter 2 visual and interaction pass
- Increased Chapter 2 apartment-building facade scale while preserving building anchors and story entrance coordinates.
- Removed floating building/floor/shop labels; added compact physical shop signboards.
- Rebuilt residential entrance and interior doors with visible frames, panels, thresholds and handles.
- Added a dedicated pixel-art skeleton sprite and separate dialogue portrait (sunglasses, Hawaiian shirt).
- Increased Sergey movement speed after drinking the bottle.
- Added Undertale-style environmental inspection text for selected Chapter 2 objects and fixtures.
- Chapter 1 files and gameplay remain untouched.
- Apartment interior tileset integration is pending user-provided assets.

## 1.0-pre4 — визуальная интеграция главы 2
- В город главы 2 подключены фасады панельных домов и выбранные уличные спрайты из бесплатного CUTE SOVIET PIXEL PACK v1.1 от RedTramway.
- Фасадный спрайт двухцветного девятиэтажного дома нарезан на два PNG без потери прозрачности.
- Отрисовка жилых блоков разделена на теневой/крышный слой и фасадный слой; окна больше не рисуются на горизонтальной плоскости крыши.
- Отрисовка домов, деревьев, скамеек, NPC и Сергея упорядочена по глубине; деревья, перекрывающие фасады, пропускаются и не создают невидимых коллизий.
- Переключение классического/смешанного/обновлённого стилей распространено на деревья главы 2.
- Подвал оформлен отдельными бетонными, трубными, вентиляционными, электрическими и осветительными PNG-текстурами, созданными для проекта; сохранены дверь, скелет, вход и сюжетный переход.
- Исправлено столкновение с металлической дверью подвала; существующие границы и крупные объекты не удалены.
- Первая глава, её ресурсы, персонажи, красная Нива, диалоги, пасхалки и сюжетные переходы в этом обновлении не редактировались.
- Бесплатные лицензии RedTramway и reodesuxz задокументированы; платный набор Backrooms Liminal Interiors не использовался.

# Changelog

## 1.0-pre8.2 — полировка подъезда и третьего этажа
- Исправлена геометрия подъездной лестницы: две лестничные секции Bitglow помещены в отдельный проём с площадкой, нижний марш оформлен перспективными ступенями и поручнями вместо плоской полосы.
- Плитка подъезда и третьего этажа заменена на квадратный терраццо-пол с ровной сеткой швов и мелкими вкраплениями; рисунок больше не имитирует кирпичную кладку.
- На третьем этаже оформлены отдельная ближняя стеновая полоса и передняя площадка, чтобы Сергей при появлении в точке (150, 455) стоял на полу, а не на текстуре стены.
- Двери третьего этажа приведены к целочисленному масштабу 2x от исходных 32×48 пикселей атласа; сохранены исходные центры дверей и сюжетные точки взаимодействия.
- Цветные поля финальной сцены сохранены: зелёные и золотистые ряды культур, грунтовая дорога и растительность остаются частью главы 2.
- Новый пак не требуется: использованы уже подключённые Bitglow Pixel Interior LRK v1.1 и существующие природные текстуры проекта.
- Изменения по-прежнему ограничены визуальными функциями главы 2, метаданными сборки и исправленной точкой появления из окна. Первая глава не изменялась.

## 1.0-pre2 — импорт выбранных наборов окружения
- Импортированы игровые текстуры из *Free Pixel Top-down Forest and Village Tileset (16×16)*: земля, трава, дорожки, вода, деревья, кусты, цветы, камни, камыш, мост, заборы и декор первой главы.
- Сохранены исходные дома первой главы (`roof_1`–`roof_3`), герои, красная Нива, сюжетные координаты, диалоги и пасхалки.
- Импортированы городские текстуры из *Free Pixel Top-down Town Tileset (16×16)*: дорожное покрытие, тротуары, городские стены, окна, двери, козырьки магазинов, скамейки, деревья, фонари, урны и клумбы.
- Визуально обновлены улицы, дворы, жилые фасады и магазины второй главы; координаты домов, подъездов и сюжетных точек не менялись.
- Созданы игровые составные спрайты остановки, бельевой верёвки и водяного насоса из элементов выбранного художественного набора.
- Исходные архивы сторонних наборов не включены в проект; включены только подготовленные для игры текстуры. Лицензии и страницы авторов указаны в `docs/CREDITS_AND_LICENSES.md`.
- Пак специализированных советских фасадов и Backrooms для подвальной сцены в этом обновлении отсутствует: соответствующие архивы ещё не предоставлены, поэтому подвальная сцена осталась прежней.

## 0.9.1 — восстановлены пасхалки первой главы
- Возвращено получение конфигурации из `chapters/chapter1/easter-eggs.js` в игровом runtime.
- Восстановлены отрисовка и размещение голубых тонких шорт за ближайшим к озеру деревом.
- Восстановлены отрисовка и размещение ирискового пирога с пластырем на мосту у арыка.
- Обе пасхалки добавлены в осматриваемые объекты: рядом появляется подсказка `E`, при осмотре показывается авторское описание.
- Остальные сцены, игровые координаты, персонажи, механики и ресурсы не менялись.

## 0.9 — модульная упаковка текущей альфа-сборки
- Перенесены актуальные сцены и механики из сборки 0.8 в структуру проекта 0.9.
- Вынесены CSS, HTML, карта ресурсов и исходные диалоги в отдельные файлы.
- Удалено дублирование Base64-изображений и аудио из игрового runtime; используются исходные файлы ресурсов.
- Содержимое игровых сцен и механики не перерабатывались.


## 0.8 — структурная миграция

- HTML-разметка вынесена в `index.html`.
- Стили вынесены в `styles/game.css`.
- Игровая логика вынесена в `src/main.js`.
- Встроенные base64-ресурсы вынесены в `assets/` и `audio/`.
- Диалоги первой главы вынесены в `chapters/chapter1/dialogues.js`.
- Пасхалки первой главы вынесены в `chapters/chapter1/easter-eggs.js` и добавлены как осматриваемые игровые объекты.
- Добавлены голубые тонкие шорты за ближайшим к озеру деревом и ирисковый пирог с пластырем на мосту у арыка.
- Сюжет второй главы сохранён в `chapters/chapter2/story-outline.md` без преждевременной интеграции.
- Название игры оставлено как заполняемый placeholder до получения официального названия от автора.


## Ранний прототип главы 2

- `chapters/chapter2/alpha.js` сохранён как вспомогательный визуальный блок-аут.
- В текущей сборке его отдельная сцена не запускается: активный игровой сценарий главы 2 находится в `src/main.js`.

## 1.0 preview build (visual/gameplay pass)
- Expanded free-roam bounds in both chapters while preserving the established story landmarks and route.
- Added additional benches, trees, shrubs, grass, wildflowers, reeds, sunflowers, mushrooms, and stones.
- Added four-frame walking cycles for Sergey, Nikita, and Abdu using the existing character art; swimming animation remains separate.
- Added more city blocks, benches, NPCs, planters, and courtyard greenery in Chapter 2.
- The previously selected third-party tileset archives were not present in the uploaded project, so this build adds original supplementary nature art rather than claiming those external packs have been imported.


## 1.0-pre1 — расширение мира и анимация
- Размер исследуемого мира главы 1 увеличен до 3600×2600; главы 2 — до 3500×2450.
- Добавлены боковые тропинки, лесные поляны и дополнительные зоны свободного исследования; ключевые места сюжета не перемещались.
- Добавлены дополнительные скамейки в кишлаке и городском районе, а также кусты, высокая трава, цветы, подсолнухи, камыш, грибы, камни, опавшие листья и клумбы.
- Расширена городская планировка второй главы: дополнительные пяти- и девятиэтажные дома, магазины, деревья, скамейки и жители.
- Созданы 48 четырёхкадровых кадров ходьбы для Сергея, Никиты и Абду на основе уже используемых спрайтов.
- Тени сдвинуты к уровню ступней, чтобы персонажи визуально стояли на земле, а не парили над ней.
- Полная замена базовых текстур из ранее выбранных внешних наборов пока не выполнена: исходные архивы не были приложены.

## 1.0-pre3 — переключаемые текстуры
- Добавлен выбор визуальной темы прямо из главного меню и HUD.
- Доступны классический стиль 0.9, смешанный стиль (новые покрытия + оригинальные деревья/кусты, выбран по умолчанию) и полный стиль 1.0.
- Оригинальные текстуры 0.9 сохранены отдельным набором в `assets/world/classic/`.
- Выбор темы запоминается в браузере и применяется без перезапуска игры.
- Меню выбора доступно с титульного экрана и из HUD во время игры.
- Исправлено состояние панели выбора тем, чтобы она корректно открывалась и закрывалась с клавиатуры и кнопок.
- Сцены, маршруты, диалоги, персонажи и пасхалки не менялись.

## 1.0-pre6 — 2026-11-28
- Integrated Bitglow PixelInterior LRK and Bedroom atlases into Chapter 2 apartment scenes.
- Added interior furnishing/floor/wall sprite rendering for Sergey’s and the neighbour’s apartments.
- Preserved Chapter 1 and existing Chapter 2 story coordinates and scene transitions.

## 1.0-pre8 — Chapter 2 gameplay and apartment pass
- Added a Chapter 2 inventory opened with I and closed with I/ESC; item slots show names and descriptions, and the item model reserves a future `usable` flag without adding unrequested story uses.
- Bottle pickup now creates one unique inventory entry; a separate optional apartment easter-egg badge can be collected. Duplicate pickups are rejected.
- Chapter 2 inventory, unique pickups, bottle state and story flags are stored in a versioned localStorage save record and restored when Chapter 2 is entered again.
- Kept the bottle speed modifier persistent for the Chapter 2 stage; it is no longer time-limited and survives scene changes/reloading.
- Expanded the apartment and neighbour room using the supplied Bitglow furniture, bedroom, wardrobe and wall/floor atlas textures, with separate room/floor/wall/furniture draw passes.
- Widened the apartment window interaction reach and adjusted the apartment boundary so the window remains reachable.
- Added a fade transition to toast notifications.
- Chapter 1 source files and gameplay code paths were not intentionally changed.
- Chapter 2 story cards now fade in/out over 700 ms with a dimmed background; the central notification remains non-blocking beyond its existing story pause.


## 1.0-pre8.10 — Chapter 2 survival and poster easter egg

- Added hunger and thirst meters to the Chapter 2 neighborhood. Hunger lasts about 12 minutes and thirst about 8 minutes from full.
- Added 10 one-time food/water pickups across the neighborhood. E collects them; supplies restore the corresponding meter.
- Low survival values slow Sergey down; reaching zero ends the run and offers a restart.
- Survival values and collected supplies persist through scene changes and page reloads in the same browser tab/session. Timers pause indoors, during dialogue, inventory, sleep and cinematic transitions.
- Added an interactive framed poster easter egg on the north-east five-storey building. Drop your image at `assets/chapter2/easter_eggs/user_poster.png`; the frame automatically uses it.
- Chapter 1 dialogue and gameplay files remain untouched.


## Обновление 1.0-pre9 — первая интеграция главы 3
- Добавлена играбельная глава 3 с полями, заданиями, заводью, дачей, ночной сценой с Никитой, утренним сбором фруктов и автобусным финалом.
- Вынесены предварительные диалоги в `chapters/chapter3/dialogues.js`.
- Добавлены четыре необязательные точки исследования окраин.
- Добавлен патруль хозяина сада и условие провала сбора фруктов.
- Глава 1 и существующая логика главы 2 оставлены без переписывания.

## 1.0-pre9.3 — отключена заставка главы 3
- Полностью отключено центральное окно-заставка при запуске главы 3.
- Глава 3 сразу показывает игровую сцену и цель задания; таймеры и скрытие заставки больше не участвуют в её запуске.
- Для главы 2 сохранён показ её собственной заставки.

## 1.0-pre10
- Replaced temporary procedural Joni drawing with a multi-direction pixel sprite set.
- Reworked Chapter 3 landscape with the existing Chapter 1/2 world textures and a much larger cotton field.
- Moved the vegetable garden away from the cotton rows and scattered farm buildings, paths, orchard, and decorations more naturally.

## 1.0-pre11 — Chapter 3 art and map rebuild
- Imported all three user-provided farm/orchard packs intact, including bundled license/readme files.
- Preserved all existing 0.9/classic world textures and the Classic / Mixed / Modern theme selector.
- Expanded Chapter 3 to 7200×4800 with a huge cotton field, separate kitchen garden and distant orchard.
- Integrated the bundled four-direction Joni sprite set into Chapter 3 and added a dedicated dialogue portrait from the included Joni artwork.
- Increased the midnight knock delay to 24 seconds and the fruit-stealth window to 105 seconds.


## 1.0-pre12 — Chapter 3 map and fieldwork rework
- Replaced the oversized cotton plantation with a compact, fenced plot separated from the open foothill plain.
- Rebuilt the surrounding plain with scattered trees, shrubs, flowers, small houses, paths, a kitchen garden, river and orchard.
- Reworked Joni's on-map scale to read as a larger, broader character while retaining the supplied directional sprite set.
- Added a pixel-art hand-plow sprite and a nine-row fieldwork task. The player must carry the plow and physically walk each furrow; progress is tracked row by row.
- Rebuilt Joni's dacha with a pitched roof, chimney, windows, porch, fenced garden and bathhouse.

## 1.0-pre14 — глава 3: исправления и переработка графики
- Карта главы 3 собрана только из текстур глав 1–2: трава, дороги, озеро (заводь построена так же, как озеро главы 1), река в стиле арыка с мостом, деревья, кусты, цветы, подсолнухи, камни, камыши, заборы, дома, колодец, остановка. Ничего не рисуется «прямоугольниками» в коде. Тополя вдоль дорог взяты из главы 2.
- Из фермерских паков оставлены только хлопок, фруктовые деревья, трактор и плуг: в главах 1–2 аналогов нет.
- Интерьер дачи переделан: мебель вырезана из атласов главы 2 по точным границам спрайтов (раньше кровати и лампы резались пополам). Кухня, печка, обеденный стол, спальня с тремя кроватями, комод, шкаф, перегородка с проёмом, ночное освещение.
- Джони внутри дома больше не «прилипает» к Сергею: он рисуется по своим координатам.
- Сцена у окна: силуэт Никиты крупный и не закрыт рамой, есть стук и понятная подсказка. Ночью окно тёмное, у кроватей видно, кто спит.
- Чёрные переходы удлинены до ~2,8 с (затемнение 1 с, пауза 0,7 с, проявление 1,1 с) и подписаны («Ночь», «Утро»...). Через затемнение теперь проходят все смены сцен главы 3.
- Добавлены столкновения со стенами, мебелью, домами, заборами, деревьями и водой. Персонажи и объекты рисуются в правильном порядке по глубине.
- Плуг теперь виден на земле, хозяин сада отображается вместе с радиусом обзора и таймером.
- После финала главы 3 под карточкой больше не просвечивает карта главы 1.
- Новую картинку дачи можно положить в `assets/chapter3/dacha/dacha_house.png`: она подхватится автоматически.
- Для локального теста: `node .claude/serve.js`, затем откройте `http://localhost:8765/?dev`.
- Исправлено: в главе 3 всплывающие уведомления («Ведро воды набрано» и др.) не исчезали.
- Исправлена ходьба Сергея, Никиты и Абдугудбая: готовые кадры ходьбы были с дырами в ногах. Теперь шаг собирается из целого спрайта стоя (ноги поочерёдно поднимаются, сбоку расходятся), без дыр.
- Джони при ходьбе больше не «дрожит»: его кадры разного размера теперь рисуются без растягивания, с опорой на ноги.
- Главное меню переделано в мультяшном стиле: живой фон (небо, солнце, облака, птицы, холмы, тополя, едущий автобус со спящим Сергеем), светлая панель с крупными кнопками, управление спрятано под «Управление».
- Заставка с автобусом нарисована заново в том же стиле: автобус подпрыгивает и пыхтит, небо переходит в закат, в конце автобус тормозит у таблички «КИШЛАК». Длительность — 8 с, кнопка «Пропустить» осталась.
- Код разбит по файлам вместо одного `src/main.js`: `core.js`, `intro.js`, `chapter1.js`, `chapter2-world.js`, `chapter2-interiors.js`, `chapter3.js`, `boot.js`. Поведение игры не менялось, все три главы проверены после разбиения.
- Добавлены `CLAUDE.md` (заметки о проекте для Claude) и три субагента в `.claude/agents/`: `game-tester`, `asset-integrator`, `story-writer`.
- Старые QA-отчёты перенесены в `docs/archive/`.
- Глава 2, квартиры: мебель была вырезана из атласов неправильно (лампа с куском второй лампы, «комод» из обрывков тумбочек, шкафчик пополам, мусор под картиной, лишняя полоска кухни). Всё вырезано по точным границам спрайтов. Диван больше не прячется под входной дверью, телевизор не лежит под дядей Стёпой, стол со стульями не налезает на книжный шкаф. Столкновения обновлены.
- Глава 2, район: фасады панельных домов были в 1,48 раза шире своих участков и налезали друг на друга. Теперь между домами есть просветы.
- Глава 1: камыши стояли посреди озера — теперь растут кольцом по берегу. Кусты больше не растут в арыке. Во время заплыва Сергей виден по плечи в воде, гребёт и проплывает под мостом, а не «идёт» по воде. Исправлен текст «Течение унесло Никиту» на «Сергея». Подсказка «Осмотреть» не появляется во время заплыва.
- Интерфейс: уведомления опущены ниже полосок еды и воды и больше их не перекрывают. Крестик закрытия инвентаря стоит по центру кнопки.
- Прохожие глав 1–2 («Бабушка», «Житель»), друзья Никиты и хозяин сада в главе 3 больше не серые прямоугольники. Это перекрашенные копии спрайтов героев (седые волосы, другая одежда): `assets/characters/townsfolk/`. Ходят с той же анимацией, что и герои.
- У панельных домов главы 2 больше нет двойных дверей: с картинок фасадов стёрты маленькие встроенные двери (`*_nodoor.png`), осталась одна большая дверь подъезда в масштабе персонажей.
- Поля в конце главы 2 перерисованы текстурами главы 1 (трава, земля, дорога) с рядами хлопка из главы 3 и подсолнухами между участками.

## 1.0-pre15 — глава 4 «Дом Никиты»
- Новая глава 4: Сергей возвращается в квартиру из главы 2 и засыпает → резкое пробуждение от звонка Руси → бассейн. В бассейне 6 забытых вещей-пасхалок (очки Абдугудбая и штаны мальчика в стрингах на дне 4-й дорожки, голубая шапка, бутылка дяди Стёпы, яблоко из сада, старый значок) и заплыв по 4-й дорожке. После — прощание с Русей, дорога домой, сон в стиле fogcore: пустая улица серых заброшенных домов в густом тумане и тень в чёрном балахоне в конце улицы. Резкое пробуждение, звонок Джони про шашлыки, все встречаются у бассейна.
- Новый персонаж Руся: спрайт в 4 направлениях (`assets/characters/rusya_*.png`, на основе Никиты: белая рубашка, галстук, чёрные волосы с чёлкой) и пиксельный портрет из фото.
- Диалоги главы 4 — черновые, в `chapters/chapter4/dialogues.js`.
- Глава 4 доступна в выборе глав и кнопкой «Продолжить» после финала главы 3.
- Спутники больше не телепортируются: в главе 3 Абдугудбай, Джони и Никита ходят за Сергеем по заводи и даче, а ночью сами идут от кроватей к столу; в главе 1 Абдугудбай уходит по дороге, в главе 2 ведёт Сергея по полю; Руся ходит рядом в главе 4.
- Сон главы 4 больше не лагает: серая улица и туман рисуются один раз в отдельную картинку, а не перекрашиваются фильтром каждый кадр.
- Во сне играет тихий меланхоличный эмбиент `audio/ch4_dream.wav` (временный, сгенерирован `tools/make-dream-ambient.js`). Свой трек — положить вместо этого файла или поменять путь `ch4_dream` в `src/assets.js`.
- Стены и пол бассейна стали серо-голубыми с видимой плиткой и синей мозаичной полосой вместо сплошного белого.
- Промпты для генерации спрайтов и портрета Руси: `docs/RUSYA_SPRITE_PROMPTS.md`.
- Руся: подключены сгенерированные автором спрайты (4 направления) и портрет; серый фон вырезан, листы разрезаны по фигурам и уменьшены до размера остальных героев.

## 1.0-pre16 — удлинение глав, часть 1 (глава 1)
- План удлинения всех глав записан в `docs/LENGTHENING_PLAN.md`.
- Глава 1: 12 страниц «Ниги» разбросаны по всей карте — во дворах кишлака, у лесопосадки, на берегу озера, за арыком, на дальних полянах и лесных тропах. Страницы слегка светятся, E — подобрать, счётчик в правом верхнем углу. Финальная карточка («Сергей дочитывает «Нигу»») появляется только когда собраны все страницы; если дойти до алмаза раньше, игра попросит найти оставшиеся.

## 1.0-pre17 — удлинение глав, часть 2 (глава 2) и правки глав 3–4
- Глава 2, поручения во дворе (`src/chapter2-quests.js`): донести бабушке сумки до её подъезда; найти рыжего кота Мурзика у магазинов и привести к хозяину (кот идёт следом); потрясти дерево, сбить мальчику мяч и вернуть его. За каждое поручение — еда и вода. Счётчик «Поручения 0/3 · Манга 0/6».
- Глава 2, коллекция манги: 6 томов («Наруто», «Ван-Пис», «Атака титанов», «Тетрадь смерти», «Магическая битва», «Человек-бензопила») во дворе, в подъезде и на этаже; попадают в инвентарь.
- Глава 2, тёмный подвал: видно только круг вокруг Сергея; у входа лежит фонарик (свет дальше), на стене рубильник включает лампы. Без фонарика к скелету не пройти. Металлическая дверь остаётся закрытой — она для главы 5.
- У бабушки, жителя и мальчика в диалогах свои портреты (их спрайты).
- Глава 3: после разговора у заводи все реально купаются — Сергей, Абдугудбай и Джони плавают по заводи (по плечи в воде, гребут), выйти можно у берега. За чаем все четверо сидят за столом; на столе чайник, стакан чая с паром у каждого и тарелка сладостей.
- Глава 4: тень во сне — теперь человек в капюшоне: ноги, балахон до колен, плечи шире капюшона, рукава и пустота вместо лица.

## 1.0-pre18 — удлинение глав, часть 3 (глава 3)
- Хлопок: 10 коробочек вместо 5 по всему участку.
- Вода: ведро набирается у колодца, его нужно донести до огорода и полить грядки (Сергей несёт ведро в руке).
- Сад: 7 фруктов с разных деревьев, 150 секунд. Хозяин видит конусом перед собой (красный сектор), рядом замечает в любом случае; кроны деревьев закрывают обзор — за ними можно прятаться.
- Побочные дела (`src/chapter3-extra.js`), счётчик «Сено · Рыба · Баня»:
  - Сосед просит перенести 4 тюка сена со стога к себе во двор.
  - Рыбалка у заводи: заброс по E, ждать, пока поплавок нырнёт, и успеть нажать E; 3 рыбы.
  - Баня (вечером на даче): деревянная парилка с тёплым светом, полками, печкой-каменкой, ведром с ковшом, берёзовыми вениками и банными шапками; Абдугудбай, Джони и Сергей сидят в шапках, Джони машет веником. Нужно продержаться 35 секунд: жар растёт, а вдох пробелом в момент, когда метка в зелёной зоне, сбивает жар; не вовремя — кашель и жарче. Перегрелся — Сергей выбегает, можно попробовать снова.

## 1.0-pre19 — удлинение глав, часть 4 (глава 4) и сон в кровати
- Сон в кровати (главы 2, 3, 4): Сергей ложится в кровать — на подушке видна голова, тело под одеялом, «Zzz». Просыпаясь, он сначала садится в кровати (ноги под одеялом), а потом встаёт. В главе 4 он сидит в кровати во время телефонных звонков. В главе 3 Абдугудбай и Джони ночью тоже лежат в своих кроватях.
- Глава 4, раздевалка (`src/chapter4-extra.js`): дверь слева в зале бассейна. Шкафчики 1–8, скамейки, душевые. Шкафчик №4 — Сергея, он заперт; ключ лежит под трибуной в зале. Без переодевания Руся не пускает в воду.
- Глава 4: 10 пасхалок вместо 6 — добавлены очки Джони (у лесенки), том манги (на скамейке в раздевалке), синие шорты (в душевой) и гавайская рубашка (в шкафчике №4).
- Глава 4: заплыв по 4-й дорожке — гонка с Русей по 5-й. Нырок за вещью на дне отнимает время; если Руся приплыл первым — можно попробовать снова.
- Глава 4, сон: темнота и фонарик — луч светит туда, куда смотрит Сергей; заряд садится, по улице разбросаны 6 батареек (мерцают в темноте). Без заряда виден лишь маленький круг и Сергей идёт медленнее. Две развилки: забор делит дорогу на две полосы, таблички «ДОМОЙ →» и «ТУПИК» видны только в луче; тупик в тумане возвращает к началу развилки. По дороге тень в капюшоне трижды мелькает впереди и исчезает.

## 1.0-pre20 — выбор реплик Сергея
- Новая механика: в диалогах Сергей выбирает, что ответить (кнопки; клавиши 1–3, ↑/↓, Enter или мышь). Решения и отношение персонажей сохраняются в браузере и переживают перезагрузку; «Начать поездку» начинает с чистого листа.
- Реплики по условию `[if ...]` — диалоги могут меняться в зависимости от прошлых решений.
- Демо-выборы во всех главах: алмаз (гл. 1), остаться у Никиты и обещание скелету (гл. 2), шутка Никиты за чаем и сад (гл. 3), рассказать ли друзьям про сон (гл. 4).
- В карточке конца главы 4 — список решений Сергея.
- Формат для автора: `docs/DIALOGUE_CHOICES.md`.

## 1.0-pre21 — концовки и глава 5 (хорошая концовка)
- В каждом выборе ровно два варианта; каждый ведёт к хорошей (`end+1`) или плохой (`end-1`) концовке. `storyEnding()` решает, по какой ветке пойдёт глава 5.
- Глава 5, хорошая концовка (`src/chapter5.js`, черновые диалоги `chapters/chapter5/dialogues.js`):
  - Дача Джони: мини-игра «Шашлык» — 4 шампура, у каждого две стороны, переворачивать (1–4) в зелёной зоне, снимать, когда обе стороны золотистые; вспышки углей ускоряют жарку; нужно 3 хороших из 4.
  - Ужин в доме: все за столом, место Никиты пустое с нетронутой тарелкой; замечает это только Сергей.
  - Купание в заводи и баня (мини-игра с дыханием), друзья ходят следом.
  - Вечер: все расходятся, Сергей дома у окна (вид на ночной двор, мысли), ложится спать.
  - Ночью — удар по металлу и скрип железной двери (звуки синтезированы), Сергей садится в кровати и встаёт.
  - Тёмный подъезд: фонарик и запасные батарейки с полки; подвал — рубильник не работает, скелет отвечает по-разному в зависимости от обещания из главы 2; железная дверь открыта.
  - Заброшенный подвал: облупившаяся краска на полу, паутина, пыль, голые тёмные стены. Никита лежит на деревянном столе.
  - Шаги — нужно успеть спрятаться за ящиками; тень заходит, смотрит на Никиту и уходит; звонок друзьям; тень возвращается и говорит с Сергеем; дверь слетает с петель — Джони, Абдугудбай и Руся.
  - Битва: светить фонарём на тень (урон, сильнее во время оглушения), уворачиваться от тёмных сгустков (3 попадания — бой заново), друзья по очереди атакуют и оглушают.
  - Под капюшоном — Никита, хотя настоящий Никита лежит на столе. Финальная карточка со списком решений.
- Плохая концовка: пока карточка-заглушка (сюжет пишется) с кнопкой «Пройти хорошую (тест)».
- Глава 5 в выборе глав и кнопкой «Продолжить» после главы 4.

## 1.0-pre22 — новая битва с тенью
- Битва вынесена в `src/chapter5-battle.js` и переделана: три фазы (полоса здоровья с отметками 66% и 33%), смена фазы с тряской и надписью.
  - Фаза 1: залпы тёмных сгустков веером; рывок — сначала красная линия-предупреждение, потом тень проносится по ней.
  - Фаза 2: + лужи тьмы (фиолетовые круги под ногами, через секунду из них бьют шипы), спираль из сгустков; тень перестаёт подолгу стоять в луче — уходит в дым и появляется в другом месте.
  - Фаза 3: + двойники (свет фонаря их развеивает, урон получает только настоящая тень), «свет гаснет» — фонарь на пару секунд не работает, сгустки летят из темноты.
- У Сергея новое действие: ПРОБЕЛ — яркая вспышка (перезарядка 6 с): сжигает сгустки рядом, оглушает тень и развеивает двойников. 4 жизни, при поражении бой начинается заново без повторного диалога.
- Друзья по очереди помогают: подбегают, бьют и ненадолго оглушают тень.
- Места под звуки главы 5: `audio/ch5_boss`, `audio/ch5_basement`, `audio/ch5_door` (.mp3 или .ogg). Пока файлов нет, играют прежние треки и синтезированный скрип двери.

## 1.0-pre23 — концовки, «Другая концовка» и личный код игрока
- Игра навсегда запоминает пройденные концовки на этом устройстве (новая игра их не сбрасывает). В меню — «Концовки: N/2».
- После первой концовки в меню и в финальной карточке появляется кнопка «Другая концовка»: глава 5 сразу запускается по противоположной ветке.
- Личный код для выбора глав: выдаётся после прохождения любой концовки (в финальной карточке и в меню), вводится в «Главы». Код вычисляется из случайного идентификатора устройства, поэтому у другого игрока тот же код не сработает («Этот код не подходит для этого устройства»). Пароль разработчика продолжает работать.
- Из карточки хорошей концовки убрано «ответ — в плохой концовке»; финальную сцену допишет автор (сейчас помечено как «в работе»).
- Панель меню прокручивается, если окно маленькое.

## 1.0-pre24 — проверка хитбоксов и визуальных багов во всех главах
- Столкновения в главах 1–2 теперь считаются по ногам персонажа (как в главах 3–5), а мир сортируется по глубине по той же линии. Сергей подходит вплотную к домам, магазинам и мебели, а не упирается в невидимую стену в ~50 px от них, и может заходить за деревья, столы и кровати.
- Глава 1: хитбоксы у колодца, лавочки, колонки и фонаря (раньше сквозь них можно было пройти); у деревьев твёрдый только ствол, а крона, за которой стоит персонаж, становится полупрозрачной. Дедушка больше не стоит внутри колодца.
- Глава 2, квартира Сергея: можно было зайти на кухонный гарнитур и холодильник, пройти сквозь торшеры и входную дверь, а снизу встать на стену. Исправлено: у каждой вещи свой хитбокс по основанию, дядя Стёпа на полу тоже твёрдый.
- Глава 2, квартира соседей: хитбоксы дивана, стульев, стола и шкафа совпадают с картинкой; сквозь Никиту и его друзей больше не пройти.
- Глава 2, подъезд и 3-й этаж: Сергей мог ходить по задней стене (до самого потолка) и сквозь стенку с дверями 44/45. Теперь пол ограничен, а между коридорами есть проход в стене. Заметки «Окно подъезда» и «Почтовые ящики» перенесены туда, где до них можно дотянуться.
- Глава 3, дом на даче: твёрдые стулья вокруг стола, Сергей подходит ближе к кухне и не заходит на нижнюю стену; столбы бельевой верёвки во дворе твёрдые.
- Глава 4: скамейки и фонари у бассейна твёрдые; в раздевалке нельзя встать на нижнюю стену (кроме выхода).
- Автоматическая проверка: все точки взаимодействия во всех сценах глав 1–5 (страницы, припасы, двери, задания, манга, яйца, батарейки, кровать, окно, полка с фонариком, стол в подвале и т. д.) достижимы из мест появления.

## 1.0-pre25 — плохая концовка, финал хорошей концовки, финальная глава
- **Плохая концовка главы 5** (новый файл `src/chapter5-bad.js`, диалоги — черновые, ключи `bad…` в `chapters/chapter5/dialogues.js`):
  - друзья приезжают на дачу без Никиты → игра переключается на Никиту: он идёт по улице первой главы, думает о том, как с ним обращались, садится в автобус;
  - поездка на автобусе (мысли Никиты) → город: сильный ветер сдувает Никиту влево, очень густой туман;
  - в подъезде Никита встречает родного отца (новый персонаж), потом слышит грохот из подвала и спускается;
  - в дальней комнате подвала человек в капюшоне снимает капюшон — это отец. Никита отказывается уйти к нему, отец запирает его и наделяет силой: у Никиты чёрные глаза и красные рога (`assets/characters/nikita_demon_*.png`, сделаны из его обычных спрайтов);
  - ужин на даче: Никита выбивает окно и забирает Русю;
  - **оборона дома**: E — заколотить дверь или окно (до 3 досок), ПРОБЕЛ — оттолкнуть Никиту от проёма. Нужно продержаться ~50 с, пока Джони приходит в себя. Если Никита ворвётся раньше — попытка начинается заново. Когда Джони готов, Никита врывается, и Джони вырубает его одним ударом — Никита снова обычный;
  - появляется отец → **бой в духе пацифистского финала**: звёздная пустота, радужные звёзды, голубые кольца, лучи с предупреждением, молнии. 5 сердец, атаковать нельзя — только уворачиваться. После каждой из трёх фаз — E «поговорить», после третьего разговора отец уходит;
  - финал: закрытая дверь, звук двери и песня, карточка «Плохая концовка» с личным кодом.
- **Хорошая концовка**: после снятия капюшона маска Никиты осыпается кусками — под ней родной отец Никиты. Настоящий Никита встаёт со стола, отец рассказывает, почему ушёл (диалог `fatherReveal`, черновик).
- **Финальная глава** (`src/chapter6.js`, диалоги `chapters/chapter6/dialogues.js`): открывается после обеих концовок (кнопка «★ Финальная глава» в меню и на карточке концовки). Друзья на лавочке в деревне из первой главы, разговор и намёк на продолжение (черновик).
- В «Главах» появились пункты «Глава 5 · Плохая концовка» и «Финальная глава».
- Места под файлы (подхватываются сами, пока их нет — играют запасные треки/спрайты):
  - `audio/ch5_bad_boss.mp3|ogg` — музыка боя с отцом; `audio/ch5_bad_song.mp3|ogg` — песня в конце плохой концовки;
  - `assets/characters/father_front.png`, `_back`, `_left`, `_right`, `_portrait` — спрайт отца Никиты (сейчас временно нарисован жителем `villager_b`).

## 1.0-pre26 — исправления плохой концовки и спрайт отца
- В подъезде первая реплика незнакомца («???: Никита? Это ты?») показывалась как выбор ответа Сергея: строка начиналась со знака «?». Теперь вариант выбора — это только «? » (знак вопроса и пробел), а незнакомые говорящие названы «Незнакомец» и «Голос из темноты». До конца разговора над отцом написано «НЕЗНАКОМЕЦ».
- В подвале после снятия капюшона экран оставался белёсым весь диалог: вспышка теперь гаснет по времени, даже пока открыт диалог.
- На даче во время обороны Сергей появлялся внутри перегородки и не мог двигаться — перенесён на свободное место; проверено, что он дотягивается до всех окон и двери.
- Доски на боковых окнах больше не торчат из стены; подсказка снизу (её закрывала панель управления) заменена на таймер «ПРОБЕЛ через N» над Сергеем.
- Полноценный спрайт отца Никиты (`assets/characters/father_*.png`, 4 стороны и портрет): лысый, с короткой бородой, в тёмной куртке; сделан на основе тела Джони, но с другим лицом и одеждой.

## 1.0-pre27 — новый спрайт отца Никиты
- Подключены сгенерированные автором спрайты отца (спереди, сзади, сбоку) и портрет. Нарисованная «клетка прозрачности» из JPG убрана, лист разрезан на стороны; вид влево — зеркало вида вправо. Исходники лежат в `.claude/in/`.

## 1.0-pre28 — музыка для боёв главы 5
- Бой с тенью (хорошая концовка): «Dark Forces (Loop)» (CC0) вместо военного трека из главы 2.
- Бой с отцом (плохая концовка): «Final Stand» (CC0), музыка меняется по фазам — фаза 1, тяжёлые барабаны, финал; во время разговоров между фазами играет фортепианная часть.
- Источники и лицензии: `audio/CREDITS.md`. Песню у закрытой двери автор поставит сам (`audio/ch5_bad_song.mp3` или `.ogg`).

## 1.0-pre29 — исправления главы 5
- Музыка: во время обороны дачи и нокаута Никиты больше не играет военная тема из главы 2 — там теперь тёмный трек «Dark Forces». Военная тема убрана и из запасных вариантов обоих боёв.
- Черновик плохой концовки: Никита больше не говорит, что отец ему снился (сон видел Сергей).
- Стол в дальней комнате подвала выглядел красным (у спрайта из атласа красная передняя стенка) — теперь он старый, серо-коричневый.
- Хорошая концовка: после того как маска осыпается, Сергей, отец и Никита стоят рядом, а не друг на друге.

## 1.0-pre30 — скамейка в финале и место под звук двери
- Финальная глава: Сергей и Никита на скамейке больше не обрезаны по грудь и не сидят на колодце — видно, как они сидят, с согнутыми ногами.
- Звук закрытия двери в конце плохой концовки: положите `audio/ch5_door_close.mp3` (или `.ogg`). Пока файла нет, звучит синтезированный удар.

## 1.0-pre31 — старый проект в меню
- В главном меню кнопка «★ Старый проект»: открывает прежний проект автора (https://coolkoshar1k.github.io/world-of-gays/) в новой вкладке.

## 1.0-pre32 — звук двери
- Подключён звук закрытия двери автора (`audio/ch5_door_close.mp3`, 6,7 с). Песня в конце плохой концовки начинается после него, карточка концовки — позже.

## 1.0-pre33 — подготовка к GitHub и тесты
- Тесты без зависимостей:
  - `node tests/run.js` — синтаксис всех JS, порядок скриптов в index.html, что каждый файл из `src/assets.js` и из кода существует, имена атласов, формат диалогов (ровно два варианта в выборе, эффекты, условия, «?» без пробела), что каждый вызванный в коде диалог существует, что `.gitignore` отсекает лишнее;
  - `node tests/run-browser.js` — в headless Chrome/Edge: загрузка всех текстур, запуск всех глав (1–5, плохая концовка, финал), хитбоксы — достижимость всех точек взаимодействия во всех сценах, обе концовки и финальная глава от начала до карточки, удержание обороны дачи ботом, формат личного кода. Сохранения игрока тесты не меняют.
  - На GitHub тесты запускаются сами (`.github/workflows/tests.yml`).
- Найденный тестами баг: при запуске главы время анимаций могло пойти назад (кадр с меткой раньше старта), и в главе 5 дым мангала получал отрицательный радиус — кадр падал с ошибкой. Шаг времени теперь не бывает отрицательным.
- `.gitignore`: не выкладываются `.claude/` (скриншоты, исходники, локальные настройки) и сырые паки `assets/chapter3/farm_packs/` (их лицензии не разрешают выкладывать файлы паков).
- Тестовый сервер и помощник перенесены в `tools/` (`node tools/serve.js`), добавлен `package.json` с командами `npm start`, `npm test`, `npm run test:browser`.
- Документация: новый `README.md`, путеводитель по коду `docs/CODE_GUIDE.md`, инструкция по выкладке `docs/PUBLISHING.md`; старый README перенесён в `docs/archive/README_old.md`.

## 1.0-pre34 — наборы музыки во всех главах, название игры
- Переключатель «Набор музыки» (меню → Звук) теперь работает не только в главе 2, но и в главах 3–6:
  - «Альтернативный набор» — прежние треки;
  - «Мои оригинальные треки» — 6 новых (CC0, OpenGameArt): дача и поля, бассейн, квартира, улица у бассейна, сон, подвал. Источники — `audio/CREDITS.md`.
- Исправлено: в главе 3 музыка вообще не обновлялась (оставалась от главы 2) — у главы 3 теперь своя музыка.
- Выбор трека вынесен в `musicFileFor(key)` (`src/core.js`); браузерный тест проверяет, что наборы различаются в каждой главе.
- Название игры «Стриптизер Никита» — в README и заметках.

## 1.0-pre35 — замена трёх треков
- В наборе «Мои оригинальные треки» (главы 3–6) заменены три трека на треки Juhani Junkala (CC0): дача и поля — «Summer Memories», бассейн — «Sunshine Coast», квартира — «A Place I Call Home».

## 1.0-pre36 — телефоны и ещё две замены треков
- **Телефоны и планшеты** (`src/mobile.js`, стили в конце `styles/game.css`):
  - вертикально — экран «Поверните телефон горизонтально»; при старте игры с телефона — полный экран и горизонтальная ориентация (где браузер позволяет; iPhone Safari полный экран для страниц не поддерживает);
  - управление: плавающий джойстик под левым пальцем (8 направлений), справа кнопка E (действие, в диалоге — «далее» и подтверждение выбора) и кнопка ␣ (пробел: баня, вспышка, оттолкнуть Никиту); у мангала — кнопки 1–4 справа; окно диалога листается касанием;
  - на низком экране ужаты верхняя панель (кнопки «Текстуры» и «Диалоги» на телефоне скрыты), диалог, меню, выбор главы, карточки концовок; страница не прокручивается и не масштабируется пальцами, нет выделения текста и «долгого нажатия»;
  - старые четыре стрелки убраны; `?touch` в адресе включает сенсорный режим на компьютере для проверки;
  - браузерный тест проверяет джойстик и кнопку E.
- Набор «Мои оригинальные треки»: дача и поля — «Sunset Plains» (Yoiyami, акустическая гитара), бассейн — «vintage hawaii» (Tarush Singhal, укулеле). Квартира — по-прежнему «A Place I Call Home».

## 1.0-pre37 — звуки вместо музыки на даче, в полях и в бассейне
- Набор «Мои оригинальные треки»: на даче, в полях и в финальной главе вместо музыки звучит природа (птицы, `birds_ambience.mp3`), в бассейне — звуки бассейна.
- Звук бассейна (`audio/new_pool_ambience.wav`, 40 с, бесшовная петля) сгенерирован скриптом `tools/make-pool-ambience.js`: плеск воды у бортика, гребки пловцов, всплески, далёкие голоса и эхо большого зала. Чужих записей нет, лицензий не нужно. Скачанные треки «Sunset Plains» и «vintage hawaii» удалены.

## 1.0-pre38 — звук поля, спокойный бассейн, без черновых пометок
- Набор «Мои оригинальные треки», глава 3: в полях и в саду соседа — звук поля, присланный автором (`audio/new_fields_ambience.mp3`); на даче — по-прежнему птицы.
- Звук бассейна перегенерирован спокойнее: ровный плеск воды, меньше гребков и всплесков, тише голоса и эхо, общая громкость ниже.
- С карточек хорошей и плохой концовок и финальной главы убрана пометка «(Текст финала — черновой, автор допишет.)»; обновлены устаревшие комментарии «черновик» в файлах диалогов.

## 1.0-pre39 — звуки больше не накладываются
- В бассейне (набор «Мои оригинальные треки») одновременно играли звук бассейна и фон «река» — теперь поверх звуковых фонов (бассейн, птицы, поле, ветер) «река» не добавляется (`musicIsAmbience()` в `src/core.js`).
- Фон «река» больше не остаётся играть, если перейти в главу 2 (например, из бассейна через «Главы»).
- Звуки главы 2 (город, подъезд, квартира, подвал) выключаются при переходе в любую главу через «Главы», в том числе в главу 1.
- Конец плохой концовки: если есть звук закрытия двери автора, синтезированный скрип перед ним не играет.
- Новый браузерный тест проверяет, что звучит в бассейне и после переходов между главами.

## 1.0-pre40 — трек бассейна от автора
- Набор «Мои оригинальные треки», бассейн: «Бутырка — Запахло весной (Gachi Remix)», ремикс datezrealboi (`audio/new_pool_music.mp3`). Сгенерированный звук бассейна убран (генератор `tools/make-pool-ambience.js` остался).

## 1.0-pre41 — трек бассейна только локально
- `audio/new_pool_music.mp3` (ремикс чужой песни) добавлен в `.gitignore` и не попадёт на GitHub.
- Если этого файла нет, игра сама убирает его из списка музыки и в бассейне играет обычный трек (`src/core.js`, проверка при запуске).
- Тесты считают файлы из `.gitignore` необязательными: на GitHub (без файла) и локально (с файлом) проходят оба набора.

## 1.0-pre42 — диалоги автора
- Возвращены диалоги автора (главы 2, 3, 5), сохранённые в редакторе.
- Убраны остатки черновых пометок: «(черновик)» в комментариях главы 5; в инвентаре главы 2 скрыта неработающая кнопка «Использовать» (ни один предмет не используется) с сообщением «появится в будущем обновлении».

## 1.0-pre43 — сохранения и меню второй части
- Часть 1: автосохранение на этом устройстве (`src/save.js`). Точки сохранения — начало каждой главы; в главе 1 ещё после шапок (разговор с Абдугудбаем), по дороге к арыку и у алмаза (и при каждой найденной странице «Ниги»); в главе 2 сохраняется весь прогресс внутри главы. Вместе с точкой сохраняются решения игрока (`story`), еда и вода.
- В меню части 1 — кнопка «⟲ Продолжить» с названием главы и временем сохранения. «Начать поездку» спрашивает подтверждение, если сохранение уже есть.
- После проигрыша от голода/жажды — кнопка «↺ С последнего сохранения»: глава продолжается с точки, еды и воды даётся минимум 60%.
- После финальной главы на карточке концовки появляется «★ Пройти 2 часть» — она открывает меню второй части. В меню части 1 после этого есть кнопка «★ Часть 2», а игра при следующем запуске сразу открывает меню той части, в которую играли последней. В «Главах» добавлен пункт «Часть 2 · меню».
- Часть 2 (`src/part2.js`, префикс `p2`): своё меню (новая игра, продолжить, загрузить, звук, текстуры, назад в часть 1). Сюжета ещё нет — открыта тестовая зона в кишлаке с новыми возможностями:
  - пауза по Esc (или кнопка «Меню») — сохранение в 3 ячейки, загрузка, звук, текстуры, выход в меню;
  - автосохранение раз в минуту и при выходе;
  - журнал заданий (J), мини-карта (M), бег на Shift со шкалой выносливости;
  - смена дня и ночи с часами и номером дня, ночью вокруг Сергея темнеет;
  - отдых на лавочке (E): чёрный переход, +2 часа, выносливость восстанавливается.
- Новые главы второй части подключаются через `P2_CHAPTERS` в `src/part2.js`.

## 1.0-pre44 — часть 2, глава 1 «Ночное приключение»; единый интерфейс
- Интерфейс всей игры в стиле главного меню: кремовые панели с тёмно-коричневой обводкой, скруглённые углы, шрифт Trebuchet. Переделаны карточки целей, подсказки, диалоги, выборы, концовки, «Главы», звук, текстуры, инвентарь, полоски еды/воды и счётчик страниц на холсте (`uiPanel`, `uiBar` в `src/core.js`). Главное меню не менялось.
- Меню части 2 в том же стиле, акцентный цвет — голубой.
- Часть 2, глава 1 (`src/part2-ch1.js`, реплики-черновики в `chapters/part2/dialogues.js`): лавочка в кишлаке → сообщение Сергею → окно смены персонажа (Tab: Сергей, Никита, чёрный силуэт) → автобус → улица с кипарисами, двор с панельным домом, участок Никиты (дом, гараж, теплица, огород) → дома: папа только после хорошей концовки части 1 → звонок в дверь, Серебрита, чай, сон → ночью в дверь ломятся: стул под ручку, спрятаться (шкаф или под кроватью), незаметно выйти через заднюю дверь → во дворе трижды перепрятаться (гараж, за домом, за деревом в теплице), пока отчимы идут к вашему укрытию → утро: сорняки, теплица, посуда → звонок Серёги.
- Отчимы видят фонариками (конус света), стены и постройки закрывают обзор. Подсказок, когда выходить, нет.
- Сохранения части 2 — по этапам главы (автосохранение в начале каждого этапа + 3 ячейки). При поиске Никиты — экран проигрыша и звук `audio/p2_caught.wav` (заглушка, можно заменить своим файлом).
- Спрайты Серебриты, двух отчимов, теплицы, гаража, кипариса, грядки, сорняка и лейки сделаны в SpriteCook (`assets/part2/`, номера ассетов в `assets/part2/spritecook-assets.json`). Мебель — из атласов главы 2, земля и дома — из `assets/world`.
- Музыка (CC0, OpenGameArt): «Lonely Night» — вечер и дорога домой, «Project Utopia» — ночь с отчимами. Звуки (удары в дверь, звонок, сообщение, телефон, проигрыш) генерирует `tools/make-part2-sfx.js`.

## 1.0-pre45 — дом Никиты, двор по карте, инструменты
- Дом Никиты — настоящий частный дом (`src/part2-ch1-house.js`): шесть комнат (кухня с задней дверью в огород, зал, комната Никиты, комната папы, прихожая, кладовка), у каждой свои пол и обои из атласа, мебель из атласов главы 2. Камера идёт за Никитой; когда он прячется ночью, видно весь дом. Укрытий четыре: под кроватью, шкаф в комнате, шкаф папы, шкаф в кладовке; отчимы обходят дом по двум случайным маршрутам.
- Улица и двор построены по OpenStreetMap вокруг координат автора: большая дорога с кольцом и склоном с кипарисами, остановка, махалля частных домов за стенами, переулок к дому Никиты, рядом четырёхэтажки.
- `docs/CHARACTER_PROMPTS.md` — промпты для портретов и листов спрайтов всех героев.
- Для работы: `node tools/fn.js` (одна функция / оглавление / поиск без чтения длинных строк), `__dev.state()` (состояние игры одной строкой), `node tests/run-browser.js "фильтр"` (только нужные тесты, вывод только ошибок). CLAUDE.md переписан короче.

## 1.0-pre46 — новая игра, спрайты Серебриты, режим бога
- Исправлено: «Начать поездку» и «Новая игра» (часть 2) ничего не делали, если было сохранение. Вопрос задавался системным окном confirm(), а некоторые браузеры его не показывают и сразу отвечают «Отмена». Теперь вопрос — окно в игре (`uiAsk`), так же и перезапись ячейки.
- Спрайты Серебриты от автора: четыре стороны и портрет (`assets/part2/characters/serebrita_*.png`, чёрный фон убран). Реплика у двери поправлена под новую одежду.
- Режим бога для админа: «ГЛАВЫ» → пароль разработчика → «РЕЖИМ БОГА». G — полёт сквозь стены (Shift — быстрее), ещё раз G — обычная ходьба; N — следующая миссия (этап главы в части 2, следующая глава в части 1); K — пропустить диалог; поймать нельзя, еда и вода не кончаются.

## 1.0-pre47 — чёрный диалог, деревья
- Окно диалога снова чёрное, как было: автору так больше нравится. Остальной интерфейс остаётся в стиле меню.
- Во дворе части 2 гораздо больше деревьев: аллеи вдоль переулков и большой дороги, сады за стенами соседей, деревья у четырёхэтажек, абрикосы на участке Никиты (`P21_TREES`).
- Подсказка режима бога прячется, пока открыт диалог.

## 1.0-pre48 — махалля по карте
- Улица главы 1 части 2 собрана из OpenStreetMap один к одному: `tools/osm-to-map.js` берёт `assets/part2/osm/ch1-area.json` и пишет `src/part2-ch1-map.js` (111 домов, 118 участков переулков, большая дорога с кольцом, парки). Карта повёрнута на 59°, чтобы переулки махалли шли ровно, масштаб 10 пикселей на метр. Остановка — в точке автора 41.338407, 69.384910.
- Новый модуль `src/part2-ch1-street.js`: дома на настоящих местах (спрайты автора, 3+ этажа — панельки), стены дворов вдоль переулков с разрывами на перекрёстках, ворота, газовые трубы, деревья (чинары, абрикосы), фонари, припаркованные машины, кипарисы в парках у дороги. Ходить можно по переулкам, дороге и тротуарам.
- Спрайты автора (Gemini) в `assets/part2/mahalla/`: 9 домов, 5 видов стен, ворота, газовая труба, чинара, абрикос, «Волга», седан, топчан, виноградник. Дом Никиты теперь зелёный дом из этого набора, у дома стоит топчан.

## 1.0-pre49 — новые спрайты махалли
- Ещё 14 картинок автора нарезаны в `assets/part2/mahalla/`: три дома-руины, четыре новых двухэтажных дома, четыре вида ворот (деревянные, кованые, решётчатые, сломанные), стены (треснувшая, с аркой, разрушенная), восемь секций заборов, 36 кустиков: плющ, трава, сорняки.
- На улице: обычные дома махалли, на больших участках иногда двухэтажки, изредка руины; у каждой стены свой вид; ворота пяти видов; плющ на стенах; трава и сорняки у стен и под деревьями. Утренние сорняки на огороде — из того же набора.
- У всех спрайтов махалли убрана розовая кайма по краям. Чинары не растут вплотную к перекрёсткам и стали меньше, чтобы не закрывать переулок.

## 1.0-pre50 — махалля без пустот и наложений
- Карта скачана шире (1,2 × 1,2 км). На западе района в OpenStreetMap нет ни одного дома, там махалля продолжена по той же сетке: сгенерированные переулки и дворы.
- Вся расстановка перенесена в генератор `tools/osm-to-map.js`. Большие контуры из карты делятся на несколько дворов, а не растягивают один дом. Дома не увеличиваются больше чем в 1,1 раза, не заходят на переулки и не налезают друг на друга. Вдоль каждого переулка с обеих сторон идёт ряд дворов, ворота стоят перед домами.
- По траве и пустым местам теперь можно ходить. Мешают только дома, стены, машины, стволы деревьев, топчаны и остановка (`src/part2-ch1-street.js`, проверка по сетке ячеек).
- Виноградники: над топчаном во дворе Никиты и у части домов махалли (часто с топчаном под ними).
- В `docs/LOCATION_PROMPTS.md` добавлены промпты для деревьев, машин, арыка и магазина махалли.

## 1.0-pre51 — новые деревья, handoff
- Дома из соседних рядов больше не налезают друг на друга: проверяется пересечение целых спрайтов, а не только оснований.
- Семь деревьев автора: тут, пирамидальный тополь, орех, гранат, ива, вишня, айва (`assets/part2/mahalla/`). Надпись «Nano Banana» с картинки убрана. На улице деревья теперь восьми-девяти видов вперемешку с чинарами и абрикосами.
- `handoff.md` — цель, состояние, файлы, что менялось, что не сработало, открытые вопросы.

## 1.0-pre52 — парк вместо пустыря
- Где в OpenStreetMap не было домов, по снимку Яндекс Карт от автора на самом деле парк («Yuz Chinor»). Выдуманная махалля оттуда убрана. Теперь там пруд с каменным берегом, кольцевая дорожка с четырьмя круглыми площадками, дорожки к улицам, скамейки у пруда, ивы на берегу, чинары, орехи и тополя на газонах. Со стороны парка вдоль улиц дворов нет.
- Пруд нельзя переходить. На мини-карте он отмечен синим.

## 1.0-pre53 — пруд по координатам, цветы, мини-поле
- Пруд стоит по координатам автора 41.335594, 69.383873. Карта расширена на запад, чтобы парк поместился целиком. Вокруг пруда, между берегом и кольцевой дорожкой, клумбы: около тысячи цветов и кустиков травы. Ив на берегу меньше, на газоне у пруда деревьев нет, парк выглядит ухоженным. (В реальности там стройка, в игре парк уже достроен.)
- Возле участка Никиты, как на панорамах автора: мини-футбольное поле с искусственным газоном, разметкой и сеткой на столбах (вход снизу). Перед соседними домами низкие туи.

## 1.0-pre54 — космическая «2», фон меню из части 2
- В меню части 2 вместо плашки «ЧАСТЬ 2» большая цифра «2»: переливающийся градиент (жёлтый, розовый, фиолетовый, синий, голубой), тёмная обводка, фиолетово-голубое свечение, мерцающие звёздочки, подпись «часть» сверху.
- Фон меню части 2 — ночная махалля главы 1 части 2 (парк с прудом, переулки), камера медленно плывёт. Раньше фоном была деревня из главы 1 части 1.
- Три палитры меню на выбор (`p2SetPalette`): «Космос» (тёмно-фиолетовая), «Ночная махалля» (тёмно-бирюзовая с янтарём фонарей), «Закат» (персиковая с малиновым). Пока стоит прежняя кремовая, автор выбирает.
- Подпись «часть» над «2» убрана. Палитры заменены на четыре новые темы под космическую «2»: «Туманность», «Неон», «Северное сияние», «Звёздная пыль». У всех тёмные панели, светящаяся рамка, главная кнопка с градиентом.

## 1.0-pre55 — тема меню по главе
- Меню части 2 оформляется под главу, в которой игрок сейчас (по последнему сохранению; без сохранений — глава 1). Каждая глава задаёт `menuTheme` в `P2_CHAPTERS`.
- Глава 1 «Ночное приключение» — тема «Ночь»: мягкие тёмные сине-серые панели без яркого свечения, приглушённый текст, тёплая янтарная главная кнопка как свет фонаря. Фон меню чуть темнее.
- Темы «Туманность», «Неон», «Северное сияние», «Звёздная пыль» остались в запасе для следующих глав.

## 1.0-pre56 — без боковых заборов, пауза и бег в части 1
- Улица части 2: убраны боковые заборы вдоль переулков и стенки на дальней стороне переулков (мешали ходить). Остались только стены перед дворами с воротами.
- Часть 1, все главы: бег на Shift (в 1,6 раза быстрее; в главе 1 скорость по-прежнему падает от голода и жажды) и пауза на Esc или кнопкой «Пауза» (`src/pause.js`): продолжить, звук, текстуры, выход в главное меню. На паузе игра стоит.

## 1.0-pre57 — меньше кнопок
- Журнал заданий части 2 убран (кнопка, клавиша J и окно): автору не нужен.
- На компьютере в части 2 скрыты кнопки «Карта» и «Герои»: их заменяют клавиши M и Tab. На сенсорных экранах кнопки остались.
- В запас для будущих глав скачаны два варианта «Space Arp» (Centurion_of_war, CC0): ускоренный и со скрипкой — `audio/future/`. В игре пока не используются.

## 1.0-pre58 — купание в пруду, проверка ошибок
- В пруду парка можно плавать: Никита плывёт со спрайтом купания из главы 1 части 1, вокруг расходятся круги, скорость ниже, бега нет.
- Проверка карты скриптом: убраны 5 деревьев, стволы которых стояли прямо на переулках, и 6 деревьев внутри домов (генератор чистит их сам). Дома не налезают на переулки и друг на друга, все переулки, площадки и поле достижимы от остановки.
- Отчимы больше не проходят сквозь диван, стены и угол дома: у них поиск пути по сетке (`p21FindPath`) и в доме, и во дворе.
- Новый браузерный тест: купание и «нет стволов на переулках».
