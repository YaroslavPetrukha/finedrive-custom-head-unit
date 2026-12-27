// Builds the whole site: node site/build.mjs [--published] [--out DIR] [--media DIR]
// No dependencies. --published overrides "published" in site/config.json for tests only.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { frontMatter, blocks, sections, plain } from "./lib/markdown.mjs";
import { makeTemplates } from "./lib/templates.mjs";
import { loadMedia } from "./lib/media.mjs";
import { extras } from "./lib/seo.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..");
const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const cfg = JSON.parse(read("site/config.json"));
if (args.includes("--published")) cfg.published = true;
const out = path.resolve(opt("--out") || path.join(here, "dist"));
/* The folder is emptied first, so it must be one this build made, or a new one. */
if (fs.existsSync(out) && fs.readdirSync(out).length && !fs.existsSync(path.join(out, "404.html"))) throw new Error(`${out} is not a folder made by this build`);
if (root.startsWith(out)) throw new Error("--out would remove the repository");

const mediaDir = opt("--media");
const media = await loadMedia({ root, cfg, ...(mediaDir ? { dir: path.resolve(mediaDir) } : {}) });

const PAGES = [
  ["content/en/index.md", "", "home"], ["content/uk/index.md", "uk", "home"], ["content/ko/index.md", "ko", "home"],
  ["content/uk/android-magnitola-chy-staryi-ekran.md", "uk/android-magnitola-chy-staryi-ekran", "inner"],
  ["content/en/how-it-was-made.md", "how-it-was-made", "inner"],
  ["content/en/windows-ce-car-head-unit.md", "windows-ce-car-head-unit", "inner"],
  ["content/en/phone-apps-old-car-screen.md", "phone-apps-old-car-screen", "inner"],
];
const strings = Object.fromEntries(["en", "uk", "ko"].map((l) => [l, JSON.parse(read(`site/strings/${l}.json`))]));
const pages = PAGES.map(([file, slug, type]) => {
  const { data, body } = frontMatter(read(file).replaceAll("{{repo}}", cfg.repo)), doc = sections(blocks(body));
  return {
    slug, type, lang: data.lang, title: data.title, description: data.description, doc, h1: plain(doc.h1), h1Text: plain(doc.h1),
    schema: [].concat(data.schema || []), dateChecked: data.date_checked, mainImage: data.main_image,
    group: data.hreflang_group && data.hreflang_group !== "none" ? data.hreflang_group : null,
  };
});

/* ---------- styles and scripts ---------- */
const squeeze = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{}:;,>])\s+/g, "$1").replace(/;}/g, "}").trim();
const fonts = read("site/fonts/fonts.css").replace(/url\((?!data:|\/)([^)]+)\)/g, `url(${cfg.base}fonts/$1)`);
const base = read("site/src/base.css");
const css = {
  home: squeeze([fonts, base, read("demo/demo.css"), read("site/src/home.css")].join("\n")),
  inner: squeeze([fonts, base, read("site/src/inner.css")].join("\n")),
  script: "site.js",
};
const squeezeJs = (s) => s.replace(/^\s*\/\*.*?\*\/\s*$/gm, "").replace(/\n\s+/g, "\n").replace(/\n{2,}/g, "\n");
const script = squeezeJs([...["en", "uk", "ko"].map((l) => read(`demo/strings/${l}.js`)), read("demo/demo.js"), read("site/src/film.js"), read("site/src/page.js")]
  .join("\n;\n"));

const LATIN = ["unbounded-latin", "manrope-latin"];
const FONT = { en: LATIN, uk: ["unbounded-cyrillic", "manrope-cyrillic", ...LATIN], ko: ["kr-page", ...LATIN] };
const fontPreload = (p) => (p.type === "404" ? [...LATIN, "manrope-cyrillic", "kr-used"] : FONT[p.lang]).map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${cfg.base}fonts/${f}.woff2">\n`).join("");
const heroHome = Object.fromEntries(["en", "uk", "ko"].map((l) => [l, read(`site/src/hero-${l}.html`).trim().replaceAll('inert=""', "inert")]));
const t = makeTemplates({ cfg, strings, media, css, heroHome, fontPreload });

/* ---------- write ---------- */
fs.rmSync(out, { recursive: true, force: true });
const write = (f, s) => { const p = path.join(out, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const copy = (from, to) => { const p = path.join(out, to); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(from, p); };
for (const p of pages) write(path.join(p.slug, "index.html"), t[p.type](p, pages));
const lost = { slug: "404", type: "404", lang: "en", title: strings.en.lostTitle, description: strings.en.lostText, schema: [], h1: strings.en.lostTitle, h1Text: strings.en.lostTitle, group: null };
write("404.html", t.lost(lost, pages));
write("site.js", script);
write("film.js", squeezeJs(read("site/src/film.js")));
for (const f of fs.readdirSync(path.join(here, "fonts"))) if (f !== "fonts.css") copy(path.join(here, "fonts", f), `fonts/${f}`);
if (fs.existsSync(path.join(here, "static"))) fs.cpSync(path.join(here, "static"), out, { recursive: true });
for (const e of extras(pages, { cfg, media })) write(e.path, e.content);
/* Only the pictures and films that a page, a script or the site map names. */
const named = fs.readdirSync(out, { recursive: true }).filter((f) => /\.(html|js|css|xml|json|webmanifest)$/.test(f)).map((f) => fs.readFileSync(path.join(out, f), "utf8")).join("\n");
for (const f of media.files) if (named.includes(f.to)) copy(f.from, f.to);
/* The README links to the site too: its addresses follow site/config.json. */
if (!opt("--out")) {
  const readme = read("README.md"), site = cfg.origin + cfg.base;
  const next = readme.replace(new RegExp(cfg.origin.replaceAll(".", "\\.") + "/[\\w-]+/", "g"), site);
  if (next !== readme) fs.writeFileSync(path.join(root, "README.md"), next);
}
console.log(`${pages.length + 1} pages in ${path.relative(process.cwd(), out) || "."}, published: ${cfg.published}`);
