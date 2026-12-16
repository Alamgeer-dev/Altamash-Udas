import { json, bad, requireAuth } from '../_utils.js';

function safeName(name) {
  return (name || 'book.pdf')
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'book.pdf';
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ items: [] });
  const { results } = await env.DB.prepare(
    'SELECT id, title, description, cover_url, file_key, file_url, file_name, created_at FROM books ORDER BY id DESC'
  ).all();
  return json({ items: results || [] });
}

export async function onRequestPost({ request, env }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  if (!env.DB) return bad('Database not configured.', 500);

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.includes('multipart/form-data')) {
    return bad('Expected multipart/form-data.');
  }

  const form = await request.formData();
  const title = String(form.get('title') || '').trim();
  const description = String(form.get('description') || '').trim();
  const cover_url = String(form.get('cover_url') || '').trim();
  const file_url = String(form.get('file_url') || '').trim();
  const file = form.get('file');

  if (!title) return bad('Title is required.');

  let file_key = '';
  let file_name = '';

  if (file && typeof file === 'object' && typeof file.arrayBuffer === 'function' && file.size > 0) {
    if (!env.BOOKS_BUCKET) {
      return bad('PDF upload ke liye R2 bucket (BOOKS_BUCKET) configured nahi hai. Filhal external PDF URL use karein.', 500);
    }
    const original = safeName(file.name || 'book.pdf');
    file_name = original;
    const stamp = Date.now();
    const rand = Math.random().toString(36).slice(2, 8);
    file_key = `books/${stamp}-${rand}-${original}`;

    const body = await file.arrayBuffer();
    await env.BOOKS_BUCKET.put(file_key, body, {
      httpMetadata: { contentType: file.type || 'application/pdf' },
      customMetadata: { originalName: original, title },
    });
  }

  const res = await env.DB.prepare(
    'INSERT INTO books (title, description, cover_url, file_key, file_url, file_name) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(title, description, cover_url, file_key, file_url, file_name).run();

  return json({ ok: true, id: res.meta?.last_row_id ?? null }, 201);
}
