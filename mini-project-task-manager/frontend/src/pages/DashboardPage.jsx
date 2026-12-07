import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTasks } from '../context/TaskContext.jsx';

export default function DashboardPage() {
  const {
    tasks,
    stats,
    filters,
    loading,
    error,
    fetchTasks,
    fetchStats,
    updateTask,
    deleteTask,
    setFilters,
    resetFilters,
  } = useTasks();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const handle = setTimeout(() => {
      fetchTasks(filters);
    }, 150);
    return () => clearTimeout(handle);
  }, [filters, fetchTasks]);

  async function handleQuickStatusChange(task, nextStatus) {
    await updateTask(task._id, { status: nextStatus });
  }

  return (
    <div className="container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 0.25rem' }}>Task Dashboard</h1>
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            Track progress, filter tasks, and manage attachments end to end.
          </p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          + New Task
        </Link>
      </div>

      <section className="stats-grid" aria-label="Task summary">
        <div className="stat-card">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">To Do</div>
          <div className="stat-value">{stats.todo}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Progress</div>
          <div className="stat-value" style={{ color: '#7dd3fc' }}>
            {stats.inProgress}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Done</div>
          <div className="stat-value" style={{ color: '#86efac' }}>
            {stats.done}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Overdue</div>
          <div className="stat-value" style={{ color: stats.overdue > 0 ? '#fca5a5' : 'inherit' }}>
            {stats.overdue}
          </div>
        </div>
      </section>

      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <input
            type="search"
            aria-label="Search tasks"
            placeholder="Search by title, description, or category..."
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
          />

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => setFilters({ status: e.target.value })}
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => setFilters({ priority: e.target.value })}
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => setFilters({ category: e.target.value })}
          >
            <option value="All">All Categories</option>
            {stats.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort tasks"
            value={filters.sortBy}
            onChange={(e) => setFilters({ sortBy: e.target.value })}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority (High-Low)</option>
          </select>
        </div>

        {(filters.search || filters.status || filters.priority || filters.category !== 'All') && (
          <div style={{ marginTop: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            No tasks found. Try adjusting filters or create a new task.
          </p>
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
            <article key={task._id} className="task-card">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flex: 1 }}>
                {task.attachmentUrl && (
                  <img
                    src={task.attachmentUrl}
                    alt={`${task.title} attachment`}
                    className="task-thumb"
                  />
                )}
                <div>
                  <h3 style={{ margin: '0 0 0.3rem' }}>{task.title}</h3>
                  {task.description && (
                    <p style={{ margin: '0 0 0.55rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {task.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`badge badge-${task.status}`}>{task.status}</span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    <span className="badge badge-todo">{task.category || 'General'}</span>
                    {task.dueDate && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                        Due {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  aria-label={`Change status for ${task.title}`}
                  value={task.status}
                  onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                  style={{
                    padding: '0.48rem 0.65rem',
                    borderRadius: '8px',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                <Link to={`/tasks/${task._id}`} className="btn btn-secondary">
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => deleteTask(task._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
