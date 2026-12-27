/* The three home pages. Uses FDDemo from demo/. Words of the page come from the JSON block #t. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var calm = matchMedia("(prefers-reduced-motion:reduce)");
  var T = JSON.parse($("t").textContent);
  var EASE = "cubic-bezier(.45,.05,.25,1)";

  /* ---- 1. hero: the old menu stays for a second, then its eight fields turn over ---- */
  var unit = $("unit"), turn = $("turn"), box = $("tiles"), tiles = box ? [].slice.call(box.children) : [];
  var ORDER = [0, 1, 2, 3, 7, 6, 5, 4];               /* clockwise from the top left */
  var HOLD = 1100, TIME = 320, STEP = 170;            /* TIME < 2 * STEP: never more than two fields in motion */
  var toNew = false, started = false, tick = 0, wait = 0;

  /* the back of a field is its own slice of the finished Home */
  tiles.forEach(function (t) {
    var back = document.createElement("div"); back.className = "new"; back.lang = T.lang;
    var copy = unit.querySelector(".home > .fd").cloneNode(true);
    copy.querySelectorAll("[id]").forEach(function (e) { e.removeAttribute("id"); });
    back.appendChild(copy); t.firstElementChild.appendChild(back);
    t.isNew = false;
  });
  /* the small picture always shows the other one: the old menu, or the new Home once the large screen is turned back */
  var other = $("other");
  if (other) {
    var small = document.createElement("div"); small.className = "small"; small.lang = T.lang;
    small.setAttribute("role", "img"); small.setAttribute("aria-label", T.smallNew);
    small.appendChild(tiles[0].querySelector(".new > .fd").cloneNode(true));
    other.querySelector(".still").appendChild(small);
  }
  function settle() {
    unit.classList.toggle("whole", tiles.every(function (t) { return t.classList.contains("on"); }));
  }
  function turnOne(t) {
    t.isNew = toNew;
    if (t.anim) { t.anim.reverse(); return; }
    var a = "rotateX(0deg)", b = "rotateX(-180deg)";
    t.classList.remove("on"); t.classList.add("busy"); unit.classList.remove("whole");
    t.anim = t.firstElementChild.animate([{ transform: toNew ? a : b }, { transform: toNew ? b : a }], { duration: TIME, easing: EASE, fill: "both" });
    t.anim.onfinish = function () {
      t.classList.toggle("on", t.isNew); t.classList.remove("busy");
      t.anim.cancel(); t.anim = null; settle();
    };
  }
  /* one clock for all fields, so quick presses cannot start a second row of turns */
  function next1() {
    var left = ORDER.map(function (i) { return tiles[i]; }).filter(function (t) { return t.isNew !== toNew; });
    tick = 0;
    if (!left.length) return;
    if (tiles.filter(function (t) { return t.anim; }).length < 2) turnOne(left[0]);
    tick = setTimeout(next1, STEP);
  }
  function say() {
    turn.textContent = toNew ? T.turnBack : T.turnOver;
    unit.setAttribute("aria-label", toNew ? T.unitNew : T.unitOld);
  }
  /* the first turn starts only while the page can be seen */
  function arm() {
    clearTimeout(wait);
    if (!started && !document.hidden) wait = setTimeout(function () { turnAll(true); }, HOLD);
  }
  function turnAll(on) {
    started = true; document.removeEventListener("visibilitychange", arm); toNew = on; clearTimeout(wait); say();
    if (other) { other.classList.toggle("is-after", !on); other.querySelector("img").setAttribute("aria-hidden", !on); }
    if (calm.matches || !tiles[0].animate) {
      clearTimeout(tick); tick = 0;
      tiles.forEach(function (t) { if (t.anim) { t.anim.cancel(); t.anim = null; } t.isNew = on; t.classList.remove("busy"); t.classList.toggle("on", on); });
      settle(); return;
    }
    tiles.forEach(function (t) { if (t.anim && t.isNew !== on) turnOne(t); });
    if (!tick) next1();
  }
  if (tiles.length) (function () {           /* without the factory picture Home is simply there */
    turn.addEventListener("click", function () { turnAll(!toNew); });
    if (calm.matches) turnAll(true);
    else {
      say();
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { if (started) return; document.addEventListener("visibilitychange", arm); arm(); });
    }
    box.classList.add("live");
  })();

  /* ---- the line of the start-up is drawn once, when it comes into view ---- */
  var scale = $("scale");
  if ("IntersectionObserver" in window) {
    var line = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { line.disconnect(); scale.classList.add("seen"); } }, { threshold: .4 });
    line.observe(scale);
  } else scale.classList.add("seen");

  /* ---- 2. language poster and live demo ---- */
  var S = window.FDDemoStrings, KEYS = ["home", "weather", "nav", "music", "car"];
  var PARENT = { list: "music", details: "car", errors: "car", settings: "home", look: "home", sound: "home", clock: "home" };
  var demo = null, lang = T.lang, poster = document.querySelectorAll("[data-lang]"), sections = $("sections"), looks = $("look").querySelectorAll("[data-look]");

  sections.innerHTML = KEYS.map(function (k) { return '<button type="button" data-go="' + k + '" aria-pressed="' + (k === "weather") + '"><span class="slot"><span lang="' + lang + '">' + S[lang][k] + "</span></span></button>"; }).join("");

  function mount() {
    if (!demo) demo = window.FDDemo.mount($("live"), { lang: lang, look: "day", screen: "weather", ui: T.lang, id: "live-", clock: "09:35", onChange: sync });
    return demo;
  }
  function sync(st) {
    var here = PARENT[st.screen] || st.screen;
    sections.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.go === here); });
    looks.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.look === st.look); });
  }
  /* one word leaves upward, the same word in the other language comes from below */
  function swap(slot, text, l) {
    slot.querySelectorAll(".out").forEach(function (o) { o.remove(); });
    var old = slot.firstElementChild, word = document.createElement("span");
    word.lang = l; word.textContent = text; slot.insertBefore(word, old);
    if (calm.matches || !word.animate) { old.remove(); return; }
    old.className = "out"; old.setAttribute("aria-hidden", "true");
    var o = { duration: 320, easing: EASE, fill: "both" };
    word.animate([{ transform: "translateY(100%)" }, { transform: "none" }], o);
    old.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], o).onfinish = function () { old.remove(); };
  }
  function setLang(l) {
    if (l === lang) return;
    lang = l; mount().setLang(l);
    poster.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === l); });
    sections.querySelectorAll("button").forEach(function (b) { swap(b.firstElementChild, S[l][b.dataset.go], l); });
  }
  poster.forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
  sections.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) mount().go(b.dataset.go); });
  looks.forEach(function (b) { b.addEventListener("click", function () { mount().setLook(b.dataset.look); }); });
  $("full").addEventListener("click", function () { mount().full(this); });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); mount(); } }, { rootMargin: "700px" });
    io.observe($("live"));
  } else mount();
})();
