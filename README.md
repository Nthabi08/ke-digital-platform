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
This is a static site and can be hosted on any standard static web host. For Cloudflare Pages, create a project from the Git repository, use the project root as the build directory, and leave the build command blank. Associate `digital.kegroupko.co.za` through the Cloudflare Pages Custom Domains workflow. If DNS is managed elsewhere, add the exact CNAME target Cloudflare provides; do not guess the target. Do not change the apex domain's DNS records as part of this subdomain deployment.

## Important: before public launch
See `LAUNCH-COMPLIANCE-CHECKLIST.md`. The included legal pages are editable draft frameworks and intentionally identify missing company details. They are not legal advice and do not establish that the live site or any app complies with POPIA, ECTA, CPA, WCAG or app-store rules. Verify all facts, data flows, service providers and legal obligations before publishing.

## Fonts and privacy
The current design references Instrument Serif, Manrope and Space Grotesk from Google Fonts. For stronger privacy and deployment resilience, obtain the font files under their applicable licences, self-host them, update `styles.css`, and remove Google Fonts requests from the HTML before launch. Alternatively replace them with locally available licensed fonts.

## Architecture boundary
This version is a public catalogue, not a secured CMS. It has no administrator login or upload endpoint. Do not add a client-side password gate and treat it as secure administration. A real admin dashboard requires server-side authentication, authorisation, audit logging, protected file upload, backups and configured storage/database services. That should be implemented as a separate secured phase.
