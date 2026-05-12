/**
 * Chat LLM via Groq (OpenAI-compatible API) or OpenAI.
 * Prefer GROQ_API_KEY; if unset, use OPENAI_API_KEY for text.
 * Image generation stays in imageGeneration.js (DALL·E needs OPENAI_API_KEY).
 */

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

export async function getChatLlm() {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const { default: OpenAI } = await import('openai');
    return {
      client: new OpenAI({
        apiKey: groqKey,
        baseURL: GROQ_BASE_URL,
      }),
      model: process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile',
      provider: 'groq',
    };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    const { default: OpenAI } = await import('openai');
    return {
      client: new OpenAI({ apiKey: openaiKey }),
      model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
      provider: 'openai',
    };
  }

  return null;
}

/**
 * Chat completion expecting JSON in the reply. Tries json_object mode first, then plain completion + light cleanup.
 */
export async function completeChatJson(client, model, { messages, temperature }) {
  try {
    const completion = await client.chat.completions.create({
      model,
      messages,
      temperature,
      response_format: { type: 'json_object' },
    });
    const text = completion.choices[0]?.message?.content;
    if (!text) throw new Error('Empty LLM response');
    return text;
  } catch (firstErr) {
    console.warn('LLM json_object mode failed, retrying without:', firstErr.message);
    const completion = await client.chat.completions.create({
      model,
      messages,
      temperature,
    });
    let raw = completion.choices[0]?.message?.content || '';
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/s, '').trim();
    if (!raw) throw new Error('Empty LLM response');
    return raw;
  }
}

export async function completeChatText(client, model, { messages, temperature = 0.5, max_tokens = 400 }) {
  const completion = await client.chat.completions.create({
    model,
    messages,
    temperature,
    max_tokens,
  });
  return completion.choices[0]?.message?.content?.trim() || '';
}
