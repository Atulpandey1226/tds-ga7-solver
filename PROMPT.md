# One prompt for your coding agent: TDS GA7, start to finish

Copy everything inside the box below into your coding agent (Claude Code, Gemini CLI, opencode, Codex CLI, GitHub Copilot agent, Cursor…). It works with free models too: the steps are explicit and every answer is computed by scripts, not guessed.

No agent? Run `node ui.mjs`, open http://localhost:7007, and paste your roll and Cloudflare token there; it does everything below.

Before you start, set up your accounts with the setup page: **https://atulpandey1226.github.io/tds-ga7-solver/**

---

````text
You are my assistant for TDS 2026 Sep GA7 (IIT Madras BS, closes Mon 21 Dec 2026 11:59 PM IST).
AI tools, coding agents and sharing code are allowed in this assignment. Work step by step.
After each step, tell me in one or two lines what happened. Stop and ask me whenever a step needs me.

MY DETAILS
- Roll number or IITM email: <YOUR ROLL NUMBER>
- Hugging Face username (or "none"): <PUT IT HERE>
- Operating system: <Windows+WSL / macOS / Linux>

HARD RULES (never break these)
1. Never ask me to paste a token into this chat, and never print, echo, log or commit a token.
   Tokens live only in the files .cf-env and .hf-env, which I create myself with the commands in step 3.
2. Never put my roll number, email or name in a public name, URL, page or bot username.
3. Juice Shop: attack only http://localhost. Never send test or attack traffic to any other host.
4. Never send made-up or modified requests to the exam server (exam.sanand.workers.dev). I use the real page myself.
5. Don't invent answers. Every answer comes from the repo's scripts. If a script fails, show me the error and fix the cause.

STEP 1: PREREQUISITES
- Run: node --version (needs v20 or newer), git --version, python3 --version, npx --version.
- If Node is missing or older than 20, tell me how to install Node 22 LTS for my OS and wait for me.

STEP 2: GET THE SOLVER
- git clone https://github.com/Atulpandey1226/tds-ga7-solver && cd tds-ga7-solver
  (if the folder exists: cd tds-ga7-solver && git pull)
- Read AGENTS.md completely before continuing. It lists known problems and their fixes.
- Run ./update.sh. It downloads the live GA7 code and prints a sha256.
- Run: node solve.mjs <MY ROLL>
  This prints all 11 answers and writes out/<roll>/ (answers.json, deploy folders, prompts/).
- Show me the answers for Q1, Q6, Q8, Q9, Q10 and Q11 in a table, exactly as printed.

STEP 3: ACCOUNTS AND TOKENS (I do the browser parts; you check)
- Cloudflare: ask me whether I have set up the Cloudflare token as on the setup page. When I say yes:
  check that .cf-env exists (don't print it), then run: . ./.cf-env && npx wrangler whoami
  It must show my account. If it doesn't, help me fix it using the setup page.
  Alternative without a token: npx wrangler login (on WSL the browser callback often fails; then use the token).
- Hugging Face (only if I gave a username): check that .hf-env exists, then run:
  pip install -U huggingface_hub (or use a venv), then: set -a; . ./.hf-env; set +a; hf auth whoami
- Telegram needs no token from you.

STEP 4: DEPLOY Q2, Q3, Q7 (and Q4)
- Run: ./deploy.sh <MY ROLL> <MY HF USERNAME, or leave it out>
- It deploys, waits for HTTPS and runs live checks. Every line must say PASS.
- Known fixes (from AGENTS.md):
  * "need to register a workers.dev subdomain": I open dash.cloudflare.com → Workers & Pages once, then rerun.
  * A TLS/handshake error right after a first deploy: wait 1–2 minutes and rerun livetest.
  * Pages "Could not detect a directory": deploy.sh already uses --force on project create; rerun.
  * Hugging Face 402 / ZeroGPU refused for the Gradio Space: deploy.sh creates it on ZeroGPU hardware
    (free for accounts with a verified email, older than 30 days, with fewer than 2 ZeroGPU Spaces).
    Tell me which of the three fails; the static Space still works. Details: out/<roll>/prompts/04-hf-spaces.md.
- Show me the "Paste into GA7" block that deploy.sh prints.

STEP 5: Q5 TELEGRAM (I do this by hand)
- Show me the contents of out/<roll>/prompts/05-telegram.md and wait until I send you my bot link.
- Check the link looks like https://t.me/<username>, the username contains my tag, and it ends in "bot".

STEP 6: Q6 JUICE SHOP
- Show me the three flag lines from out/<roll>/prompts/06-juice-shop.md. Nothing to install.

STEP 7: Q1 UNLOCK (I do this in my browser)
- Show me out/<roll>/prompts/01-diamond.md step by step, one step at a time, waiting for my reply after each.
- The important checks: step 5 must print text starting with "async h=>", and "typeof c" must print 'boolean'
  while the page is paused. If not, help me redo it.

STEP 8: FINAL CHECKLIST (go through it with me)
[ ] Q1 unlocked in this browser tab and Check passed (don't reload the tab)
[ ] Q2, Q3, Q7 links pasted, and Check passed for each
[ ] Q4 links pasted (Gradio Space awake if I have one)
[ ] Q5 bot link pasted, Check passed (if "Telegram is limiting lookups", wait a minute)
[ ] Q6, Q8, Q9, Q10, Q11 pasted, and Check passed
[ ] Then I press Save once, in the same tab
[ ] After the deadline (or after my final Save), I delete my Cloudflare and Hugging Face tokens
If any Check fails, I'll paste the exact message. Read it, find the cause in the repo or my deployment, fix it,
and tell me exactly what to redo.
````

---

## For a friend's roll
Run the same prompt with their roll number. Deployments can live on your accounts (names differ per roll), but each student needs their own deployments and their own Telegram bot: a link deployed for one roll fails for every other roll.
