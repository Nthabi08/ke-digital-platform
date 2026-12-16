# KE Group Website Manager — deployment and security

This application is intentionally separate from the public catalogue. Deploy it as its own Worker and bind it to a separate hostname such as manager.kegroupko.co.za. Do not point it at digital.kegroupko.co.za.

## Required Cloudflare resources
1. Create a D1 database named ke-group-manager.
2. Create an R2 bucket named ke-group-manager-media.
3. Create a Cloudflare Access self-hosted application for manager.kegroupko.co.za/* and allow only the named administrator email address(es).
4. Add the Access application audience tag and team domain to wrangler.toml.
5. Replace the D1 database_id placeholder with the real ID.
6. Deploy this Worker to the manager hostname only.

Cloudflare Access must protect the whole manager hostname, including /api/*. The Worker also validates the signed Cf-Access-Jwt-Assertion, issuer, audience, expiry and not-before claims before serving API operations.

## Deploy from Windows PowerShell
Install Node.js LTS, then:
  npm install -g wrangler
  wrangler login
  wrangler d1 create ke-group-manager
Copy the returned database_id into wrangler.toml.
  wrangler r2 bucket create ke-group-manager-media
  wrangler d1 migrations apply ke-group-manager --remote
  wrangler deploy

## Data protection
- Restrict Access to named administrators; enable MFA in the identity provider.
- Keep the manager hostname separate from the public catalogue.
- D1 stores product/page metadata and audit events; R2 stores uploaded media.
- Restrict uploads to image MIME types and 8 MB; validate SVGs before allowing public display in production.
- Configure backups and test restore before production use.
- Set Cloudflare Access session duration appropriately and review audit logs.
- Do not store passwords or API tokens in source control.

## Important
This repository branch contains the management application only. The public site's main branch and existing Worker are not changed by these files. The first release needs a security review, real Access policy, database/bucket creation, and a deployment test before being used for business-critical changes.


## Git-connected deployment
Cloudflare Workers Builds is connected to the `management-app` branch. A commit to this branch triggers a separate manager deployment. Keep the production branch set to `management-app`; never change it to `main`.
