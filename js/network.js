/* Network web. One engine (A.netCore.engine) does the force layout, edges, path tracing, selection
   and dot rendering; the Profile map section (A.net, below) and the full Network page (js/netpage.js)
   are two instances of it. Updates happen in place so dots glide between layouts. Sample data only. */
(function (A) {
  var esc = A.u.esc;
  if (!A.network) throw new Error("network data missing");

  var NET = A.network.people.map(function (p) {
    return { id: p.id, name: p.name, role: p.role, company: p.company, region: p.region, city: p.city, f: p.rel, industry: p.industry || A.network.companies[p.company], initials: p.name.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("") };
  });
  var byId = {}; NET.forEach(function (p) { byId[p.id] = p; });
  var nJ = NET.filter(function (p) { return p.f === "j" || p.f === "b"; }).length;
  var nY = NET.filter(function (p) { return p.f === "y" || p.f === "b"; }).length;
  var nB = NET.filter(function (p) { return p.f === "b"; }).length;
  var REL = { b: "Mutual connection", j: "Knows Jordan", y: "In your network" };
  var inScope = function (s, f) { return s === "all" || (s === "jordan" && (f === "j" || f === "b")) || (s === "you" && (f === "y" || f === "b")) || (s === "mutual" && f === "b"); };
  var cid = function (x, y) { return "c:" + [x, y].sort().join(":"); };
  var fn = function (p) { return p.name.split(" ")[0]; };

  /* cfg: W, H (virtual stage size), st ({gby, scope, sel}), ids ({stage, labels, hub}), act (data-act for dots), match(p) optional facet filter. */
  function engine(cfg) {
    var W = cfg.W, H = cfg.H, st = cfg.st, ids = cfg.ids, lay = {};
    var px = function (x) { return (x / W * 100).toFixed(3) + "%"; };
    var py = function (y) { return (y / H * 100).toFixed(3) + "%"; };
    var lit = function (p) { return inScope(st.scope, p.f) && (!cfg.match || cfg.match(p)); };

    function layout(gby) {
      if (lay[gby]) return lay[gby];
      var rnd = function (i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      var web = gby === "web";
      var hubs0 = { you: [web ? 62 : W / 2 - 46, H / 2], jordan: [web ? W - 62 : W / 2 + 46, H / 2] };
      var gm = {};
      NET.forEach(function (p) { var k = web ? "all" : p[gby]; (gm[k] = gm[k] || []).push(p); });
      var keys = Object.keys(gm).sort(function (x, y) { return gm[y].length - gm[x].length || x.localeCompare(y); });
      var cen = {};
      if (!web) keys.forEach(function (k, i) { var an = -Math.PI / 2 + (2 * Math.PI * i) / keys.length; cen[k] = [W / 2 + Math.cos(an) * W * 0.375, H / 2 + Math.sin(an) * H * 0.355]; });
      var tgt = function (p) { return web ? [p.f === "y" ? 200 : (p.f === "b" ? W / 2 : W - 200), H / 2 + 14] : cen[p[gby]]; };
      var Q = NET.map(function (p, i) { var g = tgt(p); return { id: p.id, co: p.company, x: g[0] + (rnd(i) - 0.5) * 90, y: g[1] + (rnd(i + 99) - 0.5) * 90, vx: 0, vy: 0, tx: g[0], ty: g[1] }; });
      var mates = [], i, j;
      for (i = 0; i < Q.length; i++) for (j = i + 1; j < Q.length; j++) if (Q[i].co === Q[j].co) mates.push([Q[i], Q[j]]);
      var kT = web ? 0.016 : 0.03;
      for (var it = 0; it < 280; it++) {
        Q.forEach(function (q) { q.fx = (q.tx - q.x) * kT; q.fy = (q.ty - q.y) * kT; });
        for (i = 0; i < Q.length; i++) {
          for (j = i + 1; j < Q.length; j++) {
            var dx = Q[i].x - Q[j].x, dy = Q[i].y - Q[j].y, d2 = dx * dx + dy * dy + 0.5, d = Math.sqrt(d2), f = (web ? 6500 : 2300) / (d2 + 60);
            Q[i].fx += (dx / d) * f; Q[i].fy += (dy / d) * f; Q[j].fx -= (dx / d) * f; Q[j].fy -= (dy / d) * f;
          }
          [hubs0.you, hubs0.jordan].forEach(function (h) {
            var hx = Q[i].x - h[0], hy = Q[i].y - h[1], hd = Math.sqrt(hx * hx + hy * hy) + 0.5;
            if (hd < 90) { var hf = (90 - hd) * 0.06; Q[i].fx += (hx / hd) * hf; Q[i].fy += (hy / hd) * hf; }
          });
        }
        mates.forEach(function (m) {
          var a = m[0], b = m[1], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) + 0.5, f = (d - 40) * (web ? 0.014 : 0.006);
          a.fx += (dx / d) * f; a.fy += (dy / d) * f; b.fx -= (dx / d) * f; b.fy -= (dy / d) * f;
        });
        Q.forEach(function (q) { q.vx = (q.vx + q.fx) * 0.8; q.vy = (q.vy + q.fy) * 0.8; q.x = Math.min(W - 34, Math.max(34, q.x + q.vx)); q.y = Math.min(H - 34, Math.max(64, q.y + q.vy)); });
      }
      var pos = {};
      Q.forEach(function (q) { pos[q.id] = [Math.round(q.x), Math.round(q.y)]; });
      var labels = web
        ? [["Your network · " + (nY - nB), 200], ["Mutual · " + nB, W / 2], ["Jordan's network · " + (nJ - nB), W - 200]].map(function (a) { return { text: a[0], x: a[1], y: 30 }; })
        : keys.map(function (k) {
          var m = gm[k], cx = m.reduce(function (n, p) { return n + pos[p.id][0]; }, 0) / m.length;
          var top = Math.min.apply(null, m.map(function (p) { return pos[p.id][1]; }));
          return { text: k + " · " + m.length, x: Math.round(cx), y: Math.max(26, top - 20) };
        });
      lay[gby] = { pos: pos, hubs: hubs0, labels: labels };
      return lay[gby];
    }

    /* How you reach the selected person, and which edges light up on the way. */
    function trace(selP, mates) {
      var mutMate = mates.filter(function (q) { return q.f === "b"; })[0];
      var bold = {}, path = [], note = "";
      if (selP.f === "b") { bold["y:" + selP.id] = bold["j:" + selP.id] = 1; path = ["You", fn(selP), "Jordan"]; note = "You both know " + fn(selP) + " directly"; }
      else if (selP.f === "j") {
        bold["j:" + selP.id] = 1;
        if (mutMate) { bold["y:" + mutMate.id] = 1; bold[cid(selP.id, mutMate.id)] = 1; path = ["You", fn(mutMate), fn(selP)]; note = fn(mutMate) + " works at " + selP.company + " too"; }
        else { bold.yj = 1; path = ["You", "Jordan", fn(selP)]; note = "Second degree, through Jordan"; }
      } else {
        bold["y:" + selP.id] = 1;
        if (mutMate) { bold["j:" + mutMate.id] = 1; bold[cid(selP.id, mutMate.id)] = 1; path = ["Jordan", fn(mutMate), fn(selP)]; note = fn(mutMate) + " knows Jordan and works at " + selP.company; }
        else { bold.yj = 1; path = ["Jordan", "You", fn(selP)]; note = "Second degree for Jordan, through you"; }
      }
      return { bold: bold, path: path, note: note };
    }

    function compute() {
      var L = layout(st.gby), selP = byId[st.sel] || NET[0];
      var mates = NET.filter(function (q) { return q.company === selP.company && q.id !== selP.id; });
      var tr = trace(selP, mates), bold = tr.bold;
      var showJ = st.scope !== "you", showY = st.scope !== "jordan", list = [], i, j;
      list.push({ id: "yj", a: L.hubs.you, b: L.hubs.jordan, kind: "hub", show: true, acc: false });
      NET.forEach(function (p) {
        if (p.f === "y" || p.f === "b") list.push({ id: "y:" + p.id, a: L.hubs.you, b: L.pos[p.id], kind: "you", show: showY && lit(p), acc: p.f === "b" });
        if (p.f === "j" || p.f === "b") list.push({ id: "j:" + p.id, a: L.hubs.jordan, b: L.pos[p.id], kind: "jor", show: showJ && lit(p), acc: p.f === "b" });
      });
      for (i = 0; i < NET.length; i++) for (j = i + 1; j < NET.length; j++) if (NET[i].company === NET[j].company) list.push({ id: cid(NET[i].id, NET[j].id), a: L.pos[NET[i].id], b: L.pos[NET[j].id], kind: "co", show: lit(NET[i]) && lit(NET[j]), acc: false });
      var edges = list.map(function (e) {
        var x1 = e.a[0], y1 = e.a[1], x2 = e.b[0], y2 = e.b[1], t;
        if (x2 < x1) { t = x1; x1 = x2; x2 = t; t = y1; y1 = y2; y2 = t; }
        var len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1), isB = !!bold[e.id];
        var color = isB ? "var(--accent)" : (e.kind === "co" ? "var(--line2)" : (e.acc ? "var(--accent)" : "var(--text)"));
        var op = !e.show ? 0 : (isB ? 1 : (e.kind === "co" ? 0.5 : (e.acc ? 0.3 : (e.kind === "hub" ? 0.25 : 0.13))));
        return { id: e.id, style: "left:" + px(x1) + ";top:" + py(y1) + ";width:" + px(len) + ";height:" + (isB ? 2.5 : 1) + "px;transform:rotate(" + ang.toFixed(4) + "rad);background:" + color + ";opacity:" + op + ";z-index:" + (isB ? 1 : 0) };
      });
      var nodes = NET.map(function (p, i) {
        var xy = L.pos[p.id], x = xy[0], y = xy[1], on = lit(p), isSel = p.id === selP.id, peer = !isSel && p.company === selP.company, sz = p.f === "b" ? 16 : 13;
        var fill = p.f === "b" ? "background:var(--accent);border:2px solid var(--accent)" : (p.f === "j" ? "background:var(--text);border:2px solid var(--text)" : "background:var(--bg);border:2px solid var(--text)");
        return {
          p: p, pressed: isSel, on: on,
          wrap: "left:" + px(x) + ";top:" + py(y) + ";width:30px;height:30px;margin:-15px 0 0 -15px;padding:0;border:0;background:transparent;border-radius:50%;opacity:" + (on ? 1 : 0.12) + ";pointer-events:" + (on ? "auto" : "none") + ";z-index:" + (isSel ? 7 : (p.f === "b" ? 4 : 3)),
          fl: "--dx:" + (((i * 7) % 5) - 2) + "px;--dy:" + (((i * 3) % 5) - 2) + "px;animation-duration:" + (5 + (i % 5)) + "s;animation-delay:-" + ((i * 1.3) % 6).toFixed(1) + "s",
          dot: "display:block;width:" + sz + "px;height:" + sz + "px;border-radius:50%;box-sizing:border-box;transition:transform .2s,box-shadow .2s;" + fill + (isSel ? ";transform:scale(1.5);box-shadow:0 0 0 3px var(--bg),0 0 0 5px var(--accent)" : (peer ? ";box-shadow:0 0 0 3px var(--bg),0 0 0 4.5px var(--line2)" : "")),
          tip: (isSel ? "opacity:1;" : "") + "padding:" + (isSel ? "6px 11px" : "5px 10px") + ";border-radius:10px;" + (x < 150 ? "left:0;transform:translate(-6px," : (x > W - 150 ? "left:auto;right:0;transform:translate(6px," : "transform:translate(-50%,")) + (y < 80 ? "0);bottom:auto;top:100%;margin-top:8px" : (isSel ? "-8px)" : "-2px)"))
        };
      });
      var labels = L.labels.map(function (l) { return { text: l.text, style: "left:" + px(Math.min(W - 100, Math.max(100, l.x))) + ";top:" + py(l.y) + ";transform:translate(-50%,-50%);font-size:10.5px;background:var(--bg);padding:2px 6px;border-radius:6px;z-index:2" }; });
      var hubs = [
        { wrap: "left:" + px(L.hubs.you[0]) + ";top:" + py(L.hubs.you[1]), disc: "border-radius:50%;font-size:13px;background:var(--bg);color:var(--text);border:2px solid var(--text)", text: "You", label: "You" },
        { wrap: "left:" + px(L.hubs.jordan[0]) + ";top:" + py(L.hubs.jordan[1]), disc: "border-radius:16px;font-size:15px;background:var(--accent);color:var(--onaccent);box-shadow:0 0 0 6px var(--tint)", text: "JL", label: "Jordan" }
      ];
      return { edges: edges, nodes: nodes, labels: labels, hubs: hubs, selP: selP, mates: mates, rel: REL[selP.f], path: tr.path, pathNote: tr.note, shown: nodes.filter(function (n) { return n.on; }).length };
    }

    function nodeHtml(n) {
      var p = n.p, title = p.name + ", " + p.role + " at " + p.company;
      return '<button type="button" class="dz-nd" data-act="' + cfg.act + '" data-id="' + p.id + '" data-nid="' + p.id + '" title="' + esc(title) + '" aria-label="' + esc(title) + '" aria-pressed="' + n.pressed + '" style="' + n.wrap + '"><span class="dz-fl" style="' + n.fl + '"><span class="dz-ndot" style="' + n.dot + '"></span><span class="dz-tip" style="' + n.tip + '"><span style="display:block">' + esc(p.name) + '</span><span style="display:block;font-weight:500;font-size:11px;opacity:.78;margin-top:1px">' + esc(p.company + " · " + p.city) + "</span></span></span></button>";
    }
    function labelsHtml(c) { return c.labels.map(function (l) { return '<div class="dz-lbl eyebrow" style="' + l.style + '">' + esc(l.text) + "</div>"; }).join(""); }
    var HUBSZ = ";width:48px;height:48px;margin:-24px 0 0 -24px;z-index:8;pointer-events:none";

    return {
      W: W, H: H, st: st, compute: compute, lit: lit,
      stage: function (c) {
        return '<div class="dz-stage-map" id="' + ids.stage + '" style="max-width:' + W + "px;aspect-ratio:" + W + " / " + H + '"><div class="dz-dots" aria-hidden="true"></div>' +
          c.edges.map(function (e) { return '<div class="dz-eg" data-eid="' + e.id + '" style="' + e.style + '"></div>'; }).join("") +
          '<div id="' + ids.labels + '">' + labelsHtml(c) + "</div>" +
          c.hubs.map(function (h, i) { return '<div class="dz-nd" id="' + ids.hub + i + '" style="' + h.wrap + HUBSZ + '"><div style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-weight:700;box-sizing:border-box;' + h.disc + '">' + h.text + '</div><div class="eyebrow" style="position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:6px;white-space:nowrap;color:var(--text)">' + h.label + "</div></div>"; }).join("") +
          c.nodes.map(nodeHtml).join("") + "</div>";
      },
      patch: function (c) {
        var root = document.getElementById(ids.stage);
        if (!root) return;
        c.edges.forEach(function (e) { var el = root.querySelector('[data-eid="' + e.id + '"]'); if (el) el.setAttribute("style", e.style); });
        c.nodes.forEach(function (n) {
          var el = root.querySelector('[data-nid="' + n.p.id + '"]'); if (!el) return;
          el.setAttribute("style", n.wrap); el.setAttribute("aria-pressed", n.pressed);
          el.querySelector(".dz-fl").setAttribute("style", n.fl); el.querySelector(".dz-ndot").setAttribute("style", n.dot); el.querySelector(".dz-tip").setAttribute("style", n.tip);
        });
        c.hubs.forEach(function (h, i) { var el = document.getElementById(ids.hub + i); if (el) el.setAttribute("style", h.wrap + HUBSZ); });
        document.getElementById(ids.labels).innerHTML = labelsHtml(c);
      }
    };
  }

  var GROUPS = [["web", "Web"], ["industry", "Industry"], ["company", "Company"], ["region", "Region"]];
  function tabs(list, cur, act) {
    return list.map(function (g) { return '<button type="button" data-act="' + act + '" data-v="' + g[0] + '" aria-pressed="' + (cur === g[0]) + '">' + g[1] + (g[2] != null ? " · " + g[2] : "") + "</button>"; }).join("");
  }
  var LEGEND = '<div class="dz-legend eyebrow"><span><i style="width:12px;height:12px;border-radius:50%;background:var(--accent)"></i>Mutual</span><span><i style="width:12px;height:12px;border-radius:50%;background:var(--text)"></i>Knows Jordan</span><span><i style="width:12px;height:12px;border-radius:50%;border:2px solid var(--text);box-sizing:border-box"></i>In your network</span><span><i style="width:22px;height:0;border-top:1.5px solid var(--line2)"></i>Work together</span><span><i style="width:22px;height:0;border-top:2px solid var(--accent)"></i>Path to selected</span></div>';

  A.netCore = { NET: NET, byId: byId, nJ: nJ, nY: nY, nB: nB, REL: REL, fn: fn, engine: engine, GROUPS: GROUPS, tabs: tabs, LEGEND: LEGEND };

  /* ---------- Profile section map ---------- */
  var st = { gby: "web", scope: "all", sel: "maya" };
  var E = engine({ W: 912, H: 600, st: st, ids: { stage: "netStage", labels: "mlabels", hub: "hub" }, act: "mapsel" });
  var SCOPES = [["all", "All", NET.length], ["jordan", "Jordan's", nJ], ["you", "Yours", nY], ["mutual", "Mutual", nB]];

  function selHtml(c) {
    var p = c.selP, m = p.f === "b", mates = c.mates;
    var peers = mates.length ? "Also at " + p.company + ": " + mates.slice(0, 3).map(fn).join(", ") + (mates.length > 3 ? " +" + (mates.length - 3) : "") : "No one else mapped at " + p.company;
    var action = m ? "Message " + fn(p) : (p.f === "j" ? "Ask for an intro" : "Introduce to Jordan");
    return A.u.avatar(p.name, 64, { radius: "20px" }) +
      '<div style="flex:1 1 300px;min-width:0"><div style="font-size:20px;font-weight:600;letter-spacing:-0.02em">' + esc(p.name) + '</div><div style="font-size:15px;color:var(--muted);margin-top:2px">' + esc(p.role) + " at " + esc(p.company) + "</div>" +
      '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px"><span class="dz-chipo">' + esc(p.industry) + '</span><span class="dz-chipo">' + esc(p.city) + '</span><span class="dz-chipo" style="font-weight:600;border-color:' + (m ? "var(--accent)" : "var(--line2)") + ";color:" + (m ? "var(--accent)" : "var(--text)") + '">' + esc(c.rel) + "</span></div>" +
      '<div style="margin-top:12px;display:flex;align-items:center;flex-wrap:wrap;gap:8px"><span class="eyebrow" style="font-size:10.5px">Path</span><span style="font-size:14px;font-weight:600">' + esc(c.path.join(" → ")) + '</span><span style="font-size:13px;color:var(--muted)">' + esc(c.pathNote) + "</span></div>" +
      '<div style="margin-top:8px;font-size:13.5px;color:var(--muted)">' + esc(peers) + "</div></div>" +
      '<button type="button" class="btn pri sm" data-act="mapact">' + esc(action) + "</button>";
  }

  var N = A.net = {
    NET: NET, byId: byId, nB: nB, st: st,
    html: function () {
      var c = E.compute();
      return '<div class="dz-mapbox"><div class="mapbar">' +
        '<div class="row-flex"><span class="eyebrow">View</span><div class="dz-seg2" id="gtabs" role="group" aria-label="Group the map by">' + tabs(GROUPS, st.gby, "mapgby") + "</div></div>" +
        '<div class="row-flex"><span class="eyebrow">Show</span><div class="dz-seg2" id="stabs" role="group" aria-label="Whose connections to show">' + tabs(SCOPES, st.scope, "mapscope") + "</div></div></div>" +
        '<div style="padding:20px 24px 24px">' + E.stage(c) + LEGEND + "</div>" +
        '<div class="dz-selbar" id="selbar" aria-live="polite">' + selHtml(c) + "</div></div>";
    },
    update: function () {
      if (!document.getElementById("netStage")) return;
      var c = E.compute();
      E.patch(c);
      document.getElementById("selbar").innerHTML = selHtml(c);
      document.getElementById("gtabs").innerHTML = tabs(GROUPS, st.gby, "mapgby");
      document.getElementById("stabs").innerHTML = tabs(SCOPES, st.scope, "mapscope");
    },
    select: function (id) { if (byId[id]) { st.sel = id; N.update(); } }
  };
  A.actions.mapsel = function (el) { N.select(el.dataset.id); };
  A.actions.mapgby = function (el) { st.gby = el.dataset.v; N.update(); var b = document.querySelector('#gtabs [data-v="' + st.gby + '"]'); if (b) b.focus({ preventScroll: true }); };
  A.actions.mapscope = function (el) { st.scope = el.dataset.v; N.update(); var b = document.querySelector('#stabs [data-v="' + st.scope + '"]'); if (b) b.focus({ preventScroll: true }); };
  A.actions.mapact = function () { A.u.toast("Intros and messages are not part of this demo."); };
})(window.Avintine);
