import { bad } from '../../_utils.js';

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function onRequestGet({ env, params }) {
  if (!env.DB) return bad('Database not configured.', 500);
  const id = Number(params.id);
  if (!id) return bad('Invalid id.');

  const row = await env.DB.prepare(
    'SELECT file_key, file_name, file_url FROM books WHERE id = ?'
  ).bind(id).first();

  if (!row) return bad('Not found.', 404);

  // R2-stored file
  if (row.file_key) {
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

  // DB-stored file (no R2) - chunked
  try {
    const meta = await env.DB.prepare(
      'SELECT file_name, mime_type FROM book_files WHERE book_id = ?'
    ).bind(id).first();
    if (meta) {
      let b64 = '';
      try {
        const chunks = await env.DB.prepare(
          'SELECT data_base64 FROM book_file_chunks WHERE book_id = ? ORDER BY chunk_index ASC'
        ).bind(id).all();
        if (chunks.results && chunks.results.length) {
          b64 = chunks.results.map((r) => r.data_base64 || '').join('');
        }
      } catch {
        // fallback to single-row storage
      }
      if (!b64) {
        const old = await env.DB.prepare('SELECT data_base64 FROM book_files WHERE book_id = ?').bind(id).first();
        b64 = (old && old.data_base64) || '';
      }
      if (b64) {
        const bytes = base64ToBytes(b64);
        const name = meta.file_name || row.file_name || 'book.pdf';
        return new Response(bytes, {
          headers: {
            'Content-Type': meta.mime_type || 'application/pdf',
            'Content-Disposition': `inline; filename="${name.replace(/"/g, '')}"`,
            'Cache-Control': 'public, max-age=3600',
          },
        });
      }
    }
  } catch {
    // table may not exist
  }

  // External URL fallback
  if (row.file_url) {
    return Response.redirect(row.file_url, 302);
  }

  return bad('No file available for this book.', 404);
}
