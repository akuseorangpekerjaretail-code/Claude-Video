// Small Gemini API client (Node built-in fetch).
// Key: GEMINI_API_KEY env var, or a network secret that the session proxy injects
// as the x-goog-api-key header (then any placeholder value works here).
const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const KEY = process.env.GEMINI_API_KEY || 'injected-by-proxy';

export async function gemini(path, body, { retries = 4 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${BASE}/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.ok) return res.json();
    const text = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      const wait = 5000 * 2 ** attempt;
      console.warn(`  Gemini ${res.status}, retrying in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`Gemini ${res.status} on ${path}: ${text.slice(0, 400)}`);
  }
}

// Pick the first model from `preferred` that this key can use.
export async function pickModel(envVar, preferred) {
  if (process.env[envVar]) return process.env[envVar];
  const { models = [] } = await gemini('models?pageSize=1000');
  const names = new Set(models.map((m) => m.name.replace('models/', '')));
  const hit = preferred.find((p) => names.has(p));
  if (!hit) throw new Error(`None of ${preferred.join(', ')} available. Set ${envVar}. Available: ${[...names].join(', ')}`);
  return hit;
}

export function inlinePart(json, prefix) {
  const parts = json?.candidates?.[0]?.content?.parts ?? [];
  const p = parts.find((x) => x.inlineData?.mimeType?.startsWith(prefix));
  if (!p) throw new Error(`No ${prefix} in response: ${JSON.stringify(json).slice(0, 400)}`);
  return p.inlineData;
}
