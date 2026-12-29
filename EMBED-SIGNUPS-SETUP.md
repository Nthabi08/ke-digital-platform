# Saving embedded-calculator sign-ups (Cloudflare D1)

Sign-ups from `https://digital.kegroupko.co.za/free-tax-calculator-signup` are saved in a Cloudflare D1 table on your own site and can be viewed or downloaded as a CSV spreadsheet on a private page.

## One-time setup in Cloudflare (3 steps)

1. **Create the D1 database**
   - Open the Cloudflare dashboard → **D1 SQL Database** → **Create database**.
   - Name it `orderly-books-signups` (any name works) and keep the default region.
   - No SQL needed: the table `embed_signups` is created automatically on the first sign-up. (Reference SQL is in `d1-schema.sql`.)

2. **Bind it to the website**
   - Go to **Workers & Pages** → `ke-digital-platform` → **Settings** → **Functions** → **D1 database bindings** → **Add binding**.
   - Set **Variable name** to exactly `DB`, choose the database from step 1, and save.
   - Do this for the **Production** environment; add the Preview binding too if you want to test sign-ups on a preview deployment.

3. **Set the private access key**
   - In the same project go to **Settings** → **Environment variables** → **Add secret**.
   - Set **Name** to exactly `ADMIN_KEY` and choose a strong passphrase you will remember (for example a long random phrase). Apply it to **Production** (and Preview if needed), then save and redeploy if prompted.

That's it. Cloudflare Pages automatically deploys the API files in `functions/api/` on the next build.

## Viewing and exporting sign-ups

- Open `https://digital.kegroupko.co.za/embed-signups-admin` (not listed in the sitemap or navigation).
- Enter your `ADMIN_KEY`, click **Load sign-ups**, then **Download CSV**. The CSV opens directly in Excel, Google Sheets or LibreOffice as a table.

## What is stored

`created_at`, `site_name`, `website`, `mode` (starting calculator) and optional `email`. Calculator amounts typed by visitors are never stored or sent — only the contact details submitted in the sign-up form.

## Files involved

- `functions/api/embed-signups.js` — `POST /api/embed-signups`, validates and inserts into D1.
- `functions/api/embed-signups-admin.js` — `GET /api/embed-signups-admin`, checks `x-admin-key` and returns rows.
- `embed-signups-admin.html`, `embed-signups-admin.js` — private table view and CSV export.
- `free-tax-calculator-signup.html`, `app.js` — sign-up form with **Save my sign-up** and snippet generator.

Until step 2 is configured, the sign-up page still generates the working embed snippet and tells the visitor that storage isn't configured yet rather than silently dropping the submission.
