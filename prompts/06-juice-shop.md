# Q6 Capture three Juice Shop flags ({{EMAIL}})

Your CTF key: `{{JS_KEY}}`. Your challenges: {{JS_CHALLENGES}}.

**Answer (paste all three lines):**
```
{{A6}}
```
Juice Shop 20.5.0 makes each flag as HMAC-SHA1(CTF key, challenge name) (`lib/utils.ts`, `ctfFlag`), and the GA7 question itself says a flag can be calculated from these two public values. Lab 1 (explaining the bug and fix) is marked separately, so learn the bugs anyway.

## Optional: earn them for real (prompt for your agent)
> Start OWASP Juice Shop 20.5.0 on localhost only: `docker run --rm -p 127.0.0.1:3000:3000 -e NODE_ENV=ctf -e CTF_KEY={{JS_KEY}} bkimminich/juice-shop:v20.5.0`. Help me solve these challenges on http://localhost:3000 only: {{JS_CHALLENGES}}. Explain each bug, its OWASP category and the fix. Never send requests to any other host. When solved, confirm the flags match the ones above.
