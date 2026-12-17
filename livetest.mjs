// node livetest.mjs <roll> <workerUrl> <pagesUrl> <notesUrl> [hfGradioSubdomainUrl]
import fs from "node:fs";
const [roll, W, P, N, HF] = process.argv.slice(2);
const a = JSON.parse(fs.readFileSync(`./out/${roll}/answers.json`));
let fails = 0; const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"} ${m}`); if (!c) fails++; };
const ref = { sum: x => x.reduce((s, v) => s + v, 0), max: x => Math.max(...x), min: x => Math.min(...x), range: x => Math.max(...x) - Math.min(...x),
  mean: x => x.reduce((s, v) => s + v, 0) / x.length, count_even: x => x.filter(v => v % 2 === 0).length, sum_of_squares: x => x.reduce((s, v) => s + v * v, 0) };
const rl = () => Array.from({ length: 3 + Math.floor(Math.random() * 8) }, () => Math.floor(Math.random() * 1000));
if (W) {
  const { code, op, word } = a.deploy.worker; ok(new URL(W).hostname.includes(word), `worker host has ${word}`);
  for (let i = 0; i < 10; i++) { const n = rl(); const r = await fetch(`${W}/?nums=${n}`, { redirect: "manual", headers: { Origin: "https://exam.sanand.workers.dev" } }); const j = await r.json();
    ok(r.status === 200 && j.code === code && j[op] === Math.floor(ref[op](n)) && !!r.headers.get("access-control-allow-origin"), `worker ${op} -> ${j[op]}`); }
}
if (P) {
  const { code, word } = a.deploy.pages; ok(new URL(P).hostname.includes(word), `pages host has ${word}`);
  const r = await fetch(P + "/", { redirect: "manual" }); const h = await r.text();
  ok(r.status === 200 && (h.match(/<meta name="tds-code" content="([^"]+)">/g) || []).length === 1 && h.includes(code) && (h.match(/TDSP-/g) || []).length === 1, `pages 200 + one meta ${code}`);
}
if (N) {
  const src = fs.readFileSync(`./out/${roll}/idor/worker.js`, "utf8");
  const USERS = eval("(" + src.match(/const USERS = ({[\s\S]*?});/)[1] + ")"), NOTES = eval("(" + src.match(/const NOTES = ({[\s\S]*?});/)[1] + ")");
  const [[ta, ua], [tb]] = Object.entries(USERS); const id = Object.keys(NOTES).find(k => NOTES[k].owner === ua);
  const c = async (p, au) => { const r = await fetch(N + p, { redirect: "manual", headers: au ? { Authorization: au } : {} }); return [r.status, await r.text()]; };
  ok(new URL(N).hostname.includes(a.deploy.idorWord), "notes host has word");
  let [s, t] = await c(`/notes/${id}`, `Bearer ${ta}`); ok(s === 200 && JSON.parse(t).text === NOTES[id].text, "owner 200");
  const x = await c(`/notes/${id}`, `Bearer ${tb}`), y = await c(`/notes/424242`, `Bearer ${tb}`); ok(x[0] === 404 && y[0] === 404 && x[1] === y[1], "foreign == missing 404");
  for (const [au, m] of [[null, "no auth"], ["Bearer zzz", "bad token"], [`Basic ${ta}`, "basic scheme"], [`Token ${ta}`, "other scheme"]]) ok((await c(`/notes/${id}`, au))[0] === 401, `${m} 401`);
  ok([400, 404].includes((await c(`/notes/abc`, `Bearer ${ta}`))[0]), "abc 400/404");
  ok((await c(`/preview?url=https://example.com/`))[0] === 401, "preview no auth 401");
  [s, t] = await c(`/preview?url=${encodeURIComponent("https://example.com/")}`, `Bearer ${ta}`); ok(s === 200 && JSON.parse(t).status === 200, `preview approved -> ${t}`);
  for (const u of ["http://169.254.169.254/latest", "http://localhost/", "https://example.com/../", "https://evil.com/"]) ok([400, 403].includes((await c(`/preview?url=${encodeURIComponent(u)}`, `Bearer ${ta}`))[0]), `preview blocks ${u}`);
  ok([400, 403].includes((await c(`/preview`, `Bearer ${ta}`))[0]), "preview missing url");
}
if (HF) {
  const { code, op } = a.deploy.hf; const n = rl();
  const r1 = await fetch(`${HF}/gradio_api/call/calc`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: [n.join(",")] }) });
  const { event_id } = await r1.json(); const t = await (await fetch(`${HF}/gradio_api/call/calc/${event_id}`)).text();
  const d = JSON.parse(t.split("data: ").pop())[0]; ok(d.code === code && d[op] === Math.floor(ref[op](n)), `gradio ${op}(${n}) -> ${JSON.stringify(d)}`);
}
console.log(fails ? `${fails} FAILED` : "ALL LIVE CHECKS PASS"); process.exit(fails ? 1 : 0);
