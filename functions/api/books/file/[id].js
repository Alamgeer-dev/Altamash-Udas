import { bad } from '../../_utils.js';

export async function onRequestGet({ env, params }) {
  if (!env.DB) return bad('Database not configured.', 500);
  const id = Number(params.id);
  if (!id) return bad('Invalid id.');

  const row = await env.DB.prepare(
    'SELECT file_key, file_name, file_url FROM books WHERE id = ?'
  ).bind(id).first();

  if (!row) return bad('Not found.', 404);

  // If external URL is set and no stored key, redirect
  if (!row.file_key && row.file_url) {
    return Response.redirect(row.file_url, 302);
  }

  if (!row.file_key) return bad('No file available for this book.', 404);
  if (!env.BOOKS_BUCKET) return bad('File storage not configured.', 500);

  const object = await env.BOOKS_BUCKET.get(row.file_key);
  if (!object) return bad('File not found.', 404);

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('Cache-Control', 'public, max-age=3600');
  const name = row.file_name || 'book.pdf';
  headers.set('Content-Disposition', `inline; filename="${name.replace(/"/g, '')}"`);
  if (!headers.get('Content-Type')) headers.set('Content-Type', 'application/pdf');

  return new Response(object.body, { headers });
}
