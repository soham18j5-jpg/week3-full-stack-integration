import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/todos" className="brand">
          Full Stack To-Do
        </Link>
        <nav className="nav-links">
          {isAuthenticated ? (
            <>
              <Link to="/todos">My Tasks</Link>
              <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                {user?.name}
              </span>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
