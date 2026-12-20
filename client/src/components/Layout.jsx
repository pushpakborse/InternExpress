import { useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/authContext.js';
import { useFlip } from '../hooks/useFlip.js';
import Brand from './Brand.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/applications', label: 'Applications' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [error, setError] = useState(null);
  const navRef = useRef(null);
  useFlip(navRef);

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
            <Brand />
          </Link>
          <nav ref={navRef} className="header__nav" aria-label="Main">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink key={to} to={to}>
                {({ isActive }) => (
                  <>
                    {label}
                    {isActive && <span className="header__marker" data-flip="marker" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <span className="header__user">{user.name}</span>
          <ThemeToggle />
          <button type="button" className="button button--secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main>
        {error && (
          <p className="alert alert--page" role="alert">
            {error}
          </p>
        )}
        {/* The new key replays the entrance on every page change. */}
        <div key={pathname} className="page page--enter">
          <Outlet />
        </div>
      </main>
    </>
  );
}
