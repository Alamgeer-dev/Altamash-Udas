import { json, bad, readJson, requireAuth } from '../_utils.js';

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ items: [] });
  const { results } = await env.DB.prepare(
    'SELECT id, text, author, is_featured, created_at FROM poetry ORDER BY id DESC'
  ).all();
  return json({ items: results || [] });
}

export async function onRequestPost({ request, env }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  if (!env.DB) return bad('Database not configured.', 500);

  const body = await readJson(request);
  const text = (body?.text || '').trim();
  const author = (body?.author || 'Altamash Udas').trim() || 'Altamash Udas';
  const isFeatured = body?.is_featured ? 1 : 0;
  if (!text) return bad('Poetry text is required.');

  const res = await env.DB.prepare(
    'INSERT INTO poetry (text, author, is_featured) VALUES (?, ?, ?)'
  ).bind(text, author, isFeatured).run();

  return json({ ok: true, id: res.meta?.last_row_id ?? null }, 201);
}
