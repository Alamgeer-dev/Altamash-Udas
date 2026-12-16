import { json, bad, readJson, requireAuth } from '../_utils.js';

export async function onRequestPut({ request, env, params }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  if (!env.DB) return bad('Database not configured.', 500);

  const id = Number(params.id);
  if (!id) return bad('Invalid id.');

  const body = await readJson(request);
  const text = (body?.text || '').trim();
  const author = (body?.author || 'Altamash Udas').trim() || 'Altamash Udas';
  const isFeatured = body?.is_featured ? 1 : 0;
  if (!text) return bad('Poetry text is required.');

  await env.DB.prepare(
    'UPDATE poetry SET text = ?, author = ?, is_featured = ? WHERE id = ?'
  ).bind(text, author, isFeatured, id).run();

  return json({ ok: true });
}

export async function onRequestDelete({ request, env, params }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  if (!env.DB) return bad('Database not configured.', 500);

  const id = Number(params.id);
  if (!id) return bad('Invalid id.');

  await env.DB.prepare('DELETE FROM poetry WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
