import { StrictMode, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Task = { id: string; title: string; status: 'backlog'; priority: 'normal'; createdAt: number };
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
  const [deleted, setDeleted] = useState<{ task: Task; index: number } | null>(null);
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
      <main className="main"><div className="heading"><div><div className="eyebrow">РАБОЧЕЕ ПРОСТРАНСТВО / 01</div><h1>Мои задачи<span>.</span></h1><p>Все ваши планы и дела в одном месте.</p></div><div className="summary"><strong>{tasks.length}</strong><span>Активных задач</span></div></div>
        <div className="tabs"><span>☰ &nbsp; Список</span></div>
        <form className="form" onSubmit={addTask}><input aria-label="Название новой задачи" placeholder="Добавить задачу..." maxLength={200} value={title} onChange={event => setTitle(event.target.value)} /><button type="submit">Добавить</button></form>
        <section className="group" aria-label="Бэклог"><div className="group-heading"><h2><i />Бэклог</h2><span className="count">{tasks.length}</span></div>{tasks.length ? <ul>{tasks.map(task => <li key={task.id}><span className="task-circle" /> <span className="task-title">{task.title}</span><span className="priority">Обычный</span><button type="button" className="delete-task" aria-label="Удалить задачу" onClick={() => deleteTask(task)}>×</button></li>)}</ul> : <p className="empty">Здесь пока нет задач</p>}</section>
        {deleted && <div className="undo-notice" role="status">Задача удалена <button type="button" onClick={undoDelete}>Отменить</button></div>}
        <p className="tip">Задачи хранятся локально в вашем браузере.</p>
      </main></div></div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
