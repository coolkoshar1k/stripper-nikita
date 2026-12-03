# Промпты для спрайтов и портрета отца Никиты

Генерируй в любой нейросети, которая рисует картинки (ChatGPT, Midjourney, Leonardo и т. п.).
Чтобы стиль совпал с остальными героями, приложи к запросу как образец `assets/characters/sergey_front.png`
и `assets/characters/nikita_portrait.png`.

## 1. Спрайт персонажа: 4 картинки

Нужны 4 отдельных PNG с прозрачным фоном: вид спереди, сзади, слева и справа. Персонаж стоит.
Ходьбу игра анимирует сама, отдельные кадры шага не нужны.

**Промпт (английский работает лучше):**

> Pixel art game character sprite, top-down 3/4 RPG view, full body, standing idle pose, same style and proportions as the attached reference sprite (slightly chibi, big head, dark 1-pixel outline, soft shading). An adult man, about 40 years old, tall and muscular with broad shoulders: completely bald shiny head, short neat dark-brown full beard, thick dark eyebrows, tired serious expression, light skin. He wears a plain dark grey hoodie with the hood down, black jeans and dark sneakers. He should look clearly older and bigger than the teenage reference character (about 15% taller). Transparent background, no shadow, no text. Make four separate images: facing the viewer (front), back to the viewer (back), facing left (left), facing right (right). Same character, same height and scale in all four.

Сохрани как:
- `assets/characters/father_front.png`
- `assets/characters/father_back.png`
- `assets/characters/father_left.png`
- `assets/characters/father_right.png`

Игра сама масштабирует по высоте, точный размер не важен. Важно только, чтобы вокруг персонажа
не было лишнего пустого места и фон был прозрачным.

## 2. Портрет для диалогового окна

**Промпт:**

> Pixel art portrait, head and shoulders, front view, same style as the attached reference portrait (detailed pixel art, dark outline, soft lighting). An adult man about 40: completely bald shiny head, short neat dark-brown full beard, thick dark eyebrows, brown eyes, tired serious and slightly sad expression, broad shoulders, dark grey hoodie with the hood down. Transparent background, centered, no text, no frame.

Сохрани как `assets/characters/father_portrait.png` (примерно 360×420 px, вертикальный).

## Если нужен вариант в капюшоне

Тень в капюшоне рисуется кодом, отдельная картинка не нужна. Но если захочешь, добавь в конец промпта спрайта:
*"Second version: the same man with the hood up, face in shadow."* — и пришли, я подключу.

## После замены

Ничего в коде менять не нужно: игра подхватит новые файлы с теми же именами (сейчас там лежит мой временный вариант).
