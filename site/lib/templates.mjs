import { readFileSync } from "node:fs";
import { html as block, inline, esc, plain, typo } from "./markdown.mjs";
import { head } from "./seo.mjs";

const HOME = { en: "", uk: "uk", ko: "ko" }, NAMES = { en: "English", uk: "Українська", ko: "한국어" };
const WEATHER = { en: "Weather", uk: "Погода", ko: "날씨" };
const INNER = ["how-it-was-made", "windows-ce-car-head-unit", "phone-apps-old-car-screen"];
/* Inner pages written in another language than English. They are listed only on pages in that language. */
const OWN = { uk: ["uk/android-magnitola-chy-staryi-ekran"] };
const own = (l) => OWN[l] ?? [];
const isOwn = (s, l) => l === "en" || own(l).includes(s);
const SEEN = { en: /^Seen in the car/, uk: /^Бачив в авто/, ko: /^실제 차에서 확인함/ };
const NOT_YET = { en: /^Not yet seen/, uk: /^Ще не бачив/, ko: /^아직 차에서/ };
const APPS = { en: "The phone's apps on the car screen", uk: "Програми телефону на екрані Captiva", ko: "구형 네비에 휴대폰 앱 화면 띄우기" };
const WIDE = "(min-width:1140px) 1024px, calc(100vw - 48px)";
/* Two in a row in the strip "In the car", never larger than the file. */
const HALF = "(min-width:1100px) 440px, (min-width:700px) 46vw, calc(100vw - 32px)";
const PHOTO = "(min-width:1000px) 60vw, calc(100vw - 32px)";
const DUO = "(min-width:1920px) 890px, (min-width:1000px) 46vw, calc(100vw - 48px)";

/* Short sections of the reading pages that stand side by side: the first of each two. */
const PAIRS = new Set(["Is this Android Auto, CarPlay or Android?", "Why there is no guide to the boot memory", "If you want real Android Auto", "Коли старого екрана може вистачити"]);

/* Sections that other pages link to keep a name of their own. */
const ANCHORS = { "What it is built with": "built-with" };

const FACTS = {
  "how-it-was-made": [["Unit", "FineDrive BF300"], ["Car", "2014 Chevrolet Captiva"], ["System", "Windows Embedded Compact 7"], ["Screen", "1024 x 600"], ["One drive", "24,113 pictures from a phone, 1 dropped"]],
  "windows-ce-car-head-unit": [["Unit", "FineDrive BF300"], ["Car", "2014 Chevrolet Captiva"], ["System", "Windows Embedded Compact 7"], ["Chip", "Telechips TCC892x"], ["Memory", "816 MB for programs"], ["Screen", "1024 x 600"]],
  "phone-apps-old-car-screen": [["Tried on", "one FineDrive BF300"], ["Phone", "Android"], ["Picture", "1024 x 498, sent by the phone"], ["Dock", "102 lines, drawn by the car unit"], ["One drive", "over an hour, 24,113 frames, 1 dropped"], ["Not", "Android Auto or CarPlay"]],
};

// The owner's signature, drawn exactly as on the start screen. Each copy needs its own clip ids.
const SIGN = readFileSync(new URL("../../assets/petrukha-soft.svg", import.meta.url), "utf8").replace(/<\?xml[^>]*>/, "").trim();
const sign = (n) => SIGN.replace(/\b(id="|url\(#)([ps]1)/g, `$1${n}-$2`).replace(' xmlns="http://www.w3.org/2000/svg"', "");

export function makeTemplates({ cfg, strings, media, css, heroHome, fontPreload }) {
  const at = (slug) => cfg.base + (slug ? slug + "/" : "");
  const langAttr = (l, page) => (l === page.lang ? "" : ` lang="${l}"`);

  /* ---------- parts of every page ---------- */
  const document_ = (page, pages, body, { home = false, tail = "" } = {}) => `<!DOCTYPE html>
<html lang="${page.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>document.documentElement.className="js"</script>
${fontPreload(page)}${home && media.factoryUrl ? `<link rel="preload" as="image" href="${media.factoryUrl}" type="image/webp" media="(prefers-reduced-motion:no-preference)" fetchpriority="high">\n` : ""}${head(page, { cfg, pages, media })}
<style>${css[home ? "home" : "inner"]}</style>
</head>
<body class="${home ? "is-home" : "is-inner"}" data-play="${esc(strings[page.lang].play)}">
${typo(body, page.lang)}
${tail}</body>
</html>
`;

  const top = (page, t) => {
    const cur = (s) => (s === page.slug && page.type !== "404" ? ' aria-current="page"' : "");
    return `<header class="top"><a class="name" href="${at(HOME[page.lang])}"${cur(HOME[page.lang])}>${sign("top")}</a>
<nav class="pages" aria-label="${esc(t.nav.pages)}">${own(page.lang).map((s) => `<a href="${at(s)}"${cur(s)}>${esc(t.navShort[s])}</a>`).join("")}${t.navIn ? `<span class="in">${esc(t.navIn)}</span>` : ""}${INNER.map((s) => `<a href="${at(s)}"${cur(s)}${page.lang === "en" ? "" : ' hreflang="en"'}>${esc(t.navShort?.[s] ?? t.nav[s])}</a>`).join("")}</nav>
<nav class="langs" aria-label="${esc(t.nav.langs)}">${Object.keys(HOME).map((l) => `<a href="${at(HOME[l])}" lang="${l}" hreflang="${l}"${cur(HOME[l])}>${NAMES[l]}</a>`).join("")}</nav></header>`;
  };

  const issue = (t) => `${cfg.repo}/issues/new?template=${encodeURIComponent(cfg.issueTemplate)}&title=${encodeURIComponent(t.askTitle)}`;
  const ask = (t) => `<section class="ask" aria-labelledby="h-ask"><h2 id="h-ask">${esc(t.ask)}</h2><div><p class="ways"><a class="go" href="${cfg.telegram}">${esc(t.askTelegram)}</a><a class="btn" href="mailto:${cfg.email}">${cfg.email}</a><a class="btn" href="${esc(issue(t))}">${esc(t.askBtn)}</a></p><p class="cap">${esc(t.askNote)}</p></div></section>`;

  const foot = (page, t) => `<footer><p class="sign"><a href="${cfg.repo.replace(/\/[^/]+$/, "")}" rel="author">${sign("end")}</a></p><div>${t.foot.map((x) => `<p>${esc(x)}</p>`).join("")}</div>
<nav aria-label="${esc(t.all)}"><ul>${["", ...own(page.lang), ...INNER].map((s) => s === "" ? `<li><a href="${at(HOME[page.lang])}">${esc(t.nav[""])}</a></li>` : `<li><a href="${at(s)}"${isOwn(s, page.lang) ? "" : ' hreflang="en"'}>${esc(t.nav[s])}</a></li>`).join("")}</ul>
<ul>${Object.keys(HOME).map((l) => `<li><a href="${at(HOME[l])}" lang="${l}" hreflang="${l}">${NAMES[l]}</a></li>`).join("")}<li><a href="${cfg.telegram}">Telegram</a></li><li><a href="mailto:${cfg.email}">${cfg.email}</a></li><li><a href="${cfg.repo}">GitHub</a></li></ul></nav></footer>`;

  /* ---------- content ---------- */
  const shot = (b, sizes = WIDE) => `<figure class="shot"><div class="bezel">${media.screen(b.name, { alt: b.alt, sizes })}</div>${b.caption ? `<figcaption class="cap">${inline(b.caption, cfg.base)}</figcaption>` : ""}</figure>`;
  const photo = (id, lang) => media.has(id) ? media.figure(id, lang, { sizes: PHOTO, cls: "single" }) : "";

  /** Blocks of one section: text runs in .body, pictures between them at full width. On reading pages tables get the full width too, and two pictures in a row share it. */
  const flow = (list, page, place, special) => {
    let out = "", run = "";
    const flush = () => { if (run) out += `<div class="body">${run}</div>`; run = ""; };
    const wide = page.type !== "home";
    for (let i = 0; i < list.length; i++) {
      const b = list[i], own = special && special(b);
      if (own) { flush(); out += own; }
      else if (wide && b.t === "table") { flush(); out += block(b, { base: cfg.base }); }
      else if (wide && b.t === "img" && list[i + 1]?.t === "img") { flush(); out += `<div class="duo">${shot(b, DUO)}${shot(list[++i], DUO)}</div>`; }
      else if (b.t === "img") { flush(); out += shot(b); }
      else if (b.t === "place") { const h = place(b.id); if (h) { flush(); out += h; } }
      else run += block(b, { base: cfg.base });
    }
    flush();
    return out;
  };

  const seenList = (b, cls) => `<ul class="facts ${cls}${b.items.some((x) => x.startsWith("**")) ? "" : " plain"}">${b.items.map((x) => {
    const m = x.match(/^\*\*(.+?)\*\*\s*(.*)$/);
    return m ? `<li><strong>${inline(cls === "is-seen" ? m[1].replace(/[.:]$/, "") : m[1], cfg.base)}</strong> <span>${inline(m[2].replace(/^,\s*/, ""), cfg.base)}</span></li>` : `<li><span>${inline(x, cfg.base)}</span></li>`;
  }).join("")}</ul>`;

  const section = (s, i, page, place) => {
    const seen = SEEN[page.lang].test(s.title), not = NOT_YET[page.lang].test(s.title);
    const first = { done: false };
    const special = seen || not ? (b) => b.t === "ul" && !first.done && (first.done = true) && seenList(b, seen ? "is-seen" : "is-not") : null;
    const apps = s.title === APPS[page.lang];
    const id = ANCHORS[s.title] ?? `s${i}`;
    return `<section class="sec${seen ? " seen" : not ? " not-yet" : apps ? " apps" : ""}" aria-labelledby="${id}"><h2 id="${id}">${inline(s.title, cfg.base)}</h2>${flow(s.blocks, page, place, special)}${apps && page.type === "home" ? drawing(strings[page.lang]) : ""}</section>`;
  };

  /* ---------- home ---------- */
  const lines = (s, max) => s.split(" ").reduce((a, w) => { const l = a.at(-1); if (l && (l + " " + w).length <= max) a[a.length - 1] = l + " " + w; else a.push(w); return a; }, []);

  /* The same map, video window and dock icons as in the demo (demo/demo.js). */
  const MAP = `<path class="g" d="M0 0h1024v498H0z"/><path class="pk" d="M60 300h250v150H60z"/><path class="r" d="M0 76h1024M0 190h1024M0 304h1024M0 420h1024M46 0v498M210 0v498M376 0v498M546 0v498M712 0v498M880 0v498"/><path class="t" d="M376 498V190h336V0"/><circle class="me" cx="376" cy="410" r="15"/>`;
  const VIDEO = `<svg class="win" x="560" y="24" width="440" height="300" viewBox="0 0 440 300"><rect class="bar" width="440" height="300" rx="14"/><path class="sky" d="M0 56h440v244H0z"/><path class="hill" d="M0 246l90-70 80 60 110-90 90 70 70-36v120H0z"/><path class="x" d="M392 20l18 18M410 20l-18 18"/>`;
  const ICONS = ['<path d="M4 17 18 5l14 12M8 14v16h7v-8h6v8h7V14"/>', '<path d="M18 4 32 32l-14-6-14 6z"/>', '<path d="M12 28V8l19-3v20"/><circle cx="8" cy="28" r="4"/><circle cx="27" cy="25" r="4"/>', '<rect x="8" y="2" width="20" height="32" rx="4"/><path d="M16 28h4"/>', '<path d="M8 15l3-8q1-2 3-2h8q2 0 3 2l3 8M3 19q0-4 5-4h20q5 0 5 4v9H3zM7 28v4M29 28v4M9 21h3M24 21h3"/>'];

  function drawing(t) {
    const dock = `<path class="d" d="M0 498h1024v102H0z"/><rect class="row" x="186" y="508" width="652" height="76" rx="38"/><rect class="on" x="322" y="508" width="120" height="76" rx="38"/><g class="k">${ICONS.map((p, i) => `<g transform="translate(${234 + i * 130} 528)">${p}</g>`).join("")}</g>`;
    const note = lines(t.notYet.replace(" в авто", " в\u00a0авто"), /[\uac00-\ud7a3]/.test(t.notYet) ? 8 : 14).map((l, i) => `<text class="lab" x="28" y="${108 + i * 46}">${esc(l)}</text>`).join("");
    return `<div class="draw">
<figure class="phone"><svg viewBox="0 0 280 586" role="img" aria-label="${esc(t.phoneAlt)}"><rect class="f" x="3" y="3" width="274" height="580" rx="30"/><svg x="24" y="236" width="232" height="113" viewBox="0 0 1024 498">${MAP}${VIDEO}</svg></svg></svg><figcaption class="cap">${esc(t.phone)}</figcaption></figure>
<div class="arrows" aria-hidden="true"><p>${esc(t.picture)} <svg viewBox="0 0 88 20"><path d="M0 10h84M75 2l9 8-9 8"/></svg></p><p><svg viewBox="0 0 88 20"><path d="M88 10H4M13 2l-9 8 9 8"/></svg> ${esc(t.touch)}</p></div>
<figure class="car"><svg viewBox="0 0 1024 600" role="img" aria-label="${esc(t.carAlt)}">${MAP}${dock}<text class="on-map" x="404" y="466">${esc(t.map)}</text>${VIDEO}<text x="28" y="42">${esc(t.video)}</text>${note}</svg></svg><figcaption class="cap">${esc(t.carScreen)}. ${esc(t.drawCap)}</figcaption></figure>
</div>`;
  }

  function strip(page, t) {
    const groups = [
      ["today", t.todayGroup, ["photo-today-home", "photo-today-splash", "video-phone", "photo-today-waze"]],
      ["early", t.earlyGroup, ["film-early-night", "photo-reversing-night", "photo-hand-dock"]],
      ["factory", t.factoryGroup, ["photo-factory-start", "photo-factory-menu", "photo-reversing-day"]],
    ].map(([kind, title, ids]) => {
      const here = ids.filter((id) => media.has(id)), isFilm = (id) => /^(film|video)-/.test(id), film = isFilm(here[0] ?? "");
      const items = here.map((id) => isFilm(id) ? media.video(id, page.lang) : media.figure(id, page.lang, { sizes: HALF })).join("");
      return items && `<div class="group is-${kind}"><h3>${esc(title)}</h3>${kind === "early" ? `<p class="note">${esc(t.carNote)}</p>` : ""}<div class="pair ${film && here.length === 3 ? "has-film" : `n${here.length}`}">${items}</div></div>`;
    }).join("");
    return groups && `<section class="sec incar" aria-labelledby="h-car"><h2 id="h-car">${esc(t.carTitle)}</h2>${groups}</section>`;
  }

  function hero(page, t) {
    const f = media.factoryUrl;
    return `<section class="hero"${f ? ` style="--factory:url(${f})"` : ""} aria-labelledby="h1">
<h1 id="h1"><span class="words2"><span>${esc(t.words[0])}</span> <span>${esc(t.words[1])}</span></span> <span class="sub">${esc(page.h1)}</span></h1>
<div class="bezel unit" id="unit" role="img" aria-label="${esc(t.unitNew)}"><div class="glass"><div class="home">${heroHome[page.lang]}</div>${f ? `<div class="joints"></div><div class="tiles" id="tiles" aria-hidden="true">${'<div class="tile"><div class="card"><div class="old"></div></div></div>'.repeat(8)}</div>` : ""}</div></div>
<p class="cap unit-cap">${f ? t.unitCap : t.unitCapOnly}</p>
<div class="aside"><p class="lead">${esc(t.lead)} <strong>${esc(t.leadLimits)}</strong></p>${f ? `<figure class="before" id="other"><div class="bezel still">${media.photo("factory-menu", page.lang, { sizes: "(min-width:1100px) 236px, 60vw", alt: t.beforeAlt })}</div><figcaption class="cap"><span class="is-old"><b>${esc(t.before)}</b> ${esc(t.beforeCap)}</span><span class="is-new"><b>${esc(t.after)}</b> ${esc(t.afterCap)}</span></figcaption></figure><button class="btn js-only" id="turn" type="button">${esc(t.turnOver)}</button>` : ""}</div>
</section>`;
  }

  const demo = (page, t) => `<section class="words" id="demo" aria-labelledby="h-demo" tabindex="-1">
<h2 id="h-demo">${esc(t.demoTitle)}</h2>
<div class="poster" role="group" aria-label="${esc(t.demoLang)}">${Object.keys(HOME).map((l) => `<button type="button" data-lang="${l}" aria-pressed="${l === page.lang}"><span class="w" lang="${l}">${WEATHER[l]}</span> <span class="cap" lang="${l}">${NAMES[l]}</span></button>`).join("")}</div>
<div class="stage"><div class="screen"><div class="bezel"><div class="fd-host" id="live"><noscript>${media.screen("site-weather", { alt: t.noscriptAlt, sizes: WIDE })}</noscript></div></div>
<p class="cap">${esc(t.demoCap)} <span class="turn-hint">${esc(t.turnHint)}</span><noscript> ${esc(t.noscript)}</noscript></p>
<p class="cap">${esc(t.demoText)}</p></div>
<div class="strip js-only"><div class="keys" id="sections" role="group" aria-label="${esc(t.screens)}"></div><div class="keys" id="look" role="group" aria-label="${esc(t.look)}"><button type="button" data-look="day" aria-pressed="true">${esc(t.day)}</button><button type="button" data-look="night" aria-pressed="false">${esc(t.night)}</button><button type="button" id="full">${esc(t.full)}</button></div></div></div>
</section>`;

  const time = (page, t) => `<section class="time" aria-labelledby="h-time"><h2 id="h-time">${esc(t.timeTitle)}</h2>
<ol class="scale" id="scale"><li class="s0"><span class="lab">${esc(t.power)}</span></li><li class="s5"><span class="fig" aria-hidden="true">5<small>${esc(t.sec)}</small></span><span class="lab">${t.emblem}</span></li><li class="s17"><span class="fig" aria-hidden="true">17<small>${esc(t.sec)}</small></span><span class="lab">${t.first}</span></li><li class="s22"><span class="fig" aria-hidden="true">22<small>${esc(t.sec)}</small></span><span class="lab">${t.homeAt}</span></li></ol>
${media.has("video-start") ? media.video("video-start", page.lang, t.timeText) : ""}</section>`;

  function home(page, pages) {
    const t = strings[page.lang], list = [];
    /* The part about the phone's apps is a section of its own here, with the drawing. */
    for (const s of page.doc.sections) {
      const i = s.blocks.findIndex((b) => b.t === "h3" && b.text === APPS[page.lang]);
      if (i < 0) list.push(s);
      else list.push({ title: s.title, blocks: s.blocks.slice(0, i) }, { title: APPS[page.lang], blocks: s.blocks.slice(i + 1) });
    }
    const place = () => ""; /* every photo has its place in "In the car", the start-up film with the time line */
    const [lead, ...rest] = page.doc.intro;
    const body = `<a class="skip" href="#demo">${esc(t.skipDemo)}</a>
${top(page, t)}
<main>
${hero(page, t)}
${demo(page, t)}
${time(page, t)}
<section class="sec intro"><div class="opening">${block(lead, cfg)}</div>${flow(rest, page, place)}</section>
${list.map((s, i) => section(s, i, page, place) + (SEEN[page.lang].test(s.title) ? "\n" + strip(page, t) : "")).join("\n")}
${ask(t)}
</main>
${foot(page, t)}`;
    const words = { lang: page.lang, turnOver: t.turnOver, turnBack: t.turnBack, unitNew: t.unitNew, unitOld: t.unitOld, smallNew: t.smallNew };
    return document_(page, pages, body, { home: true, tail: `<script type="application/json" id="t">${JSON.stringify(words).replace(/</g, "\\u003c")}</script>\n<script defer src="${cfg.base}${css.script}"></script>\n` });
  }

  /* ---------- inner pages ---------- */
  /* Short facts beside the opening. Each one stands in the text of the same page. */
  const glance = (page) => FACTS[page.slug] ? `<dl class="glance">${FACTS[page.slug].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : "";
  function inner(page, pages) {
    const t = strings[page.lang];
    const first = (...ids) => { for (const id of ids) { const h = photo(id, page.lang); if (h) return h; } return ""; };
    const film = page.slug === "how-it-was-made" && media.has("film-factory-start") ? media.video("film-factory-start", page.lang) : "";
    const place = (id) => ({
      "photo-screen-front": () => { const now = first("photo-today-home", "photo-reversing-night"); return film ? `<div class="duo">${film}${now}</div>` : now; },
      "photo-screen-side": () => first("photo-today-home", "photo-factory-menu"),
      "photo-hand-dock": () => drawing(t),
      "video-phone": () => media.video("video-phone", page.lang),
    })[id]?.() ?? "";
    const body = `<a class="skip" href="#text">${esc(t.skip)}</a>
${top(page, t)}
<main id="text" tabindex="-1">
<nav class="crumbs" aria-label="${esc(t.nav.crumbs)}"><ol><li><a href="${at(HOME[page.lang])}">${esc(t.nav[""])}</a></li><li aria-current="page">${esc(t.nav[page.slug])}</li></ol></nav>
<article>
<h1>${esc(page.h1)}</h1>
<div class="lead-in"><div class="opening">${block(page.doc.intro[0], cfg)}</div>${flow(page.doc.intro.slice(1), page, place)}${glance(page)}</div>
${page.doc.sections.map((s, i, all) => (PAIRS.has(s.title) ? '<div class="two">' : "") + section(s, i, page, place) + (PAIRS.has(all[i - 1]?.title) ? "</div>" : "")).join("\n")}
</article>
<nav class="more" aria-labelledby="h-more"><h2 id="h-more">${esc(t.next)}</h2><ul>${[HOME[page.lang], ...own(page.lang), ...INNER].filter((s) => s !== page.slug && (s || page.lang !== "en")).map((s) => `<li><a href="${at(s)}"${s === HOME[page.lang] || isOwn(s, page.lang) ? "" : ' hreflang="en"'}>${esc(s === HOME[page.lang] || isOwn(s, page.lang) ? pages.find((p) => p.slug === s).h1 : t.nav[s])}</a></li>`).join("")}</ul></nav>
${ask(t)}
</main>
${foot(page, t)}`;
    return document_(page, pages, body, { tail: body.includes("<video") ? `<script defer src="${cfg.base}film.js"></script>\n` : "" });
  }

  function lost(page, pages) {
    const t = strings.en;
    const homes = pages.filter((p) => ["uk", "ko"].includes(p.slug)).map((p) => `<li><a href="${at(p.slug)}" lang="${p.lang}" hreflang="${p.lang}">${esc(p.h1)}</a></li>`).join("");
    const body = `<a class="skip" href="#text">${esc(t.skip)}</a>
${top(page, t)}
<main id="text" tabindex="-1"><article class="lost"><h1>${esc(t.lostTitle)}</h1><p>${esc(t.lostText)}</p><ul>${pages.filter((p) => p.lang === "en").map((p) => `<li><a href="${at(p.slug)}">${esc(p.h1)}</a></li>`).join("")}${homes}</ul></article></main>
${foot(page, t)}`;
    return document_(page, pages, body);
  }
  return { home, inner, lost };
}
export { plain };
