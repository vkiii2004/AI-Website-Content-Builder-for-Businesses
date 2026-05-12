import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';

function formatWhen(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '';
  }
}

export default function ChatHistoryPage() {
  const { projectId } = useParams();
  const [title, setTitle] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await api(`/projects/${projectId}`);
        if (cancelled) return;
        setTitle(p.title || 'Project');
        const raw = p.assistantConversation || [];
        setMessages(
          raw.map((m) => ({
            role: m.role,
            text: m.text,
            at: m.at ? (typeof m.at === 'string' ? m.at : new Date(m.at).toISOString()) : null,
          }))
        );
      } catch (e) {
        if (!cancelled) setError(e.body?.error || e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  return (
    <main className="layout-page" style={{ maxWidth: 720 }}>
      <p style={{ marginTop: 0 }}>
        <Link to="/">← Dashboard</Link>
        {' · '}
        <Link to={`/editor/${projectId}`}>Open editor</Link>
      </p>
      <h1 style={{ marginBottom: '0.35rem' }}>Assistant conversation</h1>
      <p style={{ color: 'var(--muted)', marginTop: 0 }}>{title}</p>

      {loading ? <p style={{ color: 'var(--muted)' }}>Loading…</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      {!loading && !error && messages.length === 0 ? (
        <div className="card" style={{ marginTop: '1rem' }}>
          <p style={{ margin: 0 }}>No messages yet. Open the editor, use the <strong>Assistant</strong> tab, and send a question—history is saved per project.</p>
        </div>
      ) : null}

      {!loading && messages.length > 0 ? (
        <ul style={{ listStyle: 'none', padding: 0, margin: '1.25rem 0 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {messages.map((m, i) => (
            <li
              key={`${i}-${m.at || i}`}
              className="card"
              style={{
                borderLeft: m.role === 'user' ? '3px solid var(--accent)' : '3px solid #0c4a6e',
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.35rem' }}>
                {m.role === 'user' ? 'You' : 'Assistant'}
                {m.at ? ` · ${formatWhen(m.at)}` : ''}
              </div>
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{m.text}</div>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}
