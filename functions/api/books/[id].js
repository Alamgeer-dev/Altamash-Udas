import { json, bad, readJson, requireAuth } from '../_utils.js';

export async function onRequestPut({ request, env, params }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  if (!env.DB) return bad('Database not configured.', 500);

  const id = Number(params.id);
  if (!id) return bad('Invalid id.');

  const body = await readJson(request);
  const title = (body?.title || '').trim();
  const description = (body?.description || '').trim();
  const cover_url = (body?.cover_url || '').trim();
  const file_url = (body?.file_url || '').trim();
  if (!title) return bad('Title is required.');

  await env.DB.prepare(
    'UPDATE books SET title = ?, description = ?, cover_url = ?, file_url = ? WHERE id = ?'
  ).bind(title, description, cover_url, file_url, id).run();

  return json({ ok: true });
}

export async function onRequestDelete({ request, env, params }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  if (!env.DB) return bad('Database not configured.', 500);

  const id = Number(params.id);
  if (!id) return bad('Invalid id.');

  // delete stored file if present
  const row = await env.DB.prepare('SELECT file_key FROM books WHERE id = ?').bind(id).first();
  if (row && row.file_key && env.BOOKS_BUCKET) {
    try { await env.BOOKS_BUCKET.delete(row.file_key); } catch {}
  }
  try {
    await env.DB.prepare('DELETE FROM book_file_chunks WHERE book_id = ?').bind(id).run();
  } catch {}
  try {
    await env.DB.prepare('DELETE FROM book_files WHERE book_id = ?').bind(id).run();
  } catch {}

  await env.DB.prepare('DELETE FROM books WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
