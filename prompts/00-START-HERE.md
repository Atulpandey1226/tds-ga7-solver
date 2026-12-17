# GA7 for {{EMAIL}}: start here

Give this whole file to your coding agent (Claude Code, Gemini CLI, opencode, Codex, Copilot, Cursor, or a free model in any of them). Each question also has its own prompt file in this folder. If your agent is weak or free, give it one question file at a time.

## Ready answers (paste these straight into GA7, then press Check)

| Q | Answer |
|---|---|
| 1 | `{{A1}}` (Check is locked: unlock it with `01-diamond.md`) |
| 6 | see `06-juice-shop.md` |
| 8 | `{{A8}}` |
| 9 | `{{A9}}` |
| 10 | `{{A10}}` |
| 11 | `{{A11}}` |

## Questions that need a deployment

| Q | What | Prompt file |
|---|---|---|
| 2 | Cloudflare Worker | `02-cf-worker.md` |
| 3 | Cloudflare Pages | `03-cf-pages.md` |
| 4 | Hugging Face static + Gradio Space | `04-hf-spaces.md` |
| 5 | Telegram bot (by hand, 2 minutes) | `05-telegram.md` |
| 7 | Fixed notes API on Cloudflare | `07-notes-api.md` |

Fastest path, if you have Cloudflare set up: from the repo folder `{{HERE}}`, run `./deploy.sh {{ROLL}}` (add your Hugging Face username as a second argument for Q4). It deploys Q2, Q3 and Q7 (and Q4) and checks them live.

## Rules for the agent
- Never print, commit or paste tokens (Cloudflare, Hugging Face, Telegram bot token).
- Never put the email or roll number in public names, code or pages. The words and codes below already identify the student.
- Attack only a Juice Shop on localhost.
- Check every question on the GA7 page before Save. Save rechecks everything, and the last Save counts.
- Deployments must still be running when the student presses Save.
