import { useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '../utils/motion.js';

const root = document.documentElement;

function saveTheme(theme) {
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage can be blocked. The theme then lasts until the page is closed.
  }
}

/** public/theme.js sets the first theme before the page is drawn, so there is no flash. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(root.dataset.theme);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  function handleClick(event) {
    const applyTheme = () => {
      root.dataset.theme = nextTheme;
      flushSync(() => setTheme(nextTheme));
    };
    saveTheme(nextTheme);

    if (!document.startViewTransition || prefersReducedMotion()) {
      applyTheme();
      return;
    }

    // The new theme spreads out in a circle from the middle of this button.
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    root.style.setProperty('--reveal-x', `${left + width / 2}px`);
    root.style.setProperty('--reveal-y', `${top + height / 2}px`);
    document.startViewTransition(applyTheme);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
      onClick={handleClick}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <mask id="moon-mask">
          <rect width="24" height="24" fill="#fff" />
          <circle className="theme-toggle__bite" cx="24" cy="4" r="5.6" fill="#000" />
        </mask>
        <circle className="theme-toggle__disc" cx="12" cy="12" r="5" mask="url(#moon-mask)" />
        <path
          className="theme-toggle__rays"
          d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"
        />
      </svg>
    </button>
  );
}
