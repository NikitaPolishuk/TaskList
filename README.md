# TaskList

Одностраничный список задач на React и TypeScript. Задачи хранятся в localStorage текущего браузера и не синхронизируются между устройствами.

## Запуск

Требуется Node.js 22 или новее.

```sh
npm ci
npm run dev
```

Откройте адрес, который выведет Vite. Для сборки и проверки:

```sh
npm run build
npx playwright install chromium
npm run test:e2e
```

## Публикация

Адрес GitHub Pages: [https://nikitapolishuk.github.io/TaskList/](https://nikitapolishuk.github.io/TaskList/). GitHub Pages использует GitHub Actions: workflow `.github/workflows/pages.yml` собирает и развёртывает приложение при обновлении ветки `dev`.

## AI-инструменты

При реализации использовались ChatGPT и OpenAI Codex для работы со спецификацией, написания и проверки кода и тестов.
