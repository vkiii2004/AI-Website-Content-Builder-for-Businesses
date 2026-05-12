import { useCallback, useEffect, useState } from 'react';
import { AUTH_PRODUCT_TITLE } from '../appMeta.js';

const STORAGE_KEY = 'auth-ui-theme';

/** Business / workspace — Unsplash (free to use). */
const BG_IMAGE =
  'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=2000&q=80';

export default function AuthShell({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'light' || v === 'dark' ? v : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div className={`auth-shell auth-shell--${theme}`} data-auth-theme={theme}>
      <div className="auth-shell__bg" style={{ backgroundImage: `url(${BG_IMAGE})` }} aria-hidden="true" />
      <div className="auth-shell__overlay" aria-hidden="true" />
      <button
        type="button"
        className="auth-shell__theme-toggle"
        onClick={toggle}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {theme === 'dark' ? (
          <span aria-hidden="true">☀️</span>
        ) : (
          <span aria-hidden="true">🌙</span>
        )}
        <span className="auth-shell__theme-label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
      </button>
      <div className="auth-shell__inner">
        <header className="auth-shell__header">
          <p className="auth-shell__product">{AUTH_PRODUCT_TITLE}</p>
        </header>
        <div className="auth-shell__card-wrap">{children}</div>
      </div>
    </div>
  );
}
