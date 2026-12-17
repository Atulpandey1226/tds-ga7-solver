// Compare the web engine with the tested Node solver for several rolls.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const { solveGA7 } = await import("./engine.mjs");
let bad = 0;
for (const r of process.argv.slice(2)) {
  execFileSync("node", ["solve.mjs", r], { cwd: ".." });
  const ref = JSON.parse(fs.readFileSync(`../out/${r}/answers.json`)).answers;
  const got = await solveGA7(r);
  for (const it of got.items) {
    const same = it.answer.replace(/<[^>]+>/g, "X") === ref[it.id].replace(/<[^>]+>/g, "X");
    if (!same) { bad++; console.log("DIFF", r, it.id, "\n web:", it.answer, "\n cli:", ref[it.id]); }
  }
  const w7 = got.items.find(i => i.n === 7).files[1].text, c7 = fs.readFileSync(`../out/${r}/idor/worker.js`, "utf8");
  const w2 = got.items.find(i => i.n === 2).files[1].text, c2 = fs.readFileSync(`../out/${r}/cf-worker/worker.js`, "utf8");
  if (w7 !== c7 || w2 !== c2) { bad++; console.log("FILE DIFF", r); }
  console.log(r, got.jwtAgree ? "jwt-ok" : "JWT-MISMATCH", "11 answers compared");
}
console.log(bad ? `${bad} differences` : "WEB == CLI for all rolls");
