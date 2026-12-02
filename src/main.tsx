import { StrictMode, useEffect, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const statuses = { backlog: 'Бэклог', progress: 'В разработке', review: 'На проверке', done: 'Выполнено' } as const;
type Status = keyof typeof statuses;
const priorities = { urgent: 'Срочный', high: 'Высокий', normal: 'Обычный', low: 'Низкий' } as const;
type Priority = keyof typeof priorities;
type Task = { id: string; title: string; status: Status; priority: Priority; createdAt: number };
type DialogState = { id?: string; title: string; status: Status; priority: Priority };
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

function useTaskStore() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [deleted, setDeleted] = useState<{ task: Task; index: number }[]>([]);
  const timers = useRef(new Map<string, number>());
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  function deleteTask(task: Task) {
    setDeleted(current => [...current, { task, index: tasks.findIndex(item => item.id === task.id) }]);
    setTasks(current => current.filter(item => item.id !== task.id));
    timers.current.set(task.id, window.setTimeout(() => {
      timers.current.delete(task.id);
      setDeleted(current => current.filter(item => item.task.id !== task.id));
    }, 5000));
  }
  function undoDelete(entry: { task: Task; index: number }) {
    window.clearTimeout(timers.current.get(entry.task.id));
    timers.current.delete(entry.task.id);
    setTasks(current => {
      const restored = [...current];
      restored.splice(entry.index, 0, entry.task);
      return restored;
    });
    setDeleted(current => current.filter(item => item.task.id !== entry.task.id));
  }
  function createTask(title: string, status: Status = 'backlog', priority: Priority = 'normal') {
    const trimmed = title.trim();
    if (!trimmed) return false;
    setTasks(current => [...current, { id: crypto.randomUUID(), title: trimmed, status, priority, createdAt: Date.now() }]);
    return true;
  }
  return { tasks, setTasks, deleted, deleteTask, undoDelete, createTask };
}

function TaskDialog({ dialog, setDialog, setTasks, createTask }: {
  dialog: DialogState;
  setDialog: React.Dispatch<React.SetStateAction<DialogState | null>>;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  createTask: (title: string, status?: Status, priority?: Priority) => boolean;
}) {
  return <div className="modal-backdrop"><div className="task-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-heading" onKeyDown={event => { if (event.key === 'Escape') setDialog(null); }}><h2 id="dialog-heading">{dialog.id ? 'Настройки задачи' : 'Создать задачу'}</h2><form onSubmit={event => { event.preventDefault(); const trimmed = dialog.title.trim(); if (!trimmed) return; if (dialog.id) setTasks(current => current.map(item => item.id === dialog.id ? { ...item, title: trimmed, status: dialog.status, priority: dialog.priority } : item)); else createTask(dialog.title, dialog.status, dialog.priority); setDialog(null); }}><label>Название<input autoFocus maxLength={200} value={dialog.title} onChange={event => setDialog({ ...dialog, title: event.target.value })} /></label><label>Статус<select value={dialog.status} onChange={event => setDialog({ ...dialog, status: event.target.value as Status })}>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Приоритет<select value={dialog.priority} onChange={event => setDialog({ ...dialog, priority: event.target.value as Priority })}>{Object.entries(priorities).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><div className="dialog-actions"><button type="button" onClick={() => setDialog(null)}>Отмена</button><button type="submit" disabled={!dialog.title.trim()}>Сохранить</button></div></form></div></div>;
}

function App() {
  const { tasks, setTasks, deleted, deleteTask, undoDelete, createTask } = useTaskStore();
  const [title, setTitle] = useState('');
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [search, setSearch] = useState('');
  const matchingTasks = tasks.filter(task => task.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  function addTask(event: FormEvent) {
    event.preventDefault();
    if (createTask(title)) setTitle('');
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
        {dialog && <TaskDialog dialog={dialog} setDialog={setDialog} setTasks={setTasks} createTask={createTask} />}
        {deleted.length > 0 && <div className="undo-notices">{deleted.map(entry => <div className="undo-notice" role="status" key={entry.task.id}>Задача «{entry.task.title}» удалена <button type="button" onClick={() => undoDelete(entry)}>Отменить</button></div>)}</div>}
        <p className="tip">Задачи хранятся локально в вашем браузере.</p>
      </main></div></div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
