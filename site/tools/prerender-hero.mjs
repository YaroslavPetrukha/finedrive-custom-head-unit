// Draws the Home screen of the first picture once per language and saves it as plain HTML: site/src/hero-{lang}.html.
// Run again after a change in demo/: node site/tools/prerender-hero.mjs   (needs Playwright; the build itself does not)
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
/* A picture, not a control: no buttons, landmarks or headings inside role="img". */
const still = (html) => html.replace(/\n\s*/g, "")
  .replace(/<h3 class="fd-sr".*?<\/h3>/g, "")
  .replace(/<(\/?)(?:h3|nav|button)\b/g, "<$1div")
  .replace(/ (?:type|data-go|data-do|data-ring|data-esc|aria-label)(?:="[^"]*")?(?=[ >/])/g, "")
  .replace(/ aria-current="page"/g, " data-on");
const browser = await chromium.launch();
for (const lang of ["en", "uk", "ko"]) {
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.setContent('<!DOCTYPE html><div id="h" style="width:1024px"></div>');
  await page.addStyleTag({ content: read("demo/demo.css") });
  for (const l of ["en", "uk", "ko"]) await page.addScriptTag({ content: read(`demo/strings/${l}.js`) });
  await page.addScriptTag({ content: read("demo/demo.js") });
  const html = await page.evaluate((lang) => {
    window.FDDemo.mount(document.getElementById("h"), { lang, look: "day", screen: "home", still: true, clock: "09:35" });
    return document.querySelector("#h .fd").outerHTML;
  }, lang);
  fs.writeFileSync(path.join(root, `site/src/hero-${lang}.html`), still(html) + "\n");
  console.log(lang, html.length);
  await page.close();
}
await browser.close();
