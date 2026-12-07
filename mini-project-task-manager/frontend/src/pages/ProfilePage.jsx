import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTasks } from '../context/TaskContext.jsx';

export default function ProfilePage() {
  const { user } = useAuth();
  const { stats, fetchStats } = useTasks();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="container">
      <div className="card">
        <h1 style={{ marginTop: 0 }}>User Profile</h1>
        <p style={{ margin: '0.35rem 0' }}>
          <strong>Name:</strong> {user?.name}
        </p>
        <p style={{ margin: '0.35rem 0' }}>
          <strong>Email:</strong> {user?.email}
        </p>
        <p style={{ margin: '0.35rem 0', color: 'var(--muted)' }}>
          <strong>Completed Tasks:</strong> {stats.done} of {stats.total}
        </p>
      </div>
    </div>
  );
}
