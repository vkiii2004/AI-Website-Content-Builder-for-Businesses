export function SectionBlock({ section }) {
  const p = section.props || {};
  switch (section.type) {
    case 'hero':
      return (
        <header style={{ padding: '2.5rem 0 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
          <h1 style={{ fontFamily: 'var(--font-h)', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', margin: '0 0 0.75rem', lineHeight: 1.15 }}>
            {p.headline}
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#475569', maxWidth: '52ch', margin: 0 }}>{p.subheadline}</p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
            {p.primaryCta ? (
              <a
                href={p.primaryCta.href || '#'}
                style={{
                  background: 'var(--c-primary)',
                  color: 'white',
                  padding: '0.65rem 1.1rem',
                  borderRadius: 8,
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                {p.primaryCta.label}
              </a>
            ) : null}
            {p.secondaryCta ? (
              <a
                href={p.secondaryCta.href || '#'}
                style={{
                  border: '1px solid #cbd5e1',
                  color: '#0f172a',
                  padding: '0.65rem 1.1rem',
                  borderRadius: 8,
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                {p.secondaryCta.label}
              </a>
            ) : null}
          </div>
        </header>
      );
    case 'about':
      return (
        <section style={{ padding: '2rem 0' }}>
          <h2 style={{ fontFamily: 'var(--font-h)', fontSize: '1.5rem', margin: '0 0 1rem' }}>{p.title}</h2>
          {(p.paragraphs || []).map((para, i) => (
            <p key={i} style={{ color: '#334155', maxWidth: '65ch' }}>
              {para}
            </p>
          ))}
          {p.highlights?.length ? (
            <ul style={{ marginTop: '1rem', paddingLeft: '1.2rem', color: '#334155' }}>
              {p.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          ) : null}
        </section>
      );
    case 'services':
      return (
        <section id="services" style={{ padding: '2rem 0' }}>
          <h2 style={{ fontFamily: 'var(--font-h)', fontSize: '1.5rem', margin: '0 0 0.25rem' }}>{p.title}</h2>
          {p.subtitle ? <p style={{ color: '#64748b', marginTop: 0 }}>{p.subtitle}</p> : null}
          <div
            style={{
              display: 'grid',
              gap: '1rem',
              marginTop: '1.25rem',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            }}
          >
            {(p.items || []).map((item) => (
              <div key={item.id} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: '1rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{item.title}</div>
                <div style={{ color: '#475569', fontSize: '0.95rem' }}>{item.description}</div>
              </div>
            ))}
          </div>
        </section>
      );
    case 'faq':
      return (
        <section style={{ padding: '2rem 0' }}>
          <h2 style={{ fontFamily: 'var(--font-h)', fontSize: '1.5rem', margin: '0 0 1rem' }}>{p.title}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {(p.items || []).map((item) => (
              <details
                key={item.id}
                style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '0.75rem 1rem', background: '#f8fafc' }}
              >
                <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{item.question}</summary>
                <p style={{ margin: '0.75rem 0 0', color: '#334155' }}>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      );
    case 'testimonials':
      return (
        <section style={{ padding: '2rem 0' }}>
          <h2 style={{ fontFamily: 'var(--font-h)', fontSize: '1.5rem', margin: '0 0 1rem' }}>{p.title}</h2>
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
            {(p.items || []).map((item) => (
              <figure
                key={item.id}
                style={{ margin: 0, border: '1px solid #e2e8f0', borderRadius: 12, padding: '1rem', background: '#fff' }}
              >
                <blockquote style={{ margin: 0, color: '#334155' }}>&ldquo;{item.quote}&rdquo;</blockquote>
                <figcaption style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: '#64748b' }}>
                  — {item.author}, {item.role}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      );
    case 'contact':
      return (
        <section id="contact" style={{ padding: '2rem 0' }}>
          <h2 style={{ fontFamily: 'var(--font-h)', fontSize: '1.5rem', margin: '0 0 1rem' }}>{p.title}</h2>
          <div style={{ color: '#334155', lineHeight: 1.8 }}>
            <div>{p.email}</div>
            <div>{p.phone}</div>
            <div>{p.address}</div>
            <div>{p.hours}</div>
          </div>
        </section>
      );
    case 'cta':
      return (
        <section
          style={{
            margin: '1rem 0 2rem',
            padding: '1.75rem',
            borderRadius: 14,
            background: 'linear-gradient(120deg, var(--c-secondary), #fff)',
            border: '1px solid #e2e8f0',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-h)', fontSize: '1.35rem', margin: '0 0 0.5rem' }}>{p.headline}</h2>
          <p style={{ margin: 0, color: '#475569' }}>{p.subheadline}</p>
          <a
            href={p.href || '#'}
            style={{
              display: 'inline-block',
              marginTop: '1rem',
              background: 'var(--c-accent)',
              color: 'white',
              padding: '0.6rem 1.1rem',
              borderRadius: 8,
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            {p.buttonLabel}
          </a>
        </section>
      );
    default:
      return null;
  }
}
