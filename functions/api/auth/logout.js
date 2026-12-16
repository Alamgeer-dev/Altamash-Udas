import { clearSessionCookie, isSecure } from '../_utils.js';

export async function onRequestPost({ request }) {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': clearSessionCookie(isSecure(request)),
      'Cache-Control': 'no-store',
    },
  });
}
