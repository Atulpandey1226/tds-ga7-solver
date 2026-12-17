# Q7 Fix a leaky notes API ({{EMAIL}})

Word: `{{IDOR_WORD}}`. The fixed Worker is ready in `{{OUT}}/idor/` (`worker.js` already contains your two users, tokens and notes).

What was fixed: Bearer-only auth (401 otherwise); an ownership check, with the same 404 body for someone else's note and a missing one; non-numeric ids give 404; `/preview` needs auth and fetches only `https://example.com/` (400 or 403 before any fetch otherwise).

**Important:** `wrangler.jsonc` includes `"compatibility_flags": ["fetch_redirect_error"]`. Without it Cloudflare rejects `redirect: "error"` and `/preview` fails with "fetch failed". Keep it.

## Prompt for your agent
> Deploy the Worker in `{{OUT}}/idor/` with `npx wrangler deploy` (log in first if needed). Then test it live with `node {{HERE}}/livetest.mjs {{ROLL}} "" "" <url>`. All checks must PASS. If one fails, show me the failing line and fix worker.js without breaking the other checks. Give me the URL. It must contain `{{IDOR_WORD}}`.

Paste the URL into Q7 and press Check (it runs 12 checks and lists every failure).
