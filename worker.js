// Optional free Cloudflare Worker.
// It keeps YOUR Gemini key secret and lets visitors use the AI without having their own key.
// Everyone who uses your site shares your free Gemini quota.
const ALLOWED_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*', // set ALLOWED_ORIGIN to your site address
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: cors });

    const model = new URL(req.url).searchParams.get('model') || ALLOWED_MODELS[0];
    if (!ALLOWED_MODELS.includes(model)) {
      return new Response(JSON.stringify({ error: { message: 'Model not allowed' } }), {
        status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }
    const up = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: req.body,
      }
    );
    return new Response(up.body, {
      status: up.status,
      headers: { ...cors, 'Content-Type': up.headers.get('Content-Type') || 'text/event-stream' },
    });
  },
};
