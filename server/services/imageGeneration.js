export async function generateBusinessImage(business, kind = 'hero') {
  const apiKey = process.env.OPENAI_API_KEY;
  const prompt = `Wide banner image for a ${business.category || 'business'} named "${business.businessName || 'Company'}", style: ${business.tone || 'modern clean'}, audience: ${business.targetAudience || 'general'}. No text in image. Professional marketing photography or illustration.`;

  if (!apiKey) {
    const seed = encodeURIComponent((business.businessName || 'biz') + kind);
    return {
      url: `https://picsum.photos/seed/${seed.slice(0, 40)}/1200/500`,
      prompt,
      fallback: true,
    };
  }

  const { default: OpenAI } = await import('openai');
  const client = new OpenAI({ apiKey });

  const result = await client.images.generate({
    model: 'dall-e-3',
    prompt: prompt.slice(0, 1000),
    size: '1792x1024',
    n: 1,
  });

  const url = result.data?.[0]?.url;
  if (!url) throw new Error('No image URL from OpenAI');
  return { url, prompt, fallback: false };
}

export function placeholderLogoDataUrl(businessName = 'B') {
  const letter = (businessName || 'B').charAt(0).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect fill="#1e293b" width="128" height="128" rx="24"/><text x="64" y="78" text-anchor="middle" fill="white" font-family="system-ui,sans-serif" font-size="52" font-weight="700">${letter}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export async function generateLogoImage(business) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { url: placeholderLogoDataUrl(business.businessName), fallback: true };
  }
  const { default: OpenAI } = await import('openai');
  const client = new OpenAI({ apiKey });
  const prompt = `Minimal flat vector logo mark for "${business.businessName}", ${business.category || 'business'}, ${business.tone || 'modern'} — simple geometric icon, white background, no words, no letters.`;

  const result = await client.images.generate({
    model: 'dall-e-3',
    prompt: prompt.slice(0, 1000),
    size: '1024x1024',
    n: 1,
  });
  const url = result.data?.[0]?.url;
  if (!url) throw new Error('No logo URL');
  return { url, fallback: false };
}
