// Faults found by the independent tester in December 2026, one check each, so they cannot come back.
// Called by test-browsers.mjs for each browser: regress(browser, address, name, fail).
export async function regress(b, url, name, fail) {
  const open = async (p, o = {}, before) => {
    const { settle, ...ctx } = o, c = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", ...ctx }), t = await c.newPage();
    if (before) await before(t);
    await t.goto(url + p, { waitUntil: "load" });
    return t;
  };
  const demo = async p => { const t = await open(p); await t.locator("#live").scrollIntoViewIfNeeded(); await t.waitForSelector("#live .fd-s"); return t; };
  const screen = t => t.evaluate(() => document.querySelector(".fd:not(.fd-off) .fd-s[data-screen]")?.dataset.screen);
  const focus = t => t.evaluate(() => { const e = document.activeElement; return e.dataset.go || e.dataset.do || e.dataset.track || e.className || e.tagName; });
  const run = async (w, f) => { try { await f(m => fail(w, m)); } catch (e) { fail(w, e.message.split("\n")[0].slice(0, 200)); } };

  for (const [p, sections, close] of [["", "Screens", "Close"], ["uk/", "Екрани", "Закрити"], ["ko/", "화면", "닫기"]]) await run(`demo /${p}`, async bad => {
    const t = await demo(p), live = t.locator("#live"), go = k => t.locator(`#sections [data-go=${k}]`).click();
    for (const k of ["home", "weather", "nav", "music", "car"]) {
      await go(k);
      const r = await t.evaluate(() => { const ids = [...document.querySelectorAll("[id]")].map(e => e.id); return { twice: ids.filter((x, i) => ids.indexOf(x) !== i), h: document.querySelectorAll("button :is(h1,h2,h3,h4)").length }; });
      if (r.twice.length) bad(`${k}: id used twice ${r.twice.slice(0, 3)}`);
      if (r.h) bad(k + ": heading inside a button");
    }
    if (await live.locator(".fd-dock").getAttribute("aria-label") !== sections) bad("dock is called " + await live.locator(".fd-dock").getAttribute("aria-label"));

    /* Back returns to the control that opened the screen */
    await go("home"); await live.locator('.fd-v [data-go="settings"]').click(); await live.locator('[data-go="look"]').click();
    if (await focus(t) !== "home" && !(await focus(t)).includes("fd-back") && await focus(t) !== "settings") bad("focus after opening Look: " + await focus(t));
    await t.keyboard.press("Escape");
    if (await screen(t) !== "settings" || await focus(t) !== "look") bad(`Back from Look: screen ${await screen(t)}, focus ${await focus(t)}`);
    await t.keyboard.press("Escape");
    if (await screen(t) !== "home" || await focus(t) !== "settings") bad(`Back from Settings: screen ${await screen(t)}, focus ${await focus(t)}`);

    /* full screen: Escape goes one step back on an inner screen, then leaves */
    await go("home"); await t.locator("#full").click(); await t.waitForSelector("dialog[open]");
    const d = t.locator("dialog.fd-dlg"), x = d.locator(".fd-x");
    if ((await x.textContent()).trim() !== close) bad("close button says " + await x.textContent());
    if (p === "ko/" && await x.evaluate(e => getComputedStyle(e).fontFamily.includes("FD KR Page")) !== true) bad("close button does not use the Korean font of the page");
    const fit = await d.locator(".fd").evaluate(e => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && r.left >= -1; });
    if (!fit) bad("full screen does not fit the window");
    await d.locator('.fd-v [data-go="settings"]').click(); await t.keyboard.press("Escape"); await t.waitForTimeout(80);
    if (!(await d.count()) || await screen(t) !== "home") bad("Escape on an inner screen: dialog " + await d.count() + ", screen " + await screen(t));
    if (await d.count()) {
      await d.locator('.fd-v [data-go="settings"]').click(); await x.focus(); await t.keyboard.press("Escape"); await t.waitForTimeout(80);
      if (!(await d.count()) || await screen(t) !== "home") bad("Escape from the close button on an inner screen: dialog " + await d.count());
      if (await d.count()) { await t.keyboard.press("Escape"); await t.waitForTimeout(80); if (await d.count()) bad("Escape on Home does not leave full screen"); }
    }
    if (await t.evaluate(() => document.activeElement.id) !== "full") bad("focus does not return to the full screen button");
    await t.context().close();
  });

  await run("start-up labels", async bad => {
    for (const lang of ["", "uk/", "ko/"]) for (const width of [720, 1024, 1440, 1920]) {
      const t = await demo(lang); await t.setViewportSize({ width, height: 900 });
      const gaps = await t.evaluate(() => [".lab", ".fig"].flatMap((q) => [["s0", "s5"], ["s5", "s17"], ["s17", "s22"]].filter(([a]) => document.querySelector(`.${a} ${q}`))
        .map(([a, b]) => [`${a} and ${b} ${q}`, document.querySelector(`.${b} ${q}`).getBoundingClientRect().left - document.querySelector(`.${a} ${q}`).getBoundingClientRect().right])));
      for (const [name, gap] of gaps) if (gap < 12) bad(`/${lang} at ${width}: ${Math.round(gap)} px between ${name}`);
    }
  });

  await run("window drag", async bad => {
    const t = await demo(""); await t.locator("#sections [data-go=nav]").click();
    const w = t.locator("#live .fd-win"), at = () => w.evaluate(e => e.style.transform || e.getAttribute("style")), q = await w.locator(".grip").boundingBox();
    const send = (type, o) => w.evaluate((e, [type, o]) => e.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, button: 0, buttons: 1, ...o })), [type, o]).catch(() => {});
    const X = q.x + q.width / 2, Y = q.y + q.height / 2, a = await at();
    await t.mouse.move(X, Y); await t.mouse.down({ button: "right" }); await t.mouse.move(X - 60, Y + 20); await t.mouse.up({ button: "right" });
    if (await at() !== a) bad("the right button drags the window");
    await t.keyboard.press("Escape").catch(() => {});
    /* Firefox numbers the mouse 0, the others 1 */
    await w.evaluate(e => e.addEventListener("pointerdown", p => { window.mouseId = p.pointerId; }));
    await t.mouse.move(X, Y); await t.mouse.down(); await t.mouse.move(X - 60, Y + 20);
    const c = await at(); if (c === a) bad("the left button does not drag the window");
    await send("pointermove", { pointerId: 77, isPrimary: false, clientX: X - 200, clientY: Y + 80 }); if (await at() !== c) bad("a second finger moves the window");
    await send("lostpointercapture", { pointerId: await t.evaluate(() => window.mouseId) }); await t.mouse.move(X - 120, Y + 40);
    if (await at() !== c) bad("the window still follows after the pointer was lost");
    await t.mouse.up(); await t.context().close();
  });

  await run("end of a track", async bad => {
    /* 3 minutes in a moment: the one-second timer of the demo is called by hand */
    const t = await open("", {}, t => t.addInitScript(() => { const real = window.setInterval; window.__sec = []; window.setInterval = (f, ms) => ms === 1000 ? (window.__sec.push(f), 0) : real(f, ms); }));
    await t.locator("#live").scrollIntoViewIfNeeded(); await t.waitForSelector("#live .fd-s"); await t.waitForTimeout(100);
    const play = () => t.evaluate(() => { for (let i = 0; i < 125; i++) window.__sec.forEach(f => f()); });
    await t.locator("#sections [data-go=music]").click(); const name = t.locator("#live .fd-track b"), one = await name.textContent();
    await t.locator('#live [data-do="next"]').focus(); await play();
    if (await name.textContent() === one) bad("the track did not change");
    if (await focus(t) !== "next") bad("focus jumps to " + await focus(t));
    await t.locator('#live [data-go="list"]').click(); const cur = () => t.locator('#live [data-track][aria-current="true"]').getAttribute("data-track"), i = await cur();
    await t.evaluate(() => { for (let i = 0; i < 185; i++) window.__sec.forEach(f => f()); });
    if (await cur() === i) bad("the list still marks the old track");
    await t.context().close();
  });

  for (const p of ["", "uk/", "ko/"]) await run(`no JavaScript /${p}`, async bad => {
    const t = await open(p, { javaScriptEnabled: false });
    for (const q of ["#turn", ".strip", "#sections"]) { const r = await t.locator(q).boundingBox(); if (r && r.height > 1) bad(`${q} leaves an empty hole of ${Math.round(r.height)} px`); }
    for (const k of await t.locator("button").all()) if (await k.isVisible()) bad("dead button " + (await k.textContent()).trim().slice(0, 30));
    if (!(await t.locator("#live noscript picture, #live picture").count())) bad("no picture in place of the demo");
    await t.context().close();
  });

  for (const how of ["slow", "refused"]) await run("film " + how, async bad => {
    const errors = [], t = await open("how-it-was-made/", {}, async t => { t.on("pageerror", e => errors.push(e.message)); await t.addInitScript(how => { HTMLMediaElement.prototype.play = () => how === "slow" ? new Promise(() => {}) : Promise.reject(new DOMException("no", "NotAllowedError")); }, how); });
    await t.locator(".film .play").first().click(); await t.waitForTimeout(100);
    const r = await t.evaluate(() => { const f = document.querySelector(".film"), v = f.querySelector("video"); return { b: !!f.querySelector(".play"), c: v.controls, f: document.activeElement === v }; });
    if (r.b) bad("the button stays over the film"); if (!r.c) bad("no controls"); if (!r.f) bad("focus is not on the film"); if (errors.length) bad("error " + errors[0]);
    await t.context().close();
  });

  await run("widths", async bad => {
    for (const p of ["", "uk/", "ko/"]) for (const [w, h] of [[1100, 870], [1115, 900], [1130, 1000], [1200, 1200], [1920, 1080], [2560, 1440], [3840, 2160]]) {
      const t = await open(p, { viewport: { width: w, height: h } });
      const r = await t.evaluate(() => { const box = q => [...document.querySelectorAll(q)].map(e => e.getBoundingClientRect()); const m = box("main > section > *, .top > *, footer > *").filter(r => r.width); return { sw: document.documentElement.scrollWidth, W: document.documentElement.clientWidth, span: Math.max(...m.map(r => r.right)) - Math.min(...m.map(r => r.left)) }; });
      if (r.sw > r.W) bad(`/${p} ${w}x${h} scrolls sideways, ${r.sw}`);
      if (w > 2000 && r.span > 1900) bad(`/${p} ${w} px: the page is ${Math.round(r.span)} px wide`);
      await t.context().close();
    }
    const t = await open("uk/", { viewport: { width: 320, height: 640 } }); await t.addStyleTag({ content: "html{font-size:200%}.strip button{font-size:28px!important}" });
    const cut = await t.evaluate(() => [...document.querySelectorAll(".slot")].filter(e => e.scrollHeight > e.clientHeight + 2).length); if (cut) bad(cut + " section names cut off with large letters");
    await t.context().close();
  });

  /* Reading pages use the whole width: the comparison table, and every row of the page. */
  await run("full width", async bad => {
    for (const p of ["how-it-was-made/", "windows-ce-car-head-unit/", "phone-apps-old-car-screen/", "uk/android-magnitola-chy-staryi-ekran/"]) {
      for (const [w, h] of [[320, 640], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440]]) {
        const t = await open(p, { viewport: { width: w, height: h } });
        const r = await t.evaluate(() => {
          const a = document.querySelector("article").getBoundingClientRect();
          const part = e => { const k = [...e.children].map(x => x.getBoundingClientRect()).filter(x => x.width); return (Math.max(...k.map(x => x.right)) - a.left) / a.width; };
          return { sw: document.documentElement.scrollWidth, W: document.documentElement.clientWidth,
            tables: [...document.querySelectorAll("article table")].map(e => e.getBoundingClientRect().width / a.width),
            rows: [...document.querySelectorAll("article .sec, article .lead-in")].filter(e => !e.closest(".two")).map(e => [e.querySelector("h2")?.textContent ?? "opening", part(e)]) };
        });
        if (r.sw > r.W) bad(`/${p} ${w} px scrolls sideways, ${r.sw}`);
        if (w > 1000) {
          for (const x of r.tables) if (x < .9) bad(`/${p} ${w} px: a table fills only ${Math.round(x * 100)} %`);
          for (const [n, x] of r.rows) if (x < .9) bad(`/${p} ${w} px: "${n}" fills only ${Math.round(x * 100)} %`);
        }
        await t.context().close();
      }
    }
  });

  for (const p of ["", "uk/", "ko/"]) await run(`small picture /${p}`, async bad => {
    const t = await open(p), says = () => t.locator("#other").evaluate(e => { const s = e.querySelector(".small"), i = e.querySelector("img"); return e.classList.contains("is-after") ? "new:" + (s.getAttribute("role") === "img" ? s.getAttribute("aria-label") : "") + (i.closest("[aria-hidden=true]") ? "" : "+old") : "old:" + (i.closest("[aria-hidden=true]") ? "" : i.alt); });
    const a = await says(); await t.locator("#turn").click(); const c = await says();
    if (!/^old:.+/.test(a)) bad("before the turn it says " + a); if (!/^new:.+/.test(c) || c.endsWith("+old")) bad("after the turn it says " + c.slice(0, 60));
    await t.context().close();
  });
}
