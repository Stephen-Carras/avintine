/* Member profile: public view of Jordan Lee. One column, numbered sections, network map at 04. */
(function (A) {
  var u = A.u, esc = u.esc, S = function () { return A.store.state; };
  var PR = A.ui.profile = { showAll: false, tab: "connections", allConn: false };

  var SECTIONS = [
    ["vouches", "Vouches"], ["highlights", "Highlights"], ["about", "About"], ["map", "Network map", "Map"], ["expertise", "Expertise"],
    ["experience", "Experience"], ["projects", "Projects"], ["network", "Network"], ["contact", "Contact"]
  ];

  function sec(key, title, body, side) {
    var i = SECTIONS.map(function (s) { return s[0]; }).indexOf(key), n = String(i + 1).padStart(2, "0");
    return '<section class="pf-sec" id="s-' + key + '" aria-labelledby="h-' + key + '"><div class="sec-head"><div><span class="eyebrow">' + n + " · " + esc(SECTIONS[i][1]) + '</span><h2 class="sec-h" id="h-' + key + '">' + esc(title) + "</h2></div>" + (side || "") + "</div>" + body + "</section>";
  }

  A.views.profile = function () {
    var P = A.profile, N = A.network, first = P.name.split(" ")[0];
    var vouched = S().vouched, open = S().openToReferrals;

    var hero = '<section class="card hero" aria-labelledby="h1">' +
      '<p class="eyebrow live"><i class="pulse" aria-hidden="true"></i>' + esc(open ? P.status : "Not taking referrals right now") + "</p>" +
      '<div class="hero-id"><div class="av-sq" role="img" aria-label="Profile photo placeholder"><span aria-hidden="true">' + esc(u.ini(P.name)) + '</span>' +
      '<button type="button" class="cam" data-act="photo" aria-label="Change profile photo">' + u.icon("camera", 16) + "</button></div>" +
      '<div><h1 id="h1" tabindex="-1" class="pf-name">' + esc(P.name) + '</h1><p class="muted">' + esc(P.title + " · " + P.company) + "</p></div></div>" +
      '<p class="display">' + esc(P.headline) + '</p><p class="lede">' + esc(P.intro) + "</p>" +
      '<div class="row-flex" style="margin-top:28px">' +
      '<button type="button" class="btn ' + (vouched ? "gho" : "acc") + '" data-act="vouch" aria-pressed="' + vouched + '">' + (vouched ? u.icon("check", 18) + "Vouched" : "Vouch for " + esc(first)) + "</button>" +
      '<button type="button" class="btn gho" data-act="msg">Message</button></div>' +
      '<dl class="facts">' + P.facts.map(function (f) { return "<div><dt class=\"eyebrow\">" + esc(f.k) + "</dt><dd>" + esc(f.v) + "</dd></div>"; }).join("") + "</dl></section>";

    var signal = '<ul class="signal" aria-label="At a glance">' + P.stats.map(function (s) {
      return '<li><span class="v">' + esc(s.value) + '</span><span class="l">' + esc(s.label) + '</span><span class="muted small">' + esc(s.note) + "</span></li>";
    }).join("") + "</ul>";

    var jump = '<nav class="jump" aria-label="Profile sections">' + SECTIONS.map(function (s, i) {
      return '<button type="button" class="jp" data-act="jump" data-v="' + s[0] + '"><span class="n">' + String(i + 1).padStart(2, "0") + "</span>" + esc(s[2] || s[1]) + "</button>";
    }).join("") + "</nav>";

    var vouches = sec("vouches", "People who vouch for " + first,
      '<div class="rail" tabindex="0" role="region" aria-label="Vouches, scroll sideways">' + P.vouches.map(function (v) {
        return '<article class="card vq"><p class="q">“' + esc(v.quote) + '”</p><div class="who-row">' + u.avatar(v.name, 40) +
          '<div><div class="nm">' + esc(v.name) + '</div><div class="muted small">' + esc(v.role) + '</div><div class="eyebrow" style="margin-top:4px">' + esc(v.rel) + "</div></div></div></article>";
      }).join("") + "</div>" +
      '<ol class="principles">' + P.pillars.map(function (t, i) {
        return '<li class="card"><span class="eyebrow">Principle 0' + (i + 1) + "</span><p>" + esc(t) + "</p></li>";
      }).join("") + "</ol>",
      '<span class="count">' + P.vouches.length + " vouches</span>");

    var highlights = sec("highlights", "What the work moved",
      '<ul class="hl">' + P.highlights.map(function (h) {
        return '<li class="card"><div class="hv"><span class="v">' + esc(h.value) + '</span><span class="u">' + esc(h.unit) + "</span></div><h3>" + esc(h.title) + '</h3><p class="muted">' + esc(h.note) + "</p></li>";
      }).join("") + "</ul>");

    var about = sec("about", P.headline, '<div class="prose">' + P.about.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>");

    var map = sec("map", "How you're connected to " + first,
      '<p class="lede">' + N.people.length + " people across " + Object.keys(N.companies).length + " companies. Select a dot to trace the warmest route between you.</p>" + A.net.html());

    var skills = PR.showAll ? P.skills : P.skills.slice(0, 12);
    var expertise = sec("expertise", "What I bring",
      '<div class="sub-head"><span class="eyebrow">Skills</span><span class="count">' + P.skills.length + '</span></div><ul class="pills">' + skills.map(function (s) {
        var i = P.skills.indexOf(s);
        return '<li class="pill fill">' + esc(s) + '<span class="pc" aria-label="' + P.skillCounts[i] + ' endorsements">' + P.skillCounts[i] + "</span></li>";
      }).join("") + "</ul>" +
      '<button type="button" class="btn gho sm" style="margin-top:16px" data-act="skills" aria-expanded="' + PR.showAll + '">' + (PR.showAll ? "Show fewer" : "Show all " + P.skills.length) + "</button>" +
      '<div class="sub-head" style="margin-top:32px"><span class="eyebrow">Tools</span><span class="count">' + P.tools.length + '</span></div><ul class="pills">' + P.tools.map(function (s, i) {
        return '<li class="pill">' + esc(s) + '<span class="pc" aria-label="' + P.toolCounts[i] + ' endorsements">' + P.toolCounts[i] + "</span></li>";
      }).join("") + "</ul>",
      '<span class="count">Counts are endorsements</span>');

    var roles = P.companies.reduce(function (n, c) { return n + c.roles.length; }, 0);
    var experience = sec("experience", roles + " roles, " + P.companies.length + " teams",
      '<div id="exp" class="xp">' + P.companies.map(function (c, i) {
        return '<details class="acc"' + (i === 0 ? " open" : "") + '><summary><span class="mono" aria-hidden="true">' + esc(c.name[0]) + '</span><span class="grow"><span class="xp-co">' + esc(c.name) + '</span><span class="eyebrow">' + esc(c.tenure) + " · " + c.roles.length + (c.roles.length > 1 ? " roles" : " role") + '</span></span><span class="chev">' + u.icon("chevron", 20) + "</span></summary>" +
          '<ol class="xp-tl">' + c.roles.map(function (r) {
            return '<li><span class="tl-dot" aria-hidden="true"></span><div class="xp-r"><h3>' + esc(r.title) + '</h3><span class="eyebrow">' + esc(r.dates) + '</span></div><ul class="bullets">' + r.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul></li>";
          }).join("") + "</ol></details>";
      }).join("") + "</div>",
      '<button type="button" class="btn gho sm" data-act="expall">Expand all roles</button>');

    var projects = sec("projects", "Selected work",
      '<ul class="pj">' + P.projects.map(function (p) {
        return '<li class="card pj-card"><div class="art art-' + p.art + '" aria-hidden="true"><span>' + p.num + "</span></div>" +
          '<div class="pj-body"><span class="eyebrow">' + esc(p.meta) + "</span><h3>" + esc(p.name) + '</h3><p class="muted">' + esc(p.desc) + '</p><ul class="tags">' + p.tags.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></li>";
      }).join("") + "</ul>");

    var conns = N.people.filter(function (p) { return p.rel !== "y"; }).sort(function (a, b) { return (a.rel === "b" ? 0 : 1) - (b.rel === "b" ? 0 : 1) || a.name.localeCompare(b.name); });
    var refs = A.store.referrals().filter(function (r) { return r.referrerId === "me" || r.candidateId === "me"; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    var tabBody;
    if (PR.tab === "connections") {
      var shown = PR.allConn ? conns : conns.slice(0, 8);
      tabBody = '<ul class="rows">' + shown.map(function (p) {
        return '<li>' + u.avatar(p.name, 44) + '<div class="grow"><div class="nm">' + esc(p.name) + '</div><div class="muted small">' + esc(p.role + " at " + p.company + " · " + p.city) + "</div></div>" +
          '<span class="spill ' + (p.rel === "b" ? "sp-acc" : "") + '">' + (p.rel === "b" ? "Mutual" : "Connected") + "</span></li>";
      }).join("") + "</ul>" + (conns.length > 8 ? '<button type="button" class="btn gho sm" style="margin-top:16px" data-act="allconn" aria-expanded="' + PR.allConn + '">' + (PR.allConn ? "Show fewer" : "Show all " + conns.length) + "</button>" : "");
    } else {
      tabBody = '<ul class="rows">' + refs.map(function (r) {
        var j = A.store.job(r.jobId), c = A.store.candidate(r);
        var title = r.referrerId === "me" ? "You referred " + c.name : A.people[r.referrerId].name + " referred you";
        return '<li><div class="grow"><div class="nm">' + esc(title) + '</div><div class="muted small">' + esc(j.title + " · " + j.company + " · " + u.fmtDate(r.date)) + "</div></div>" +
          '<span class="spill st-' + r.stage.toLowerCase() + '">' + esc(r.stage) + "</span></li>";
      }).join("") + "</ul>";
    }
    var network = sec("network", "Who vouches, who I vouch for",
      '<div class="seg2" role="group" aria-label="Connections or referrals">' +
      '<button type="button" data-act="ptab" data-v="connections" aria-pressed="' + (PR.tab === "connections") + '">Connections<span class="n">' + conns.length + "</span></button>" +
      '<button type="button" data-act="ptab" data-v="referrals" aria-pressed="' + (PR.tab === "referrals") + '">Referrals<span class="n">' + refs.length + "</span></button></div>" + tabBody);

    var contact = sec("contact", "Open to referrals",
      '<div class="card"><div class="row-flex between"><div><div class="nm">Open to referrals</div><div class="muted small">Let people introduce you to hiring teams</div></div>' + u.switchBtn(open, "openref", "Open to referrals") + "</div>" +
      '<dl class="facts" style="margin-top:24px"><div><dt class="eyebrow">Looking for</dt><dd>Senior design roles in design systems and consumer products</dd></div><div><dt class="eyebrow">Reply time</dt><dd>Within a day</dd></div><div><dt class="eyebrow">Where</dt><dd>Seattle, WA or remote</dd></div></dl></div>');

    var note = '<p class="footnote">This is the public view of your profile. In the network map, “You” stands for a visitor. Vouch and Message are previews of what visitors see. Every person and quote here is invented sample data.</p>';
    return '<div class="pf">' + hero + signal + jump + vouches + highlights + about + map + expertise + experience + projects + network + contact + note + "</div>";
  };

  /* Fade the right edge of the section pills while more pills are scrolled out of view. */
  function pillFade() {
    var j = document.querySelector(".jump"); if (!j) return;
    j.classList.toggle("more", j.scrollWidth > j.clientWidth + 1);
    j.classList.toggle("end", j.scrollLeft + j.clientWidth >= j.scrollWidth - 2);
    if (!j.dataset.bound) { j.dataset.bound = "1"; j.addEventListener("scroll", pillFade, { passive: true }); }
  }
  (A.mounts = A.mounts || []).push(pillFade);
  window.addEventListener("resize", pillFade);

  A.actions.jump = function (el) {
    var t = document.getElementById("s-" + el.dataset.v); if (!t) return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    var h = t.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  };
  A.actions.photo = function () { u.toast("Photo upload is not part of this demo."); };
  A.actions.vouch = function () { var v = !S().vouched; A.store.set({ vouched: v }); u.toast(v ? "Preview: visitors see this as Vouched." : "Preview: vouch removed."); A.render(); };
  A.actions.msg = function () { u.toast("Messaging is not part of this demo."); };
  A.actions.skills = function () { PR.showAll = !PR.showAll; A.render(); };
  A.actions.allconn = function () { PR.allConn = !PR.allConn; A.render(); };
  A.actions.ptab = function (el) { PR.tab = el.dataset.v; A.render(); };
  A.actions.openref = function () { A.store.set({ openToReferrals: !S().openToReferrals }); A.render(); };
  A.actions.expall = function (el) {
    var ds = document.querySelectorAll("#exp details"), allOpen = Array.prototype.every.call(ds, function (d) { return d.open; });
    Array.prototype.forEach.call(ds, function (d) { d.open = !allOpen; });
    el.textContent = allOpen ? "Expand all roles" : "Hide roles";
  };
})(window.Avintine);
