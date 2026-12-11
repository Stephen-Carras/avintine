/* Company page at #/company/<id>: hero, open roles with a post-a-job composer, verified people,
   and an alumni map of where former staff went. Data lives in js/data/company.js. */
(function (A) {
  var u = A.u, esc = u.esc, S = function () { return A.store.state; };
  var CP = A.ui.company = { ptab: "all", mtab: "all", sel: null, person: null, cp: null };
  var W = 1032, H = 660, CX = W / 2, CY = H / 2;
  var cache = {};
  var slug = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-"); };
  var px = function (x) { return (x / W * 100).toFixed(3) + "%"; };
  var py = function (y) { return (y / H * 100).toFixed(3) + "%"; };
  var blank = function () { return { title: "", dept: "Design", mode: "Hybrid", bonus: 0 }; };
  var CHECK = A.svg("check", 14);

  /* Resolve people against the network records so names, roles and companies match everywhere. */
  function get(id) {
    var d = A.companyPages[id];
    if (!d) return null;
    if (cache[id]) return cache[id];
    var net = {}; A.network.people.forEach(function (p) { net[p.id] = p; });
    var staff = d.staff.map(function (s) {
      var p = s.person && net[s.person];
      return { id: s.person || slug(s.name), name: p ? p.name : s.name, role: p ? p.role : s.role, team: s.team, since: s.since, verified: !!s.verified, me: !!s.me };
    });
    var alumni = d.alumni.map(function (a) {
      var p = a.person && net[a.person];
      return { id: a.person || slug(a.name), name: p ? p.name : a.name, now: p ? p.role : a.now, dest: p ? p.company : a.dest, was: a.was, years: a.years };
    });
    var dm = {};
    alumni.forEach(function (a) { (dm[a.dest] = dm[a.dest] || []).push(a); });
    var dests = Object.keys(dm).sort(function (a, b) { return dm[b].length - dm[a].length || a.localeCompare(b); }).map(function (name) {
      return { id: slug(name), name: name, count: dm[name].length, industry: A.network.companies[name] || "Other", people: dm[name] };
    });
    var verified = staff.filter(function (s) { return s.verified; });
    return (cache[id] = Object.assign({}, d, { staff: staff, alumni: alumni, dests: dests, verified: verified }));
  }
  /* Only verified staff count as employed by a company. */
  A.company = {
    get: get,
    employs: function (id, name) { var c = get(id); return !!c && c.verified.some(function (s) { return s.name === name; }); }
  };

  /* ---------- Alumni map ---------- */
  function geometry(co) {
    var g = { staff: {}, dests: {} };
    co.staff.forEach(function (s, i) { var a = -Math.PI / 2 + 2 * Math.PI * i / co.staff.length; g.staff[s.id] = [CX + 112 * Math.cos(a), CY + 112 * Math.sin(a)]; });
    co.dests.forEach(function (d, k) {
      var a = -Math.PI / 2 + 2 * Math.PI * k / co.dests.length, x = CX + 0.385 * W * Math.cos(a), y = CY + 0.375 * H * Math.sin(a), s = 44 + 4 * d.count;
      g.dests[d.id] = { x: x, y: y, s: s, al: d.people.map(function (p, j) { return [x + (j - (d.count - 1) / 2) * 13, y - s / 2 - 10]; }) };
    });
    return g;
  }
  function tip(x, y, sel) {
    return "padding:5px 10px;border-radius:10px;" + (sel ? "opacity:1;" : "") + (x < 150 ? "left:0;transform:translate(-6px," : (x > W - 150 ? "left:auto;right:0;transform:translate(6px," : "transform:translate(-50%,")) + (y < 80 ? "0);bottom:auto;top:100%;margin-top:8px" : "-2px)");
  }
  function tipHtml(a, b, style) { return '<span class="dz-tip" style="' + style + '"><span style="display:block">' + esc(a) + '</span><span style="display:block;font-weight:500;font-size:11px;opacity:.78;margin-top:1px">' + esc(b) + "</span></span>"; }

  function mapHtml(co) {
    var g = geometry(co), fadeStaff = CP.mtab === "alumni", fadeAl = CP.mtab === "team";
    var dim = function (f) { return "opacity:" + (f ? 0.1 : 1) + ";pointer-events:" + (f ? "none" : "auto"); };
    var lines = co.dests.map(function (d) {
      var p = g.dests[d.id], len = Math.hypot(p.x - CX, p.y - CY), ang = Math.atan2(p.y - CY, p.x - CX), on = CP.sel === d.id;
      return '<div class="dz-eg cm-line" data-dest="' + d.id + '" style="left:' + px(CX) + ";top:" + py(CY) + ";width:" + px(len) + ";height:" + (1 + 1.1 * d.count).toFixed(1) + "px;margin-top:-" + ((1 + 1.1 * d.count) / 2).toFixed(1) + "px;transform:rotate(" + ang.toFixed(4) + "rad);background:" + (on ? "var(--accent)" : "var(--line2)") + ";opacity:" + (fadeAl ? 0.1 : 1) + ";z-index:" + (on ? 1 : 0) + '"></div>';
    }).join("");
    var hubSel = CP.sel === "hub";
    var hub = '<button type="button" class="cm-hub" data-act="cmhub" aria-pressed="' + hubSel + '" aria-label="' + esc(co.name) + ", show the current team" + '" style="left:' + px(CX) + ";top:" + py(CY) + '">' + esc(co.name[0]) + "</button>";
    var staff = co.staff.map(function (s) {
      var xy = g.staff[s.id], on = CP.person === s.id;
      return '<button type="button" class="dz-nd cm-staff" data-act="cmstaff" data-id="' + s.id + '" aria-pressed="' + on + '" aria-label="' + esc(s.name + ", " + s.role + ", " + (s.verified ? "verified" : "pending")) + '" style="left:' + px(xy[0]) + ";top:" + py(xy[1]) + ";width:28px;height:28px;margin:-14px 0 0 -14px;padding:0;border:0;background:transparent;" + dim(fadeStaff) + ";z-index:" + (on ? 7 : 3) + '">' +
        '<span class="dz-fl" style="animation:none"><span class="cm-sdot' + (s.verified ? "" : " pend") + '" style="' + (on ? "transform:scale(1.4);box-shadow:0 0 0 3px var(--bg),0 0 0 5px var(--accent)" : "") + '"></span>' + tipHtml(s.name, s.role + " · " + (s.verified ? "Verified" : "Pending"), tip(xy[0], xy[1], false)) + "</span></button>";
    }).join("");
    var dests = co.dests.map(function (d) {
      var p = g.dests[d.id], on = CP.sel === d.id, pc = (p.s / W * 100).toFixed(3) + "%";
      var sq = '<button type="button" class="cm-dest" data-act="cmdest" data-id="' + d.id + '" aria-pressed="' + on + '" aria-label="' + esc(d.name + ", " + d.count + " former " + co.name + " " + (d.count === 1 ? "person" : "people")) + '" style="left:' + px(p.x) + ";top:" + py(p.y) + ";width:clamp(20px," + pc + "," + p.s + "px);" + dim(fadeAl) + '">' + esc(d.name[0]) + "</button>";
      /* Labels near the sides hang inward from the square's outer edge so they never leave the stage. */
      var lx = p.x < W * 0.25 ? "left:calc(" + px(p.x) + " - " + (p.s / 2) + "px);transform:none" : p.x > W * 0.75 ? "left:calc(" + px(p.x) + " + " + (p.s / 2) + "px);transform:translateX(-100%)" : "left:" + px(p.x);
      var lbl = '<div class="dz-lbl eyebrow cm-lbl' + (on ? " on" : "") + '" style="' + lx + ";top:" + py(p.y + p.s / 2 + 8) + ";" + (fadeAl ? "opacity:.1" : "") + '">' + esc(d.name) + " · " + d.count + "</div>";
      var al = d.people.map(function (a, j) {
        var xy = p.al[j], sel = CP.person === a.id;
        return '<button type="button" class="dz-nd cm-al" data-act="cmalum" data-id="' + a.id + '" data-dest="' + d.id + '" aria-pressed="' + sel + '" aria-label="' + esc(a.name + ", now " + a.now + " at " + d.name) + '" style="left:' + px(xy[0]) + ";top:" + py(xy[1]) + ";width:24px;height:24px;margin:-12px 0 0 -12px;padding:0;border:0;background:transparent;" + dim(fadeAl) + ";z-index:" + (sel ? 7 : 4) + '">' +
          '<span class="dz-fl" style="animation:none"><span class="cm-adot" style="' + (sel ? "transform:scale(1.5);box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--text)" : "") + '"></span>' + tipHtml(a.name, a.now + " at " + d.name, tip(xy[0], xy[1], false)) + "</span></button>";
      }).join("");
      return sq + lbl + al;
    }).join("");
    return '<div class="dz-stage-map cm-stage" id="cmStage" style="max-width:' + W + "px;aspect-ratio:" + W + " / " + H + '"><div class="dz-dots" aria-hidden="true"></div>' + lines +
      '<div class="cm-ring" aria-hidden="true" style="left:' + px(CX) + ";top:" + py(CY) + ";width:" + px(224) + ";" + (fadeStaff ? "opacity:.1" : "") + '"></div>' + hub + staff + dests + "</div>" +
      '<div class="dz-legend eyebrow"><span><i class="cm-sdot"></i>Verified staff</span><span><i class="cm-sdot pend"></i>Pending</span><span><i class="cm-adot"></i>Former staff</span><span><i style="width:22px;height:0;border-top:3px solid var(--line2)"></i>More people, thicker line</span></div>';
  }

  function panel(co) {
    var rows, kicker, title, sub;
    if (CP.sel === "hub") {
      kicker = co.industry + " · " + co.name; title = "Current team";
      sub = co.verified.length + " verified · " + (co.staff.length - co.verified.length) + " pending";
      rows = co.staff.map(function (s) {
        return '<li class="cm-row' + (CP.person === s.id ? " on" : "") + '">' + u.avatar(s.name, 40) + '<div class="grow"><div class="cm-rn">' + esc(s.name) + '</div><div class="cm-rm">' + esc(s.role + " · " + s.team) + '</div><div class="cm-rm">Since ' + s.since + " · " + (s.verified ? "Verified" : "Pending") + "</div></div></li>";
      }).join("");
    } else {
      var d = co.dests.filter(function (x) { return x.id === CP.sel; })[0] || co.dests[0];
      kicker = d.industry + " · destination"; title = d.name;
      sub = d.count + " former " + co.name + " " + (d.count === 1 ? "person works" : "people work") + " here now";
      rows = d.people.map(function (a) {
        return '<li class="cm-row' + (CP.person === a.id ? " on" : "") + '">' + u.avatar(a.name, 40) + '<div class="grow"><div class="cm-rn">' + esc(a.name) + '</div><div class="cm-rm">' + esc(co.name + " · " + a.was + ", " + a.years) + '</div><div class="cm-rnow">Now ' + esc(a.now) + " at " + esc(d.name) + "</div></div></li>";
      }).join("");
    }
    return '<div class="np-card"><div class="eyebrow">' + esc(kicker) + '</div><h3 class="cm-ph">' + esc(title) + '</h3><p class="muted" style="font-size:14px;margin-top:4px">' + esc(sub) + '</p><ul class="cm-rows">' + rows + "</ul></div>";
  }

  /* ---------- Page ---------- */
  var head = function (num, label, title, extra) {
    return '<div class="dz-sechead"><div><div class="eyebrow">' + num + " / " + label + '</div><h2 class="dz-h2p">' + title + "</h2></div>" + (extra || "") + "</div>";
  };
  function seg(list, cur, act, label) {
    return '<div class="dz-seg2" role="group" aria-label="' + label + '">' + list.map(function (t) { return '<button type="button" data-act="' + act + '" data-v="' + t[0] + '" aria-pressed="' + (cur === t[0]) + '">' + t[1] + (t[2] != null ? " · " + t[2] : "") + "</button>"; }).join("") + "</div>";
  }

  A.views.company = function (p) {
    var co = get(p.id);
    if (!co) return A.notFound("That company does not have a page yet.");
    if (!CP.sel || (CP.sel !== "hub" && !co.dests.some(function (d) { return d.id === CP.sel; }))) CP.sel = co.dests[0].id;
    if (!CP.cp) CP.cp = blank();
    var f = CP.cp, added = S().addedJobs.map(function (j) { return j.id; });
    var jobs = A.store.companyJobs(co.name).filter(function (j) { return j.status === "Open"; }).sort(function (a, b) {
      return (added.indexOf(b.id) >= 0) - (added.indexOf(a.id) >= 0) || (b.posted || "").localeCompare(a.posted || "");
    });
    var following = !!(S().follows || {})[co.id];

    var hero = '<section class="dz-hero co-hero"><div class="dz-gridbg" aria-hidden="true"></div><div class="dz-glowbg" aria-hidden="true"></div><div style="position:relative">' +
      '<div class="row-flex" style="gap:18px;flex-wrap:nowrap;align-items:center"><span class="co-logo" aria-hidden="true">' + esc(co.name[0]) + '</span><span class="co-ver">' + CHECK + "Verified company</span></div>" +
      '<h1 class="co-h1" id="h1" tabindex="-1">' + esc(co.name) + '</h1><p class="co-blurb">' + esc(co.blurb) + "</p>" +
      '<ul class="co-chips"><li class="dz-chipo">' + esc(co.industry) + '</li><li class="dz-chipo">HQ ' + esc(co.hq) + '</li><li class="dz-chipo">' + esc(co.size) + '</li><li class="dz-chipo">Founded ' + esc(co.founded) + '</li><li class="dz-chipo">' + esc(co.website) + "</li></ul>" +
      '<div class="row-flex" style="margin-top:28px"><button type="button" class="dz-btn52" style="background:var(--accent);color:var(--onaccent)" data-act="cpfocus">Post a job</button>' +
      '<button type="button" class="dz-btn52" data-act="cofollow" data-id="' + co.id + '" aria-pressed="' + following + '" style="' + (following ? "background:transparent;border:1px solid var(--line2);color:var(--text)" : "background:var(--chip);color:var(--text)") + '">' + (following ? "Following" : "Follow") + "</button></div></div></section>" +
      '<div class="dz-sigs co-stats">' + [["Open roles", jobs.length], ["Verified employees", co.verified.length], ["Alumni mapped", co.alumni.length], ["Destination companies", co.dests.length]].map(function (s) {
        return '<div><div class="eyebrow">' + s[0] + '</div><div class="num" data-stat="' + slug(s[0]) + '" style="margin-top:8px;font-size:44px;line-height:1;font-weight:600;letter-spacing:-0.045em">' + s[1] + "</div></div>";
      }).join("") + "</div>";

    var roleRows = jobs.length ? jobs.map(function (j) {
      var isNew = added.indexOf(j.id) >= 0;
      return '<article class="item co-role" data-job="' + esc(j.id) + '"><div class="grow" style="flex-basis:260px"><h3 style="font-size:18px;font-weight:600"><a href="#/jobs/' + esc(j.id) + '">' + esc(j.title) + "</a>" + (isNew ? ' <span class="co-new">New</span>' : "") + "</h3>" +
        '<div class="muted" style="margin-top:4px;font-size:14px">' + [j.dept, j.loc, j.mode, j.type].map(esc).join(" · ") + '</div><div class="muted small" style="margin-top:4px">' + esc(j.salary) + " · " + esc(u.postedLabel(j)) + "</div></div>" +
        (j.bonus ? '<span class="bonus">' + u.icon("gift", 14) + " " + u.money(j.bonus) + " bonus</span>" : "") +
        '<a class="btn pri sm" href="' + (A.store.job(j.id) ? "#/refer/" + esc(j.id) : "#/jobs") + '">Refer someone</a></article>';
    }).join("") : '<div class="empty">No open roles right now.</div>';
    var chipRow = function (k, opts, label) {
      return '<div class="field"><span class="lb">' + label + '</span><div class="chips" role="group" aria-label="' + label + '">' + opts.map(function (o) {
        return u.chip(o[1], f[k] === o[0], 'data-act="cpset" data-k="' + k + '" data-v="' + o[0] + '"');
      }).join("") + "</div></div>";
    };
    var composer = '<div class="np-card co-comp" id="compose"><div class="eyebrow">Post a job</div><h3 class="cm-ph">New role at ' + esc(co.name) + "</h3>" +
      '<div class="field" style="margin-top:16px"><label class="lb" for="cp-title">Role title</label><input id="cp-title" class="fi" type="text" maxlength="80" autocomplete="off" placeholder="Senior Product Designer" value="' + esc(f.title) + '" data-input="cptitle" aria-describedby="cp-hint"></div>' +
      chipRow("dept", Object.keys(A.DEPT).map(function (d) { return [d, d]; }), "Team") +
      chipRow("mode", [["Remote", "Remote"], ["Hybrid", "Hybrid"], ["On-site", "On-site"]], "Work style") +
      chipRow("bonus", [[0, "None"], [1000, "$1,000"], [2500, "$2,500"], [5000, "$5,000"]], "Referral bonus") +
      '<button type="button" class="btn acc" id="cp-pub" data-act="cppub" style="width:100%"' + (f.title.trim().length >= 3 ? "" : " disabled") + ">Publish role</button>" +
      '<p class="hint" id="cp-hint" style="margin-top:10px">Needs a title of at least 3 characters. It goes live here and on the member job board.</p></div>';
    var roles = '<section class="dz-psec" id="c-roles">' + head("01", "Open roles", "Roles at " + esc(co.name) + ".") + '<div class="co-grid"><div class="co-list" id="coRoles">' + roleRows + "</div><section class=\"co-aside\" aria-label=\"Post a job\">" + composer + "</section></div></section>";

    var shown = co.staff.filter(function (s) { return CP.ptab === "all" || (CP.ptab === "verified") === s.verified; });
    var people = '<section class="dz-psec" id="c-people">' + head("02", "People", "Who works here.", seg([["all", "Everyone", co.staff.length], ["verified", "Verified", co.verified.length], ["pending", "Pending", co.staff.length - co.verified.length]], CP.ptab, "coptab", "Filter people")) +
      '<p class="muted" style="margin:-16px 0 24px;max-width:640px;font-size:15px">Only verified people count as employed by ' + esc(co.name) + ". Pending people have claimed a role that a teammate has not confirmed yet.</p>" +
      '<ul class="co-people" id="coPeople">' + shown.map(function (s) {
        return '<li class="np-card co-person">' + u.avatar(s.name, 52, { radius: "16px" }) + '<div class="grow"><div class="cm-rn">' + esc(s.name) + (s.me ? ' <span class="muted" style="font-weight:500">(you)</span>' : "") + '</div><div class="cm-rm">' + esc(s.role) + '</div><div class="cm-rm">' + esc(s.team) + " · since " + s.since + "</div>" +
          '<span class="co-tag' + (s.verified ? " ok" : "") + '">' + (s.verified ? CHECK + "Verified" : "Pending") + "</span></div></li>";
      }).join("") + "</ul></section>";

    var map = '<section class="dz-psec" id="c-alumni">' + head("03", "Alumni", "Where " + esc(co.name) + " people go.", seg([["all", "Everyone"], ["team", "Current team"], ["alumni", "Alumni"]], CP.mtab, "cmtab", "Show on the map")) +
      '<p class="muted" style="margin:-16px 0 24px;max-width:640px;font-size:15px">' + esc(co.name) + " sits in the middle with its current team around it. Each square is a company former staff joined, sized by how many went there. Pick one to see who.</p>" +
      '<div class="co-grid wide"><div class="dz-mapbox" style="padding:20px 24px 24px">' + mapHtml(co) + '</div><section class="co-aside" id="cmPanel" aria-live="polite" aria-label="Selected destination">' + panel(co) + "</section></div></section>";

    return '<div class="co">' + hero + roles + people + map + "</div>";
  };

  A.inputs.cptitle = function (el) { CP.cp.title = el.value; var b = u.$("#cp-pub"); if (b) b.disabled = el.value.trim().length < 3; };
  A.actions.cpset = function (el) { var k = el.dataset.k; CP.cp[k] = k === "bonus" ? Number(el.dataset.v) : el.dataset.v; A.render(); };
  A.actions.cpfocus = function () {
    var c = u.$("#compose"), i = u.$("#cp-title"); if (!c) return;
    c.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    i.focus({ preventScroll: true });
  };
  A.actions.cppub = function () {
    var f = CP.cp, co = get((location.hash.split("/")[2] || "").split("?")[0]);
    if (!co || f.title.trim().length < 3) return;
    var j = A.store.addJob({
      company: co.name, title: f.title.trim(), dept: f.dept, loc: co.hq, mode: f.mode, type: "Full-time", status: "Open",
      posted: A.store.today(), salary: "Not listed", bonus: f.bonus, summary: "A new role at " + co.name + ". Details to follow."
    });
    CP.cp = blank();
    u.toast(j.title + " is live on " + co.name + " and the job board.");
    A.render();
  };
  A.actions.cofollow = function (el) {
    var fl = Object.assign({}, S().follows || {}), id = el.dataset.id; fl[id] = !fl[id];
    A.store.set({ follows: fl }); u.toast(fl[id] ? "Following " + get(id).name + "." : "Unfollowed."); A.render();
  };
  A.actions.coptab = function (el) { CP.ptab = el.dataset.v; A.render(); };
  A.actions.cmtab = function (el) { CP.mtab = el.dataset.v; A.render(); };
  A.actions.cmdest = function (el) { CP.sel = el.dataset.id; CP.person = null; A.render(); };
  A.actions.cmalum = function (el) { CP.sel = el.dataset.dest; CP.person = el.dataset.id; A.render(); };
  A.actions.cmhub = function () { CP.sel = "hub"; CP.person = null; A.render(); };
  A.actions.cmstaff = function (el) { CP.sel = "hub"; CP.person = el.dataset.id; A.render(); };
})(window.Avintine);
