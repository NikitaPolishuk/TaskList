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

## Работа с AI

Для подготовки и реализации проекта использовался OpenAI Codex. Работа строилась поэтапно с использованием навыков из [mattpocock/skills](https://github.com/mattpocock/skills):

- `/prototype` — подготовка прототипа интерфейса;
- `/grill-with-docs` — уточнение требований и терминов проекта;
- `/to-spec` — подготовка [спецификации](https://github.com/NikitaPolishuk/TaskList/issues/1);
- `/to-tickets` — разбиение спецификации на задачи в [GitHub Issues](https://github.com/NikitaPolishuk/TaskList/issues?q=is%3Aissue);
- `/implement-spec` — реализация задач, проверка и интеграция изменений.

В `AGENTS.md` и `docs/agents/` описаны правила работы агента с проектом и GitHub Issues, а в `GLOSSARY.md` — основные термины. Для проверки пользовательских сценариев добавлены сквозные тесты Playwright; публикация настроена через GitHub Actions.
