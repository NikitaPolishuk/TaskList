import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const statuses = { backlog: 'Бэклог', progress: 'В разработке', review: 'На проверке', done: 'Выполнено' } as const;
type Status = keyof typeof statuses;
const priorities = { urgent: 'Срочный', high: 'Высокий', normal: 'Обычный', low: 'Низкий' } as const;
type Priority = keyof typeof priorities;
type Task = { id: string; title: string; status: Status; priority: Priority; createdAt: number };
const priorityOrder: Priority[] = ['urgent', 'high', 'normal', 'low'];
const storageKey = 'tasklist.tasks';

function loadTasks(): Task[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [title, setTitle] = useState('');
  const [dialog, setDialog] = useState<{ id?: string; title: string; status: Status; priority: Priority } | null>(null);
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  const [deleted, setDeleted] = useState<{ task: Task; index: number } | null>(null);
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [search, setSearch] = useState('');
  const matchingTasks = tasks.filter(task => task.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(tasks)); }, [tasks]);

  useEffect(() => {
    if (!deleted) return;
    const timer = window.setTimeout(() => setDeleted(null), 5000);
    return () => window.clearTimeout(timer);
  }, [deleted]);

  function deleteTask(task: Task) {
    setDeleted({ task, index: tasks.findIndex(item => item.id === task.id) });
    setTasks(current => current.filter(item => item.id !== task.id));
  }

  function undoDelete() {
    if (!deleted) return;
    setTasks(current => {
      const restored = [...current];
      restored.splice(deleted.index, 0, deleted.task);
      return restored;
    });
    setDeleted(null);
  }

  function addTask(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks(current => [...current, { id: crypto.randomUUID(), title: trimmed, status: 'backlog', priority: 'normal', createdAt: Date.now() }]);
    setTitle('');
  }

  return <div className="shell">
    <aside className="sidebar"><div className="brand">tasks<span>.</span></div><div className="workspace-name">РАБОЧЕЕ ПРОСТРАНСТВО</div><div className="nav-item">▤ <span>Мои задачи</span></div><p className="side-bottom"><strong>Всё под контролем.</strong><br />Ваши задачи сохраняются в этом браузере.</p></aside>
    <div className="content"><header className="topbar">Рабочее пространство <span>/</span> <b>Мои задачи</b><div className="profile" aria-label="Рабочее пространство">✓</div></header>
      <main className="main"><div className="heading"><div><div className="eyebrow">РАБОЧЕЕ ПРОСТРАНСТВО / 01</div><h1>Мои задачи<span>.</span></h1><p>Все ваши планы и дела в одном месте.</p></div><div className="summary"><strong>{tasks.filter(task => task.status !== 'done').length}</strong><span>Активных задач</span><strong>{tasks.filter(task => task.status === 'done').length}</strong><span>Выполнено</span></div></div>
        <div className="tabs"><span>☰ &nbsp; Список</span></div>
        <form className="form" onSubmit={addTask}><input aria-label="Название новой задачи" placeholder="Добавить задачу..." maxLength={200} value={title} onChange={event => setTitle(event.target.value)} /><button type="submit">Добавить</button></form>
        <input className="search" type="search" aria-label="Поиск задач" placeholder="Поиск задач..." value={search} onChange={event => setSearch(event.target.value)} />
        <nav className="filters" aria-label="Фильтр статуса">{(['all', ...Object.keys(statuses)] as (Status | 'all')[]).map(status => <button key={status} type="button" className={filter === status ? 'selected' : ''} aria-pressed={filter === status} onClick={() => setFilter(status)}>{status === 'all' ? 'Все' : statuses[status]}</button>)}</nav>
        <label className="mobile-filter">Статус <select aria-label="Фильтр статуса" value={filter} onChange={event => setFilter(event.target.value as Status | 'all')}><option value="all">Все</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {search.trim() && !matchingTasks.some(task => filter === 'all' || task.status === filter) && <p className="empty" role="status">Задачи не найдены</p>}
        {(Object.keys(statuses) as Status[]).filter(status => filter === 'all' || filter === status).map(status => {
          const group = matchingTasks.filter(task => task.status === status).sort((a, b) => priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority));
          return <section className="group" aria-label={statuses[status]} key={status}><div className="group-heading"><h2><i className={`status-${status}`} />{statuses[status]}</h2><span className="count">{group.length}</span>{status === 'backlog' && <button type="button" className="create-task" onClick={() => setDialog({ title: '', status: 'backlog', priority: 'normal' })}>Создать задачу</button>}</div>{group.length ? <ul>{group.map(task => <li key={task.id}><span className="task-circle" /> {editing?.id === task.id ? <input className="task-title inline-title" aria-label="Название задачи" autoFocus maxLength={200} value={editing.title} onChange={event => setEditing({ ...editing, title: event.target.value })} onKeyDown={event => { if (event.key === 'Escape') setEditing(null); if (event.key === 'Enter' && editing.title.trim()) { setTasks(current => current.map(item => item.id === task.id ? { ...item, title: editing.title.trim() } : item)); setEditing(null); } }} /> : <button type="button" className="task-title rename-task" aria-label={`Переименовать задачу ${task.title}`} onClick={() => setEditing({ id: task.id, title: task.title })}>{task.title}</button>}<select aria-label={`Статус задачи ${task.title}`} value={task.status} onChange={event => setTasks(current => current.map(item => item.id === task.id ? { ...item, status: event.target.value as Status } : item))}>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><select className={`priority priority-${task.priority}`} aria-label={`Приоритет задачи ${task.title}`} value={task.priority} onChange={event => setTasks(current => current.map(item => item.id === task.id ? { ...item, priority: event.target.value as Priority } : item))}>{Object.entries(priorities).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><button type="button" className="settings-task" aria-label="Настройки задачи" onClick={() => setDialog({ id: task.id, title: task.title, status: task.status, priority: task.priority })}>⚙</button><button type="button" className="delete-task" aria-label="Удалить задачу" onClick={() => deleteTask(task)}>×</button></li>)}</ul> : <p className="empty">Здесь пока нет задач</p>}</section>;
        })}
        {dialog && <div className="modal-backdrop"><div className="task-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-heading" onKeyDown={event => { if (event.key === 'Escape') setDialog(null); }}><h2 id="dialog-heading">{dialog.id ? 'Настройки задачи' : 'Создать задачу'}</h2><form onSubmit={event => { event.preventDefault(); const trimmed = dialog.title.trim(); if (!trimmed) return; if (dialog.id) setTasks(current => current.map(item => item.id === dialog.id ? { ...item, title: trimmed, status: dialog.status, priority: dialog.priority } : item)); else setTasks(current => [...current, { id: crypto.randomUUID(), title: trimmed, status: dialog.status, priority: dialog.priority, createdAt: Date.now() }]); setDialog(null); }}><label>Название<input autoFocus maxLength={200} value={dialog.title} onChange={event => setDialog({ ...dialog, title: event.target.value })} /></label><label>Статус<select value={dialog.status} onChange={event => setDialog({ ...dialog, status: event.target.value as Status })}>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Приоритет<select value={dialog.priority} onChange={event => setDialog({ ...dialog, priority: event.target.value as Priority })}>{Object.entries(priorities).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><div className="dialog-actions"><button type="button" onClick={() => setDialog(null)}>Отмена</button><button type="submit" disabled={!dialog.title.trim()}>Сохранить</button></div></form></div></div>}
        {deleted && <div className="undo-notice" role="status">Задача удалена <button type="button" onClick={undoDelete}>Отменить</button></div>}
        <p className="tip">Задачи хранятся локально в вашем браузере.</p>
      </main></div></div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
