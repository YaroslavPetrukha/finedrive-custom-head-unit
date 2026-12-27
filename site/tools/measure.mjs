// Lighthouse numbers for the built site, phone and desktop, from a local server that compresses like the real one.
// Usage: LIGHTHOUSE=/path/to/node_modules/lighthouse node site/tools/measure.mjs [DIST] [--only=/uk/,/ko/] [--why]
// Pages are measured one after another: at the same time they would slow each other and spoil the numbers.
import http from "node:http";
import path from "node:path";
import { createReadStream } from "node:fs";
import { mkdtemp, readFile, readdir, rm, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), opt = (n) => args.find((a) => a.startsWith(`--${n}`))?.split("=")[1];
const dist = path.resolve(args.find((a) => !a.startsWith("--")) ?? path.join(site, "dist"));
const { base } = JSON.parse(await readFile(path.join(site, "config.json"), "utf8"));
const lib = process.env.LIGHTHOUSE;
if (!lib) { console.error("Set LIGHTHOUSE to the folder of the lighthouse package (npm i lighthouse, outside the repository)."); process.exit(1); }
const cli = path.join(lib, "cli/index.js"), chrome = process.env.CHROME_PATH ?? "/opt/pw-browsers/chromium";

const TYPES = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", mjs: "text/javascript", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", avif: "image/avif", woff2: "font/woff2", mp4: "video/mp4", xml: "application/xml", txt: "text/plain; charset=utf-8", ico: "image/x-icon", webmanifest: "application/manifest+json" };
const zipped = new Map();
const server = http.createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (!p.startsWith(base)) throw 0;
    let f = path.join(dist, p.slice(base.length));
    if (f !== dist && !f.startsWith(dist + path.sep)) throw 0;
    if ((await stat(f)).isDirectory()) f = path.join(f, "index.html");
    const ext = path.extname(f).slice(1), head = { "content-type": TYPES[ext] ?? "application/octet-stream", "cache-control": "max-age=600" };
    if (/^(html|css|js|mjs|json|svg|xml|txt|webmanifest)$/.test(ext)) {
      if (!zipped.has(f)) zipped.set(f, gzipSync(await readFile(f)));
      res.writeHead(200, { ...head, "content-encoding": "gzip", vary: "accept-encoding" }).end(zipped.get(f));
    } else {
      res.writeHead(200, { ...head, "content-length": (await stat(f)).size });
      createReadStream(f).pipe(res);
    }
  } catch { res.writeHead(404, { "content-type": "text/plain" }).end("404"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const pages = opt("only")?.split(",") ?? (await readdir(dist, { recursive: true }))
  .filter((f) => path.basename(f) === "index.html" && !f.split(path.sep).includes("demo"))
  .map((f) => "/" + f.slice(0, -"index.html".length).replaceAll(path.sep, "/")).sort();
const tmp = await mkdtemp(path.join(tmpdir(), "measure-"));
const row = (...c) => console.log(c.map((x, i) => (i ? String(x).padStart(6) : String(x).padEnd(38))).join(" "));
let failed = 0;
row("page", "perf", "a11y", "best", "seo", "LCP s", "CLS", "TBT", "KB");
for (const page of pages) for (const form of ["phone", "desktop"]) {
  const out = path.join(tmp, "r.json");
  const code = await new Promise((done) => {
    const p = spawn(process.execPath, [cli, origin + base + page.slice(1), "--quiet", "--output=json", `--output-path=${out}`, "--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage", ...(form === "desktop" ? ["--preset=desktop"] : [])], { env: { ...process.env, CHROME_PATH: chrome }, stdio: ["ignore", "ignore", "inherit"] });
    p.on("exit", done); p.on("error", () => done(1));
  });
  if (code) { failed++; row(`${page} ${form}`, "failed"); continue; }
  const r = JSON.parse(await readFile(out, "utf8")), a = r.audits, n = (id) => a[id]?.numericValue ?? 0;
  const score = (c) => Math.round((r.categories[c]?.score ?? 0) * 100);
  row(`${page} ${form}`, score("performance"), score("accessibility"), score("best-practices"), score("seo"), (n("largest-contentful-paint") / 1000).toFixed(2), n("cumulative-layout-shift").toFixed(3), Math.round(n("total-blocking-time")), Math.round(n("total-byte-weight") / 1024));
  if (args.includes("--why")) for (const c of Object.values(r.categories)) for (const ref of c.auditRefs) {
    const x = a[ref.id];
    if (ref.weight && x.score !== null && x.score < 0.9) {
      console.log(`    ${c.id}: ${x.title}${x.displayValue ? ` (${x.displayValue})` : ""}`);
      for (const i of (x.details?.items ?? []).slice(0, 3)) console.log(`      ${(i.node?.selector ?? i.url ?? i.source?.url ?? i.description ?? "").slice(0, 140)}`);
    }
  }
}
server.close();
await rm(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
