/* Vintage Advertising: the atelier (homepage).
   A copper watch movement drawn in code. Scrolling winds it: the gears turn, the camera travels across the movement,
   and each service's plaque fades in beside the part it belongs to.
   Everything is drawn from shapes, so it is sharp on any screen and almost weightless to download (no video, no photographs).
   Falls back to still pictures of the movement when motion is reduced, data saver is on, or canvas is unavailable.
   Never blocks the page. */
(function () {
  'use strict';
  var walk = document.getElementById('walk');
  if (!walk) return;
  var root = document.documentElement;
  var canvas = walk.querySelector('.walk__video');
  var rooms = Array.prototype.slice.call(walk.querySelectorAll('.room'));
  var bar = walk.querySelector('.walk__progress i');
  var index = walk.querySelector('.walk__index');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection;
  var saveData = !!(conn && conn.saveData);

  function stills() {
    root.classList.remove('has-walk');
    rooms.forEach(function (r) { r.removeAttribute('inert'); r.classList.remove('is-active'); });
  }
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d', { alpha: false }) : null;
  if (reduce || saveData || !ctx || !root.classList.contains('has-walk')) { stills(); return; }

  var TAU = Math.PI * 2;
  var DUR = parseFloat(canvas.getAttribute('data-duration')) || 16.7;   // room timings (data-from / data-to) are on this scale
  var SPAN = 15;                                                         // scroll length in screens of 60% height
  var small = matchMedia('(max-width: 760px)').matches;
  walk.style.setProperty('--walk-vh', small ? 11 : SPAN);
  var ZOOM = window.__AT_ZOOM || 1;                                      // layout checks only

  /* ---------- palette ---------- */
  var P = { light: [229, 186, 146], mid: [192, 138, 98], dark: [118, 84, 52] };
  function rgb(a, k, al) { return 'rgba(' + Math.round(a[0] * k) + ',' + Math.round(a[1] * k) + ',' + Math.round(a[2] * k) + ',' + (al == null ? 1 : al) + ')'; }

  /* ---------- sizing ---------- */
  var CW = 0, CH = 0, DPR = 1, SP = 1, spBuilt = 0;
  function layout() {
    var r = canvas.getBoundingClientRect();
    CW = Math.max(200, r.width); CH = Math.max(160, r.height);
    DPR = Math.min(window.devicePixelRatio || 1, innerWidth < 900 ? 1.25 : 1.5);
    var w = Math.round(CW * DPR), h = Math.round(CH * DPR);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    var wantSP = Math.max(0.9, Math.min(2.4, (CW / 760) * DPR));
    if (!spBuilt || Math.abs(wantSP - spBuilt) / spBuilt > 0.3) { SP = wantSP; spBuilt = wantSP; buildSprites(); }
    dirty = true;
  }

  /* ---------- sprites ---------- */
  function gearPath(c, n, rr, ro, rootHW, tipHW) {
    var d = TAU / n, k, a;
    c.beginPath();
    for (k = 0; k < n; k++) {
      a = k * d;
      if (k === 0) c.moveTo(Math.cos(a - rootHW * d) * rr, Math.sin(a - rootHW * d) * rr);
      c.lineTo(Math.cos(a - tipHW * d) * ro, Math.sin(a - tipHW * d) * ro);
      c.lineTo(Math.cos(a + tipHW * d) * ro, Math.sin(a + tipHW * d) * ro);
      c.lineTo(Math.cos(a + rootHW * d) * rr, Math.sin(a + rootHW * d) * rr);
      c.arc(0, 0, rr, a + rootHW * d, a + d - rootHW * d);
    }
    c.closePath();
  }
  function spokeWindows(c, S, rIn, rOut, w) {
    c.beginPath();
    for (var s = 0; s < S; s++) {
      var base = s * TAU / S;
      var a0o = base + w / 2 / rOut, a1o = base + TAU / S - w / 2 / rOut;
      var a0i = base + w / 2 / rIn, a1i = base + TAU / S - w / 2 / rIn;
      c.moveTo(Math.cos(a0o) * rOut, Math.sin(a0o) * rOut);
      c.arc(0, 0, rOut, a0o, a1o);
      c.lineTo(Math.cos(a1i) * rIn, Math.sin(a1i) * rIn);
      c.arc(0, 0, rIn, a1i, a0i, true);
      c.closePath();
    }
  }
  function metal(c, rp, k) {
    var g;
    if (c.createConicGradient) {
      g = c.createConicGradient(0.5, 0, 0);
      g.addColorStop(0, rgb(P.light, k)); g.addColorStop(0.22, rgb(P.mid, k)); g.addColorStop(0.5, rgb(P.dark, k));
      g.addColorStop(0.72, rgb(P.mid, k)); g.addColorStop(1, rgb(P.light, k));
    } else {
      g = c.createLinearGradient(-rp, -rp, rp, rp);
      g.addColorStop(0, rgb(P.light, k)); g.addColorStop(0.5, rgb(P.mid, k)); g.addColorStop(1, rgb(P.dark, k));
    }
    return g;
  }
  function setup(R) {
    var size = Math.ceil(2 * R * SP), cv = document.createElement('canvas');
    cv.width = cv.height = size;
    var c = cv.getContext('2d');
    c.translate(size / 2, size / 2); c.scale(SP, SP);
    return { cv: cv, c: c, R: R };
  }
  function makeGear(n, k) {
    var m = 10, rp = n * m / 2, ro = rp + 5, rr = rp - 6.2;
    var s = setup(ro + 3), c = s.c;
    gearPath(c, n, rr, ro, 0.3, 0.12);
    c.fillStyle = metal(c, rp, k); c.fill();
    var rad = c.createRadialGradient(0, 0, rr * 0.2, 0, 0, ro);
    rad.addColorStop(0, 'rgba(0,0,0,0)'); rad.addColorStop(0.75, 'rgba(10,6,3,0.10)'); rad.addColorStop(1, 'rgba(10,6,3,0.42)');
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = rad; c.fillRect(-ro, -ro, ro * 2, ro * 2);
    c.globalCompositeOperation = 'destination-out';
    var rimW = Math.max(9, rp * 0.085), rOut = rr - rimW, hubR = Math.max(11, rp * 0.13), S = 0;
    if (n >= 40) S = 6; else if (n >= 26) S = 5; else if (n >= 20) S = 4;
    if (S) { spokeWindows(c, S, hubR * 1.35, rOut, Math.max(6, rp * 0.07)); c.fill(); }
    else { for (var i = 0; i < 3; i++) { var a = i * TAU / 3 + 0.5; c.beginPath(); c.arc(Math.cos(a) * rp * 0.5, Math.sin(a) * rp * 0.5, rp * 0.16, 0, TAU); c.fill(); } }
    c.globalCompositeOperation = 'source-over';
    /* edges: a dark line, then a light line just inside it, so every edge reads as a chamfer */
    c.lineJoin = 'round';
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(30,20,12,0.85)'; gearPath(c, n, rr, ro, 0.3, 0.12); c.stroke();
    c.save(); c.translate(-0.7, -0.7); c.lineWidth = 0.9; c.strokeStyle = rgb(P.light, 1.08, 0.55); gearPath(c, n, rr, ro, 0.3, 0.12); c.stroke(); c.restore();
    if (S) {
      c.lineWidth = 1.3; c.strokeStyle = 'rgba(30,20,12,0.85)'; spokeWindows(c, S, hubR * 1.35, rOut, Math.max(6, rp * 0.07)); c.stroke();
      c.save(); c.translate(0.7, 0.7); c.lineWidth = 0.8; c.strokeStyle = rgb(P.light, 1.05, 0.5); spokeWindows(c, S, hubR * 1.35, rOut, Math.max(6, rp * 0.07)); c.stroke(); c.restore();
    }
    c.lineWidth = 0.9; c.strokeStyle = 'rgba(30,20,12,0.5)';
    c.beginPath(); c.arc(0, 0, rr - 2.2, 0, TAU); c.stroke();
    /* hub with a jewel */
    var hg = c.createRadialGradient(-hubR * 0.3, -hubR * 0.3, 1, 0, 0, hubR * 1.4);
    hg.addColorStop(0, rgb(P.light, 1.05)); hg.addColorStop(1, rgb(P.dark, k));
    c.beginPath(); c.arc(0, 0, hubR * 1.3, 0, TAU); c.fillStyle = hg; c.fill();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(30,20,12,0.85)'; c.stroke();
    c.beginPath(); c.arc(0, 0, hubR * 0.62, 0, TAU); c.fillStyle = 'rgba(243,236,223,0.92)'; c.fill();
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(40,26,14,0.9)'; c.stroke();
    c.beginPath(); c.arc(-hubR * 0.16, -hubR * 0.16, hubR * 0.18, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
    return { cv: s.cv, R: s.R, rp: rp };
  }
  function makeBalance() {
    var s = setup(172), c = s.c, a, i;
    c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.arc(0, 0, 132, 0, TAU, true);
    c.fillStyle = metal(c, 150, 1); c.fill('evenodd');
    c.lineWidth = 1.6; c.strokeStyle = 'rgba(30,20,12,0.85)'; c.stroke();
    for (i = 0; i < 4; i++) {            /* arms */
      a = i * TAU / 4 + 0.4;
      c.save(); c.rotate(a);
      c.beginPath(); c.rect(10, -5.5, 124, 11);
      c.fillStyle = metal(c, 150, 0.95); c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(30,20,12,0.85)'; c.stroke();
      c.restore();
    }
    for (i = 0; i < 16; i++) {           /* timing screws */
      a = i * TAU / 16;
      c.beginPath(); c.arc(Math.cos(a) * 141, Math.sin(a) * 141, 5.2, 0, TAU);
      c.fillStyle = rgb(P.light, 1.05); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(30,20,12,0.9)'; c.stroke();
      c.beginPath(); c.moveTo(Math.cos(a) * 141 - 3, Math.sin(a) * 141); c.lineTo(Math.cos(a) * 141 + 3, Math.sin(a) * 141); c.stroke();
    }
    var hg = c.createRadialGradient(-4, -4, 1, 0, 0, 22);
    hg.addColorStop(0, rgb(P.light, 1.05)); hg.addColorStop(1, rgb(P.dark, 1));
    c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fillStyle = hg; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(30,20,12,0.85)'; c.stroke();
    c.beginPath(); c.arc(0, 0, 8.5, 0, TAU); c.fillStyle = 'rgba(243,236,223,0.92)'; c.fill(); c.lineWidth = 1; c.stroke();
    return { cv: s.cv, R: s.R };
  }
  function makeDial() {
    var R = 700, sc = Math.min(SP, 1.6);
    var size = Math.ceil(2 * R * sc), cv = document.createElement('canvas'); cv.width = cv.height = size;
    var c = cv.getContext('2d'); c.translate(size / 2, size / 2); c.scale(sc, sc);
    var i, a;
    var bg = c.createRadialGradient(0, 0, 40, 0, 0, R);
    bg.addColorStop(0, 'rgba(34,29,25,1)'); bg.addColorStop(0.7, 'rgba(22,19,17,1)'); bg.addColorStop(1, 'rgba(14,12,11,1)');
    c.beginPath(); c.arc(0, 0, R - 8, 0, TAU); c.fillStyle = bg; c.fill();
    /* guilloche: two rosettes of overlapping circles */
    c.lineWidth = 0.7;
    var sets = [{ K: 120, d: 62, r: 300, al: 0.2, o: 0 }, { K: 96, d: 118, r: 430, al: 0.14, o: 0.03 }, { K: 144, d: 40, r: 190, al: 0.2, o: 0.01 }];
    sets.forEach(function (st) {
      c.strokeStyle = rgb(P.mid, 1, st.al);
      c.beginPath();
      for (i = 0; i < st.K; i++) { a = i * TAU / st.K + st.o; c.moveTo(Math.cos(a) * st.d + st.r, Math.sin(a) * st.d); c.arc(Math.cos(a) * st.d, Math.sin(a) * st.d, st.r, 0, TAU); }
      c.stroke();
    });
    /* minute track and rings */
    c.strokeStyle = rgb(P.mid, 1, 0.55); c.lineWidth = 1.4;
    [R - 30, R - 96].forEach(function (r) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); });
    for (i = 0; i < 120; i++) {
      a = i * TAU / 120; var len = i % 10 === 0 ? 26 : (i % 5 === 0 ? 17 : 9);
      c.lineWidth = i % 10 === 0 ? 2.2 : 1; c.strokeStyle = rgb(P.light, 1, i % 10 === 0 ? 0.8 : 0.45);
      c.beginPath(); c.moveTo(Math.cos(a) * (R - 36), Math.sin(a) * (R - 36)); c.lineTo(Math.cos(a) * (R - 36 - len), Math.sin(a) * (R - 36 - len)); c.stroke();
    }
    /* engraved lettering round the dial */
    var txt = 'VINTAGE ADVERTISING  ·  CRAFTED TO STAND APART  ·  ';
    c.font = '500 26px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = rgb(P.light, 1, 0.55);
    var rT = R - 64, step = TAU / (txt.length * 1.35);
    var total = 0;
    for (i = 0; i < txt.length; i++) {
      a = -Math.PI / 2 + i * step * 1.35 - (txt.length * step * 1.35) / 2 + Math.PI / 2 + total;
      c.save(); c.rotate(a); c.translate(0, -rT); c.fillText(txt.charAt(i), 0, 0); c.restore();
    }
    return { cv: cv, R: R };
  }
  function makePerlage() {
    var t = document.createElement('canvas'); t.width = t.height = 96;
    var c = t.getContext('2d');
    c.fillStyle = '#0f0d0c'; c.fillRect(0, 0, 96, 96);
    c.lineWidth = 1;
    for (var y = 0; y < 2; y++) for (var x = 0; x < 2; x++) {
      var cx = 24 + x * 48 + (y % 2 ? 24 : 0) - (y ? 0 : 0), cy = 24 + y * 48;
      var g = c.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 24);
      g.addColorStop(0, 'rgba(192,138,98,0.16)'); g.addColorStop(0.8, 'rgba(192,138,98,0.04)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
      c.beginPath(); c.arc(cx, cy, 23, 0, TAU); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.45)'; c.stroke();
    }
    return ctx.createPattern(t, 'repeat');
  }

  /* ---------- the movement: gears placed so every neighbour truly meshes ---------- */
  var SPEC = [
    ['G0', 48, null, 0], ['G1', 24, 'G0', -25], ['G2', 36, 'G1', -85], ['G3', 18, 'G2', -30],
    ['G4', 30, 'G0', 150], ['G5', 20, 'G4', 205], ['G6', 40, 'G5', 160], ['G7', 16, 'G6', 100],
    ['G8', 28, 'G0', 80], ['G9', 22, 'G8', 30], ['G10', 44, 'G9', -15]
  ];
  var gears = [], byId = {}, balance = { x: -430, y: -560 }, spr = {}, perlage = null;
  (function place() {
    SPEC.forEach(function (s) {
      var g = { id: s[0], n: s[1], rp: s[1] * 5, parent: s[2] ? byId[s[2]] : null, phi: s[3] * Math.PI / 180, x: 0, y: 0 };
      if (g.parent) { var d = g.parent.rp + g.rp; g.x = g.parent.x + Math.cos(g.phi) * d; g.y = g.parent.y + Math.sin(g.phi) * d; }
      gears.push(g); byId[g.id] = g;
    });
  })();
  /* depth layers: a dim far set and a dark near set, which move at different speeds as the camera travels */
  var FAR = [[70, -820, 520, 0.55], [56, 640, -640, 0.45], [64, -150, 1040, 0.5], [42, 1180, 330, 0.4], [60, -1450, -420, 0.45]];
  var NEAR = [[34, 330, -120, 0.5], [26, -700, 560, 0.5], [30, 800, 120, 0.5]];
  function buildSprites() {
    spr = {};
    gears.forEach(function (g) { spr[g.id] = makeGear(g.n, 1); });
    spr.far = FAR.map(function (f) { return makeGear(f[0], 0.55); });
    spr.near = NEAR.map(function (f) { return makeGear(f[0], 0.42); });
    spr.balance = makeBalance();
    spr.dial = makeDial();
    perlage = makePerlage();
  }
  /* angle of every gear for a given main-wheel angle */
  var ang = {};
  function solve(t0) {
    gears.forEach(function (g) {
      if (!g.parent) { ang[g.id] = t0; return; }
      var A = g.parent, aA = ang[A.id];
      ang[g.id] = (g.phi + Math.PI + Math.PI / g.n) - (A.n / g.n) * (aA - g.phi);
    });
  }

  /* ---------- camera: where the movement is looked at, for each moment of the walk ---------- */
  function mid(a, b) { return [(byId[a].x + byId[b].x) / 2, (byId[a].y + byId[b].y) / 2]; }
  var K = [
    { t: 0,    p: [0, 0],                    w: 2300, ox: small ? 0 : 0.2,   rot: -0.05 },
    { t: 1.95, p: [60, 20],                  w: 980,  ox: small ? 0 : 0.2,   rot: 0 },
    { t: 3.6,  p: mid('G4', 'G5'),           w: 1000, ox: small ? 0 : -0.2,  rot: 0.05 },
    { t: 5.25, p: mid('G1', 'G2'),           w: 1060, ox: small ? 0 : 0.2,   rot: -0.04 },
    { t: 7.05, p: mid('G9', 'G10'),          w: 1100, ox: small ? 0 : -0.2,  rot: 0.04 },
    { t: 9.2,  p: mid('G6', 'G7'),           w: 900,  ox: small ? 0 : 0.2,   rot: -0.05 },
    { t: 14.5, p: [balance.x, balance.y],    w: 640,  ox: small ? 0 : -0.2,  rot: 0 },
    { t: 16.7, p: [balance.x - 20, balance.y - 10], w: 560, ox: small ? 0 : -0.2, rot: 0.03 }
  ];
  function ss(x) { return x * x * (3 - 2 * x); }
  var cam = { x: 0, y: 0, w: 2300, ox: 0, rot: 0 };
  function aim(t) {
    var i = 0;
    while (i < K.length - 2 && t > K[i + 1].t) i++;
    var a = K[i], b = K[i + 1], f = b.t === a.t ? 1 : Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    f = ss(f);
    cam.x = a.p[0] + (b.p[0] - a.p[0]) * f; cam.y = a.p[1] + (b.p[1] - a.p[1]) * f;
    cam.w = (a.w + (b.w - a.w) * f) * ZOOM; cam.ox = a.ox + (b.ox - a.ox) * f; cam.rot = a.rot + (b.rot - a.rot) * f;
  }

  /* ---------- dust ---------- */
  var dust = [];
  (function () { var s = 7; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; } for (var i = 0; i < 46; i++) dust.push({ x: r(), y: r(), z: 0.3 + r() * 1.2, s: 0.6 + r() * 1.8, a: 0.15 + r() * 0.5 }); })();

  /* ---------- drawing ---------- */
  var tCur = 0, tTar = 0, running = false, lastTs = 0, dirty = true, intro = 1, introStart = 0, drewOnce = false;
  function toScreen(wx, wy, f, sc) {
    var cx = cam.x * f, cy = cam.y * f, dx = wx - cx, dy = wy - cy, cs = Math.cos(cam.rot), sn = Math.sin(cam.rot);
    return [CW * (0.5 + cam.ox) + (dx * cs - dy * sn) * sc, CH * 0.5 + (dx * sn + dy * cs) * sc];
  }
  function blit(s, wx, wy, rot, f, sc, alpha) {
    var p = toScreen(wx, wy, f, sc), r = s.R * sc;
    if (p[0] < -r || p[0] > CW + r || p[1] < -r || p[1] > CH + r) return;
    ctx.save();
    ctx.translate(p[0], p[1]); ctx.rotate(rot + cam.rot);
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.drawImage(s.cv, -r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  function shadow(wx, wy, rad, f, sc, strength) {
    var p = toScreen(wx + 10, wy + 14, f, sc), r = rad * sc * 1.08;
    if (p[0] < -r || p[0] > CW + r || p[1] < -r || p[1] > CH + r) return;
    var g = ctx.createRadialGradient(p[0], p[1], r * 0.82, p[0], p[1], r * 1.12);
    g.addColorStop(0, 'rgba(0,0,0,' + strength + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(p[0] - r * 1.15, p[1] - r * 1.15, r * 2.3, r * 2.3);
  }
  function render() {
    if (!spr.dial) return;
    var p = tCur / Math.max(0.1, DUR - 0.04);
    aim(tCur);
    var base = CW / 2300, wUnits = cam.w, scMain = CW / wUnits, zr = scMain / base;
    function scl(f) { return base * Math.pow(zr, f); }
    var turn = p * TAU * 2.4 + intro * 1.4;
    solve(turn);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0b0a09'; ctx.fillRect(0, 0, CW, CH);

    /* far: perlage plate, then the dial and dim wheels */
    var sf = scl(0.5), pf = toScreen(0, 0, 0.5, sf);
    ctx.save(); ctx.translate(pf[0] % 96, pf[1] % 96); ctx.scale(1, 1);
    ctx.fillStyle = perlage; ctx.fillRect(-96, -96, CW + 192, CH + 192); ctx.restore();
    ctx.fillStyle = 'rgba(8,7,6,0.35)'; ctx.fillRect(0, 0, CW, CH);
    FAR.forEach(function (fg, i) { var r2 = turn * (0.22 + i * 0.05) * (i % 2 ? -1 : 1); blit(spr.far[i], fg[1], fg[2], r2, 0.55, sf, fg[3]); });
    blit(spr.dial, 0, 0, -turn * 0.12, 0.8, scl(0.8), 1);

    /* middle: the working train */
    var sm = scl(1);
    gears.forEach(function (g) { shadow(g.x, g.y, g.rp, 1, sm, 0.5); });
    gears.forEach(function (g) { blit(spr[g.id], g.x, g.y, ang[g.id], 1, sm, 1); });
    /* balance wheel swings back and forth, with its hairspring */
    var osc = Math.sin(p * TAU * 7) * 0.8 + Math.sin(intro * 6) * 0.4 * intro;
    var pb = toScreen(balance.x, balance.y, 1, sm);
    shadow(balance.x, balance.y, 150, 1, sm, 0.55);
    ctx.save(); ctx.translate(pb[0], pb[1]); ctx.rotate(cam.rot); ctx.scale(sm, sm);
    ctx.strokeStyle = rgb(P.light, 1, 0.85); ctx.lineWidth = 1.5 / 1; ctx.beginPath();
    var turns = 10, n = turns * 40, br = 1 + osc * 0.05;
    for (var i = 0; i <= n; i++) { var th = i / n * turns * TAU + osc * 0.6, rr = (22 + (i / n) * 98) * br; if (i === 0) ctx.moveTo(Math.cos(th) * rr, Math.sin(th) * rr); else ctx.lineTo(Math.cos(th) * rr, Math.sin(th) * rr); }
    ctx.stroke(); ctx.restore();
    blit(spr.balance, balance.x, balance.y, osc, 1, sm, 1);

    /* near: dark wheels sliding past in front */
    var sn = scl(1.45);
    NEAR.forEach(function (ng, i) { blit(spr.near[i], ng[1], ng[2], -turn * (0.5 + i * 0.2) * (i % 2 ? 1 : -1), 1.45, sn, ng[3] + 0.3); });

    /* dust */
    ctx.fillStyle = 'rgba(240,205,170,1)';
    dust.forEach(function (d) {
      var x = ((d.x * CW * 1.4 - cam.x * d.z * sm * 0.35 + CW * 10) % (CW * 1.4)) - CW * 0.2;
      var y = ((d.y * CH * 1.4 - cam.y * d.z * sm * 0.35 - p * CH * 1.2 * d.z + CH * 10) % (CH * 1.4)) - CH * 0.2;
      ctx.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(p * 40 * d.z + d.x * 9));
      ctx.beginPath(); ctx.arc(x, y, d.s, 0, TAU); ctx.fill();
    });
    ctx.globalAlpha = 1;

    /* light: a warm glow where you are looking, a moving highlight, and a vignette */
    ctx.globalCompositeOperation = 'screen';
    var fx = CW * (0.5 + cam.ox), glow = ctx.createRadialGradient(fx, CH * 0.5, 0, fx, CH * 0.5, Math.max(CW, CH) * 0.55);
    glow.addColorStop(0, 'rgba(192,138,98,0.16)'); glow.addColorStop(1, 'rgba(192,138,98,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, CW, CH);
    var sx = CW * (-0.5 + 2 * ((p * 1.6) % 1));
    var sw = ctx.createLinearGradient(sx, 0, sx + CW * 0.45, CH * 0.6);
    sw.addColorStop(0, 'rgba(255,224,190,0)'); sw.addColorStop(0.5, 'rgba(255,224,190,0.10)'); sw.addColorStop(1, 'rgba(255,224,190,0)');
    ctx.fillStyle = sw; ctx.fillRect(0, 0, CW, CH);
    ctx.globalCompositeOperation = 'source-over';
    var vg = ctx.createRadialGradient(CW * 0.5, CH * 0.5, Math.min(CW, CH) * 0.25, CW * 0.5, CH * 0.5, Math.max(CW, CH) * 0.78);
    vg.addColorStop(0, 'rgba(7,7,7,0)'); vg.addColorStop(1, 'rgba(7,7,7,0.82)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);
    drewOnce = true;
  }

  /* ---------- scroll: eased time, plaques ---------- */
  var from = rooms.map(function (r) { return parseFloat(r.getAttribute('data-from')); });
  var to = rooms.map(function (r) { return parseFloat(r.getAttribute('data-to')); });
  rooms.forEach(function (r) { r.setAttribute('inert', ''); });
  function progress() {
    var r = walk.getBoundingClientRect(), total = r.height - innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }
  var activeIdx = -1;
  function setActive(i) {
    if (i === activeIdx) return;
    activeIdx = i;
    rooms.forEach(function (r, k) {
      var on = k === i;
      r.classList.toggle('is-active', on);
      if (on) r.removeAttribute('inert'); else r.setAttribute('inert', '');
    });
    if (index) Array.prototype.forEach.call(index.children, function (b) {
      b.setAttribute('aria-current', String(Number(b.getAttribute('data-room')) === i));
    });
  }
  function frame(ts) {
    var dt = Math.min(0.1, (ts - (lastTs || ts)) / 1000); lastTs = ts;
    var pr = progress();
    tTar = pr * Math.max(0, DUR - 0.04);
    var k = 1 - Math.exp(-dt * 10);
    var before = tCur;
    tCur += (tTar - tCur) * k;
    if (Math.abs(tTar - tCur) < 0.004) tCur = tTar;
    if (intro > 0) { if (!introStart) introStart = ts; var q = Math.min(1, (ts - introStart) / 3200); intro = 1 - (1 - Math.pow(1 - q, 3)); intro = Math.pow(1 - q, 3); if (q >= 1) intro = 0; }
    if (tCur !== before || intro > 0 || dirty) { render(); dirty = false; }
    var idx = -1;
    for (var i = 0; i < rooms.length; i++) if (tTar >= from[i] && tTar <= to[i]) { idx = i; break; }
    setActive(idx);
    if (bar) bar.style.transform = 'scaleY(' + pr.toFixed(4) + ')';
    if (tCur !== tTar || intro > 0) requestAnimationFrame(frame); else { running = false; lastTs = 0; }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', function () { layout(); kick(); });

  try { layout(); } catch (e) { stills(); return; }
  tCur = tTar = progress() * Math.max(0, DUR - 0.04);
  render(); kick();
  if (!drewOnce) { stills(); return; }

  /* room index: jump to the middle of a room */
  if (index) index.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    var i = Number(b.getAttribute('data-room'));
    var midT = (from[i] + to[i]) / 2;
    var r = walk.getBoundingClientRect(), total = r.height - innerHeight;
    var y = scrollY + r.top + (midT / Math.max(0.1, DUR - 0.04)) * total;
    scrollTo({ top: y, behavior: 'smooth' });
  });
})();
