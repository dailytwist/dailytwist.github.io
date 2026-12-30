/* Night Watch — art module (all original, drawn in code). */
(function () {
  'use strict';
  var A = window.NWART = {};
  var DPR = 1;
  A.setDPR = function (d) { DPR = d; };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * DPR)); c.height = Math.max(1, Math.round(h * DPR)); var g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); return { c: c, g: g, w: w, h: h }; }
  A.mk = mk;
  function rnd(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  A.rnd = rnd;
  function lg(g, x0, y0, x1, y1, stops) { var q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }
  function rg(g, x0, y0, r0, x1, y1, r1, stops) { var q = g.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }
  A.lg = lg; A.rg = rg;
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  A.rr = rr;
  function arch(g, x, y, w, h) { var r = w / 2; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); }
  A.arch = arch;

  // ---------- textures ----------
  var NOISE = mkRaw(200, 120);
  (function () { var c = NOISE.getContext('2d'), d = c.createImageData(200, 120); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); })();
  function mkRaw(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  A.noise = function (g, x, y, w, h, a) { g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x, y, w, h); g.clip(); var ox = -Math.random() * 200, oy = -Math.random() * 120; g.imageSmoothingEnabled = false; for (var yy = y + oy; yy < y + h; yy += 240) for (var xx = x + ox; xx < x + w; xx += 400) g.drawImage(NOISE, xx, yy, 400, 240); g.restore(); };
  var FOG = mkRaw(640, 240);
  (function () { var g = FOG.getContext('2d'), R = rnd(7); for (var i = 0; i < 70; i++) { var x = R() * 640, y = 60 + R() * 140, r = 30 + R() * 90; for (var k = -1; k <= 1; k++) { var q = g.createRadialGradient(x + k * 640, y, 0, x + k * 640, y, r); q.addColorStop(0, 'rgba(200,210,230,' + (.05 + R() * .05) + ')'); q.addColorStop(1, 'rgba(200,210,230,0)'); g.fillStyle = q; g.fillRect(x + k * 640 - r, y - r, r * 2, r * 2); } } })();
  A.fog = function (g, W, y, h, t, a, sp) { g.save(); g.globalAlpha = a; var w = h * 640 / 240, off = -((t * sp) % w); for (var x = off; x < W; x += w) g.drawImage(FOG, x, y, w + 1, h); g.restore(); };
  function damask(base, ink) {
    var c = mkRaw(56, 84), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 56, 84); g.fillStyle = ink;
    function motif(cx0, cy0, s) { g.save(); g.translate(cx0, cy0); g.scale(s, s); g.beginPath(); g.moveTo(0, -16); g.bezierCurveTo(6, -10, 9, -2, 0, 14); g.bezierCurveTo(-9, -2, -6, -10, 0, -16); g.fill();
      for (var sd = -1; sd <= 1; sd += 2) { g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(sd * 8, -2, sd * 14, 4, sd * 10, 10); g.bezierCurveTo(sd * 8, 12, sd * 6, 10, sd * 7, 8); g.bezierCurveTo(sd * 10, 6, sd * 7, 2, 0, 6); g.fill(); }
      g.beginPath(); g.arc(0, -20, 1.6, 0, 6.29); g.fill(); g.restore(); }
    motif(28, 24, 1); motif(0, 66, .8); motif(56, 66, .8);
    return c;
  }

  // ---------- the statue ----------
  var PAL = { m: ['#ece6da', '#fffcf5', '#a39b8e', '#57504a', '#080605'], n: ['#b4e6ac', '#e8ffe2', '#5b8c56', '#21412a', '#020a03'], f: ['#e3e7ec', '#ffffff', '#8b929d', '#464c56', '#040507'],
    r: ['#ff6a5a', '#ffb0a0', '#a02a22', '#400806', '#000'], c: ['#6ae8ff', '#c0f8ff', '#1b7f99', '#05303d', '#000'] };
  A.PAL = PAL;
  function hand(g, x, y, ang, s, col) {
    g.fillStyle = col; g.beginPath(); g.ellipse(x, y, s * .9, s * .7, ang, 0, 6.29); g.fill();
    g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = s * .42;
    for (var i = 0; i < 4; i++) { var a = ang + (-.55 + i * .37); g.beginPath(); g.moveTo(x + Math.cos(a) * s * .5, y + Math.sin(a) * s * .5); g.quadraticCurveTo(x + Math.cos(a) * s * 1.5, y + Math.sin(a) * s * 1.5, x + Math.cos(a + .15) * s * 2.2, y + Math.sin(a + .15) * s * 2.2); g.stroke(); }
    var ta = ang - 1.25; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ta) * s * 1.3, y + Math.sin(ta) * s * 1.3); g.stroke();
  }
  function head(g, p, tilt, mouth, glow) {
    var B = p[0], HI = p[1], SH = p[2], DP = p[3], EY = p[4];
    g.save(); g.rotate(tilt);
    g.fillStyle = SH; g.fillRect(-2.4, -4, 4.8, 5);
    g.fillStyle = rg(g, -1.8, -12.5, .5, 0, -10, 9.5, [[0, HI], [.55, B], [1, SH]]); g.beginPath(); g.ellipse(0, -10.5, 6.1, 8.2, 0, 0, 6.29); g.fill(); g.save(); g.clip(); g.fillStyle = lg(g, 0, -18.7, 0, -10.5, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(-7, -19, 14, 9); g.fillStyle = lg(g, -6, 0, 6, 0, [[0, 'rgba(0,0,0,.25)'], [.3, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]); g.fillRect(-7, -19, 14, 18); g.restore();
    // socket shading, eyes
    g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.ellipse(-2.3, -10.3, 2.1, 1.6, 0, 0, 6.29); g.fill(); g.beginPath(); g.ellipse(2.3, -10.3, 2.1, 1.6, 0, 0, 6.29); g.fill();
    g.fillStyle = EY; g.beginPath(); g.ellipse(-2.3, -10.6, 1.6, 1.08, .15, 0, 6.29); g.ellipse(2.3, -10.6, 1.6, 1.08, -.15, 0, 6.29); g.fill();
    if (glow > 0) { g.fillStyle = 'rgba(235,255,240,' + glow + ')'; g.beginPath(); g.arc(-2.2, -10.6, .38, 0, 6.29); g.arc(2.2, -10.6, .38, 0, 6.29); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = .45; g.beginPath(); g.moveTo(.2, -10); g.quadraticCurveTo(.9, -8, .5, -7.3); g.lineTo(-.5, -7.1); g.stroke();
    if (mouth > 0) { g.fillStyle = EY; g.beginPath(); g.ellipse(0, -4.6 + mouth * .6, 1.3 + mouth * .5, .4 + mouth * 1.7, 0, 0, 6.29); g.fill(); }
    else { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0, -5.1, 1.55, .42, 0, 0, 6.29); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .32; g.beginPath(); g.moveTo(-2.4, -9.5); g.lineTo(-2.7, -6.2); g.moveTo(2.4, -9.5); g.lineTo(2.8, -5.8); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = .3; g.beginPath(); g.moveTo(3.4, -15.5); g.lineTo(2.5, -13); g.lineTo(3.8, -11.6); g.lineTo(3, -9.2); g.lineTo(4.5, -7.4); g.moveTo(3.8, -11.6); g.lineTo(5.3, -11.1); g.moveTo(-4.2, -6); g.lineTo(-3.4, -4.4); g.lineTo(-4, -3); g.stroke();
    // veil hood
    g.fillStyle = lg(g, -11, 0, 11, 0, [[0, DP], [.3, SH], [.55, B], [.72, HI], [1, SH]]);
    g.beginPath(); g.moveTo(-7.6, -6); g.bezierCurveTo(-9.2, -16, -7.2, -21.5, 0, -22); g.bezierCurveTo(7.2, -21.5, 9.2, -16, 7.6, -6); g.bezierCurveTo(9.2, -2, 11.5, 2, 13.5, 6.5); g.lineTo(8, 4.5);
    g.bezierCurveTo(6, 0, 6.2, -8, 5.5, -13.2); g.bezierCurveTo(3, -16, -3, -16, -5.5, -13.2); g.bezierCurveTo(-6.2, -8, -6, 0, -8, 4.5); g.lineTo(-13.5, 6.5); g.bezierCurveTo(-11.5, 2, -9.2, -2, -7.6, -6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = .4; g.beginPath(); g.moveTo(-6.5, -14); g.quadraticCurveTo(-8, -6, -11, 4); g.moveTo(6.5, -14); g.quadraticCurveTo(8, -6, 11, 4); g.moveTo(-2, -21); g.quadraticCurveTo(-5, -18, -5.6, -14); g.stroke();
    g.restore();
  }
  A.head = head;
  // pose 0: hands clasped, 1: one arm reaching, 2: both arms reaching out
  A.statue = function (g, x, y, h, pose, tilt, pal, alpha, glow) {
    if (alpha <= 0) return; var p = PAL[pal] || PAL.m, B = p[0], HI = p[1], SH = p[2], DP = p[3];
    g.save(); g.globalAlpha = alpha; g.translate(x, y); var s = h / 100; g.scale(s, s);
    g.save(); g.scale(1, .16); g.fillStyle = rg(g, 0, 0, 2, 0, 0, 34, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]); g.beginPath(); g.arc(0, 0, 34, 0, 6.29); g.fill(); g.restore();
    function grad(x0, x1) { return lg(g, x0, 0, x1, 0, [[0, DP], [.22, SH], [.5, B], [.68, HI], [1, SH]]); }
    // veil drape behind
    g.fillStyle = grad(-21, 21); g.beginPath(); g.moveTo(-6, -90); g.bezierCurveTo(-18, -80, -21, -52, -22, -26); g.bezierCurveTo(-12, -22, 12, -22, 22, -26); g.bezierCurveTo(21, -52, 18, -80, 6, -90); g.closePath(); g.fill();
    // gown
    g.fillStyle = grad(-28, 28); g.beginPath(); g.moveTo(-8, -66); g.bezierCurveTo(-10, -58, -8, -54, -9, -50); g.bezierCurveTo(-16, -34, -24, -14, -28, -1);
    g.bezierCurveTo(-21, 2.5, -15, -2, -8, 1); g.bezierCurveTo(-2, 3, 4, -1.5, 10, 1.2); g.bezierCurveTo(16, 3, 22, .4, 28, -1);
    g.bezierCurveTo(24, -14, 16, -34, 9, -50); g.bezierCurveTo(8, -54, 10, -58, 8, -66); g.closePath(); g.fill();
    g.lineCap = 'round';
    for (var i = -3; i <= 3; i++) { var x0 = i * 2.2, x1 = i * 7.6; g.strokeStyle = 'rgba(0,0,0,.24)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, -48); g.bezierCurveTo(x0 + i * .8, -30, x1 - 1, -16, x1, 0); g.stroke();
      g.globalAlpha = alpha * .4; g.strokeStyle = HI; g.lineWidth = .6; g.beginPath(); g.moveTo(x0 + 1.1, -47); g.bezierCurveTo(x0 + 1 + i * .8, -30, x1, -16, x1 + 1.3, 0); g.stroke(); g.globalAlpha = alpha; }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(-28, -1); g.bezierCurveTo(-21, 2.5, -15, -2, -8, 1); g.bezierCurveTo(-2, 3, 4, -1.5, 10, 1.2); g.bezierCurveTo(16, 3, 22, .4, 28, -1); g.lineTo(26, -6); g.quadraticCurveTo(0, -3, -26, -6); g.closePath(); g.fill();
    // bodice
    g.fillStyle = grad(-9, 9); g.beginPath(); g.moveTo(-4, -68); g.quadraticCurveTo(-8.5, -67, -8.8, -63); g.quadraticCurveTo(-8.6, -56, -7.2, -50.5); g.quadraticCurveTo(0, -49.5, 7.2, -50.5); g.quadraticCurveTo(8.6, -56, 8.8, -63); g.quadraticCurveTo(8.5, -67, 4, -68); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-7.3, -51); g.quadraticCurveTo(0, -49.6, 7.3, -51); g.stroke();
    // arms
    g.strokeStyle = grad(-14, 14); g.lineJoin = 'round';
    function limb(a, w) { g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[2], a[3], a[4], a[5]); g.stroke(); }
    if (pose === 0) { limb([-8, -64, -11.5, -57, -2.6, -52.5], 3.4); limb([8, -64, 11.5, -57, 2.6, -52.5], 3.4); hand(g, -1.2, -52.3, 1.2, 1.25, B); hand(g, 1.2, -52.6, 1.9, 1.25, B); }
    else if (pose === 1) { limb([-8, -64, -10.5, -58, -3, -60.5], 3.4); hand(g, -2.4, -61, .2, 1.6, B); limb([8, -64, 15.5, -57, 19.5, -47], 3.2); hand(g, 20.5, -44.5, 1.25, 1.8, B); }
    else { limb([-8, -64, -14, -61, -12, -71], 3.6); hand(g, -12.4, -74, -1.75, 2.1, B); limb([8, -64, 14, -61, 12, -71], 3.6); hand(g, 12.4, -74, -1.4, 2.1, B); }
    g.fillStyle = grad(-15, 15); for (var sd = -1; sd <= 1; sd += 2) { g.beginPath(); g.moveTo(sd * 5, -76); g.bezierCurveTo(sd * 11, -72, sd * 12.5, -62, sd * 13.5, -46); g.bezierCurveTo(sd * 11.5, -47, sd * 10, -46, sd * 9, -48); g.bezierCurveTo(sd * 9.5, -58, sd * 8, -66, sd * 3, -70); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = .5; g.beginPath(); g.moveTo(sd * 7, -71); g.quadraticCurveTo(sd * 11, -62, sd * 11.5, -48); g.stroke(); }
    g.translate(0, -69); head(g, p, tilt || 0, 0, glow || 0);
    g.restore();
  };

  // ---------- perspective floor ----------
  A.floor = function (g, x0, fy, w, yb, vx, ts, a, b) {
    var yh = fy - (yb - fy) * .9, Db = 10, f = (fy - yh) * Db, Zn = f / (yb - yh);
    var xr = Math.ceil(((w / 2) + Math.abs(vx - (x0 + w / 2))) * Db / f / ts) + 2;
    var row = 0;
    for (var Z = Db; Z > Zn - ts; Z -= ts, row++) {
      var Z2 = Math.max(Z - ts, Zn * .6), y1 = yh + f / Z, y2 = yh + f / Z2;
      for (var i = -xr; i < xr; i++) { var X1 = i * ts, X2 = X1 + ts; g.fillStyle = ((i + row) & 1) ? a : b; g.beginPath(); g.moveTo(vx + X1 * f / Z, y1); g.lineTo(vx + X2 * f / Z, y1); g.lineTo(vx + X2 * f / Z2, y2 + .6); g.lineTo(vx + X1 * f / Z2, y2 + .6); g.closePath(); g.fill(); }
    }
  };

  // ---------- office ----------
  A.renderOffice = function (W, H, L) {
    var m = L.m, bg = mk(W + 2 * m, H), g = bg.g; g.translate(m, 0);
    var X0 = -m, WW = W + 2 * m, R = rnd(11), i;
    // wall
    g.fillStyle = '#12201d'; g.fillRect(X0, 0, WW, L.fy);
    g.save(); g.globalAlpha = .55; g.fillStyle = g.createPattern(damask('#12201d', '#1d332d'), 'repeat'); var ps = Math.max(.8, L.k * 1.4); g.scale(ps, ps); g.fillRect(X0 / ps, 0, WW / ps, L.fy / ps); g.restore();
    g.fillStyle = lg(g, 0, 0, 0, L.fy, [[0, 'rgba(0,0,0,.75)'], [.35, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.35)']]); g.fillRect(X0, 0, WW, L.fy);
    // crown molding
    var cy = H * .045; g.fillStyle = lg(g, 0, cy - 10 * L.k, 0, cy + 14 * L.k, [[0, '#0b0806'], [.4, '#4a3420'], [.55, '#7a5a34'], [.7, '#3a2816'], [1, '#120c07']]); g.fillRect(X0, cy - 10 * L.k, WW, 24 * L.k);
    // wainscot
    var ws = L.ws; g.fillStyle = lg(g, 0, ws, 0, L.fy, [[0, '#3a1f10'], [1, '#1c0e07']]); g.fillRect(X0, ws, WW, L.fy - ws);
    var pw = 120 * L.k * 1.3, ph = (L.fy - ws) * .62;
    for (var x = X0 + 10; x < X0 + WW; x += pw + 16 * L.k) { var py = ws + (L.fy - ws) * .17; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, py, pw, ph); g.strokeStyle = 'rgba(160,100,50,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, py + ph); g.lineTo(x + pw, py + ph); g.lineTo(x + pw, py); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.moveTo(x, py + ph); g.lineTo(x, py); g.lineTo(x + pw, py); g.stroke(); }
    g.fillStyle = lg(g, 0, ws - 6 * L.k, 0, ws + 8 * L.k, [[0, '#2a1708'], [.45, '#8a5e30'], [1, '#1d0f06']]); g.fillRect(X0, ws - 6 * L.k, WW, 14 * L.k);
    g.fillStyle = '#0d0704'; g.fillRect(X0, L.fy - 10 * L.k, WW, 10 * L.k);
    // floor
    g.save(); g.beginPath(); g.rect(X0, L.fy, WW, H - L.fy); g.clip();
    A.floor(g, X0, L.fy, WW, H, W / 2, .55, '#1b1a18', '#08080a');
    g.fillStyle = lg(g, 0, L.fy, 0, H, [[0, 'rgba(0,0,0,.6)'], [.5, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.5)']]); g.fillRect(X0, L.fy, WW, H - L.fy);
    g.restore();
    // painting
    var P = L.pt, fw = Math.max(8, P[2] * .07);
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(P[0] - fw + 6, P[1] - fw + 8, P[2] + fw * 2, P[3] + fw * 2);
    g.fillStyle = lg(g, P[0] - fw, P[1] - fw, P[0] + P[2] + fw, P[1] + P[3] + fw, [[0, '#5a4018'], [.3, '#c89a48'], [.5, '#7a5822'], [.75, '#d9ad55'], [1, '#4a3212']]); g.fillRect(P[0] - fw, P[1] - fw, P[2] + fw * 2, P[3] + fw * 2);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(P[0] - fw * .5, P[1] - fw * .5, P[2] + fw, P[3] + fw); g.strokeRect(P[0] - 2, P[1] - 2, P[2] + 4, P[3] + 4);
    g.save(); g.beginPath(); g.rect(P[0], P[1], P[2], P[3]); g.clip();
    g.fillStyle = lg(g, 0, P[1], 0, P[1] + P[3], [[0, '#0a1424'], [.55, '#2a4458'], [.56, '#0c1a24'], [1, '#04080c']]); g.fillRect(P[0], P[1], P[2], P[3]);
    var mx = P[0] + P[2] * .68, my = P[1] + P[3] * .26, mr = P[3] * .09;
    g.fillStyle = rg(g, mx, my, mr, mx, my, mr * 4, [[0, 'rgba(230,230,200,.35)'], [1, 'rgba(230,230,200,0)']]); g.fillRect(P[0], P[1], P[2], P[3]);
    g.fillStyle = '#e8e2c4'; g.beginPath(); g.arc(mx, my, mr, 0, 6.29); g.fill();
    for (i = 0; i < 9; i++) { g.fillStyle = 'rgba(230,226,190,' + (.35 - i * .03) + ')'; var yy = P[1] + P[3] * (.6 + i * .045), ww2 = P[2] * (.03 + R() * .06); g.fillRect(mx - ww2 / 2 + (R() - .5) * 8, yy, ww2, 2); }
    g.fillStyle = '#05080b'; g.beginPath(); g.moveTo(P[0], P[1] + P[3] * .48); g.lineTo(P[0] + P[2] * .12, P[1] + P[3] * .36); g.lineTo(P[0] + P[2] * .2, P[1] + P[3] * .42); g.lineTo(P[0] + P[2] * .32, P[1] + P[3] * .58); g.lineTo(P[0] + P[2] * .3, P[1] + P[3]); g.lineTo(P[0], P[1] + P[3]); g.fill();
    g.fillRect(P[0] + P[2] * .155, P[1] + P[3] * .25, P[2] * .025, P[3] * .13); g.fillStyle = 'rgba(255,230,150,.7)'; g.fillRect(P[0] + P[2] * .155, P[1] + P[3] * .25, P[2] * .025, P[3] * .025);
    for (i = 0; i < 400; i++) { g.fillStyle = 'rgba(' + (R() > .5 ? '255,240,200' : '0,0,0') + ',' + (R() * .06) + ')'; g.fillRect(P[0] + R() * P[2], P[1] + R() * P[3], 2 + R() * 6, 1 + R() * 2); }
    g.fillStyle = 'rgba(60,40,10,.25)'; g.fillRect(P[0], P[1], P[2], P[3]);
    g.restore();
    // picture light
    var plx = P[0] + P[2] / 2, ply = P[1] - fw - 10 * L.k; g.fillStyle = lg(g, plx - P[2] * .2, 0, plx + P[2] * .2, 0, [[0, '#3a2a10'], [.5, '#c8a050'], [1, '#3a2a10']]); rr(g, plx - P[2] * .2, ply - 5 * L.k, P[2] * .4, 9 * L.k, 4 * L.k); g.fill();
    g.fillStyle = '#6a5020'; g.fillRect(plx - 2, ply - 18 * L.k, 4, 14 * L.k);
    // stanchions (landscape)
    if (!L.por) [[L.doors.L[0] + L.dw + W * .035, 1], [L.doors.R[0] - W * .035, -1]].forEach(function (s) {
      var sx = s[0], sb = L.fy + H * .05, sh = H * .14;
      g.strokeStyle = '#5a0f14'; g.lineWidth = 6 * L.k; g.beginPath(); g.moveTo(sx, sb - sh * .86); g.quadraticCurveTo(sx + s[1] * W * .06, sb - sh * .4, sx + s[1] * W * .1, sb - sh * .7); g.stroke();
      g.fillStyle = lg(g, sx - 4 * L.k, 0, sx + 4 * L.k, 0, [[0, '#4a3410'], [.5, '#e0bc6a'], [1, '#3a2808']]); g.fillRect(sx - 3 * L.k, sb - sh, 6 * L.k, sh);
      g.beginPath(); g.arc(sx, sb - sh, 6 * L.k, 0, 6.29); g.fill(); g.beginPath(); g.ellipse(sx, sb, 14 * L.k, 4 * L.k, 0, 0, 6.29); g.fill(); });
    // doors
    ['L', 'R'].forEach(function (k) {
      var d = L.doors[k], x = d[0], y = d[1], w = d[2], h = d[3], fr = w * .13;
      g.fillStyle = 'rgba(0,0,0,.55)'; arch(g, x - fr - 4, y - fr + 6, w + fr * 2 + 8, h + fr); g.fill();
      g.fillStyle = lg(g, x - fr, 0, x + w + fr, 0, [[0, '#3c3832'], [.08, '#6b655b'], [.5, '#4a463f'], [.92, '#6b655b'], [1, '#2c2924']]); arch(g, x - fr, y - fr, w + fr * 2, h + fr); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; for (var j = 1; j < 7; j++) { var yy2 = y + w / 2 + (h - w / 2) * j / 7; g.beginPath(); g.moveTo(x - fr, yy2); g.lineTo(x, yy2); g.moveTo(x + w, yy2); g.lineTo(x + w + fr, yy2); g.stroke(); }
      g.fillStyle = lg(g, 0, y - fr, 0, y + fr * .6, [[0, '#8a8478'], [1, '#4a453c']]); g.beginPath(); g.moveTo(x + w / 2 - fr * .45, y - fr); g.lineTo(x + w / 2 + fr * .45, y - fr); g.lineTo(x + w / 2 + fr * .3, y + fr * .5); g.lineTo(x + w / 2 - fr * .3, y + fr * .5); g.closePath(); g.fill();
      g.fillStyle = lg(g, 0, y, 0, y + h, [[0, '#030304'], [1, '#07070a']]); arch(g, x, y, w, h); g.fill();
      g.save(); arch(g, x, y, w, h); g.clip(); g.fillStyle = rg(g, x + w / 2, y + h * .6, 2, x + w / 2, y + h * .6, w * .9, [[0, 'rgba(30,34,44,.35)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(x, y, w, h); g.restore();
    });
    // fg: desk
    var fg = mk(W + 2 * m, H), f = fg.g; f.translate(m, 0);
    var D = L.dx, t = L.dt, b = L.db;
    f.fillStyle = 'rgba(0,0,0,.55)'; f.beginPath(); f.moveTo(D[2] - 30, H); f.lineTo(D[0] - 20, t + 10); f.lineTo(D[1] + 20, t + 10); f.lineTo(D[3] + 30, H); f.fill();
    f.fillStyle = lg(f, 0, t, 0, b, [[0, '#3c2414'], [1, '#5a3820']]); f.beginPath(); f.moveTo(D[0], t); f.lineTo(D[1], t); f.lineTo(D[3], b); f.lineTo(D[2], b); f.closePath(); f.fill();
    f.save(); f.clip(); for (i = 0; i < 46; i++) { f.strokeStyle = 'rgba(' + (R() > .5 ? '20,10,4' : '110,70,40') + ',' + (.15 + R() * .2) + ')'; f.lineWidth = .6 + R(); var yy3 = t + R() * (b - t); f.beginPath(); f.moveTo(D[2] - 20, yy3); f.bezierCurveTo(W * .3, yy3 + (R() - .5) * 6, W * .7, yy3 + (R() - .5) * 6, D[3] + 20, yy3); f.stroke(); } f.restore();
    f.fillStyle = lg(f, 0, b, 0, b + 12 * L.k, [[0, '#9a6a3c'], [1, '#2a170a']]); f.fillRect(D[2], b, D[3] - D[2], 12 * L.k);
    f.fillStyle = lg(f, 0, b + 12 * L.k, 0, H, [[0, '#2a170c'], [1, '#0e0804']]); f.fillRect(D[2] + 6, b + 12 * L.k, D[3] - D[2] - 12, H);
    var nd = 3, dW = (D[3] - D[2] - 40) / nd;
    for (i = 0; i < nd; i++) { var dx = D[2] + 20 + i * dW, dy = b + 26 * L.k, dh = Math.min(H - dy - 10, (H - b) * .55); if (dh < 10) break;
      f.fillStyle = 'rgba(0,0,0,.35)'; f.fillRect(dx + 8, dy, dW - 16, dh); f.strokeStyle = 'rgba(150,100,60,.3)'; f.lineWidth = 1.5; f.beginPath(); f.moveTo(dx + 8, dy + dh); f.lineTo(dx + dW - 8, dy + dh); f.lineTo(dx + dW - 8, dy); f.stroke();
      f.fillStyle = lg(f, 0, dy + dh * .3 - 4, 0, dy + dh * .3 + 6, [[0, '#f0d080'], [1, '#6a4a14']]); rr(f, dx + dW / 2 - 18 * L.k, dy + Math.min(dh * .3, 26 * L.k), 36 * L.k, 7 * L.k, 3); f.fill(); }
    // papers + logbook
    var pk = L.k;
    f.save(); f.translate(W / 2 - L.mon[2] * .95, t + (b - t) * .55); f.rotate(-.12); f.fillStyle = '#b8ad94'; f.fillRect(-40 * pk, -16 * pk, 80 * pk, 34 * pk); f.fillStyle = '#d6cbb0'; f.rotate(.18); f.fillRect(-36 * pk, -18 * pk, 76 * pk, 34 * pk); f.strokeStyle = 'rgba(60,40,20,.4)'; f.lineWidth = 1; for (i = 0; i < 6; i++) { f.beginPath(); f.moveTo(-30 * pk, (-12 + i * 5) * pk); f.lineTo(30 * pk, (-12 + i * 5) * pk); f.stroke(); } f.restore();
    f.save(); f.translate(W / 2 + L.mon[2] * .82, t + (b - t) * .62); f.rotate(.08); f.fillStyle = '#4a1610'; f.fillRect(-36 * pk, -14 * pk, 72 * pk, 30 * pk); f.fillStyle = '#e2d6b8'; f.fillRect(-34 * pk, -15 * pk, 68 * pk, 4 * pk); f.fillStyle = '#c9a24a'; f.fillRect(-4 * pk, -14 * pk, 8 * pk, 30 * pk); f.restore();
    // flashlight
    f.save(); f.translate(D[0] + (D[1] - D[0]) * .16, t + (b - t) * .3); f.rotate(-.25); f.fillStyle = lg(f, 0, -6 * pk, 0, 6 * pk, [[0, '#1a1a1c'], [.4, '#5a5a60'], [1, '#0a0a0c']]); rr(f, -28 * pk, -5 * pk, 50 * pk, 10 * pk, 3); f.fill(); f.fillStyle = lg(f, 0, -8 * pk, 0, 8 * pk, [[0, '#2a2a2e'], [.4, '#8a8a90'], [1, '#141416']]); rr(f, 20 * pk, -8 * pk, 14 * pk, 16 * pk, 3); f.fill(); f.restore();
    // monitor (CRT)
    var M = L.mon, bz = M[2] * .09;
    f.fillStyle = 'rgba(0,0,0,.5)'; f.beginPath(); f.ellipse(M[0] + M[2] / 2, M[1] + M[3] + 4, M[2] * .62, 10 * pk, 0, 0, 6.29); f.fill();
    f.fillStyle = '#1c1b18'; f.beginPath(); f.moveTo(M[0] + M[2] * .12, M[1] + M[3] * .1); f.lineTo(M[0] + M[2] * .88, M[1] + M[3] * .1); f.lineTo(M[0] + M[2] * .78, M[1] - M[3] * .08); f.lineTo(M[0] + M[2] * .22, M[1] - M[3] * .08); f.fill();
    f.fillStyle = lg(f, M[0], M[1], M[0] + M[2], M[1] + M[3], [[0, '#6c675c'], [.5, '#4a463e'], [1, '#2a2824']]); rr(f, M[0] - bz, M[1] - bz, M[2] + bz * 2, M[3] + bz * 2.6, bz * .8); f.fill();
    f.strokeStyle = 'rgba(255,255,240,.12)'; f.lineWidth = 1.5; rr(f, M[0] - bz + 2, M[1] - bz + 2, M[2] + bz * 2 - 4, M[3] + bz * 2.6 - 4, bz * .7); f.stroke();
    f.fillStyle = '#0c0c0b'; rr(f, M[0] - 3, M[1] - 3, M[2] + 6, M[3] + 6, bz * .5); f.fill();
    f.fillStyle = '#2b4a2a'; f.beginPath(); f.arc(M[0] + M[2] - bz * .2, M[1] + M[3] + bz * 1.2, bz * .22, 0, 6.29); f.fill();
    for (i = 0; i < 5; i++) { f.fillStyle = 'rgba(0,0,0,.4)'; f.fillRect(M[0] + bz * (.2 + i * .5), M[1] + M[3] + bz * 1.05, bz * .3, bz * .3); }
    // mug
    var mg = L.mug, mr2 = 15 * pk;
    f.fillStyle = 'rgba(0,0,0,.4)'; f.beginPath(); f.ellipse(mg[0] + 3, mg[1] + 3, mr2 * 1.2, mr2 * .4, 0, 0, 6.29); f.fill();
    f.strokeStyle = '#5a1d18'; f.lineWidth = 4 * pk; f.beginPath(); f.arc(mg[0] + mr2, mg[1] - mr2 * 1.1, mr2 * .55, -1.3, 1.3); f.stroke();
    f.fillStyle = lg(f, mg[0] - mr2, 0, mg[0] + mr2, 0, [[0, '#3a0e0b'], [.45, '#8a2a22'], [1, '#2a0806']]); f.fillRect(mg[0] - mr2, mg[1] - mr2 * 2.2, mr2 * 2, mr2 * 2.2); f.beginPath(); f.ellipse(mg[0], mg[1], mr2, mr2 * .33, 0, 0, 3.15); f.fill();
    f.fillStyle = '#1a0c06'; f.beginPath(); f.ellipse(mg[0], mg[1] - mr2 * 2.2, mr2, mr2 * .33, 0, 0, 6.29); f.fill(); f.fillStyle = '#3a2412'; f.beginPath(); f.ellipse(mg[0], mg[1] - mr2 * 2.15, mr2 * .82, mr2 * .25, 0, 0, 6.29); f.fill();
    // banker's lamp
    var lp = L.lamp, lk = pk * 1.25;
    f.fillStyle = 'rgba(0,0,0,.45)'; f.beginPath(); f.ellipse(lp[0] + 4, lp[1] + 3, 42 * lk, 9 * lk, 0, 0, 6.29); f.fill();
    f.fillStyle = lg(f, lp[0] - 34 * lk, 0, lp[0] + 34 * lk, 0, [[0, '#4a3410'], [.4, '#e8c470'], [.6, '#b08838'], [1, '#3a2808']]); f.beginPath(); f.ellipse(lp[0], lp[1], 34 * lk, 8 * lk, 0, 0, 6.29); f.fill(); f.fillRect(lp[0] - 34 * lk, lp[1] - 6 * lk, 68 * lk, 6 * lk); f.beginPath(); f.ellipse(lp[0], lp[1] - 6 * lk, 34 * lk, 8 * lk, 0, 0, 6.29); f.fill();
    f.fillRect(lp[0] - 3 * lk, lp[1] - 62 * lk, 6 * lk, 58 * lk);
    f.fillStyle = lg(f, 0, lp[1] - 86 * lk, 0, lp[1] - 58 * lk, [[0, '#2a8a4c'], [.5, '#145a2e'], [1, '#06200f']]); f.beginPath(); f.moveTo(lp[0] - 44 * lk, lp[1] - 60 * lk); f.quadraticCurveTo(lp[0] - 40 * lk, lp[1] - 86 * lk, lp[0], lp[1] - 88 * lk); f.quadraticCurveTo(lp[0] + 40 * lk, lp[1] - 86 * lk, lp[0] + 44 * lk, lp[1] - 60 * lk); f.closePath(); f.fill();
    f.strokeStyle = 'rgba(200,255,210,.35)'; f.lineWidth = 2 * lk; f.beginPath(); f.moveTo(lp[0] - 30 * lk, lp[1] - 78 * lk); f.quadraticCurveTo(lp[0], lp[1] - 86 * lk, lp[0] + 22 * lk, lp[1] - 81 * lk); f.stroke();
    f.fillStyle = '#d0a850'; f.fillRect(lp[0] - 44 * lk, lp[1] - 61 * lk, 88 * lk, 3 * lk);
    // vignette
    var vg = mk(W, H); vg.g.fillStyle = rg(vg.g, W / 2, H * .52, Math.min(W, H) * .25, W / 2, H * .5, Math.max(W, H) * .78, [[0, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,.92)']]); vg.g.fillRect(0, 0, W, H);
    return { bg: bg, fg: fg, vig: vg, doorLit: { L: doorLit(L.doors.L, -1), R: doorLit(L.doors.R, 1) } };
  };
  function doorLit(d, side) {
    var w = d[2], h = d[3], o = mk(w, h), g = o.g;
    g.save(); arch(g, 0, 0, w, h); g.clip();
    var bx = w * .32, by = h * .38, bw = w * .36, bh = h * .4, fy = by + bh;
    g.fillStyle = '#2d2a26'; g.fillRect(0, 0, w, h);
    g.fillStyle = lg(g, 0, 0, w, 0, [[0, '#4a4036'], [.3, '#2a241e'], [.7, '#2a241e'], [1, '#4a4036']]);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(bx, by); g.lineTo(bx, fy); g.lineTo(0, h); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(bx + bw, by); g.lineTo(bx + bw, fy); g.lineTo(w, h); g.fill();
    g.save(); g.beginPath(); g.moveTo(bx, fy); g.lineTo(bx + bw, fy); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.clip(); A.floor(g, 0, fy, w, h, w / 2, .5, '#6a645a', '#1a1815'); g.restore();
    g.fillStyle = '#050505'; g.fillRect(bx, by, bw, bh);
    g.fillStyle = 'rgba(160,120,60,.5)'; var fx = side < 0 ? w * .06 : w * .8; g.fillRect(fx, h * .22, w * .13, h * .2); g.fillStyle = '#1a140c'; g.fillRect(fx + w * .015, h * .235, w * .1, h * .17);
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = rg(g, w / 2, h * .62, 4, w / 2, h * .6, Math.max(w, h) * .62, [[0, 'rgba(0,0,0,1)'], [.55, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,.08)']]); g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over'; g.restore();
    return o;
  }

  // ---------- camera rooms ----------
  A.renderRoom = function (r, w, h) {
    var o = mk(w, h), g = o.g, R = rnd(100 + r), corr = r >= 3;
    var bw = corr ? .26 : .6, bh = corr ? .4 : .56, bx = w * (1 - bw) / 2, by = h * (corr ? .2 : .12), bW = w * bw, bH = h * bh, fy = by + bH;
    var wallC = [['#6a2420', '#3a1210'], ['#8c6c44', '#4a3820'], ['#2c4448', '#142226'], ['#4a2e1a', '#22140a'], ['#4a2e1a', '#22140a']][r];
    g.fillStyle = '#0c0a08'; g.fillRect(0, 0, w, h);
    g.fillStyle = lg(g, 0, 0, 0, by, [[0, '#0a0908'], [1, '#1e1a16']]); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(bx + bW, by); g.lineTo(bx, by); g.fill();
    g.fillStyle = lg(g, 0, 0, w, 0, [[0, wallC[1]], [.5, wallC[0]], [1, wallC[1]]]);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(bx, by); g.lineTo(bx, fy); g.lineTo(0, h); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(bx + bW, by); g.lineTo(bx + bW, fy); g.lineTo(w, h); g.fill();
    g.fillStyle = lg(g, 0, by, 0, fy, [[0, wallC[1]], [.4, wallC[0]], [1, wallC[1]]]); g.fillRect(bx, by, bW, bH);
    g.save(); g.beginPath(); g.moveTo(bx, fy); g.lineTo(bx + bW, fy); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.clip();
    if (r === 1) A.floor(g, 0, fy, w, h, w / 2, .7, '#7a6448', '#5a4630'); else A.floor(g, 0, fy, w, h, w / 2, corr ? .35 : .6, '#4e4a44', '#181614');
    if (corr) { g.fillStyle = '#5a1014'; g.beginPath(); g.moveTo(bx + bW * .3, fy); g.lineTo(bx + bW * .7, fy); g.lineTo(w * .68, h); g.lineTo(w * .32, h); g.fill(); g.strokeStyle = '#a07a30'; g.lineWidth = 1.5; g.stroke(); }
    g.restore();
    function frame(x, y, fw, fh, inner) { g.fillStyle = lg(g, x, y, x + fw, y + fh, [[0, '#6a4a18'], [.5, '#d4a850'], [1, '#5a3c10']]); g.fillRect(x, y, fw, fh); var b = Math.max(2, fw * .09); g.fillStyle = inner || '#1a1410'; g.fillRect(x + b, y + b, fw - b * 2, fh - b * 2); return b; }
    var i;
    if (r === 0) {
      var cols = [['#3a5a7a', '#c88a4a'], ['#5a3a2a', '#e0c080'], ['#2a4a3a', '#a0c0a0']];
      for (i = 0; i < 3; i++) { var fx = bx + bW * (.06 + i * .325), fw2 = bW * .23, fh2 = bH * .42, b = frame(fx, by + bH * .14, fw2, fh2), ix = fx + b, iy = by + bH * .14 + b, iw = fw2 - 2 * b, ih = fh2 - 2 * b;
        g.fillStyle = lg(g, 0, iy, 0, iy + ih, [[0, cols[i][0]], [1, '#0a0a0a']]); g.fillRect(ix, iy, iw, ih);
        g.fillStyle = cols[i][1]; if (i === 0) { g.beginPath(); g.arc(ix + iw * .5, iy + ih * .45, ih * .18, 0, 6.29); g.fill(); g.fillStyle = '#101010'; g.fillRect(ix, iy + ih * .7, iw, ih * .3); }
        else if (i === 1) { g.beginPath(); g.ellipse(ix + iw * .5, iy + ih * .42, iw * .2, ih * .26, 0, 0, 6.29); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(ix + iw * .5, iy + ih * .95, iw * .38, ih * .4, 0, 3.14, 6.29); g.fill(); }
        else { g.beginPath(); g.moveTo(ix, iy + ih); g.lineTo(ix + iw * .35, iy + ih * .35); g.lineTo(ix + iw * .6, iy + ih * .65); g.lineTo(ix + iw * .8, iy + ih * .45); g.lineTo(ix + iw, iy + ih); g.fill(); } }
      g.fillStyle = '#2a1a10'; g.fillRect(bx + bW * .3, fy + (h - fy) * .25, bW * .4, (h - fy) * .08); g.fillStyle = '#4a2a18'; g.fillRect(bx + bW * .3, fy + (h - fy) * .2, bW * .4, (h - fy) * .06);
      for (i = 0; i < 2; i++) { var sx = i ? w * .1 : w * .78, sw = w * .12; frame(sx, h * .2, sw, h * .3); }
    } else if (r === 1) {
      for (i = 0; i < 2; i++) { var cx0 = i ? bx + bW * .86 : bx + bW * .14, cw = bW * .1; g.fillStyle = lg(g, cx0 - cw / 2, 0, cx0 + cw / 2, 0, [[0, '#5a4428'], [.5, '#c8a878'], [1, '#4a3418']]); g.fillRect(cx0 - cw / 2, by, cw, bH);
        g.fillStyle = '#d8b880'; g.beginPath(); g.moveTo(cx0 - cw * .9, by + bH * .1); g.quadraticCurveTo(cx0, by + bH * .22, cx0 + cw * .9, by + bH * .1); g.lineTo(cx0 + cw * .5, by + bH * .16); g.lineTo(cx0 - cw * .5, by + bH * .16); g.fill();
        g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 1; for (var j = 0; j < 7; j++) { var gy = by + bH * (.25 + j * .1); g.beginPath(); g.moveTo(cx0 - cw * .3, gy); g.lineTo(cx0 + cw * .3, gy); g.stroke(); g.strokeRect(cx0 - cw * .15, gy + 3, cw * .3, bH * .05); } }
      var sx2 = bx + bW * .5, sw2 = bW * .17, sh2 = bH * .78; g.fillStyle = lg(g, sx2 - sw2 / 2, 0, sx2 + sw2 / 2, 0, [[0, '#4a3010'], [.5, '#d0a040'], [1, '#3a2408']]);
      g.beginPath(); g.moveTo(sx2, fy - sh2); g.quadraticCurveTo(sx2 + sw2 * .62, fy - sh2, sx2 + sw2 * .5, fy - sh2 * .55); g.lineTo(sx2 + sw2 * .32, fy); g.lineTo(sx2 - sw2 * .32, fy); g.lineTo(sx2 - sw2 * .5, fy - sh2 * .55); g.quadraticCurveTo(sx2 - sw2 * .62, fy - sh2, sx2, fy - sh2); g.fill();
      g.fillStyle = '#1a3a6a'; for (j = 0; j < 6; j++) g.fillRect(sx2 - sw2 * .3, fy - sh2 * (.55 - j * .08), sw2 * .6, sh2 * .03);
      g.fillStyle = '#e0c090'; g.beginPath(); g.ellipse(sx2, fy - sh2 * .8, sw2 * .22, sh2 * .1, 0, 0, 6.29); g.fill(); g.fillStyle = '#1a1208'; g.fillRect(sx2 - sw2 * .12, fy - sh2 * .82, sw2 * .08, sh2 * .015); g.fillRect(sx2 + sw2 * .04, fy - sh2 * .82, sw2 * .08, sh2 * .015);
      g.fillStyle = 'rgba(180,220,230,.12)'; g.fillRect(w * .04, h * .45, w * .18, h * .3); g.strokeStyle = 'rgba(200,230,240,.35)'; g.strokeRect(w * .04, h * .45, w * .18, h * .3);
      for (j = 0; j < 3; j++) { g.fillStyle = '#8a5a2a'; g.beginPath(); g.ellipse(w * (.075 + j * .055), h * .66, w * .018, h * .06, 0, 0, 6.29); g.fill(); }
    } else if (r === 2) {
      for (i = 0; i < 6; i++) { var ccx = bx + bW * (.12 + (i % 3) * .2), ccy = by + bH * (.2 + Math.floor(i / 3) * .32), cr = bH * (.07 + R() * .04);
        g.fillStyle = lg(g, ccx - cr, 0, ccx + cr, 0, [[0, '#5a4010'], [.5, '#d8b058'], [1, '#4a3008']]); if (i % 2) { g.beginPath(); g.arc(ccx, ccy, cr * 1.2, 0, 6.29); g.fill(); } else { g.fillRect(ccx - cr * 1.1, ccy - cr * 1.3, cr * 2.2, cr * 2.6); }
        g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(ccx, ccy, cr, 0, 6.29); g.fill(); g.strokeStyle = '#1a1208'; g.lineWidth = 1.4; var a1 = R() * 6.28, a2 = R() * 6.28; g.beginPath(); g.moveTo(ccx, ccy); g.lineTo(ccx + Math.cos(a1) * cr * .55, ccy + Math.sin(a1) * cr * .55); g.moveTo(ccx, ccy); g.lineTo(ccx + Math.cos(a2) * cr * .8, ccy + Math.sin(a2) * cr * .8); g.stroke(); }
      var gx = bx + bW * .8, gw = bW * .14, gh = bH * .92; g.fillStyle = lg(g, gx - gw / 2, 0, gx + gw / 2, 0, [[0, '#1a0c04'], [.5, '#5a3418'], [1, '#140802']]); g.fillRect(gx - gw / 2, fy - gh, gw, gh); g.beginPath(); g.arc(gx, fy - gh, gw / 2, 3.14, 6.29); g.fill();
      g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(gx, fy - gh * .8, gw * .34, 0, 6.29); g.fill(); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(gx - gw * .28, fy - gh * .62, gw * .56, gh * .5);
    } else {
      for (i = 0; i < 4; i++) { var k = i / 4, ax = bx * k * 1, ay = by * k, aw = w - 2 * ax, ah = h - ay - (h - fy) * k * 1.0; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = Math.max(2, 14 * (1 - k)); g.beginPath(); g.moveTo(ax + 4, h); g.lineTo(ax + 4, ay + aw * .18); g.quadraticCurveTo(w / 2, ay - aw * .05, w - ax - 4, ay + aw * .18); g.lineTo(w - ax - 4, h); g.stroke(); }
      for (i = 0; i < 3; i++) { var t2 = i / 3, pxl = w * (.04 + t2 * .1), pyt = h * (.2 + t2 * .08), pwl = w * (.07 - t2 * .015), phl = h * (.24 - t2 * .05); frame(pxl, pyt, pwl, phl, '#2a2018'); frame(w - pxl - pwl, pyt, pwl, phl, '#2a2018');
        g.fillStyle = '#e8c070'; g.beginPath(); g.arc(pxl + pwl * .5, pyt - h * .04, 3, 0, 6.29); g.arc(w - pxl - pwl * .5, pyt - h * .04, 3, 0, 6.29); g.fill(); }
      g.fillStyle = '#0a0604'; g.fillRect(bx + bW * .3, by + bH * .25, bW * .4, bH * .75);
    }
    g.fillStyle = rg(g, w / 2, 0, 4, w / 2, h * .3, w * .6, [[0, 'rgba(255,225,170,.22)'], [1, 'rgba(255,225,170,0)']]); g.fillRect(0, 0, w, h);
    g.fillStyle = rg(g, w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .72, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.7)']]); g.fillRect(0, 0, w, h);
    // night-vision version
    var nv = mk(w, h); nv.g.setTransform(1, 0, 0, 1, 0, 0); nv.g.drawImage(o.c, 0, 0);
    try { var id = nv.g.getImageData(0, 0, nv.c.width, nv.c.height), d = id.data; for (i = 0; i < d.length; i += 4) { var l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; l = Math.min(1, Math.pow(l, .8) * 1.15 + .03); d[i] = l * 70; d[i + 1] = l * 235; d[i + 2] = l * 95; } nv.g.putImageData(id, 0, 0); } catch (e) {}
    return { lit: o, nv: nv, fy: fy, bx: bx, bW: bW };
  };

  // ---------- title hall ----------
  A.renderHall = function (W, H) {
    var o = mk(W, H), g = o.g, fy = H * .72;
    g.fillStyle = lg(g, 0, 0, 0, fy, [[0, '#06080c'], [1, '#161b24']]); g.fillRect(0, 0, W, fy);
    var por = W < H, nW = por ? 2 : 4, ww = W * (por ? .2 : .1), wh = fy * .55;
    for (var i = 0; i < nW; i++) { var wx = W * (por ? (i ? .72 : .08) : [.06, .22, .68, .84][i]), wy = fy * .14;
      g.fillStyle = '#0c0f14'; A.arch(g, wx - ww * .12, wy - ww * .12, ww * 1.24, wh + ww * .12); g.fill();
      g.fillStyle = lg(g, 0, wy, 0, wy + wh, [[0, '#2a4060'], [.6, '#16263c'], [1, '#0a1220']]); A.arch(g, wx, wy, ww, wh); g.fill();
      g.strokeStyle = '#06080c'; g.lineWidth = Math.max(2, ww * .05); g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); for (var j = 1; j < 4; j++) { g.moveTo(wx, wy + ww / 2 + (wh - ww / 2) * j / 4); g.lineTo(wx + ww, wy + ww / 2 + (wh - ww / 2) * j / 4); } g.stroke(); }
    for (i = 0; i < 6; i++) { var cx0 = W * (i + .5) / 6; if (Math.abs(cx0 - W / 2) < W * .12) continue; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(cx0 - W * .012, fy * .05, W * .024, fy * .95); }
    g.save(); g.beginPath(); g.rect(0, fy, W, H - fy); g.clip(); A.floor(g, 0, fy, W, H, W / 2, .5, '#2a2c30', '#0a0a0c'); g.fillStyle = lg(g, 0, fy, 0, H, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,.2)']]); g.fillRect(0, fy, W, H - fy); g.restore();
    var pw = Math.min(W * .3, H * .22), ph = H * .07, pyy = fy + H * .02;
    g.fillStyle = lg(g, W / 2 - pw / 2, 0, W / 2 + pw / 2, 0, [[0, '#1a1a1c'], [.5, '#4a4a50'], [1, '#141416']]); g.fillRect(W / 2 - pw / 2, pyy - ph, pw, ph); g.fillStyle = '#5a5a60'; g.fillRect(W / 2 - pw * .56, pyy - ph - 6, pw * 1.12, 8); g.fillRect(W / 2 - pw * .56, pyy - 4, pw * 1.12, 8);
    return { c: o, fy: fy, pTop: pyy - ph - 6 };
  };
})();
