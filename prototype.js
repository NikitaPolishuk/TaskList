const storageKey = 'tasklist-prototype-v1';
let tasks = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) tasks = saved.filter(t => t && typeof t.id === 'string' && typeof t.title === 'string');
} catch { document.querySelector('#tip').textContent = 'Не удалось прочитать сохранённые задачи.'; }
let filter = 'all';
let query = '';
const groups = document.querySelector('#groups');
const input = document.querySelector('#input');
const tip = document.querySelector('#tip');
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(tasks)); }
  catch { tip.textContent = 'Не удалось сохранить задачи в браузере.'; tip.classList.add('notice'); }
  render();
}
function setFilter(value) {
  filter = value;
  document.querySelectorAll('[data-filter]').forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
function render() {
  groups.replaceChildren();
  const done = tasks.filter(task => task.done).length;
  document.querySelector('#summary').textContent = `${tasks.length - done} активных · ${done} выполнено`;
  for (const completed of [false, true]) {
    if ((filter === 'active' && completed) || (filter === 'done' && !completed)) continue;
    const items = tasks.filter(task => Boolean(task.done) === completed && task.title.toLocaleLowerCase().includes(query));
    const group = document.createElement('section'); group.className = 'group';
    const head = document.createElement('div'); head.className = 'group-head';
    const badge = document.createElement('span'); badge.className = 'badge' + (completed ? ' done' : ''); badge.textContent = completed ? '✓  ВЫПОЛНЕНО' : '○  К ВЫПОЛНЕНИЮ';
    const number = document.createElement('span'); number.className = 'group-count'; number.textContent = items.length;
    head.append(badge, number);
    const table = document.createElement('div'); table.className = 'table';
    table.innerHTML = '<div class="table-head"><span>НАЗВАНИЕ</span><span>СТАТУС</span><span></span></div>';
    if (!items.length) {
      const empty = document.createElement('div'); empty.className = 'empty';
      empty.textContent = query ? 'Ничего не найдено.' : completed ? 'Здесь появятся выполненные задачи.' : 'Пока задач нет. Добавьте первую выше.';
      table.append(empty);
    }
    for (const task of items) {
      const row = document.createElement('div'); row.className = 'task' + (completed ? ' done' : '');
      const main = document.createElement('div'); main.className = 'task-main';
      const check = document.createElement('input'); check.type = 'checkbox'; check.id = 'task-' + task.id; check.checked = completed;
      check.addEventListener('change', () => { task.done = check.checked; save(); });
      const label = document.createElement('label'); label.htmlFor = check.id; label.textContent = task.title;
      main.append(check, label);
      const status = document.createElement('span'); status.className = 'status'; status.textContent = completed ? 'Выполнено' : 'К выполнению';
      const actions = document.createElement('div'); actions.className = 'task-actions';
      const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'edit'; edit.textContent = '✎'; edit.setAttribute('aria-label', 'Изменить задачу: ' + task.title);
      edit.addEventListener('click', () => {
        const form = document.createElement('form'); form.className = 'edit-form';
        const field = document.createElement('input'); field.value = task.title; field.maxLength = 200; field.required = true; field.setAttribute('aria-label', 'Новое название задачи');
        const submit = document.createElement('button'); submit.type = 'submit'; submit.textContent = 'Готово';
        const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Отмена'; cancel.onclick = render;
        form.append(field, submit, cancel); label.replaceWith(form); field.focus(); field.select();
        form.addEventListener('submit', event => { event.preventDefault(); const title = field.value.trim(); if (!title) return; task.title = title; save(); });
        field.addEventListener('keydown', event => { if (event.key === 'Escape') render(); });
      });
      const del = document.createElement('button'); del.type = 'button'; del.className = 'delete'; del.textContent = '×'; del.setAttribute('aria-label', 'Удалить задачу: ' + task.title);
      del.onclick = () => { tasks = tasks.filter(item => item.id !== task.id); save(); };
      actions.append(edit, del); row.append(main, status, actions); table.append(row);
    }
    group.append(head, table); groups.append(group);
  }
}
document.querySelector('#form').addEventListener('submit', event => {
  event.preventDefault(); const title = input.value.trim(); if (!title) return;
  tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2), title, done: false });
  input.value = ''; document.querySelector('#search').value = ''; query = ''; setFilter('all'); save(); input.focus();
});
document.querySelector('#focus-add').onclick = () => input.focus();
document.querySelectorAll('[data-filter]').forEach(button => button.onclick = () => { setFilter(button.dataset.filter); render(); });
document.querySelector('#search').addEventListener('input', event => { query = event.target.value.trim().toLocaleLowerCase(); render(); });
render();
