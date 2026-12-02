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

Адрес GitHub Pages: [https://nikitapolishuk.github.io/TaskList/](https://nikitapolishuk.github.io/TaskList/). GitHub Pages настроен с источником GitHub Actions; публикация ожидает обновления ветки `main` и пока не подтверждена. Workflow `.github/workflows/pages.yml` собирает и развёртывает приложение при обновлении `main`.

## AI-инструменты

При реализации использовались ChatGPT и OpenAI Codex для работы со спецификацией, написания и проверки кода и тестов.
