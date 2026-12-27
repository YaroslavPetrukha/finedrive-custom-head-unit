// Reads site/media.json (texts) and <dir>/index.json (what really exists, made by site/tools/media.py)
// and returns HTML for it. A missing photo or video gives an empty string, so the page has no hole.
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** @param {{root:string, cfg:{base:string, origin?:string}, dir?:string}} o  root = repository root, base = cfg.base */
export async function loadMedia({ root, cfg, dir }) {
  const { items: manifest, kinds } = JSON.parse(await readFile(path.join(root, "site/media.json"), "utf8"));
  const folder = dir ? path.resolve(dir) : path.join(root, "site/media");
  const index = JSON.parse(await readFile(path.join(folder, "index.json"), "utf8"));
  const url = (f) => `${cfg.base}media/${f}`;
  const has = (id) => {
    if (!manifest[id]) throw new Error(`Unknown media id "${id}", see site/media.json`);
    return Boolean(index.items[id]);
  };
  const set = (name, widths, ext) => widths.map((w) => `${url(`${name}-${w}.${ext}`)} ${w}w`).join(", ");
  const picture = (sources, img) => `<picture>${sources}${img}</picture>`;
  /** "Factory system" or "Early build, …": binding, never leave it out. */
  const badge = (id, lang) => `<span class="badge badge-${manifest[id].kind}">${esc(kinds[manifest[id].kind][lang])}</span>`;
  const caption = (id, lang) => `<figcaption class="cap">${badge(id, lang)} ${esc(manifest[id].caption[lang])}</figcaption>`;

  /** Only the picture, without badge and caption: the page must then say itself what it is (the flip in the hero). */
  function photo(id, lang, { sizes = "100vw", loading = "lazy", fetchpriority, alt } = {}) {
    if (!has(id) || manifest[id].type !== "photo") return "";
    const p = index.items[id];
    const largest = p.widths.at(-1), middle = p.widths.find((w) => w >= 800) ?? largest;
    return picture(
      ["avif", "webp"].map((t) => `<source type="image/${t}" srcset="${set(id, p.widths, t)}" sizes="${esc(sizes)}">`).join(""),
      `<img src="${url(`${id}-${middle}.jpg`)}" srcset="${set(id, p.widths, "jpg")}" sizes="${esc(sizes)}" width="${largest}" height="${Math.round((p.height * largest) / p.width)}" alt="${esc(alt ?? manifest[id].alt[lang])}" loading="${loading}" decoding="async"${fetchpriority ? ` fetchpriority="${fetchpriority}"` : ""}>`,
    );
  }

  function figure(id, lang, { cls = "", ...opts } = {}) {
    if (!has(id) || manifest[id].type !== "photo") return "";
    return `<figure class="${["photo", `is-${manifest[id].kind}`, cls].filter(Boolean).join(" ")}">${photo(id, lang, opts)}${caption(id, lang)}</figure>`;
  }

  function video(id, lang, more = "") {
    if (!has(id) || manifest[id].type !== "video") return "";
    const m = manifest[id], v = index.items[id];
    return `<figure class="video is-${m.kind}"><video controls playsinline preload="none" poster="${url(`${id}-poster.webp`)}" width="${v.width}" height="${v.height}" aria-label="${esc(m.alt[lang])}">` +
      `<source src="${url(`${id}.mp4`)}" type="video/mp4"></video>${more ? `<figcaption><p class="tell">${esc(more)}</p><p class="cap">${badge(id, lang)} ${esc(m.caption[lang])}</p></figcaption>` : caption(id, lang)}</figure>`;
  }

  function videoData(lang, id = "video-start") {
    if (!has(id) || manifest[id].type !== "video") return null;
    const m = manifest[id], v = index.items[id], full = (f) => new URL(url(f), cfg.origin).href;
    const s = Math.round(v.duration);
    return {
      "@type": "VideoObject", name: m.name[lang], description: `${kinds[m.kind][lang]}. ${m.caption[lang]}`,
      thumbnailUrl: full(`${id}-poster.jpg`), contentUrl: full(`${id}.mp4`), uploadDate: v.uploadDate,
      duration: `PT${s >= 60 ? `${Math.floor(s / 60)}M` : ""}${s % 60 || s === 0 ? `${s % 60}S` : ""}`,
      width: v.width, height: v.height, inLanguage: lang,
    };
  }

  /** One of our own renders from assets/screens. */
  function screen(name, { alt = "", sizes = "100vw", loading = "lazy", fetchpriority } = {}) {
    const p = index.screens[name];
    if (!p) throw new Error(`No light copy of assets/screens/${name}.png: add it to "extraScreens" in site/media.json and run site/tools/media.py`);
    return picture(
      ["avif", "webp"].map((t) => `<source type="image/${t}" srcset="${set(`screens/${name}`, p.widths, t)}" sizes="${esc(sizes)}">`).join(""),
      `<img src="${url(`screens/${name}.png`)}" width="${p.width}" height="${p.height}" alt="${esc(alt)}" loading="${loading}" decoding="async"${fetchpriority ? ` fetchpriority="${fetchpriority}"` : ""}>`,
    );
  }

  // Only files that belong to something in the index are published.
  const files = [];
  for (const sub of ["", "screens"]) {
    const at = path.join(folder, sub);
    if (!existsSync(at)) continue;
    for (const f of (await readdir(at)).sort()) {
      const name = f.replace(/(-poster|-\d+)?\.(avif|webp|jpg|png|mp4)$/, "");
      if (name === f || !(sub ? index.screens[name] : index.items[name])) continue;
      files.push({ from: path.join(at, f), to: path.posix.join("media", sub, f) });
    }
  }
  const flat = index.items["factory-menu"];
  return { has, photo, figure, video, videoData, badge, screen, files, factoryUrl: flat ? url(`factory-menu-${flat.widths.at(-1)}.webp`) : null };
}
