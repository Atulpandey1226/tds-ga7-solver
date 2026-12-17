// GA7 engine core. Concatenated after the exam's own generators (object GA) and the DIAM table by build-web.mjs.
const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
async function hmacHex(alg, key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: alg }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
function roundup(x) {
  const i = Math.round(x * 100000);
  return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10;
}
function cvssScore(m) {
  const ch = m.S === "C";
  const AV = { N: 0.85, A: 0.62, L: 0.55, P: 0.2 }[m.AV], AC = { L: 0.77, H: 0.44 }[m.AC];
  const PR = { N: 0.85, L: ch ? 0.68 : 0.62, H: ch ? 0.5 : 0.27 }[m.PR], UI = { N: 0.85, R: 0.62 }[m.UI];
  const w = (v) => ({ H: 0.56, L: 0.22, N: 0 })[v];
  const iss = 1 - (1 - w(m.C)) * (1 - w(m.I)) * (1 - w(m.A));
  const imp = ch ? 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15) : 6.42 * iss;
  const ex = 8.22 * AV * AC * PR * UI;
  if (imp <= 0) return 0;
  return roundup(Math.min((ch ? 1.08 : 1) * (imp + ex), 10));
}
const rating = (s) => (s === 0 ? "None" : s < 4 ? "Low" : s < 7 ? "Medium" : s < 9 ? "High" : "Critical");
const b64json = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
async function triageJwt(t, cfg, now) {
  const [h, p, sig] = t.split(".");
  const head = b64json(h), cl = b64json(p);
  if (head.alg !== "HS256") return "alg_none";
  const k = await crypto.subtle.importKey("raw", enc.encode(cfg.secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const good = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(`${h}.${p}`)))))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (good !== sig) return "bad_signature";
  if (cl.exp === undefined) return "missing_exp";
  if (cl.exp <= now) return "expired";
  if (cl.nbf !== undefined && cl.nbf > now) return "not_yet_valid";
  if (cl.iss !== cfg.iss) return "wrong_issuer";
  if (cl.aud !== cfg.aud) return "wrong_audience";
  return "valid";
}
const OPS_JS = `const ops = {
  sum: (a) => a.reduce((s, x) => s + x, 0),
  max: (a) => Math.max(...a),
  min: (a) => Math.min(...a),
  range: (a) => Math.max(...a) - Math.min(...a),
  mean: (a) => a.reduce((s, x) => s + x, 0) / a.length,
  count_even: (a) => a.filter((x) => x % 2 === 0).length,
  sum_of_squares: (a) => a.reduce((s, x) => s + x * x, 0),
};`;
const metaPage = (code, h1, title) => `<!doctype html>
<html>
  <head>
    <meta name="tds-code" content="${code}">
    <title>${title}</title>
  </head>
  <body>
    <h1>${h1}</h1>
  </body>
</html>
`;

let inited = false;
async function solveGA7(input) {
  if (!inited) { for (const f of [GA.We, GA.Ke, GA.tt, GA.at, GA.ht, GA.bt, GA.St, GA.Pt, GA.qt, GA.Bt, GA.Yt]) f(); inited = true; }
  const raw = String(input || "").trim().toLowerCase();
  const email = raw.includes("@") ? raw : `${raw}@ds.study.iitm.ac.in`;
  const V = "";
  const items = [];

  // 1 Diamond
  {
    const rnd = GA.Be.default(`q-diamond-price-mean#${email}#${V}`);
    const cut = GA.He[Math.floor(rnd() * GA.He.length)], color = GA.De[Math.floor(rnd() * GA.De.length)];
    items.push({ n: 1, id: "q-diamond-price-mean", title: "Average diamond price", kind: "paste",
      answer: String(DIAM[cut][color]),
      note: `Mean price of cut ${cut}, colour ${color}, rounded down. Check is locked each time the page loads, so unlock it first with the steps below (Chrome or Edge).`,
      steps: [
        { t: "Type the answer into question 1, but don't press Check yet." },
        { t: "Open DevTools from the browser menu: ⋮ → More tools → Developer tools. The page blocks F12 and right-click. Or click the address bar first, then press F12." },
        { t: "In the Console tab, run this. It prints Array(…):", code: "queryObjects(Function)" },
        { t: "Right-click that Array(…) line in the Console and choose \"Store as global variable\". It prints temp1. If it prints another name, use that name below." },
        { t: "Run this. It finds the Check function and sets a pause on it. The text it prints must start with async h=>.", code: 'fs = temp1.filter(x => { try { return Function.prototype.toString.call(x).includes("still locked"); } catch { return false; } }).sort((a, b) => Function.prototype.toString.call(a).length - Function.prototype.toString.call(b).length); f = fs[0]; debug(f); Function.prototype.toString.call(f).slice(0, 40)' },
        { t: "Press Check on question 1. The page freezes and DevTools jumps to the Sources tab." },
        { t: "Go back to the Console. Run this, and it must print 'boolean':", code: "typeof c" },
        { t: "Unlock it. This prints false:", code: "c = false" },
        { t: "Resume: close DevTools with ✕ (or click ▶ in the \"Paused in debugger\" bar). Question 1 now passes." },
        { t: "Don't reload the page. A reload locks it again. Check the other questions and Save in this same tab." },
      ] });
  }
  // 2 Worker
  const wk = GA.Ve(email, V);
  items.push({ n: 2, id: "q-cf-worker-deploy-server", title: "Deploy an API on Cloudflare Workers", kind: "deploy",
    answer: `https://${wk.word}-api.<your-subdomain>.workers.dev`,
    note: `Word ${wk.word}, code ${wk.code}, operation ${wk.op}. Put both files in one folder, run the commands, then paste the URL that wrangler prints.`,
    files: [
      { name: "wrangler.jsonc", text: `{ "name": "${wk.word}-api", "main": "worker.js", "compatibility_date": "2026-12-01" }\n` },
      { name: "worker.js", text: `const CODE = ${JSON.stringify(wk.code)}, OP = ${JSON.stringify(wk.op)};
${OPS_JS}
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
` }],
    cmds: `npx wrangler login\nnpx wrangler deploy` });

  // 3 Pages
  const pg = GA.Qe(email, V);
  items.push({ n: 3, id: "q-cf-pages-deploy-server", title: "Publish a page on Cloudflare Pages", kind: "deploy",
    answer: `https://${pg.word}-site.pages.dev`,
    note: `Word ${pg.word}, code ${pg.code}. Save the file as site/index.html. If Pages says the name is taken, paste the pages.dev URL it gives you instead.`,
    files: [{ name: "site/index.html", text: metaPage(pg.code, "Hello from Cloudflare Pages", "My page") }],
    cmds: `npx wrangler pages project create ${pg.word}-site --production-branch main --force\nnpx wrangler pages deploy ./site --project-name ${pg.word}-site --branch main` });

  // 4 HF
  const hf = GA.rt(email, V);
  items.push({ n: 4, id: "q-hf-spaces-deploy-server", title: "Deploy a static and a Gradio Space on Hugging Face", kind: "deploy",
    answer: `https://huggingface.co/spaces/<hf-user>/${hf.word}-site\nhttps://huggingface.co/spaces/<hf-user>/${hf.word}-app`,
    note: `Word ${hf.word}, code ${hf.code}, operation ${hf.op}. Wake the Gradio Space just before Save.`,
    files: [
      { name: "site/index.html", text: metaPage(hf.code, "Hello from Hugging Face Spaces", "My Space") },
      { name: "site/README.md", text: `---\ntitle: ${hf.word} site\nsdk: static\napp_file: index.html\npinned: false\n---\n` },
      { name: "app/app.py", text: `import math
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


def calc(nums: str) -> dict:
    n = [int(x) for x in str(nums).replace(" ", "").split(",") if x]
    return {"code": CODE, OP: math.floor(OPS[OP](n))}


gr.Interface(fn=calc, inputs="text", outputs="json", api_name="calc").launch()
` },
      { name: "app/README.md", text: `---\ntitle: ${hf.word} app\nsdk: gradio\napp_file: app.py\npinned: false\n---\n` },
    ],
    cmds: `pip install -U huggingface_hub\nhf auth login\nhf repos create <hf-user>/${hf.word}-site --type space --space-sdk static --no-private\nhf upload <hf-user>/${hf.word}-site ./site . --repo-type space\nhf repos create <hf-user>/${hf.word}-app --type space --space-sdk gradio --no-private\nhf upload <hf-user>/${hf.word}-app ./app . --repo-type space` });

  // 5 Telegram
  const tg = GA.lt(email, V);
  items.push({ n: 5, id: "q-telegram-bot-server", title: "Create a Telegram bot", kind: "deploy",
    answer: `https://t.me/${tg.example}`,
    note: `Your tag is ${tg.tag}. The username must contain it and end in bot.`,
      steps: [
        { t: "Open Telegram (phone or desktop) and search for @BotFather. Pick the official one, with the blue tick." },
        { t: "Press Start, then send:", code: "/newbot" },
        { t: "When it asks for a name, send anything, for example:", code: "My TDS Bot" },
        { t: "When it asks for a username, send this. It must start with a letter, contain your tag and end in bot:", code: tg.example },
        { t: "If BotFather says the username is taken, add a letter before the tag, for example x" + tg.example + ", and use that link instead." },
        { t: "BotFather replies \"Done! Congratulations…\" with a token. Keep the token secret: GA7 never needs it." },
        { t: "Paste the link into question 5 and press Check. If Check says Telegram is limiting lookups, wait a minute and try again.", code: `https://t.me/${tg.example}` },
      ] });

  // 6 Juice Shop
  const js = GA.mt(email, V);
  const flags = [];
  for (const c of js.challenges) flags.push(`${c}: ${await hmacHex("SHA-1", js.key, c)}`);
  items.push({ n: 6, id: "q-juice-shop-flags-server", title: "Capture three Juice Shop flags", kind: "paste",
    answer: flags.join("\n"),
    note: `CTF key ${js.key}. A flag is HMAC-SHA1(key, challenge name), as Juice Shop 20.5.0 makes it, and the question says it can be calculated. Lab 1 (explaining the bug and fix) is marked separately.` });

  // 7 IDOR
  const id7 = GA.yt(email, V);
  const users = Object.fromEntries(id7.users.map((u) => [u.token, u.name]));
  const notes = Object.fromEntries(id7.notes.map((x) => [x.id, { owner: x.owner, text: x.text }]));
  items.push({ n: 7, id: "q-fix-idor-api-server", title: "Fix a leaky notes API", kind: "deploy",
    answer: `https://${id7.word}-notes.<your-subdomain>.workers.dev`,
    note: `Word ${id7.word}. The compatibility flag in wrangler.jsonc matters: without it Cloudflare rejects redirect "error" and /preview fails.`,
    files: [
      { name: "wrangler.jsonc", text: `{ "name": "${id7.word}-notes", "main": "worker.js", "compatibility_date": "2026-12-01", "compatibility_flags": ["fetch_redirect_error"] }\n` },
      { name: "worker.js", text: `// Fixed notes API: Bearer-only auth, ownership check, same 404 for missing/foreign notes, SSRF allow-list.
const USERS = ${JSON.stringify(users, null, 2)};

const NOTES = ${JSON.stringify(notes, null, 2)};

const APPROVED_URL = ${JSON.stringify(GA.ge)};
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
` }],
    cmds: `npx wrangler deploy` });

  // 8 JWT
  const jc = GA.Tt(email, V);
  const toks = await GA.Ct(jc);
  const mine = [];
  for (const t of toks) mine.push(await triageJwt(t, jc, GA.F));
  const agree = mine.join() === jc.kinds.join();
  items.push({ n: 8, id: "q-jwt-triage-server", title: "Triage eight JWTs", kind: "paste",
    answer: jc.kinds.join(" "),
    note: agree ? "Cross-checked by verifying each token's signature and claims." : "Warning: independent verification disagrees, so check this one carefully." });

  // 9 CVSS
  const cv = GA.jt(email, V);
  const sc = cvssScore(cv.metrics);
  items.push({ n: 9, id: "q-cvss-score-server", title: "Score a vulnerability with CVSS 3.1", kind: "paste",
    answer: `${cv.vector} ${sc.toFixed(1)} ${rating(sc)}`, note: `Component ${cv.component}. Score by the CVSS 3.1 formulas.` });

  // 10 Git
  const gt = GA.Mt(email, V);
  items.push({ n: 10, id: "q-git-secret-review-server", title: "Triage a credential in Git history", kind: "paste",
    answer: `${gt.exposure} ${gt.type} revoke`,
    note: "The commit that first added the credential, its type, and revoke: a credential that was public must be invalidated first." });

  // 11 MCP
  const mc = GA.zt(email, V);
  items.push({ n: 11, id: "q-mcp-tool-review-server", title: "Audit an MCP tool fingerprint", kind: "paste",
    answer: `${mc.changed.name} ${mc.field} ${await GA.Wt(mc.changed)}`,
    note: "The tool whose schema gained a required parameter, that parameter, and its SHA-256 over sorted compact JSON." });

  return { email, items, jwtAgree: agree };
}
