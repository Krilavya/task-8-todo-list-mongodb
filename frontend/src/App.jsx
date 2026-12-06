import { useCallback, useEffect, useMemo, useState } from "react";
import { createTask, deleteTask, getTasks, toggleTask, updateTask } from "./api";

const emptyForm = { title: "", description: "", priority: "medium", dueDate: "" };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const { data } = await getTasks();
      setTasks(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to the API. Check that backend and MongoDB are running.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const counts = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length
  }), [tasks]);

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const text = `${task.title} ${task.description}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesFilter = filter === "all" ||
      (filter === "completed" && task.completed) ||
      (filter === "pending" && !task.completed);
    return matchesSearch && matchesFilter;
  }), [tasks, search, filter]);

  function handleChange(e) {
    setForm(current => ({ ...current, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    setError("");
    const payload = { ...form, title: form.title.trim(), dueDate: form.dueDate || null };
    try {
      if (editingId) await updateTask(editingId, payload);
      else await createTask(payload);
      setForm(emptyForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      const details = err.response?.data?.errors?.join(" ");
      setError(details || err.response?.data?.message || "Unable to save task.");
    } finally { setSaving(false); }
  }

  function startEdit(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleToggle(id) {
    try { await toggleTask(id); await loadTasks(); }
    catch (err) { setError(err.response?.data?.message || "Unable to update task status."); }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this task?")) return;
    try { await deleteTask(id); await loadTasks(); }
    catch (err) { setError(err.response?.data?.message || "Unable to delete task."); }
  }

  function cancelEdit() { setEditingId(null); setForm(emptyForm); }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">✓</span> TaskFlow</a>
        <span className="api-status"><span className="status-dot"/> MongoDB connected app</span>
      </header>

      <section className="hero">
        <div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Make today <span>count.</span></h1><p className="hero-copy">A little progress each day adds up to big results.</p></div>
        <div className="hero-icon" aria-hidden="true">✦</div>
      </section>

      <section className="stats">
        <article className="stat-card"><span className="stat-label">Total tasks</span><strong>{counts.total}</strong><span className="stat-icon purple">▤</span></article>
        <article className="stat-card"><span className="stat-label">Pending</span><strong>{counts.pending}</strong><span className="stat-icon orange">◷</span></article>
        <article className="stat-card"><span className="stat-label">Completed</span><strong>{counts.completed}</strong><span className="stat-icon green">✓</span></article>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}

      <section className="content-grid">
        <form className="panel task-form" onSubmit={handleSubmit}>
          <div className="panel-heading"><div><p className="eyebrow">{editingId ? "UPDATE DETAILS" : "GET IT OUT OF YOUR HEAD"}</p><h2>{editingId ? "Edit task" : "Create a task"}</h2></div><span className="heading-icon">＋</span></div>
          <label>Task title <span className="required">*</span></label>
          <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Finish assignment" maxLength="120" required/>
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Add a few details..." rows="3"/>
          <div className="form-row">
            <div><label>Priority</label><select name="priority" value={form.priority} onChange={handleChange}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
            <div><label>Due date</label><input type="date" name="dueDate" value={form.dueDate} onChange={handleChange}/></div>
          </div>
          <button className="primary-button" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "＋ Add task"}</button>
          {editingId && <button type="button" className="text-button" onClick={cancelEdit}>Cancel editing</button>}
        </form>

        <section className="panel list-panel">
          <div className="list-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>Your tasks <span className="count-pill">{visibleTasks.length}</span></h2></div></div>
          <div className="toolbar">
            <div className="search-box"><span>⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..."/></div>
            <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter tasks"><option value="all">All tasks</option><option value="pending">Pending</option><option value="completed">Completed</option></select>
          </div>
          {loading ? <div className="empty-state">Loading tasks...</div> :
            visibleTasks.length === 0 ? <div className="empty-state"><div className="empty-icon">✧</div><h3>No tasks found</h3><p>Add a task or change your search/filter.</p></div> :
            <div className="task-list">{visibleTasks.map(task => (
              <article className={`task-item ${task.completed ? "is-complete" : ""}`} key={task._id}>
                <button className={`check-button ${task.completed ? "checked" : ""}`} onClick={() => handleToggle(task._id)} aria-label={task.completed ? "Mark pending" : "Mark completed"}>{task.completed ? "✓" : ""}</button>
                <div className="task-main"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}
                  <div className="task-meta"><span className={`priority priority-${task.priority}`}>{task.priority}</span>{task.dueDate && <span className="due-date">Due {task.dueDate.slice(0,10)}</span>}<span className="task-state">{task.completed ? "Completed" : "Pending"}</span></div>
                </div>
                <div className="task-actions"><button onClick={() => startEdit(task)} aria-label="Edit task" title="Edit">✎</button><button className="delete-action" onClick={() => handleDelete(task._id)} aria-label="Delete task" title="Delete">⌫</button></div>
              </article>
            ))}</div>
          }
        </section>
      </section>
      <footer>Built with React.js · Node.js · Express.js · MongoDB · Mongoose</footer>
    </main>
  );
}
