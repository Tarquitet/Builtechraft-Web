import type { APIRoute } from 'astro';

export const prerender = false;

const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const POST: APIRoute = async ({ request, locals }) => {
  // En Cloudflare Pages, las variables vienen en locals.runtime.env
  const env = (locals as any)?.runtime?.env ?? {};
  const WEBHOOK_SECRET = env.WEBHOOK_SECRET || import.meta.env.WEBHOOK_SECRET;
  const GAS_URL = env.GAS_URL || import.meta.env.GAS_URL;

  if (!WEBHOOK_SECRET || !GAS_URL) {
    return json({ ok: false, message: 'Server misconfigured' }, 500);
  }

  try {
    const body = await request.json();
    body.secret = WEBHOOK_SECRET;

    const gasResponse = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const text = await gasResponse.text();
    let gasData;
    try {
      gasData = JSON.parse(text);
    } catch {
      return json({ ok: false, message: 'Bad upstream', raw: text.slice(0, 200) }, 502);
    }

    return json(gasData);
  } catch (e) {
    return json({ ok: false, message: 'Proxy error: ' + String(e) }, 500);
  }
};