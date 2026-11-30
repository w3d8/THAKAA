// THAKAA Cloudflare Worker
// Keeps the Gemini API key server-side. Never put the key in frontend files or GitHub.
const ALLOWED_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

function jsonError(message, status, cors) {
  return new Response(JSON.stringify({ error: { message } }), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }
    if (req.method !== 'POST') {
      return jsonError('POST only. This endpoint is for THAKAA AI requests.', 405, cors);
    }

    // A Cloudflare Secret named exactly GEMINI_API_KEY must be bound to this Worker.
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      return jsonError('Cloudflare Worker secret GEMINI_API_KEY is missing. Add it under this Worker Settings > Variables and Secrets, then deploy.', 500, cors);
    }

    const model = new URL(req.url).searchParams.get('model') || ALLOWED_MODELS[0];
    if (!ALLOWED_MODELS.includes(model)) {
      return jsonError('Unsupported model. Allowed models: ' + ALLOWED_MODELS.join(', '), 400, cors);
    }

    let upstream;
    try {
      upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: req.body,
        }
      );
    } catch (error) {
      return jsonError('Could not contact the Google Gemini API: ' + (error?.message || 'upstream network error'), 502, cors);
    }

    // Pass through Gemini's status and response body so the frontend can show
    // the actual upstream error instead of hiding it behind a generic message.
    const headers = new Headers(cors);
    headers.set('Content-Type', upstream.headers.get('Content-Type') || 'application/json; charset=utf-8');
    headers.set('Cache-Control', 'no-store');
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    });
  },
};
