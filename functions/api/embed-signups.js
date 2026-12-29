// Cloudflare Pages Function — saves Orderly Books free calculator embed sign-ups into D1.
// Binding name: DB (D1 database). Table is created automatically on first use.

const ALLOWED_MODES = new Set(['individual', 'company', 'vat', 'payroll']);
const clean = (value, max) => String(value ?? '').trim().slice(0, max);
const validUrl = value => !value || /^https?:\/\/[^\s]+$/i.test(value) || /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(value);
const validEmail = value => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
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

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: 'Sign-up storage is not configured yet.' }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: 'Invalid request.' }, 400); }

  const siteName = clean(body.siteName, 120);
  const website = clean(body.website, 240);
  const mode = ALLOWED_MODES.has(body.mode) ? body.mode : 'individual';
  const email = clean(body.email, 160);

  if (!siteName) return json({ ok: false, error: 'Please enter your website or business name.' }, 400);
  if (!validUrl(website)) return json({ ok: false, error: 'Please enter a valid website address.' }, 400);
  if (!validEmail(email)) return json({ ok: false, error: 'Please enter a valid email address.' }, 400);

  try {
    await env.DB.prepare(SCHEMA).run();
    const now = new Date().toISOString();
    const result = await env.DB.prepare(
      'INSERT INTO embed_signups (created_at, site_name, website, mode, email) VALUES (?, ?, ?, ?, ?)'
    ).bind(now, siteName, website || null, mode, email || null).run();
    return json({ ok: true, id: result.meta?.last_row_id ?? null }, 201);
  } catch {
    return json({ ok: false, error: 'Could not save your sign-up right now. Please try again.' }, 500);
  }
}
