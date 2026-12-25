# Общая таблица лидеров: как подключить

Игра на GitHub Pages — просто файлы, своей базы у неё нет. Чтобы все игроки видели одну таблицу, нужна бесплатная база Firebase Realtime Database от Google. Без неё таблица показывает только игроков этого устройства.

Аккаунт Google и согласие с условиями — только ваши, Claude этого за вас сделать не может. Дальше всё занимает несколько минут.

1. Откройте https://console.firebase.google.com, войдите и нажмите «Создать проект». Название любое, Google Analytics можно выключить.
2. В меню слева: **Realtime Database** → «Создать базу данных» → регион **Бельгия (europe-west1)** → **заблокированный режим**.
3. Вкладка **Правила** (Rules): удалите всё, вставьте текст ниже (он же в файле `docs/firebase-rules.json`) и нажмите «Опубликовать».
4. Вкладка **Данные** (Data): скопируйте адрес вида `https://…firebasedatabase.app`.
5. Пришлите адрес Claude или впишите сами в `src/online-config.js` между кавычками. Адрес не секретный: базу защищают правила.

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "players": {
      ".read": true,
      "$name": {
        ".write": "newData.exists() && newData.parent().parent().child('secrets').child($name).child('n').val() === now",
        ".validate": "newData.hasChildren(['n', 'l']) && newData.child('n').isString() && newData.child('n').val().length >= 3 && newData.child('n').val().length <= 16 && newData.child('n').val().toLowerCase() === $name && newData.child('l').val() === now",
        "n": {},
        "l": {},
        "f": { ".validate": "newData.isNumber()" },
        "e": { ".validate": "newData.isString() && newData.val().length <= 3" },
        "b": { "$chapter": { ".validate": "$chapter.matches(/^(p[1-5]|[1-6])$/) && newData.isNumber() && newData.val() >= 0 && newData.val() < 1000000" } },
        "$other": { ".validate": false }
      }
    },
    "secrets": {
      "$name": {
        ".write": "newData.exists() && (!data.exists() || data.child('k').val() === newData.child('k').val())",
        ".validate": "newData.hasChildren(['k', 'n']) && newData.child('k').isString() && newData.child('k').val().length === 9 && newData.child('n').val() === now",
        "k": {},
        "n": {},
        "$other": { ".validate": false }
      }
    }
  }
}
```

## Как это защищено

- **Имя закреплено за игроком.** Первый, кто занял имя, получает код игрока. Менять запись можно только с этим кодом, прочитать чужой код нельзя.
- **Видно всем:** имя, пройденные главы, время, концовки, когда заходил. Больше ничего не отправляется. Игра советует брать ник.
- **Накрутить можно.** Игра работает в браузере, и опытный человек подделает своё время. Чужую запись он не изменит.
- **Удалить игрока:** в консоли Firebase, вкладка «Данные», удалите его в `players` и в `secrets`.
