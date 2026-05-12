import { SectionBlock } from './SectionBlock.jsx';

export function SitePreview({ sections, theme, assets, variant = 'embedded' }) {
  const sorted = [...sections].filter((s) => s.visible !== false && s.type !== 'seo').sort((a, b) => a.order - b.order);

  const style = {
    '--c-primary': theme.primary,
    '--c-secondary': theme.secondary,
    '--c-accent': theme.accent,
    '--font-h': theme.fontHeading || 'DM Sans, system-ui, sans-serif',
    '--font-b': theme.fontBody || 'Source Sans 3, system-ui, sans-serif',
    fontFamily: 'var(--font-b)',
    color: '#0f172a',
    background: '#fff',
    minHeight: '100%',
  };

  const wrapClass = variant === 'embedded' ? 'site-preview-embedded' : 'site-preview-full';

  return (
    <div className={wrapClass} style={style}>
      {assets?.heroImageUrl ? (
        <div style={{ width: '100%', maxHeight: 220, overflow: 'hidden', borderRadius: '0 0 12px 12px' }}>
          <img src={assets.heroImageUrl} alt="" style={{ width: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
      ) : null}
      <div style={{ padding: '0 1.25rem 2rem' }}>
        {sorted.map((s) => (
          <SectionBlock key={s.id} section={s} />
        ))}
      </div>
    </div>
  );
}
