export async function onRequestPost(context) {
  const { request, env } = context;

  const json = (obj, status = 200) =>
    new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });

  try {
    if (!env.WEBHOOK_SECRET || !env.GAS_URL) {
      return json({ ok: false, message: 'Server misconfigured' }, 500);
    }

    const body = await request.json();
    body.secret = env.WEBHOOK_SECRET;

    const gasResponse = await fetch(env.GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const text = await gasResponse.text();
    let gasData;
    try { gasData = JSON.parse(text); }
    catch { return json({ ok: false, message: 'Bad upstream response', raw: text.slice(0, 200) }, 502); }

    return json(gasData);
  } catch (e) {
    return json({ ok: false, message: 'Proxy error: ' + String(e) }, 500);
  }
}