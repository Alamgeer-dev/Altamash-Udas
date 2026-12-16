-- For MB-sized PDFs stored in D1 (chunked). Safe to run multiple times.
CREATE TABLE IF NOT EXISTS book_file_chunks (
  book_id INTEGER NOT NULL,
  chunk_index INTEGER NOT NULL,
  data_base64 TEXT NOT NULL,
  PRIMARY KEY (book_id, chunk_index)
);

CREATE TABLE IF NOT EXISTS book_files (
  book_id INTEGER PRIMARY KEY,
  file_name TEXT DEFAULT '',
  mime_type TEXT DEFAULT 'application/pdf',
  data_base64 TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
