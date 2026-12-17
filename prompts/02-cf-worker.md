# Q2 Deploy an API on Cloudflare Workers ({{EMAIL}})

Values: word `{{W2_WORD}}`, code `{{W2_CODE}}`, operation `{{W2_OP}}` (rounded down).

The files are ready in `{{OUT}}/cf-worker/` (`worker.js`, `wrangler.jsonc`).

## Prompt for your agent
> Deploy the Cloudflare Worker in `{{OUT}}/cf-worker/`. Run `npx wrangler login` if `npx wrangler whoami` says not authenticated (or use CLOUDFLARE_API_TOKEN if it is set). Then run `npx wrangler deploy` inside that folder. If wrangler says there's no workers.dev subdomain, tell me to open the Cloudflare dashboard → Workers & Pages once, then retry. Test it: `curl -s -H "Origin: https://example.com" -i "<url>/?nums=4,9,15,2"` must give HTTP 200, an `Access-Control-Allow-Origin` header, and JSON with `"code":"{{W2_CODE}}"` and `"{{W2_OP}}"` as a whole number. Try 3 more random lists and check the maths yourself. Give me the final https URL. Don't change worker.js unless a test fails.

Paste the URL into Q2 (it must contain `{{W2_WORD}}`) and press Check.

Without an agent: `cd {{OUT}}/cf-worker && npx wrangler login && npx wrangler deploy`
