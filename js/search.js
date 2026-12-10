/* People search in the floating pill. Uses the same 52 people as the network map (js/data/network.js). */
(function (A) {
  var u = A.u, esc = u.esc, N = A.network;
  var REL = { b: "Mutual", j: "Knows " + N.owner.short, y: "Your network" };
  var S = { open: false, q: "", list: [], active: -1, timer: null, pending: null };
  var $ = function (id) { return document.getElementById(id); };
  var calm = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /* Ranking: first or full name starts with the query, then name contains it, then role, company, region or city. */
  function rank(q) {
    q = q.trim().toLowerCase();
    if (!q) return { title: "Suggested · mutual connections", list: N.people.filter(function (p) { return p.rel === "b"; }).slice(0, 5), suggest: true };
    var hits = [];
    N.people.forEach(function (p) {
      var name = p.name.toLowerCase(), tier;
      if (name.split(" ")[0].indexOf(q) === 0 || name.indexOf(q) === 0) tier = 0;
      else if (name.indexOf(q) >= 0) tier = 1;
      else if ([p.role, p.company, p.region, p.city].join(" · ").toLowerCase().indexOf(q) >= 0) tier = 2;
      else return;
      hits.push({ p: p, t: tier });
    });
    hits.sort(function (a, b) { return a.t - b.t || (a.p.rel === "b" ? 0 : 1) - (b.p.rel === "b" ? 0 : 1) || a.p.name.localeCompare(b.p.name); });
    return { title: "People · " + hits.length, list: hits.slice(0, 6).map(function (h) { return h.p; }), total: hits.length };
  }

  A.search = {
    rank: rank,
    html: function () {
      return '<div class="srch">' +
        '<button type="button" class="ib srch-btn" data-act="sopen" data-tip="Search" aria-label="Search people">' + A.svg("search", 20) + "</button>" +
        '<label class="srch-f" for="pq"><span class="sr">Search people</span>' + A.svg("search", 18) +
        '<input id="pq" type="text" autocomplete="off" spellcheck="false" placeholder="Search people" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="pq-list"></label>' +
        '<div class="sr-dd" id="pq-list" role="listbox" aria-label="People" hidden></div></div>';
    },
    backdrop: function () { return '<div class="sr-back" id="srBack" hidden></div>'; }
  };

  function announce(msg) { var l = $("live"); if (!l) return; l.textContent = ""; setTimeout(function () { l.textContent = msg; }, 30); }

  function paint() {
    var box = $("pq-list"), inp = $("pq"); if (!box || !inp) return;
    var r = rank(S.q);
    S.list = r.list;
    S.active = r.list.length && !r.suggest ? 0 : -1;
    box.innerHTML = '<div class="sr-t" role="presentation">' + esc(r.title) + "</div>" + (r.list.length ? r.list.map(function (p, i) {
      return '<div class="sr-row" role="option" id="pq-o' + i + '" data-id="' + p.id + '" aria-selected="false">' +
        '<span class="sr-b' + (p.rel === "b" ? " mut" : "") + '" aria-hidden="true">' + esc(u.ini(p.name)) + "</span>" +
        '<span class="sr-tx"><span class="sr-n">' + esc(p.name) + '</span><span class="sr-m">' + esc(p.role + " at " + p.company + " · " + p.city) + "</span></span>" +
        '<span class="sr-p' + (p.rel === "b" ? " mut" : "") + '">' + esc(REL[p.rel]) + "</span></div>";
    }).join("") : '<p class="sr-empty">No one found. Try a company or a city.</p>');
    setActive(S.active);
    announce(r.suggest ? r.list.length + " suggested mutual connections" : r.total ? r.total + (r.total === 1 ? " person" : " people") + " found" + (r.total > 6 ? ", showing 6" : "") : "No one found");
  }

  function setActive(i) {
    var inp = $("pq"), rows = document.querySelectorAll("#pq-list .sr-row");
    S.active = i;
    Array.prototype.forEach.call(rows, function (row, k) { row.setAttribute("aria-selected", String(k === i)); });
    if (i >= 0 && rows[i]) { inp.setAttribute("aria-activedescendant", rows[i].id); rows[i].scrollIntoView({ block: "nearest" }); }
    else inp.removeAttribute("aria-activedescendant");
  }

  function open() {
    var inp = $("pq"); if (!inp) return;
    if (!S.open) { S.open = true; S.q = inp.value; paint(); }
    $("pq-list").hidden = false; $("srBack").hidden = false;
    inp.setAttribute("aria-expanded", "true");
    $("pill").classList.add("searching");
  }
  function close(clear) {
    var inp = $("pq"); clearTimeout(S.timer);
    S.open = false; S.active = -1;
    if (!inp) return;
    if (clear) { inp.value = ""; S.q = ""; }
    $("pq-list").hidden = true; $("srBack").hidden = true;
    inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant");
    if (clear || !inp.value) $("pill").classList.remove("searching");
  }

  /* Show the chosen person on the profile's network map, opening the profile first if needed. */
  function focusPerson(id) {
    A.net.select(id);
    var sec = $("s-map"); if (sec) sec.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    var dot = document.querySelector('#netStage .nd[data-id="' + id + '"]'); if (dot) dot.focus({ preventScroll: true });
  }
  function choose(id) {
    close(true);
    var inp = $("pq"); if (inp) inp.blur();
    if (/^#\/profile/.test(location.hash)) focusPerson(id);
    else { S.pending = id; location.hash = "#/profile"; }
  }
  (A.mounts = A.mounts || []).push(function () {
    S.open = false;
    if (S.pending && $("netStage")) { var id = S.pending; S.pending = null; focusPerson(id); }
  });

  A.actions.sopen = function () { $("pill").classList.add("searching"); $("pq").focus(); };

  document.addEventListener("focusin", function (e) { if (e.target.id === "pq") open(); });
  document.addEventListener("click", function (e) {
    if (e.target.id === "pq") { open(); return; }
    if (e.target.id === "srBack") { close(false); $("pill").classList.remove("searching"); return; }
    var row = e.target.closest && e.target.closest("#pq-list .sr-row");
    if (row) choose(row.dataset.id);
  });
  document.addEventListener("mousedown", function (e) { if (e.target.closest && e.target.closest("#pq-list")) e.preventDefault(); });
  document.addEventListener("mousemove", function (e) {
    var row = e.target.closest && e.target.closest("#pq-list .sr-row");
    if (row) { var i = Array.prototype.indexOf.call(row.parentNode.querySelectorAll(".sr-row"), row); if (i !== S.active) setActive(i); }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id !== "pq") return;
    clearTimeout(S.timer);
    S.timer = setTimeout(function () { S.q = e.target.value; if (!S.open) open(); else paint(); }, 80);
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target, inp = $("pq");
    if (t && t.id === "pq") {
      var n = S.list.length;
      if (e.key === "ArrowDown" && n) { e.preventDefault(); if (!S.open) open(); setActive((S.active + 1) % n); }
      else if (e.key === "ArrowUp" && n) { e.preventDefault(); setActive(S.active <= 0 ? n - 1 : S.active - 1); }
      else if (e.key === "Enter") {
        e.preventDefault();
        if (S.timer && inp.value !== S.q) { clearTimeout(S.timer); S.q = inp.value; paint(); }
        var p = S.list[S.active >= 0 ? S.active : 0]; if (p && S.list.length) choose(p.id);
      }
      else if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "Tab") close(false);
      return;
    }
    if (!inp) return;
    var typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $("pill").classList.add("searching"); inp.focus(); }
    else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); $("pill").classList.add("searching"); inp.focus(); }
  });
})(window.Avintine);
