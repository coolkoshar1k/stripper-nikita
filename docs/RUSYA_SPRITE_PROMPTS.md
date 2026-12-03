# Промпты для спрайтов и портрета Руси

Генерируй в любой нейросети, которая рисует картинки (ChatGPT, Midjourney, Leonardo и т. п.).
Чтобы стиль совпал с остальными героями, приложи к запросу как образец `assets/characters/sergey_front.png`
и `assets/characters/nikita_portrait.png`, а также фото Руси.

## 1. Спрайт персонажа: 4 картинки

Нужны 4 отдельных PNG с прозрачным фоном: вид спереди, сзади, слева и справа. Персонаж стоит.
Ходьбу игра анимирует сама, отдельные кадры шага не нужны.

**Промпт (английский работает лучше):**

> Pixel art game character sprite, top-down 3/4 RPG view, full body, standing idle pose, same style and proportions as the attached reference sprite (slightly chibi, big head, dark 1-pixel outline, soft shading). A Central Asian teenage boy, about 16 years old: short straight black hair with a straight fringe over the forehead, calm face, white short-sleeve dress shirt tucked in, thin black tie, dark navy trousers, black shoes. Transparent background, no shadow, no text. Make four separate images: facing the viewer (front), back to the viewer (back), facing left (left), facing right (right). Same character, same height and scale in all four.

Сохрани как:
- `assets/characters/rusya_front.png`
- `assets/characters/rusya_back.png`
- `assets/characters/rusya_left.png`
- `assets/characters/rusya_right.png`

Размер — примерно как у Сергея (около 130×230 px), но игра сама масштабирует по высоте, точность не важна.
Важно только, чтобы вокруг персонажа не было лишнего пустого места и фон был прозрачным.

## 2. Портрет для диалогового окна

**Промпт:**

> Pixel art portrait, head and shoulders, front view, same style as the attached reference portrait (detailed pixel art, dark outline, soft lighting). A Central Asian teenage boy, about 16: short straight black hair with a straight fringe, dark brown eyes, calm slightly tired expression, white dress shirt with collar and a thin black tie. Transparent background, centered, no text, no frame.

Сохрани как `assets/characters/rusya_portrait.png` (примерно 360×420 px, вертикальный).

## После замены

Ничего в коде менять не нужно: игра подхватит новые файлы с теми же именами.
