/* Films: one large button, nothing loads before it. Without this script a film keeps its own controls. */
(function () {
  "use strict";
  document.querySelectorAll(".video video").forEach(function (v) {
    var box = document.createElement("div"), b = document.createElement("button");
    box.className = "film"; b.className = "play"; b.type = "button"; b.setAttribute("aria-label", document.body.dataset.play);
    v.replaceWith(box); box.append(v, b); v.controls = false;
    b.addEventListener("click", function () { v.controls = true; b.remove(); v.tabIndex = 0; v.focus();
      var p = v.play(); if (p) p.catch(function () {});   /* a film that cannot start keeps its own controls */
    });
    v.addEventListener("play", function () { v.controls = true; b.remove(); });
  });
})();
