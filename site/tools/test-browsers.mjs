// node site/tools/test-browsers.mjs [FOLDER]   Needs Playwright: PLAYWRIGHT_DIR=/path/to/node_modules/playwright
// Opens every page in Chromium, Firefox and WebKit at four widths and reports everything that is wrong.
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs"; import { regress } from "./regress.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), dir = path.resolve(process.argv[2] || path.join(here, "../dist"));
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_DIR || "playwright");
const base = JSON.parse(fs.readFileSync(path.join(here, "../config.json"))).base;
const PAGES = ["", "how-it-was-made/", "windows-ce-car-head-unit/", "phone-apps-old-car-screen/", "uk/", "uk/android-magnitola-chy-staryi-ekran/", "ko/", "nothing-here/"];
const HOMES = { "": "en", "uk/": "uk", "ko/": "ko" }, WIDTHS = [[320, 640], [390, 844], [768, 1024], [1440, 900]];
const s = await serve(dir, base); let bad = 0, n = 0;
const names = (process.env.BROWSERS || "chromium,firefox,webkit").split(",");
await Promise.all(names.map(async name => {
  const fail = (w, m) => { bad++; console.log(`FAIL ${name} ${w}: ${m}`); };
  let b; try { b = await pw[name].launch(); } catch (e) { console.log(`SKIP ${name}: ${e.message.split("\n")[0]}`); return; }
  for (const [w, h] of process.env.ONLY_REGRESS ? [] : WIDTHS) for (const reduced of w === 390 ? ["no-preference", "reduce"] : ["no-preference"]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced });
    for (const p of PAGES) {
      const t = await c.newPage(), at = `${w}${reduced === "reduce" ? "r" : ""} /${p}`; n++;
      t.on("pageerror", e => fail(at, "script error: " + e.message));
      t.on("console", m => { if (m.type() === "error" && p !== "nothing-here/") fail(at, "console: " + m.text().slice(0, 160)); });
      t.on("request", q => { if (!/^(data|blob):/.test(q.url()) && !q.url().startsWith(s.url)) fail(at, "outside request " + q.url()); });
      t.on("response", q => { if (q.status() >= 400 && p !== "nothing-here/") fail(at, q.status() + " " + q.url()); });
      if (name === "chromium") await t.addInitScript(() => { window.__cls = 0; new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: "layout-shift", buffered: true }); });
      await t.goto(s.url + p, { waitUntil: "load" });
      const H = await t.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += h * .8) { await t.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y); await t.waitForTimeout(40); }
      const r = await t.evaluate(() => {
        const W = document.documentElement.clientWidth, over = [];
        if (document.documentElement.scrollWidth > W) for (const e of document.querySelectorAll("body *")) { const q = e.getBoundingClientRect(); if (q.right > W + 1 && over.length < 3) over.push(e.tagName + "." + (e.className.baseVal ?? e.className)); }
        const dead = [...document.images].filter(i => i.complete && !i.naturalWidth && i.currentSrc).map(i => i.currentSrc);
        return { sw: document.documentElement.scrollWidth, W, over, dead, cls: window.__cls || 0 };
      });
      if (r.sw > r.W) fail(at, `sideways scroll ${r.sw} > ${r.W}: ${r.over}`);
      if (r.dead.length) fail(at, "picture not shown " + r.dead);
      if (r.cls > .001) fail(at, "layout shift " + r.cls.toFixed(4));
      if (p in HOMES && (w === 390 || w === 1440)) {
        if (!(await t.locator("#live .fd-s").count())) fail(at, "demo did not start");
        else {
          const l0 = await t.locator("#live .fd-s").first().getAttribute("lang"); if (l0 !== HOMES[p]) fail(at, "demo language " + l0);
          for (const l of ["uk", "ko", "en"]) {
            const k = t.locator(`.poster [data-lang=${l}]`); await k.focus(); await t.keyboard.press("Enter"); await t.waitForTimeout(60);
            if (await t.locator("#live .fd-s").first().getAttribute("lang") !== l) fail(at, "demo does not switch to " + l);
          }
        }
        // the picture turns by itself once; press only after that, or the two turns cancel out
        await t.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
        await t.waitForSelector("#unit.whole", { timeout: 15000 }).catch(() => fail(at, "the hero never turned to the new Home"));
        const a = await t.locator("#unit").getAttribute("aria-label"); await t.locator("#turn").click(); await t.waitForTimeout(100);
        if (a === await t.locator("#unit").getAttribute("aria-label")) fail(at, "the turn button does nothing");
      }
      if (w === 1440) { /* keyboard: every stop is visible and has an outline */
        await t.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); });
        let seen = 0;
        for (let i = 0; i < 12; i++) {
          await t.keyboard.press("Tab");
          const f = await t.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e); return { t: e.tagName + ":" + (e.textContent || "").trim().slice(0, 25), o: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0 }; });
          if (f) { seen++; if (!f.o) fail(at, "no focus outline on " + f.t); }
        }
        if (!seen && name !== "webkit") fail(at, "Tab reaches nothing");
      }
      await t.close();
    }
    await c.close();
  }
  await regress(b, s.url, name, fail);
  await b.close(); console.log(`${name} done`);
}));
s.close(); console.log(`${n} page views, ${bad} problems`); process.exit(bad ? 1 : 0);
