import { APP_CREDIT, APP_TAGLINE } from '../appMeta.js';

function trimOrigin(v) {
  if (v == null || String(v).trim() === '') return '';
  return String(v).replace(/\/$/, '');
}

export default function AppFooter() {
  const version = import.meta.env.VITE_APP_VERSION ?? '1.0.0';
  const year = new Date().getFullYear();
  const appUrl = trimOrigin(import.meta.env.VITE_PUBLIC_APP_URL);
  const apiUrl = trimOrigin(import.meta.env.VITE_API_URL);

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
        {(appUrl || apiUrl) && (
          <>
            <span className="app-footer-meta" aria-hidden="true">
              ·
            </span>
            {appUrl ? (
              <a className="app-footer-link" href={appUrl} target="_blank" rel="noopener noreferrer">
                Live app
              </a>
            ) : null}
            {appUrl && apiUrl ? (
              <span className="app-footer-meta" aria-hidden="true">
                {' '}
                ·{' '}
              </span>
            ) : null}
            {apiUrl ? (
              <a className="app-footer-link" href={`${apiUrl}/api/health`} target="_blank" rel="noopener noreferrer">
                API health
              </a>
            ) : null}
          </>
        )}
      </div>
    </footer>
  );
}
