#!/usr/bin/env node
// Local GA7 app: node ui.mjs  ->  open http://localhost:7007
// Paste your roll and Cloudflare token in the page; it saves the token to .cf-env on THIS computer,
// runs solve.mjs / deploy.sh here, and shows every answer with Copy buttons. Listens on 127.0.0.1 only.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 7007);
const ORIGINS = [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`];
let busy = false;

const ROLL_RE = /^[a-z0-9][a-z0-9.+-]{3,40}(@[a-z0-9.-]+\.[a-z]{2,})?$/;
const CF_RE = /^[A-Za-z0-9_-]{20,200}$/;
const HFT_RE = /^hf_[A-Za-z0-9]{20,100}$/;
const HFU_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,95}$/;
const rollDir = (r) => path.join(HERE, "out", r.toLowerCase().replace(/@.*/, ""));
const send = (res, code, body, type = "application/json") => {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
};
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const body = (req) => new Promise((ok, bad) => {
  let s = ""; req.on("data", (c) => { s += c; if (s.length > 10000) req.destroy(); });
  req.on("end", () => { try { ok(JSON.parse(s || "{}")); } catch { bad(new Error("bad json")); } });
});
const ensureVendor = () => { if (!fs.existsSync(path.join(HERE, "vendor/ga7.mjs"))) execFileSync("bash", ["update.sh"], { cwd: HERE, stdio: "ignore" }); };
const writeSecret = (name, text) => fs.writeFileSync(path.join(HERE, name), text, { mode: 0o600 });

const server = http.createServer(async (req, res) => {
  // Only this computer: reject other Host names (DNS rebinding) and cross-site POSTs.
  const host = req.headers.host || "";
  if (!ORIGINS.some((o) => o.endsWith("//" + host))) return send(res, 403, { error: "localhost only" });
  const url = new URL(req.url, `http://${host}`);
  if (req.method === "POST" && !ORIGINS.includes(req.headers.origin || "")) return send(res, 403, { error: "bad origin" });

  try {
    if (req.method === "GET" && url.pathname === "/") return send(res, 200, fs.readFileSync(path.join(HERE, "ui.html"), "utf8"), "text/html; charset=utf-8");

    if (req.method === "GET" && url.pathname === "/api/status") {
      return send(res, 200, { cf: fs.existsSync(path.join(HERE, ".cf-env")), hf: fs.existsSync(path.join(HERE, ".hf-env")) });
    }

    if (req.method === "GET" && url.pathname === "/api/answers") {
      const roll = String(url.searchParams.get("roll") || "").trim().toLowerCase();
      if (!ROLL_RE.test(roll)) return send(res, 400, { error: "Enter a roll number like 22f1000123, or your IITM email." });
      ensureVendor();
      execFileSync("node", ["solve.mjs", roll], { cwd: HERE, stdio: "ignore" });
      const d = rollDir(roll);
      return send(res, 200, { ...readJson(path.join(d, "answers.json")), links: readJson(path.join(d, "links.json")) });
    }

    if (req.method === "POST" && url.pathname === "/api/run") {
      if (busy) return send(res, 409, { error: "Already running. Wait for it to finish." });
      const b = await body(req);
      const roll = String(b.roll || "").trim().toLowerCase();
      const cf = String(b.cfToken || "").trim(), hft = String(b.hfToken || "").trim(), hfu = String(b.hfUser || "").trim();
      if (!ROLL_RE.test(roll)) return send(res, 400, { error: "Enter a valid roll number or IITM email." });
      if (cf && !CF_RE.test(cf)) return send(res, 400, { error: "That doesn't look like a Cloudflare API token. Copy it again from the Cloudflare page." });
      if (hft && !HFT_RE.test(hft)) return send(res, 400, { error: "A Hugging Face token starts with hf_. Copy it again." });
      if (hfu && !HFU_RE.test(hfu)) return send(res, 400, { error: "That Hugging Face username has characters it can't have." });
      if (cf) writeSecret(".cf-env", `export CLOUDFLARE_API_TOKEN=${cf}\n`);
      if (hft) writeSecret(".hf-env", `HF_TOKEN=${hft}\n`);
      if (!fs.existsSync(path.join(HERE, ".cf-env"))) return send(res, 400, { error: "Paste your Cloudflare token first. It is needed to deploy Q2, Q3 and Q7." });

      busy = true;
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
      const say = (t) => res.write(String(t).replace(/\x1b\[[0-9;]*m/g, ""));
      const steps = [];
      if (hfu && !fs.existsSync(path.join(HERE, ".venv/bin/hf"))) {
        const hasHf = (() => { try { execFileSync("bash", ["-c", "command -v hf"], { stdio: "ignore" }); return true; } catch { return false; } })();
        if (!hasHf) steps.push(["bash", ["-c", "python3 -m venv .venv && .venv/bin/pip install -q -U huggingface_hub"], "Installing the Hugging Face CLI"]);
      }
      steps.push(["bash", ["deploy.sh", roll, ...(hfu ? [hfu] : [])], "Deploying and testing (takes 1 to 3 minutes)"]);
      const run = (i) => {
        if (i >= steps.length) { busy = false; say("\n[done]\n"); return res.end(); }
        const [cmd, args, label] = steps[i];
        say(`\n== ${label}\n`);
        const p = spawn(cmd, args, { cwd: HERE, env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" } });
        p.stdout.on("data", say); p.stderr.on("data", say);
        p.on("close", (code) => { if (code !== 0) say(`\n[step ended with code ${code}]\n`); run(i + 1); });
      };
      return run(0);
    }

    send(res, 404, { error: "not found" });
  } catch (e) {
    busy = false;
    if (!res.headersSent) send(res, 500, { error: String(e.message || e) });
    else res.end(`\n[error] ${e.message || e}\n`);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`GA7 app running: open http://localhost:${PORT} in your browser (Ctrl+C here to stop).`);
});
