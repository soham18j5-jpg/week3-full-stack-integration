import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TaskForm from '../components/TaskForm.jsx';
import { useTasks } from '../context/TaskContext.jsx';

export default function CreateTaskPage() {
  const { createTask } = useTasks();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(formData) {
    setBusy(true);
    setError('');
    try {
      await createTask(formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/dashboard">&larr; Back to Dashboard</Link>
      </div>
      <div className="card">
        <h1 style={{ marginTop: 0 }}>Create New Task</h1>
        {error && <div className="alert-error">{error}</div>}
        <TaskForm onSubmit={handleCreate} submitLabel="Create Task" busy={busy} />
      </div>
    </div>
  );
}
