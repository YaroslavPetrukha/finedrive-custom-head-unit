// Checks a built site. No packages needed.
//   node site/check.mjs [folder, default site/dist] [--list: show outside links] [--links: also ask whether they answer]
// Prints problems and notes; exits with 1 when there is a problem.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join, resolve, relative, sep } from "node:path";
import { pageUrl } from "./lib/seo.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const cfg = JSON.parse(readFileSync(join(here, "config.json"), "utf8"));
const args = process.argv.slice(2);
const root = join(here, "..");
const dist = resolve(args.find((a) => !a.startsWith("--")) || join(here, "dist"));
if (!existsSync(join(dist, "index.html"))) { console.error(`No index.html in ${dist}`); process.exit(1); }

const problems = new Set(), notes = new Set();
const bad = (where, what) => problems.add(`${where}: ${what}`);
const siteRoot = pageUrl(cfg, "");
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = walk(dist).map((f) => relative(dist, f).split(sep).join("/"));

const decode = (s) => s.replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, "\u00a0").replace(/&amp;/g, "&");
const TAG = /<[a-z][\w-]*(?=[\s/>])(?:"[^"]*"|'[^']*'|[^"'>])*>/gi;
const attrs = (tag) => {
  const o = {};
  for (const m of tag.replace(/^<[\w-]+/, "").replace(/\/?>$/, "").matchAll(/([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) o[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  return o;
};
const text = (html) => decode(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// Read every page once.
const pages = new Map();
for (const f of files.filter((f) => f.endsWith(".html") && !/^google[0-9a-f]{16}\.html$/.test(f))) {
  const live = readFileSync(join(dist, f), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const body = live.replace(/(<(script|style)\b[^>]*>)[\s\S]*?(<\/\2>)/gi, "$1$3");
  const every = [...body.matchAll(TAG)].map((m) => ({ name: m[0].match(/^<([\w-]+)/)[1].toLowerCase(), a: attrs(m[0]), at: m.index }));
  pages.set(f, { live, body, every, url: siteRoot + f.replace(/(^|\/)index\.html$/, "$1") });
}

// ---- addresses: inside links, files, anchors, outside requests ----
const outside = new Map();
function target(ref, fromUrl) {
  const u = new URL(ref, fromUrl);
  if (!/^https?:$/.test(u.protocol)) return { other: u.protocol };
  if (!u.href.startsWith(siteRoot)) return { out: u.href, sameHost: u.origin === new URL(siteRoot).origin };
  let p = decodeURIComponent(u.pathname.slice(new URL(siteRoot).pathname.length));
  if (p === "" || p.endsWith("/")) p += "index.html";
  return { file: p, hash: decodeURIComponent(u.hash.slice(1)) };
}
function check(where, ref, fromUrl, kind) {
  if (/^(data|blob):/i.test(ref)) return;
  let t;
  try { t = target(ref, fromUrl); } catch { return bad(where, `address cannot be read: ${ref}`); }
  if (ref === "mailto:yaroslavpetrukha08@gmail.com") return; /* the owner's public address */
  if (t.other) return bad(where, `unexpected address type: ${ref}`);
  if (t.out) {
    if (t.sameHost) return bad(where, `address leaves the base path: ${ref}`);
    if (kind === "load") return bad(where, `loads from outside: ${ref}`);
    return void outside.set(t.out, (outside.get(t.out) || new Set()).add(where));
  }
  const full = join(dist, t.file);
  if (!existsSync(full) || statSync(full).isDirectory()) return bad(where, `missing file: ${ref}`);
  if (t.hash && pages.has(t.file) && !pages.get(t.file).every.some((e) => e.a.id === t.hash)) bad(where, `no such anchor: ${ref}`);
}
const cssRefs = (css) => [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)|@import\s+["']([^"']+)["']/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? m[4]).filter((r) => r && !r.startsWith("#"));
const srcset = (s) => s.split(/,\s+/).map((x) => x.trim().split(/\s+/)[0]).filter(Boolean);

for (const [f, p] of pages) {
  const html = readFileSync(join(dist, f), "utf8"), ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) bad(f, `the id ${id} is there twice`);
  if (/<button\b(?:(?!<\/button>)[\s\S])*<h[1-6]\b/i.test(html)) bad(f, "a heading inside a button");
  if (/показує все/i.test(html)) bad(f, "«показує все»: the factory system is still Korean");
  if (/<html[^>]+lang="uk"/.test(html) && /[\s>][Дд]ля [\p{L}«]/u.test((html.match(/<main[\s\S]*<\/main>/) || [""])[0].replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, "><"))) notes.add(`${f}: «для» without a non-breaking space`);
}
for (const [f, p] of pages) {
  for (const { name, a } of p.every) {
    if (name === "a" && a.href !== undefined) {
      check(f, a.href, p.url, "link");
      if (a.target === "_blank" && !/noopener|noreferrer/.test(a.rel || "")) bad(f, `target=_blank without rel=noopener: ${a.href}`);
    }
    if (name === "link" && a.href) check(f, a.href, p.url, /canonical|alternate/.test(a.rel) ? "link" : "load");
    if (name !== "a" && name !== "link") for (const k of ["src", "poster", "data", "href", "xlink:href"]) if (a[k] && !a[k].startsWith("#")) check(f, a[k], p.url, "load");
    for (const k of ["srcset", "imagesrcset"]) if (a[k]) for (const r of srcset(a[k])) check(f, r, p.url, "load");
    for (const [k, v] of Object.entries(a)) if (/^data-/.test(k) && /^\S+\.(png|jpe?g|webp|avif|mp4|webm|svg|js|css)$/.test(v)) check(f, v, p.url, "load");
    if (a.style) for (const r of cssRefs(a.style)) check(f, r, p.url, "load");
  }
  for (const m of p.live.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) for (const r of cssRefs(m[1])) check(f, r, p.url, "load");
}
for (const f of files.filter((f) => f.endsWith(".css"))) for (const r of cssRefs(readFileSync(join(dist, f), "utf8"))) check(f, r, siteRoot + f, "load");
for (const f of files.filter((f) => /\.m?js$/.test(f))) for (const m of readFileSync(join(dist, f), "utf8").matchAll(/["'`](https?:\/\/[^"'`\s]+)/g)) if (!m[1].startsWith("http://www.w3.org/")) bad(f, `outside address in a script: ${m[1]}`);

// ---- head tags, headings, images, structured data ----
const titles = new Map(), descriptions = new Map(), langs = new Map();
const one = (f, what, list) => { if (list.length !== 1) bad(f, `${list.length} × ${what}, expected 1`); return list[0]; };
const ARTICLE = ["headline", "description", "image", "author", "datePublished", "dateModified", "inLanguage", "mainEntityOfPage"];
const NEED = { WebSite: ["url", "name"], Article: ARTICLE, TechArticle: ARTICLE, BreadcrumbList: ["itemListElement"], VideoObject: ["name", "description", "thumbnailUrl", "uploadDate", "contentUrl", "duration"] };

for (const [f, p] of pages) {
  const lost = f === "404.html";
  const tags = (n) => p.every.filter((e) => e.name === n).map((e) => e.a);
  const meta = (n) => tags("meta").filter((m) => (m.name || m.property || "").toLowerCase() === n).map((m) => m.content);
  const links = tags("link"), lang = tags("html")[0]?.lang;
  if (!lang) bad(f, "no lang on <html>");
  langs.set(f, lang);

  const title = decode(one(f, "<title>", [...p.body.replace(/<svg[\s\S]*?<\/svg>/gi, "").matchAll(/<title>([\s\S]*?)<\/title>/gi)].map((m) => m[1])) || "").trim();
  const h1s = [...p.body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => text(m[1]));
  if (!one(f, "<h1>", h1s)) bad(f, "empty h1");
  if ([...title].length < 10 || [...title].length > 65) bad(f, `title is ${[...title].length} characters: ${title}`);
  const robots = one(f, "robots", meta("robots")) || "";
  if (/noindex/.test(robots) !== (lost || !cfg.published)) bad(f, `robots is "${robots}" but published is ${cfg.published}`);
  if (!lost) {
    const d = one(f, "description", meta("description")) || "";
    const [lo, hi] = lang === "ko" ? [35, 110] : [70, 165];
    if ([...d].length < lo || [...d].length > hi) bad(f, `description is ${[...d].length} characters, expected ${lo} to ${hi}`);
    for (const [map, v, n] of [[titles, title, "title"], [descriptions, d, "description"]]) { if (map.has(v)) bad(f, `same ${n} as ${map.get(v)}`); map.set(v, f); }
    const canon = one(f, "canonical", links.filter((l) => l.rel === "canonical"));
    if (canon && canon.href !== p.url) bad(f, `canonical is ${canon.href}, expected ${p.url}`);
    for (const k of ["og:title", "og:description", "og:url", "og:image", "og:image:width", "og:image:height", "og:image:alt", "og:locale", "og:type", "twitter:card"]) if (!meta(k)[0]) bad(f, `no ${k}`);
    if (meta("og:image")[0]) check(f, meta("og:image")[0], p.url, "load");
  }
  p.alt = links.filter((l) => l.hreflang).map((l) => [l.hreflang, l.href]);

  let last = 0;
  for (const e of p.every.filter((e) => /^h[1-6]$/.test(e.name))) { const n = +e.name[1]; if (last && n > last + 1) bad(f, `h${n} straight after h${last}`); last = n; }
  for (const a of tags("img")) {
    if (a.alt === undefined) bad(f, `img without alt: ${a.src}`);
    if (!/^\d+$/.test(a.width || "") || !/^\d+$/.test(a.height || "")) bad(f, `img without width and height: ${a.src}`);
  }
  for (const a of tags("video")) if (!a.width || !a.height) bad(f, "video without width and height");
  const ids = p.every.map((e) => e.a.id).filter(Boolean);
  for (const id of ids.filter((x, i) => ids.indexOf(x) !== i)) bad(f, `id used twice: ${id}`);

  for (const m of p.live.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; try { j = JSON.parse(m[1]); } catch (e) { bad(f, `JSON-LD does not parse: ${e.message}`); continue; }
    if (j["@context"] !== "https://schema.org") bad(f, "JSON-LD without @context");
    for (const node of j["@graph"] || [j]) {
      const type = node["@type"];
      if (!NEED[type]) bad(f, `JSON-LD type not expected: ${type}`);
      for (const k of NEED[type] || []) if (!node[k] || node[k].length === 0) bad(f, `JSON-LD ${type} without ${k}`);
      if (/Article$/.test(type)) {
        if (node.inLanguage !== lang) bad(f, `JSON-LD inLanguage ${node.inLanguage}, page is ${lang}`);
        if (!h1s.includes(node.headline)) notes.add(`${f}: JSON-LD headline "${node.headline}", h1 "${h1s[0]}"`);
      }
      if (type === "VideoObject" && !p.body.includes(node.contentUrl.split("/").pop())) bad(f, "VideoObject for a film that the page does not show");
    }
    for (const u of new Set(m[1].match(/https?:\/\/[^"\\]+/g))) if (u.startsWith(siteRoot)) check(f, u.replace(/#.*/, ""), p.url, "load");
  }
}

// ---- hreflang: each named page must name all the others back ----
for (const [f, p] of pages) {
  if (["index.html", "uk/index.html", "ko/index.html"].includes(f) ? p.alt.length !== 4 : p.alt.length) bad(f, `${p.alt.length} hreflang lines`);
  if (!p.alt.length) continue;
  const mine = JSON.stringify([...p.alt].sort());
  if (!p.alt.some(([, u]) => u === p.url)) bad(f, "hreflang does not name the page itself");
  if (!p.alt.some(([l]) => l === "x-default")) bad(f, "hreflang without x-default");
  for (const [l, u] of p.alt) {
    const t = target(u, p.url), q = pages.get(t.file);
    if (!q) { bad(f, `hreflang ${l} names a page that is not here: ${u}`); continue; }
    if (JSON.stringify([...q.alt].sort()) !== mine) bad(f, `hreflang ${l}: ${t.file} does not name the same set back`);
    if (l !== "x-default" && langs.get(t.file) !== l) bad(f, `hreflang ${l}, but ${t.file} has lang=${langs.get(t.file)}`);
  }
}

// ---- sitemap, robots, card size ----
if (!files.includes("sitemap.xml") || !files.includes("robots.txt")) bad("output", "sitemap.xml or robots.txt is not there");
else {
  const locs = [...readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => decode(m[1])).sort();
  const want = [...pages].filter(([f]) => f !== "404.html").map(([, p]) => p.url).sort();
  if (JSON.stringify(locs) !== JSON.stringify(want)) bad("sitemap.xml", `lists ${locs.length} pages, the output has ${want.length}, or the addresses differ`);
}
for (const f of files.filter((f) => /^og\//.test(f))) if (statSync(join(dist, f)).size > 300 * 1024) bad(f, "over 300 KB");

// ---- an early build is always named as one, in the same figure ----
const manifest = existsSync(join(here, "media.json")) ? JSON.parse(readFileSync(join(here, "media.json"), "utf8")) : {};
const early = Object.entries(manifest.items || manifest).filter(([, m]) => m?.kind === "early").map(([id]) => id);
const EARLY = new RegExp([...early, "early-build", "photo-home-night", "photo-hand-dock", "photo-reversing-night"].join("|"));
const SAID = { en: /early (build|version)/i, uk: /ранн\p{L}* (збірк|верс)/iu, ko: /초기 ?(빌드|버전|개발)/ };
for (const [f, p] of pages) {
  for (const { name, a, at } of p.every) {
    if (!["img", "video", "source"].includes(name)) continue;
    const ref = [a.src, a.srcset, a.poster].filter(Boolean).join(" ");
    if (!EARLY.test(ref)) continue;
    const open = p.body.lastIndexOf("<figure", at), closed = p.body.lastIndexOf("</figure>", at);
    const near = open > closed ? p.body.slice(open, p.body.indexOf("</figure>", at)) : p.body.slice(Math.max(0, at - 400), at + 900);
    if (!(SAID[langs.get(f)] || SAID.en).test(text(near))) bad(f, `early build shown without saying so: ${ref.split(/\s/)[0]}`);
  }
}

// ---- photos and films carry no metadata and no sound ----
function hidden(b, f) {
  const found = [], ascii = (o, n) => b.toString("latin1", o, o + n);
  if (/\.jpe?g$/i.test(f)) for (let o = 2; o < b.length && b[o] === 0xff && b[o + 1] !== 0xda; o += 2 + b.readUInt16BE(o + 2)) {
    // An encoder writes its own name as a comment. That says nothing about a person or a place.
    if (b[o + 1] === 0xfe && /^(Lavc[\d.]+|CREATOR: .*)\0?\n?$/.test(ascii(o + 4, b.readUInt16BE(o + 2) - 2))) continue;
    if ([0xe1, 0xed, 0xfe].includes(b[o + 1])) found.push({ 0xe1: "Exif or XMP", 0xed: "IPTC", 0xfe: "comment" }[b[o + 1]]);
  }
  if (/\.png$/i.test(f)) for (let o = 8; o < b.length; o += 12 + b.readUInt32BE(o)) if (/^(eXIf|tEXt|iTXt|zTXt|tIME)$/.test(ascii(o + 4, 4))) found.push(ascii(o + 4, 4));
  if (/\.webp$/i.test(f)) for (let o = 12; o + 8 <= b.length; o += 8 + b.readUInt32LE(o + 4) + (b.readUInt32LE(o + 4) & 1)) if (/^(EXIF|XMP )$/.test(ascii(o, 4))) found.push(ascii(o, 4));
  if (/\.avif$/i.test(f)) { const h = ascii(0, 4096); if (/infe[\s\S]{8}(Exif|mime)/.test(h)) found.push("Exif or XMP"); }
  if (/\.(mp4|m4v|mov)$/i.test(f)) (function boxes(o, end) {
    while (o + 8 <= end) {
      let n = b.readUInt32BE(o), h = 8; const t = ascii(o + 4, 4);
      if (n === 1) { n = Number(b.readBigUInt64BE(o + 8)); h = 16; } else if (n === 0) n = end - o;
      if (n < h) return;
      if (/^(moov|trak|mdia|udta)$/.test(t)) boxes(o + h, o + n);
      if (/^(\u00a9|loci|meta|uuid)/.test(t) && /\u00a9(xyz|day|mak|mod|nam|cmt)|location|loci|com\.(apple|android)|Exif/.test(ascii(o, n))) found.push("place, date or device");
      if (/^(mvhd|tkhd|mdhd)$/.test(t) && (b[o + h] ? b.readBigUInt64BE(o + h + 4) : BigInt(b.readUInt32BE(o + h + 4)))) found.push("recording time");
      if (t === "hdlr" && ascii(o + h + 8, 4) === "soun") found.push("sound");
      o += n;
    }
  })(0, b.length);
  return [...new Set(found)];
}
const MEDIA = /\.(jpe?g|png|webp|avif|mp4|m4v|mov)$/i, repo = resolve(here, "..");
let committed = [];
try { committed = execFileSync("git", ["-C", repo, "ls-files", "-z"], { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }).toString().split("\0").filter((f) => MEDIA.test(f) && existsSync(join(repo, f))).map((f) => [f, join(repo, f)]); }
catch { notes.add("not a git checkout: only the output was searched for metadata"); }
for (const [f, full] of [...files.filter((f) => MEDIA.test(f)).map((f) => ["output " + f, join(dist, f)]), ...committed]) {
  let h; try { h = hidden(readFileSync(full), f); } catch (e) { h = [`a structure that cannot be read (${e.message})`]; }
  if (h.length) bad(f, `carries ${h.join(", ")}`);
}

// ---- the first start-up numbers were wrong: the film shows 5, 17 and 22 seconds ----
const OLD = /(?<![\d.,])(8|14)(<small>)?\s*(і 14 |and 14 )?(seconds?\b|sec\b|секунд|초)|\b(about|приблизно(?: за| через)?|약) (8|14)(?![\d.,:]| ?(V|В|°|km|км))|class="s(8|14)"/i;
const OWN_FILES = ["README.md", "content/repo-readme.md", "content/README-uk.md", ["docs", "build-report-uk.md"].join("/"), "site/media.json", ...["en", "uk", "ko"].map((l) => `site/strings/${l}.json`)].map((f) => [f, join(root, f)]);
for (const [f, at] of [...files.filter((f) => /\.(html|js|json|xml|txt|svg|vtt)$/.test(f)).map((f) => [f, join(dist, f)]), ...OWN_FILES.filter(([, at]) => existsSync(at))]) {
  const m = decode(readFileSync(at, "utf8")).replace(/<\/?span[^>]*>/g, "").replace(/\\"/g, '"').match(OLD);
  if (m) bad(f, `an old start-up number: ${m[0]}`);
}

// ---- words that must not be there ----
const RULES = [
  [/<!--\s*(OWNER|PLACE)/, "a private note (OWNER or PLACE)"],
  [/\bClaude\b|\bAI\b|(?<!\p{L})ШІ(?!\p{L})|штучн\p{L}* інтелект|인공지능/u, "a mention of AI outside /how-it-was-made/", "ai"],
  [/exact size/i, "“exact size”"], [/최초/, "최초"], [/양방향 터치/, "양방향 터치"], [/한국형 캡티바/, "한국형 캡티바"],
  [/(?!yaroslavpetrukha08@gmail\.com)(?<![\w.+-])[\w.+-]+@[\w-]+\.[a-z]{2,}/i, "an e-mail address"], [/[ыэъёЫЭЪЁ]/, "a Russian-only letter"]
];
for (const f of files.filter((f) => /\.(html|css|m?js|json|xml|txt|svg|vtt|webmanifest)$/.test(f))) {
  const raw = readFileSync(join(dist, f), "utf8");
  for (const [re, name, mode] of RULES) {
    // The one true sentence about it stays in the text of its own page, but not in that page's head or h1.
    const s = mode === "ai" && f.startsWith("how-it-was-made/") ? raw.replace(/<body[\s\S]*/i, "") + (raw.match(/<h1[\s\S]*?<\/h1>/i) || [""])[0] : raw;
    const m = s.match(re);
    if (m) bad(f, `${name}: …${s.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, " ")}…`);
  }
}

// ---- outside links ----
if (args.includes("--links")) await Promise.all([...outside.keys()].map(async (u) => {
  const ask = async (method) => (await fetch(u, { method, redirect: "follow", signal: AbortSignal.timeout(25000) })).status;
  let s; try { s = await ask("HEAD"); if (s >= 400) s = await ask("GET"); } catch (e) { s = e.cause?.code || e.name; }
  if (s !== 200) notes.add(`outside link answers ${s}: ${u}`);
}));

console.log(`${pages.size} pages, ${files.length} files, ${outside.size} outside links, published: ${cfg.published}`);
if (args.includes("--links") || args.includes("--list")) for (const [u, w] of [...outside].sort()) console.log(`  ${u}  (${[...w].join(", ")})`);
for (const n of notes) console.log(`note     ${n}`);
for (const p of problems) console.log(`PROBLEM  ${p}`);
console.log(problems.size ? `${problems.size} problems` : "No problems found");
process.exit(problems.size ? 1 : 0);
