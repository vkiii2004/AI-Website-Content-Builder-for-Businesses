import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

const emptyBusiness = {
  businessName: '',
  category: '',
  services: [],
  targetAudience: '',
  tone: '',
};

export default function GeneratorPage() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState(emptyBusiness);
  const [servicesText, setServicesText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setBusiness((b) => ({ ...b, [field]: value }));
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const services = servicesText
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = { ...business, services };
      const site = await api('/ai/generate-site', { method: 'POST', body: JSON.stringify(payload) });

      let assets = site.assets || {};
      try {
        const img = await api('/ai/generate-image', {
          method: 'POST',
          body: JSON.stringify({ business: payload, kind: 'hero' }),
        });
        assets = { ...assets, heroImageUrl: img.url, bannerPrompt: img.prompt };
      } catch {
        /* optional image */
      }

      const project = await api('/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: site.title,
          business: payload,
          theme: site.theme,
          sections: site.sections,
          seo: site.seo,
          assets,
        }),
      });
      navigate(`/editor/${project._id}`);
    } catch (err) {
      setError(err.body?.error || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="layout-page">
      <h1 style={{ marginTop: 0 }}>Generate a website</h1>
      <p style={{ color: 'var(--muted)', maxWidth: '62ch' }}>
        Describe your business. The AI layer returns structured JSON sections (hero, about, services, FAQ, testimonials, contact, CTA, SEO). You can refine everything in the editor.
      </p>

      <form className="card" style={{ marginTop: '1.25rem', maxWidth: 720 }} onSubmit={handleGenerate}>
        <div className="grid-2">
          <div className="field">
            <label className="label">Business name</label>
            <input className="input" value={business.businessName} onChange={(e) => update('businessName', e.target.value)} required />
          </div>
          <div className="field">
            <label className="label">Category / industry</label>
            <input className="input" value={business.category} onChange={(e) => update('category', e.target.value)} required />
          </div>
        </div>
        <div className="field">
          <label className="label">Services (comma or line separated)</label>
          <textarea
            className="textarea"
            value={servicesText}
            onChange={(e) => setServicesText(e.target.value)}
            placeholder="e.g. Brand strategy, Web design, SEO audits"
          />
        </div>
        <div className="field">
          <label className="label">Target audience</label>
          <input
            className="input"
            value={business.targetAudience}
            onChange={(e) => update('targetAudience', e.target.value)}
            placeholder="e.g. Local retail owners, SaaS founders"
          />
        </div>
        <div className="field">
          <label className="label">Preferred tone / style</label>
          <input
            className="input"
            value={business.tone}
            onChange={(e) => update('tone', e.target.value)}
            placeholder="e.g. Friendly and confident, formal, playful"
          />
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Generating…' : 'Generate site & open editor'}
        </button>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: '0.75rem' }}>
          Optional: set <code>GROQ_API_KEY</code> in <code>server/.env</code> for fast LLM site copy (Groq). For DALL·E banner/logo images, also set <code>OPENAI_API_KEY</code>. Without keys, templates + stock-style images still work.
        </p>
      </form>
    </main>
  );
}
