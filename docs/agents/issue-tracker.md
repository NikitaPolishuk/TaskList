# Трекер задач: GitHub

Задачи и спецификации этого репозитория хранятся в GitHub Issues. Для всех операций используй CLI `gh`.

## Правила

- **Создать issue:** `gh issue create --title "..." --body "..."`. Для многострочного описания используй here-doc.
- **Прочитать issue:** `gh issue view <number> --json number,title,body,labels,comments`.
- **Список issues:** `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`, добавив нужные фильтры по состоянию и меткам.
- **Связать дочерний issue с родительским:** используй `gh issue create --parent <parent> ...` или затем `gh issue edit <parent> --add-sub-issue <child>` (требуется `gh` 2.94 или новее). В старой версии можно вызвать `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>`. Если sub-issues недоступны, добавь в начало описания дочернего issue `Part of #<parent>`.
- **Блокирующие зависимости:** используй нативные зависимости GitHub Issues — это основное видимое в интерфейсе представление блокировок. Создай issue с `gh issue create --blocked-by <n>,<n> ...` или добавь блокировку командой `gh issue edit <child> --add-blocked-by <blocker>` (требуется `gh` 2.94 или новее). Для старой версии используй `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, где `<blocker-db-id>` — числовой database id блокирующего issue, полученный через `gh api repos/<owner>/<repo>/issues/<n> --jq .id`. Это не номер issue и не `node_id`. Если зависимости недоступны, добавь в начало описания строку `Blocked by: #<n>, #<n>`. Issue считается разблокированным, когда закрыты все его блокеры.
- **Посчитать открытые блокеры:** `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by`; ноль означает, что работу можно начинать. `gh issue view <n> --json blockedBy` показывает и закрытые блокеры, поэтому для подсчёта только открытых используй `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Комментировать:** `gh issue comment <number> --body "..."`.
- **Добавлять и удалять метки:** `gh issue edit <number> --add-label "..."` и `gh issue edit <number> --remove-label "..."`.
- **Закрыть issue:** сначала опубликуй объяснение через `gh issue comment <number> --body "..."`, затем закрой через `gh issue close <number>`.

Определяй репозиторий по `git remote -v`; запущенный внутри репозитория `gh` выберет его автоматически. Создавай issues только в репозитории пользователя. Не создавай их в `mattpocock/skills`, если пользователь не владеет этим репозиторием. В fork CLI может выбрать upstream-репозиторий, поэтому перед первым в сессии `gh issue create` проверь цель командой `gh repo view --json nameWithOwner`. Если это не репозиторий пользователя, подтверди целевой репозиторий у пользователя.

## Pull requests как источник запросов

**PRs as a request surface: no.** Внешние PR не включаются в очередь triage. Если репозиторий начнёт использовать их как запросы на функции, измени этот флаг на `yes`. Тогда для PR применяются те же метки и состояния через команды `gh pr`.

## Когда навык говорит «опубликовать в трекере задач»

Создай GitHub issue.

## Когда навык говорит «получить связанный тикет»

Прочитай его командой из раздела **Правила**.

## Операции Wayfinder

Их использует навык `/wayfinder`.

- **Карта:** один issue с меткой `wayfinder:map`, в котором собраны разделы Notes / Decisions-so-far / Fog. Создай его через `gh issue create --label wayfinder:map`.
- **Дочерняя задача:** создай issue и свяжи его с картой как sub-issue. Если sub-issues недоступны, добавь задачу в список карты и укажи в начале её описания `Part of #<map>`. Используй метку `wayfinder:<type>` (`research`, `prototype`, `grilling` или `task`). После назначения задачи отвечающему за неё разработчику добавь его в assignees.
- **Блокировки:** используй правила из раздела **Блокирующие зависимости** выше.
- **Следующая доступная задача:** выбери первый по порядку в карте открытый дочерний issue, у которого нет assignee и открытых блокеров. Для sub-issues можно использовать `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Если sub-issues недоступны, проверь дочерние задачи в списке карты и исключи назначенные или заблокированные в их описаниях.
- **Взять задачу:** выполни `gh issue edit <n> --add-assignee @me`. Это первая запись в сессию.
- **Завершить задачу:** добавь ответ командой `gh issue comment <n> --body "<answer>"`, закрой issue через `gh issue close <n>`, затем добавь ссылку на контекст (gist + link) в раздел Decisions-so-far карты.
