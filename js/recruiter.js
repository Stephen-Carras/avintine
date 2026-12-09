/* Recruiter screens for Northwind: job board, referrals inbox, post a job */
(function (A) {
  var u = A.u, esc = u.esc, CO = A.RECRUITER_COMPANY;
  var RB = A.ui.rb = { status: "All", q: "" };
  var RR = A.ui.rr = { job: "all", stage: "All", sel: null };
  var PF = A.ui.post = null;
  function blankPost() { return { title: "", dept: "Design", loc: "", mode: "Remote", type: "Full-time", salary: "", desc: "", bonusOn: false, bonus: "" }; }

  function myJobs() { return A.store.companyJobs(CO); }
  function liveRefs(jobId) { return A.store.jobReferrals(jobId).filter(function (r) { return r.stage !== "Declined"; }); }
  function companyRefs() { var ids = myJobs().map(function (j) { return j.id; }); return A.store.referrals().filter(function (r) { return ids.indexOf(r.jobId) >= 0; }); }

  /* ---------- Job board ---------- */
  function boardRows() {
    var q = RB.q.trim().toLowerCase();
    return myJobs().filter(function (j) {
      return (RB.status === "All" || j.status === RB.status) && (!q || (j.title + " " + j.dept + " " + j.loc).toLowerCase().indexOf(q) >= 0);
    }).map(function (j) {
      var jr = liveRefs(j.id), names = [];
      jr.forEach(function (r) { var n = A.store.referrer(r).name; if (names.indexOf(n) < 0) names.push(n); });
      var act = j.status === "Open" ? ["Close role", "Closed"] : j.status === "Closed" ? ["Reopen", "Open"] : ["Publish", "Open"];
      return '<div class="item"><div class="grow" style="flex-basis:320px"><div class="row-flex" style="gap:12px"><h3>' + esc(j.title) + '</h3><span class="row-flex muted small" style="gap:8px"><span class="dot ' + j.status.toLowerCase() + '"></span>' + j.status + "</span></div>" +
        '<div class="muted" style="margin-top:6px;font-size:14px">' + [j.dept, j.loc, j.mode, j.type].map(esc).join(" · ") + '</div><div class="muted small" style="margin-top:4px">' + esc(u.postedLabel(j)) + (j.bonus ? " · Referral bonus " + u.money(j.bonus) : "") + "</div></div>" +
        '<a href="#/recruiter/referrals?job=' + esc(j.id) + '" class="row-flex" style="flex-wrap:nowrap;min-height:48px;gap:12px" aria-label="View ' + jr.length + " referrals for " + esc(j.title) + '">' + (names.length ? u.stack(names, 36) : "") + '<span><span class="num" style="display:block;font-size:20px;font-weight:600;line-height:1">' + jr.length + '</span><span class="muted small">referrals</span></span></a>' +
        '<button type="button" class="btn gho sm" data-act="jobstatus" data-id="' + esc(j.id) + '" data-to="' + act[1] + '">' + act[0] + "</button></div>";
    }).join("") || '<div class="empty">No roles match. Try a different filter.</div>';
  }
  A.views.recruiter = function () {
    var jobs = myJobs(), refs = companyRefs();
    var stats = [
      { v: jobs.filter(function (j) { return j.status === "Open"; }).length, l: "Open roles", n: jobs.filter(function (j) { return j.status === "Draft"; }).length + " in draft" },
      { v: refs.filter(function (r) { return r.stage === "New"; }).length, l: "New referrals", n: "Waiting for a first look" },
      { v: refs.filter(function (r) { return r.stage === "Interview"; }).length, l: "In interview", n: "Across all roles" },
      { v: refs.filter(function (r) { return r.stage === "Hired"; }).length, l: "Hired by referral", n: "Since October" }
    ];
    var chips = ["All", "Open", "Draft", "Closed"].map(function (s) {
      var n = s === "All" ? jobs.length : jobs.filter(function (j) { return j.status === s; }).length;
      return u.chip(s, RB.status === s, 'data-act="rbstatus" data-v="' + s + '"', n);
    }).join("");
    var notice = A.ui.notice ? '<div class="notice" role="status"><span>' + esc(A.ui.notice) + '</span><button type="button" data-act="dismiss">Dismiss</button></div>' : "";
    return '<div class="wrap">' + notice + '<div class="row-flex between" style="align-items:flex-end;gap:20px"><div><div class="lb">Job board</div><h1 class="page" id="h1" tabindex="-1">Open roles</h1><p class="sub">Every role you post, and the referrals it has earned.</p></div><a class="btn pri" href="#/recruiter/post">Post a job</a></div>' +
      '<div class="stats" style="margin-top:36px">' + stats.map(function (s) { return '<div class="stat"><div class="v num">' + s.v + '</div><div class="l">' + s.l + '</div><div class="muted small" style="margin-top:2px">' + s.n + "</div></div>"; }).join("") + "</div>" +
      '<div class="row-flex between" style="margin-top:40px;gap:16px"><div class="chips" role="group" aria-label="Filter by status">' + chips + '</div><div style="flex:0 1 280px;min-width:200px"><label for="rbq" class="sr">Search roles</label><input id="rbq" class="fi" type="search" placeholder="Search roles" value="' + esc(RB.q) + '" data-input="rbq" autocomplete="off"></div></div>' +
      '<div class="list" id="rbrows" style="margin-top:16px">' + boardRows() + "</div></div>";
  };
  A.actions.rbstatus = function (el) { RB.status = el.dataset.v; A.render(); };
  A.inputs.rbq = function (el) { RB.q = el.value; u.$("#rbrows").innerHTML = boardRows(); };
  A.actions.dismiss = function () { A.ui.notice = null; A.render(); };
  A.actions.jobstatus = function (el) {
    var j = A.store.job(el.dataset.id), to = el.dataset.to;
    A.store.setJobStatus(j.id, to);
    var live = j.status === "Draft";
    A.ui.notice = live ? j.title + " is now live on the job board." : j.title + (to === "Closed" ? " is closed." : " is open again.");
    A.render();
  };

  /* ---------- Referrals ---------- */
  A.views.recruiterReferrals = function (p) {
    RR.job = p.q.job || "all";
    var inJob = companyRefs().filter(function (r) { return RR.job === "all" || r.jobId === RR.job; });
    var stages = ["All"].concat(A.STAGES, ["Declined"]);
    var shown = inJob.filter(function (r) { return RR.stage === "All" || r.stage === RR.stage; });
    var cur = shown.filter(function (r) { return r.id === RR.sel; })[0] || shown[0];
    var opts = '<option value="all"' + (RR.job === "all" ? " selected" : "") + ">All roles</option>" + myJobs().map(function (j) { return '<option value="' + esc(j.id) + '"' + (RR.job === j.id ? " selected" : "") + ">" + esc(j.title) + "</option>"; }).join("");
    var list = shown.map(function (r) {
      var c = A.store.candidate(r), j = A.store.job(r.jobId), who = A.store.referrer(r);
      return '<button type="button" class="sel" data-act="rrpick" data-id="' + esc(r.id) + '" aria-pressed="' + (cur && cur.id === r.id) + '">' + u.avatar(c.name, 48) +
        '<span class="grow"><span style="display:block;font-weight:600">' + esc(c.name) + '</span><span class="muted small" style="display:block">' + esc(j.title) + '</span><span class="muted small" style="display:block">Referred by ' + esc(who.name) + '</span></span><span class="right">' + u.stage(r.stage) + '<span class="muted small" style="display:block;margin-top:6px">' + esc(u.fmtDate(r.date)) + "</span></span></button>";
    }).join("") || '<div class="empty">No referrals in this view yet.</div>';

    var detail = "";
    if (cur) {
      var c = A.store.candidate(cur), j = A.store.job(cur.jobId), who = A.store.referrer(cur);
      var idx = A.STAGES.indexOf(cur.stage), declined = cur.stage === "Declined";
      var next = idx >= 0 && idx < A.STAGES.length - 1 ? A.STAGES[idx + 1] : null;
      detail = '<div class="col-side card" style="flex-basis:400px"><div class="row-flex" style="flex-wrap:nowrap;gap:16px">' + u.avatar(c.name, 64) + '<div><h2 style="font-size:26px;font-weight:600;letter-spacing:-0.025em">' + esc(c.name) + '</h2><div class="muted">' + esc((c.role || "") + (c.company ? " at " + c.company : "")) + "</div></div></div>" +
        '<p class="muted small" style="margin-top:10px">For ' + esc(j.title) + (c.email ? " · Invited by email, not on Avintine yet" : "") + "</p>" +
        '<div class="lb" style="margin-top:28px">Vouched for by</div><div class="row-flex" style="margin-top:12px;flex-wrap:nowrap">' + u.avatar(who.name, 40) + '<div><div style="font-weight:600">' + esc(who.name) + '</div><div class="muted small">' + esc(who.role + " at " + who.company) + "</div></div></div>" +
        '<p style="margin-top:16px;font-size:20px;line-height:1.4;letter-spacing:-0.015em;font-weight:500">“' + esc(cur.quote) + '”</p><p class="muted small" style="margin-top:8px">' + esc(cur.rel) + "</p>" +
        (c.skills && c.skills.length ? '<div class="lb" style="margin-top:28px">Skills</div><ul class="chips" style="margin-top:12px">' + c.skills.map(function (s) { return '<li class="pill">' + esc(s) + "</li>"; }).join("") + "</ul>" : "") +
        '<div class="lb" style="margin-top:28px">Progress</div><div style="margin-top:12px">' + u.timeline(cur.stage) + "</div>" +
        '<div class="row-flex" style="margin-top:32px"><button type="button" class="btn pri" data-act="rradv" data-id="' + esc(cur.id) + '"' + (declined || !next ? " disabled" : "") + ">" + (declined ? "Declined" : next ? "Move to " + next : "Hired") + '</button><button type="button" class="btn gho" data-act="rrdec" data-id="' + esc(cur.id) + '">' + (declined ? "Restore" : "Decline") + "</button></div></div>";
    }
    return '<div class="wrap"><div class="row-flex between" style="align-items:flex-end;gap:20px"><div><div class="lb">Referrals</div><h1 class="page" id="h1" tabindex="-1">People vouched for</h1><p class="sub">Introductions from people your candidates know.</p></div>' +
      '<div style="flex:0 1 300px;min-width:220px" class="field"><label class="lb" for="rrj">Role</label><select id="rrj" class="fi" data-change="rrjob">' + opts + "</select></div></div>" +
      '<div class="chips" role="group" aria-label="Filter by stage" style="margin-top:32px">' + stages.map(function (s) {
        return u.chip(s, RR.stage === s, 'data-act="rrstage" data-v="' + s + '"', s === "All" ? inJob.length : inJob.filter(function (r) { return r.stage === s; }).length);
      }).join("") + "</div>" +
      '<div class="cols" style="margin-top:24px;gap:24px"><div class="col-main" style="flex-basis:380px;border-top:1px solid var(--line)">' + list + "</div>" + detail + "</div></div>";
  };
  A.changes.rrjob = function (el) { RR.stage = "All"; RR.sel = null; location.hash = "#/recruiter/referrals" + (el.value === "all" ? "" : "?job=" + el.value); };
  A.actions.rrstage = function (el) { RR.stage = el.dataset.v; RR.sel = null; A.render(); };
  A.actions.rrpick = function (el) { RR.sel = el.dataset.id; A.render(); };
  function stageOf(id) { return A.store.referrals().filter(function (r) { return r.id === id; })[0]; }
  A.actions.rradv = function (el) {
    var r = stageOf(el.dataset.id), i = A.STAGES.indexOf(r.stage);
    if (i >= 0 && i < A.STAGES.length - 1) { A.store.setStage(r.id, A.STAGES[i + 1]); RR.sel = r.id; RR.stage = "All"; u.toast(A.store.candidate(r).name + " moved to " + A.STAGES[i + 1] + "."); A.render(); }
  };
  A.actions.rrdec = function (el) {
    var r = stageOf(el.dataset.id), d = r.stage === "Declined";
    A.store.setStage(r.id, d ? "New" : "Declined"); RR.sel = r.id; RR.stage = "All"; A.render();
  };

  /* ---------- Post a job ---------- */
  function pvHtml() {
    var f = PF;
    return '<div class="row-flex muted small" style="gap:8px"><span class="dot open"></span>Open · ' + CO + "</div>" +
      '<h2 style="margin-top:14px;font-size:28px;line-height:1.1;letter-spacing:-0.03em;font-weight:600">' + esc(f.title.trim() || "Role title") + "</h2>" +
      '<div class="muted" style="margin-top:10px;line-height:1.5">' + [f.dept, f.loc.trim() || "Location", f.mode, f.type].map(esc).join(" · ") + "</div>" +
      (f.salary.trim() ? '<div style="margin-top:14px;font-weight:600">' + esc(f.salary) + "</div>" : "") +
      '<p class="muted" style="margin-top:16px;line-height:1.55">' + esc(f.desc.trim() || "A short description of the role appears here as you type.") + "</p>" +
      (f.bonusOn ? '<div class="bonus" style="margin-top:20px">Referral bonus ' + esc(f.bonus.trim()) + "</div>" : "");
  }
  A.views.recruiterPost = function () {
    if (!PF) PF = A.ui.post = blankPost();
    var f = PF;
    function pills(key, opts) { return '<div class="chips">' + opts.map(function (o) { return u.chip(o, f[key] === o, 'data-act="pfpill" data-k="' + key + '" data-v="' + o + '"'); }).join("") + "</div>"; }
    function inp(id, label, key, ph, type) { return '<div class="field"><label class="lb" for="' + id + '">' + label + '</label><input id="' + id + '" class="fi" type="' + (type || "text") + '" placeholder="' + esc(ph) + '" value="' + esc(f[key]) + '" data-input="pf" data-k="' + key + '" autocomplete="off"></div>'; }
    return '<div class="wrap"><div class="lb">New role</div><h1 class="page" id="h1" tabindex="-1">Post a job</h1><p class="sub">It appears on the job board and becomes referable right away.</p>' +
      '<div class="cols" style="margin-top:36px;gap:40px"><div class="col-main" style="flex-basis:440px;display:flex;flex-direction:column;gap:24px">' +
      '<div class="field"><label class="lb" for="pf-title">Role title</label><input id="pf-title" class="fi" type="text" placeholder="Senior Product Designer" value="' + esc(f.title) + '" data-input="pf" data-k="title" aria-describedby="pf-err" autocomplete="off"><span class="err" id="pf-err" role="alert"></span></div>' +
      '<div class="cols" style="gap:16px"><div class="field grow" style="flex-basis:200px"><label class="lb" for="pf-dept">Team</label><select id="pf-dept" class="fi" data-change="pfsel" data-k="dept">' + Object.keys(A.DEPT).map(function (d) { return "<option" + (f.dept === d ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></div>" +
      '<div class="grow" style="flex-basis:200px">' + inp("pf-loc", "Location", "loc", "Seattle, WA") + "</div></div>" +
      '<div class="field"><span class="lb">Work style</span>' + pills("mode", ["Remote", "Hybrid", "On-site"]) + "</div>" +
      '<div class="field"><span class="lb">Employment</span>' + pills("type", ["Full-time", "Part-time", "Contract"]) + "</div>" +
      inp("pf-sal", "Salary range (optional)", "salary", "$150,000 to $190,000") +
      '<div class="field"><label class="lb" for="pf-desc">About the role</label><textarea id="pf-desc" class="fi" style="height:160px" placeholder="What the person will do, and what great looks like." data-input="pf" data-k="desc">' + esc(f.desc) + "</textarea></div>" +
      '<div class="row-flex between card tight"><div><div style="font-weight:600">Referral bonus</div><div class="muted small">Reward people who refer a hire</div></div>' + u.switchBtn(f.bonusOn, "pfbonus", "Referral bonus") + "</div>" +
      (f.bonusOn ? inp("pf-bonus", "Bonus amount", "bonus", "$2,500") : "") +
      '<div class="row-flex"><button type="button" class="btn pri" data-act="pfpub">Publish role</button><button type="button" class="btn gho" data-act="pfdraft">Save as draft</button><a class="btn" href="#/recruiter" data-act="pfcancel" style="color:var(--muted)">Cancel</a></div></div>' +
      '<div class="col-side" style="flex-basis:320px"><div class="lb">Preview on the job board</div><div class="card" id="pv" style="margin-top:12px" aria-live="polite">' + pvHtml() + "</div></div></div></div>";
  };
  A.inputs.pf = function (el) { PF[el.dataset.k] = el.value; var pv = u.$("#pv"); if (pv) pv.innerHTML = pvHtml(); if (el.dataset.k === "title") u.$("#pf-err").textContent = ""; };
  A.changes.pfsel = function (el) { PF[el.dataset.k] = el.value; u.$("#pv").innerHTML = pvHtml(); };
  A.actions.pfpill = function (el) { PF[el.dataset.k] = el.dataset.v; A.render(); };
  A.actions.pfbonus = function () { PF.bonusOn = !PF.bonusOn; A.render(); };
  A.actions.pfcancel = function () { PF = A.ui.post = null; };
  function submit(status) {
    if (PF.title.trim().length < 2) { u.$("#pf-err").textContent = "Add a role title to continue."; u.$("#pf-title").focus(); return; }
    var f = PF;
    var j = A.store.addJob({
      title: f.title.trim(), dept: f.dept, loc: f.loc.trim() || "Location to be set", mode: f.mode, type: f.type, status: status,
      posted: status === "Open" ? A.store.today() : null, salary: f.salary.trim() || "Not listed", bonus: f.bonusOn ? parseInt(String(f.bonus).replace(/[^0-9]/g, ""), 10) || 0 : 0,
      summary: f.desc.trim() || "No description yet."
    });
    A.ui.notice = j.title + (status === "Open" ? " is live on the job board." : " saved as a draft.");
    PF = A.ui.post = null; RB.status = "All"; RB.q = "";
    location.hash = "#/recruiter";
  }
  A.actions.pfpub = function () { submit("Open"); };
  A.actions.pfdraft = function () { submit("Draft"); };
})(window.Avintine);
