/* Live demo of the interface: plain JavaScript, no dependencies, no network.
   FDDemo.mount(host, {lang, look, screen, controls, sections, langs, ui, clock, still, onChange}) -> {setLang, setLook, go, state}
   FDDemo.factory(host) -> neutral stand-in for the factory menu. */
(function () {
  "use strict";
  var S = window.FDDemoStrings, NS = "http://www.w3.org/2000/svg";
  var UI = {
    en: { label: "Live demo of the interface", lang: "Interface language", sections: "Screens", look: "Look", day: "Day", night: "Night", full: "Full screen", close: "Close" },
    uk: { label: "Живе демо інтерфейсу", lang: "Мова інтерфейсу", sections: "Екрани", look: "Вигляд", day: "День", night: "Ніч", full: "На весь екран", close: "Закрити" },
    ko: { label: "인터페이스 라이브 데모", lang: "인터페이스 언어", sections: "화면", look: "화면 모드", day: "주간", night: "야간", full: "전체 화면", close: "닫기" }
  };
  function svg(vb, body, cls) { return '<svg xmlns="' + NS + '" viewBox="' + vb + '" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : "") + ">" + body + "</svg>"; }
  var I = {
    home: svg("0 0 36 36", '<path d="M4 17 18 5l14 12M8 14v16h7v-8h6v8h7V14"/>'),
    nav: svg("0 0 36 36", '<path d="M18 4 32 32l-14-6-14 6z"/>'),
    music: svg("0 0 36 36", '<path d="M12 28V8l19-3v20"/><circle cx="8" cy="28" r="4"/><circle cx="27" cy="25" r="4"/>'),
    phone: svg("0 0 36 36", '<rect x="8" y="2" width="20" height="32" rx="4"/><path d="M16 28h4"/>'),
    car: svg("0 0 36 36", '<path d="M8 15l3-8q1-2 3-2h8q2 0 3 2l3 8M3 19q0-4 5-4h20q5 0 5 4v9H3zM7 28v4M29 28v4M9 21h3M24 21h3"/>'),
    back: svg("0 0 20 32", '<path d="M16 3 3 16l13 13"/>'),
    chev: svg("0 0 16 28", '<path d="M2 2l12 12L2 26"/>', "fd-chev"),
    warn: svg("0 0 32 32", '<circle cx="16" cy="16" r="14"/><path d="M16 8v10M16 23.5v.1"/>'),
    gear: svg("0 0 38 38", '<circle cx="19" cy="19" r="5.5"/><path d="M16 2h6l1 5 4 2 5-2 3 5-4 4v5l4 4-3 5-5-2-4 2-1 5h-6l-1-5-4-2-5 2-3-5 4-4v-5l-4-4 3-5 5 2 4-2z"/>'),
    snow: svg("0 0 28 28", '<path d="M14 2v24M4 8l20 12M24 8 4 20M10 4l4 4 4-4M10 24l4-4 4 4"/>'),
    prev: svg("0 0 36 36", '<path d="M3 3v30" fill="none"/><path d="M32 4v28L10 18z" stroke="none"/>'),
    next: svg("0 0 36 36", '<path d="M33 3v30" fill="none"/><path d="M4 4v28l22-14z" stroke="none"/>'),
    play: svg("0 0 36 36", '<path d="M10 4v28l22-14z" stroke="none"/>'),
    pause: svg("0 0 36 36", '<path d="M5 2h9v32H5zM22 2h9v32h-9z" stroke="none"/>'),
    close: svg("0 0 26 26", '<path d="M4 4l18 18M22 4 4 22"/>'),
    pip: svg("0 0 38 38", '<path d="M14 31H8q-4 0-4-4V11q0-4 4-4h22q4 0 4 4v4"/><rect x="19" y="20" width="16" height="12" rx="2"/>')
  };
  var CAR = '<g transform="translate(594 309)"><path fill="#07090c" d="M2 41V25l4-5Q14 7 24 4q18-5 40-2 10 1 22 10 24 2 34 6 6 3 7 9v11l-5 4H8z"/><path fill="#1a2126" d="M14 18Q20 9 28 7l12-1v11zM44 6q14-2 22 1 8 3 14 9l-36 1z"/><circle cx="28" cy="42" r="10" fill="#07090c"/><circle cx="104" cy="38" r="10" fill="#07090c"/><circle cx="28" cy="42" r="5" fill="#1d252a"/><circle cx="104" cy="38" r="5" fill="#1d252a"/></g>';
  function sky(id) {
    return '<div class="fd-sky">' + svg("0 0 1024 600", '<defs><linearGradient id="' + id + 'a" x2="0" y2="1"><stop stop-color="#1b2226"/><stop offset=".6" stop-color="#2d383c"/><stop offset="1" stop-color="#222b2f"/></linearGradient><radialGradient id="' + id + 'b"><stop stop-color="#3a4648" stop-opacity=".7"/><stop offset="1" stop-color="#3a4648" stop-opacity="0"/></radialGradient><radialGradient id="' + id + 'c"><stop stop-color="#0f1417" stop-opacity=".55"/><stop offset="1" stop-color="#0f1417" stop-opacity="0"/></radialGradient></defs>' +
      '<path fill="url(#' + id + 'a)" d="M0 0h1024v380H0z"/><g fill="url(#' + id + 'c)"><ellipse cx="180" cy="40" rx="380" ry="62"/><ellipse cx="760" cy="96" rx="420" ry="40"/><ellipse cx="420" cy="180" rx="520" ry="30"/></g><g fill="url(#' + id + 'b)"><ellipse cx="640" cy="40" rx="260" ry="46"/><ellipse cx="260" cy="290" rx="380" ry="90"/><ellipse cx="860" cy="210" rx="280" ry="26"/></g>' +
      '<path fill="#28323a" d="M0 308q60 16 120 30t110-8l80 10q80-14 150-24 60-8 130-2l90 14q90-8 150-20 70-8 130 14l64 22v50H0z"/><path fill="#1f282c" d="M0 345q120 0 200-12 50-12 80-28 26-10 54 0 40 18 80 34 60 10 160 8 200-4 300-22 90-4 150 24v60H0z"/><path fill="#101418" d="M0 366q160-6 300-12 180 4 280 10 120-6 200-16 120-6 244 0v252H0z"/>' + CAR) + "</div>";
  }
  var MAP = svg("0 0 1024 498", '<path fill="#33463d" d="M60 300h250v150H60z"/><path stroke="#46525a" stroke-width="14" fill="none" d="M0 76h1024M0 190h1024M0 304h1024M0 420h1024M46 0v498M210 0v498M376 0v498M546 0v498M712 0v498M880 0v498"/><path stroke="#5bd6e6" stroke-width="13" fill="none" stroke-linejoin="round" d="M376 498V190h336V0"/><circle cx="376" cy="410" r="15" fill="#e6eaef"/>');
  var VIDEO = svg("0 0 440 244", '<path fill="#39444c" d="M0 0h440v244H0z"/><circle cx="310" cy="84" r="26" fill="#a3acaf"/><path fill="#273037" d="M0 190 90 120l80 60 110-90 90 70 70-36v120H0z"/>');
  var EQ = [[0, 0, 0, 0, 0], [92, 52, 0, -10, -10], [-46, 10, 70, 58, 6]], HZ = ["60", "250", "1k", "3.5k", "10k"];
  var WX = [2, 1, 1, 0, -1, -1, -2], uid = 0;
  function deg(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n) + "°"; }
  function two(n) { return (n < 10 ? "0" : "") + n; }

  function mount(host, o) {
    o = o || {};
    var id = o.id || "fd" + (++uid), ui = UI[o.ui || "en"], subs = [];
    var st = { lang: o.lang || "en", look: o.look || "day", screen: o.screen || "home", track: 0, pos: .4, playing: !o.still, eq: 0, win: true, x: 0, y: 0 };
    var root = document.createElement("div"), s = document.createElement("div"), v = document.createElement("div"), dock = document.createElement("nav");
    root.className = "fd"; s.className = "fd-s"; v.className = "fd-v"; dock.className = "fd-dock";
    s.appendChild(v); s.appendChild(dock); root.appendChild(s);
    host.classList.add("fd-host"); host.textContent = ""; host.appendChild(root);
    if (o.still) { root.classList.add("fd-off"); root.setAttribute("aria-hidden", "true"); root.inert = true; }
    else { root.setAttribute("role", "region"); root.setAttribute("aria-label", ui.label); }
    var TABS = ["home", "nav", "music", "phone", "car"];
    dock.innerHTML = TABS.map(function (k) { return '<button type="button" data-go="' + k + '">' + I[k] + "<span></span>" + (k === "car" ? "<i></i>" : "") + "</button>"; }).join("");
    function t() { return S[st.lang]; }
    function now() { return o.clock ? new Date("2026-12-27T" + o.clock) : new Date(); }
    function hm() { var d = now(); return two(d.getHours()) + ":" + two(d.getMinutes()); }
    function date() {
      try { return new Intl.DateTimeFormat(t().locale, { weekday: "short", day: "numeric", month: "long" }).format(now()).replace(/^./, function (c) { return c.toUpperCase(); }); }
      catch (e) { return ""; }
    }
    function time() { return '<span class="fd-t" data-time>' + hm() + "</span>"; }
    function head(title, to) { return '<h3 class="fd-h"><button type="button" class="fd-back" data-go="' + to + '" data-esc aria-label="' + t().back + ". " + title + '">' + I.back + "<span>" + title + "</span></button></h3>" + time(); }
    function player() {
      var x = t();
      return '<div class="fd-pl"><button type="button" data-do="prev" aria-label="' + x.prev + '">' + I.prev + '</button><button type="button" class="pp" data-do="play" aria-label="' + (st.playing ? x.pause : x.play) + '">' +
        svg("0 0 88 88", '<circle cx="44" cy="44" r="42"/><circle cx="44" cy="44" r="42" stroke-dasharray="' + (st.pos * 263.9).toFixed(1) + ' 263.9" stroke-linecap="butt" data-ring/>', "ring") +
        '<span data-pp>' + (st.playing || o.still ? I.pause : I.play) + '</span></button><button type="button" data-do="next" aria-label="' + x.next + '">' + I.next + "</button></div>";
    }
    function track(c) { var k = t().tracks[st.track]; return '<div class="fd-track ' + c + '"><b>' + k[0] + '</b><span class="mu">' + k[1] + "</span></div>"; }
    function rows(a) { return '<ul class="fd-list rows">' + a.map(function (r) { return "<li>" + r[0] + ' <span class="mu">' + r[1] + "</span></li>"; }).join("") + "</ul>"; }
    var V = {
      home: function (x) {
        return sky(id) + '<h3 class="fd-sr" style="clip-path:inset(50%);width:1px;height:1px;overflow:hidden">' + x.home + '</h3><div class="big fd-clock" data-time>' + hm() + '</div><div class="fd-date mu"><span>' + date() + '</span><button type="button" class="fd-wx" data-go="weather" aria-label="' + x.weather + ' +2°">' + I.snow + '+2°</button></div><div class="fd-spd"><span class="big">0</span><span class="mu">' + x.speed + '</span></div><button type="button" class="fd-gear" data-go="settings" aria-label="' + x.settings + '">' + I.gear + "</button>" + track("s") + player();
      },
      weather: function (x) {
        var h = now().getHours(), g = "", p = [];
        WX.forEach(function (n, i) {
          var X = 99 + i * 137.6, Y = 64 + (2 - n) * 8; p.push([X, Y]);
          g += '<circle cx="' + X + '" cy="' + Y + '" r="5"/><text x="' + X + '" y="' + (Y - 21) + '">' + deg(n) + '</text><text class="h" x="' + X + '" y="157">' + two((h + 1 + i) % 24) + ":00</text>";
        });
        var d = "M" + p[0].join(" ");
        for (var i = 1; i < p.length; i++) { var m = (p[i][0] + p[i - 1][0]) / 2; d += "C" + m + " " + p[i - 1][1] + " " + m + " " + p[i][1] + " " + p[i].join(" "); }
        return head(x.weather, "home") + '<div class="big fd-temp">+2°</div><div class="fd-wl mu">' + x.cloudy + '</div><div class="fd-wr">' + x.snowFrom.replace("{n}", two((h + 3) % 24) + ":00") + '</div><div class="fd-graph">' + '<svg viewBox="0 0 1024 180" role="img" aria-label="' + x.weather + ": " + WX.map(function (n, i) { return two((h + 1 + i) % 24) + ":00 " + deg(n); }).join(", ") + '"><path d="' + d + '"/>' + g + "</svg></div>";
      },
      music: function (x) { return '<h3 class="fd-sr" style="clip-path:inset(50%);width:1px;height:1px;overflow:hidden">' + x.music + "</h3>" + track("l") + time() + '<button type="button" data-go="list" style="left:calc(42*var(--u));top:calc(386*var(--u));height:calc(72*var(--u));padding:0 calc(16*var(--u));font-size:calc(42*var(--u))">' + x.list + "</button>" + player(); },
      list: function (x) { return head(x.list, "music") + '<ul class="fd-list">' + x.tracks.map(function (k, i) { return '<li><button type="button" data-track="' + i + '"' + (i === st.track ? ' aria-current="true"' : "") + "><span>" + k[0] + "</span> <small>" + k[1] + "</small></button></li>"; }).join("") + "</ul>"; },
      car: function (x) {
        return '<h3 class="fd-sr" style="clip-path:inset(50%);width:1px;height:1px;overflow:hidden">' + x.car + '</h3><button type="button" class="fd-warn" data-go="errors">' + I.warn + x.errors + I.chev + "</button>" + time() + '<div class="big fd-hot">88°</div><div class="fd-hotl mu">' + x.engineTemp + '</div><ul class="fd-side"><li>' + x.gearbox + " <b>64°</b></li><li>" + x.battery + " <span><b>14" + x.decimal + "3</b> " + x.volt + "</span></li><li>" + x.fuel + " <span><b>30</b> " + x.litre + '</span></li><li><button type="button" data-go="details">' + x.details + I.chev + '</button></li></ul><div class="fd-soot">' + x.soot + " <b>35 %</b></div>";
      },
      details: function (x) { return head(x.details, "car") + '<ul class="fd-list two">' + x.detailRows.map(function (r) { return "<li>" + r[0] + " <b>" + r[1] + "</b></li>"; }).join("") + "</ul>"; },
      errors: function (x) { return head(x.errorsTitle, "car") + '<ul class="fd-list fd-err">' + x.errorList.map(function (r) { return "<li>" + r[0] + "<small>" + r[1] + "</small></li>"; }).join("") + "</ul>"; },
      phone: function (x) { return '<h3 style="left:calc(58*var(--u));top:calc(32*var(--u))">' + x.phone + "</h3>" + time() + rows(x.phoneRows); },
      nav: function (x) {
        return '<h3 class="fd-sr" style="clip-path:inset(50%);width:1px;height:1px;overflow:hidden">' + x.nav + '</h3><div class="fd-map"><span role="img" aria-label="' + x.map + '" style="position:absolute;inset:0">' + MAP + "</span>" +
          (st.win ? '<div class="fd-win" tabindex="0" role="group" aria-label="' + x.moveWindow + '" style="' + pos() + '"><span class="grip"></span>' + VIDEO + '<button type="button" data-do="win" aria-label="' + x.closeWindow + '">' + I.close + "</button></div>" : "") +
          '</div><button type="button" class="fd-pip" data-do="win" aria-expanded="' + st.win + '" aria-label="' + (st.win ? x.closeWindow : x.openWindow) + '">' + I.pip + "</button>";
      },
      settings: function (x) { return head(x.settings, "home") + '<ul class="fd-list">' + ["look", "sound", "clock"].map(function (k) { return '<li><button type="button" data-go="' + k + '">' + x[k] + "</button></li>"; }).join("") + "</ul>"; },
      look: function (x) { return head(x.look, "settings") + '<ul class="fd-list">' + ["day", "night"].map(function (k) { return '<li><button type="button" data-look-set="' + k + '" aria-pressed="' + (st.look === k) + '">' + x[k] + "</button></li>"; }).join("") + "</ul>"; },
      sound: function (x) {
        return head(x.sound, "settings") + '<ul class="fd-list" style="right:auto;width:calc(360*var(--u))">' + x.presets.map(function (n, i) { return '<li><button type="button" data-eq="' + i + '" aria-pressed="' + (st.eq === i) + '">' + n + "</button></li>"; }).join("") + '</ul><div class="fd-eq" aria-hidden="true">' + HZ.map(function (f, i) { return '<div><i style="--v:' + EQ[st.eq][i] + '"></i>' + f + "</div>"; }).join("") + "</div>";
      },
      clock: function (x) { return head(x.clock, "settings") + '<div class="big" data-time style="left:calc(54*var(--u));top:calc(126*var(--u));font-size:calc(120*var(--u))">' + hm() + "</div>" + rows(x.clockRows).replace('rows"', 'rows" style="top:calc(300*var(--u))"'); }
    };
    function pos() { return "transform:translate(calc(" + st.x.toFixed(1) + "*var(--u)),calc(" + st.y.toFixed(1) + "*var(--u)))"; }
    function parent() { return { list: "music", details: "car", errors: "car", settings: "home", look: "home", sound: "home", clock: "home", weather: "home" }[st.screen] || st.screen; }
    var hasDock = { home: 1, nav: 1, music: 1, phone: 1, car: 1 };
    function draw(anim) {
      s.lang = st.lang; s.dataset.look = st.look; s.dataset.screen = st.screen;
      v.classList.toggle("fd-in", !!anim);
      v.innerHTML = V[st.screen](t());
      dock.hidden = false; dock.style.visibility = hasDock[st.screen] ? "" : "hidden"; dock.style.opacity = hasDock[st.screen] ? "" : "0";
      dock.setAttribute("aria-label", UI[st.lang].sections);
      dock.querySelectorAll("button").forEach(function (b) {
        var k = b.dataset.go; b.querySelector("span").textContent = t()[k];
        b.setAttribute("aria-label", t()[k] + (k === "car" ? ". " + t().errors : ""));
        if (k === parent()) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
      });
      tell();
    }
    function tell() { subs.forEach(function (f) { f(st); }); if (o.onChange) o.onChange(st); }
    /* the track changes by itself: the focus stays on the same control, whichever it is */
    function refresh() {
      var i = [].indexOf.call(v.querySelectorAll("button"), document.activeElement); draw(false);
      if (i > -1) v.querySelectorAll("button")[i].focus({ preventScroll: true });
    }
    function back(e) {
      var b = v.querySelector("[data-esc]"); if (!b) return;
      api.go(b.dataset.go); e.preventDefault(); e.stopPropagation();
    }
    /* keep keyboard focus on the same control after a redraw */
    function redraw(sel, anim) { var had = root.contains(document.activeElement); draw(anim); if (had && sel) { var e = typeof sel === "string" ? s.querySelector(sel) : sel(); if (e) e.focus({ preventScroll: true }); } }
    var api = {
      state: st,
      setLang: function (l) { if (S[l]) { st.lang = l; redraw(null, true); } },
      /* nothing is drawn anew here, so the change of light can fade */
      setLook: function (l) {
        st.look = s.dataset.look = l;
        v.querySelectorAll("[data-look-set]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lookSet === l); });
        tell();
      },
      go: function (k) {
        if (!V[k]) return; var from = st.screen; st.screen = k;
        /* back: the control that led to the screen we left; forward: the back button */
        var led = '.fd-v [data-go="' + from + '"]:not(.fd-back)';
        redraw(function () { return hasDock[k] && hasDock[from] ? s.querySelector('.fd-dock [data-go="' + k + '"]') : v.querySelector(led.slice(6)) || v.querySelector(".fd-back") || s.querySelector('.fd-dock [data-go="' + k + '"]'); }, true);
      }
    };
    function skip(d) { var n = t().tracks.length; st.track = (st.track + d + n) % n; st.pos = 0; }
    function toggleWin() { st.win = !st.win; redraw(".fd-pip"); }
    s.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
      if (d.go) api.go(d.go);
      else if (d.lookSet) api.setLook(d.lookSet);
      else if (d.track) { st.track = +d.track; st.pos = 0; st.playing = true; api.go("music"); }
      else if (d.eq) { st.eq = +d.eq; v.querySelectorAll("[data-eq]").forEach(function (q) { q.setAttribute("aria-pressed", q === b); }); v.querySelectorAll(".fd-eq i").forEach(function (q, i) { q.style.setProperty("--v", EQ[st.eq][i]); }); }
      else if (d.do === "win") toggleWin();
      else if (d.do === "play") { st.playing = !st.playing; redraw('[data-do="play"]'); }
      else if (d.do) { skip(d.do === "next" ? 1 : -1); redraw('[data-do="' + d.do + '"]'); }
    });
    function move(dx, dy) { st.x = Math.max(-548, Math.min(12, st.x + dx)); st.y = Math.max(-14, Math.min(156, st.y + dy)); var w = v.querySelector(".fd-win"); if (w) w.style.cssText = pos(); }
    s.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      var a = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (a && e.target.classList.contains("fd-win")) { move(a[0], a[1]); e.preventDefault(); }
      else if (a && a[0] && dock.contains(e.target)) { var bs = [].slice.call(dock.children), i = bs.indexOf(e.target); bs[(i + (a[0] > 0 ? 1 : 4)) % 5].focus(); e.preventDefault(); }
      else if (e.key === "Escape") back(e);
    });
    var drag = null;
    s.addEventListener("pointerdown", function (e) { var w = e.target.closest(".fd-win"); if (!w || drag || e.button || !e.isPrimary || e.target.closest("button")) return; drag = [e.clientX, e.clientY, e.pointerId]; w.setPointerCapture(e.pointerId); });
    s.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag[2]) return; var k = 1024 / root.offsetWidth, dx = (e.clientX - drag[0]) * k, dy = (e.clientY - drag[1]) * k;
      drag = [e.clientX, e.clientY, e.pointerId];
      var r = root.getBoundingClientRect(); if (r.height > r.width) move(dy, -dx); else move(dx, dy);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { s.addEventListener(n, function (e) { if (drag && e.pointerId === drag[2]) drag = null; }); });

    if (!o.still) {
      var seen = true; if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(root);
      setInterval(function () {
        if (!seen || document.hidden) return;
        if (st.playing) { st.pos += 1 / 180; if (st.pos >= 1) { skip(1); if (st.screen === "home" || st.screen === "music" || st.screen === "list") refresh(); } }
        var r = v.querySelector("[data-ring]"); if (r) r.setAttribute("stroke-dasharray", (st.pos * 263.9).toFixed(1) + " 263.9");
        var n = hm(); v.querySelectorAll("[data-time]").forEach(function (q) { if (q.textContent !== n) q.textContent = n; });
      }, 1000);
    }
    if (o.controls) {
      var bar = o.controls; bar.classList.add("fd-bar");
      bar.innerHTML = '<div class="fd-seg" role="group" aria-label="' + ui.lang + '">' + (o.langs || Object.keys(S)).map(function (l) { return '<button type="button" data-l="' + l + '" lang="' + l + '">' + S[l].name + "</button>"; }).join("") + '</div><div class="fd-seg" role="group" aria-label="' + ui.look + '"><button type="button" data-k="day">' + ui.day + '</button><button type="button" data-k="night">' + ui.night + '</button></div><button type="button" class="fd-full">' + ui.full + "</button>";
      bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.l) api.setLang(b.dataset.l); else if (b.dataset.k) api.setLook(b.dataset.k); else full(b); });
      subs.push(function () { bar.querySelectorAll("[data-l],[data-k]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l ? b.dataset.l === st.lang : b.dataset.k === st.look); }); });
    }
    /* optional large section buttons outside the screen, for phones: names follow the interface language */
    if (o.sections) {
      var KEYS = ["home", "weather", "nav", "music", "car"], sec = o.sections; sec.classList.add("fd-bar");
      sec.innerHTML = '<div class="fd-seg fd-sec" role="group" aria-label="' + ui.sections + '">' + KEYS.map(function (k) { return '<button type="button" data-s="' + k + '"></button>'; }).join("") + "</div>";
      sec.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) api.go(b.dataset.s); });
      subs.push(function () { sec.querySelectorAll("button").forEach(function (b) { b.textContent = t()[b.dataset.s]; b.lang = st.lang; b.setAttribute("aria-pressed", b.dataset.s === (st.screen === "weather" ? "weather" : parent())); }); });
    }
    function full(from) {
      var d = document.createElement("dialog"); d.className = "fd-dlg"; d.setAttribute("aria-label", ui.label);
      d.innerHTML = '<button type="button" class="fd-x">' + ui.close + "</button>"; d.appendChild(root); document.body.appendChild(d);
      var ov = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
      d.addEventListener("close", function () { host.appendChild(root); d.remove(); document.documentElement.style.overflow = ov; from.focus({ preventScroll: true }); });
      /* Escape goes one screen back and closes only from a main screen; "cancel" is the back gesture of a phone */
      d.addEventListener("keydown", function (e) { if (e.key === "Escape") back(e); });
      d.addEventListener("cancel", back);
      d.firstChild.addEventListener("click", function () { d.close(); }); d.showModal();
    }
    api.full = full;
    draw(false);
    return api;
  }

  function factory(host) {
    host.classList.add("fd-host");
    host.innerHTML = '<div class="fd fd-off" aria-hidden="true"><div class="fd-fac" lang="ko"><p><span>메뉴</span><span>오전 9:35</span></p><ul>' + ["지도", "음악", "동영상", "라디오", "사진", "설정"].map(function (n) { return "<li>" + n + "</li>"; }).join("") + "</ul></div></div>";
  }
  window.FDDemo = { mount: mount, factory: factory };
})();
