import Brand from './Brand.jsx';
import FlipText from './FlipText.jsx';
import RouteMap, { RouteMapTrains } from './RouteMap.jsx';
import ThemeToggle from './ThemeToggle.jsx';

/** Shared by login and register: the animated map beside a form. */
export default function AuthLayout({ children }) {
  return (
    <main className="auth">
      <div className="auth__panel">
        <Brand />
        {/* Has its own space, so the lines can never run behind the text. */}
        <div className="auth__map">
          <RouteMap />
          <RouteMapTrains />
        </div>
        <div>
          <p className="auth__tagline">
            <FlipText text="Know where every application stands." />
          </p>
          <p className="auth__summary">
            Track each internship from first application to final offer, and never miss a follow-up.
          </p>
        </div>
      </div>
      <div className="auth__side">
        <ThemeToggle />
        <div className="auth__content">{children}</div>
      </div>
    </main>
  );
}
