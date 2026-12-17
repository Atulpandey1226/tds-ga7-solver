# Q4 Static + Gradio Space on Hugging Face ({{EMAIL}})

Values: word `{{HF_WORD}}`, code `{{HF_CODE}}`, operation `{{HF_OP}}`. Files: `{{OUT}}/hf-site/` (static) and `{{OUT}}/hf-app/` (Gradio: `app.py`, `requirements.txt`, `README.md`).

| Space | Name | SDK | Hardware |
|---|---|---|---|
| Static | `{{HF_WORD}}-site` | Static | none (free) |
| Gradio | `{{HF_WORD}}-app` | Gradio | **ZeroGPU** (`zero-a10g`) |

**Why ZeroGPU (Dec 2026):** free accounts get `402 Payment Required` for a Gradio Space on normal CPU hardware. They can still host **2 Gradio Spaces on ZeroGPU**, free, if the email is verified and the account is **more than 30 days old**. `app.py` imports `spaces` and has a dummy `@spaces.GPU` function (ZeroGPU wants one); `calc` has no decorator, so it runs on CPU and the grader never spends GPU minutes. Tested live on 17 Dec 2026 on a free account.

## Before you start (check all four)
1. You have a Hugging Face account: https://huggingface.co/join.
2. Your email is verified: https://huggingface.co/settings/account shows it without a "verify" warning. If not, click the link in Hugging Face's email.
3. The account is more than 30 days old. Your profile page shows when you joined. If it's newer, ZeroGPU is refused and there's no free way: make only the static Space and ask the TDS team.
4. You have fewer than 2 ZeroGPU Spaces. Delete old ones at https://huggingface.co/spaces → your Space → Settings → Delete.

## Make a Write token (for the app, deploy.sh or an agent)
1. Open https://huggingface.co/settings/tokens → **Create new token**.
2. Token type: **Write** (top tabs). Any name, e.g. `ga7`.
3. **Create token** → **Copy**. It starts with `hf_`. It's shown once.
4. Paste it only into the local app (`node ui.mjs`), or save it with: `bash -c 'read -rsp "HF token: " t; echo; printf "HF_TOKEN=%s\n" "$t" > .hf-env; chmod 600 .hf-env'`. Never into a chat or a website.

## Way A: by hand on the website (no token, no terminal)
1. Get your files: `node solve.mjs {{ROLL}}` writes `{{OUT}}/hf-site/index.html` and `{{OUT}}/hf-app/app.py` + `requirements.txt`. (Or copy the text from the app's Q4 card.)
2. Static Space: open https://huggingface.co/new-space.
   - Owner: you. Space name: `{{HF_WORD}}-site` (exactly). License: leave empty.
   - Space SDK: **Static** → template **Blank**.
   - Visibility: **Public**. Click **Create Space**.
   - Open the **Files** tab → **+ Contribute** → **Upload files** → drop `index.html` (it replaces the default one) → **Commit changes to main**.
3. Gradio Space: open https://huggingface.co/new-space again.
   - Space name: `{{HF_WORD}}-app` (exactly).
   - Space SDK: **Gradio** → template **Blank**.
   - Space hardware: choose **ZeroGPU** (shows as free). Do NOT leave CPU basic: that is the one that fails.
   - Visibility: **Public**. Click **Create Space**.
   - **Files** tab → **+ Contribute** → **Upload files** → drop `app.py` and `requirements.txt` → **Commit changes to main**. Don't upload a README; the site made one.
4. Click the **App** tab. It shows **Building**, then **Running** (1 to 3 minutes). A text box and a Submit button appear.
5. Try it in the box: type `4,9,15,2` → Submit. The JSON must show `"code": "{{HF_CODE}}"` and `"{{HF_OP}}"` as a whole number.

## Way B: prompt for your agent
> Install the Hugging Face CLI in a venv (`python3 -m venv .venv && .venv/bin/pip install -U huggingface_hub`) and log in from `.hf-env` (`set -a; . ./.hf-env; set +a`; never print the token; `hf auth whoami` must show my username). My HF username is <USERNAME>. Create the public static Space: `hf repos create <USERNAME>/{{HF_WORD}}-site --type space --space-sdk static --no-private --exist-ok`, then `hf upload <USERNAME>/{{HF_WORD}}-site {{OUT}}/hf-site . --repo-type space`. Create the Gradio Space ON ZEROGPU: `hf repos create <USERNAME>/{{HF_WORD}}-app --type space --space-sdk gradio --flavor zero-a10g --no-private --exist-ok`, then `hf upload <USERNAME>/{{HF_WORD}}-app {{OUT}}/hf-app . --repo-type space`. Check `{{OUT}}/hf-app/app.py` has `import spaces` and a `@spaces.GPU` dummy, and `requirements.txt` has `spaces`. If create fails (402 or ZeroGPU refused), stop and tell me the exact error. Poll `python -c 'from huggingface_hub import HfApi;print(HfApi().get_space_runtime("<USERNAME>/{{HF_WORD}}-app").stage)'` every 15 s until RUNNING (if RUNTIME_ERROR, read the Space logs and tell me). Then test: `curl -s -X POST https://<username-lowercase>-{{HF_WORD}}-app.hf.space/gradio_api/call/calc -H 'Content-Type: application/json' -d '{"data":["4,9,15,2"]}'` returns an event_id; `curl -s https://<username-lowercase>-{{HF_WORD}}-app.hf.space/gradio_api/call/calc/<event_id>` must contain `"code": "{{HF_CODE}}"` and `"{{HF_OP}}"` as a whole number. Check `https://<username-lowercase>-{{HF_WORD}}-site.static.hf.space/` contains `<meta name="tds-code" content="{{HF_CODE}}">`.

(Or simply: `./deploy.sh {{ROLL}} <USERNAME>` does all of Way B and the live test.)

## Paste into Q4, one per line
```
https://huggingface.co/spaces/<USERNAME>/{{HF_WORD}}-site
https://huggingface.co/spaces/<USERNAME>/{{HF_WORD}}-app
```
`<USERNAME>` exactly as on your profile (capitals kept here). In the `*.hf.space` test URLs it is lowercase, and `_` / `.` become `-`.

Before **Check** and again before **Save**: open the `-app` Space in your browser. If it says **Sleeping** or **Paused**, click **Restart** and wait for **Running**.

## If something goes wrong
| You see | Do this |
|---|---|
| `402 Payment Required` | You picked CPU basic. Delete that Space and make it again with ZeroGPU. |
| ZeroGPU is missing or greyed out | Email not verified, account under 30 days old, or 2 ZeroGPU Spaces already. Fix the first or third; the second has no free fix. |
| `No @spaces.GPU function detected` / Runtime error | `app.py` is missing `import spaces` or `_gpu_ping`, or `requirements.txt` is missing `spaces`. Re-upload both from `{{OUT}}/hf-app`. Read the **Logs** button on the Space page. |
| App works but Check fails | Wrong name: the Space must be `{{HF_WORD}}-app` / `{{HF_WORD}}-site`. Rename in Settings, or make new ones. |
| `"{{HF_OP}}"` shows a decimal | You uploaded an old `app.py`. Use the generated one (it has `math.floor`). |
