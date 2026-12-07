import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/client.js';
import TaskForm from '../components/TaskForm.jsx';
import { useTasks } from '../context/TaskContext.jsx';

export default function EditTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateTask } = useTasks();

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
        if (active) setError(err.response?.data?.message || 'Unable to load task.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTask();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSave(formData) {
    setBusy(true);
    setError('');
    try {
      await updateTask(id, formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <p style={{ color: 'var(--muted)' }}>Loading task details...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/dashboard">&larr; Back to Dashboard</Link>
      </div>
      {error && <div className="alert-error">{error}</div>}
      {task && (
        <div className="card">
          <h1 style={{ marginTop: 0 }}>Edit Task</h1>
          <TaskForm
            initialValues={task}
            onSubmit={handleSave}
            submitLabel="Update Task"
            busy={busy}
          />
        </div>
      )}
    </div>
  );
}
