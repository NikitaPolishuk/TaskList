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

Адрес GitHub Pages: [https://nikitapolishuk.github.io/TaskList/](https://nikitapolishuk.github.io/TaskList/). Публикация пока не подтверждена: для неё нужно включить GitHub Pages с источником GitHub Actions в настройках репозитория и обновить ветку `main`. Workflow `.github/workflows/pages.yml` собирает и развёртывает приложение при обновлении `main`.

## AI-инструменты

При реализации использовались ChatGPT и OpenAI Codex для работы со спецификацией, написания и проверки кода и тестов.
