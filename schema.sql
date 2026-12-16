-- D1 schema for Altamash Udas
CREATE TABLE IF NOT EXISTS poetry (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  author TEXT DEFAULT 'Altamash Udas',
  is_featured INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  file_key TEXT DEFAULT '',
  file_url TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS book_files (
  book_id INTEGER PRIMARY KEY,
  file_name TEXT DEFAULT '',
  mime_type TEXT DEFAULT 'application/pdf',
  data_base64 TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO settings (key, value) VALUES ('site_name', 'Altamash Udas');
INSERT OR IGNORE INTO settings (key, value) VALUES ('tagline', 'لفظوں میں ڈوبی ہوئی روح کی آواز');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero_sub', 'اردو شاعری اور کتابوں کی دلکش دنیا');
INSERT OR IGNORE INTO settings (key, value) VALUES ('app_download_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('about_text', 'التماش اداس — اردو شاعری کا ایک احساس۔ یہاں لفظ صرف لکھے نہیں جاتے، محسوس کیے جاتے ہیں۔');

INSERT OR IGNORE INTO poetry (id, text, author, is_featured) VALUES
  (1, 'اداس لفظوں میں بھی ایک حسن چھپا رہتا ہے
جو دل سے نکلے تو سدا بنا رہتا ہے', 'Altamash Udas', 1),
  (2, 'خاموشی بھی ایک زبان ہے
بس سننے والا چاہیے', 'Altamash Udas', 1),
  (3, 'ہم نے اداسی کو بھی سلیقے سے اوڑھا ہے
غموں کو اپنی شاعری کا زیور بنایا ہے', 'Altamash Udas', 1),
  (4, 'تیرے بعد جو خالی پن سا رہتا ہے
وہی میری شاعری کا سبب بنتا ہے', 'Altamash Udas', 1);
