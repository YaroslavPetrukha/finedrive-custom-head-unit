// Draws the demo screens shown as pictures: assets/screens/site-home.png, site-music.png, site-weather.png and site-nav-video.png (1024 x 600, demo data).
// Run again after a change in demo/: node site/tools/render-stills.mjs, then python3 site/tools/media.py --screens   (needs Playwright)
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const fonts = read("site/fonts/fonts.css").replace(/url\(["']?([^"')]+)["']?\)/g, (m, u) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, "site/fonts", path.basename(u))).toString("base64")})`);
const browser = await chromium.launch();
for (const [screen, name, look = "day"] of [["home", "site-home"], ["music", "site-music", "night"], ["weather", "site-weather"], ["nav", "site-nav-video"]]) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 600 } });
  await page.setContent('<!DOCTYPE html><body style="margin:0"><div id="h" style="width:1024px"></div>');
  await page.addStyleTag({ content: fonts + read("demo/demo.css") });
  for (const l of ["en", "uk", "ko"]) await page.addScriptTag({ content: read(`demo/strings/${l}.js`) });
  await page.addScriptTag({ content: read("demo/demo.js") });
  await page.evaluate(([screen, look]) => window.FDDemo.mount(document.getElementById("h"), { lang: "uk", look, screen, still: true, clock: "09:35" }), [screen, look]);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(root, `assets/screens/${name}.png`) });
  await page.close();
}
await browser.close();
