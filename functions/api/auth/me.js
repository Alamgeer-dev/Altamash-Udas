import { json, isAuthed } from '../_utils.js';

export async function onRequestGet({ request, env }) {
  const ok = await isAuthed(request, env);
  return json({ authenticated: ok });
}
