import { APP_CREDIT, APP_TAGLINE } from '../appMeta.js';

export default function AppFooter() {
  const version = import.meta.env.VITE_APP_VERSION ?? '1.0.0';
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="app-footer-inner">
        <span className="app-footer-credit">{APP_CREDIT}</span>
        <span className="app-footer-meta" aria-hidden="true">
          ·
        </span>
        <span className="app-footer-meta">{APP_TAGLINE}</span>
        <span className="app-footer-meta" aria-hidden="true">
          ·
        </span>
        <span className="app-footer-meta">v{version}</span>
        <span className="app-footer-meta" aria-hidden="true">
          ·
        </span>
        <span className="app-footer-meta">{year}</span>
      </div>
    </footer>
  );
}
