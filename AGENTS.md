# AGENTS.md: TDS 2026 Sep GA7 solver

You are helping an IIT Madras BS student with **TDS 2026 Sep GA7** (closes Mon 21 Dec 2026, 11:59 PM IST). The course allows AI, coding agents and sharing code. This repo works out every student's GA7 values from their email with GA7's own generator code, then gives answers, deployable files, per-question prompts and live tests.

Students set up their accounts with the setup guide: https://atulpandey1226.github.io/tds-ga7-solver/ (`docs/index.html`). The full start-to-end agent prompt is in `PROMPT.md`.

Easiest for students: `node ui.mjs` then open http://localhost:7007. It saves tokens to .cf-env/.hf-env (mode 600), runs deploy.sh and shows everything. It listens on 127.0.0.1 only and rejects other Host headers and cross-site POSTs.

## Step 0: setup (once)
```bash
node --version          # needs Node 20+ (crypto.subtle, fetch)
./update.sh             # downloads the live GA7 bundle into vendor/ and patches it (not committed)
```
If `./update.sh` prints a different sha256 from `dd750da3…` the exam was rebuilt. Rerun `node solve.mjs <roll>` and `cd web && node compare.mjs <roll>`. If either throws, the minified names in the `export{…}` line of update.sh have changed: open `vendor/ga7.orig.js`, find the new names, and update that line.

## Step 1: answers for one student
```bash
node solve.mjs YOUR_ROLL             # your roll number, or your IITM email
```
- Prints all 11 answers.
- Writes `out/<roll>/`: `answers.json`, deployable folders (`cf-worker/`, `cf-pages/site/`, `hf-site/`, `hf-app/`, `idor/`) and **`prompts/`**, with one ready prompt per question and every value filled in.
- For a weak or free model: give it `out/<roll>/prompts/00-START-HERE.md` first, then one question file at a time.

## Step 2: deploy (Q2, Q3, Q7, and Q4 if possible)
Auth once: `npx wrangler login` (if the browser callback fails on WSL, make a Cloudflare API token with the "Edit Cloudflare Workers" template plus Account → Cloudflare Pages → Edit, and put `export CLOUDFLARE_API_TOKEN=…` in `.cf-env`). For HF: `hf auth login`, or `HF_TOKEN=…` in `.hf-env`.
```bash
./deploy.sh YOUR_ROLL [HF_USERNAME]
```
It deploys, waits for HTTPS, runs `livetest.mjs` (10 random lists for the Worker, the meta tag for Pages, 15 security checks for the notes API, and the Gradio API) and prints what to paste.

Local tests without deploying: `node test.mjs <roll>`.

## Step 3: the student does these by hand
- **Q1:** the debugger unlock (`out/<roll>/prompts/01-diamond.md`). An agent can't press buttons in the student's logged-in browser.
- **Q5:** creating the Telegram bot in @BotFather (`05-telegram.md`).
- **Check every question, then Save once,** in the same tab as the Q1 unlock.

## Question map
| Q | id | Kind | Source of the answer |
|---|---|---|---|
| 1 | q-diamond-price-mean | paste + debugger unlock | mean price for (cut, colour) from the seaborn diamonds CSV, rounded down |
| 2 | q-cf-worker-deploy-server | deploy | Worker returns `{code, <op>: floor(op(nums))}` with CORS |
| 3 | q-cf-pages-deploy-server | deploy | page with one `<meta name="tds-code">` |
| 4 | q-hf-spaces-deploy-server | deploy | static Space + Gradio `calc` API (Gradio on **ZeroGPU**, free; CPU Gradio gives 402) |
| 5 | q-telegram-bot-server | manual | bot username containing the tag |
| 6 | q-juice-shop-flags-server | paste | HMAC-SHA1(CTF key, challenge name), as Juice Shop 20.5.0 `ctfFlag` makes it |
| 7 | q-fix-idor-api-server | deploy | fixed notes Worker; needs compat flag `fetch_redirect_error` |
| 8 | q-jwt-triage-server | paste | generator's kinds, cross-checked by real HS256 verification |
| 9 | q-cvss-score-server | paste | CVSS 3.1 base score formulas |
| 10 | q-git-secret-review-server | paste | first commit adding the secret, its type, `revoke` |
| 11 | q-mcp-tool-review-server | paste | changed tool, new required field, SHA-256 of sorted compact JSON |

## Lessons already learned (don't rediscover them)
- `wrangler pages project create` on new wrangler versions tries to hand Pages over to Workers and fails. Add `--force` to that one command only.
- A new workers.dev subdomain needs about a minute before HTTPS works (TLS handshake failure until then).
- If an account has no workers.dev subdomain, wrangler can't deploy. Open the dashboard's Workers & Pages page once, or `PUT /accounts/<id>/workers/subdomain`.
- `redirect: "error"` in a Worker's fetch throws unless `compatibility_flags: ["fetch_redirect_error"]` is set.
- Hugging Face returns 402 for Gradio/Docker Spaces on free accounts on CPU (cpu-basic quota 0). Fix (tested live 17 Dec): create the Gradio Space with hardware **ZeroGPU** (`--flavor zero-a10g`). Free accounts may host 2 ZeroGPU Spaces if the email is verified and the account is over 30 days old. `app.py` needs `import spaces` (before gradio) and one dummy `@spaces.GPU` function; `calc` stays undecorated (CPU); `requirements.txt` has `spaces`. solve.mjs and deploy.sh already do this. Static Spaces are free.
- Q1: `queryObjects(Function)` + `debug(f)` must target the **smallest** function containing "still locked" (the inner `async h=>` Check function), not the outer factory.
- Save rechecks everything, so deployments must be live, the Gradio Space awake, and Q1 unlocked in the same tab.

## Rules
- Never print, commit or share tokens. `.cf-env`, `.hf-env` and `out/` are git-ignored; keep it that way.
- Don't put a student's email or roll in public names. The generated words and codes are enough.
- Attack only a Juice Shop on localhost. Never test other sites or other students' machines.
- Don't send fake or modified requests to the exam server; the student uses the real page.

## Files
| File | Purpose |
|---|---|
| `update.sh` | fetch + patch the GA7 bundle into `vendor/` |
| `solve.mjs` | answers + deploy files + filled prompts for one roll |
| `deploy.sh` | deploy Q2/Q3/Q7(/Q4) and live-test |
| `test.mjs`, `livetest.mjs` | local and live checks |
| `prompts/` | prompt templates (`{{VARS}}` filled by solve.mjs) |
| `ui.mjs` + `ui.html` | local app on 127.0.0.1:7007: paste roll + tokens, runs solve/deploy, shows all answers |
| `PROMPT.md` | the start-to-end prompt for a coding agent |
| `docs/index.html` | setup guide (GitHub Pages): accounts, tokens, tools |
| `web/` | optional offline page: `node build-web.mjs`, then open `web/index.html` |
