import express from 'express';
import Project from '../models/Project.js';
import { authRequired } from '../middleware/auth.js';

function escapeHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const router = express.Router();
router.use(authRequired);

router.get('/', async (req, res) => {
  const rows = await Project.find({ userId: req.userId })
    .sort({ updatedAt: -1 })
    .select('title business.businessName updatedAt createdAt assistantConversation')
    .lean();
  res.json(
    rows.map((p) => ({
      _id: p._id,
      title: p.title,
      business: p.business,
      updatedAt: p.updatedAt,
      createdAt: p.createdAt,
      assistantChatCount: (p.assistantConversation || []).length,
    }))
  );
});

router.get('/:id/export.html', async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, userId: req.userId }).lean();
  if (!project) return res.status(404).send('Not found');

  const { theme, sections, seo, business, assets } = project;
  const visible = (sections || [])
    .filter((s) => s.visible !== false && s.type !== 'seo')
    .sort((a, b) => a.order - b.order);

  const blocks = visible
    .map((s) => {
      const p = s.props || {};
      switch (s.type) {
        case 'hero':
          return `<header class="hero"><h1>${escapeHtml(p.headline)}</h1><p>${escapeHtml(p.subheadline)}</p></header>`;
        case 'about':
          return `<section><h2>${escapeHtml(p.title)}</h2>${(p.paragraphs || []).map((x) => `<p>${escapeHtml(x)}</p>`).join('')}</section>`;
        case 'services':
          return `<section><h2>${escapeHtml(p.title)}</h2><ul>${(p.items || []).map((i) => `<li><strong>${escapeHtml(i.title)}</strong> — ${escapeHtml(i.description)}</li>`).join('')}</ul></section>`;
        case 'faq':
          return `<section><h2>${escapeHtml(p.title)}</h2>${(p.items || []).map((i) => `<details><summary>${escapeHtml(i.question)}</summary><p>${escapeHtml(i.answer)}</p></details>`).join('')}</section>`;
        case 'testimonials':
          return `<section><h2>${escapeHtml(p.title)}</h2>${(p.items || []).map((i) => `<blockquote><p>${escapeHtml(i.quote)}</p><footer>— ${escapeHtml(i.author)}, ${escapeHtml(i.role)}</footer></blockquote>`).join('')}</section>`;
        case 'contact':
          return `<section id="contact"><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.email)}</p><p>${escapeHtml(p.phone)}</p><p>${escapeHtml(p.address)}</p><p>${escapeHtml(p.hours)}</p></section>`;
        case 'cta':
          return `<section class="cta"><h2>${escapeHtml(p.headline)}</h2><p>${escapeHtml(p.subheadline)}</p><a href="${escapeHtml(p.href)}">${escapeHtml(p.buttonLabel)}</a></section>`;
        default:
          return '';
      }
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${escapeHtml(seo?.pageTitle || business?.businessName || 'Site')}</title>
  <meta name="description" content="${escapeHtml(seo?.metaDescription || '')}"/>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; line-height: 1.6; color: #0f172a; }
    .wrap { max-width: 800px; margin: 0 auto; padding: 2rem; }
    .hero { padding: 3rem 0; border-bottom: 1px solid #e2e8f0; }
    section { padding: 2rem 0; border-bottom: 1px solid #f1f5f9; }
    .cta a { display: inline-block; margin-top: 1rem; padding: 0.75rem 1.25rem; background: ${escapeHtml(theme?.primary || '#2563eb')}; color: white; text-decoration: none; border-radius: 8px; }
  </style>
</head>
<body>
  <div class="wrap">
    ${assets?.heroImageUrl ? `<img src="${escapeHtml(assets.heroImageUrl)}" alt="" style="width:100%;border-radius:12px;margin-bottom:1rem"/>` : ''}
    ${blocks}
  </div>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="site.html"');
  res.send(html);
});

router.get('/:id', async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, userId: req.userId });
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

router.post('/', async (req, res) => {
  const body = req.body;
  const project = await Project.create({
    userId: req.userId,
    title: body.title || body.business?.businessName || 'New project',
    business: body.business || {},
    theme: body.theme || {},
    sections: body.sections || [],
    seo: body.seo || {},
    assets: body.assets || {},
  });
  res.status(201).json(project);
});

router.put('/:id', async (req, res) => {
  const allowed = ['title', 'business', 'theme', 'sections', 'seo', 'assets', 'assistantConversation'];
  const updates = {};
  for (const k of allowed) {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  }
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

router.delete('/:id', async (req, res) => {
  const result = await Project.deleteOne({ _id: req.params.id, userId: req.userId });
  if (result.deletedCount === 0) return res.status(404).json({ error: 'Project not found' });
  res.json({ ok: true });
});

export default router;
