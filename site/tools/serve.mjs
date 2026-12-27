// Serves a built folder under the base path, like GitHub Pages does (404.html for missing pages).
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const T = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", avif: "image/avif", woff2: "font/woff2", mp4: "video/mp4", xml: "application/xml", txt: "text/plain", ico: "image/x-icon" };
export function serve(dir, base, port = 0) {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      let p = decodeURIComponent(q.url.split(/[?#]/)[0]), code = 200, f = null;
      if (p.startsWith(base)) { f = path.join(dir, path.normalize("/" + p.slice(base.length))); if (p.endsWith("/")) f = path.join(f, "index.html"); }
      if (!f || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { code = 404; f = path.join(dir, "404.html"); }
      r.writeHead(code, { "content-type": T[path.extname(f).slice(1)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(r);
    }).listen(port, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}${base}`, close: () => s.close() }));
  });
}
