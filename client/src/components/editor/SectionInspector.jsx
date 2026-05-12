import { useEditorStore } from '../../store/editorStore.js';

function Field({ label, children }) {
  return (
    <div className="field" style={{ marginBottom: '0.75rem' }}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

export function SectionInspector() {
  const sections = useEditorStore((s) => s.sections);
  const selectedId = useEditorStore((s) => s.selectedSectionId);
  const updateSectionProps = useEditorStore((s) => s.updateSectionProps);

  const section = sections.find((x) => x.id === selectedId);
  if (!section) {
    return <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Select a section to edit its content.</p>;
  }

  const p = section.props || {};
  const patch = (partial) => updateSectionProps(section.id, partial);

  if (section.type === 'seo') {
    return (
      <div>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>SEO is edited in the SEO tab.</p>
      </div>
    );
  }

  if (section.type === 'hero') {
    return (
      <div>
        <Field label="Headline">
          <input className="input" value={p.headline || ''} onChange={(e) => patch({ headline: e.target.value })} />
        </Field>
        <Field label="Subheadline">
          <textarea className="textarea" value={p.subheadline || ''} onChange={(e) => patch({ subheadline: e.target.value })} />
        </Field>
        <Field label="Primary CTA label">
          <input
            className="input"
            value={p.primaryCta?.label || ''}
            onChange={(e) => patch({ primaryCta: { ...p.primaryCta, label: e.target.value } })}
          />
        </Field>
        <Field label="Primary CTA link">
          <input
            className="input"
            value={p.primaryCta?.href || ''}
            onChange={(e) => patch({ primaryCta: { ...p.primaryCta, href: e.target.value } })}
          />
        </Field>
        <Field label="Secondary CTA label">
          <input
            className="input"
            value={p.secondaryCta?.label || ''}
            onChange={(e) => patch({ secondaryCta: { ...p.secondaryCta, label: e.target.value } })}
          />
        </Field>
        <Field label="Secondary CTA link">
          <input
            className="input"
            value={p.secondaryCta?.href || ''}
            onChange={(e) => patch({ secondaryCta: { ...p.secondaryCta, href: e.target.value } })}
          />
        </Field>
      </div>
    );
  }

  if (section.type === 'about') {
    return (
      <div>
        <Field label="Title">
          <input className="input" value={p.title || ''} onChange={(e) => patch({ title: e.target.value })} />
        </Field>
        <Field label="Paragraphs (one per line)">
          <textarea
            className="textarea"
            value={(p.paragraphs || []).join('\n')}
            onChange={(e) => patch({ paragraphs: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) })}
          />
        </Field>
        <Field label="Highlights (comma-separated)">
          <input
            className="input"
            value={(p.highlights || []).join(', ')}
            onChange={(e) =>
              patch({
                highlights: e.target.value
                  .split(',')
                  .map((x) => x.trim())
                  .filter(Boolean),
              })
            }
          />
        </Field>
      </div>
    );
  }

  if (section.type === 'services') {
    return (
      <div>
        <Field label="Title">
          <input className="input" value={p.title || ''} onChange={(e) => patch({ title: e.target.value })} />
        </Field>
        <Field label="Subtitle">
          <input className="input" value={p.subtitle || ''} onChange={(e) => patch({ subtitle: e.target.value })} />
        </Field>
        <p className="label">Service cards</p>
        {(p.items || []).map((item, idx) => (
          <div key={item.id} className="card" style={{ marginBottom: '0.5rem', padding: '0.75rem' }}>
            <Field label="Title">
              <input
                className="input"
                value={item.title}
                onChange={(e) => {
                  const items = [...(p.items || [])];
                  items[idx] = { ...item, title: e.target.value };
                  patch({ items });
                }}
              />
            </Field>
            <Field label="Description">
              <textarea
                className="textarea"
                style={{ minHeight: 60 }}
                value={item.description}
                onChange={(e) => {
                  const items = [...(p.items || [])];
                  items[idx] = { ...item, description: e.target.value };
                  patch({ items });
                }}
              />
            </Field>
          </div>
        ))}
      </div>
    );
  }

  if (section.type === 'faq') {
    return (
      <div>
        <Field label="Section title">
          <input className="input" value={p.title || ''} onChange={(e) => patch({ title: e.target.value })} />
        </Field>
        {(p.items || []).map((item, idx) => (
          <div key={item.id} className="card" style={{ marginBottom: '0.5rem', padding: '0.75rem' }}>
            <Field label="Question">
              <input
                className="input"
                value={item.question}
                onChange={(e) => {
                  const items = [...(p.items || [])];
                  items[idx] = { ...item, question: e.target.value };
                  patch({ items });
                }}
              />
            </Field>
            <Field label="Answer">
              <textarea
                className="textarea"
                style={{ minHeight: 56 }}
                value={item.answer}
                onChange={(e) => {
                  const items = [...(p.items || [])];
                  items[idx] = { ...item, answer: e.target.value };
                  patch({ items });
                }}
              />
            </Field>
          </div>
        ))}
      </div>
    );
  }

  if (section.type === 'testimonials') {
    return (
      <div>
        <Field label="Title">
          <input className="input" value={p.title || ''} onChange={(e) => patch({ title: e.target.value })} />
        </Field>
        {(p.items || []).map((item, idx) => (
          <div key={item.id} className="card" style={{ marginBottom: '0.5rem', padding: '0.75rem' }}>
            <Field label="Quote">
              <textarea
                className="textarea"
                style={{ minHeight: 56 }}
                value={item.quote}
                onChange={(e) => {
                  const items = [...(p.items || [])];
                  items[idx] = { ...item, quote: e.target.value };
                  patch({ items });
                }}
              />
            </Field>
            <Field label="Author">
              <input
                className="input"
                value={item.author}
                onChange={(e) => {
                  const items = [...(p.items || [])];
                  items[idx] = { ...item, author: e.target.value };
                  patch({ items });
                }}
              />
            </Field>
            <Field label="Role">
              <input
                className="input"
                value={item.role}
                onChange={(e) => {
                  const items = [...(p.items || [])];
                  items[idx] = { ...item, role: e.target.value };
                  patch({ items });
                }}
              />
            </Field>
          </div>
        ))}
      </div>
    );
  }

  if (section.type === 'contact') {
    return (
      <div>
        <Field label="Title">
          <input className="input" value={p.title || ''} onChange={(e) => patch({ title: e.target.value })} />
        </Field>
        <Field label="Email">
          <input className="input" value={p.email || ''} onChange={(e) => patch({ email: e.target.value })} />
        </Field>
        <Field label="Phone">
          <input className="input" value={p.phone || ''} onChange={(e) => patch({ phone: e.target.value })} />
        </Field>
        <Field label="Address">
          <input className="input" value={p.address || ''} onChange={(e) => patch({ address: e.target.value })} />
        </Field>
        <Field label="Hours">
          <input className="input" value={p.hours || ''} onChange={(e) => patch({ hours: e.target.value })} />
        </Field>
      </div>
    );
  }

  if (section.type === 'cta') {
    return (
      <div>
        <Field label="Headline">
          <input className="input" value={p.headline || ''} onChange={(e) => patch({ headline: e.target.value })} />
        </Field>
        <Field label="Subheadline">
          <textarea className="textarea" value={p.subheadline || ''} onChange={(e) => patch({ subheadline: e.target.value })} />
        </Field>
        <Field label="Button label">
          <input className="input" value={p.buttonLabel || ''} onChange={(e) => patch({ buttonLabel: e.target.value })} />
        </Field>
        <Field label="Button link">
          <input className="input" value={p.href || ''} onChange={(e) => patch({ href: e.target.value })} />
        </Field>
      </div>
    );
  }

  return <p style={{ color: 'var(--muted)' }}>No inspector for this section type.</p>;
}
