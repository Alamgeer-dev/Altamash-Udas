import { json, getSettingsMap } from './_utils.js';

const SAMPLE_POETRY = [
  { id: 's1', text: 'اداس لفظوں میں بھی ایک حسن چھپا رہتا ہے\nجو دل سے نکلے تو سدا بنا رہتا ہے', author: 'Altamash Udas', is_featured: 1 },
  { id: 's2', text: 'خاموشی بھی ایک زبان ہے\nبس سننے والا چاہیے', author: 'Altamash Udas', is_featured: 1 },
  { id: 's3', text: 'ہم نے اداسی کو بھی سلیقے سے اوڑھا ہے\nغموں کو اپنی شاعری کا زیور بنایا ہے', author: 'Altamash Udas', is_featured: 1 },
  { id: 's4', text: 'تیرے بعد جو خالی پن سا رہتا ہے\nوہی میری شاعری کا سبب بنتا ہے', author: 'Altamash Udas', is_featured: 1 },
];

export async function onRequestGet({ env }) {
  const settings = await getSettingsMap(env);

  let poetry = [];
  let books = [];

  if (env.DB) {
    try {
      const p = await env.DB.prepare(
        'SELECT id, text, author, is_featured, created_at FROM poetry ORDER BY is_featured DESC, id DESC'
      ).all();
      poetry = (p.results && p.results.length) ? p.results : SAMPLE_POETRY;
    } catch (e) {
      poetry = SAMPLE_POETRY;
    }

    try {
      const b = await env.DB.prepare(
        'SELECT id, title, description, cover_url, file_key, file_url, file_name, created_at FROM books ORDER BY id DESC'
      ).all();
      books = b.results || [];
    } catch (e) {
      books = [];
    }
  } else {
    poetry = SAMPLE_POETRY;
  }

  return json({ settings, poetry, books });
}
