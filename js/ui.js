/* Small rendering helpers shared by every view. All dynamic text goes through esc(). */
(function (A) {
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  var U = A.u = {};
  U.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  U.fmtDate = function (iso) { var d = new Date(iso + "T00:00:00"); return MONTHS[d.getMonth()] + " " + d.getDate(); };
  U.ini = function (n) { return n.split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join("").toUpperCase(); };
  U.money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
  U.$ = function (sel, root) { return (root || document).querySelector(sel); };

  var P = {
    check: "M5 12l5 5L20 7", plus: "M12 5v14M5 12h14", arrow: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6",
    chevron: "M6 9l6 6 6-6", x: "M6 6l12 12M18 6L6 18", bookmark: "M6 3h12v18l-6-4-6 4z",
    search: "M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z",
    sun: "M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
    moon: "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z",
    gift: "M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z"
  };
  U.icon = function (n, s, fill) {
    s = s || 20;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + (fill ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[n] + '"/></svg>';
  };
  U.avatar = function (name, size) { return '<span class="av" style="--s:' + (size || 40) + 'px" aria-hidden="true">' + U.esc(U.ini(name)) + "</span>"; };
  U.stack = function (names, size) {
    return '<span class="stack">' + names.slice(0, 3).map(function (n) { return U.avatar(n, size || 36); }).join("") + "</span>";
  };
  U.stage = function (s) { return '<span class="stage st-' + s.toLowerCase() + '">' + U.esc(s) + "</span>"; };
  U.chip = function (label, on, attrs, count) {
    return '<button type="button" class="chip" aria-pressed="' + !!on + '" ' + attrs + ">" + U.esc(label) +
      (count == null ? "" : '<span class="num" style="margin-left:8px;opacity:.7">' + count + "</span>") + "</button>";
  };
  U.switchBtn = function (on, act, label) {
    return '<button type="button" class="switch" role="switch" aria-checked="' + !!on + '" aria-label="' + U.esc(label) + '" data-act="' + act + '"><span class="track" data-on="' + !!on + '"><span class="knob"></span></span></button>';
  };
  U.timeline = function (stage) {
    var idx = A.STAGES.indexOf(stage), declined = stage === "Declined";
    return '<ol class="tl">' + A.STAGES.map(function (s, i) {
      return '<li class="' + (!declined && i <= idx ? "on" : "") + '"><span class="d"></span><span' + (i === idx ? ' style="font-weight:600"' : ' class="' + (!declined && i <= idx ? "" : "muted") + '"') + ">" + s + (i === idx ? " (current)" : "") + "</span></li>";
    }).join("") + "</ol>";
  };
  U.miniTimeline = function (stage) {
    var idx = A.STAGES.indexOf(stage), declined = stage === "Declined";
    return '<span class="minitl" role="img" aria-label="Stage: ' + U.esc(stage) + '">' + A.STAGES.map(function (s, i) {
      return '<i class="' + (!declined && i <= idx ? "on" : "") + '"></i>';
    }).join("") + "</span>";
  };
  U.postedLabel = function (j) {
    if (j.status === "Draft" || !j.posted) return "Not published";
    return (j.status === "Closed" ? "Closed " : "Posted ") + U.fmtDate(j.posted);
  };
  U.whoWorksAt = function (company) {
    return Object.keys(A.people).map(function (k) { return A.people[k]; }).filter(function (p) { return p.conn && p.company === company; });
  };
  U.toast = function (msg) {
    var t = U.$("#toast"), l = U.$("#live");
    t.textContent = msg; t.classList.add("show"); l.textContent = "";
    setTimeout(function () { l.textContent = msg; }, 30);
    clearTimeout(U._tt); U._tt = setTimeout(function () { t.classList.remove("show"); }, 4000);
  };
  /* Event registries: views add handlers, app.js dispatches. */
  A.actions = {}; A.inputs = {}; A.changes = {};
})(window.Avintine);
