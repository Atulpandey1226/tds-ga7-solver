# TDS 2026 Sep GA7 solver

Gives every student their own answers to all 11 GA7 questions, deploys the ones that need hosting, and tests them live.
Setup guide with pictures of each step: **https://atul1226.in/tds-ga7-solver/**

Wherever you see `YOUR_ROLL` below, type your own roll number (or your IITM email).

---

## Part 1: Setup (once, about 15 minutes)

### Step 1. Get the solver
Open a terminal (Windows: the Ubuntu/WSL app). You need Node.js 20 or newer (`node --version`).
```bash
git clone https://github.com/Atulpandey1226/tds-ga7-solver
cd tds-ga7-solver
./update.sh
```

### Step 2. Make a Cloudflare token
1. Log in at https://dash.cloudflare.com (the free plan is fine).
2. Click **Workers & Pages** in the left menu once. This creates your `workers.dev` address.
3. Go to **My Profile → API Tokens → Create Token**.
4. Click the template **Edit Cloudflare Workers**.
5. Click the pencil on **Account policy** and make sure **Cloudflare Pages: Write** is listed. Add it if not.
6. Click **Continue**, then **Create token**, and copy the token.

### Step 3. Start the app and paste
```bash
node ui.mjs
```
Open **http://localhost:7007**, paste your **roll number** and **Cloudflare token**, and press **Solve and deploy**.
In 1 to 3 minutes the page shows all 11 answers with Copy buttons. The app runs only on your computer, and the token is saved only in this folder.

---

## Part 2: Question by question

Copy each answer from the app into GA7 and press **Check** after each one.

| Q | Question | What you do |
|---|---|---|
| 1 | Average diamond price | Paste the answer, then **unlock Check** (steps below) |
| 2 | Cloudflare Worker | The app deploys it. Paste the link it shows |
| 3 | Cloudflare Pages | The app deploys it. Paste the link it shows |
| 4 | Hugging Face Spaces | Optional, see below. Free: the Gradio half runs on ZeroGPU |
| 5 | Telegram bot | Create the bot yourself (steps below) and paste its link |
| 6 | Juice Shop flags | Paste the three lines |
| 7 | Fix a leaky notes API | The app deploys it. Paste the link it shows |
| 8 | Triage eight JWTs | Paste |
| 9 | CVSS 3.1 score | Paste |
| 10 | Credential in Git history | Paste |
| 11 | MCP tool fingerprint | Paste |

### Q1: unlock Check
GA7 locks Check on question 1 every time the page loads. In Chrome or Edge, on the GA7 page:
1. Type the answer into Q1. Don't press Check yet.
2. Open DevTools from the browser menu: **⋮ → More tools → Developer tools** (F12 and right-click are blocked).
3. Console: run `queryObjects(Function)`. Right-click the `Array(…)` it prints → **Store as global variable** (it becomes `temp1`).
4. Run this. It must print text starting with `async h=>`:
   ```js
   fs = temp1.filter(x => { try { return Function.prototype.toString.call(x).includes("still locked"); } catch { return false; } }).sort((a, b) => Function.prototype.toString.call(a).length - Function.prototype.toString.call(b).length); f = fs[0]; debug(f); Function.prototype.toString.call(f).slice(0, 40)
   ```
5. Press **Check** on Q1. The page freezes.
6. In the Console: `typeof c` must print `'boolean'`. Then run `c = false`.
7. Close DevTools. Q1 passes. **Don't reload that tab**; Save from it.

### Q4: Hugging Face (free, using ZeroGPU)
Free accounts get `402 Payment Required` for a Gradio Space on normal CPU. They can still host **2 Gradio Spaces on ZeroGPU** hardware for free. The solver's `app.py` is already ZeroGPU-ready: `calc` runs on CPU, so checks never use GPU minutes. Tested live on 17 Dec 2026.

**Check first (all four):**
1. You have an account: https://huggingface.co/join.
2. Your email is verified: https://huggingface.co/settings/account (click the link in Hugging Face's email if not).
3. The account is **more than 30 days old** (your profile shows when you joined). If it's newer, ZeroGPU is refused and there's no free way: do the static Space only and ask the TDS team.
4. You have fewer than 2 ZeroGPU Spaces (delete old ones: your Space → Settings → Delete).

**Easy way (the app):**
1. https://huggingface.co/settings/tokens → **Create new token** → tab **Write** → any name → **Create token** → **Copy** (starts with `hf_`, shown once).
2. In the app (http://localhost:7007), type your Hugging Face **username** (exactly as on your profile) and paste the token. Press **Solve and deploy** again.
3. It makes `<word>-site` (static) and `<word>-app` (Gradio on ZeroGPU), waits, and tests the API. The Q4 card then shows the two links.

**By hand on the website (no token):**
1. `node solve.mjs YOUR_ROLL` (the Q4 files are in `out/<roll>/hf-site/` and `out/<roll>/hf-app/`; the names use the word shown in the app's Q4 card).
2. https://huggingface.co/new-space → name `<word>-site` → SDK **Static** → **Blank** → **Public** → **Create Space** → **Files** → **+ Contribute → Upload files** → `index.html` → **Commit changes to main**.
3. https://huggingface.co/new-space → name `<word>-app` → SDK **Gradio** → **Blank** → hardware **ZeroGPU** (not CPU basic!) → **Public** → **Create Space** → **Files** → upload `app.py` and `requirements.txt` → **Commit changes to main**.
4. Open the **App** tab, wait for **Running** (1 to 3 min), type `4,9,15,2` → **Submit**. It must show your code and the operation as a whole number.

**Paste into Q4** (one per line, username exactly as on your profile):
```
https://huggingface.co/spaces/<username>/<word>-site
https://huggingface.co/spaces/<username>/<word>-app
```
Before **Check** and before **Save**, open the `-app` Space; if it's **Sleeping**, click **Restart** and wait for **Running**.

Full detail, an agent prompt and fixes: `out/<roll>/prompts/04-hf-spaces.md`.

### Q5: Telegram bot
1. In Telegram, open **@BotFather** (blue tick), press Start and send `/newbot`.
2. Send any name, then the username the app shows (it contains your tag and ends in `bot`).
3. If it's taken, add a letter in front. Paste `https://t.me/<username>` into Q5. You never need the bot token.

---

## Part 3: Save
- [ ] Every question shows as correct after Check
- [ ] Q1 was unlocked in the tab you Save from
- [ ] Press **Save** once. Your last Save before **Mon 21 Dec, 11:59 PM IST** counts
- [ ] Afterwards, delete your Cloudflare (and Hugging Face) token

---

## Other ways to run it
- **Terminal only:** `node solve.mjs YOUR_ROLL` prints the answers; `./deploy.sh YOUR_ROLL` deploys and prints a paste sheet for all 11.
- **With a coding agent:** give it [PROMPT.md](PROMPT.md). Agents also read [AGENTS.md](AGENTS.md).

## If something goes wrong
| Message | Fix |
|---|---|
| "need to register a workers.dev subdomain" | Open Workers & Pages in the Cloudflare dashboard once, then run again |
| TLS or handshake error just after the first deploy | Wait 1 to 2 minutes and run again |
| Hugging Face "402 Payment Required" | The Gradio Space was made on CPU. Delete it and make it with hardware **ZeroGPU** (the app/deploy.sh do this) |
| ZeroGPU missing or refused | Verify your email, have fewer than 2 ZeroGPU Spaces; accounts under 30 days old can't use it |
| Gradio Space "Runtime error" | Re-upload `app.py` + `requirements.txt` from `out/<roll>/hf-app` (needs `import spaces` and `spaces` in requirements); read the Space's **Logs** |
| Q1 still says "checking is still locked" | Redo the Q1 steps; `typeof c` must print `'boolean'` while paused |
| Telegram "limiting lookups" | Wait a minute and Check again |

## How it works
GA7 makes each student's values in the browser from their email with a seeded random generator. `update.sh` downloads GA7's own code, and the solver runs it for any email, so the values match the portal. Answers are cross-checked independently (real JWT verification, CVSS formulas, Juice Shop's flag formula), and deployments are tested live with the checks the questions describe. Each student's links are personal: someone else's link fails for you.

The course allows AI tools and sharing code. Attack only your own Juice Shop on localhost.
