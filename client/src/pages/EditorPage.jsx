import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useEditorStore } from '../store/editorStore.js';
import { api, apiUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { SitePreview } from '../components/preview/SitePreview.jsx';
import { SectionInspector } from '../components/editor/SectionInspector.jsx';
import { SectionOutline } from '../components/editor/SectionOutline.jsx';

const WELCOME_TEXT =
  'Ask for suggestions on copy, structure, or SEO. I use your current page summary when you send a message. Conversation is saved so you can review it later from the dashboard.';

async function persistAssistantConversation(projectId) {
  const conv = useEditorStore.getState().assistantConversation;
  await api(`/projects/${projectId}`, {
    method: 'PUT',
    body: JSON.stringify({ assistantConversation: conv }),
  });
}

function AssistantChat({ projectId }) {
  const conversation = useEditorStore((s) => s.assistantConversation);
  const appendAssistantMessages = useEditorStore((s) => s.appendAssistantMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const snapshot = useEditorStore((s) => ({
    title: s.title,
    sections: s.sections.map((x) => ({ type: x.type, headline: x.props?.headline })),
  }));

  const displayMessages =
    conversation.length === 0 ? [{ role: 'assistant', text: WELCOME_TEXT, at: null, welcome: true }] : conversation;

  async function send() {
    const text = input.trim();
    if (!text || !projectId) return;
    setInput('');
    const at = new Date().toISOString();
    appendAssistantMessages([{ role: 'user', text, at }]);
    setLoading(true);
    try {
      const data = await api('/ai/assistant', { method: 'POST', body: JSON.stringify({ message: text, snapshot }) });
      appendAssistantMessages([{ role: 'assistant', text: data.reply, at: new Date().toISOString() }]);
      await persistAssistantConversation(projectId);
    } catch (e) {
      const errText = e.body?.error || e.message || 'Something went wrong.';
      appendAssistantMessages([{ role: 'assistant', text: errText, at: new Date().toISOString() }]);
      await persistAssistantConversation(projectId);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 280 }}>
      <p style={{ fontSize: '0.8rem', color: 'var(--muted)', margin: '0 0 0.5rem' }}>
        <Link to={`/projects/${projectId}/chat`}>Open full conversation log</Link> (read-only timeline)
      </p>
      <div style={{ flex: 1, overflowY: 'auto', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {displayMessages.map((m, i) => (
          <div
            key={m.welcome ? 'welcome' : `${i}-${m.at}-${m.role}`}
            style={{
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              background: m.role === 'user' ? 'var(--surface2)' : '#0c4a6e',
              padding: '0.45rem 0.65rem',
              borderRadius: 8,
              maxWidth: '95%',
              color: 'var(--text)',
            }}
          >
            {m.at && !m.welcome ? (
              <div style={{ fontSize: '0.7rem', opacity: 0.75, marginBottom: '0.25rem' }}>{new Date(m.at).toLocaleString()}</div>
            ) : null}
            {m.text}
          </div>
        ))}
        {loading ? <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Thinking…</div> : null}
      </div>
      <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.5rem' }}>
        <input
          className="input"
          placeholder="Ask the assistant…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button type="button" className="btn btn-primary" onClick={send} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}

export default function EditorPage() {
  const { projectId } = useParams();
  const { token } = useAuth();
  const hydrate = useEditorStore((s) => s.hydrateFromProject);
  const projectIdLoaded = useEditorStore((s) => s.projectId);
  const title = useEditorStore((s) => s.title);
  const sections = useEditorStore((s) => s.sections);
  const theme = useEditorStore((s) => s.theme);
  const assets = useEditorStore((s) => s.assets);
  const seo = useEditorStore((s) => s.seo);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const setTitle = useEditorStore((s) => s.setTitle);
  const setTheme = useEditorStore((s) => s.setTheme);
  const setSeo = useEditorStore((s) => s.setSeo);
  const setAssets = useEditorStore((s) => s.setAssets);
  const replaceSection = useEditorStore((s) => s.replaceSection);
  const addSection = useEditorStore((s) => s.addSection);
  const removeSection = useEditorStore((s) => s.removeSection);
  const markClean = useEditorStore((s) => s.markClean);
  const setSaving = useEditorStore((s) => s.setSaving);
  const dirty = useEditorStore((s) => s.dirty);
  const saving = useEditorStore((s) => s.saving);
  const previewMode = useEditorStore((s) => s.previewMode);
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode);

  const [tab, setTab] = useState('content');
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await api(`/projects/${projectId}`);
        if (!cancelled) hydrate(p);
      } catch (e) {
        if (!cancelled) setLoadError(e.body?.error || e.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId, hydrate]);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const p = useEditorStore.getState();
      await api(`/projects/${projectId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: p.title,
          business: p.business,
          theme: p.theme,
          sections: p.sections,
          seo: p.seo,
          assets: p.assets,
          assistantConversation: p.assistantConversation,
        }),
      });
      markClean();
    } finally {
      setSaving(false);
    }
  }, [projectId, markClean, setSaving]);

  async function regenerateSelected() {
    const p = useEditorStore.getState();
    const id = p.selectedSectionId;
    const sec = p.sections.find((s) => s.id === id);
    if (!sec || sec.type === 'seo') return;
    setBusy('Regenerating section…');
    try {
      const { section } = await api('/ai/regenerate-section', {
        method: 'POST',
        body: JSON.stringify({ business: p.business, section: sec }),
      });
      replaceSection(section);
    } catch (e) {
      window.alert(e.body?.error || e.message);
    } finally {
      setBusy('');
    }
  }

  async function refreshImage() {
    setBusy('Generating image…');
    try {
      const p = useEditorStore.getState();
      const img = await api('/ai/generate-image', {
        method: 'POST',
        body: JSON.stringify({ business: p.business, kind: 'hero' }),
      });
      setAssets({ heroImageUrl: img.url, bannerPrompt: img.prompt });
    } catch (e) {
      window.alert(e.body?.error || e.message);
    } finally {
      setBusy('');
    }
  }

  async function refreshLogo() {
    setBusy('Generating logo…');
    try {
      const p = useEditorStore.getState();
      const logo = await api('/ai/generate-logo', { method: 'POST', body: JSON.stringify({ business: p.business }) });
      setAssets({ logoUrl: logo.url });
    } catch (e) {
      window.alert(e.body?.error || e.message);
    } finally {
      setBusy('');
    }
  }

  async function downloadExport() {
    const res = await fetch(apiUrl(`/projects/${projectId}/export.html`), {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site.html';
    a.click();
    URL.revokeObjectURL(url);
  }

  const previewWrapClass = previewMode === 'mobile' ? 'editor-preview-frame editor-preview-mobile' : 'editor-preview-frame';

  const seoSection = useMemo(() => sections.find((s) => s.type === 'seo'), [sections]);

  if (loadError) {
    return (
      <main className="layout-page">
        <p className="error-text">{loadError}</p>
        <Link to="/">Back to dashboard</Link>
      </main>
    );
  }

  if (!projectIdLoaded || projectIdLoaded !== projectId) {
    return (
      <main className="layout-page">
        <p style={{ color: 'var(--muted)' }}>Loading project…</p>
      </main>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 52px)' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          alignItems: 'center',
          padding: '0.65rem 1rem',
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface)',
        }}
      >
        <Link to="/" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
          ← Projects
        </Link>
        <input
          className="input"
          style={{ maxWidth: 260 }}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Project title"
        />
        <span style={{ flex: 1 }} />
        <button type="button" className="btn btn-ghost" onClick={() => setPreviewMode('desktop')}>
          Desktop preview
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setPreviewMode('mobile')}>
          Mobile preview
        </button>
        <button type="button" className="btn btn-primary" onClick={save} disabled={saving || !dirty}>
          {saving ? 'Saving…' : dirty ? 'Save project' : 'Saved'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={downloadExport}>
          Export HTML
        </button>
      </div>

      {busy ? (
        <div style={{ padding: '0.35rem 1rem', background: '#0c4a6e', fontSize: '0.9rem' }}>
          {busy}
        </div>
      ) : null}

      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(220px, 280px) minmax(0, 1fr) minmax(260px, 340px)',
          gap: 0,
          minHeight: 0,
        }}
        className="editor-grid"
      >
        <aside style={{ borderRight: '1px solid var(--border)', padding: '0.75rem', overflow: 'auto', background: 'var(--surface)' }}>
          <h2 style={{ fontSize: '0.95rem', margin: '0 0 0.5rem' }}>Sections</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '0 0 0.75rem' }}>Drag to reorder. Hidden sections stay in the layout JSON but not in the live preview.</p>
          <SectionOutline />
          <div style={{ marginTop: '1rem' }}>
            <label className="label">Add section</label>
            <select className="input" defaultValue="" onChange={(e) => {
              const v = e.target.value;
              e.target.value = '';
              if (v) addSection(v);
            }}>
              <option value="">Choose type…</option>
              <option value="hero">Hero</option>
              <option value="about">About</option>
              <option value="services">Services</option>
              <option value="faq">FAQ</option>
              <option value="testimonials">Testimonials</option>
              <option value="contact">Contact</option>
              <option value="cta">CTA</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ marginTop: '0.75rem', width: '100%' }}
            onClick={() => {
              if (selectedSectionId) removeSection(selectedSectionId);
            }}
          >
            Remove selected section
          </button>
        </aside>

        <section style={{ overflow: 'auto', background: '#0f172a', padding: '1rem' }}>
          <div className={previewWrapClass}>
            <SitePreview sections={sections} theme={theme} assets={assets} />
          </div>
        </section>

        <aside style={{ borderLeft: '1px solid var(--border)', padding: '0.75rem', overflow: 'auto', background: 'var(--surface)' }}>
          <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.75rem' }}>
            {['content', 'seo', 'theme', 'assets', 'assistant'].map((t) => (
              <button
                key={t}
                type="button"
                className="btn btn-ghost"
                style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem', textTransform: 'capitalize', borderColor: tab === t ? 'var(--accent)' : undefined }}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'content' ? (
            <>
              <button type="button" className="btn btn-primary" style={{ width: '100%', marginBottom: '0.75rem' }} onClick={regenerateSelected}>
                Regenerate selected (AI)
              </button>
              <SectionInspector />
            </>
          ) : null}

          {tab === 'seo' ? (
            <div>
              <div className="field">
                <label className="label">Page title</label>
                <input className="input" value={seo.pageTitle || ''} onChange={(e) => setSeo({ pageTitle: e.target.value })} />
              </div>
              <div className="field">
                <label className="label">Meta description</label>
                <textarea
                  className="textarea"
                  value={seo.metaDescription || ''}
                  onChange={(e) => setSeo({ metaDescription: e.target.value })}
                />
              </div>
              <div className="field">
                <label className="label">Keywords (comma-separated)</label>
                <input
                  className="input"
                  value={(seo.keywords || []).join(', ')}
                  onChange={(e) =>
                    setSeo({
                      keywords: e.target.value
                        .split(',')
                        .map((x) => x.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                Structured SEO is stored on the project and mirrored into the <code>seo</code> section in JSON for export pipelines.
              </p>
              {seoSection ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ marginTop: '0.5rem' }}
                  onClick={() => {
                    const st = useEditorStore.getState();
                    const sec = st.sections.find((s) => s.type === 'seo');
                    if (!sec) return;
                    const { pageTitle, metaDescription, keywords } = st.seo;
                    replaceSection({ ...sec, props: { pageTitle, metaDescription, keywords } });
                  }}
                >
                  Sync into SEO section JSON
                </button>
              ) : null}
            </div>
          ) : null}

          {tab === 'theme' ? (
            <div>
              <div className="field">
                <label className="label">Primary</label>
                <input className="input" type="text" value={theme.primary} onChange={(e) => setTheme({ primary: e.target.value })} />
              </div>
              <div className="field">
                <label className="label">Secondary</label>
                <input className="input" type="text" value={theme.secondary} onChange={(e) => setTheme({ secondary: e.target.value })} />
              </div>
              <div className="field">
                <label className="label">Accent</label>
                <input className="input" type="text" value={theme.accent} onChange={(e) => setTheme({ accent: e.target.value })} />
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Theme is applied as CSS variables in the live preview renderer.</p>
            </div>
          ) : null}

          {tab === 'assets' ? (
            <div>
              <button type="button" className="btn btn-primary" style={{ width: '100%', marginBottom: '0.5rem' }} onClick={refreshImage}>
                Regenerate hero / banner image
              </button>
              <button type="button" className="btn btn-ghost" style={{ width: '100%', marginBottom: '0.75rem' }} onClick={refreshLogo}>
                AI logo (or placeholder)
              </button>
              {assets?.logoUrl ? (
                <img src={assets.logoUrl} alt="Logo" style={{ maxWidth: 120, borderRadius: 8, border: '1px solid var(--border)' }} />
              ) : null}
              {assets?.heroImageUrl ? (
                <div style={{ marginTop: '0.75rem' }}>
                  <div className="label">Current banner</div>
                  <img src={assets.heroImageUrl} alt="" style={{ width: '100%', borderRadius: 8 }} />
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === 'assistant' ? <AssistantChat projectId={projectId} /> : null}
        </aside>
      </div>

      <style>{`
        .editor-preview-frame {
          max-width: 960px;
          margin: 0 auto;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 20px 50px rgba(0,0,0,0.45);
          border: 1px solid #334155;
          min-height: 400px;
        }
        .editor-preview-mobile {
          max-width: 390px;
        }
        @media (max-width: 1100px) {
          .editor-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
