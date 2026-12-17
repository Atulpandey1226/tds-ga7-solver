# Q3 Publish a page on Cloudflare Pages ({{EMAIL}})

Values: word `{{P3_WORD}}`, code `{{P3_CODE}}`. The page is ready at `{{OUT}}/cf-pages/site/index.html`.

## Prompt for your agent
> Publish the folder `{{OUT}}/cf-pages/site` to Cloudflare Pages as project `{{P3_WORD}}-site`. Commands: `npx wrangler pages project create {{P3_WORD}}-site --production-branch main --force`, then `npx wrangler pages deploy {{OUT}}/cf-pages/site --project-name {{P3_WORD}}-site --branch main`. Ignore the hash-prefixed preview URL; the production URL is `https://{{P3_WORD}}-site.pages.dev` (Cloudflare may add a suffix if the name is taken, so use the one it reports). Test: `curl -s <url>/` must return HTTP 200 directly (no redirect), contain exactly one `<meta name="tds-code" content="{{P3_CODE}}">`, and no other `TDSP-` text. Give me the production URL.

Note: newer wrangler versions try to turn Pages into Workers and fail with "Could not detect a directory". That's why `--force` is on `project create`. Use it only on that first command.

Paste the URL into Q3 and press Check.
