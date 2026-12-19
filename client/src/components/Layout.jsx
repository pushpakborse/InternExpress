import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/authContext.js';

export default function Layout() {
  const { user, logout } = useAuth();
  const [error, setError] = useState(null);

  async function handleLogout() {
    setError(null);
    try {
      await logout();
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  return (
    <>
      <header className="header">
        <div className="header__inner">
          <Link to="/dashboard" className="header__brand">
            Internship Tracker
          </Link>
          <nav className="header__nav" aria-label="Main">
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/applications">Applications</NavLink>
          </nav>
          <span className="header__user">{user.name}</span>
          <button type="button" className="button button--secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="page">
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <Outlet />
      </main>
    </>
  );
}
