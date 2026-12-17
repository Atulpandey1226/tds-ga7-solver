// Builds web/engine.mjs (exam generators + diamond table + core) and web/index.html (UI + inlined engine).
import fs from "node:fs";
let b = fs.readFileSync("vendor/ga7.orig.js", "utf8");
b = b.replace(/import\{html as U,render as to\}from"[^"]*";?/, 'const U=()=>"",to=()=>{};')
     .replace(/import\{html as (\w+)\}from"[^"]*";?/g, 'const $1=()=>"";')
     .replace(/export\{us as questions\};?/, "");
if (/\bimport\{|\bexport\{/.test(b)) throw new Error("bundle still has imports/exports");
b += '\nconst GA={' + 'We,Ke,tt,at,ht,bt,St,Pt,qt,Bt,Yt,Be,He,De,Ve,Qe,rt,lt,mt,yt,ge,Tt,Ct,F,jt,Mt,zt,Wt'.split(',').map(k => `get ${k}(){return ${k}}`).join(',') + '};\n';
const csv = await (await fetch("https://raw.githubusercontent.com/mwaskom/seaborn-data/master/diamonds.csv")).text();
const [h, ...rows] = csv.trim().split(/\r?\n/); const cols = h.replace(/"/g, "").split(",");
const [ic, io, ip] = ["cut", "color", "price"].map(c => cols.indexOf(c)); const acc = {};
for (const r of rows) { const f = r.replace(/"/g, "").split(","); const k = f[ic] + "|" + f[io]; (acc[k] ??= [0, 0]); acc[k][0] += +f[ip]; acc[k][1]++; }
const DIAM = {}; for (const [k, [s, n]] of Object.entries(acc)) { const [c, o] = k.split("|"); (DIAM[c] ??= {})[o] = Math.floor(s / n); }
const core = fs.readFileSync("web/engine-core.js", "utf8");
const engine = b + `const DIAM=${JSON.stringify(DIAM)};\n` + core;
fs.writeFileSync("web/engine.mjs", engine + "\nexport { solveGA7 };\n");
const page = fs.readFileSync("web/page.html", "utf8").replace("/*ENGINE*/", () => engine.replace(/<\/script/gi, "<\\/script"));
fs.writeFileSync("web/index.html", page);
console.log("built", (page.length / 1024).toFixed(0) + " KB");
