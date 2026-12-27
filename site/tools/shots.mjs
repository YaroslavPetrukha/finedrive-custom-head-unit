// node site/tools/shots.mjs [FOLDER] [OUT, ./shots] [SCALE]   Full-page screenshots at 390, 768 and 1440 px.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), dir = path.resolve(process.argv[2] || path.join(here, "../dist")), out = path.resolve(process.argv[3] || "shots"), scale = +process.argv[4] || 1;
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || "playwright");
const base = JSON.parse(fs.readFileSync(path.join(here, "../config.json"))).base;
const P = { home: "", how: "how-it-was-made/", "windows-ce": "windows-ce-car-head-unit/", "phone-apps": "phone-apps-old-car-screen/", uk: "uk/", "uk-android": "uk/android-magnitola-chy-staryi-ekran/", ko: "ko/", 404: "nothing-here/" };
fs.mkdirSync(out, { recursive: true });
const s = await serve(dir, base), b = await chromium.launch();
await Promise.all([[390, 844], [768, 1024], [1440, 900]].map(async ([w, h]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  for (const [k, u] of Object.entries(P)) {
    const t = await c.newPage(); await t.goto(s.url + u); await t.waitForTimeout(3600);
    const H = await t.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += h) { await t.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y); await t.waitForTimeout(60); }
    await t.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await t.waitForTimeout(250);
    await t.screenshot({ path: path.join(out, `${k}-first-${w}.jpg`), type: "jpeg", quality: 82 });
    await t.screenshot({ path: path.join(out, `${k}-${w}.jpg`), type: "jpeg", quality: 78, fullPage: true });
    await t.close();
  }
}));
await b.close(); s.close();
