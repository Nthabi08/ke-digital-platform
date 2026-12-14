# Launch compliance and verification checklist

Status: **Not yet approved for public launch.** This checklist separates implemented foundations from items that require company information, legal review, configuration or testing.

## 1. Company identity and legal disclosures
- [ ] Confirm the exact registered legal name and company registration number.
- [ ] Confirm the place of registration and current registered/business address.
- [ ] Confirm the physical address for legal service, where applicable.
- [ ] Publish a monitored company telephone number and email address.
- [ ] Identify office bearers or other disclosures required for the relevant transaction model.
- [ ] Confirm whether the catalogue only provides information or also offers goods/services for sale, hire or exchange.
- [ ] If electronic transactions are offered, complete ECTA section 43 supplier disclosures, including product characteristics, total prices and fees, payment method, terms, delivery/performance, transaction records, return/refund policy, dispute options and security/privacy information as applicable.
- [ ] Review CPA applicability, product representations, warranties, cancellation and refund provisions for each paid product.
- [ ] Add product-specific EULAs, subscription terms and checkout disclosures before enabling purchases.

## 2. POPIA and privacy operations
- [ ] Appoint and register the Information Officer and deputy Information Officers as required; verify the current Information Regulator process.
- [ ] Complete the privacy notice with the responsible party's verified details and privacy contact.
- [ ] Create a record of processing activities: data categories, purposes, lawful bases, recipients, operators, retention periods and security controls.
- [ ] Map data flows for hosting, DNS, logs, font delivery, analytics, forms, support tools, downloads and any embedded services.
- [ ] Review operator agreements and confidentiality/security obligations with every operator.
- [ ] Assess cross-border transfers and implement the required POPIA section 72 safeguards where applicable.
- [ ] Document retention and secure deletion for access logs, enquiry records and backups.
- [ ] Establish processes for access/correction requests, objections, complaints and data subject requests.
- [ ] Establish an incident response and security-compromise notification procedure.
- [ ] If a form or mailing list is introduced, collect only necessary information, explain purpose and retention, and implement appropriate consent/objection controls.
- [ ] Do not collect children's or special personal information through the catalogue without a documented legal assessment and appropriate safeguards.

## 3. Cookies, fonts and third parties
- [ ] Decide whether to self-host Instrument Serif, Manrope and Space Grotesk. Current HTML references Google Fonts, which causes a third-party request.
- [ ] Verify actual cookies, local storage, scripts, pixels and network requests in production.
- [ ] Keep non-essential analytics/marketing disabled unless a lawful, transparent consent approach is implemented where required.
- [ ] Update cookie and privacy notices to match the final live configuration.
- [ ] Review provider terms, data locations, security features and contractual terms for hosting, DNS, storage and any external services.

## 4. Accessibility and quality
- [ ] Run automated accessibility scans on every page.
- [ ] Test keyboard-only navigation and visible focus.
- [ ] Test with NVDA and at least one mobile screen reader.
- [ ] Verify colour contrast, zoom/reflow, touch target size, form labels and error messages.
- [ ] Verify all product logos and uploaded documents have appropriate text alternatives or accessible equivalents.
- [ ] Test mobile, tablet and desktop layouts on current browsers.
- [ ] Test reduced-motion settings and ensure no essential information relies on animation.
- [ ] Only publish a WCAG conformance statement after an appropriate audit.

## 5. Security and operations
- [ ] Enforce HTTPS and verify certificate issuance for the subdomain.
- [ ] Confirm DNS target through the hosting dashboard; do not alter the main domain's records unintentionally.
- [ ] Configure appropriate security headers (CSP, HSTS after HTTPS validation, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) and test compatibility.
- [ ] Configure least-privilege access to hosting and source control; enable MFA.
- [ ] Configure dependency/update review, backups and restore tests.
- [ ] Confirm error pages, uptime monitoring and incident contacts.
- [ ] If an admin CMS is added, require server-side authentication, role-based authorisation, CSRF protection where relevant, secure sessions, rate limiting, audit logs, file validation/scanning, private storage and tested backups.

## 6. Product catalogue accuracy
- [ ] Replace temporary monogram placeholders with approved product logos.
- [ ] Verify every description, feature, status, platform, compatibility claim and release date with the actual product.
- [ ] Add only working store/download links.
- [ ] Upload current approved manuals, privacy notices, EULAs, terms and support information for each product.
- [ ] Ensure the product-specific legal documents match the actual app behaviour and data collection.
- [ ] Do not display pricing until the full price, tax treatment, billing interval, renewal and cancellation terms are confirmed.

## 7. Release approval
- [ ] Legal review completed.
- [ ] Privacy/data-flow review completed.
- [ ] Accessibility and security tests completed and issues resolved or documented.
- [ ] Company and support details verified.
- [ ] Production DNS, HTTPS and redirects tested.
- [ ] Backups and restoration verified.
- [ ] Final approval recorded by the company.

## Reference standards and legislation to review
- Protection of Personal Information Act 4 of 2013 (POPIA), including security safeguards, operator responsibilities and cross-border transfers.
- Electronic Communications and Transactions Act 25 of 2002 (ECTA), especially section 43 when electronic transactions are offered.
- Consumer Protection Act 68 of 2008 (CPA), where applicable to the product and transaction.
- W3C Web Content Accessibility Guidelines (WCAG) 2.2.

This checklist is an implementation aid, not a legal opinion or a certification of compliance.
