/* Shell, hash router, theme and event delegation */
(function (A) {
  var u = A.u, esc = u.esc, S = function () { return A.store.state; };
  var lastKey = null;

  function parse() {
    var raw = (location.hash || "").replace(/^#/, "") || "/";
    var bits = raw.split("?"), q = {};
    (bits[1] || "").split("&").forEach(function (kv) { if (kv) { var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ""); } });
    return { parts: bits[0].split("/").filter(Boolean), q: q };
  }
  function resolve(r) {
    var p = r.parts, a = p[0], b = p[1];
    if (!a) return { redirect: "#/jobs" };
    if (a === "jobs" && !b) return { key: "jobs", role: "member", view: A.views.jobs, title: "Jobs" };
    if (a === "jobs") return { key: "jobs", role: "member", view: A.views.job, params: { id: b }, title: "Role" };
    if (a === "refer" && b) return { key: "jobs", role: "member", view: A.views.refer, params: { id: b }, title: "Refer someone" };
    if (a === "referrals") return { key: "referrals", role: "member", view: A.views.referrals, title: "My referrals" };
    if (a === "profile") return { key: "profile", role: "member", view: A.views.profile, title: "Profile" };
    if (a === "recruiter" && !b) return { key: "board", role: "recruiter", view: A.views.recruiter, title: "Job board" };
    if (a === "recruiter" && b === "referrals") return { key: "rrefs", role: "recruiter", view: A.views.recruiterReferrals, title: "Referrals" };
    if (a === "recruiter" && b === "post") return { key: "post", role: "recruiter", view: A.views.recruiterPost, title: "Post a job" };
    return { key: "none", role: "member", view: function () { return A.notFound("That page does not exist."); }, title: "Not found" };
  }

  /* Theme: one source of truth for the sidebar icon button and the pinned pill button. */
  var THEME_ICON = {
    moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  };
  function preferred() { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
  function applyTheme() {
    var t = S().theme === "dark" || S().theme === "light" ? S().theme : preferred();
    document.documentElement.setAttribute("data-theme", t);
    return t;
  }
  function pillInner(t) {
    var icon = t === "dark" ? "sun" : "moon";
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-icon="' + icon + '">' + THEME_ICON[icon] + "</svg>" +
      '<span class="theme-label">' + (t === "dark" ? "Light mode" : "Dark mode") + "</span>";
  }
  function themePill(t) {
    return '<div class="theme-row"><button type="button" class="theme-btn" data-act="theme" aria-label="Switch between light and dark theme">' + pillInner(t) + "</button></div>";
  }
  function syncToggles(t) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-act="theme"]'), function (b) {
      if (b.classList.contains("theme-btn")) { b.innerHTML = pillInner(t); return; }
      b.innerHTML = u.icon(t === "dark" ? "sun" : "moon", 20);
      b.setAttribute("aria-label", "Switch to " + (t === "dark" ? "light" : "dark") + " theme");
    });
  }
  A.setTheme = function (t) {
    var root = document.documentElement, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) { root.classList.add("theme-anim"); clearTimeout(A.setTheme._t); A.setTheme._t = setTimeout(function () { root.classList.remove("theme-anim"); }, 320); }
    root.setAttribute("data-theme", t);
    A.store.set({ theme: t });
    syncToggles(t);
  };

  function shell(rt, inner) {
    var dark = applyTheme() === "dark", rec = rt.role === "recruiter";
    var newN = A.store.referrals().filter(function (r) { return r.stage === "New" && A.store.job(r.jobId) && A.store.job(r.jobId).company === A.RECRUITER_COMPANY; }).length;
    var activeN = A.store.myReferrals().filter(function (r) { return r.stage !== "Hired" && r.stage !== "Declined"; }).length;
    var items = rec
      ? [["board", "#/recruiter", "Job board", 0], ["rrefs", "#/recruiter/referrals", "Referrals", newN], ["post", "#/recruiter/post", "Post a job", 0]]
      : [["jobs", "#/jobs", "Jobs", 0], ["referrals", "#/referrals", "My referrals", activeN], ["profile", "#/profile", "Profile", 0]];
    var nav = items.map(function (i) {
      return '<a href="' + i[1] + '"' + (i[0] === rt.key ? ' aria-current="page"' : "") + "><span class=\"grow\">" + i[2] + "</span>" + (i[3] ? '<span class="badge num" aria-label="' + i[3] + ' pending">' + i[3] + "</span>" : "") + "</a>";
    }).join("");
    var who = rec ? { n: "Sam Ortiz", r: "Recruiter · Northwind" } : { n: "Jordan Lee", r: "Member" };
    return '<div class="shell"><aside class="side">' +
      '<a class="logo" href="#/"><span class="logo-mark"><svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)"/><path d="M17 48 L32 15 L47 48" fill="none" stroke="var(--onaccent)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="38" r="4.6" fill="var(--onaccent)"/></svg></span>Avintine</a>' +
      '<div class="seg" role="group" aria-label="Viewing as"><a href="#/jobs"' + (!rec ? ' aria-current="true"' : "") + '>Member</a><a href="#/recruiter"' + (rec ? ' aria-current="true"' : "") + ">Recruiter</a></div>" +
      '<nav class="nav" aria-label="Main">' + nav + "</nav>" +
      '<div class="who">' + u.avatar(who.n, 40) + '<span class="grow"><span style="display:block;font-size:14px;font-weight:600">' + who.n + '</span><span class="muted small" style="display:block">' + who.r + "</span></span>" +
      '<button type="button" class="iconbtn" data-act="theme" aria-label="Switch to ' + (dark ? "light" : "dark") + ' theme">' + u.icon(dark ? "sun" : "moon", 20) + "</button></div>" +
      '<button type="button" class="linkbtn" data-act="reset">Reset demo data</button></aside>' +
      '<main id="main" tabindex="-1">' + themePill(dark ? "dark" : "light") + inner + "</main></div>";
  }

  function sig(el) { return el && el.dataset ? ["act", "k", "v", "id"].map(function (k) { return el.dataset[k] || ""; }).join("|") : ""; }

  A.render = function () {
    var r = parse(), rt = resolve(r);
    if (rt.redirect) { location.replace(rt.redirect); return; }
    var prev = document.activeElement, prevSig = prev && prev.dataset && prev.dataset.act ? sig(prev) : null, prevId = prev && prev.id;
    var params = Object.assign({ q: r.q }, rt.params || {});
    var scrollY = window.scrollY;
    document.getElementById("app").innerHTML = shell(rt, rt.view(params));
    document.title = rt.title + " · Avintine";
    (A.mounts || []).forEach(function (fn) { fn(); });
    var routeKey = location.hash;
    if (A.ui.refocus) {
      var t = u.$(A.ui.refocus); A.ui.refocus = null;
      if (t) { t.focus(); window.scrollTo(0, 0); }
    } else if (routeKey !== lastKey) {
      var h = u.$("#h1") || u.$("#main"); if (h) h.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else {
      window.scrollTo(0, scrollY);
      var el = null;
      if (prevSig) { Array.prototype.forEach.call(document.querySelectorAll("[data-act]"), function (n) { if (!el && sig(n) === prevSig) el = n; }); }
      else if (prevId) el = document.getElementById(prevId);
      if (el) el.focus({ preventScroll: true });
    }
    lastKey = routeKey;
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act]");
    if (!t || t.disabled) return;
    var fn = A.actions[t.dataset.act];
    if (fn) fn(t, e);
  });
  document.addEventListener("input", function (e) {
    var t = e.target; if (t.dataset && t.dataset.input && A.inputs[t.dataset.input]) A.inputs[t.dataset.input](t, e);
  });
  document.addEventListener("change", function (e) {
    var t = e.target; if (t.dataset && t.dataset.change && A.changes[t.dataset.change]) A.changes[t.dataset.change](t, e);
  });
  window.addEventListener("hashchange", A.render);

  A.actions.theme = function () { A.setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"); };
  A.actions.reset = function () {
    A.store.reset(); A.ui.refer = null; A.ui.notice = null; A.ui.jobs.q = ""; A.ui.jobs.mode = "All"; A.ui.jobs.dept = "All"; A.ui.jobs.bonus = false; A.ui.jobs.saved = false;
    A.ui.my.stage = "All"; A.ui.rr.stage = "All"; A.ui.rr.sel = null; A.ui.rb.status = "All"; A.ui.rb.q = "";
    u.toast("Demo data reset."); A.render();
  };

  A.store.load();
  A.render();
})(window.Avintine);
