import { json, bad, readJson, makeSessionToken, sessionCookie, isSecure } from '../_utils.js';

export async function onRequestPost({ request, env }) {
  const body = await readJson(request);
  const password = (body && body.password) || '';
  const expected = env.ADMIN_PASSWORD;

  if (!expected) {
    return bad('ADMIN_PASSWORD is not configured on the server.', 500);
  }
  if (!password || password !== expected) {
    return bad('Wrong password.', 401);
  }

  const secret = env.AUTH_SECRET || 'dev-secret';
  const token = await makeSessionToken(secret);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': sessionCookie(token, isSecure(request)),
      'Cache-Control': 'no-store',
    },
  });
}
