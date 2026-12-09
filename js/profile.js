/* Member profile: public view of Jordan Lee, single column */
(function (A) {
  var u = A.u, esc = u.esc, S = function () { return A.store.state; };
  var PR = A.ui.profile = { showAll: false, tab: "connections" };

  A.views.profile = function () {
    var P = A.profile;
    var skills = PR.showAll ? P.skills : P.skills.slice(0, 10);
    var vouched = S().vouched, open = S().openToReferrals;

    var hero =
      '<div class="cover" role="img" aria-label="Decorative cover"></div>' +
      '<div class="row-flex" style="margin-top:-48px;padding:0 24px;align-items:flex-end;gap:20px">' +
      '<div style="position:relative"><span class="av" style="--s:112px;border:4px solid var(--bg);background:var(--chip);font-size:36px" role="img" aria-label="Profile photo placeholder">' + esc(u.ini(P.name)) + "</span></div></div>" +
      '<div style="padding:16px 24px 0"><h1 class="page" id="h1" tabindex="-1" style="margin-top:0">' + esc(P.name) + '</h1><p style="margin-top:6px;font-size:20px;font-weight:500">' + esc(P.title) + '</p><p class="muted" style="margin-top:4px;font-size:18px;font-style:normal">' + esc(P.headline) + "</p>" +
      '<div class="row-flex" style="margin-top:20px">' +
      '<button type="button" class="btn ' + (vouched ? "gho" : "acc") + '" data-act="vouch" aria-pressed="' + vouched + '">' + (vouched ? "Vouched" : "Vouch for " + esc(P.name.split(" ")[0])) + "</button>" +
      '<button type="button" class="btn gho" data-act="msg">Message</button></div>' +
      '<p class="muted" style="margin-top:18px;font-size:15px">' + esc(P.company) + " · " + esc(P.location) + "</p></div>";

    var vouches = '<section aria-labelledby="vh" style="margin-top:40px"><h2 class="lb" id="vh" style="margin-bottom:14px">Vouches</h2><div class="snap" tabindex="0" role="region" aria-label="Vouches, scroll sideways">' + P.vouches.map(function (v) {
      return '<article class="card tight" style="display:flex;flex-direction:column;gap:14px"><p style="font-size:19px;line-height:1.4;letter-spacing:-0.01em">“' + esc(v.quote) + '”</p><div class="row-flex" style="flex-wrap:nowrap;margin-top:auto">' + u.avatar(v.name, 40) +
        '<div><div style="font-weight:600;font-size:15px">' + esc(v.name) + '</div><div class="muted small">' + esc(v.role) + '</div><div class="muted small">' + esc(v.rel) + "</div></div></div></article>";
    }).join("") + "</div></section>";

    var pillars = '<ol class="cols" style="margin-top:40px;gap:16px">' + P.pillars.map(function (t, i) {
      return '<li class="grow" style="flex-basis:220px"><span class="lb">0' + (i + 1) + '</span><p style="margin-top:6px;font-size:20px;font-weight:600;letter-spacing:-0.015em">' + esc(t) + "</p></li>";
    }).join("") + "</ol>";

    var stats = '<div class="stats" style="margin-top:40px">' + P.stats.map(function (s) {
      return '<div class="stat"><div class="v num">' + esc(s.value) + '</div><div class="l">' + esc(s.label) + '</div><div class="muted small" style="margin-top:2px">' + esc(s.note) + "</div></div>";
    }).join("") + "</div>";

    var about = '<section style="margin-top:64px" aria-labelledby="ab"><div class="lb">About</div><h2 class="sec" id="ab" style="margin-top:8px">' + esc(P.headline) + '</h2><div class="prose">' + P.about.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div></section>";

    var skillSec = '<section style="margin-top:64px" aria-labelledby="sk"><div class="row-flex between"><div><div class="lb">Skills and tools</div><h2 class="sec" id="sk" style="margin-top:8px">What I bring</h2></div>' +
      '<button type="button" class="btn gho sm" data-act="skills" aria-expanded="' + PR.showAll + '">' + (PR.showAll ? "Show fewer" : "Show all " + P.skills.length) + "</button></div>" +
      '<ul class="chips" style="margin-top:20px">' + skills.map(function (s) { return '<li class="pill fill">' + esc(s) + "</li>"; }).join("") + "</ul>" +
      '<div class="lb" style="margin-top:28px">Tools</div><ul class="chips" style="margin-top:12px">' + P.tools.map(function (s) { return '<li class="pill">' + esc(s) + "</li>"; }).join("") + "</ul></section>";

    var exp = '<section style="margin-top:64px" aria-labelledby="ex"><div class="row-flex between"><div><div class="lb">Experience</div><h2 class="sec" id="ex" style="margin-top:8px">Seven roles, four teams</h2></div>' +
      '<button type="button" class="btn gho sm" data-act="expall">Expand all roles</button></div><div id="exp" style="margin-top:20px">' + P.companies.map(function (c, i) {
        return '<details class="acc"' + (i === 0 ? " open" : "") + '><summary><span class="mono" aria-hidden="true">' + esc(c.name[0]) + '</span><span class="grow"><span style="display:block;font-size:20px;font-weight:600">' + esc(c.name) + '</span><span class="muted small" style="display:block">' + esc(c.tenure) + '</span></span><span class="chev">' + u.icon("chevron", 20) + "</span></summary>" +
          '<div style="padding:0 4px 24px 76px">' + c.roles.map(function (r) {
            return '<div style="margin-top:12px"><div class="row-flex between" style="gap:8px"><h3 style="font-size:17px;font-weight:600">' + esc(r.title) + '</h3><span class="muted small">' + esc(r.dates) + '</span></div><ul class="bullets">' + r.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul></div>";
          }).join("") + "</div></details>";
      }).join("") + "</div></section>";

    var projects = '<section style="margin-top:64px" aria-labelledby="pj"><div class="lb">Projects</div><h2 class="sec" id="pj" style="margin-top:8px">Selected work</h2><ul style="margin-top:20px">' + P.projects.map(function (p) {
      return '<li class="item" style="padding:20px 4px;border-top:1px solid var(--line);border-bottom:0"><span class="lb">' + p.num + '</span><div class="grow"><h3>' + esc(p.name) + '</h3><p class="muted" style="margin-top:4px">' + esc(p.desc) + "</p></div></li>";
    }).join("") + "</ul></section>";

    var tabs = '<div class="chips" role="group" aria-label="Connections or referrals" style="margin-top:20px">' + u.chip("Connections", PR.tab === "connections", 'data-act="ptab" data-v="connections"') + u.chip("Referrals", PR.tab === "referrals", 'data-act="ptab" data-v="referrals"') + "</div>";
    var tabBody;
    if (PR.tab === "connections") {
      tabBody = Object.keys(A.people).map(function (k) { return A.people[k]; }).filter(function (p) { return p.conn && ["maya", "tom", "priya", "sam", "dana"].indexOf(p.id) >= 0; }).map(function (p) {
        return '<li class="row-flex" style="flex-wrap:nowrap;padding:16px 0;border-bottom:1px solid var(--line)">' + u.avatar(p.name, 48) + '<div><div style="font-weight:600">' + esc(p.name) + '</div><div class="muted small">' + esc(p.role + " at " + p.company) + "</div></div></li>";
      }).join("");
    } else {
      var rows = A.store.referrals().filter(function (r) { return r.referrerId === "me" || r.candidateId === "me"; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
      tabBody = rows.map(function (r) {
        var j = A.store.job(r.jobId), c = A.store.candidate(r);
        var title = r.referrerId === "me" ? "You referred " + c.name : A.people[r.referrerId].name + " referred you";
        return '<li class="row-flex between" style="padding:16px 0;border-bottom:1px solid var(--line)"><div><div style="font-weight:600">' + esc(title) + '</div><div class="muted small">' + esc(j.title + " · " + j.company) + "</div></div>" + u.stage(r.stage) + "</li>";
      }).join("");
    }
    var network = '<section style="margin-top:64px" aria-labelledby="nw"><div class="lb">Connections and referrals</div><h2 class="sec" id="nw" style="margin-top:8px">Who vouches, who I vouch for</h2>' + tabs + '<ul style="margin-top:8px;border-top:1px solid var(--line)">' + tabBody + "</ul></section>";

    var contact = '<section class="card" style="margin-top:64px" aria-labelledby="ct"><div class="lb">Contact</div><h2 class="sec" id="ct" style="margin-top:8px">Open to referrals</h2>' +
      '<div class="row-flex between" style="margin-top:20px"><div><div style="font-weight:600">Open to referrals</div><div class="muted small">Let people introduce you to hiring teams</div></div>' + u.switchBtn(open, "openref", "Open to referrals") + "</div>" +
      '<dl style="margin:20px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px"><div><dt class="lb">Looking for</dt><dd style="margin:6px 0 0">Senior design roles in design systems and consumer products</dd></div><div><dt class="lb">Reply time</dt><dd style="margin:6px 0 0">Within a day</dd></div><div><dt class="lb">Where</dt><dd style="margin:6px 0 0">Seattle, WA or remote</dd></div></dl></section>';

    var note = '<p class="footnote">This is the public view of your profile. Vouch and Message are previews of what visitors see. Every person and quote here is invented sample data.</p>';
    return '<div class="narrow">' + hero + vouches + pillars + stats + about + skillSec + exp + projects + network + contact + note + "</div>";
  };

  A.actions.vouch = function () { var v = !S().vouched; A.store.set({ vouched: v }); u.toast(v ? "Preview: visitors see this as Vouched." : "Preview: vouch removed."); A.render(); };
  A.actions.msg = function () { u.toast("Messaging is not part of this demo."); };
  A.actions.skills = function () { PR.showAll = !PR.showAll; A.render(); };
  A.actions.ptab = function (el) { PR.tab = el.dataset.v; A.render(); };
  A.actions.openref = function () { A.store.set({ openToReferrals: !S().openToReferrals }); A.render(); };
  A.actions.expall = function (el) {
    var ds = document.querySelectorAll("#exp details"), allOpen = Array.prototype.every.call(ds, function (d) { return d.open; });
    Array.prototype.forEach.call(ds, function (d) { d.open = !allOpen; });
    el.textContent = allOpen ? "Expand all roles" : "Hide roles";
  };
})(window.Avintine);
