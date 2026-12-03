# Как выложить игру на GitHub

Репозиторий — это папка `game-project` (в ней лежит `index.html`). На GitHub уйдёт около 400 файлов и ~55 МБ.
Что **не** уйдёт, задано в `.gitignore`:

| Не выкладывается | Почему |
|---|---|
| `.claude/` | рабочая папка Claude Code: тестовые скриншоты (~18 МБ), исходники картинок, локальные настройки |
| `assets/chapter3/farm_packs/` | исходные паки ассетов (~2300 файлов). Игра берёт только скопированные спрайты из `assets/chapter3/tiles/`, а лицензии паков не разрешают выкладывать сами файлы паков |
| `audio/new_pool_music.mp3` | трек бассейна — ремикс чужой песни, не свободная лицензия. Без него в бассейне играет обычная музыка |
| `node_modules/`, логи, `Thumbs.db`, `desktop.ini` | служебный мусор |

Сами файлы на компьютере остаются — они просто не попадут в репозиторий.

## 0. Перед выкладкой — проверь

1. **Тесты:** в папке `game-project` выполнить `node tests/run.js` и `node tests/run-browser.js` — всё должно быть ✓.
2. **Личное.** Репозиторий будет публичным, его увидят все:
   - портреты в `assets/characters/*_portrait.png` — если там **настоящие фото друзей** (например, портрет Сергея
     похож на фотографию), спроси у них разрешения или замени на нарисованные;
   - имена друзей в диалогах — то же самое;
   - пароль разработчика и логика личного кода видны в коде (`src/boot.js`, `src/core.js`) — это нормально для
     браузерной игры, просто имей в виду.
3. **Лицензии ассетов** — в `docs/CREDITS_AND_LICENSES.md` и `audio/CREDITS.md`. Пак RedTramway («Cute Soviet
   Pixel Pack») разрешает использовать картинки в игре, но запрещает распространять их как отдельные файлы;
   в публичном репозитории файлы лежат открыто. Если хочешь перестраховаться — сделай репозиторий **Private**
   (GitHub Pages для приватных репозиториев доступен только на платных тарифах) или спроси автора пака.
4. **Лицензия кода** (по желанию): если хочешь, чтобы другие могли использовать твой код, добавь файл `LICENSE`
   (на GitHub: Add file → Create new file → имя `LICENSE` → кнопка «Choose a license template»). Без него код
   «все права защищены» — смотреть можно, использовать нельзя.

## Способ 1 — GitHub Desktop (без командной строки)

1. Зарегистрируйся на https://github.com и установи GitHub Desktop: https://desktop.github.com
2. В GitHub Desktop: **File → Add local repository** → выбери папку `game-project`.
   Он скажет, что это не репозиторий, — нажми **create a repository** (имя, например, `stripper-nikita`), «Create repository».
3. Слева будет список файлов — проверь, что там **нет** `.claude` и `farm_packs`.
4. Внизу слева напиши описание, например «Первая версия», нажми **Commit to main**.
5. Сверху нажми **Publish repository**. Сними галочку «Keep this code private», если игра должна быть открытой.

## Способ 2 — командная строка (git уже установлен)

Сначала создай пустой репозиторий на сайте: https://github.com/new → имя `stripper-nikita` → **без** README и .gitignore → Create.
Потом в PowerShell:

```powershell
cd "C:\Users\HP Envy\Desktop\СН\Версии\1.900\game-project"
```
```powershell
git init -b main
```
```powershell
git add .
```
```powershell
git status
```
(в списке не должно быть `.claude/` и `farm_packs/`)
```powershell
git commit -m "Первая версия игры"
```
```powershell
git remote add origin https://github.com/ТВОЙ_ЛОГИН/stripper-nikita.git
```
```powershell
git push -u origin main
```

При первом `push` откроется окно входа в GitHub — войди своим аккаунтом.

## Игра в интернете: GitHub Pages

1. На странице репозитория: **Settings → Pages**.
2. «Source»: **Deploy from a branch**, «Branch»: **main**, папка **/(root)** → Save.
3. Через 1–2 минуты игра будет по адресу `https://ТВОЙ_ЛОГИН.github.io/stripper-nikita/`.
   Файл `.nojekyll` уже лежит в проекте — он нужен, чтобы GitHub не трогал файлы.

## После выкладки

- Вкладка **Actions** на GitHub: при каждой загрузке там сами запускаются тесты (`.github/workflows/tests.yml`).
  Зелёная галочка — всё в порядке, красный крестик — открой, там будет видно, какой тест упал.
- Обновить игру: GitHub Desktop → Commit → **Push origin**; или в PowerShell
  `git add .`, `git commit -m "что изменил"`, `git push`.
