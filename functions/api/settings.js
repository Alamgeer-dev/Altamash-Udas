import { json, bad, readJson, requireAuth, getSettingsMap } from './_utils.js';

const ALLOWED_KEYS = ['site_name', 'tagline', 'hero_sub', 'about_text', 'app_download_url'];

export async function onRequestGet({ request, env }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  const settings = await getSettingsMap(env);
  return json({ settings });
}

export async function onRequestPut({ request, env }) {
  const authErr = await requireAuth(request, env);
  if (authErr) return authErr;
  if (!env.DB) return bad('Database not configured.', 500);

  const body = await readJson(request);
  if (!body || typeof body !== 'object') return bad('Invalid payload.');

  const stmts = [];
  for (const key of ALLOWED_KEYS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      const value = String(body[key] ?? '');
      stmts.push(
        env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
          .bind(key, value)
      );
    }
  }

  if (stmts.length === 0) return bad('No valid settings to update.');

  await env.DB.batch(stmts);
  return json({ ok: true });
}
