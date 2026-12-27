// Draws the social cards (site/static/og/*.jpg), favicon.ico and apple-touch-icon.png.
// Run by hand after a change: node site/tools/cards.mjs <folder with the full font files>
// Fonts expected there: Unbounded[wght].ttf, Manrope[wght].ttf, NotoSansKR[wght].ttf (all SIL OFL).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = fileURLToPath(new URL("../../", import.meta.url)), out = join(root, "site/static");
const fonts = resolve(process.argv[2] || "fonts");
const data = (f, type) => `data:${type};base64,${readFileSync(f).toString("base64")}`;
const face = (name, file) => `@font-face{font-family:${name};font-weight:200 900;src:url(${data(join(fonts, file), "font/ttf")})}`;
// Before: the real factory menu, photographed in the car. After: our own render of today's interface.
const before = data(join(root, "assets/car/factory-menu-flat.jpg"), "image/jpeg");
const after = data(join(root, "assets/screens/day-home.png"), "image/png");

const sign = data(join(root, "assets/petrukha-soft.svg"), "image/svg+xml");

const CARDS = {
  en: { hero: ["Old unit.", "New look."], sub: "FineDrive BF300 in a Chevrolet Captiva", note: "Top: the factory menu, photographed in the car.<br>Bottom: the new Home, demo data, drawn on a computer." },
  uk: { hero: ["Було.", "Стало."], sub: "FineDrive BF300 у Chevrolet Captiva", note: "Угорі: заводське меню, фото з машини.<br>Унизу: нова Головна, дані для прикладу, намальовано на комп’ютері." },
  ko: { hero: ["옛 화면.", "새 화면."], sub: "쉐보레 캡티바의 파인드라이브 BF300", note: "위: 차에서 찍은 기본 메뉴<br>아래: 컴퓨터에서 그린 새 홈 화면, 표시된 값은 예시" }
};
const DEMO = { en: "The new Home, demo data, drawn on a computer.", uk: "Нова Головна, дані для прикладу, намальовано на комп’ютері." };
// The inner pages: one screen, their own words.
const INNER = {
  "how-it-was-made": { lang: "en", size: 74, hero: ["How it", "was made."], sub: "FineDrive BF300, step by step", note: DEMO.en },
  "windows-ce": { lang: "en", size: 58, hero: ["Windows CE", "in the car."], sub: "What an old unit can still do", note: DEMO.en },
  "phone-apps": { lang: "en", size: 62, hero: ["Phone apps,", "old screen."], sub: "Without Android Auto", note: DEMO.en },
  "android-uk": { lang: "uk", size: 50, hero: ["Нова магнітола", "чи старий екран?"], sub: "Що вибрати", note: DEMO.uk }
};
const SIZE = { en: 82, uk: 58, ko: 92 };

const html = (lang, c) => `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
${face("U", "Unbounded[wght].ttf")}${face("M", "Manrope[wght].ttf")}${face("K", "NotoSansKR[wght].ttf")}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#101418;color:#e8ebf0;font:500 25px/1.4 M,K;position:relative}
.t{position:absolute;left:64px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;z-index:1}
h1{font:400 ${c.size || SIZE[lang]}px/1.14 U,K;letter-spacing:-.03em;white-space:nowrap}
html[lang=ko] h1{font:500 ${SIZE[lang]}px/1.2 K}
h1 span{display:block}h1 span+span{color:#5bd6e6}
.sub{margin-top:30px}
.sign{position:absolute;left:64px;top:50px;width:290px}
.note{position:absolute;left:64px;bottom:44px;width:560px;font-size:18px;word-break:keep-all;color:#9aa3a6}
.s{position:absolute;border-radius:20px;padding:10px;background:#2a3238}
.s img{display:block;width:100%;border-radius:11px}
.b{right:36px;top:43px;width:430px}
.a{right:36px;top:327px;width:430px}
.one{right:-190px;top:120px;width:690px}
</style><img class="sign" src="${sign}" alt=""><div class="t"><h1><span>${c.hero[0]}</span><span>${c.hero[1]}</span></h1><p class="sub">${c.sub}</p></div>
${c.size ? "" : `<div class="s b"><img src="${before}" alt=""></div>`}<div class="s ${c.size ? "one" : "a"}"><img src="${after}" alt=""></div><p class="note">${c.note}</p></html>`;

mkdirSync(join(out, "og"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, c] of Object.entries({ ...CARDS, ...INNER })) {
  await page.setContent(html(c.lang || name, c));
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => [document.querySelector(".t").getBoundingClientRect().right, document.querySelector(".s").getBoundingClientRect().left]);
  console.log(name, "text ends at", Math.round(r[0]), "screen starts at", r[1]);
  await page.screenshot({ path: join(out, `og/${name}.jpg`), type: "jpeg", quality: 88 });
}

// Icons. The touch icon has square corners, because phones round it themselves.
const svg = readFileSync(join(out, "favicon.svg"), "utf8");
const icon = async (px, source) => {
  await page.setViewportSize({ width: px, height: px });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${px}px;height:${px}px}</style>${source}`);
  return page.screenshot({ omitBackground: true });
};
writeFileSync(join(out, "apple-touch-icon.png"), await icon(180, svg.replace('rx="14"', 'rx="0"')));
const png = await icon(32, svg), h = Buffer.alloc(22);
h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 32; h[7] = 32;
h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
writeFileSync(join(out, "favicon.ico"), Buffer.concat([h, png]));
await browser.close();
