// Cloudflare Pages Function — private table view of saved embed sign-ups.
// Requires D1 binding DB and secret ADMIN_KEY (set in Cloudflare Pages settings).

const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const SCHEMA = `
CREATE TABLE IF NOT EXISTS embed_signups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  site_name TEXT NOT NULL,
  website TEXT,
  mode TEXT NOT NULL,
  email TEXT
);`;

export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.ADMIN_KEY) {
    return json({ ok: false, error: 'Sign-up storage or admin key is not configured yet.' }, 503);
  }

  const supplied = request.headers.get('x-admin-key') || '';
  const expected = String(env.ADMIN_KEY);
  let match = supplied.length === expected.length;
  for (let i = 0; i < supplied.length && match; i++) {
    if (supplied.charCodeAt(i) !== expected.charCodeAt(i)) match = false;
  }
  if (!match) return json({ ok: false, error: 'Incorrect access key.' }, 401);

  try {
    await env.DB.prepare(SCHEMA).run();
    const { results } = await env.DB.prepare(
      'SELECT id, created_at, site_name, website, mode, email FROM embed_signups ORDER BY id DESC LIMIT 5000'
    ).all();
    return json({ ok: true, rows: results || [] });
  } catch {
    return json({ ok: false, error: 'Could not load sign-ups right now.' }, 500);
  }
}
