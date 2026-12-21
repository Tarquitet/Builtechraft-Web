import type { WizardUtils } from '../types';

export type VerifyResult =
  | { status: 'ok'; uuid: string; name: string; type: string }
  | { status: 'notfound' }
  | { status: 'neterror'; message: string };

export type SubmitResult = { ok: boolean; message: string; detail?: string };

// accountType del wizard -> red/network válida para el backend
export function mapService(accountType: string): 'mojang' | 'elyby' | 'offline' {
  if (accountType === 'premium') return 'mojang';
  if (accountType === 'elyby') return 'elyby';
  return 'offline';
}

const USERNAME_RE = /^[a-zA-Z0-9_]{3,16}$/;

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
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'request', secret, ...payload }),
    });
    const body = await res.json();
    return { ok: !!body.ok, message: body.message || (body.ok ? 'Enviado' : 'Error') };
  } catch (e: any) {
    return { ok: false, message: e?.message || 'Fallo de red' };
  }
}