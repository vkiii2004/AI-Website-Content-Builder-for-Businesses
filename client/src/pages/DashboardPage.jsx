import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api('/projects');
        if (!cancelled) setProjects(list);
      } catch (e) {
        if (!cancelled) setError(e.body?.error || e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="layout-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Your projects</h1>
          <p style={{ color: 'var(--muted)', margin: '0.35rem 0 0' }}>Open a site to keep editing, or generate a new one.</p>
        </div>
        <Link to="/new" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          + New website
        </Link>
      </div>

      {loading ? <p style={{ color: 'var(--muted)' }}>Loading…</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      {!loading && projects.length === 0 ? (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <p style={{ margin: 0 }}>No projects yet. Create your first AI-generated layout.</p>
          <Link to="/new" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-flex', textDecoration: 'none' }}>
            Generate a website
          </Link>
        </div>
      ) : null}

      <ul style={{ listStyle: 'none', padding: 0, margin: '1.5rem 0 0', display: 'grid', gap: '0.75rem' }}>
        {projects.map((p) => (
          <li key={p._id}>
            <div
              className="card"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                borderColor: 'var(--border)',
              }}
            >
              <Link to={`/editor/${p._id}`} style={{ textDecoration: 'none', color: 'inherit', flex: '1 1 200px' }}>
                <div style={{ fontWeight: 700 }}>{p.title || 'Untitled'}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  {p.business?.businessName ? `${p.business.businessName} · ` : ''}
                  Updated {new Date(p.updatedAt).toLocaleString()}
                </div>
              </Link>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
                {p.assistantChatCount > 0 ? (
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{p.assistantChatCount} assistant messages</span>
                ) : (
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>No assistant chat yet</span>
                )}
                <Link to={`/projects/${p._id}/chat`} className="btn btn-ghost" style={{ textDecoration: 'none', fontSize: '0.85rem' }}>
                  View conversation
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
