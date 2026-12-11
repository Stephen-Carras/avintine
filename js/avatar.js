/* Illustrated avatars: a flat portrait drawn as an inline SVG data URI.
   The name is hashed (FNV-1a) to pick background, skin, hair, shirt and one of six hair styles,
   so the same name always gets the same face. Mutual connections get a 2px accent ring. */
(function (A) {
  var BG = ["#F3D9C9", "#D9E4F2", "#DCEBD9", "#F1E3B8", "#E6DAF0", "#F6D4D9", "#D4EBE8", "#EADFD2"];
  var SKIN = ["#F6D3B8", "#EDB993", "#D99B6C", "#B97A4E", "#8D5A36", "#5E3B24"];
  var HAIR = ["#1E1A16", "#3B2417", "#6B4226", "#A0642E", "#D9A55B", "#8C8C8C", "#B3321E"];
  var SHIRT = ["#B3321E", "#2F5D8A", "#2F8A5A", "#1A1814", "#7A4FA0", "#C77D1E", "#3E7C7A", "#5E574B"];
  var STYLES = ["short", "long", "bun", "curly", "bald", "side"];
  var INK = "#1A1814";
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };

  function fnv(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }

  function face(name) {
    var h = fnv(String(name).trim().toLowerCase());
    var bg = BG[h % BG.length], sk = SKIN[(h >>> 3) % SKIN.length], hr = HAIR[(h >>> 7) % HAIR.length],
      sh = SHIRT[(h >>> 11) % SHIRT.length], st = STYLES[(h >>> 15) % STYLES.length];
    var f = ' fill="' + hr + '"';
    var cap = '<path d="M12 16.5c0-6 3.6-9 8-9s8 3 8 9c-1.6-2.6-4.4-4-8-4s-6.4 1.4-8 4z"' + f + "/>";
    var back = st === "long" ? '<path d="M10 19c0-8 4.5-12.5 10-12.5S30 11 30 19v13H10z"' + f + "/>" : "";
    var front = {
      short: cap,
      long: cap,
      bun: cap + '<circle cx="20" cy="6.4" r="3.6"' + f + "/>",
      curly: [[13, 13.2], [15.6, 9.8], [20, 8.4], [24.4, 9.8], [27, 13.2]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3.4"' + f + "/>"; }).join(""),
      bald: "",
      side: '<path d="M11.8 17c0-6.4 3.8-9.6 8.6-9.6 4.2 0 7.6 2.8 7.8 7.2-3.6-3-9.2-2.6-16.4 2.4z"' + f + "/>"
    }[st];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="' + bg + '"/>' + back +
      '<path d="M5 40c1-8 7-12.5 15-12.5S34 32 35 40z" fill="' + sh + '"/>' +
      '<rect x="17" y="22" width="6" height="6.5" rx="2" fill="' + sk + '"/><ellipse cx="20" cy="17" rx="7.6" ry="8.4" fill="' + sk + '"/>' + front +
      '<circle cx="17.2" cy="17.6" r="1.05" fill="' + INK + '"/><circle cx="22.8" cy="17.6" r="1.05" fill="' + INK + '"/>' +
      '<path d="M17.6 21.2q2.4 1.9 4.8 0" fill="none" stroke="' + INK + '" stroke-width="1.1" stroke-linecap="round"/></svg>';
    return { bg: bg, uri: "data:image/svg+xml," + encodeURIComponent(svg) };
  }

  var cache = {}, mutual = null;
  function isMutual(name) {
    if (!mutual) { mutual = {}; ((A.network && A.network.people) || []).forEach(function (p) { if (p.rel === "b") mutual[p.name] = 1; }); }
    return !!mutual[name];
  }
  function initials(n) { return String(n).split(/\s+/).map(function (p) { return p[0] || ""; }).slice(0, 2).join("").toUpperCase(); }

  /* Inline style for a badge. ring: true/false, or leave undefined to ring mutual connections. radius: any CSS length, default round. */
  A.avatar = function (name, size, ring, radius) {
    var f = cache[name] || (cache[name] = face(name)), s = size || 40;
    if (ring === undefined) ring = isMutual(name);
    return "width:" + s + "px;height:" + s + "px;flex:none;border-radius:" + (radius || "50%") + ";background:" + f.bg + " url('" + f.uri + "') center/cover no-repeat;font-size:0;color:transparent;overflow:hidden" +
      (ring ? ";box-shadow:0 0 0 2px var(--accent)" : "");
  };
  /* Badge HTML. Initials stay in the DOM but are visually hidden. Pass label:true where no name is visible next to it. */
  A.avatarHtml = function (name, size, o) {
    o = o || {};
    return '<span class="av" style="' + A.avatar(name, size, o.ring, o.radius) + '"' + (o.label ? ' role="img" aria-label="' + esc(name) + '"' : ' aria-hidden="true"') + ">" + esc(initials(name)) + "</span>";
  };
  A.avatar.isMutual = isMutual;
})(window.Avintine = window.Avintine || {});
