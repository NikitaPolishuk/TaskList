## Agent skills

### Issue tracker

Задачи и спецификации ведутся в GitHub Issues; используй CLI `gh`. См. `docs/agents/issue-tracker.md`.

### Triage labels

Используй стандартные метки `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human` и `wontfix`. См. `docs/agents/triage-labels.md`.

### Domain docs

Используй одноконтекстную схему: корневой `GLOSSARY.md` и каталог `docs/adr/`. См. `docs/agents/domain.md`.

## Контекст проекта

- Перед работой проверь текущую ветку и её историю; учитывай файлы проекта из целевой ветки при создании рабочих веток и деревьев.
- При изменении интерфейса используй `prototype.html`, `prototype.css` и `prototype.js` как исторический прототип; требования к текущему поведению уточняй по связанным GitHub Issues.
