import Brand from './Brand.jsx';
import FlipText from './FlipText.jsx';
import RouteMap, { RouteMapTrains } from './RouteMap.jsx';
import ThemeToggle from './ThemeToggle.jsx';

/** Shared by login and register: the animated map beside a form. */
export default function AuthLayout({ children }) {
  return (
    <main className="auth">
      <div className="auth__panel">
        <RouteMap />
        <RouteMapTrains />
        <Brand />
        <p className="auth__tagline">
          <FlipText text="Know where every application stands." />
        </p>
      </div>
      <div className="auth__side">
        <ThemeToggle />
        <div className="auth__content">{children}</div>
      </div>
    </main>
  );
}
