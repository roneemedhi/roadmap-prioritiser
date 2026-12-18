# Product Roadmap Prioritiser

Self-contained static web app: rank product initiatives with RICE and ICE
prioritisation scoring, see a live ranked Now / Next / Later list, and export
it (CSV / Markdown / print) on the paid tier.

- **Live target:** https://roadmap.productbyronee.me (Cloudflare Pages, ₹0)
- **Repo (private):** `roadmap-prioritiser`
- **Pricing:** Free up to 6 items · Full ₹499 one-time (unlimited items + exports)
- **Payments paused:** Full ₹499 is enquiry only. Do not pay yet; enquire by email, LinkedIn or productbyronee.me. Existing buyers keep their activation code.

## Deploy (Cloudflare Pages, free tier)

1. Push this folder to the private GitHub repo `roadmap-prioritiser`.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Framework preset: **None**. Build command: *(empty)*. Output directory: `/`.
4. Custom domain: `roadmap.productbyronee.me`.

No build step, no dependencies, no server, no database, no analytics.
All user data stays in the visitor's browser localStorage.

## Activation codes

The page stores only hashes of the current activation code
(`ACTIVATION_HASHES` in `index.html`). To rotate the code, compute the two
hashes of the new code with the `codeHashes` function in the page script and
replace the constants. Note: this is a soft client-side gate appropriate for a
₹0 static deployment — it is not server-enforced entitlement.

## Files

- `index.html` — the entire app (HTML + CSS + JS, no external requests
  except enquiry links)
- `_headers` — Cloudflare Pages security headers
- `robots.txt`, `sitemap.xml` — SEO

## Payments paused — enquiry only (fail-closed, 18 Dec 2026)

Do not pay for Product Roadmap Prioritiser (₹499 Full) right now and do not deploy any old zip containing a payment link.
Paid options are enquiry only until fixed payment links are verified:
- Email: mailto:ronee@productbyronee.me (subject: Enquiry: Product Roadmap Prioritiser — ₹499 Full)
- LinkedIn: https://www.linkedin.com/in/roneemedhi
- Portfolio: https://productbyronee.me

Free mode is unchanged. Existing buyers keep their existing entitlement / activation code where the app has one; do not delete entitlements.
Local patch only: not deployed, committed or pushed.
