#!/usr/bin/env bash
# deploy.sh <roll-or-email> [hf-username]
# Deploys Q2 (Worker), Q3 (Pages) and Q7 (fixed notes API) to YOUR Cloudflare account, and if you give an
# hf-username, the two Q4 Spaces to YOUR Hugging Face account. Then runs live checks and prints what to paste.
#
# Auth (once):
#   Cloudflare: `npx wrangler login`, or put `export CLOUDFLARE_API_TOKEN=...` in .cf-env
#   Hugging Face: `hf auth login`, or put `HF_TOKEN=...` in .hf-env
set -euo pipefail
cd "$(dirname "$0")"
R=${1:?usage: ./deploy.sh <roll-or-email> [hf-username]}
HFU=${2:-}
[ -f .cf-env ] && . ./.cf-env
export WRANGLER_HIDE_BANNER=true WRANGLER_SEND_METRICS=false
[ -f vendor/ga7.mjs ] || ./update.sh

node solve.mjs "$R" > /dev/null
D="out/$(echo "$R" | tr 'A-Z' 'a-z' | sed 's/@.*//')"
val() { node -pe "require('./$D/answers.json').deploy$1"; }
WW=$(val .worker.word); PW=$(val .pages.word); HW=$(val .hf.word); IW=$(val .idorWord)

echo "== Q2 Worker"
O=$(cd "$D/cf-worker" && npx wrangler deploy 2>&1) || true; echo "$O"
W2=$(grep -oE 'https://[a-z0-9.-]+\.workers\.dev' <<<"$O" | head -1) || true
if [ -z "$W2" ]; then
  echo "No workers.dev URL. If wrangler says you need a workers.dev subdomain, open https://dash.cloudflare.com -> Workers & Pages once, then rerun." >&2
  exit 1
fi
echo "== Q7 notes API"
O=$(cd "$D/idor" && npx wrangler deploy 2>&1) || true; echo "$O"
W7=$(grep -oE 'https://[a-z0-9.-]+\.workers\.dev' <<<"$O" | head -1) || true

echo "== Q3 Pages"
npx wrangler pages project list 2>/dev/null | grep -q "$PW-site" ||
  npx wrangler pages project create "$PW-site" --production-branch main --force
O=$(npx wrangler pages deploy "$D/cf-pages/site" --project-name "$PW-site" --branch main --commit-dirty=true 2>&1) || true; echo "$O"
P3=$(grep -oE 'https://[a-z0-9.-]+\.pages\.dev' <<<"$O" | tail -1) || true
P3="https://${P3#https://*.}"   # drop the per-deploy hash prefix -> production hostname

HFURL=""
if [ -n "$HFU" ]; then
  echo "== Q4 Hugging Face Spaces"
  [ -f .hf-env ] && . ./.hf-env && export HF_TOKEN
  HF=$(command -v hf || echo .venv/bin/hf)
  $HF repos create "$HFU/$HW-site" --type space --space-sdk static --exist-ok --no-private >/dev/null
  $HF upload "$HFU/$HW-site" "$D/hf-site" . --repo-type space --quiet
  # ZeroGPU (--flavor zero-a10g): free accounts may host 2 Gradio Spaces on it; plain CPU Gradio gives 402.
  if $HF repos create "$HFU/$HW-app" --type space --space-sdk gradio --flavor zero-a10g --exist-ok --no-private >/dev/null; then
    $HF upload "$HFU/$HW-app" "$D/hf-app" . --repo-type space --quiet
    HFURL="https://$(echo "$HFU-$HW-app" | tr 'A-Z_.' 'a-z--').hf.space"
  else
    cat >&2 <<'EOM'
Gradio Space refused. Free accounts can host it only on ZeroGPU, and only if:
  - your Hugging Face email is verified (huggingface.co/settings/account),
  - the account is more than 30 days old,
  - you have fewer than 2 ZeroGPU Spaces already (delete an old one at huggingface.co/spaces).
If the account is newer than 30 days, there is no free way; the static Space is done.
EOM
  fi
fi

echo "== waiting for endpoints (new workers.dev subdomains can take ~1 min for HTTPS)"
for u in "$W2/" "$P3/" "$W7/"; do for i in $(seq 1 30); do curl -s -o /dev/null --max-time 8 "$u" && break; sleep 10; done; done
if [ -n "$HFURL" ]; then for i in $(seq 1 60); do curl -sf -o /dev/null --max-time 8 "$HFURL/" && break; sleep 10; done; fi
node livetest.mjs "$(basename "$D")" "$W2" "$P3" "$W7" $HFURL || true

printf '{"q2":"%s","q3":"%s","q7":"%s","hfUser":"%s","hfWord":"%s","gradio":"%s"}\n' "$W2" "$P3" "$W7" "$HFU" "$HW" "$HFURL" > "$D/links.json"
A() { node -pe "Object.values(require('./$D/answers.json').answers)[$1]"; }
cat <<EOT

================ PASTE INTO GA7 ($(basename "$D")) ================
Q1  : $(A 0)      (unlock Check first: $D/prompts/01-diamond.md)
Q2  : $W2
Q3  : $P3
Q4  : https://huggingface.co/spaces/${HFU:-<hf-user>}/$HW-site
      https://huggingface.co/spaces/${HFU:-<hf-user>}/$HW-app
Q5  : make the bot first ($D/prompts/05-telegram.md), e.g. $(A 4)
Q6  :
$(A 5)
Q7  : $W7
Q8  : $(A 7)
Q9  : $(A 8)
Q10 : $(A 9)
Q11 : $(A 10)
==================================================================
Check every question, then Save once, in the tab where you unlocked Q1.
EOT
