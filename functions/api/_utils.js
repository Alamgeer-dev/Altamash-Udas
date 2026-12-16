export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function bad(message, status = 400) {
  return json({ error: message }, status);
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function getCookie(request, name) {
  const cookie = request.headers.get('Cookie') || '';
  const parts = cookie.split(/;\s*/);
  for (const p of parts) {
    const idx = p.indexOf('=');
    if (idx === -1) continue;
    const k = p.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(p.slice(idx + 1));
  }
  return null;
}

async function hmac(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function makeSessionToken(secret) {
  const payload = JSON.stringify({ role: 'admin', iat: Date.now() });
  const b64 = btoa(unescape(encodeURIComponent(payload)));
  const sig = await hmac(secret, b64);
  return `${b64}.${sig}`;
}

export async function verifySessionToken(secret, token) {
  if (!secret || !token) return false;
  const idx = token.lastIndexOf('.');
  if (idx === -1) return false;
  const b64 = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = await hmac(secret, b64);
  if (sig.length !== expected.length) return false;
  // constant-time compare
  let ok = 0;
  for (let i = 0; i < sig.length; i++) ok |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  if (ok !== 0) return false;
  try {
    const payload = JSON.parse(decodeURIComponent(escape(atob(b64))));
    // 7 day expiry
    if (!payload.iat || Date.now() - payload.iat > 7 * 24 * 60 * 60 * 1000) return false;
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

export async function isAuthed(request, env) {
  const secret = env.AUTH_SECRET || 'dev-secret';
  const token = getCookie(request, 'au_session');
  return verifySessionToken(secret, token);
}

export async function requireAuth(request, env) {
  const ok = await isAuthed(request, env);
  if (!ok) return bad('Unauthorized', 401);
  return null;
}

export function sessionCookie(token, secure = true) {
  const parts = [
    `au_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=604800',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function clearSessionCookie(secure = true) {
  const parts = [
    'au_session=',
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function isSecure(request) {
  const url = new URL(request.url);
  return url.protocol === 'https:';
}

export async function getSettingsMap(env) {
  const defaults = {
    site_name: 'Altamash Udas',
    tagline: 'لفظوں میں ڈوبی ہوئی روح کی آواز',
    hero_sub: 'اردو شاعری اور کتابوں کی دلکش دنیا',
    app_download_url: '',
    about_text: 'التماش اداس — اردو شاعری کا ایک احساس۔ یہاں لفظ صرف لکھے نہیں جاتے، محسوس کیے جاتے ہیں۔',
  };
  if (!env.DB) return defaults;
  try {
    const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
    const map = { ...defaults };
    for (const row of results || []) map[row.key] = row.value;
    return map;
  } catch {
    return defaults;
  }
}
