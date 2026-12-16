import { json, bad, requireAuth } from '../_utils.js';

function safeName(name) {
  return (name || 'book.pdf')
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'book.pdf';
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function chunkString(str, size) {
  const out = [];
  for (let i = 0; i < str.length; i += size) out.push(str.slice(i, i + size));
  return out;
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
  let pendingDbFile = null;

  if (file && typeof file === 'object' && typeof file.arrayBuffer === 'function' && file.size > 0) {
    const original = safeName(file.name || 'book.pdf');
    file_name = original;
    const bodyBuf = new Uint8Array(await file.arrayBuffer());

    if (env.BOOKS_BUCKET) {
      // Preferred: store in R2
      const stamp = Date.now();
      const rand = Math.random().toString(36).slice(2, 8);
      file_key = `books/${stamp}-${rand}-${original}`;
      await env.BOOKS_BUCKET.put(file_key, bodyBuf, {
        httpMetadata: { contentType: file.type || 'application/pdf' },
        customMetadata: { originalName: original, title },
      });
    } else {
      // Fallback: store in D1 (chunked). Practical limit for no-R2 setup.
      const maxBytes = 4 * 1024 * 1024; // 4MB
      if (bodyBuf.byteLength > maxBytes) {
        return bad('PDF file bohot bari hai database storage ke liye (max 4MB). Is se bari file ke liye R2 enable karein.', 413);
      }
      const b64 = bytesToBase64(bodyBuf);
      pendingDbFile = {
        file_name: original,
        mime_type: file.type || 'application/pdf',
        chunks: chunkString(b64, 256 * 1024), // ~256KB chunks
      };
    }
  }

  const res = await env.DB.prepare(
    'INSERT INTO books (title, description, cover_url, file_key, file_url, file_name) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(title, description, cover_url, file_key, file_url, file_name).run();

  const bookId = res.meta?.last_row_id ?? null;

  if (pendingDbFile && bookId) {
    try {
      // store metadata row (first chunk also kept for compatibility)
      await env.DB.prepare(
        'INSERT INTO book_files (book_id, file_name, mime_type, data_base64) VALUES (?, ?, ?, ?)'
      ).bind(bookId, pendingDbFile.file_name, pendingDbFile.mime_type, pendingDbFile.chunks[0] || '').run();

      // store chunks (including first) for MB files
      const stmts = [];
      for (let i = 0; i < pendingDbFile.chunks.length; i++) {
        stmts.push(
          env.DB.prepare('INSERT INTO book_file_chunks (book_id, chunk_index, data_base64) VALUES (?, ?, ?)')
            .bind(bookId, i, pendingDbFile.chunks[i])
        );
      }
      // D1 batch limit is generous enough for a few MB; run in batches
      const batchSize = 20;
      for (let i = 0; i < stmts.length; i += batchSize) {
        await env.DB.batch(stmts.slice(i, i + batchSize));
      }
    } catch (e) {
      try { await env.DB.prepare('DELETE FROM book_file_chunks WHERE book_id = ?').bind(bookId).run(); } catch {}
      try { await env.DB.prepare('DELETE FROM book_files WHERE book_id = ?').bind(bookId).run(); } catch {}
      await env.DB.prepare('DELETE FROM books WHERE id = ?').bind(bookId).run();
      return bad('Database file storage table missing ya DB limit issue. schema_db_files_chunks.sql run karein. (' + (e && e.message ? e.message : 'error') + ')', 500);
    }
  }

  return json({ ok: true, id: bookId, stored_in: file_key ? 'r2' : (pendingDbFile ? 'database' : (file_url ? 'url' : 'none')) }, 201);
}
