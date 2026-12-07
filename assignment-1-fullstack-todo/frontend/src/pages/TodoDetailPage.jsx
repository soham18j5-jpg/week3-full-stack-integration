import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/client.js';
import TaskForm from '../components/TaskForm.jsx';

export default function TodoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadTask() {
      try {
        const { data } = await apiClient.get(`/tasks/${id}`);
        if (active) setTask(data.task);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Task not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTask();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleUpdate(payload) {
    setBusy(true);
    setError('');
    try {
      await apiClient.put(`/tasks/${id}`, payload);
      navigate('/todos');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <p>Loading task...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/todos">&larr; Back to My Tasks</Link>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {task && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Edit To-Do</h2>
          <TaskForm
            initialValues={task}
            onSubmit={handleUpdate}
            submitLabel="Save Changes"
            busy={busy}
          />
        </div>
      )}
    </div>
  );
}
