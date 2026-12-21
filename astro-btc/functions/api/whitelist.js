export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    // 1. Leer lo que envía el frontend (sin secret)
    const body = await request.json();

    // 2. Inyectar el secret desde las variables de Cloudflare (nunca llega al navegador)
    body.secret = env.WEBHOOK_SECRET;

    // 3. Reenviar a Google Apps Script
    const gasResponse = await fetch(env.GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const gasData = await gasResponse.json();

    // 4. Devolver la respuesta al frontend
    return new Response(JSON.stringify(gasData), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, message: 'Proxy error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}