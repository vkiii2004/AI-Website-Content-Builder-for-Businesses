import express from 'express';
import { authRequired } from '../middleware/auth.js';
import {
  generateStructuredSite,
  generateWithOpenAI,
  regenerateSectionWithAI,
} from '../services/siteGeneration.js';
import { generateBusinessImage, generateLogoImage } from '../services/imageGeneration.js';
import { completeChatText, getChatLlm } from '../services/llmClient.js';

const router = express.Router();

router.post('/generate-site', authRequired, async (req, res) => {
  try {
    const business = req.body || {};
    let payload;
    try {
      payload = (await generateWithOpenAI(business)) || generateStructuredSite(business);
    } catch (e) {
      console.warn('LLM generation failed, using structured fallback:', e.message);
      payload = generateStructuredSite(business);
    }
    res.json(payload);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Generation failed' });
  }
});

router.post('/regenerate-section', authRequired, async (req, res) => {
  try {
    const { business, section } = req.body;
    if (!section?.type) {
      return res.status(400).json({ error: 'section with type required' });
    }
    const updated = await regenerateSectionWithAI(business || {}, section.type, section);
    res.json({ section: updated });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Regenerate failed' });
  }
});

router.post('/generate-image', authRequired, async (req, res) => {
  try {
    const business = req.body?.business || req.body || {};
    const kind = req.body?.kind || 'hero';
    const result = await generateBusinessImage(business, kind);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Image generation failed' });
  }
});

router.post('/generate-logo', authRequired, async (req, res) => {
  try {
    const business = req.body?.business || req.body || {};
    const result = await generateLogoImage(business);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Logo generation failed' });
  }
});

router.post('/assistant', authRequired, async (req, res) => {
  try {
    const { message, snapshot } = req.body || {};
    const text = (message || '').trim();
    if (!text) {
      return res.status(400).json({ error: 'message required' });
    }

    const llm = await getChatLlm();
    if (!llm) {
      return res.json({
        reply:
          'Offline assistant: tighten your hero to one outcome and one CTA, keep services to 3–5 scannable cards, align FAQ with real objections, and echo the same keywords in SEO and headings.',
      });
    }

    const { client, model } = llm;

    const reply = await completeChatText(client, model, {
      messages: [
        {
          role: 'system',
          content:
            'You are a concise UX copy coach for small-business websites. Give 3–6 short bullet sentences, no markdown code fences.',
        },
        {
          role: 'user',
          content: `Page snapshot:\n${JSON.stringify(snapshot || {})}\n\nUser question:\n${text}`,
        },
      ],
      temperature: 0.5,
      max_tokens: 400,
    });

    res.json({ reply: reply || 'No response.' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Assistant failed' });
  }
});

export default router;
