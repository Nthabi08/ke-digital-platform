# Karolo Entle Group — Digital Products Portfolio

A self-hostable, responsive static website starter for `digital.kegroupko.co.za`.

## Included
- Editorial-minimalist / architectural visual system
- Responsive homepage and product grid
- Search and category filtering
- Data-driven product pages from `products.json`
- About, support, privacy, terms, cookie and accessibility pages
- Keyboard skip link, visible focus, semantic landmarks and reduced-motion support
- No checkout, user accounts, marketing pixels or analytics in this first version

## Run locally
Open this folder in VS Code and use the Live Server extension, or run any static HTTP server from this directory. Do not open `index.html` as a `file://` URL because the product catalogue is loaded with `fetch()`.

## Add a product
Edit `products.json` and add an object following the existing structure. Use a verified product logo and approved copy before public release. The current monogram artwork is a temporary placeholder, not a replacement for approved product logos. Add approved documents to a product's `documents` array only after the document files are included and their links are verified.

## Deployment
This is a static site and can be hosted on any standard static web host. For Cloudflare Pages:

1. Create a Pages project from `Nthabi08/ke-digital-platform`.
2. Select the `main` branch.
3. Use the repository root as the build directory.
4. Leave the build command blank.
5. Add the custom domain `digital.kegroupko.co.za` through **Pages → Custom domains**.
6. If Cloudflare asks for DNS changes, apply only the exact subdomain record it provides. Do not change the apex domain's DNS records.

After HTTPS is active, open Google Search Console, add `https://digital.kegroupko.co.za` as a Domain or URL-prefix property, complete the ownership verification, and submit:

`https://digital.kegroupko.co.za/sitemap.xml`

Google indexing is not instant; Search Console will show crawl and indexing status. New products should be added to `products.json`, and their URLs should also be added to `sitemap.xml`.

## Important: before public launch
See `LAUNCH-COMPLIANCE-CHECKLIST.md`. The included legal pages are editable draft frameworks and intentionally identify missing company details. They are not legal advice and do not establish that the live site or any app complies with POPIA, ECTA, CPA, WCAG or app-store rules. Verify all facts, data flows, service providers and legal obligations before publishing.

## Fonts and privacy
The current design references Instrument Serif, Manrope and Space Grotesk from Google Fonts. For stronger privacy and deployment resilience, obtain the font files under their applicable licences, self-host them, update `styles.css`, and remove Google Fonts requests from the HTML before launch. Alternatively replace them with locally available licensed fonts.

## Architecture boundary
This version is a public catalogue, not a secured CMS. It has no administrator login or upload endpoint. Do not add a client-side password gate and treat it as secure administration. A real admin dashboard requires server-side authentication, authorisation, audit logging, protected file upload, backups and configured storage/database services. That should be implemented as a separate secured phase.
