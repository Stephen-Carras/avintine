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
    if (a === "network") return { key: "profile", role: "member", view: A.views.network, title: "Network", wide: true };
    if (a === "company" && !b) return { redirect: "#/company/atlas" };
    if (a === "company") {
      var co = A.company.get(b);
      return co ? { key: "company", role: "member", view: A.views.company, params: { id: b }, title: co.name, wide: true }
        : { key: "none", role: "member", view: function () { return A.notFound("That company does not have a page yet."); }, title: "Not found" };
    }
    if (a === "recruiter" && !b) return { key: "board", role: "recruiter", view: A.views.recruiter, title: "Job board" };
    if (a === "recruiter" && b === "referrals") return { key: "rrefs", role: "recruiter", view: A.views.recruiterReferrals, title: "Referrals" };
    if (a === "recruiter" && b === "post") return { key: "post", role: "recruiter", view: A.views.recruiterPost, title: "Post a job" };
    return { key: "none", role: "member", view: function () { return A.notFound("That page does not exist."); }, title: "Not found" };
  }

  /* Theme: one implementation, driven by the pill's icon button. */
  function preferred() { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
  function applyTheme() {
    var t = S().theme === "dark" || S().theme === "light" ? S().theme : preferred();
    document.documentElement.setAttribute("data-theme", t);
    return t;
  }
  A.setTheme = function (t) {
    var root = document.documentElement, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) { root.classList.add("theme-anim"); clearTimeout(A.setTheme._t); A.setTheme._t = setTimeout(function () { root.classList.remove("theme-anim"); }, 320); }
    root.setAttribute("data-theme", t);
    A.store.set({ theme: t });
    Array.prototype.forEach.call(document.querySelectorAll('[data-act="theme"]'), function (b) { b.innerHTML = A.svg(t === "dark" ? "sun" : "moon", 20); });
  };

  var LOGO = '<svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="var(--accent)"/><path d="M17 48 L32 15 L47 48" fill="none" stroke="var(--onaccent)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="38" r="4.6" fill="var(--onaccent)"/></svg>';

  /* Floating pill: logo, Member/Recruiter switch, three icon links, people search, theme, avatar. */
  function shell(rt, inner) {
    var dark = applyTheme() === "dark", rec = rt.role === "recruiter";
    var newN = A.store.referrals().filter(function (r) { return r.stage === "New" && A.store.job(r.jobId) && A.store.job(r.jobId).company === A.RECRUITER_COMPANY; }).length;
    var activeN = A.store.myReferrals().filter(function (r) { return r.stage !== "Hired" && r.stage !== "Declined"; }).length;
    var items = rec
      ? [["board", "#/recruiter", "Job board", "briefcase", 0], ["rrefs", "#/recruiter/referrals", "Referrals", "share", newN], ["post", "#/recruiter/post", "Post a job", "plus", 0]]
      : [["jobs", "#/jobs", "Jobs", "briefcase", 0], ["referrals", "#/referrals", "My referrals", "share", activeN], ["profile", "#/profile", "Profile", "user", 0]];
    var links = items.map(function (i) {
      return '<a class="ib" href="' + i[1] + '" data-tip="' + i[2] + '" aria-label="' + i[2] + (i[4] ? ", " + i[4] + " pending" : "") + '"' + (i[0] === rt.key ? ' aria-current="page"' : "") + ">" + A.svg(i[3], 20) +
        (i[4] ? '<span class="ib-badge num" aria-hidden="true">' + i[4] + "</span>" : "") + "</a>";
    }).join("");
    var seg = '<div class="pseg" role="group" aria-label="Viewing as">' +
      '<a href="#/jobs"' + (!rec ? ' aria-current="true"' : "") + ">" + A.svg("user", 18) + '<span class="pseg-l">Member</span></a>' +
      '<a href="#/recruiter"' + (rec ? ' aria-current="true"' : "") + ">" + A.svg("users", 18) + '<span class="pseg-l">Recruiter</span></a></div>';
    var me = rec ? "Sam Ortiz" : "Jordan Lee";
    var header = '<div class="pillwrap"><header class="topbar" id="pill">' +
      '<a class="brand" href="#/jobs" aria-label="Avintine, home">' + LOGO + '<span class="wm">Avintine</span></a>' +
      seg + '<nav class="pnav" aria-label="Main">' + links + "</nav>" + A.search.html() +
      '<button type="button" class="ib" data-act="theme" data-tip="Theme" aria-label="Switch between light and dark theme">' + A.svg(dark ? "sun" : "moon", 20) + "</button>" +
      '<span class="me" role="img" aria-label="' + me + ', online">' + u.ini(me) + '<i class="me-dot"></i></span>' +
      "</header></div>";
    var bottom = '<nav class="botnav" aria-label="Main, bottom">' + links + '<span class="bot-sep" aria-hidden="true"></span>' +
      '<a class="ib" href="' + (rec ? "#/jobs" : "#/recruiter") + '" data-tip="' + (rec ? "Member view" : "Recruiter view") + '" aria-label="Switch to ' + (rec ? "Member" : "Recruiter") + ' view">' + A.svg(rec ? "user" : "users", 20) + "</a></nav>";
    var foot = '<footer class="pfoot"><button type="button" class="linkbtn" data-act="reset">Reset demo data</button></footer>';
    return A.search.backdrop() + header + '<main id="main" tabindex="-1"' + (rt.wide ? ' class="wide"' : "") + ">" + inner + foot + "</main>" + bottom;
  }

  /* Condense the pill while scrolling down; relax it back at the top. */
  var lastY = 0;
  function condense() {
    var p = document.getElementById("pill"); if (!p) return;
    var y = window.scrollY;
    if (y < 24) p.classList.remove("condensed");
    else if (y > lastY + 4) p.classList.add("condensed");
    lastY = y;
  }
  window.addEventListener("scroll", condense, { passive: true });
  (A.mounts = A.mounts || []).push(function () { lastY = window.scrollY; var p = document.getElementById("pill"); if (p && lastY >= 24) p.classList.add("condensed"); });

  function sig(el) { return el && el.dataset ? ["act", "k", "v", "id"].map(function (k) { return el.dataset[k] || ""; }).join("|") : ""; }

  A.render = function () {
    var r = parse(), rt = resolve(r);
    if (rt.redirect) { location.replace(rt.redirect); return; }
    var prev = document.activeElement, prevSig = prev && prev.dataset && prev.dataset.act ? sig(prev) : null, prevId = prev && prev.id;
    var params = Object.assign({ q: r.q }, rt.params || {});
    var scrollY = window.scrollY;
    document.getElementById("app").innerHTML = shell(rt, rt.view(params));
    document.title = rt.title + " · Avintine";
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
    (A.mounts || []).forEach(function (fn) { fn(); });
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
    A.ui.my.stage = "All"; A.ui.rr.stage = "All"; A.ui.rr.sel = null; A.ui.rb.status = "All"; A.ui.rb.q = ""; A.ui.company.cp = null;
    u.toast("Demo data reset."); A.render();
  };

  A.store.load();
  A.render();
})(window.Avintine);
