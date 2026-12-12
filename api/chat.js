// Vercel serverless proxy for the 葫芦学堂 AI tools.
// The OpenRouter key stays in the Vercel environment variable and is
// never sent to the browser. Prepared 2026-12-12; not yet deployed.

const ALLOWED_MODELS = new Set([
  'google/gemma-4-26b-a4b-it:free',
]);

const ALLOWED_ORIGINS = new Set([
  'https://first-docu-site.vercel.app',
  'https://firstdocusite.tingheart.com',
]);

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 8000;
const MAX_TOTAL_CHARS = 20000;
const MAX_TOKENS_CAP = 2000;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Browser-origin check. This stops other websites from using the proxy
  // from a visitor's browser; it is not authentication, so the key must
  // also carry a small credit limit in OpenRouter.
  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    res.status(403).json({ error: 'Origin not allowed' });
    return;
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: 'AI service is not configured' });
    return;
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  const { model, messages, max_tokens: maxTokens } = body;
  if (!ALLOWED_MODELS.has(model)) {
    res.status(400).json({ error: 'Model not allowed' });
    return;
  }
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    res.status(400).json({ error: 'Invalid messages' });
    return;
  }

  let totalChars = 0;
  for (const message of messages) {
    if (
      !message ||
      !['system', 'user', 'assistant'].includes(message.role) ||
      typeof message.content !== 'string' ||
      message.content.length > MAX_MESSAGE_CHARS
    ) {
      res.status(400).json({ error: 'Invalid message' });
      return;
    }
    totalChars += message.content.length;
  }
  if (totalChars > MAX_TOTAL_CHARS) {
    res.status(413).json({ error: 'Messages too long' });
    return;
  }

  const cappedMaxTokens = Math.min(
    Math.max(Number.isFinite(maxTokens) ? Math.floor(maxTokens) : 1000, 1),
    MAX_TOKENS_CAP,
  );

  try {
    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
        'HTTP-Referer': 'https://firstdocusite.tingheart.com',
        'X-OpenRouter-Title': 'Hulu Xuetang',
      },
      body: JSON.stringify({ model, messages, max_tokens: cappedMaxTokens }),
      // Upstream free-tier models can hang; fail fast with clean JSON
      // instead of letting Vercel kill the function at ~10s.
      signal: AbortSignal.timeout(8000),
    });

    const data = await upstream.json().catch(() => null);
    if (!upstream.ok || !data) {
      res.status(502).json({ error: 'AI service request failed', upstream_status: upstream.status });
      return;
    }
    res.status(200).json(data);
  } catch (error) {
    const timedOut = error && error.name === 'TimeoutError';
    res.status(502).json({
      error: timedOut ? 'AI service timed out' : 'AI service request failed',
      upstream_status: null,
    });
  }
};

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}
