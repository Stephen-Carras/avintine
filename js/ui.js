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

  U.icon = function (n, s, fill) { return A.svg(n, s, fill); };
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
