-- Run this if you already migrated the old schema and want DB-stored PDF files (no R2)
CREATE TABLE IF NOT EXISTS book_files (
  book_id INTEGER PRIMARY KEY,
  file_name TEXT DEFAULT '',
  mime_type TEXT DEFAULT 'application/pdf',
  data_base64 TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);
