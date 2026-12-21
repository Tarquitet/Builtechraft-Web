import type { WizardUtils } from '../types';

export type VerifyResult =
  | { status: 'ok'; uuid: string; name: string; type: string }
  | { status: 'notfound' }
  | { status: 'neterror'; message: string };

export type SubmitResult = { ok: boolean; message: string; detail?: string };

const PLAYERS_JSON_URL =
  'https://cdn.jsdelivr.net/gh/Tarquitet/JSON-ServersData@main/builtechraft-web/players.json';

// accountType del wizard -> red/network válida para el backend
export function mapService(accountType: string): 'mojang' | 'elyby' | 'offline' {
  if (accountType === 'premium') return 'mojang';
  if (accountType === 'elyby') return 'elyby';
  return 'offline';
}

const USERNAME_RE = /^[a-zA-Z0-9_]{3,16}$/;

async function checkCachedPlayerStatus(username: string): Promise<string | null> {
  try {
    const res = await fetch(PLAYERS_JSON_URL, { cache: 'no-store' });
    if (!res.ok) return null;
    const players: Record<string, string> = await res.json();
    return players[username.toLowerCase()] || null;
  } catch {
    return null;
  }
}

export async function verifyUsername(
  endpoint: string,
  secret: string,
  username: string,
  accountType: string
): Promise<VerifyResult> {
  const name = String(username || '').trim();
  if (!USERNAME_RE.test(name)) return { status: 'notfound' };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'verify',
        secret,
        username: name,
        service: mapService(accountType),
      }),
    });
    const body = await res.json();
    if (!body.ok) return { status: 'neterror', message: body.message || 'Error' };
    if (!body.exists) return { status: 'notfound' };
    return { status: 'ok', uuid: body.uuid, name: body.name, type: body.type };
  } catch (e: any) {
    return { status: 'neterror', message: e?.message || 'Fallo de red' };
  }
}

export async function submitRequest(
  endpoint: string,
  secret: string,
  payload: Record<string, any>
): Promise<SubmitResult> {
  const username = String(payload.username || '').trim();

  // 1. Revisar primero en players.json (jsDelivr) para ahorrar llamadas a Apps Script
  if (username) {
    const cachedState = await checkCachedPlayerStatus(username);
    if (cachedState === 'banned') return { ok: false, message: 'banned' };
    if (cachedState === 'whitelist') return { ok: true, message: 'whitelist' };
    if (cachedState === 'pending') return { ok: true, message: 'pending' };
  }

  // 2. Solo si es solicitud nueva (o cached/rejected), enviar al Worker -> Apps Script
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'request', secret, ...payload }),
    });
    const body = await res.json();
    return {
      ok: !!body.ok,
      message: body.message || (body.ok ? 'Enviado' : 'Error'),
      detail: body.detail,
    };
  } catch (e: any) {
    return { ok: false, message: e?.message || 'Fallo de red' };
  }
}
