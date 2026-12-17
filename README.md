# TDS 2026 Sep GA7 solver

Type a roll number and get all 11 GA7 answers, deployable files for the Cloudflare, Hugging Face and notes-API questions, and a ready prompt for every question that any coding agent, including free ones, can follow.

```bash
git clone https://github.com/Atulpandey1226/tds-ga7-solver && cd tds-ga7-solver
./update.sh                      # fetch the live GA7 bundle (needs Node 20+)
node solve.mjs 22f1000123        # answers + out/22f1000123/ (files + prompts/)
./deploy.sh 22f1000123           # deploys Q2, Q3, Q7, tests live, prints a paste sheet for all 11
```

**Easiest:** run `node ui.mjs`, open http://localhost:7007, paste your roll and Cloudflare token, and press *Solve and deploy*. The page shows every answer, the Q1 unlock and the Telegram steps.

**New here?** 1) Set up accounts and tokens with the [setup guide](https://atulpandey1226.github.io/tds-ga7-solver/). 2) Copy the prompt in [PROMPT.md](PROMPT.md) into your coding agent; it takes you from start to Save.

Or open `out/<roll>/prompts/00-START-HERE.md`, or hand it to your agent. **Agents: read [AGENTS.md](AGENTS.md).**

## What you still do yourself
1. **Q1:** unlock Check in DevTools (copy-paste console steps in `prompts/01-diamond.md`).
2. **Q5:** create a Telegram bot in @BotFather (`prompts/05-telegram.md`).
3. **Q4:** Hugging Face now needs PRO ($9) for the Gradio Space; the static one is free. Ask the course team or buy one month.
4. Press **Check** on every question, then **Save** once, in the same tab.

## How it works
GA7 makes every student's values in the browser from `question-id#email` with a seeded random generator. `update.sh` downloads the exam's own code, and `solve.mjs` runs its generators for any email, so the values match the portal. Answers are cross-checked independently: JWTs are verified with real HS256, CVSS is computed from the 3.1 formulas, flags follow Juice Shop's `ctfFlag`. The deployed services were tested live with the same checks the question describes.

Each student's deployment links are personal: someone else's link fails for you because the word and code differ.

The course allows AI tools and sharing code. Attack only your own Juice Shop on localhost.
