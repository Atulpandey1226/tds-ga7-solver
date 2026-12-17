#!/usr/bin/env node
// Universal TDS 2026-09 GA7 solver: node solve.mjs <email or roll> [--no-files]
// Uses the exam's own generators (vendor/ga7.mjs, refreshed by ./update.sh), so values match the portal.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as G from "./vendor/ga7.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let arg = process.argv[2];
if (!arg) {
  console.error("usage: node solve.mjs <roll-or-email> [--no-files]");
  process.exit(1);
}
const email = (arg.includes("@") ? arg : `${arg}@ds.study.iitm.ac.in`).trim().toLowerCase();
const writeFiles = !process.argv.includes("--no-files");
const V = ""; // version: GA7 loads every question with the default ""

// run the lazy module initialisers
for (const init of [G.We, G.Ke, G.tt, G.at, G.ht, G.bt, G.St, G.Pt, G.qt, G.Bt, G.Yt]) init();

const A = {}; // question id -> paste-ready answer
let DI = {};
const notes = {}; // question id -> extra instructions

// 1. Diamond mean price (client-checked; the Check button is locked until unlocked in the debugger)
{
  const rnd = G.Be.default(`q-diamond-price-mean#${email}#${V}`);
  const cut = G.He[Math.floor(rnd() * G.He.length)];
  const color = G.De[Math.floor(rnd() * G.De.length)];
  const csv = await (await fetch(G.Me)).text();
  const [head, ...rows] = csv.trim().split(/\r?\n/);
  const cols = head.replace(/"/g, "").split(",");
  const [ic, ico, ip] = ["cut", "color", "price"].map((c) => cols.indexOf(c));
  let sum = 0, n = 0;
  for (const r of rows) {
    const f = r.replace(/"/g, "").split(",");
    if (f[ic] === cut && f[ico] === color) { sum += Number(f[ip]); n++; }
  }
  A["q-diamond-price-mean"] = String(Math.floor(sum / n));
  DI = { cut, color };
  notes["q-diamond-price-mean"] =
    `cut=${cut}, color=${color}, n=${n}. Check is locked: follow the console steps in out/<roll>/prompts/01-diamond.md (queryObjects + debug, then c = false).`;
}

// 2. Cloudflare Worker
const worker = G.Ve(email, V);
const workerUrlHint = `https://${worker.word}-api.<your-subdomain>.workers.dev`;
A["q-cf-worker-deploy-server"] = workerUrlHint;

// 3. Cloudflare Pages
const pages = G.Qe(email, V);
A["q-cf-pages-deploy-server"] = `https://${pages.word}-site.pages.dev`;

// 4. Hugging Face Spaces
const hf = G.rt(email, V);
A["q-hf-spaces-deploy-server"] =
  `https://huggingface.co/spaces/<hf-user>/${hf.word}-site\nhttps://huggingface.co/spaces/<hf-user>/${hf.word}-app`;

// 5. Telegram bot
const tg = G.lt(email, V);
A["q-telegram-bot-server"] = `https://t.me/${tg.example}`;
notes["q-telegram-bot-server"] = `BotFather /newbot, username containing ${tg.tag} ending in bot, e.g. ${tg.example}`;

// 6. Juice Shop flags = HMAC-SHA1(CTF_KEY, challenge name) (juice-shop v20.5.0 lib/utils.ts ctfFlag)
const js = G.mt(email, V);
A["q-juice-shop-flags-server"] = js.challenges
  .map((c) => `${c}: ${crypto.createHmac("sha1", js.key).update(c).digest("hex")}`)
  .join("\n");
notes["q-juice-shop-flags-server"] = `CTF key ${js.key}. Lab 1 (bug + fix explanation) is assessed separately.`;

// 7. Fixed IDOR/SSRF notes API
const idor = G.yt(email, V);
A["q-fix-idor-api-server"] = `https://${idor.word}-notes.<your-subdomain>.workers.dev`;

// 8. JWT triage: generate the tokens, then verify them independently
const jwtCfg = G.Tt(email, V);
const tokens = await G.Ct(jwtCfg);
const verdicts = tokens.map((t) => triageJwt(t, jwtCfg, G.F));
const truth = jwtCfg.kinds;
if (verdicts.join() !== truth.join()) throw new Error(`JWT self-check mismatch: ${verdicts} vs ${truth}`);
A["q-jwt-triage-server"] = truth.join(" ");

// 9. CVSS
const cv = G.jt(email, V);
const score = cvssScore(cv.metrics);
A["q-cvss-score-server"] = `${cv.vector} ${score.toFixed(1)} ${rating(score)}`;

// 10. Git secret
const git = G.Mt(email, V);
A["q-git-secret-review-server"] = `${git.exposure} ${git.type} revoke`;

// 11. MCP fingerprint
const mcp = G.zt(email, V);
A["q-mcp-tool-review-server"] = `${mcp.changed.name} ${mcp.field} ${await G.Wt(mcp.changed)}`;

// ---------- output ----------
const out = { email, answers: A, notes, deploy: {
  worker, pages, hf, telegram: tg, idorWord: idor.word,
} };
console.log(`# GA7 answers for ${email}\n`);
for (const [id, ans] of Object.entries(A)) {
  console.log(`## ${id}\n${ans}${notes[id] ? `\n  (${notes[id]})` : ""}\n`);
}

if (writeFiles) {
  const dir = path.join(HERE, "out", email.split("@")[0]);
  fs.mkdirSync(dir, { recursive: true });
  const w = (p, s) => (fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true }), fs.writeFileSync(path.join(dir, p), s));
  w("answers.json", JSON.stringify(out, null, 2));

  // Worker (Q2)
  w("cf-worker/wrangler.jsonc", JSON.stringify({ name: `${worker.word}-api`, main: "worker.js", compatibility_date: "2026-12-01" }, null, 2));
  w("cf-worker/worker.js", `const CODE = ${JSON.stringify(worker.code)}, OP = ${JSON.stringify(worker.op)};
const ops = {
  sum: (a) => a.reduce((s, x) => s + x, 0),
  max: (a) => Math.max(...a),
  min: (a) => Math.min(...a),
  range: (a) => Math.max(...a) - Math.min(...a),
  mean: (a) => a.reduce((s, x) => s + x, 0) / a.length,
  count_even: (a) => a.filter((x) => x % 2 === 0).length,
  sum_of_squares: (a) => a.reduce((s, x) => s + x * x, 0),
};
export default {
  async fetch(request) {
    const origin = request.headers.get("Origin");
    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*",
      Vary: "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const raw = new URL(request.url).searchParams.get("nums") || "";
    const nums = raw.split(",").map((s) => s.trim()).filter(Boolean).map(Number);
    if (!nums.length || nums.some((n) => !Number.isFinite(n)))
      return new Response(JSON.stringify({ code: CODE, error: "pass ?nums=1,2,3" }), { status: 200, headers });
    return new Response(JSON.stringify({ code: CODE, [OP]: Math.floor(ops[OP](nums)) }), { status: 200, headers });
  },
};
`);

  // Pages (Q3)
  w("cf-pages/site/index.html", `<!doctype html>
<html>
  <head>
    <meta name="tds-code" content="${pages.code}">
    <title>My page</title>
  </head>
  <body>
    <h1>Hello from Cloudflare Pages</h1>
  </body>
</html>
`);

  // HF Spaces (Q4)
  w("hf-site/index.html", `<!doctype html>
<html>
  <head>
    <meta name="tds-code" content="${hf.code}">
    <title>My Space</title>
  </head>
  <body>
    <h1>Hello from Hugging Face Spaces</h1>
  </body>
</html>
`);
  w("hf-site/README.md", `---\ntitle: ${hf.word} site\nsdk: static\napp_file: index.html\npinned: false\n---\n`);
  w("hf-app/README.md", `---\ntitle: ${hf.word} app\nsdk: gradio\napp_file: app.py\npinned: false\n---\n`);
  w("hf-app/requirements.txt", "spaces\n");
  w("hf-app/app.py", `# Runs on ZeroGPU hardware: free Hugging Face accounts can't run Gradio on CPU any more (402),
# but they can host 2 Gradio Spaces on ZeroGPU. calc() itself stays on CPU (no @spaces.GPU),
# so checks never use GPU minutes. The dummy _gpu_ping exists only because ZeroGPU wants one.
import math
import spaces  # must be imported before gradio
import gradio as gr

CODE = ${JSON.stringify(hf.code)}
OP = ${JSON.stringify(hf.op)}
OPS = {
    "sum": lambda a: sum(a),
    "max": lambda a: max(a),
    "min": lambda a: min(a),
    "range": lambda a: max(a) - min(a),
    "mean": lambda a: sum(a) / len(a),
    "count_even": lambda a: sum(1 for x in a if x % 2 == 0),
    "sum_of_squares": lambda a: sum(x * x for x in a),
}


@spaces.GPU
def _gpu_ping():
    return "ok"


def calc(nums: str) -> dict:
    n = [int(x) for x in str(nums).replace(" ", "").split(",") if x]
    return {"code": CODE, OP: math.floor(OPS[OP](n))}


gr.Interface(fn=calc, inputs="text", outputs="json", api_name="calc").launch()
`);

  // IDOR fix (Q7)
  const users = Object.fromEntries(idor.users.map((u) => [u.token, u.name]));
  const notesMap = Object.fromEntries(idor.notes.map((n) => [n.id, { owner: n.owner, text: n.text }]));
  w("idor/wrangler.jsonc", `{ "name": "${idor.word}-notes", "main": "worker.js", "compatibility_date": "2026-12-01", "compatibility_flags": ["fetch_redirect_error"] }\n`);
  w("idor/worker.js", `// Fixed notes API: Bearer-only auth, ownership check, same 404 for missing/foreign notes, SSRF allow-list.
const USERS = ${JSON.stringify(users, null, 2)};

const NOTES = ${JSON.stringify(notesMap, null, 2)};

const APPROVED_URL = ${JSON.stringify(G.ge)};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const m = (request.headers.get("Authorization") || "").match(/^Bearer ([A-Za-z0-9_\\-]+)$/);
    const user = m && own(USERS, m[1]) ? USERS[m[1]] : null;
    if (!user) return json({ error: "unauthorised" }, 401);

    const match = url.pathname.match(/^\\/notes\\/([^/]+)\\/?$/);
    if (match) {
      const id = match[1];
      if (!/^[1-9]\\d*$/.test(id)) return json({ error: "not found" }, 404);
      const note = own(NOTES, id) ? NOTES[id] : null;
      if (!note || note.owner !== user) return json({ error: "not found" }, 404);
      return json({ id: Number(id), owner: note.owner, text: note.text });
    }

    if (url.pathname === "/preview") {
      const target = url.searchParams.get("url");
      if (!target) return json({ error: "url required" }, 400);
      if (target !== APPROVED_URL) return json({ error: "url not allowed" }, 403);
      try {
        const res = await fetch(APPROVED_URL, { redirect: "error" });
        return json({ status: res.status });
      } catch {
        return json({ error: "fetch failed" }, 502);
      }
    }

    return json({ error: "not found" }, 404);
  },
};
`);
  // Fill prompt templates (prompts/*.md) with this student's values
  const vars = {
    ROLL: path.basename(dir), EMAIL: email, OUT: dir, HERE,
    DIAM_CUT: DI.cut, DIAM_COLOR: DI.color,
    W2_WORD: worker.word, W2_CODE: worker.code, W2_OP: worker.op,
    P3_WORD: pages.word, P3_CODE: pages.code,
    HF_WORD: hf.word, HF_CODE: hf.code, HF_OP: hf.op,
    TG_TAG: tg.tag, TG_EXAMPLE: tg.example,
    JS_KEY: js.key, JS_CHALLENGES: js.challenges.join(", "),
    IDOR_WORD: idor.word,
  };
  Object.values(A).forEach((v, i) => (vars[`A${i + 1}`] = v));
  const tdir = path.join(HERE, "prompts");
  if (fs.existsSync(tdir)) {
    for (const f of fs.readdirSync(tdir).filter((f) => f.endsWith(".md"))) {
      const txt = fs.readFileSync(path.join(tdir, f), "utf8").replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
      w(path.join("prompts", f), txt);
    }
  }
  console.log(`Files written to ${dir}`);
}

// ---------- helpers ----------
function b64urlJson(s) {
  return JSON.parse(Buffer.from(s, "base64url").toString("utf8"));
}
function triageJwt(token, cfg, now) {
  const [h, p, sig] = token.split(".");
  const header = b64urlJson(h), claims = b64urlJson(p);
  if (header.alg !== "HS256") return "alg_none";
  const good = crypto.createHmac("sha256", cfg.secret).update(`${h}.${p}`).digest("base64url");
  if (good !== sig) return "bad_signature";
  if (claims.exp === undefined) return "missing_exp";
  if (claims.exp <= now) return "expired";
  if (claims.nbf !== undefined && claims.nbf > now) return "not_yet_valid";
  if (claims.iss !== cfg.iss) return "wrong_issuer";
  if (claims.aud !== cfg.aud) return "wrong_audience";
  return "valid";
}
function roundup(x) {
  const i = Math.round(x * 100000);
  return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10;
}
function cvssScore(m) {
  const changed = m.S === "C";
  const AV = { N: 0.85, A: 0.62, L: 0.55, P: 0.2 }[m.AV];
  const AC = { L: 0.77, H: 0.44 }[m.AC];
  const PR = { N: 0.85, L: changed ? 0.68 : 0.62, H: changed ? 0.5 : 0.27 }[m.PR];
  const UI = { N: 0.85, R: 0.62 }[m.UI];
  const cia = (v) => ({ H: 0.56, L: 0.22, N: 0 })[v];
  const iss = 1 - (1 - cia(m.C)) * (1 - cia(m.I)) * (1 - cia(m.A));
  const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15) : 6.42 * iss;
  const expl = 8.22 * AV * AC * PR * UI;
  if (impact <= 0) return 0;
  return changed ? roundup(Math.min(1.08 * (impact + expl), 10)) : roundup(Math.min(impact + expl, 10));
}
function rating(s) {
  return s === 0 ? "None" : s < 4 ? "Low" : s < 7 ? "Medium" : s < 9 ? "High" : "Critical";
}
