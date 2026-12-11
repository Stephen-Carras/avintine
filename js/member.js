/* Member screens: job board, job detail, refer flow, My referrals */
(function (A) {
  var u = A.u, esc = u.esc, S = function () { return A.store.state; };
  A.views = A.views || {};

  /* ---------- Job board ---------- */
  var JB = A.ui.jobs = { q: "", mode: "All", dept: "All", bonus: false, saved: false, sort: "new" };

  function filteredJobs() {
    var q = JB.q.trim().toLowerCase();
    var L = A.store.jobs().filter(function (j) {
      if (j.status !== "Open") return false;
      if (JB.mode !== "All" && j.mode !== JB.mode) return false;
      if (JB.dept !== "All" && j.dept !== JB.dept) return false;
      if (JB.bonus && !j.bonus) return false;
      if (JB.saved && S().saved.indexOf(j.id) < 0) return false;
      if (q && (j.title + " " + j.company + " " + j.dept + " " + j.loc).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    L.sort(function (a, b) {
      if (JB.sort === "bonus") return (b.bonus || 0) - (a.bonus || 0);
      return (b.posted || "").localeCompare(a.posted || "");
    });
    return L;
  }

  function jobCard(j) {
    var know = u.whoWorksAt(j.company), saved = S().saved.indexOf(j.id) >= 0;
    var mine = A.store.myReferrals().filter(function (r) { return r.jobId === j.id; }).length;
    var knowTxt = know.length === 1 ? know[0].name + " works here" : know.length > 1 ? know.length + " people you know work here" : "";
    var meta = [u.coLink(j.company)].concat([j.dept, j.loc, j.mode, j.type].map(esc)).join(" · ");
    var foot = [esc(j.salary), esc(u.postedLabel(j))];
    if (knowTxt) foot.push(esc(knowTxt));
    if (mine) foot.push("You referred " + mine);
    return '<article class="item">' +
      '<span class="mono" aria-hidden="true">' + esc(j.company[0]) + "</span>" +
      '<div class="grow" style="flex-basis:300px"><h3><a href="#/jobs/' + esc(j.id) + '">' + esc(j.title) + "</a></h3>" +
      '<div class="muted" style="margin-top:4px;font-size:14px">' + meta + "</div>" +
      '<div class="muted small" style="margin-top:4px">' + foot.join(" · ") + "</div></div>" +
      (j.bonus ? '<span class="bonus">' + u.icon("gift", 14) + " " + u.money(j.bonus) + " bonus</span>" : "") +
      '<button type="button" class="iconbtn" data-act="save" data-id="' + esc(j.id) + '" aria-pressed="' + saved + '" aria-label="' + (saved ? "Unsave " : "Save ") + esc(j.title) + '">' + u.icon("bookmark", 20, saved) + "</button>" +
      '<a class="btn pri sm" href="#/refer/' + esc(j.id) + '">Refer someone</a></article>';
  }
  function jobList() {
    var L = filteredJobs();
    return L.length ? L.map(jobCard).join("") : '<div class="empty">No roles match those filters. Try clearing one.</div>';
  }

  A.views.jobs = function () {
    var depts = ["All"].concat(Object.keys(A.DEPT));
    var modes = ["All", "Remote", "Hybrid", "On-site"];
    var n = filteredJobs().length;
    return '<div class="wrap">' +
      '<div class="lb">Jobs</div><h1 class="page" id="h1" tabindex="-1">Roles you can refer for</h1>' +
      '<p class="sub">Find a role, think of someone great, and make the introduction.</p>' +
      '<div class="row-flex between" style="margin-top:32px;gap:16px">' +
        '<div class="chips" role="group" aria-label="Work style">' + modes.map(function (m) { return u.chip(m, JB.mode === m, 'data-act="jobf" data-k="mode" data-v="' + m + '"'); }).join("") + "</div>" +
        '<div style="flex:0 1 320px;min-width:200px"><label for="jq" class="sr">Search roles</label><input id="jq" class="fi" type="search" placeholder="Search roles or companies" value="' + esc(JB.q) + '" data-input="jobq" autocomplete="off"></div>' +
      "</div>" +
      '<div class="row-flex" style="margin-top:16px;gap:12px">' +
        '<div style="flex:0 1 200px"><label for="jd" class="sr">Team</label><select id="jd" class="fi" data-change="jobdept">' + depts.map(function (d) { return '<option value="' + d + '"' + (JB.dept === d ? " selected" : "") + ">" + (d === "All" ? "All teams" : d) + "</option>"; }).join("") + "</select></div>" +
        u.chip("Referral bonus", JB.bonus, 'data-act="jobtoggle" data-k="bonus"') +
        u.chip("Saved", JB.saved, 'data-act="jobtoggle" data-k="saved"') +
        '<div style="flex:0 1 200px;margin-left:auto"><label for="js" class="sr">Sort roles</label><select id="js" class="fi" data-change="jobsort"><option value="new"' + (JB.sort === "new" ? " selected" : "") + '>Newest first</option><option value="bonus"' + (JB.sort === "bonus" ? " selected" : "") + ">Highest bonus</option></select></div>" +
      "</div>" +
      '<p class="muted small" style="margin-top:20px" id="jobcount" aria-live="polite">' + n + (n === 1 ? " open role" : " open roles") + "</p>" +
      '<div class="list" id="joblist" style="margin-top:8px">' + jobList() + "</div></div>";
  };
  A.actions.jobf = function (el) { JB[el.dataset.k] = el.dataset.v; A.render(); };
  A.actions.jobtoggle = function (el) { JB[el.dataset.k] = !JB[el.dataset.k]; A.render(); };
  A.changes.jobdept = function (el) { JB.dept = el.value; A.render(); };
  A.changes.jobsort = function (el) { JB.sort = el.value; A.render(); };
  A.inputs.jobq = function (el) {
    JB.q = el.value;
    var n = filteredJobs().length;
    u.$("#joblist").innerHTML = jobList();
    u.$("#jobcount").textContent = n + (n === 1 ? " open role" : " open roles");
  };
  A.actions.save = function (el) {
    var j = A.store.job(el.dataset.id);
    var on = A.store.toggleSaved(el.dataset.id);
    u.toast(on ? "Saved " + (j ? j.title : "role") : "Removed from saved");
    A.render();
  };

  /* ---------- Job detail ---------- */
  A.views.job = function (p) {
    var j = A.store.job(p.id);
    if (!j) return notFound("That role could not be found.");
    var co = A.companies[j.company] || { blurb: "", hq: "", size: "" };
    var d = A.DEPT[j.dept] || { resp: [], req: [] };
    var know = u.whoWorksAt(j.company);
    var mine = A.store.myReferrals().filter(function (r) { return r.jobId === j.id; });
    var saved = S().saved.indexOf(j.id) >= 0, open = j.status === "Open";
    var side = '<div class="card">' +
      (j.bonus ? '<div class="bonus">' + u.icon("gift", 14) + " " + u.money(j.bonus) + " referral bonus</div>" : '<div class="lb">Referral</div>') +
      '<p style="margin-top:14px;font-size:17px;font-weight:600;letter-spacing:-0.01em">' + (open ? "Know someone who fits?" : "This role is no longer open.") + "</p>" +
      '<p class="muted" style="margin-top:6px;font-size:14px">' + (j.bonus ? "If your referral is hired and stays 90 days, you receive the bonus. Sample terms for this demo." : "Your vouch goes straight to the hiring team with your note attached.") + "</p>" +
      '<div class="row-flex" style="margin-top:20px">' +
      (open ? '<a class="btn acc" href="#/refer/' + esc(j.id) + '">Refer someone</a>' : '<span class="btn gho" aria-disabled="true">Closed</span>') +
      '<button type="button" class="btn gho" data-act="save" data-id="' + esc(j.id) + '" aria-pressed="' + saved + '">' + u.icon("bookmark", 18, saved) + (saved ? "Saved" : "Save") + "</button></div></div>" +
      '<div class="card" style="margin-top:16px"><div class="lb">People you know at ' + esc(j.company) + "</div>" +
      (know.length ? '<ul style="margin-top:14px;display:flex;flex-direction:column;gap:14px">' + know.map(function (k) {
        return '<li class="row-flex" style="gap:12px;flex-wrap:nowrap">' + u.avatar(k.name, 40) + '<span><span style="display:block;font-weight:600">' + esc(k.name) + '</span><span class="muted small">' + esc(k.role) + "</span></span></li>";
      }).join("") + "</ul>" : '<p class="muted" style="margin-top:12px;font-size:14px">None of your connections work here yet.</p>') + "</div>" +
      (mine.length ? '<div class="card" style="margin-top:16px"><div class="lb">Your referrals for this role</div><ul style="margin-top:14px;display:flex;flex-direction:column;gap:14px">' + mine.map(function (r) {
        var c = A.store.candidate(r);
        return '<li class="row-flex between" style="flex-wrap:nowrap"><span style="font-weight:600">' + esc(c.name) + "</span>" + u.stage(r.stage) + "</li>";
      }).join("") + '</ul><a class="btn gho sm" style="margin-top:16px" href="#/referrals">View My referrals</a></div>' : "");

    return '<div class="wrap"><a class="back" href="#/jobs">' + u.icon("back", 18) + "All roles</a>" +
      '<div class="cols" style="margin-top:12px"><div class="col-main">' +
      '<div class="row-flex" style="flex-wrap:nowrap;gap:16px"><span class="mono" aria-hidden="true">' + esc(j.company[0]) + '</span><div><div class="lb">' + u.coLink(j.company) + '</div><h1 class="page" id="h1" tabindex="-1" style="font-size:clamp(30px,4vw,44px)">' + esc(j.title) + "</h1></div></div>" +
      '<div class="chips" style="margin-top:20px"><span class="pill">' + esc(j.dept) + '</span><span class="pill">' + esc(j.loc) + '</span><span class="pill">' + esc(j.mode) + '</span><span class="pill">' + esc(j.type) + '</span><span class="pill fill">' + esc(j.salary) + "</span></div>" +
      '<p class="muted small" style="margin-top:12px">' + esc(u.postedLabel(j)) + "</p>" +
      '<p style="margin-top:28px;font-size:20px;line-height:1.45;letter-spacing:-0.01em">' + esc(j.summary) + " " + esc(co.blurb) + "</p>" +
      '<h2 class="sec" style="margin-top:44px;font-size:24px">What you will do</h2><ul class="bullets">' + d.resp.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<h2 class="sec" style="margin-top:36px;font-size:24px">What we are looking for</h2><ul class="bullets">' + d.req.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<div class="card tight" style="margin-top:40px"><div class="lb">About ' + esc(j.company) + '</div><p style="margin-top:10px">' + esc(co.blurb) + '</p>' + (u.coId(j.company) ? '<p style="margin-top:8px"><a class="colink" href="#/company/' + u.coId(j.company) + '">See the ' + esc(j.company) + " company page</a></p>" : "") + '<p class="muted small" style="margin-top:6px">' + esc(co.hq) + " · " + esc(co.size) + " (sample data)</p></div>" +
      '</div><div class="col-side">' + side + "</div></div></div>";
  };

  /* ---------- Refer flow ---------- */
  var STEPS = ["Choose a person", "Write your vouch", "Review and send"];
  var RELS = ["Worked together", "I managed them", "They managed me", "Friend or mentor", "Other"];
  var KNOWN = ["Less than a year", "1 to 3 years", "3 to 5 years", "More than 5 years"];

  function newRefer(jobId) {
    return { jobId: jobId, step: 1, mode: "conn", personId: null, q: "", invName: "", invEmail: "", rel: RELS[0], known: KNOWN[1], quote: "", consent: false, done: null };
  }
  function referrable(job) {
    return Object.keys(A.people).map(function (k) { return A.people[k]; }).filter(function (p) { return p.conn && !p.recruiter && p.company !== job.company; });
  }
  function valid(R) {
    if (R.step === 1) {
      if (R.mode === "conn") return !!R.personId && !A.store.alreadyReferred(R.jobId, R.personId);
      return R.invName.trim().length >= 2 && /^\S+@\S+\.\S+$/.test(R.invEmail.trim());
    }
    if (R.step === 2) { var n = R.quote.trim().length; return n >= 80 && n <= 600; }
    return R.consent;
  }
  function peopleList(R, job) {
    var q = R.q.trim().toLowerCase();
    var L = referrable(job).filter(function (p) { return !q || (p.name + " " + p.role + " " + p.company).toLowerCase().indexOf(q) >= 0; });
    if (!L.length) return '<div class="empty">No one matches. You can refer someone who is not on Avintine yet.</div>';
    return L.map(function (p) {
      var ex = A.store.alreadyReferred(R.jobId, p.id);
      var note = ex ? (ex.referrerId === "me" ? "You already referred them" : "Already referred by " + A.people[ex.referrerId].name) : p.role + " at " + p.company;
      return '<button type="button" class="sel" data-act="rpick" data-id="' + p.id + '" aria-pressed="' + (R.personId === p.id) + '"' + (ex ? " disabled" : "") + ">" + u.avatar(p.name, 48) +
        '<span class="grow"><span style="display:block;font-weight:600">' + esc(p.name) + '</span><span class="muted small" style="display:block">' + esc(note) + "</span></span>" +
        (R.personId === p.id ? '<span style="color:var(--accent)">' + u.icon("check", 22) + "</span>" : "") + "</button>";
    }).join("");
  }

  A.views.refer = function (p) {
    var job = A.store.job(p.id);
    if (!job) return notFound("That role could not be found.");
    var R = A.ui.refer;
    if (!R || R.jobId !== p.id) R = A.ui.refer = newRefer(p.id);
    var head = '<a class="back" href="#/jobs/' + esc(job.id) + '">' + u.icon("back", 18) + "Back to role</a>" +
      '<div class="lb" style="margin-top:12px">Refer for ' + u.coLink(job.company) + '</div><h1 class="page" id="h1" tabindex="-1" style="font-size:clamp(30px,4vw,44px)">' + esc(job.title) + "</h1>";
    if (job.status !== "Open") return '<div class="narrow">' + head + '<p class="sub">This role is no longer open for referrals.</p></div>';
    if (R.done) return '<div class="narrow">' + head + doneHtml(R, job) + "</div>";

    var stepper = '<ol class="stepper" aria-label="Progress">' + STEPS.map(function (s, i) {
      var n = i + 1, cur = n === R.step;
      return '<li class="' + (n < R.step ? "done" : "") + '"' + (cur ? ' aria-current="step"' : "") + '><span class="n">' + (n < R.step ? u.icon("check", 14) : n) + "</span>" + s + "</li>";
    }).join("") + "</ol>";
    var body = R.step === 1 ? step1(R, job) : R.step === 2 ? step2(R, job) : step3(R, job);
    var ok = valid(R);
    var nav = '<div class="row-flex" style="margin-top:32px">' +
      (R.step > 1 ? '<button type="button" class="btn gho" data-act="rback">Back</button>' : "") +
      (R.step < 3 ? '<button type="button" class="btn pri" id="rnext" data-act="rnext"' + (ok ? "" : " disabled") + ">Continue</button>"
        : '<button type="button" class="btn acc" id="rnext" data-act="rsubmit"' + (ok ? "" : " disabled") + ">Send referral</button>") + "</div>";
    return '<div class="narrow">' + head + stepper + '<div class="card">' + body + "</div>" + nav + "</div>";
  };

  function step1(R, job) {
    var chips = '<div class="chips" role="group" aria-label="Who are you referring">' +
      u.chip("From my connections", R.mode === "conn", 'data-act="rmode" data-v="conn"') +
      u.chip("Someone not on Avintine", R.mode === "invite", 'data-act="rmode" data-v="invite"') + "</div>";
    var inner = R.mode === "conn"
      ? '<div class="field" style="margin-top:20px"><label for="rq" class="sr">Search your connections</label><input id="rq" class="fi" type="search" placeholder="Search your connections" value="' + esc(R.q) + '" data-input="refq" autocomplete="off"></div>' +
        '<div id="peoplelist" style="margin-top:12px;border-top:1px solid var(--line)">' + peopleList(R, job) + "</div>"
      : '<div class="cols" style="margin-top:20px;gap:16px"><div class="field grow" style="flex-basis:220px"><label class="lb" for="rin">Their name</label><input id="rin" class="fi" type="text" autocomplete="off" value="' + esc(R.invName) + '" data-input="rinvname"></div>' +
        '<div class="field grow" style="flex-basis:220px"><label class="lb" for="rie">Their email</label><input id="rie" class="fi" type="email" autocomplete="off" value="' + esc(R.invEmail) + '" data-input="rinvemail"></div></div>' +
        '<p class="hint" style="margin-top:12px">We email them an invitation with your note. Nothing is sent in this demo.</p>';
    return '<h2 class="sec" id="stepfocus" tabindex="-1" style="font-size:26px">Who would be great for this role?</h2>' +
      '<p class="muted" style="margin-top:8px">Only refer people you would stake your name on.</p><div style="margin-top:20px">' + chips + "</div>" + inner;
  }
  function step2(R, job) {
    var c = candName(R);
    function opts(L, v) { return L.map(function (o) { return '<option' + (o === v ? " selected" : "") + ">" + esc(o) + "</option>"; }).join(""); }
    return '<h2 class="sec" id="stepfocus" tabindex="-1" style="font-size:26px">Vouch for ' + esc(c) + "</h2>" +
      '<p class="muted" style="margin-top:8px">A specific, honest note is what gets people a first call.</p>' +
      '<div class="cols" style="margin-top:24px;gap:16px"><div class="field grow" style="flex-basis:220px"><label class="lb" for="rrel">How you know them</label><select id="rrel" class="fi" data-change="rrel">' + opts(RELS, R.rel) + "</select></div>" +
      '<div class="field grow" style="flex-basis:220px"><label class="lb" for="rkn">For how long</label><select id="rkn" class="fi" data-change="rknown">' + opts(KNOWN, R.known) + "</select></div></div>" +
      '<div class="field" style="margin-top:20px"><label class="lb" for="rv">Your vouch</label>' +
      '<textarea id="rv" class="fi" style="min-height:180px" maxlength="600" aria-describedby="rcount" data-input="rquote" placeholder="What did you see them do, and why would they be great at ' + esc(job.title) + '?">' + esc(R.quote) + "</textarea>" +
      '<div class="row-flex between"><span class="hint" id="rcount">' + R.quote.trim().length + " / 600 · at least 80 characters</span></div></div>" +
      '<div class="card tight" style="margin-top:20px"><div class="lb">Good vouches include</div><ul class="bullets"><li>One concrete thing they did and the result.</li><li>How you worked together, and for how long.</li><li>What kind of team they would thrive on.</li></ul></div>';
  }
  function step3(R, job) {
    var c = candName(R), p = R.mode === "conn" ? A.people[R.personId] : null;
    return '<h2 class="sec" id="stepfocus" tabindex="-1" style="font-size:26px">Review and send</h2>' +
      '<div class="row-flex" style="margin-top:24px;flex-wrap:nowrap;gap:16px">' + u.avatar(c, 56) + '<div><div style="font-size:18px;font-weight:600">' + esc(c) + '</div><div class="muted small">' + (p ? esc(p.role + " at " + p.company) : "Not on Avintine yet") + "</div></div></div>" +
      '<div class="lb" style="margin-top:24px">Referred for</div><p style="margin-top:6px;font-weight:600">' + esc(job.title) + " · " + esc(job.company) + "</p>" +
      '<div class="lb" style="margin-top:20px">Your relationship</div><p style="margin-top:6px">' + esc(R.rel) + " · " + esc(R.known) + "</p>" +
      '<div class="lb" style="margin-top:20px">Your vouch</div><p style="margin-top:6px;font-size:18px;line-height:1.5">“' + esc(R.quote.trim()) + "”</p>" +
      (job.bonus ? '<div class="card tight" style="margin-top:24px"><span class="bonus">' + u.icon("gift", 14) + " " + u.money(job.bonus) + " bonus if hired</span></div>" : "") +
      '<label class="row-flex" style="margin-top:24px;flex-wrap:nowrap;align-items:flex-start;gap:12px;cursor:pointer"><input type="checkbox" id="rcon" data-change="rconsent" style="width:22px;height:22px;margin-top:2px;accent-color:var(--accent)"' + (R.consent ? " checked" : "") + '><span>I would recommend ' + esc(c) + " for this role, and they know I am introducing them.</span></label>";
  }
  function candName(R) { return R.mode === "conn" ? A.people[R.personId].name : R.invName.trim(); }
  function doneHtml(R, job) {
    var c = candName(R), mineCo = job.company === A.RECRUITER_COMPANY;
    return '<div class="card" style="margin-top:28px"><div class="badge" style="width:48px;height:48px;border-radius:24px">' + u.icon("check", 24) + "</div>" +
      '<h2 class="sec" id="stepfocus" tabindex="-1" style="margin-top:20px">Referral sent</h2>' +
      '<p style="margin-top:10px;font-size:17px">' + esc(c) + "'s vouch is on its way to the " + esc(job.company) + " hiring team.</p>" +
      '<ul class="bullets"><li>The recruiter reviews it, usually within a few days.</li><li>You can follow every stage in My referrals.</li>' + (job.bonus ? "<li>Your " + u.money(job.bonus) + " bonus is paid if they are hired.</li>" : "") + "</ul>" +
      '<div class="row-flex" style="margin-top:28px"><a class="btn pri" href="#/referrals">View My referrals</a><button type="button" class="btn gho" data-act="rmore">Refer someone else</button><a class="btn gho" href="#/jobs">Back to roles</a></div>' +
      (mineCo ? '<p class="hint" style="margin-top:20px">Demo tip: switch to Recruiter in the top bar to see this referral arrive on the other side.</p>' : "") + "</div>";
  }

  A.actions.rmode = function (el) { A.ui.refer.mode = el.dataset.v; A.render(); };
  A.actions.rpick = function (el) { A.ui.refer.personId = el.dataset.id; A.render(); };
  A.actions.rnext = function () { var R = A.ui.refer; if (valid(R)) { R.step++; A.ui.refocus = "#stepfocus"; A.render(); } };
  A.actions.rback = function () { var R = A.ui.refer; R.step--; A.ui.refocus = "#stepfocus"; A.render(); };
  A.actions.rmore = function () { A.ui.refer = null; location.hash = "#/jobs"; };
  A.actions.rsubmit = function () {
    var R = A.ui.refer; if (!valid(R)) return;
    var data = { jobId: R.jobId, rel: R.rel + " · " + R.known, quote: R.quote.trim() };
    if (R.mode === "conn") data.candidateId = R.personId;
    else data.candidate = { id: null, name: R.invName.trim(), email: R.invEmail.trim(), role: "Invited by Jordan", company: "not on Avintine yet", skills: [] };
    var r = A.store.addReferral(data);
    R.done = r; A.ui.refocus = "#stepfocus"; A.render();
  };
  function syncNext() { var b = u.$("#rnext"); if (b) b.disabled = !valid(A.ui.refer); }
  A.inputs.refq = function (el) { var R = A.ui.refer; R.q = el.value; u.$("#peoplelist").innerHTML = peopleList(R, A.store.job(R.jobId)); };
  A.inputs.rinvname = function (el) { A.ui.refer.invName = el.value; syncNext(); };
  A.inputs.rinvemail = function (el) { A.ui.refer.invEmail = el.value; syncNext(); };
  A.inputs.rquote = function (el) { var R = A.ui.refer; R.quote = el.value; u.$("#rcount").textContent = R.quote.trim().length + " / 600 · at least 80 characters"; syncNext(); };
  A.changes.rrel = function (el) { A.ui.refer.rel = el.value; };
  A.changes.rknown = function (el) { A.ui.refer.known = el.value; };
  A.changes.rconsent = function (el) { A.ui.refer.consent = el.checked; syncNext(); };

  /* ---------- My referrals ---------- */
  var MY = A.ui.my = { stage: "All" };
  A.views.referrals = function () {
    var all = A.store.myReferrals();
    function bonusOf(r) { var j = A.store.job(r.jobId); return j ? j.bonus : 0; }
    var active = all.filter(function (r) { return ["New", "Reviewing", "Interview", "Offer"].indexOf(r.stage) >= 0; });
    var earned = all.filter(function (r) { return r.stage === "Hired"; }).reduce(function (s, r) { return s + bonusOf(r); }, 0);
    var pending = active.reduce(function (s, r) { return s + bonusOf(r); }, 0);
    var stats = [
      { v: all.length, l: "Referrals made", n: "Across all roles" },
      { v: active.length, l: "In progress", n: "Waiting on a decision" },
      { v: all.filter(function (r) { return r.stage === "Hired"; }).length, l: "Hired", n: "People you helped land a job" },
      { v: u.money(earned), l: "Bonus earned", n: u.money(pending) + " possible if active referrals are hired" }
    ];
    var stages = ["All"].concat(A.STAGES, ["Declined"]);
    var shown = all.filter(function (r) { return MY.stage === "All" || r.stage === MY.stage; });
    var rows = shown.map(function (r) {
      var c = A.store.candidate(r), j = A.store.job(r.jobId), b = bonusOf(r);
      var bTxt = !b ? "No bonus on this role" : r.stage === "Hired" ? u.money(b) + " bonus earned" : r.stage === "Declined" ? "No bonus" : u.money(b) + " bonus if hired";
      return '<details class="acc"><summary>' + u.avatar(c.name, 48) +
        '<span class="grow"><span style="display:block;font-size:17px;font-weight:600">' + esc(c.name) + '</span><span class="muted small" style="display:block">' + esc(j.title) + " · " + esc(j.company) + "</span></span>" +
        '<span class="right">' + u.stage(r.stage) + '<span class="muted small" style="display:block;margin-top:4px">' + esc(u.fmtDate(r.date)) + "</span></span>" + '<span class="chev">' + u.icon("chevron", 20) + "</span></summary>" +
        '<div class="cols" style="padding:4px 4px 28px;gap:24px"><div class="col-main"><div class="lb">Your vouch</div><p style="margin-top:8px;font-size:17px;line-height:1.5">“' + esc(r.quote) + '”</p><p class="muted small" style="margin-top:10px">' + esc(r.rel) + "</p>" +
        '<div class="row-flex" style="margin-top:16px"><span class="bonus">' + u.icon("gift", 14) + " " + esc(bTxt) + '</span><a class="btn gho sm" href="#/jobs/' + esc(j.id) + '">View role</a></div></div>' +
        '<div class="col-side"><div class="lb" style="margin-bottom:12px">Progress</div>' + u.timeline(r.stage) + "</div></div></details>";
    }).join("");
    return '<div class="wrap"><div class="row-flex between" style="align-items:flex-end;gap:20px"><div><div class="lb">My referrals</div><h1 class="page" id="h1" tabindex="-1">People you vouched for</h1><p class="sub">Follow each introduction from first look to offer.</p></div><a class="btn pri" href="#/jobs">Refer someone</a></div>' +
      '<div class="stats" style="margin-top:36px">' + stats.map(function (s) { return '<div class="stat"><div class="v num">' + s.v + '</div><div class="l">' + s.l + '</div><div class="muted small" style="margin-top:2px">' + esc(s.n) + "</div></div>"; }).join("") + "</div>" +
      '<div class="chips" role="group" aria-label="Filter by stage" style="margin-top:40px">' + stages.map(function (s) {
        var n = s === "All" ? all.length : all.filter(function (r) { return r.stage === s; }).length;
        return u.chip(s, MY.stage === s, 'data-act="mystage" data-v="' + s + '"', n);
      }).join("") + "</div>" +
      '<div style="margin-top:16px">' + (rows || '<div class="empty">Nothing here yet. Refer someone to start your list.</div>') + "</div></div>";
  };
  A.actions.mystage = function (el) { MY.stage = el.dataset.v; A.render(); };

  function notFound(msg) { return '<div class="narrow"><h1 class="page" id="h1" tabindex="-1">Not found</h1><p class="sub">' + esc(msg) + '</p><p style="margin-top:20px"><a class="btn pri" href="#/jobs">Back to roles</a></p></div>'; }
  A.notFound = notFound;
})(window.Avintine);
