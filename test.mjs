// node test.mjs <roll>: local checks of the generated Workers against the GA7 rules
import fs from "node:fs";
const roll = process.argv[2], dir = `./out/${roll}`;
const ans = JSON.parse(fs.readFileSync(`${dir}/answers.json`));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"} ${m}`); if (!c) fails++; };

// Q2 worker
const w = (await import(`${dir}/cf-worker/worker.js`)).default;
const { code, op } = ans.deploy.worker;
const ref = { sum: a => a.reduce((s, x) => s + x, 0), max: a => Math.max(...a), min: a => Math.min(...a),
  range: a => Math.max(...a) - Math.min(...a), mean: a => a.reduce((s, x) => s + x, 0) / a.length,
  count_even: a => a.filter(x => x % 2 === 0).length, sum_of_squares: a => a.reduce((s, x) => s + x * x, 0) };
for (let k = 0; k < 10; k++) {
  const nums = Array.from({ length: 3 + k }, () => Math.floor(Math.random() * 200) - 50);
  const r = await w.fetch(new Request(`https://x/?nums=${nums}`, { headers: { Origin: "https://exam.sanand.workers.dev" } }));
  const j = await r.json();
  ok(r.status === 200 && j.code === code && j[op] === Math.floor(ref[op](nums)) && Number.isInteger(j[op]) && r.headers.get("access-control-allow-origin"), `worker ${op}(${nums})=${j[op]}`);
}

// Q7 IDOR
const src = fs.readFileSync(`${dir}/idor/worker.js`, "utf8");
const USERS = eval("(" + src.match(/const USERS = ({[\s\S]*?});/)[1] + ")");
const NOTES = eval("(" + src.match(/const NOTES = ({[\s\S]*?});/)[1] + ")");
let fetched = 0; globalThis.fetch = async (u, o) => { fetched++; return new Response("ok", { status: 200 }); };
const api = (await import(`${dir}/idor/worker.js`)).default;
const [[ta, a], [tb, b]] = Object.entries(USERS);
const ida = Object.keys(NOTES).find(i => NOTES[i].owner === a);
const call = async (p, auth) => { const r = await api.fetch(new Request(`https://x${p}`, { headers: auth ? { Authorization: auth } : {} })); return [r.status, await r.text()]; };
let [s, t] = await call(`/notes/${ida}`, `Bearer ${ta}`); ok(s === 200 && JSON.parse(t).owner === a && JSON.parse(t).id === +ida, "owner reads own note");
const [s1, t1] = await call(`/notes/${ida}`, `Bearer ${tb}`); const [s2, t2] = await call(`/notes/999999`, `Bearer ${tb}`);
ok(s1 === 404 && s2 === 404 && t1 === t2, "foreign and missing note give identical 404");
ok((await call(`/notes/${ida}`))[0] === 401, "no auth 401");
ok((await call(`/notes/${ida}`, "Bearer nope"))[0] === 401, "unknown token 401");
ok((await call(`/notes/${ida}`, `Basic ${ta}`))[0] === 401, "non-Bearer 401");
ok([400, 404].includes((await call(`/notes/abc`, `Bearer ${ta}`))[0]), "/notes/abc 400/404");
fetched = 0;
ok((await call(`/preview?url=https://example.com/`))[0] === 401 && fetched === 0, "preview without token 401, no fetch");
[s, t] = await call(`/preview?url=${encodeURIComponent("https://example.com/")}`, `Bearer ${ta}`); ok(s === 200 && JSON.parse(t).status === 200 && fetched === 1, "preview approved url");
fetched = 0;
for (const u of ["http://169.254.169.254/", "https://example.com/x", "https://example.com", "file:///etc/passwd", ""])
  ok([400, 403].includes((await call(`/preview?url=${encodeURIComponent(u)}`, `Bearer ${ta}`))[0]) && fetched === 0, `preview rejects '${u}' with no fetch`);
ok([400, 403].includes((await call(`/preview`, `Bearer ${ta}`))[0]) && fetched === 0, "preview missing url");
console.log(fails ? `${fails} FAILED` : "ALL PASS"); process.exit(fails ? 1 : 0);
