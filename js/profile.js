/* Member profile: public view of Jordan Lee. Mirrors the Claude Design Profile board. */
(function (A) {
  var u = A.u, esc = u.esc, S = function () { return A.store.state; };
  var PR = A.ui.profile = { showAll: false, tab: "connections", exp: { atlas: true } };
  var CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';
  var tick = function (css) { return '<span class="dz-tick" aria-hidden="true" style="' + css + '"></span>'; };
  var head = function (num, label, title, extra) {
    return '<div class="dz-sechead"><div><div class="eyebrow">' + num + " / " + label + '</div><h2 class="dz-h2p">' + title + "</h2></div>" + (extra || "") + "</div>";
  };

  A.views.profile = function () {
    var P = A.profile, open = S().openToReferrals, vouched = S().vouched;
    var skills = PR.showAll ? P.skills : P.skills.slice(0, 10);
    var conns = Object.keys(A.people).map(function (k) { return A.people[k]; }).filter(function (p) { return p.conn && ["maya", "tom", "priya", "sam", "dana"].indexOf(p.id) >= 0; });
    var refs = A.store.referrals().filter(function (r) { return r.referrerId === "me" || r.candidateId === "me"; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    var first = P.name.split(" ")[0];
    var vouchBtn = '<button type="button" class="dz-btn52" data-act="vouch" aria-pressed="' + vouched + '" style="' + (vouched ? "background:transparent;border:1px solid var(--line2);color:var(--text)" : "background:var(--accent);color:var(--onaccent)") + '">' + (vouched ? "Vouched" : "Vouch for " + esc(first)) + "</button>";
    var msgBtn = '<button type="button" class="dz-btn52" data-act="msg" style="background:var(--chip);color:var(--text)">Message</button>';

    var facts = [["Base", "Seattle, WA"], ["Focus", "Design systems, onboarding, mobile"], ["Open to", "Remote · Senior level"], ["Previously", P.companies.slice(1).map(function (c) { return c.name; }).join(" · ")]];
    var signals = [["Vouches", P.vouches.length], ["Connections", conns.length], ["Referrals", refs.length], ["Reply time", "<24h"]];

    var hero = '<section id="top" style="padding:8px 0 0"><div class="dz-hero"><div class="dz-gridbg" aria-hidden="true"></div><div class="dz-glowbg" aria-hidden="true"></div>' +
      tick("left:14px;top:14px;border-top-width:1px;border-left-width:1px") + tick("right:14px;top:14px;border-top-width:1px;border-right-width:1px") + tick("left:14px;bottom:14px;border-bottom-width:1px;border-left-width:1px") + tick("right:14px;bottom:14px;border-bottom-width:1px;border-right-width:1px") +
      '<div style="position:relative"><div class="eyebrow" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px">' +
      '<span style="display:inline-flex;align-items:center;gap:9px"><span class="dz-pulse" style="background:' + (open ? "var(--ok)" : "var(--muted)") + (open ? "" : ";animation:none") + '"></span>' + (open ? "Open to referrals" : "Not taking referrals") + "</span><span>Seattle, WA</span>" +
      '<span style="display:inline-flex;align-items:center;gap:7px;color:var(--muted)"><span style="color:var(--accent);display:flex">' + CHECK + "</span>Verified by vouches</span></div>" +
      '<div style="margin-top:32px;display:flex;flex-wrap:wrap;align-items:center;gap:20px"><div style="position:relative;width:92px;height:92px;flex:none">' +
      '<div style="width:92px;height:92px;border-radius:28px;background:linear-gradient(145deg,var(--accent),var(--accent2));color:var(--onaccent);display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:600;letter-spacing:-0.02em;box-shadow:0 10px 28px var(--shadow)" role="img" aria-label="Profile photo placeholder">' + esc(u.ini(P.name)) + "</div>" +
      '<button type="button" data-act="photo" aria-label="Change profile photo" style="position:absolute;right:-8px;bottom:-8px;width:44px;height:44px;border-radius:22px;border:3px solid var(--surface);background:var(--text);color:var(--bg);display:flex;align-items:center;justify-content:center;padding:0"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg></button></div>' +
      '<div><div style="font-size:36px;font-weight:600;letter-spacing:-0.03em;line-height:1.05">' + esc(P.name) + '</div><div style="font-size:17px;color:var(--muted);margin-top:6px">' + esc(P.title) + " at " + u.coLink(P.company) + "</div>" +
      (u.coId(P.company) && A.company.employs(u.coId(P.company), P.name) ? '<span class="co-tag ok" style="margin-top:10px">' + A.svg("check", 14) + "Verified at " + esc(P.company) + "</span>" : "") + "</div></div>" +
      '<h1 id="h1" tabindex="-1" style="margin:44px 0 0;max-width:820px;font-size:clamp(40px,6.6vw,80px);line-height:1.02;letter-spacing:-0.045em;font-weight:650">Calm, clear products, <span style="color:var(--muted)">shipped often.</span></h1>' +
      '<p style="margin:24px 0 0;max-width:600px;font-size:20px;line-height:1.5;color:var(--muted)">Product designer in Seattle, WA. Design systems, onboarding and mobile, with a habit of writing specs that leave little to guess.</p>' +
      '<div style="margin-top:32px;display:flex;flex-wrap:wrap;align-items:center;gap:12px">' + vouchBtn + msgBtn + "</div>" +
      '<div style="margin-top:44px;display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:20px 24px;border-top:1px solid var(--line);padding-top:22px">' +
      facts.map(function (f) { return '<div><div class="eyebrow">' + f[0] + '</div><div style="margin-top:7px;font-size:16px;font-weight:500;line-height:1.35">' + esc(f[1]) + "</div></div>"; }).join("") + "</div></div></div>" +
      '<div class="dz-sigs">' + signals.map(function (s) { return '<div><div class="eyebrow">' + s[0] + '</div><div class="num" style="margin-top:8px;font-size:44px;line-height:1;font-weight:600;letter-spacing:-0.045em">' + esc(s[1]) + "</div></div>"; }).join("") + "</div>" +
      '<nav class="dz-navpill" aria-label="On this page"><a href="#/profile" class="jp" data-act="jump" data-v="vouches" data-id="s-vouches">Vouches</a><a href="#/profile" class="jp" data-act="jump" data-v="highlights" data-id="s-highlights">Highlights</a><a href="#/profile" class="jp" data-act="jump" data-v="about" data-id="s-about">About</a><a href="#/profile" class="jp" data-act="jump" data-v="map" data-id="s-map">Network map</a><a href="#/profile" class="jp" data-act="jump" data-v="expertise" data-id="s-expertise">Skills</a><a href="#/profile" class="jp" data-act="jump" data-v="experience" data-id="s-experience">Experience</a><a href="#/profile" class="jp" data-act="jump" data-v="projects" data-id="s-projects">Projects</a><a href="#/profile" class="jp" data-act="jump" data-v="network" data-id="s-network">Network</a><a href="#/profile" class="jp" data-act="jump" data-v="contact" data-id="s-contact">Contact</a></nav></section>';

    var vouchSec = '<section id="s-vouches" class="dz-psec">' + head("01", "Vouches", "What people say.", '<div class="eyebrow">Scroll to read more</div>') +
      '<div class="dz-rail" tabindex="0" role="region" aria-label="Vouches, scroll sideways">' + P.vouches.map(function (v) {
        return '<figure class="dz-pcard dz-hov"><div><div class="eyebrow" style="display:flex;align-items:center;gap:8px;color:var(--accent)">' + CHECK + 'Vouch</div><blockquote style="margin:18px 0 0;font-size:20px;line-height:1.45;font-weight:500;letter-spacing:-0.015em">' + esc(v.quote) + "</blockquote></div>" +
          '<figcaption style="display:flex;align-items:center;gap:14px;border-top:1px solid var(--line);padding-top:20px">' + u.avatar(v.name, 46, { radius: "15px" }) + '<span><span style="display:block;font-size:15px;font-weight:600">' + esc(v.name) + '</span><span style="display:block;font-size:13px;color:var(--muted)">' + esc(v.role) + '</span><span class="eyebrow" style="display:block;margin-top:5px;font-size:11px">' + esc(v.rel) + "</span></span></figcaption></figure>";
      }).join("") + "</div></section>";

    var pillars = '<section class="dz-psec" style="padding-top:56px"><p style="margin:0;max-width:700px;font-size:28px;line-height:1.3;letter-spacing:-0.025em;font-weight:500">I turn tangled problems into products people understand in seconds. <span style="color:var(--muted)">Here is how I tend to work.</span></p>' +
      '<div style="margin-top:32px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">' + P.pillars.map(function (t, i) {
        return '<div class="dz-pcard dz-hov" style="padding:24px 26px 28px"><div class="eyebrow" style="color:var(--accent)">0' + (i + 1) + '</div><div style="margin-top:38px;font-size:22px;line-height:1.2;font-weight:600;letter-spacing:-0.02em">' + esc(t) + "</div></div>";
      }).join("") + "</div></section>";

    var stats = '<section id="s-highlights" class="dz-psec">' + head("02", "Highlights", "At a glance.") + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">' + P.stats.map(function (s) {
      return '<div class="dz-pcard dz-hov" style="padding:28px 26px 26px"><div class="num" style="font-size:72px;line-height:0.95;font-weight:600;letter-spacing:-0.055em;color:var(--accent)">' + esc(s.value) + '</div><div style="margin-top:22px;font-size:16px;font-weight:600">' + esc(s.label) + '</div><div style="margin-top:4px;font-size:14px;line-height:1.45;color:var(--muted)">' + esc(s.note) + "</div></div>";
    }).join("") + "</div></section>";

    var about = '<section id="s-about" class="dz-psec">' + head("03", "About", "The best software feels calm.") + '<div style="max-width:720px"><p style="margin:0;font-size:20px;line-height:1.6">' + esc(P.about[0]) + "</p>" +
      P.about.slice(1).map(function (t) { return '<p style="margin:22px 0 0;font-size:17px;line-height:1.7;color:var(--muted)">' + esc(t) + "</p>"; }).join("") + "</div></section>";

    var map = '<section id="s-map" class="dz-psec">' + head("04", "Network map", "Who you both know.", '<div class="row-flex" style="gap:16px"><span class="eyebrow">' + A.net.nB + " mutual · " + A.net.NET.length + ' people mapped</span><a class="btn gho sm" href="#/network" id="openNet">Open full network' + A.svg("arrow", 16) + "</a></div>") +
      '<p style="margin:-12px 0 28px;max-width:640px;font-size:17px;line-height:1.55;color:var(--muted)">Every dot is a person and every line is a connection. You and Jordan sit at the hubs. Pick anyone to trace how you are connected, or regroup the whole web by industry, company or region.</p>' + A.net.html() + "</section>";

    var skillSec = '<section id="s-expertise" class="dz-psec">' + head("05", "Expertise", "Skills and tools.") + '<div class="eyebrow">Skills · ' + P.skills.length + '</div><ul style="margin:14px 0 0;display:flex;flex-wrap:wrap;gap:8px">' + skills.map(function (s) { return '<li class="dz-tag">' + esc(s) + "</li>"; }).join("") + "</ul>" +
      '<button type="button" class="dz-linkacc" style="margin-top:10px" data-act="skills" aria-expanded="' + PR.showAll + '">' + (PR.showAll ? "Show fewer" : "Show all " + P.skills.length) + "</button>" +
      '<div class="eyebrow" style="margin-top:24px">Tools</div><ul style="margin:14px 0 0;display:flex;flex-wrap:wrap;gap:8px">' + P.tools.map(function (s) { return '<li class="dz-tag dz-ac">' + esc(s) + "</li>"; }).join("") + "</ul></section>";

    var allOpen = P.companies.every(function (c) { return PR.exp[c.id]; });
    var exp = '<section id="s-experience" class="dz-psec">' + head("06", "Experience", "Where I've worked.", '<button type="button" class="dz-linkacc" data-act="expall">' + (allOpen ? "Hide roles" : "Expand all roles") + "</button>") +
      '<div class="dz-mapbox">' + P.companies.map(function (c) {
        var o = !!PR.exp[c.id];
        return '<div class="dz-xrow"><button type="button" data-act="exptog" data-id="' + esc(c.id) + '" aria-expanded="' + o + '" style="width:100%;min-height:88px;display:flex;align-items:center;gap:18px;padding:16px 28px;background:transparent;border:0;color:var(--text);text-align:left">' +
          '<span style="width:52px;height:52px;flex:none;border-radius:16px;background:var(--chip);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:20px" aria-hidden="true">' + esc(c.name[0]) + '</span><span style="flex:1;min-width:0"><span style="display:block;font-size:21px;font-weight:600;letter-spacing:-0.02em">' + esc(c.name) + '</span><span class="eyebrow" style="display:block;margin-top:5px;font-size:11.5px">' + esc(c.tenure) + "</span></span>" +
          '<span style="flex:none;transition:transform .2s;display:flex;transform:rotate(' + (o ? "180deg" : "0deg") + ')">' + u.icon("chevron", 22) + "</span></button>" +
          (o ? '<div style="padding:0 28px 12px 98px">' + c.roles.map(function (r) {
            return '<div class="dz-tl2"><div class="eyebrow" style="font-size:11.5px">' + esc(r.dates) + '</div><h3 style="margin-top:4px;font-size:20px;font-weight:600;letter-spacing:-0.02em">' + esc(r.title) + '</h3><div class="eyebrow" style="margin-top:16px;font-size:11px">Key accomplishments</div><ul style="margin:4px 0 0;font-size:15px;line-height:1.55;color:var(--muted)">' + r.bullets.map(function (b) { return '<li class="dz-bl">' + esc(b) + "</li>"; }).join("") + "</ul></div>";
          }).join("") + "</div>" : "") + "</div>";
      }).join("") + "</div></section>";

    var projects = '<section id="s-projects" class="dz-psec">' + head("07", "Projects", "Selected work.") + '<ul style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px">' + P.projects.map(function (p, k) {
      return '<li><a href="#/profile" data-act="jump" data-id="s-projects" class="dz-pcard" style="display:block;overflow:hidden"><div style="position:relative;height:150px;border-bottom:1px solid var(--line);background-image:radial-gradient(circle at ' + (k % 2 ? "25%" : "78%") + ' 30%,var(--glow),transparent 60%),linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:auto,32px 32px,32px 32px"><span class="eyebrow" style="position:absolute;left:20px;top:18px;font-size:12px">' + esc(p.num) + "</span></div>" +
        '<div style="padding:24px 26px 28px"><h3 style="font-size:22px;font-weight:600;letter-spacing:-0.02em">' + esc(p.name) + '</h3><p style="font-size:15px;line-height:1.5;color:var(--muted);margin-top:8px">' + esc(p.desc) + "</p></div></a></li>";
    }).join("") + "</ul></section>";

    var tabs = '<div class="dz-seg2" role="group" aria-label="Connections or referrals"><button type="button" data-act="ptab" data-v="connections" aria-pressed="' + (PR.tab === "connections") + '">Connections</button><button type="button" data-act="ptab" data-v="referrals" aria-pressed="' + (PR.tab === "referrals") + '">Referrals</button></div>';
    var body;
    if (PR.tab === "connections") {
      body = conns.map(function (p) {
        return '<div class="dz-prow" style="display:flex;align-items:center;gap:16px;padding:18px 28px">' + u.avatar(p.name, 48, { radius: "16px" }) + '<div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:600">' + esc(p.name) + '</div><div style="font-size:14px;color:var(--muted)">' + esc(p.role + " at " + p.company) + '</div></div><button type="button" data-act="msg" class="btn gho sm">Message</button></div>';
      }).join("");
    } else {
      body = refs.map(function (r) {
        var j = A.store.job(r.jobId), c = A.store.candidate(r);
        var title = r.referrerId === "me" ? "You referred " + c.name : A.people[r.referrerId].name + " referred you";
        return '<div class="dz-prow" style="display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px;padding:20px 28px"><div style="flex:1 1 240px;min-width:0"><div style="font-size:16px;font-weight:600">' + esc(title) + '</div><div style="font-size:14px;color:var(--muted);margin-top:2px">' + esc(j.title + " · " + j.company) + "</div></div>" + u.stage(r.stage) + "</div>";
      }).join("");
    }
    var network = '<section id="s-network" class="dz-psec">' + head("08", "Network", "Connections and referrals.", tabs) + '<div class="dz-mapbox">' + body + "</div></section>";

    var contact = '<section id="s-contact" class="dz-psec" style="padding-bottom:8px"><div class="dz-hero dz-l" style="padding:56px 48px 12px"><div class="dz-gridbg" aria-hidden="true"></div><div class="dz-glowbg" aria-hidden="true"></div><div style="position:relative"><div class="eyebrow">09 / Contact</div>' +
      '<h2 style="margin:12px 0 0;max-width:760px;font-size:clamp(36px,6vw,64px);line-height:1.02;letter-spacing:-0.045em;font-weight:650">Let\'s make an introduction<span style="color:var(--accent)">.</span></h2>' +
      '<p style="margin:20px 0 0;max-width:540px;font-size:19px;line-height:1.55;color:var(--muted)">Know a team that needs a designer like Jordan? Vouch for Jordan, or send a message to say hello.</p>' +
      '<div style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px">' + vouchBtn + msgBtn + "</div>" +
      '<div style="margin-top:44px;display:flex;flex-direction:column;border-top:1px solid var(--line)">' +
      '<div style="display:flex;flex-wrap:wrap;gap:4px 24px;padding:20px 0;border-bottom:1px solid var(--line);align-items:center;justify-content:space-between"><div><div style="font-size:17px;font-weight:600">Open to referrals</div><div style="font-size:14px;color:var(--muted)">Visible to people you know</div></div>' + u.switchBtn(open, "openref", "Open to referrals") + "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:4px 24px;padding:20px 0;border-bottom:1px solid var(--line)"><div class="eyebrow" style="flex:0 0 150px;padding-top:3px">Looking for</div><div style="font-size:16px">Design · Remote · Senior level</div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:4px 24px;padding:20px 0;border-bottom:1px solid var(--line)"><div class="eyebrow" style="flex:0 0 150px;padding-top:3px">Reply time</div><div style="font-size:16px">Usually within a day</div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px 24px;padding:20px 0 32px"><div class="eyebrow" style="flex:0 0 150px;padding-top:6px">Where</div><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="dz-chipo" style="padding:7px 16px;font-size:14px">Seattle, WA</span><span class="dz-chipo" style="padding:7px 16px;font-size:14px">Remote</span></div></div></div></div></div></section>';

    var note = '<p class="eyebrow" style="padding:32px 0 0;text-transform:none;letter-spacing:0.02em;font-size:12.5px">This is the public view of your profile. Vouch and Message are previews of what visitors see. Every person and quote here is invented sample data.</p>';
    return '<div class="dz-pf">' + hero + vouchSec + pillars + stats + about + map + skillSec + exp + projects + network + contact + note + "</div>";
  };

  A.actions.vouch = function () { var v = !S().vouched; A.store.set({ vouched: v }); u.toast(v ? "Preview: visitors see this as Vouched." : "Preview: vouch removed."); A.render(); };
  A.actions.msg = function () { u.toast("Messaging is not part of this demo."); };
  A.actions.photo = function () { u.toast("Photo upload is not part of this demo."); };
  A.actions.skills = function () { PR.showAll = !PR.showAll; A.render(); };
  A.actions.ptab = function (el) { PR.tab = el.dataset.v; A.render(); };
  A.actions.openref = function () { A.store.set({ openToReferrals: !S().openToReferrals }); A.render(); };
  A.actions.exptog = function (el) { PR.exp[el.dataset.id] = !PR.exp[el.dataset.id]; A.render(); };
  A.actions.expall = function () {
    var all = A.profile.companies.every(function (c) { return PR.exp[c.id]; });
    A.profile.companies.forEach(function (c) { PR.exp[c.id] = !all; }); A.render();
  };
  A.actions.jump = function (el, e) {
    if (e) e.preventDefault();
    var t = document.getElementById(el.dataset.id);
    if (t) t.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
})(window.Avintine);
