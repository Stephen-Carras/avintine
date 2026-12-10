/* Network map: a live web of who knows whom, with a deterministic force layout per view.
   All positions live in stage units (912 x 600) and render as percentages, so the stage scales without clipping. */
(function (A) {
  var u = A.u, esc = u.esc, N = A.network;
  var W = 912, H = 600, PAD = 30;
  var VIEWS = [["web", "Web"], ["industry", "Industry"], ["company", "Company"], ["region", "Region"]];
  var SHOWS = [["all", "All"], ["owner", N.owner.short + "'s"], ["yours", "Yours"], ["mutual", "Mutual"]];
  var REL = { b: "Mutual connection", j: "Knows " + N.owner.short, y: "In your network" };
  var byId = {};
  N.people.forEach(function (p) { byId[p.id] = p; });

  var Net = A.net = {};
  var cache = {}, ro = null;

  function st() { return Object.assign({ view: "web", show: "all", sel: "maya" }, A.store.state.net || {}); }
  function save(patch) { A.store.set({ net: Object.assign(st(), patch) }); }

  /* ---------- deterministic layout ---------- */
  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function groupOf(view, p) { return view === "industry" ? p.industry : view === "company" ? p.company : p.region; }
  function groupNames(view) {
    var all = view === "industry" ? N.industries : view === "company" ? Object.keys(N.companies) : N.regions;
    return all.filter(function (g) { return N.people.some(function (p) { return groupOf(view, p) === g; }); });
  }
  var byCompany = function (a, b) { return a.company.localeCompare(b.company) || a.name.localeCompare(b.name); };

  function targets(view) {
    var T = {}, hubs, clusters = [];
    if (view === "web") {
      hubs = { you: [96, 300], owner: [816, 300] };
      var B = N.people.filter(function (p) { return p.rel === "b"; }).sort(byCompany);
      var J = N.people.filter(function (p) { return p.rel === "j"; }).sort(byCompany);
      var Y = N.people.filter(function (p) { return p.rel === "y"; }).sort(byCompany);
      B.forEach(function (p, i) { T[p.id] = [456 + (i % 2 ? 36 : -36), 70 + i * (460 / (B.length - 1))]; });
      var arc = function (list, hub, from, to) {
        list.forEach(function (p, i) {
          var a = (from + (to - from) * (i / (list.length - 1))) * Math.PI / 180, r = i % 2 ? 268 : 172;
          T[p.id] = [hub[0] + r * Math.cos(a), hub[1] + r * Math.sin(a)];
        });
      };
      arc(J, hubs.owner, 113, 247);
      arc(Y, hubs.you, -67, 67);
    } else {
      hubs = { you: [60, 300], owner: [846, 300] };
      var names = groupNames(view), n = names.length;
      var cols = n <= 6 ? 3 : 4, rows = Math.ceil(n / cols);
      var x0 = 140, x1 = 772, y0 = 76, y1 = 566, cw = (x1 - x0) / cols, ch = (y1 - y0) / rows;
      names.forEach(function (g, gi) {
        var r = Math.floor(gi / cols), inRow = r === rows - 1 ? n - r * cols : cols;
        var cx = x0 + cw * (gi % cols) + cw / 2 + (cols - inRow) * cw / 2, cy = y0 + ch * r + ch / 2;
        var members = N.people.filter(function (p) { return groupOf(view, p) === g; }).sort(byCompany);
        members.forEach(function (p, k) {
          var rad = 15 * Math.sqrt(k + 0.4), a = k * 2.39996 + gi;
          T[p.id] = [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
        });
        clusters.push({ name: g, w: cw, ids: members.map(function (p) { return p.id; }) });
      });
    }
    return { T: T, hubs: hubs, clusters: clusters };
  }

  function simulate(view) {
    if (cache[view]) return cache[view];
    var t = targets(view), rnd = seeded(hash(view)), ids = N.people.map(function (p) { return p.id; });
    var pos = {}, R = view === "web" ? 27 : 23, HUBR = 64, SPRING = 44;
    ids.forEach(function (id) { pos[id] = [t.T[id][0] + (rnd() - 0.5) * 12, t.T[id][1] + (rnd() - 0.5) * 12]; });
    var hubList = [t.hubs.you, t.hubs.owner];
    for (var it = 0; it < 300; it++) {
      var F = {};
      ids.forEach(function (id) { var p = pos[id], q = t.T[id]; F[id] = [(q[0] - p[0]) * 0.05, (q[1] - p[1]) * 0.05]; });
      for (var i = 0; i < ids.length; i++) {
        for (var j = i + 1; j < ids.length; j++) {
          var a = pos[ids[i]], b = pos[ids[j]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          var fa = F[ids[i]], fb = F[ids[j]];
          if (d < R) { var push = (R - d) / d * 0.25; fa[0] -= dx * push; fa[1] -= dy * push; fb[0] += dx * push; fb[1] += dy * push; }
          if (view === "web" && byId[ids[i]].company === byId[ids[j]].company && d > SPRING) {
            var pull = (d - SPRING) / d * 0.004; fa[0] += dx * pull; fa[1] += dy * pull; fb[0] -= dx * pull; fb[1] -= dy * pull;
          }
        }
      }
      ids.forEach(function (id) {
        var p = pos[id], f = F[id];
        hubList.forEach(function (h) {
          var dx = p[0] - h[0], dy = p[1] - h[1], d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          if (d < HUBR) { var k = (HUBR - d) / d * 0.3; f[0] += dx * k; f[1] += dy * k; }
        });
        p[0] = clamp(p[0] + f[0], PAD, W - PAD);
        p[1] = clamp(p[1] + f[1], PAD + 6, H - PAD);
      });
    }
    var clusters = t.clusters.map(function (c) {
      var xs = c.ids.map(function (id) { return pos[id][0]; }), ys = c.ids.map(function (id) { return pos[id][1]; });
      return { name: c.name, w: c.w, ids: c.ids, x: xs.reduce(function (s, v) { return s + v; }, 0) / xs.length, y: Math.min.apply(null, ys) - 20 };
    });
    cache[view] = { pos: pos, hubs: t.hubs, clusters: clusters };
    return cache[view];
  }
  Net.layout = simulate;

  /* ---------- graph ---------- */
  var EDGES = [];
  N.people.forEach(function (p) {
    if (p.rel !== "j") EDGES.push({ id: "y:" + p.id, a: "you", b: p.id, kind: "hub" });
    if (p.rel !== "y") EDGES.push({ id: "o:" + p.id, a: "owner", b: p.id, kind: "hub" });
  });
  N.people.forEach(function (p, i) {
    N.people.slice(i + 1).forEach(function (q) {
      if (p.company === q.company) EDGES.push({ id: colId(p.id, q.id), a: p.id, b: q.id, kind: "col" });
    });
  });
  EDGES.push({ id: "link", a: "you", b: "owner", kind: "link" });
  function colId(a, b) { return "c:" + [a, b].sort().join("|"); }

  function inScope(show, p) {
    if (!p) return true;
    return show === "all" || (show === "owner" && p.rel !== "y") || (show === "yours" && p.rel !== "j") || (show === "mutual" && p.rel === "b");
  }
  function counts() {
    var c = { all: 0, owner: 0, yours: 0, mutual: 0 };
    N.people.forEach(function (p) { SHOWS.forEach(function (s) { if (inScope(s[0], p)) c[s[0]]++; }); });
    return c;
  }
  function mutualAt(p) { return N.people.filter(function (q) { return q.rel === "b" && q.company === p.company && q.id !== p.id; })[0]; }
  function first(n) { return n.split(" ")[0]; }

  function path(p) {
    var O = N.owner.short, m;
    if (!p) return null;
    if (p.rel === "b") return { nodes: ["you", p.id, "owner"], edges: ["y:" + p.id, "o:" + p.id], steps: ["You", first(p.name), O],
      note: first(p.name) + " knows you both, so you can reach " + O + " in one step." };
    if (p.rel === "j") {
      m = mutualAt(p);
      if (m) return { nodes: ["you", m.id, p.id], edges: ["y:" + m.id, colId(m.id, p.id)], steps: ["You", first(m.name), first(p.name)],
        note: first(m.name) + " knows you and works with " + first(p.name) + " at " + p.company + ", so " + first(m.name) + " is the warmest intro." };
      return { nodes: ["you", "owner", p.id], edges: ["link", "o:" + p.id], steps: ["You", O, first(p.name)],
        note: "Nobody you know works at " + p.company + ", so " + O + " is your route to " + first(p.name) + "." };
    }
    m = mutualAt(p);
    if (m) return { nodes: ["owner", m.id, p.id, "you"], edges: ["o:" + m.id, colId(m.id, p.id), "y:" + p.id], steps: [O, first(m.name), first(p.name)],
      note: "You know " + first(p.name) + " directly. " + O + " can reach them through " + first(m.name) + " at " + p.company + "." };
    return { nodes: ["owner", "you", p.id], edges: ["link", "y:" + p.id], steps: [O, "You", first(p.name)],
      note: "You know " + first(p.name) + " directly and you are " + O + "'s only route to them." };
  }
  Net.path = function (id) { return path(byId[id]); };

  /* ---------- markup ---------- */
  function pct(v, of) { return (v / of * 100).toFixed(3) + "%"; }
  function ptOf(L, id) { return id === "you" ? L.hubs.you : id === "owner" ? L.hubs.owner : L.pos[id]; }
  function edgeStyle(p1, p2) {
    if (p1[0] > p2[0]) { var t = p1; p1 = p2; p2 = t; }
    var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
    return { left: pct(p1[0], W), top: pct(p1[1], H), width: pct(Math.sqrt(dx * dx + dy * dy), W), transform: "rotate(" + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2) + "deg)" };
  }
  function tabs(list, cur, act, label, cnt) {
    return '<div class="seg2" role="group" aria-label="' + label + '">' + list.map(function (t) {
      return '<button type="button" data-act="' + act + '" data-v="' + t[0] + '" aria-pressed="' + (t[0] === cur) + '">' + esc(t[1]) +
        (cnt ? '<span class="n">' + cnt[t[0]] + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }

  Net.html = function () {
    var s = st(), c = counts();
    var edges = EDGES.map(function (e) { return '<i class="ne ne-' + e.kind + '" data-e="' + e.id + '"></i>'; }).join("");
    var nodes = N.people.map(function (p, i) {
      return '<button type="button" class="nd r-' + p.rel + '" data-act="nsel" data-id="' + p.id + '" aria-pressed="false" aria-label="' +
        esc(p.name + ", " + p.role + " at " + p.company + ", " + p.city + ". " + REL[p.rel]) + '">' +
        '<span class="dt" style="animation-delay:-' + ((i * 0.73) % 9).toFixed(2) + 's"></span>' +
        '<span class="lab" aria-hidden="true"><b>' + esc(p.name) + "</b><span>" + esc(p.company + " · " + p.city) + "</span></span></button>";
    }).join("");
    var hubs = '<div class="hub hub-you" data-hub="you" role="img" aria-label="You"><span class="hd"></span><span class="lab below" aria-hidden="true"><b>You</b></span></div>' +
      '<div class="hub hub-owner" data-hub="owner" role="img" aria-label="' + esc(N.owner.name) + '"><span class="hd">' + esc(u.ini(N.owner.name)) + '</span><span class="lab below" aria-hidden="true"><b>' + esc(N.owner.name) + "</b></span></div>";
    var legend = '<ul class="net-legend">' +
      '<li><i class="sw sw-b"></i>Mutual</li><li><i class="sw sw-j"></i>Knows ' + esc(N.owner.short) + '</li><li><i class="sw sw-y"></i>In your network</li>' +
      '<li><i class="sw sw-you"></i>You</li><li><i class="sw sw-owner"></i>' + esc(N.owner.short) + '</li><li><i class="ln"></i>Same company</li><li><i class="ln ln-path"></i>Path</li></ul>';
    return '<div class="net-bar"><div class="net-tabs"><span class="eyebrow">View</span>' + tabs(VIEWS, s.view, "nview", "View") + '</div>' +
      '<div class="net-tabs"><span class="eyebrow">Show</span>' + tabs(SHOWS, s.show, "nshow", "Show", c) + "</div></div>" +
      '<div class="net-stage no-anim" id="netStage" role="group" aria-label="Network map. Select a dot to see how you are connected.">' +
      '<div class="net-edges" aria-hidden="true">' + edges + '</div><div class="net-cl" aria-hidden="true"></div>' + hubs + nodes + "</div>" +
      legend + '<div class="net-detail" id="netDetail" aria-live="polite"></div>';
  };

  function detail(p) {
    if (!p) return '<p class="muted">Select a dot to see who they are and how you could reach them.</p>';
    var pa = path(p), peers = N.people.filter(function (q) { return q.company === p.company && q.id !== p.id; });
    var action = p.rel === "b" ? ["Message " + first(p.name), "Message"] : p.rel === "j" ? ["Ask for an intro", "intro"] : ["Introduce to " + N.owner.short, "introduce"];
    return '<div class="nd-head"><span class="badge-sq r-' + p.rel + '" aria-hidden="true">' + esc(u.ini(p.name)) + '</span><div class="grow"><h3 id="netName">' + esc(p.name) + '</h3><p class="muted">' + esc(p.role + " at " + p.company) + "</p>" +
      '<ul class="tags"><li>' + esc(p.industry) + "</li><li>" + esc(p.region + " · " + p.city) + '</li><li class="t-' + p.rel + '">' + esc(REL[p.rel]) + "</li></ul></div>" +
      '<button type="button" class="btn ' + (p.rel === "b" ? "acc" : "pri") + ' sm" data-act="nact" data-v="' + action[1] + '" data-id="' + p.id + '">' + esc(action[0]) + "</button></div>" +
      '<div class="nd-row"><span class="eyebrow">Path</span><p class="path">' + pa.steps.map(function (s, i) { return (i ? '<span class="arr" aria-label="to">→</span>' : "") + "<b>" + esc(s) + "</b>"; }).join("") + '</p><p class="muted small">' + esc(pa.note) + "</p></div>" +
      (peers.length ? '<div class="nd-row"><span class="eyebrow">Also at ' + esc(p.company) + '</span><div class="peers">' + peers.map(function (q) {
        return '<button type="button" class="peer" data-act="nsel" data-id="' + q.id + '"' + (inScope(st().show, q) ? "" : " disabled") + '><i class="sw sw-' + q.rel + '"></i>' + esc(q.name) + "</button>";
      }).join("") + "</div></div>" : "");
  }

  /* ---------- in-place updates ---------- */
  function apply() {
    var stage = document.getElementById("netStage"); if (!stage) return;
    var s = st(), L = simulate(s.view), sel = byId[s.sel] && inScope(s.show, byId[s.sel]) ? byId[s.sel] : null, pa = path(sel);
    var onN = pa ? pa.nodes : [], onE = pa ? pa.edges : [];
    stage.setAttribute("data-view", s.view);
    stage.classList.toggle("has-sel", !!sel);
    Array.prototype.forEach.call(stage.querySelectorAll(".nd"), function (el) {
      var p = byId[el.dataset.id], q = L.pos[p.id], ok = inScope(s.show, p);
      el.style.left = pct(q[0], W); el.style.top = pct(q[1], H);
      el.dataset.x = q[0]; el.dataset.y = q[1];
      el.classList.toggle("out", !ok); el.disabled = !ok;
      el.classList.toggle("sel", sel === p); el.setAttribute("aria-pressed", String(sel === p));
      el.classList.toggle("on", onN.indexOf(p.id) >= 0);
    });
    ["you", "owner"].forEach(function (h) {
      var el = stage.querySelector('[data-hub="' + h + '"]'), q = L.hubs[h];
      el.style.left = pct(q[0], W); el.style.top = pct(q[1], H); el.dataset.x = q[0]; el.dataset.y = q[1];
      el.classList.toggle("on", onN.indexOf(h) >= 0);
    });
    EDGES.forEach(function (e) {
      var el = stage.querySelector('[data-e="' + e.id + '"]'), cs = edgeStyle(ptOf(L, e.a), ptOf(L, e.b));
      Object.keys(cs).forEach(function (k) { el.style[k] = cs[k]; });
      var on = onE.indexOf(e.id) >= 0, vis = e.kind === "link" ? on : inScope(s.show, byId[e.a]) && inScope(s.show, byId[e.b]);
      el.classList.toggle("hide", !vis); el.classList.toggle("on", on);
    });
    var clKey = s.view + "|" + s.show, clHost = stage.querySelector(".net-cl");
    if (clHost.dataset.k !== clKey) clHost.dataset.k = clKey, clHost.innerHTML = L.clusters.map(function (c) {
      var n = c.ids.filter(function (id) { return inScope(s.show, byId[id]); }).length;
      return '<span class="cl" data-x="' + c.x + '" data-y="' + c.y + '" data-w="' + c.w + '"><b>' + esc(c.name) + '</b><span class="num">' + n + "</span></span>";
    }).join("");
    var host = stage.parentNode;
    Array.prototype.forEach.call(host.querySelectorAll("[data-act=nview]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === s.view)); });
    Array.prototype.forEach.call(host.querySelectorAll("[data-act=nshow]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === s.show)); });
    document.getElementById("netDetail").innerHTML = detail(sel);
    place();
  }

  /* Keep every label inside the stage: clamp sideways, flip vertically near the top or bottom. */
  function place() {
    var stage = document.getElementById("netStage"); if (!stage) return;
    var w = stage.clientWidth, h = stage.clientHeight, k = w / W, M = 4;
    Array.prototype.forEach.call(stage.querySelectorAll(".nd, .hub"), function (el) {
      var lab = el.querySelector(".lab"), cx = +el.dataset.x * k, cy = +el.dataset.y * k, lw = lab.offsetWidth, lh = lab.offsetHeight;
      var half = el.offsetHeight / 2 + 5;
      lab.style.setProperty("--lx", clamp(-lw / 2, M - cx, w - M - cx - lw) + "px");
      var hub = el.classList.contains("hub");
      var below = hub ? cy + half + lh <= h - M : cy - half - lh < M;
      lab.classList.toggle("below", below);
    });
    Array.prototype.forEach.call(stage.querySelectorAll(".cl"), function (el) {
      el.style.maxWidth = Math.max(60, +el.dataset.w * k - 10) + "px";
      var cx = +el.dataset.x * k, ty = +el.dataset.y * k, lw = el.offsetWidth, lh = el.offsetHeight;
      el.style.left = clamp(cx - lw / 2, M, w - M - lw) + "px";
      el.style.top = clamp(ty - lh, M, h - M - lh) + "px";
    });
  }
  Net.place = place;

  /* Select a person from outside the map (people search). Widens the Show filter if they are filtered out. */
  Net.select = function (id) {
    var p = byId[id], s = st(); if (!p) return;
    var patch = { sel: id }; if (!inScope(s.show, p)) patch.show = "all";
    save(patch); apply();
  };

  Net.mount = function () {
    var stage = document.getElementById("netStage"); if (!stage) return;
    apply();
    void stage.offsetWidth;
    requestAnimationFrame(function () { stage.classList.remove("no-anim"); });
    if (ro) ro.disconnect();
    if (window.ResizeObserver) { ro = new ResizeObserver(place); ro.observe(stage); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  };
  (A.mounts = A.mounts || []).push(Net.mount);

  A.actions.nview = function (el) { save({ view: el.dataset.v }); apply(); };
  A.actions.nshow = function (el) { save({ show: el.dataset.v }); apply(); };
  A.actions.nsel = function (el) {
    var id = el.dataset.id, again = st().sel === id && el.classList.contains("nd");
    save({ sel: again ? null : id }); apply();
    var n = document.querySelector('#netStage .nd[data-id="' + id + '"]');
    if (n && !el.classList.contains("nd")) n.focus({ preventScroll: true });
  };
  A.actions.nact = function (el) {
    var p = byId[el.dataset.id], v = el.dataset.v;
    u.toast(v === "Message" ? "Messaging " + first(p.name) + " is not part of this demo." : v === "intro" ? "Intro request to " + path(p).steps[1] + " is a preview only." : "Introducing " + first(p.name) + " to " + N.owner.short + " is a preview only.");
  };
})(window.Avintine);
