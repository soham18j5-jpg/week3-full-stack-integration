import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client.js';
import TaskForm from '../components/TaskForm.jsx';

export default function TodosPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [completedFilter, setCompletedFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (completedFilter !== 'all') params.completed = completedFilter;
      if (priorityFilter) params.priority = priorityFilter;
      const { data } = await apiClient.get('/tasks', { params });
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [completedFilter, priorityFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  async function handleCreateTask(payload) {
    setBusy(true);
    setError('');
    try {
      const { data } = await apiClient.post('/tasks', payload);
      setTasks((prev) => [data.task, ...prev]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleComplete(task) {
    setError('');
    try {
      const { data } = await apiClient.patch(`/tasks/${task._id}`, {
        completed: !task.completed,
      });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? data.task : t)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
    }
  }

  async function handleDeleteTask(taskId) {
    setError('');
    try {
      await apiClient.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.');
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Create New To-Do</h2>
        <TaskForm onSubmit={handleCreateTask} busy={busy} submitLabel="Create To-Do" />
      </div>

      <div className="toolbar">
        <h2 style={{ margin: 0 }}>My To-Dos ({tasks.length})</h2>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <select
            aria-label="Filter by completion"
            value={completedFilter}
            onChange={(e) => setCompletedFilter(e.target.value)}
            style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <option value="all">All Statuses</option>
            <option value="false">Pending</option>
            <option value="true">Completed</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            No tasks match the current filter. Create one above!
          </p>
        </div>
      ) : (
        <div className="todo-list">
          {tasks.map((task) => (
            <div key={task._id} className={`todo-item ${task.completed ? 'completed' : ''}`}>
              <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggleComplete(task)}
                  aria-label={`Mark ${task.title} completed`}
                  style={{ marginTop: '0.35rem', width: '1.1rem', height: '1.1rem' }}
                />
                <div>
                  <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem' }}>{task.title}</h3>
                  {task.description && (
                    <p style={{ margin: '0 0 0.5rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
                      {task.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    {task.dueDate && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                <Link to={`/todos/${task._id}`} className="btn btn-secondary">
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleDeleteTask(task._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
