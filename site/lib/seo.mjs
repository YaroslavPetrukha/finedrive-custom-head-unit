// Head tags, structured data, sitemap.xml and robots.txt.
// Every address is origin + base from config.json, so a custom domain is a change in that file only.

const SITE_NAME = "FineDrive BF300 custom interface";
const LOCALE = { en: "en_US", uk: "uk_UA", ko: "ko_KR" };
const HOME = { en: "", uk: "uk", ko: "ko" };
const CARD = { width: 1200, height: 630 };
const CARD_ALT = {
  en: "Old unit. New look. Two screens: the factory menu, photographed in the car, and the new Home with demo data, drawn on a computer.",
  uk: "Було. Стало. Два екрани: заводське меню, фото з машини, і нова Головна з даними для прикладу, намальована на комп’ютері.",
  ko: "옛 화면. 새 화면. 두 화면: 차에서 찍은 기본 메뉴와 컴퓨터에서 그린 새 홈 화면. 표시된 값은 예시입니다."
};
// The inner pages have cards of their own: site/static/og/<name>.jpg.
const INNER = {
  "how-it-was-made": ["how-it-was-made", "How it was made. The new Home screen of the car unit with demo data, drawn on a computer."],
  "windows-ce-car-head-unit": ["windows-ce", "A Windows CE car unit, still useful. Its new Home screen with demo data, drawn on a computer."],
  "phone-apps-old-car-screen": ["phone-apps", "Phone apps on an old car screen. The new Home screen with demo data, drawn on a computer."],
  "uk/android-magnitola-chy-staryi-ekran": ["android-uk", "Нова магнітола чи старий екран? Нова Головна з даними для прикладу, намальована на комп’ютері."]
};
const inner = (page) => INNER[path(page.slug).replace(/\/$/, "")];
const cardAlt = (page) => (inner(page) || [])[1] || CARD_ALT[page.lang];
// Which film each page shows. A film that is not in the media index gives no VideoObject.
const HOME_FILMS = ["video-start", "video-phone", "film-early-night"];
const FILMS = { "": HOME_FILMS, uk: HOME_FILMS, ko: HOME_FILMS, "how-it-was-made": ["film-factory-start"], "phone-apps-old-car-screen": ["video-phone"] };
const FILMS_FROM = "2026-12-27"; // the owner allowed them on the site that day

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const root = (cfg) => cfg.origin.replace(/\/+$/, "") + "/" + cfg.base.replace(/^\/+|\/+$/g, "").replace(/(.)$/, "$1/");
const path = (slug) => { const s = String(slug || "").replace(/^\/+|\/+$/g, ""); return s ? s + "/" : ""; };
export const pageUrl = (cfg, slug) => root(cfg) + path(slug);
const fileUrl = (cfg, f) => /^https?:/.test(f) ? f : root(cfg) + f.replace(cfg.base, "").replace(/^\/+/, "");
const isHome = (p) => p.group === "A" || p.type === "home";
const homes = (pages) => Object.keys(HOME).filter((l) => pages.some((p) => isHome(p) && p.lang === l));

function alternates(cfg, pages) {
  const list = homes(pages).map((l) => [l, pageUrl(cfg, HOME[l])]);
  return [...list, ["x-default", pageUrl(cfg, "")]];
}

function jsonld(page, { cfg, media }) {
  const url = pageUrl(cfg, page.slug), home = pageUrl(cfg, "");
  const owner = cfg.repo.split("/").slice(0, 4).join("/");
  const author = { "@type": "Person", "@id": owner + "#owner", name: owner.split("/").pop(), url: owner, sameAs: [cfg.telegram] };
  const types = page.schema || [];
  const site = { "@id": home + "#website" };
  const graph = [];

  if (types.includes("WebSite")) graph.push({ "@type": "WebSite", ...site, url: home, name: SITE_NAME, description: page.description, inLanguage: Object.keys(HOME), author: { "@id": author["@id"] } });

  const kind = types.find((t) => t === "Article" || t === "TechArticle");
  if (kind) graph.push({
    "@type": kind, "@id": url + "#article",
    headline: page.h1Text, description: page.description, inLanguage: page.lang,
    url, mainEntityOfPage: url,
    image: { "@type": "ImageObject", url: cardUrl(cfg, page), ...CARD },
    author, publisher: { "@type": "Organization", name: cfg.maker, url: owner }, datePublished: cfg.datePublished || page.dateChecked, dateModified: page.dateChecked,
    isPartOf: { "@type": "WebSite", ...site, url: home, name: SITE_NAME }
  });

  if (types.includes("BreadcrumbList")) graph.push({
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: { en: "Home", uk: "Головна", ko: "홈" }[page.lang], item: pageUrl(cfg, HOME[page.lang]) },
      { "@type": "ListItem", position: 2, name: page.h1Text, item: url }
    ]
  });

  // Only with a real film, and only on the pages that show it.
  for (const filmId of FILMS[path(page.slug).replace(/\/$/, "")] || []) {
    const v = media && media.videoData ? media.videoData(page.lang, filmId) : null;
    if (!v) continue;
    const film = { "@type": "VideoObject", "@id": url + "#" + filmId, inLanguage: page.lang, ...v };
    film.uploadDate = [FILMS_FROM, cfg.datePublished, v.uploadDate].filter(Boolean).sort().pop();
    delete film["@context"];
    if (film.contentUrl) film.contentUrl = fileUrl(cfg, film.contentUrl);
    if (film.thumbnailUrl) film.thumbnailUrl = [].concat(film.thumbnailUrl).map((u) => fileUrl(cfg, u));
    graph.push(film);
  }
  return graph.length ? { "@context": "https://schema.org", "@graph": graph } : null;
}

const cardUrl = (cfg, page) => root(cfg) + "og/" + ((inner(page) || [])[0] || (HOME[page.lang] === undefined ? "en" : page.lang)) + ".jpg";

export function head(page, ctx) {
  const { cfg, pages } = ctx, out = [];
  const meta = (k, v, key = "name") => out.push(`<meta ${key}="${k}" content="${esc(v)}">`);
  const og = (k, v) => meta("og:" + k, v, "property");
  const link = (rel, href, more = "") => out.push(`<link rel="${rel}"${more} href="${esc(href)}">`);
  const lost = page.type === "404", url = pageUrl(cfg, page.slug);

  out.push(`<title>${esc(page.title)}</title>`);
  if (page.description) meta("description", page.description);
  meta("robots", cfg.published && !lost ? "max-image-preview:large" : "noindex");
  if (!lost) {
    link("canonical", url);
    if (isHome(page)) for (const [l, u] of alternates(cfg, pages)) link("alternate", u, ` hreflang="${l}"`);
    og("type", page.type === "home" ? "website" : "article");
    og("site_name", SITE_NAME);
    og("title", page.title);
    og("description", page.description);
    og("url", url);
    og("locale", LOCALE[page.lang]);
    if (isHome(page)) for (const l of homes(pages)) if (l !== page.lang) og("locale:alternate", LOCALE[l]);
    og("image", cardUrl(cfg, page));
    og("image:type", "image/jpeg");
    og("image:width", CARD.width);
    og("image:height", CARD.height);
    og("image:alt", cardAlt(page));
    meta("twitter:card", "summary_large_image");
    meta("twitter:image:alt", cardAlt(page));
  }
  meta("theme-color", "#101418");
  link("icon", cfg.base + "favicon.ico", ' sizes="32x32"');
  link("icon", cfg.base + "favicon.svg", ' type="image/svg+xml"');
  link("apple-touch-icon", cfg.base + "apple-touch-icon.png");
  const data = lost ? null : jsonld(page, ctx);
  if (data) out.push(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`);
  return out.join("\n");
}

export function extras(pages, { cfg }) {
  const shown = pages.filter((p) => p.type !== "404");
  const alt = alternates(cfg, shown).map(([l, u]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(u)}"/>\n`).join("");
  const urls = shown.map((p) => `  <url>\n    <loc>${esc(pageUrl(cfg, p.slug))}</loc>\n    <lastmod>${p.dateChecked}</lastmod>\n${isHome(p) ? alt : ""}  </url>\n`).join("");
  return [
    { path: "sitemap.xml", content: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}</urlset>\n` },
    // Crawling stays open even before publishing: a crawler has to read a page to see its noindex.
    // On a project address crawlers do not read this file; it counts from the day of a custom domain.
    { path: "robots.txt", content: `User-agent: *\nAllow: /\n\nSitemap: ${root(cfg)}sitemap.xml\n` }
  ];
}
