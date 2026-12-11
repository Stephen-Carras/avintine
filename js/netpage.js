/* Full-page Network explorer at #/network. Uses the shared engine in js/network.js on a 1032 x 720 stage,
   adds Industry and Region facets that dim (never remove) dots, a selected-person column and a directory. */
(function (A) {
  var u = A.u, esc = u.esc, C = A.netCore, NET = C.NET, N = A.network;
  var NP = A.ui.netpage = { gby: "web", scope: "all", sel: "maya", ind: [], reg: [], sort: "conn", dir: 1, all: false };
  var match = function (p) { return (!NP.ind.length || NP.ind.indexOf(p.industry) >= 0) && (!NP.reg.length || NP.reg.indexOf(p.region) >= 0); };
  var E = C.engine({ W: 1032, H: 720, st: NP, ids: { stage: "npStage", labels: "npLabels", hub: "nphub" }, act: "npsel", match: match });
  var ORDER = { b: 0, j: 1, y: 2 };
  var count = function (key, v) { return NET.filter(function (p) { return p[key] === v; }).length; };
  var INDUSTRIES = N.industries.filter(function (v) { return count("industry", v); });
  var REGIONS = N.regions.filter(function (v) { return count("region", v); });
  var owner = N.owner.name, ownerShort = N.owner.short;
  var calm = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };

  function tiles() {
    var T = [["all", "Everyone", NET.length, "Everyone on the map"], ["jordan", ownerShort + "'s", C.nJ, "People " + ownerShort + " knows"], ["you", "Yours", C.nY, "People you know"], ["mutual", "Mutual", C.nB, "People who know you both"]];
    return T.map(function (t) {
      return '<button type="button" class="np-tile" data-act="npscope" data-v="' + t[0] + '" aria-pressed="' + (NP.scope === t[0]) + '"><span class="eyebrow">' + t[1] + '</span><span class="np-tn num" data-count="' + t[0] + '">' + t[2] + '</span><span class="np-td">' + t[3] + "</span></button>";
    }).join("");
  }
  function facet(list, key, cur, label) {
    return '<div class="np-facet"><span class="eyebrow">' + label + '</span><div class="chips" role="group" aria-label="Filter by ' + label.toLowerCase() + '">' + list.map(function (v) {
      return '<button type="button" class="chip np-chip" data-act="npfacet" data-k="' + key + '" data-v="' + esc(v) + '" aria-pressed="' + (cur.indexOf(v) >= 0) + '">' + esc(v) + '<span class="num">' + count(key === "ind" ? "industry" : "region", v) + "</span></button>";
    }).join("") + "</div></div>";
  }
  function bar(c) {
    return '<div class="np-bar"><div class="row-flex"><span class="eyebrow">View</span><div class="dz-seg2" role="group" aria-label="Group the map by">' + C.tabs(C.GROUPS, NP.gby, "npgby") + "</div></div>" +
      '<div class="row-flex"><span class="np-shown num" id="npShown" aria-live="polite">' + c.shown + " of " + NET.length + ' shown</span><button type="button" class="btn gho sm" data-act="npreset">Reset</button></div></div>' +
      '<div class="np-facets">' + facet(INDUSTRIES, "ind", NP.ind, "Industry") + facet(REGIONS, "reg", NP.reg, "Region") + "</div>";
  }

  function side(c) {
    var p = c.selP, m = p.f === "b", first = C.fn(p);
    var same = function (k) { return NET.filter(function (q) { return q.id !== p.id && q[k] === p[k]; }).length; };
    var steps = c.path.map(function (s, i) { return '<li class="' + (i === c.path.length - 1 ? "end" : "") + '"><span class="np-sd" aria-hidden="true"></span>' + esc(s) + "</li>"; }).join("");
    var also = c.mates.slice(0, 4).map(function (q) {
      return '<li><button type="button" class="np-also" data-act="npsel" data-id="' + q.id + '">' + u.avatar(q.name, 36) + '<span class="grow"><span class="np-an">' + esc(q.name) + '</span><span class="np-ar">' + esc(q.role) + "</span></span></button></li>";
    }).join("");
    return '<div class="np-card"><div class="row-flex" style="flex-wrap:nowrap;gap:14px">' + u.avatar(p.name, 64, { radius: "20px" }) +
      '<div style="min-width:0"><h2 class="np-name">' + esc(p.name) + '</h2><div class="muted" style="font-size:14px">' + esc(p.role) + " at " + esc(p.company) + "</div></div></div>" +
      '<div class="np-chips"><span class="dz-chipo">' + esc(p.industry) + '</span><span class="dz-chipo">' + esc(p.city) + '</span><span class="dz-chipo" style="font-weight:600;border-color:' + (m ? "var(--accent)" : "var(--line2)") + ";color:" + (m ? "var(--accent)" : "var(--text)") + '">' + esc(c.rel) + "</span></div>" +
      '<div class="eyebrow" style="margin-top:22px">How you are connected</div><ol class="np-steps" aria-label="' + esc(c.path.join(", then ")) + '">' + steps + '</ol><p class="muted" style="font-size:13.5px;margin-top:8px">' + esc(c.pathNote) + "</p>" +
      '<div class="np-counts"><div><span class="num">' + same("company") + '</span><span>Same company</span></div><div><span class="num">' + same("region") + '</span><span>Same region</span></div><div><span class="num">' + same("industry") + '</span><span>Same industry</span></div></div>' +
      '<div class="eyebrow" style="margin-top:22px">Also at ' + esc(p.company) + "</div>" + (also ? '<ul class="np-alsol">' + also + "</ul>" : '<p class="muted" style="font-size:14px;margin-top:8px">No one else mapped there.</p>') +
      '<div class="row-flex" style="margin-top:20px;gap:8px"><button type="button" class="btn acc sm" data-act="npmsg">Message ' + esc(first) + '</button><button type="button" class="btn gho sm" data-act="npprof">Profile</button></div></div>';
  }

  var COLS = [["name", "Person"], ["role", "Role"], ["company", "Company"], ["region", "Region"], ["conn", "Connection"]];
  function rows() {
    var L = NET.filter(E.lit), k = NP.sort, d = NP.dir;
    L.sort(function (a, b) {
      var r = k === "conn" ? ORDER[a.f] - ORDER[b.f] : String(a[k]).localeCompare(String(b[k]));
      return r * d || a.name.localeCompare(b.name);
    });
    return L;
  }
  function directory() {
    var L = rows(), shown = NP.all ? L : L.slice(0, 10);
    var head = COLS.map(function (c) {
      var on = NP.sort === c[0], dir = on ? (NP.dir > 0 ? "ascending" : "descending") : "none";
      return '<th scope="col" class="np-c-' + c[0] + '" aria-sort="' + dir + '"><button type="button" class="np-sort" data-act="npsort" data-v="' + c[0] + '">' + c[1] + '<span aria-hidden="true">' + (on ? (NP.dir > 0 ? "↑" : "↓") : "") + "</span></button></th>";
    }).join("");
    var body = shown.map(function (p) {
      var sel = p.id === NP.sel;
      return '<tr data-act="npsel" data-id="' + p.id + '" data-top="1" class="' + (sel ? "on" : "") + '"><td class="np-c-name"><button type="button" class="np-pn" data-act="npsel" data-id="' + p.id + '" data-top="1" aria-pressed="' + sel + '">' + u.avatar(p.name, 32) + "<span>" + esc(p.name) + "</span></button></td>" +
        '<td class="np-c-role">' + esc(p.role) + '</td><td class="np-c-company">' + esc(p.company) + '</td><td class="np-c-region">' + esc(p.region) + '</td><td class="np-c-conn"><span class="np-rel np-rel-' + p.f + '">' + esc(C.REL[p.f]) + "</span></td></tr>";
    }).join("");
    return '<div class="np-dirhead"><h2 class="dz-h2p" style="font-size:32px">Who is who</h2><span class="muted num">' + L.length + (L.length === 1 ? " person" : " people") + "</span></div>" +
      '<div class="np-tablewrap"><table class="np-table"><thead><tr>' + head + "</tr></thead><tbody>" + (body || '<tr><td colspan="5" class="muted" style="padding:20px">No one matches these filters.</td></tr>') + "</tbody></table></div>" +
      (L.length > 10 ? '<button type="button" class="dz-linkacc" data-act="npall" aria-expanded="' + NP.all + '">' + (NP.all ? "Show fewer" : "Show all " + L.length) + "</button>" : "");
  }

  A.views.network = function () {
    var c = E.compute();
    return '<div class="np">' +
      '<a class="back" href="#/profile">' + u.icon("back", 18) + esc(owner) + "'s profile</a>" +
      '<div class="eyebrow" style="margin-top:20px">Network · ' + NET.length + ' people mapped</div><h1 class="np-h1" id="h1" tabindex="-1">Who you both know.</h1>' +
      '<p class="np-intro">Every dot is a person and every line is a connection. You and ' + esc(ownerShort) + " sit at the hubs. Pick a group below, filter by industry or region, and choose anyone to see how you reach them.</p>" +
      '<div class="np-tiles" id="npTiles" role="group" aria-label="Show">' + tiles() + "</div>" +
      '<div class="np-grid"><div class="dz-mapbox" id="npMain"><div id="npBar">' + bar(c) + '</div><div style="padding:20px 24px 24px">' + E.stage(c) + C.LEGEND + "</div></div>" +
      '<section class="np-side" id="npSide" aria-live="polite" aria-label="Selected person">' + side(c) + "</section></div>" +
      '<section class="np-dir" id="npDir" aria-label="Directory">' + directory() + "</section></div>";
  };

  function update() {
    if (!document.getElementById("npStage")) return;
    u.keepFocus(function () {
      var c = E.compute();
      E.patch(c);
      document.getElementById("npTiles").innerHTML = tiles();
      document.getElementById("npBar").innerHTML = bar(c);
      document.getElementById("npSide").innerHTML = side(c);
      document.getElementById("npDir").innerHTML = directory();
    });
  }
  function toTop() { var m = document.getElementById("npMain"); if (m) m.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" }); }

  A.netpage = {
    engine: E, update: update,
    /* Used by people search: select someone here, clearing facets so the dot is live. */
    focus: function (id) {
      if (!C.byId[id]) return;
      NP.ind = []; NP.reg = []; NP.sel = id;
      if (!E.lit(C.byId[id])) NP.scope = "all";
      update(); toTop();
      var dot = document.querySelector('#npStage [data-nid="' + id + '"]'); if (dot) dot.focus({ preventScroll: true });
    }
  };
  A.actions.npsel = function (el) { if (!C.byId[el.dataset.id]) return; NP.sel = el.dataset.id; update(); if (el.dataset.top) toTop(); };
  A.actions.npscope = function (el) { NP.scope = el.dataset.v; update(); };
  A.actions.npgby = function (el) { NP.gby = el.dataset.v; update(); };
  A.actions.npfacet = function (el) {
    var L = NP[el.dataset.k], v = el.dataset.v, i = L.indexOf(v);
    NP[el.dataset.k] = i >= 0 ? L.filter(function (x) { return x !== v; }) : L.concat([v]);
    update();
  };
  A.actions.npreset = function () { NP.ind = []; NP.reg = []; NP.scope = "all"; NP.gby = "web"; NP.all = false; update(); };
  A.actions.npsort = function (el) { var k = el.dataset.v; if (NP.sort === k) NP.dir = -NP.dir; else { NP.sort = k; NP.dir = 1; } update(); };
  A.actions.npall = function () { NP.all = !NP.all; update(); };
  A.actions.npmsg = function () { u.toast("Messaging is not part of this demo."); };
  A.actions.npprof = function () { u.toast("Only " + owner + "'s profile is part of this demo."); };
})(window.Avintine);
