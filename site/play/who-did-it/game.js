/* Who Did It? Mystery Files — original game by ReadyKit.
   Audio: Kenney.nl (CC0); "Insistent" by yd / OpenGameArt (CC0). Fonts: Cardo and Fira Sans, SIL OFL 1.1 (see fonts/). */
(function () {
  'use strict';
  var BR = null, cv = document.getElementById('c'), cx = cv.getContext('2d'), W = 0, H = 0, DPR = 1;
  var CASES = window.MY_STORY;
  // ---------------- pre-rendered 3D art ----------------
  var IMG = {}, PM = [210, 166.7, 99.4, 420, 490];
  function ld(n) { var i = new Image(); i.decoding = 'async'; i.src = 'img/' + n + '.webp'; IMG[n] = i; }
  function ok(i) { return i && i.complete && i.naturalWidth > 0; }
  ld('manor'); ['diamond', 'bread', 'lighthouse'].forEach(function (k) { ld('icon_' + k); });
  CASES.forEach(function (c) { c.locations.forEach(function (l) { ld('loc_' + l.id); }); c.suspects.forEach(function (s) { s.look._id = s.id; ld('p_' + s.id); ld('p_' + s.id + '_n'); }); });
  var S = { scr: 'load', prog: { done: {}, open: 1 }, tut: 0, snd: true, sdkMute: false, sysPause: false, adOpen: false, hidden: false, rewardedOk: false,
    ci: 0, found: {}, seenObj: {}, asked: {}, hearts: 3, loc: null, sus: null, line: null, lineT: 0, msg: null, msgT: 0, intro: 0, introT: 0, pickSus: null, gt: 0, flash: 0, wrongLine: '', solveIdx: 0, stars: 0, tip: null };
  var FT = '"MYSerif",Georgia,"Times New Roman",serif', FU = '"MYSans","Segoe UI",Roboto,Arial,sans-serif';

  // ---------------- audio ----------------
  var AC = null, master, sfx, mus, BUF = {}, musSrc = null;
  var SND = ['click', 'page', 'door', 'switch', 'step1', 'static', 'sparkle', 'star', 'fail', 'win', 'dawn', 'creak1', 'music'];
  function audible() { return S.snd && !S.sdkMute && !S.adOpen && !S.hidden && !S.sysPause; }
  function ensureAC() { if (AC) return AC; try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); sfx = AC.createGain(); sfx.connect(master); mus = AC.createGain(); mus.gain.value = .32; mus.connect(master); } catch (e) { AC = null; } return AC; }
  function loadAudio(prog) { ensureAC(); var d = 0; return Promise.all(SND.map(function (n) { return fetch('audio/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (res) { if (!AC) return res(); AC.decodeAudioData(ab, function (b) { BUF[n] = b; res(); }, function () { res(); }); }); }).catch(function () {}).then(function () { d++; prog(d / SND.length); }); })); }
  function applyAudio() { if (!AC) return; var on = audible(); try { master.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, .03); } catch (e) { master.gain.value = on ? 1 : 0; } try { if (on && AC.state === 'suspended') AC.resume(); else if (!on && AC.state === 'running') AC.suspend(); } catch (e) {} }
  function startMusic() { if (musSrc || !BUF.music || !AC) return; try { musSrc = AC.createBufferSource(); musSrc.buffer = BUF.music; musSrc.loop = true; musSrc.connect(mus); musSrc.start(0); } catch (e) { musSrc = null; } }
  function play(n, vol, rate) { if (!audible() || !AC || !BUF[n]) return; try { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 1 : vol; s.connect(g); g.connect(sfx); s.start(); } catch (e) {} }
  document.addEventListener('visibilitychange', function () { S.hidden = document.hidden; applyAudio(); });
  function save() { if (!BR) return; try { BR.storage.set(['prog', 'snd', 'tut'], [JSON.stringify(S.prog), S.snd ? '1' : '0', String(S.tut)]); } catch (e) {} }
  function interstitial() { if (BR) { try { BR.advertisement.showInterstitial(); } catch (e) {} } }
  var rewardCb = null;
  function rewarded(cb) { if (!BR) { cb(); return; } rewardCb = cb; try { BR.advertisement.showRewarded(); } catch (e) { rewardCb = null; } }

  // ---------------- helpers ----------------
  function resize() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0); SC = {}; }
  window.addEventListener('resize', resize);
  var U = function () { return Math.min(W, H) / 100; };
  function F(sz, wt, fam) { return (wt || 600) + ' ' + Math.round(sz) + 'px ' + (fam || FU); }
  function txt(t, x, y, sz, col, al, wt, mw, fam, ls) { cx.font = F(sz, wt, fam); cx.fillStyle = col; cx.textAlign = al || 'center'; cx.textBaseline = 'middle'; if (ls && 'letterSpacing' in cx) cx.letterSpacing = ls + 'px'; cx.fillText(t, x, y, mw || W - 20); if (ls && 'letterSpacing' in cx) cx.letterSpacing = '0px'; }
  function wrap(t, maxW, sz, fam, wt) { cx.font = F(sz, wt || 400, fam); var words = String(window.DT_T ? DT_T(t) : t).split(' '), lines = [], line = ''; words.forEach(function (w) { var tt = line ? line + ' ' + w : w; if (cx.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }); if (line) lines.push(line); return lines; }
  function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function lg(x0, y0, x1, y1, st) { var q = cx.createLinearGradient(x0, y0, x1, y1); st.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }
  function rg(x0, y0, r0, x1, y1, r1, st) { var q = cx.createRadialGradient(x0, y0, r0, x1, y1, r1); st.forEach(function (s) { q.addColorStop(s[0], s[1]); }); return q; }
  var NOISE = document.createElement('canvas'); NOISE.width = 200; NOISE.height = 120;
  (function () { var c = NOISE.getContext('2d'), d = c.createImageData(200, 120); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); })();
  function noise(a) { cx.save(); cx.globalAlpha = a; var ox = -Math.random() * 200, oy = -Math.random() * 120; for (var y = oy; y < H; y += 240) for (var x = ox; x < W; x += 400) cx.drawImage(NOISE, x, y, 400, 240); cx.restore(); }
  var BTN = [];
  function hit(id, x, y, w, h) { BTN.push({ id: id, x: x, y: y, w: w, h: h }); }
  function button(id, x, y, w, h, label, primary, ic, dim) {
    hit(id, x, y, w, h); cx.save(); if (dim) cx.globalAlpha = .45;
    if (primary) { cx.fillStyle = lg(0, y, 0, y + h, [[0, '#f0d48a'], [1, '#b8913e']]); rr(x, y, w, h, h * .28); cx.fill(); }
    else { cx.fillStyle = 'rgba(14,16,22,.82)'; rr(x, y, w, h, h * .28); cx.fill(); cx.strokeStyle = 'rgba(214,190,130,.4)'; cx.lineWidth = 1; cx.stroke(); }
    var col = primary ? '#1a1206' : '#efe4c8', fs = Math.min(h * .34, 17), is = h * .42, lab = label || '';
    cx.font = F(fs, 600); var tw = Math.min(cx.measureText(lab).width + lab.length * 1.2, w - (ic ? is + 24 : 14)), gap = ic && lab ? 8 : 0, tot = (ic ? is : 0) + gap + tw, sx = x + w / 2 - tot / 2;
    if (ic) icon(ic, sx + is / 2, y + h / 2, is, col);
    if (lab) txt(lab, sx + (ic ? is + gap : 0), y + h / 2 + 1, fs, col, 'left', 600, w - (ic ? is + 24 : 14), FU, 1.2);
    cx.restore();
  }
  function icon(n, x, y, s, col) {
    cx.save(); cx.translate(x, y); cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = Math.max(1.6, s * .11); cx.lineCap = 'round'; cx.lineJoin = 'round';
    if (n === 'book') { rr(-s * .4, -s * .42, s * .8, s * .84, s * .08); cx.stroke(); cx.beginPath(); cx.moveTo(-s * .2, -s * .42); cx.lineTo(-s * .2, s * .42); cx.stroke(); }
    else if (n === 'gavel') { cx.save(); cx.rotate(-.7); rr(-s * .35, -s * .42, s * .7, s * .28, s * .06); cx.fill(); cx.fillRect(-s * .05, -s * .16, s * .1, s * .62); cx.restore(); }
    else if (n === 'ad') { rr(-s * .5, -s * .34, s, s * .68, s * .12); cx.stroke(); cx.beginPath(); cx.moveTo(-s * .12, -s * .17); cx.lineTo(s * .2, 0); cx.lineTo(-s * .12, s * .17); cx.closePath(); cx.fill(); }
    else if (n === 'back') { cx.beginPath(); cx.moveTo(s * .1, -s * .35); cx.lineTo(-s * .3, 0); cx.lineTo(s * .1, s * .35); cx.moveTo(-s * .28, 0); cx.lineTo(s * .45, 0); cx.stroke(); }
    else if (n === 'play') { cx.beginPath(); cx.moveTo(-s * .25, -s * .35); cx.lineTo(s * .38, 0); cx.lineTo(-s * .25, s * .35); cx.closePath(); cx.fill(); }
    else if (n === 'glass') { cx.beginPath(); cx.arc(-s * .08, -s * .08, s * .28, 0, 6.29); cx.stroke(); cx.beginPath(); cx.moveTo(s * .13, s * .13); cx.lineTo(s * .42, s * .42); cx.stroke(); }
    else if (n === 'snd' || n === 'mute') { cx.beginPath(); cx.moveTo(-s * .45, -s * .15); cx.lineTo(-s * .2, -s * .15); cx.lineTo(s * .08, -s * .4); cx.lineTo(s * .08, s * .4); cx.lineTo(-s * .2, s * .15); cx.lineTo(-s * .45, s * .15); cx.closePath(); cx.fill(); cx.beginPath(); if (n === 'snd') { cx.arc(s * .1, 0, s * .25, -.8, .8); } else { cx.moveTo(s * .22, -s * .18); cx.lineTo(s * .5, s * .18); cx.moveTo(s * .5, -s * .18); cx.lineTo(s * .22, s * .18); } cx.stroke(); }
    else if (n === 'heart') { cx.beginPath(); cx.moveTo(0, s * .38); cx.bezierCurveTo(-s * .55, 0, -s * .38, -s * .45, 0, -s * .18); cx.bezierCurveTo(s * .38, -s * .45, s * .55, 0, 0, s * .38); cx.fill(); }
    else if (n === 'star') { cx.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? s * .22 : s * .5, a = -Math.PI / 2 + i * Math.PI / 5; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); cx.fill(); }
    cx.restore();
  }

  // ---------------- art: portraits ----------------
  function portrait(x, y, s, L, mood) {
    var pim = IMG['p_' + L._id + (mood === 'nervous' ? '_n' : '')];
    if (ok(pim)) { var k = s * 1.12 / PM[2]; cx.drawImage(pim, x - PM[0] * k, y - PM[1] * k, PM[3] * k, PM[4] * k); return; }
    // (x,y) = center of head; s = head radius
    cx.save(); cx.translate(x, y);
    var shade = 'rgba(0,0,0,.18)';
    // body / coat
    cx.fillStyle = lg(0, s * .8, 0, s * 3, [[0, L.coat], [1, '#05060a']]);
    cx.beginPath(); cx.moveTo(-s * 1.7, s * 3.2); cx.quadraticCurveTo(-s * 1.65, s * 1.2, -s * .55, s * 1.05); cx.lineTo(s * .55, s * 1.05); cx.quadraticCurveTo(s * 1.65, s * 1.2, s * 1.7, s * 3.2); cx.closePath(); cx.fill();
    // neck
    cx.fillStyle = L.skin; cx.fillRect(-s * .3, s * .6, s * .6, s * .55); cx.fillStyle = shade; cx.fillRect(-s * .3, s * .6, s * .6, s * .18);
    // collar
    if (L.collar === 'bow' || L.collar === 'tie') { cx.fillStyle = '#f4f1ea'; cx.beginPath(); cx.moveTo(-s * .55, s * 1.05); cx.lineTo(0, s * 1.6); cx.lineTo(s * .55, s * 1.05); cx.lineTo(s * .3, s * .95); cx.lineTo(0, s * 1.2); cx.lineTo(-s * .3, s * .95); cx.closePath(); cx.fill();
      cx.fillStyle = L.collar === 'bow' ? '#111' : '#7a1f2a'; if (L.collar === 'bow') { cx.beginPath(); cx.moveTo(0, s * 1.2); cx.lineTo(-s * .28, s * 1.08); cx.lineTo(-s * .28, s * 1.34); cx.closePath(); cx.moveTo(0, s * 1.2); cx.lineTo(s * .28, s * 1.08); cx.lineTo(s * .28, s * 1.34); cx.closePath(); cx.fill(); } else { cx.beginPath(); cx.moveTo(-s * .1, s * 1.2); cx.lineTo(s * .1, s * 1.2); cx.lineTo(s * .14, s * 2.2); cx.lineTo(0, s * 2.4); cx.lineTo(-s * .14, s * 2.2); cx.closePath(); cx.fill(); } }
    else if (L.collar === 'apron') { cx.fillStyle = '#f7f3ea'; cx.fillRect(-s * .75, s * 1.4, s * 1.5, s * 2); cx.strokeStyle = '#d9d1c0'; cx.lineWidth = s * .06; cx.beginPath(); cx.moveTo(-s * .6, s * 1.4); cx.lineTo(-s * .4, s * 1.05); cx.moveTo(s * .6, s * 1.4); cx.lineTo(s * .4, s * 1.05); cx.stroke(); cx.fillStyle = '#9a6a3a'; cx.fillRect(-s * 1.6, s * 1.3, s * .85, s * 1.9); cx.fillRect(s * .75, s * 1.3, s * .85, s * 1.9); }
    else if (L.collar === 'knit') { cx.fillStyle = '#3a3026'; rr(-s * .7, s * .95, s * 1.4, s * .35, s * .15); cx.fill(); }
    else { cx.fillStyle = 'rgba(255,255,255,.12)'; cx.beginPath(); cx.ellipse(0, s * 1.05, s * .6, s * .22, 0, 0, Math.PI); cx.fill(); }
    if (L.acc === 'scarf') { cx.fillStyle = '#e0b84a'; rr(-s * .75, s * .9, s * 1.5, s * .4, s * .18); cx.fill(); cx.fillRect(s * .2, s * 1.1, s * .3, s * .9); }
    // back hair
    cx.fillStyle = L.hair;
    if (L.style === 'long') { cx.beginPath(); cx.ellipse(0, s * .4, s * 1.18, s * 1.5, 0, Math.PI, 0); cx.fill(); cx.fillRect(-s * 1.18, s * .4, s * 2.36, s * .9); }
    if (L.style === 'bun') { cx.beginPath(); cx.arc(0, -s * 1.05, s * .45, 0, 6.29); cx.fill(); }
    if (L.style === 'bob') { cx.beginPath(); cx.ellipse(0, s * .05, s * 1.15, s * 1.15, 0, Math.PI, 0); cx.fill(); cx.fillRect(-s * 1.15, s * .05, s * 2.3, s * .55); }
    // ears
    cx.fillStyle = L.skin; cx.beginPath(); cx.ellipse(-s * .92, s * .05, s * .18, s * .26, 0, 0, 6.29); cx.ellipse(s * .92, s * .05, s * .18, s * .26, 0, 0, 6.29); cx.fill();
    // face
    cx.fillStyle = rg(-s * .3, -s * .3, s * .1, 0, 0, s * 1.1, [[0, L.skin], [1, L.skin]]); cx.beginPath(); cx.ellipse(0, 0, s * .9, s * 1.05, 0, 0, 6.29); cx.fill();
    cx.fillStyle = shade; cx.beginPath(); cx.ellipse(s * .35, s * .1, s * .55, s * .95, 0, -1.2, 1.2); cx.fill();
    // beard
    if (L.style === 'beard') { cx.fillStyle = L.hair; cx.beginPath(); cx.moveTo(-s * .85, s * .05); cx.quadraticCurveTo(-s * .8, s * 1.2, 0, s * 1.25); cx.quadraticCurveTo(s * .8, s * 1.2, s * .85, s * .05); cx.quadraticCurveTo(s * .4, s * .55, 0, s * .5); cx.quadraticCurveTo(-s * .4, s * .55, -s * .85, s * .05); cx.fill(); }
    // eyes
    var ey = -s * .08, bl = (S.gt % 4200) < 120;
    cx.fillStyle = '#1a1410';
    [-1, 1].forEach(function (d) { if (bl) cx.fillRect(d * s * .32 - s * .13, ey, s * .26, s * .04); else { cx.beginPath(); cx.ellipse(d * s * .32, ey, s * .09, s * .11, 0, 0, 6.29); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(d * s * .32 + s * .03, ey - s * .04, s * .03, 0, 6.29); cx.fill(); cx.fillStyle = '#1a1410'; } });
    // brows
    cx.strokeStyle = L.style === 'bald' ? '#6a5a4a' : L.hair; cx.lineWidth = s * .08; var bt = mood === 'nervous' ? .12 : mood === 'angry' ? -.12 : 0;
    [-1, 1].forEach(function (d) { cx.beginPath(); cx.moveTo(d * s * .18, -s * .3 - d * bt * s * -1); cx.lineTo(d * s * .48, -s * .32 + bt * s); cx.stroke(); });
    // nose & mouth
    cx.strokeStyle = 'rgba(0,0,0,.28)'; cx.lineWidth = s * .05; cx.beginPath(); cx.moveTo(0, ey + s * .05); cx.quadraticCurveTo(s * .1, s * .28, -s * .03, s * .34); cx.stroke();
    cx.strokeStyle = '#7a3a2e'; cx.lineWidth = s * .07; cx.beginPath(); if (mood === 'nervous') { cx.moveTo(-s * .2, s * .62); cx.quadraticCurveTo(0, s * .55, s * .2, s * .62); } else { cx.moveTo(-s * .22, s * .58); cx.quadraticCurveTo(0, s * .66, s * .22, s * .58); } cx.stroke();
    if (L.acc === 'mustache') { cx.fillStyle = L.hair; cx.beginPath(); cx.moveTo(0, s * .44); cx.quadraticCurveTo(-s * .35, s * .38, -s * .45, s * .56); cx.quadraticCurveTo(-s * .2, s * .5, 0, s * .52); cx.quadraticCurveTo(s * .2, s * .5, s * .45, s * .56); cx.quadraticCurveTo(s * .35, s * .38, 0, s * .44); cx.fill(); }
    // front hair
    cx.fillStyle = L.hair;
    if (L.style === 'short' || L.style === 'beard') { cx.beginPath(); cx.ellipse(0, -s * .55, s * .92, s * .55, 0, Math.PI, 0); cx.fill(); cx.fillRect(-s * .92, -s * .6, s * .2, s * .45); cx.fillRect(s * .72, -s * .6, s * .2, s * .45); }
    else if (L.style === 'slick') { cx.beginPath(); cx.moveTo(-s * .95, -s * .1); cx.quadraticCurveTo(-s * 1, -s * 1.15, s * .1, -s * 1.12); cx.quadraticCurveTo(s * 1, -s * 1.05, s * .95, -s * .1); cx.quadraticCurveTo(s * .7, -s * .62, -s * .2, -s * .7); cx.quadraticCurveTo(-s * .75, -s * .6, -s * .95, -s * .1); cx.fill(); }
    else if (L.style === 'messy') { for (var i = -4; i <= 4; i++) { cx.beginPath(); cx.ellipse(i * s * .2, -s * .82 + Math.abs(i) * s * .06, s * .26, s * .3, i * .2, 0, 6.29); cx.fill(); } }
    else if (L.style === 'bun' || L.style === 'long' || L.style === 'bob') { cx.beginPath(); cx.moveTo(-s * .95, s * .1); cx.quadraticCurveTo(-s * 1.05, -s * 1.15, 0, -s * 1.12); cx.quadraticCurveTo(s * 1.05, -s * 1.15, s * .95, s * .1); cx.quadraticCurveTo(s * .55, -s * .6, 0, -s * .58); cx.quadraticCurveTo(-s * .55, -s * .6, -s * .95, s * .1); cx.fill(); }
    else if (L.style === 'bald') { cx.fillRect(-s * .95, -s * .2, s * .18, s * .4); cx.fillRect(s * .77, -s * .2, s * .18, s * .4); cx.fillStyle = 'rgba(255,255,255,.18)'; cx.beginPath(); cx.ellipse(-s * .25, -s * .7, s * .3, s * .14, -.4, 0, 6.29); cx.fill(); }
    // accessories
    cx.strokeStyle = '#1a1410'; cx.lineWidth = s * .05;
    if (L.acc === 'glasses') { [-1, 1].forEach(function (d) { cx.beginPath(); cx.arc(d * s * .32, ey, s * .2, 0, 6.29); cx.stroke(); }); cx.beginPath(); cx.moveTo(-s * .12, ey); cx.lineTo(s * .12, ey); cx.stroke(); }
    if (L.acc === 'monocle') { cx.strokeStyle = '#c9a24a'; cx.beginPath(); cx.arc(s * .32, ey, s * .2, 0, 6.29); cx.stroke(); cx.beginPath(); cx.moveTo(s * .5, ey + s * .1); cx.quadraticCurveTo(s * .8, s * .6, s * .6, s * 1.2); cx.stroke(); }
    if (L.acc === 'earrings') { cx.fillStyle = '#e8d38a'; cx.beginPath(); cx.arc(-s * .95, s * .32, s * .08, 0, 6.29); cx.arc(s * .95, s * .32, s * .08, 0, 6.29); cx.fill(); }
    if (L.acc === 'hat') { cx.fillStyle = '#151515'; cx.beginPath(); cx.ellipse(0, -s * .78, s * 1.35, s * .22, 0, 0, 6.29); cx.fill(); rr(-s * .78, -s * 1.7, s * 1.56, s * .95, s * .2); cx.fill(); cx.fillStyle = '#5a1a1a'; cx.fillRect(-s * .78, -s * 1.0, s * 1.56, s * .16); }
    if (L.acc === 'cap') { cx.fillStyle = '#2a3a4a'; cx.beginPath(); cx.ellipse(0, -s * .72, s * 1, s * .5, 0, Math.PI, 0); cx.fill(); cx.fillRect(-s * 1.05, -s * .78, s * 1.6, s * .16); }
    cx.restore();
  }

  // ---------------- art: scenes ----------------
  var SC = {};
  function prop(g, p, X, Y, Wd, Ht) {
    var x = X + p.x * Wd, y = Y + p.y * Ht, w = p.w * Wd, h = p.h * Ht, k = Math.min(w, h);
    function box(c1, c2, xx, yy, ww, hh, r) { g.fillStyle = g.createLinearGradient(xx, yy, xx, yy + hh); g.fillStyle.addColorStop(0, c1); g.fillStyle.addColorStop(1, c2); var f = g.createLinearGradient(xx, yy, xx, yy + hh); f.addColorStop(0, c1); f.addColorStop(1, c2); g.fillStyle = f; if (r) { g.beginPath(); g.roundRect ? g.roundRect(xx, yy, ww, hh, r) : g.rect(xx, yy, ww, hh); g.fill(); } else g.fillRect(xx, yy, ww, hh); }
    g.save(); g.lineWidth = Math.max(1, k * .02); g.strokeStyle = 'rgba(0,0,0,.4)';
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + w / 2, y + h, w * .55, h * .06, 0, 0, 6.29); g.fill();
    switch (p.t) {
      case 'window': box('#4a3a2a', '#2a1e14', x, y, w, h); box('#2a3f5a', '#0c1420', x + w * .08, y + h * .06, w * .84, h * .88); g.fillStyle = 'rgba(200,220,255,.25)'; for (var i = 0; i < 14; i++) g.fillRect(x + w * (.1 + Math.random() * .8), y + h * (.1 + Math.random() * .7), 1.5, h * .08); g.fillStyle = '#4a3a2a'; g.fillRect(x + w * .47, y, w * .06, h); g.fillRect(x, y + h * .48, w, h * .05); g.fillStyle = '#6a1e22'; g.fillRect(x - w * .12, y - h * .04, w * .14, h * 1.08); g.fillRect(x + w * .98, y - h * .04, w * .14, h * 1.08); break;
      case 'safe': box('#5a5e66', '#2a2c30', x, y, w, h, 6); box('#3a3c42', '#1a1b1e', x + w * .1, y + h * .1, w * .8, h * .8, 4); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(x + w * .5, y + h * .45, k * .16, 0, 6.29); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(x + w * .5, y + h * .45, k * .07, 0, 6.29); g.fill(); g.fillRect(x + w * .72, y + h * .62, w * .08, h * .16); break;
      case 'desk': box('#6a4428', '#3a2414', x, y, w, h * .22); box('#4a2e1a', '#24160c', x + w * .04, y + h * .22, w * .92, h * .78); g.fillStyle = '#e8dcc0'; g.fillRect(x + w * .2, y - h * .08, w * .22, h * .1); g.fillStyle = '#2a4a2a'; g.fillRect(x + w * .65, y - h * .3, w * .06, h * .3); g.fillStyle = '#2a7a4a'; g.beginPath(); g.ellipse(x + w * .68, y - h * .32, w * .1, h * .08, 0, Math.PI, 0); g.fill(); break;
      case 'path': g.fillStyle = 'rgba(90,70,50,.7)'; g.beginPath(); g.moveTo(x + w * .35, y); g.lineTo(x + w * .65, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.fill(); g.fillStyle = 'rgba(30,20,12,.8)'; for (i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + w * (.4 + (i % 2) * .14 + i * .02), y + h * (.15 + i * .14), w * .03, h * .05, 0, 0, 6.29); g.fill(); } break;
      case 'bench': box('#7a7a78', '#4a4a48', x, y, w, h * .3); g.fillStyle = '#3a3a38'; g.fillRect(x + w * .08, y + h * .3, w * .1, h * .7); g.fillRect(x + w * .82, y + h * .3, w * .1, h * .7); break;
      case 'bush': g.fillStyle = '#16301e'; for (i = 0; i < 5; i++) { g.beginPath(); g.arc(x + w * (.15 + i * .18), y + h * (.5 + (i % 2) * .1), k * .45, 0, 6.29); g.fill(); } break;
      case 'shelf': box('#5a3a22', '#2a1a0e', x, y, w, h); for (var r = 0; r < 4; r++) { var sy = y + h * (.08 + r * .23); g.fillStyle = '#1a0f08'; g.fillRect(x + w * .05, sy, w * .9, h * .19); for (var b = 0; b < 9; b++) { g.fillStyle = ['#7a2a2a', '#2a4a6a', '#6a5a2a', '#2a5a3a', '#5a3a6a'][(b + r) % 5]; var bw = w * .085; g.fillRect(x + w * .07 + b * bw * 1.08, sy + h * .02 + (b % 3) * 2, bw, h * .17 - (b % 3) * 2); } } break;
      case 'armchair': box('#7a2a2a', '#3a1010', x, y, w, h * .7, 10); box('#8a3434', '#4a1616', x - w * .06, y + h * .35, w * .22, h * .4, 8); box('#8a3434', '#4a1616', x + w * .84, y + h * .35, w * .22, h * .4, 8); box('#9a3a3a', '#5a1a1a', x + w * .1, y + h * .48, w * .8, h * .22, 6); g.fillStyle = '#e8dcc0'; g.save(); g.translate(x + w * .5, y + h * .52); g.rotate(-.15); g.fillRect(-w * .14, -h * .06, w * .28, h * .1); g.restore(); g.fillStyle = '#2a1a0e'; g.fillRect(x + w * .05, y + h * .7, w * .08, h * .3); g.fillRect(x + w * .87, y + h * .7, w * .08, h * .3); break;
      case 'coatrack': g.fillStyle = '#3a2a1a'; g.fillRect(x + w * .46, y, w * .08, h); g.fillRect(x + w * .2, y + h * .95, w * .6, h * .05); [['#2a2a3a', -.2], ['#4a3a2a', .15]].forEach(function (c) { g.fillStyle = c[0]; g.beginPath(); g.moveTo(x + w * (.5 + c[1]), y + h * .08); g.lineTo(x + w * (.5 + c[1] * 2.2), y + h * .62); g.lineTo(x + w * (.5 + c[1] * .2), y + h * .62); g.closePath(); g.fill(); }); g.strokeStyle = '#111'; g.lineWidth = w * .05; g.beginPath(); g.moveTo(x + w * .2, y + h * .3); g.lineTo(x + w * .26, y + h * .9); g.stroke(); g.fillStyle = 'rgba(140,180,220,.5)'; for (i = 0; i < 4; i++) g.fillRect(x + w * .23, y + h * (.92 + i * .015), 2, 3); break;
      case 'clock': box('#5a3a22', '#2a1a0e', x, y, w, h, 6); g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(x + w / 2, y + h * .18, w * .32, 0, 6.29); g.fill(); g.strokeStyle = '#1a1208'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w / 2, y + h * .18); g.lineTo(x + w / 2, y + h * .1); g.moveTo(x + w / 2, y + h * .18); g.lineTo(x + w * .66, y + h * .2); g.stroke(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + w * .25, y + h * .4, w * .5, h * .45); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(x + w / 2 + Math.sin(S.gt * .003) * w * .12, y + h * .74, w * .1, 0, 6.29); g.fill(); break;
      case 'counter': box('#8a5a34', '#4a2e18', x, y, w, h * .25); box('#6a4426', '#3a2212', x + w * .02, y + h * .25, w * .96, h * .75); for (i = 0; i < 4; i++) { g.fillStyle = '#c98a4a'; g.beginPath(); g.ellipse(x + w * (.18 + i * .2), y - h * .06, w * .07, h * .08, 0, Math.PI, 0); g.fill(); } g.fillStyle = '#f4ead0'; g.fillRect(x + w * .4, y - h * .1, w * .1, h * .1); break;
      case 'board': box('#2a2a26', '#1a1a18', x, y, w, h, 4); g.strokeStyle = '#6a4a2a'; g.lineWidth = w * .05; g.strokeRect(x, y, w, h); g.fillStyle = 'rgba(240,240,230,.7)'; for (i = 0; i < 4; i++) g.fillRect(x + w * .15, y + h * (.2 + i * .18), w * (.5 + (i % 2) * .2), h * .04); break;
      case 'oven': box('#4a4a4e', '#222226', x, y, w, h, 8); box('#1a1a1c', '#000', x + w * .12, y + h * .3, w * .76, h * .45, 6); g.fillStyle = (function () { var q = g.createRadialGradient(x + w / 2, y + h * .55, 2, x + w / 2, y + h * .55, w * .4); q.addColorStop(0, 'rgba(255,140,60,.7)'); q.addColorStop(1, 'rgba(255,140,60,0)'); return q; })(); g.fillRect(x + w * .12, y + h * .3, w * .76, h * .45); g.fillStyle = '#c9a24a'; g.fillRect(x + w * .2, y + h * .18, w * .6, h * .05); break;
      case 'apron': g.fillStyle = '#f4efe4'; g.beginPath(); g.moveTo(x + w * .3, y); g.lineTo(x + w * .7, y); g.lineTo(x + w * .8, y + h * .3); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.lineTo(x + w * .2, y + h * .3); g.closePath(); g.fill(); g.fillStyle = '#d8cfbe'; g.fillRect(x + w * .3, y + h * .55, w * .4, h * .2); g.fillStyle = '#e8dcc0'; g.fillRect(x + w * .45, y + h * .5, w * .15, h * .08); break;
      case 'pantry': box('#5a3a22', '#2a1a0e', x, y, w, h); for (var r2 = 0; r2 < 4; r2++) { var sy2 = y + h * (.08 + r2 * .23); g.fillStyle = '#1a0f08'; g.fillRect(x + w * .05, sy2, w * .9, h * .19); for (var b2 = 0; b2 < 6; b2++) { var jx = x + w * (.1 + b2 * .14), jh = h * (.11 + (b2 % 2) * .03); g.fillStyle = ['#d8c890', '#c87a3a', '#e8e0c8', '#9a6a3a'][(b2 + r2) % 4]; g.fillRect(jx, sy2 + h * .18 - jh, w * .1, jh); g.fillStyle = '#6a4a2a'; g.fillRect(jx - 1, sy2 + h * .18 - jh - 3, w * .1 + 2, 4); } } break;
      case 'sacks': for (i = 0; i < 3; i++) { g.fillStyle = ['#d8c8a0', '#c8b890', '#e0d0a8'][i]; g.beginPath(); g.ellipse(x + w * (.2 + i * .3), y + h * .6, w * .18, h * .4, 0, 0, 6.29); g.fill(); g.fillStyle = 'rgba(80,50,20,.5)'; g.fillRect(x + w * (.12 + i * .3), y + h * .5, w * .16, h * .06); } break;
      case 'bin': box('#3a4a3a', '#1a2a1a', x, y + h * .1, w, h * .9, 4); g.fillStyle = '#4a5a4a'; g.fillRect(x - w * .05, y, w * 1.1, h * .12); g.fillStyle = '#e8e0d0'; g.save(); g.translate(x + w * .6, y); g.rotate(.4); g.fillRect(0, -h * .1, w * .3, h * .14); g.restore(); break;
      case 'crates': for (i = 0; i < 3; i++) { var cxp = x + (i === 2 ? w * .25 : i * w * .5), cyp = y + (i === 2 ? 0 : h * .5); box('#8a6a3a', '#5a4220', cxp, cyp, w * .5, h * .5); g.strokeStyle = '#3a2a12'; g.lineWidth = 2; g.strokeRect(cxp, cyp, w * .5, h * .5); g.beginPath(); g.moveTo(cxp, cyp); g.lineTo(cxp + w * .5, cyp + h * .5); g.stroke(); } break;
      case 'lamp': g.fillStyle = '#2a2a2a'; g.fillRect(x + w * .3, y + h * .7, w * .4, h * .3); box('#c9d8e0', '#6a7a88', x + w * .1, y, w * .8, h * .72, 20); g.strokeStyle = 'rgba(0,0,0,.3)'; for (i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + w * .1, y + h * .72 * i / 5); g.lineTo(x + w * .9, y + h * .72 * i / 5); g.stroke(); } break;
      case 'fusebox': box('#6a6a5a', '#3a3a30', x, y, w, h, 4); g.fillStyle = '#1a1a1a'; g.fillRect(x + w * .2, y + h * .2, w * .6, h * .6); g.fillStyle = '#c9a24a'; g.fillRect(x + w * .3, y + h * .3, w * .12, h * .4); g.strokeStyle = '#e03a2e'; g.lineWidth = 2; g.strokeRect(x + w * .55, y + h * .3, w * .12, h * .4); break;
      case 'stairs': for (i = 0; i < 9; i++) { var t = i / 9, sw = w * (1 - t * .5); g.fillStyle = i % 2 ? '#5a4a3a' : '#4a3a2a'; g.fillRect(x + (w - sw) / 2 + Math.sin(i) * w * .1, y + h * (1 - (i + 1) / 9), sw, h / 9 - 2); } g.fillStyle = '#3a2a1a'; g.fillRect(x + w * .5, y + h * .85, w * .12, h * .06); break;
      case 'boat': g.fillStyle = '#6a4a2a'; g.beginPath(); g.moveTo(x, y + h * .2); g.lineTo(x + w, y + h * .2); g.lineTo(x + w * .85, y + h); g.lineTo(x + w * .15, y + h); g.closePath(); g.fill(); g.fillStyle = '#4a3218'; g.fillRect(x, y + h * .2, w, h * .12); break;
    }
    g.restore();
    return [x, y, w, h];
  }
  function scene(loc, w, h) {
    var im = IMG['loc_' + loc.id], rd = ok(im);
    var key = loc.id + w + 'x' + h + (rd ? 'i' : ''); if (SC[key]) return SC[key];
    var c = document.createElement('canvas'); c.width = Math.round(w * DPR); c.height = Math.round(h * DPR); var g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (rd) {
      var IW = im.naturalWidth, IH = im.naturalHeight, b0 = 1, b1 = 1, b2 = 0, b3 = 0;
      loc.props.forEach(function (p) { if (!p.obj) return; b0 = Math.min(b0, p.x); b1 = Math.min(b1, p.y); b2 = Math.max(b2, p.x + p.w); b3 = Math.max(b3, p.y + p.h); });
      if (b2 <= b0) { b0 = .3; b1 = .3; b2 = .7; b3 = .7; }
      b0 = Math.max(0, b0 - .03); b1 = Math.max(0, b1 - .03); b2 = Math.min(1, b2 + .03); b3 = Math.min(1, b3 + .03);
      var sc = Math.max(w / IW, h / IH); sc = Math.min(sc, w / ((b2 - b0) * IW), h / ((b3 - b1) * IH));
      var dw = IW * sc, dh = IH * sc, ox = (w - dw) / 2, oy = (h - dh) / 2;
      var cxm = ((b0 + b2) / 2) * dw, cym = ((b1 + b3) / 2) * dh;
      if (dw > w) { ox = w / 2 - cxm; ox = Math.min(0, Math.max(w - dw, ox)); ox = Math.min(ox, -b0 * dw); ox = Math.max(ox, w - b2 * dw); }
      if (dh > h) { oy = h / 2 - cym; oy = Math.min(0, Math.max(h - dh, oy)); oy = Math.min(oy, -b1 * dh); oy = Math.max(oy, h - b3 * dh); }
      if (dw < w - 1 || dh < h - 1) { var s2 = Math.max(w / IW, h / IH); g.globalAlpha = .55; g.drawImage(im, (w - IW * s2) / 2, (h - IH * s2) / 2, IW * s2, IH * s2); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, w, h); }
      g.drawImage(im, ox, oy, dw, dh);
      var bx = loc.props.map(function (p) { return { p: p, r: [ox + p.x * dw, oy + p.y * dh, p.w * dw, p.h * dh] }; });
      var vq = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .4, w / 2, h / 2, Math.max(w, h) * .8); vq.addColorStop(0, 'rgba(0,0,0,0)'); vq.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vq; g.fillRect(0, 0, w, h);
      return (SC[key] = { c: c, boxes: bx });
    }
    var P = loc.pal, fy = h * .7;
    if (loc.kind === 'in') {
      var q = g.createLinearGradient(0, 0, 0, fy); q.addColorStop(0, P[1]); q.addColorStop(1, P[0]); g.fillStyle = q; g.fillRect(0, 0, w, fy);
      g.fillStyle = 'rgba(255,255,255,.03)'; for (var x = 0; x < w; x += 28) g.fillRect(x, 0, 12, fy);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, fy - h * .14, w, h * .14); g.fillStyle = 'rgba(255,220,160,.12)'; g.fillRect(0, fy - h * .145, w, 3);
      q = g.createLinearGradient(0, fy, 0, h); q.addColorStop(0, '#2a1c12'); q.addColorStop(1, '#0e0906'); g.fillStyle = q; g.fillRect(0, fy, w, h - fy);
      g.strokeStyle = 'rgba(0,0,0,.35)'; for (var i = 0; i < 14; i++) { g.beginPath(); g.moveTo(w * i / 13, fy); g.lineTo(w / 2 + (w * i / 13 - w / 2) * 2.2, h); g.stroke(); }
      g.fillStyle = 'rgba(90,20,24,.55)'; g.beginPath(); g.ellipse(w * .5, fy + (h - fy) * .45, w * .32, (h - fy) * .28, 0, 0, 6.29); g.fill(); g.strokeStyle = 'rgba(200,160,80,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(w * .5, fy + (h - fy) * .45, w * .29, (h - fy) * .24, 0, 0, 6.29); g.stroke();
      [.04, .96].forEach(function (sx) { var lx = w * sx, ly = h * .26; var qq = g.createRadialGradient(lx, ly, 2, lx, ly, h * .22); qq.addColorStop(0, 'rgba(255,200,120,.35)'); qq.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = qq; g.fillRect(lx - h * .22, ly - h * .22, h * .44, h * .44); g.fillStyle = '#c9a24a'; g.fillRect(lx - 3, ly, 6, h * .06); g.fillStyle = '#ffe2a0'; g.beginPath(); g.ellipse(lx, ly - 4, 6, 9, 0, 0, 6.29); g.fill(); });
      q = g.createRadialGradient(w * .5, h * .05, 5, w * .5, h * .4, w * .7); q.addColorStop(0, 'rgba(255,214,150,.22)'); q.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    } else {
      q = g.createLinearGradient(0, 0, 0, fy); q.addColorStop(0, '#05080c'); q.addColorStop(1, P[0]); g.fillStyle = q; g.fillRect(0, 0, w, fy);
      g.fillStyle = '#e8e4d0'; g.beginPath(); g.arc(w * .82, h * .14, Math.min(w, h) * .05, 0, 6.29); g.fill();
      g.fillStyle = 'rgba(255,255,255,.6)'; for (i = 0; i < 40; i++) g.fillRect((i * 97) % w, (i * 53) % (fy * .6), 1.5, 1.5);
      q = g.createLinearGradient(0, fy - 20, 0, h); q.addColorStop(0, P[1]); q.addColorStop(1, '#030507'); g.fillStyle = q; g.fillRect(0, fy - h * .04, w, h - fy + h * .04);
      if (loc.id === 'beach') { g.fillStyle = '#1a2a3a'; g.fillRect(0, fy - h * .06, w, h * .05); g.strokeStyle = 'rgba(200,220,240,.3)'; for (i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, fy - h * .03 + i * 3); for (var k = 0; k < w; k += 20) g.lineTo(k, fy - h * .03 + i * 3 + Math.sin(k * .05 + i) * 2); g.stroke(); } }
      q = g.createLinearGradient(0, fy - h * .1, 0, fy + h * .1); q.addColorStop(0, 'rgba(180,190,210,0)'); q.addColorStop(.5, 'rgba(180,190,210,.12)'); q.addColorStop(1, 'rgba(180,190,210,0)'); g.fillStyle = q; g.fillRect(0, fy - h * .1, w, h * .2);
    }
    var boxes = loc.props.map(function (p) { return { p: p, r: prop(g, p, 0, 0, w, h) }; });
    q = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .75); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    return (SC[key] = { c: c, boxes: boxes });
  }

  // ---------------- game flow ----------------
  function C() { return CASES[S.ci]; }
  function startCase(i) { S.ci = i; S.found = {}; S.seenObj = {}; S.asked = {}; S.hearts = 3; S.intro = 0; S.introT = 0; S.scr = 'intro'; play('nightstart', .6); try { if (BR) BR.platform.sendMessage('level_started', { level: i + 1 }); } catch (e) {} }
  function say(t, kind) { S.msg = t; S.msgT = 0; S.msgKind = kind || ''; }
  function clueCount() { return Object.keys(S.found).length; }
  function tutTip() {
    if (S.ci !== 0 || S.tut >= 4) return null;
    if (S.tut === 0) return 'Tap a place to search it for clues.';
    if (S.tut === 1) return 'Tap anything that looks suspicious.';
    if (S.tut === 2) return 'Clues unlock new questions. Tap a suspect to question them.';
    if (S.tut === 3) return 'When you are sure, tap ACCUSE and show your proof.';
    return null;
  }
  function inspect(objId) {
    var o = C().objects[objId]; S.seenObj[objId] = true; play('page', .7);
    if (o.clue && !S.found[o.clue]) { S.found[o.clue] = true; play('sparkle', .8); say(o.text, 'clue'); if (S.ci === 0 && S.tut === 1) { S.tut = 2; save(); } }
    else say(o.text);
  }
  function hintText() {
    var c = C(), need = c.key.filter(function (k) { return !S.found[k]; });
    if (need.length && need.length === c.key.length) { var k = need[0]; for (var l = 0; l < c.locations.length; l++) for (var p = 0; p < c.locations[l].props.length; p++) { var ob = c.locations[l].props[p].obj; if (ob && c.objects[ob].clue === k) return 'Search the ' + c.locations[l].name + ' carefully.'; } }
    var cul = c.suspects.filter(function (s) { return s.id === c.culprit; })[0], asks = cul.qs.filter(function (q, i) { return (!q.need || S.found[q.need]) && !S.asked[cul.id + i]; });
    if (asks.length) return 'Question ' + cul.name + ' again. Someone is not telling the truth.';
    return 'Look for a story that does not match the clues — then accuse.';
  }
  function accuse(susId, clueId) {
    var c = C();
    if (susId === c.culprit && c.key.indexOf(clueId) >= 0) {
      S.stars = S.hearts; var prev = S.prog.done[c.id] || 0; S.prog.done[c.id] = Math.max(prev, S.stars); S.prog.open = Math.max(S.prog.open, Math.min(CASES.length, S.ci + 2)); if (S.ci === 0) S.tut = 4; save();
      S.scr = 'solved'; S.solveIdx = 0; S.introT = 0; play('win', .9); try { if (BR) BR.platform.sendMessage('level_completed', { level: S.ci + 1 }); } catch (e) {}
    } else {
      S.hearts--; play('fail', .9); S.flash = 1;
      S.wrongLine = susId === c.culprit ? 'Right suspect — but that clue does not prove it. Find stronger evidence.' : 'That person has a solid answer for this. Wrong suspect!';
      if (S.hearts <= 0) { S.scr = 'failed'; try { if (BR) BR.platform.sendMessage('level_failed', { level: S.ci + 1 }); } catch (e) {} } else { S.scr = 'hub'; say(S.wrongLine, 'bad'); }
    }
  }

  // ---------------- input ----------------
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); if (ensureAC() && AC.state === 'suspended' && audible()) { try { AC.resume(); } catch (er) {} } startMusic();
    if (S.scr === 'load' || S.sysPause || S.adOpen) return;
    var p = pt(e);
    for (var i = BTN.length - 1; i >= 0; i--) { var b = BTN[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { press(b.id); return; } }
    if (S.msg && S.msgT > .25) { S.msg = null; return; }
    if (S.scr === 'intro') { advanceIntro(); return; }
    if (S.scr === 'solved') { advanceSolve(); return; }
  });
  function advanceIntro() { var L = C().intro, full = L[S.intro].length; if (S.introT * 55 < full) { S.introT = 99; return; } play('page', .5); S.intro++; S.introT = 0; if (S.intro >= L.length) { S.scr = 'hub'; } }
  function advanceSolve() { var L = C().solve, full = L[S.solveIdx].length; if (S.introT * 55 < full) { S.introT = 99; return; } play('page', .5); S.solveIdx++; S.introT = 0; if (S.solveIdx >= L.length) { S.scr = 'stars'; play('star', .8); } }
  function press(id) {
    if (id === 'snd') { S.snd = !S.snd; applyAudio(); save(); if (S.snd) startMusic(); return; }
    play('click', .55);
    if (id === 'play') { S.scr = 'cases'; return; }
    if (id.indexOf('case') === 0) { var k = +id.slice(4); if (k < S.prog.open) startCase(k); return; }
    if (id === 'home') { interstitial(); S.scr = 'cases'; S.msg = null; return; }
    if (id === 'skipintro') { S.scr = 'hub'; return; }
    if (id.indexOf('loc') === 0) { S.loc = C().locations[+id.slice(3)]; S.scr = 'loc'; play('door', .5); if (S.ci === 0 && S.tut === 0) { S.tut = 1; save(); } return; }
    if (id.indexOf('obj') === 0) { inspect(id.slice(3)); return; }
    if (id.indexOf('sus') === 0) { S.sus = C().suspects[+id.slice(3)]; S.scr = 'talk'; S.line = null; if (S.ci === 0 && S.tut === 2) { S.tut = 3; save(); } return; }
    if (id.indexOf('q') === 0) { var qi = +id.slice(1), q = S.sus.qs[qi]; S.asked[S.sus.id + qi] = true; S.line = q.a; S.lineT = 0; S.lineQ = q.q; play('page', .5); return; }
    if (id === 'back') { S.scr = 'hub'; S.msg = null; return; }
    if (id === 'notes') { S.scr = 'notes'; play('page', .6); return; }
    if (id === 'accuse') { S.scr = 'acc1'; return; }
    if (id.indexOf('pick') === 0) { S.pickSus = C().suspects[+id.slice(4)].id; S.scr = 'acc2'; return; }
    if (id.indexOf('ev') === 0) { accuse(S.pickSus, id.slice(2)); return; }
    if (id === 'hint') { rewarded(function () { say(hintText(), 'hint'); }); return; }
    if (id === 'retry') { interstitial(); startCase(S.ci); S.scr = 'hub'; return; }
    if (id === 'next') { interstitial(); if (S.ci + 1 < CASES.length) startCase(S.ci + 1); else S.scr = 'cases'; return; }
  }

  // ---------------- screens ----------------
  var RAIN = []; for (var ri = 0; ri < 90; ri++) RAIN.push([Math.random(), Math.random(), .6 + Math.random() * .8]);
  function sky(t, storm, manor) {
    cx.fillStyle = lg(0, 0, 0, H, [[0, '#06080f'], [.6, '#141a2a'], [1, '#07080c']]); cx.fillRect(0, 0, W, H);
    var lf = 0, tm = (t + 4000) % 11000; if (storm && tm < 260) lf = (tm < 80 || (tm > 150 && tm < 200)) ? .9 : .25;
    if (lf > 0) { cx.fillStyle = 'rgba(200,210,255,' + (lf * .35) + ')'; cx.fillRect(0, 0, W, H); }
    if (!manor) { cx.strokeStyle = 'rgba(170,190,230,.2)'; cx.lineWidth = 1; RAIN.forEach(function (r) { var x = (r[0] * W + t * .05 * r[2]) % W, y = (r[1] * H + t * .6 * r[2]) % H; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 3, y + 14 * r[2]); cx.stroke(); }); return; }
    var mim = IMG.manor;
    if (ok(mim)) {
      var ms = Math.max(W / mim.naturalWidth, H * .74 / mim.naturalHeight), mw2 = mim.naturalWidth * ms, mh2 = mim.naturalHeight * ms;
      var mgx = W > H ? W * .88 : W * .8, mgy = W > H ? H * .12 : H * .3, mr = Math.min(W, H) * .045, mq = cx.createRadialGradient(mgx, mgy, mr, mgx, mgy, mr * 5); mq.addColorStop(0, 'rgba(200,210,235,.25)'); mq.addColorStop(1, 'rgba(200,210,235,0)'); cx.fillStyle = mq; cx.fillRect(mgx - mr * 5, mgy - mr * 5, mr * 10, mr * 10);
      cx.fillStyle = '#ece8da'; cx.beginPath(); cx.arc(mgx, mgy, mr, 0, 6.29); cx.fill();
      cx.drawImage(mim, (W - mw2) / 2, H - mh2 + mh2 * .04, mw2, mh2);
      if (lf > 0) { cx.fillStyle = 'rgba(200,210,255,' + (lf * .15) + ')'; cx.fillRect(0, 0, W, H); }
      cx.strokeStyle = 'rgba(170,190,230,.28)'; cx.lineWidth = 1;
      RAIN.forEach(function (r) { var x = (r[0] * W + t * .05 * r[2]) % W, y = (r[1] * H + t * .6 * r[2]) % H; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 3, y + 14 * r[2]); cx.stroke(); });
      return;
    }
    // manor silhouette
    var by = H * .62, mw = Math.min(W * .9, H * .9), mx = W / 2 - mw / 2;
    cx.fillStyle = '#05060a'; cx.beginPath(); cx.moveTo(0, H); cx.lineTo(0, by + H * .06); cx.quadraticCurveTo(W * .5, by - H * .04, W, by + H * .08); cx.lineTo(W, H); cx.fill();
    cx.fillStyle = '#0a0c12';
    cx.fillRect(mx + mw * .2, by - mw * .26, mw * .6, mw * .26); cx.beginPath(); cx.moveTo(mx + mw * .17, by - mw * .26); cx.lineTo(mx + mw * .5, by - mw * .42); cx.lineTo(mx + mw * .83, by - mw * .26); cx.fill();
    cx.fillRect(mx + mw * .08, by - mw * .34, mw * .12, mw * .34); cx.beginPath(); cx.moveTo(mx + mw * .06, by - mw * .34); cx.lineTo(mx + mw * .14, by - mw * .46); cx.lineTo(mx + mw * .22, by - mw * .34); cx.fill();
    cx.fillRect(mx + mw * .8, by - mw * .3, mw * .12, mw * .3);
    for (var i = 0; i < 9; i++) { var wx = mx + mw * (.25 + (i % 5) * .11), wy = by - mw * (.2 - Math.floor(i / 5) * .1); var on = (i * 7 + Math.floor(t / 3000)) % 4 !== 0; cx.fillStyle = on ? 'rgba(255,200,110,.85)' : 'rgba(40,40,50,.8)'; cx.fillRect(wx, wy, mw * .04, mw * .06); if (on) { cx.fillStyle = 'rgba(255,190,100,.06)'; cx.beginPath(); cx.arc(wx + mw * .02, wy + mw * .03, mw * .035, 0, 6.29); cx.fill(); cx.fillStyle = 'rgba(40,24,10,.9)'; cx.fillRect(wx + mw * .019, wy, mw * .002 + 1, mw * .06); cx.fillRect(wx, wy + mw * .028, mw * .04, 1.5); } }
    cx.strokeStyle = 'rgba(170,190,230,.28)'; cx.lineWidth = 1;
    RAIN.forEach(function (r) { var x = (r[0] * W + t * .05 * r[2]) % W, y = (r[1] * H + t * .6 * r[2]) % H; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 3, y + 14 * r[2]); cx.stroke(); });
  }
  function header(title, sub) {
    cx.fillStyle = lg(0, 0, 0, 74, [[0, 'rgba(0,0,0,.85)'], [1, 'rgba(0,0,0,0)']]); cx.fillRect(0, 0, W, 74);
    txt(title, W / 2, 26, Math.min(24, U() * 5.2), '#f3ead2', 'center', 700, W - 160, FT, 1);
    if (sub) txt(sub.toUpperCase(), W / 2, 50, 11, '#c9a24a', 'center', 600, W - 160, FU, 2);
  }
  function hearts(x, y) { for (var i = 0; i < 3; i++) icon('heart', x + i * 22, y, 18, i < S.hearts ? '#e0533f' : 'rgba(255,255,255,.15)'); }
  function panel(x, y, w, h) { cx.fillStyle = 'rgba(10,12,18,.86)'; rr(x, y, w, h, 14); cx.fill(); cx.strokeStyle = 'rgba(214,190,130,.3)'; cx.lineWidth = 1; cx.stroke(); }
  function textBox(lines, sz, col, x, y, w, lh, fam) { lines.forEach(function (l, i) { txt(l, x, y + i * lh, sz, col, 'left', 400, w, fam); }); }
  function drawTitle(t) {
    sky(t, true, true);
    var u = U(), ts = Math.min(u * 12, 76);
    cx.save(); cx.shadowColor = 'rgba(255,210,130,.5)'; cx.shadowBlur = 24; txt('WHO DID IT?', W / 2, H * .16, ts, '#f3e4bc', 'center', 700, W - 30, FT, ts * .08); cx.restore();
    txt('MYSTERY FILES', W / 2, H * .16 + ts * .8, Math.min(u * 3.4, 18), '#c9a24a', 'center', 600, W - 40, FU, 5);
    if (S.cover) { var sp = CASES[0].suspects, ps = Math.min(W, H) * .075; cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, H * .66, W, H * .34); sp.forEach(function (p, i) { cx.save(); cx.beginPath(); cx.rect(0, 0, W, H); cx.clip(); portrait(W / 2 + (i - 1) * ps * 3.3, H * .8, ps, p.look, i === 2 ? 'nervous' : ''); cx.restore(); }); cx.fillStyle = 'rgba(240,212,138,.95)'; cx.font = F(ps * 2.2, 700, FT); cx.textAlign = 'center'; cx.fillText('?', W / 2 + ps * 3.3 + ps * 1.5, H * .74); noise(.04); return; }
    var bw = Math.min(280, W * .66); button('play', W / 2 - bw / 2, H * .74, bw, 58, 'PLAY', true, 'glass');
    txt('Search · Question · Accuse', W / 2, H * .74 + 84, 13, 'rgba(230,220,200,.6)', 'center', 600, null, FU, 2);
    button('snd', W - 58, 14, 44, 44, '', false, S.snd && !S.sdkMute ? 'snd' : 'mute');
    noise(.04);
  }
  function caseIcon(i, x, y, s) {
    var cim = IMG['icon_' + ['diamond', 'bread', 'lighthouse'][i]];
    if (ok(cim)) { cx.drawImage(cim, x - s * 1.3, y - s * 1.3, s * 2.6, s * 2.6); return; }
    cx.save(); cx.translate(x, y);
    if (i === 0) { cx.fillStyle = lg(-s, -s, s, s, [[0, '#cfe8ff'], [.5, '#6aa8e8'], [1, '#2a5a9a']]); cx.beginPath(); cx.moveTo(0, s * .8); cx.lineTo(-s * .8, -s * .1); cx.lineTo(-s * .45, -s * .6); cx.lineTo(s * .45, -s * .6); cx.lineTo(s * .8, -s * .1); cx.closePath(); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(-s * .8, -s * .1); cx.lineTo(s * .8, -s * .1); cx.moveTo(-s * .2, -s * .6); cx.lineTo(0, s * .8); cx.lineTo(s * .2, -s * .6); cx.stroke(); }
    else if (i === 1) { cx.fillStyle = '#c98a4a'; cx.beginPath(); cx.ellipse(0, s * .1, s * .85, s * .5, 0, Math.PI, 0); cx.fill(); cx.fillRect(-s * .85, s * .1, s * 1.7, s * .35); cx.strokeStyle = '#7a4a1a'; cx.lineWidth = 2.5; for (var k = -1; k <= 1; k++) { cx.beginPath(); cx.moveTo(k * s * .35 - s * .1, -s * .25); cx.lineTo(k * s * .35 + s * .15, s * .05); cx.stroke(); } }
    else { cx.fillStyle = '#e8e4d8'; cx.beginPath(); cx.moveTo(-s * .3, s * .85); cx.lineTo(-s * .18, -s * .5); cx.lineTo(s * .18, -s * .5); cx.lineTo(s * .3, s * .85); cx.fill(); cx.fillStyle = '#b8362e'; cx.fillRect(-s * .25, s * .2, s * .5, s * .15); cx.fillRect(-s * .22, -s * .15, s * .44, s * .15); cx.fillStyle = '#ffe08a'; cx.fillRect(-s * .22, -s * .75, s * .44, s * .25); cx.fillStyle = 'rgba(255,224,138,.25)'; cx.beginPath(); cx.moveTo(0, -s * .62); cx.lineTo(s * 1.2, -s * 1); cx.lineTo(s * 1.2, -s * .25); cx.fill(); }
    cx.restore();
  }
  function drawCases(t) {
    sky(t, false); cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(0, 0, W, H);
    header('Case Files', 'Choose a case');
    var n = CASES.length, por = W < H * 1.1, cw = por ? Math.min(W - 32, 420) : Math.min((W - 60) / 3, 300), ch = por ? Math.min((H - 140) / 3 - 14, 140) : Math.min(H * .55, 320);
    for (var i = 0; i < n; i++) {
      var x = por ? W / 2 - cw / 2 : W / 2 - (cw * n + 20 * (n - 1)) / 2 + i * (cw + 20), y = por ? 90 + i * (ch + 14) : H * .5 - ch / 2, c = CASES[i], open = i < S.prog.open, st = S.prog.done[c.id] || 0;
      hit('case' + i, x, y, cw, ch); cx.save(); if (!open) cx.globalAlpha = .45;
      cx.fillStyle = lg(0, y, 0, y + ch, [[0, '#e6d6b0'], [1, '#c9b48a']]); rr(x, y, cw, ch, 12); cx.fill();
      cx.fillStyle = '#b89a5a'; rr(x + 14, y - 10, cw * .35, 22, 8); cx.fill(); txt('CASE ' + (i + 1), x + 14 + cw * .175, y + 1, 11, '#3a2a10', 'center', 700, null, FU, 2);
      var is = por ? ch * .32 : cw * .18; caseIcon(i, por ? x + is * 1.2 + 6 : x + cw / 2, por ? y + ch / 2 : y + ch * .3, is);
      var tx = por ? x + is * 2.4 + 12 : x + 16, tw = por ? cw - is * 2.4 - 24 : cw - 32, ty = por ? y + ch * .3 : y + ch * .58;
      wrap(c.title, tw, Math.min(20, ch * .17), FT, 700).forEach(function (l, k) { txt(l, tx, ty + k * 22, Math.min(20, ch * .17), '#2a1a08', 'left', 700, tw, FT); });
      txt(c.place, tx, ty + (por ? 36 : 44), 12, '#5a4220', 'left', 600, tw, FU);
      for (var s = 0; s < 3; s++) icon('star', tx + 9 + s * 22, ty + (por ? 62 : 74), 18, s < st ? '#c9881a' : 'rgba(60,40,10,.25)');
      if (!open) txt('LOCKED', tx, ty + (por ? 62 : 74), 12, '#3a2a10', 'left', 700, null, FU, 2);
      cx.restore();
    }
    button('snd', W - 58, 14, 44, 44, '', false, S.snd && !S.sdkMute ? 'snd' : 'mute');
  }
  function storyScreen(t, dt, lines, idx, title, sub) {
    S.introT += dt; sky(t, true, true); cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(0, 0, W, H);
    header(title, sub);
    var cw = Math.min(560, W - 32), x = (W - cw) / 2, sz = Math.max(17, Math.min(22, U() * 4.6)), full = lines[idx], shown = full.slice(0, Math.floor(S.introT * 55)), L = wrap(full, cw - 48, sz, FT), lh = sz * 1.5, ch = L.length * lh + 60, y = H * .5 - ch / 2;
    cx.fillStyle = 'rgba(232,220,192,.96)'; rr(x, y, cw, ch, 6); cx.fill(); cx.fillStyle = 'rgba(120,80,30,.15)'; cx.fillRect(x, y, cw, 6);
    var cnt = 0; L.forEach(function (l, k) { var part = shown.slice(cnt, cnt + l.length); cnt += l.length + 1; txt(part, x + 24, y + 30 + k * lh + lh * .3, sz, '#2a1a0b', 'left', 400, cw - 48, FT); });
    for (var d = 0; d < lines.length; d++) { cx.fillStyle = d === idx ? '#c9a24a' : 'rgba(255,255,255,.25)'; cx.beginPath(); cx.arc(W / 2 + (d - (lines.length - 1) / 2) * 16, y + ch + 24, 4, 0, 6.29); cx.fill(); }
    if (shown.length >= full.length) txt('TAP TO CONTINUE', W / 2, y + ch + 52, 12, 'rgba(230,220,200,' + (.45 + .3 * Math.sin(t * .005)) + ')', 'center', 600, null, FU, 3);
    noise(.04);
  }
  function locRects() {
    var c = C(), por = W < H, top = 92, bottom = H - 86, n = c.locations.length, rects = [];
    var sh = por ? (bottom - top) * .48 : (bottom - top), lw = por ? W - 24 : W * .58, cols = 2, rows = Math.ceil(n / cols), gw = (lw - 12) / cols, gh = (sh - 12 * (rows - 1) - 30) / rows;
    for (var i = 0; i < n; i++) rects.push([12 + (i % cols) * (gw + 12), top + 28 + Math.floor(i / cols) * (gh + 12), gw, gh]);
    var sx = por ? 12 : 12 + lw + 16, sy = por ? top + sh + 16 : top, sw = por ? W - 24 : W - sx - 12, shh = por ? bottom - sy : sh;
    return { locs: rects, sus: [sx, sy, sw, shh], por: por };
  }
  function drawHub(t) {
    var c = C(); sky(t, false); cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(0, 0, W, H);
    header(c.title, c.place); hearts(18, 30);
    var R = locRects();
    txt('PLACES', R.locs[0][0], R.locs[0][1] - 14, 11, '#c9a24a', 'left', 700, null, FU, 3);
    c.locations.forEach(function (l, i) {
      var r = R.locs[i], sc = scene(l, Math.round(r[2]), Math.round(r[3])); hit('loc' + i, r[0], r[1], r[2], r[3]);
      cx.save(); rr(r[0], r[1], r[2], r[3], 12); cx.clip(); cx.drawImage(sc.c, r[0], r[1], r[2], r[3]);
      cx.fillStyle = lg(0, r[1] + r[3] * .55, 0, r[1] + r[3], [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.85)']]); cx.fillRect(r[0], r[1], r[2], r[3]); cx.restore();
      cx.strokeStyle = 'rgba(214,190,130,.45)'; rr(r[0], r[1], r[2], r[3], 12); cx.stroke();
      txt(l.name, r[0] + 12, r[1] + r[3] - 16, Math.min(17, r[3] * .14), '#fff', 'left', 600, r[2] - 50, FU);
      var tot = 0, seen = 0; l.props.forEach(function (p) { if (p.obj) { tot++; if (S.seenObj[p.obj]) seen++; } });
      txt(seen + '/' + tot, r[0] + r[2] - 12, r[1] + r[3] - 16, 12, seen === tot ? '#9be27a' : '#c9a24a', 'right', 700);
    });
    var s = R.sus; txt('SUSPECTS', s[0], s[1] + 6, 11, '#c9a24a', 'left', 700, null, FU, 3);
    var n = c.suspects.length, cw = (s[2] - 12 * (n - 1)) / n, chh = Math.min(s[3] - 24, R.por ? 9999 : 260);
    c.suspects.forEach(function (sp, i) {
      var x = s[0] + i * (cw + 12), y = s[1] + 20; hit('sus' + i, x, y, cw, chh); panel(x, y, cw, chh);
      cx.save(); rr(x, y, cw, chh, 14); cx.clip(); var hs = Math.min(cw * .22, chh * .2); portrait(x + cw / 2, y + chh * .36, hs, sp.look, ''); cx.restore();
      cx.fillStyle = lg(0, y + chh * .6, 0, y + chh, [[0, 'rgba(10,12,18,0)'], [1, 'rgba(10,12,18,.95)']]); cx.fillRect(x, y + chh * .6, cw, chh * .4);
      txt(sp.name, x + cw / 2, y + chh - 32, Math.min(15, cw * .12), '#fff', 'center', 600, cw - 10);
      txt(sp.role, x + cw / 2, y + chh - 14, Math.min(11, cw * .09), '#bdb5a0', 'center', 400, cw - 10);
      var newQ = sp.qs.some(function (q, k) { return (!q.need || S.found[q.need]) && !S.asked[sp.id + k]; }); if (newQ) { cx.fillStyle = '#e0b84a'; cx.beginPath(); cx.arc(x + cw - 14, y + 14, 6, 0, 6.29); cx.fill(); }
    });
    var bh = 52, gap = 10, nb = S.rewardedOk ? 3 : 2, bw = Math.min(200, (W - 24 - gap * (nb - 1)) / nb), bx = W / 2 - (bw * nb + gap * (nb - 1)) / 2, by = H - bh - 14;
    button('notes', bx, by, bw, bh, 'NOTES ' + clueCount(), false, 'book');
    button('accuse', bx + bw + gap, by, bw, bh, 'ACCUSE', true, 'gavel');
    if (S.rewardedOk) button('hint', bx + 2 * (bw + gap), by, bw, bh, W < 420 ? 'HINT' : 'AD: HINT', false, 'ad');
    button('home', W - 58, 14, 44, 44, '', false, 'back');
    var tip = tutTip(); if (tip && !S.msg) tipBox(tip, S.tut === 0 ? R.locs[0] : S.tut === 2 ? [s[0], s[1] + 20, cw, chh] : S.tut === 3 ? [bx + bw + gap, by, bw, bh] : null, t);
  }
  function tipBox(tip, target, t) {
    var w = Math.min(W - 30, 420), lines = wrap(tip, w - 30, 15, FU, 600), h = lines.length * 20 + 22, y = target && target[1] > H / 2 ? target[1] - h - 18 : (target ? target[1] + target[3] + 14 : H * .4), x = W / 2 - w / 2;
    if (y + h > H - 80 && target) y = target[1] - h - 18; y = Math.max(80, Math.min(H - h - 80, y));
    if (target) { var a = .5 + .5 * Math.sin(t * .008); cx.strokeStyle = 'rgba(255,214,120,' + (.5 + a * .5) + ')'; cx.lineWidth = 3; rr(target[0] - 4, target[1] - 4, target[2] + 8, target[3] + 8, 14); cx.stroke(); }
    cx.fillStyle = '#f0d48a'; rr(x, y, w, h, 12); cx.fill(); lines.forEach(function (l, i) { txt(l, W / 2, y + 21 + i * 20, 15, '#1a1206', 'center', 600, w - 20); });
  }
  function drawLoc(t) {
    var l = S.loc, por = W < H, sw = W, sh = por ? H * .62 : H - 70, sc = scene(l, Math.round(sw), Math.round(sh));
    cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); cx.drawImage(sc.c, 0, 0, sw, sh);
    sc.boxes.forEach(function (b) { if (!b.p.obj) return; var r = b.r, seen = S.seenObj[b.p.obj]; hit('obj' + b.p.obj, r[0] - 6, r[1] - 6, r[2] + 12, r[3] + 12);
      if (!seen) { var a = .35 + .35 * Math.sin(t * .006 + r[0]); cx.fillStyle = 'rgba(255,230,160,' + a + ')'; var sx = r[0] + r[2] * .5, sy = r[1] + r[3] * .35, ss = 7; cx.beginPath(); cx.moveTo(sx, sy - ss * 1.6); cx.lineTo(sx + ss * .4, sy - ss * .4); cx.lineTo(sx + ss * 1.6, sy); cx.lineTo(sx + ss * .4, sy + ss * .4); cx.lineTo(sx, sy + ss * 1.6); cx.lineTo(sx - ss * .4, sy + ss * .4); cx.lineTo(sx - ss * 1.6, sy); cx.lineTo(sx - ss * .4, sy - ss * .4); cx.closePath(); cx.fill(); } });
    header(l.name, C().title);
    var py = sh + 10, ph = H - py - 76;
    if (ph > 50) { panel(12, py, W - 24, ph); var tot = 0, seen = 0; l.props.forEach(function (p) { if (p.obj) { tot++; if (S.seenObj[p.obj]) seen++; } }); txt('Searched ' + seen + ' of ' + tot + ' spots · Clues found: ' + clueCount(), W / 2, py + ph / 2, 14, '#d8ccb0', 'center', 600, W - 50); }
    button('back', 12, H - 64, Math.min(180, W * .4), 52, 'BACK', false, 'back');
    button('notes', W - 12 - Math.min(180, W * .4), H - 64, Math.min(180, W * .4), 52, 'NOTES ' + clueCount(), false, 'book');
    var tip = tutTip(); if (tip && S.tut === 1 && !S.msg) { var b0 = sc.boxes.filter(function (b) { return b.p.obj && !S.seenObj[b.p.obj]; })[0]; tipBox(tip, b0 ? b0.r : null, t); }
  }
  function drawTalk(t, dt) {
    var sp = S.sus, por = W < H; sky(t, false); cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(0, 0, W, H);
    header(sp.name, sp.role);
    var ps = por ? Math.min(W * .14, H * .07) : Math.min(H * .1, W * .07), pcx = por ? W / 2 : W * .25, pcy = por ? 120 + ps * 1.2 : H * .42;
    cx.fillStyle = rg(pcx, pcy, ps, pcx, pcy, ps * 4, [[0, 'rgba(255,214,150,.18)'], [1, 'rgba(0,0,0,0)']]); cx.fillRect(0, 0, W, H);
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, por ? pcy + ps * 2.6 : H); cx.clip(); portrait(pcx, pcy, ps, sp.look, S.line && /\.\.\.|!/.test(S.line) ? 'nervous' : ''); cx.restore();
    var ax = por ? 12 : W * .48, aw = por ? W - 24 : W * .5 - 12, ay = por ? pcy + ps * 2.7 : 90;
    S.lineT += dt;
    var lh = 22, sz = 16, y = ay;
    if (S.line) { var L = wrap('"' + S.line + '"', aw - 30, sz + 1, FT), bh = L.length * 24 + 46; panel(ax, y, aw, bh); txt(S.lineQ, ax + 15, y + 16, 12, '#c9a24a', 'left', 600, aw - 30); L.forEach(function (l, i) { txt(l, ax + 15, y + 38 + i * 24, sz + 1, '#f3ead2', 'left', 400, aw - 30, FT); }); y += bh + 12; }
    else { panel(ax, y, aw, 50); txt('What do you want to ask?', ax + 15, y + 25, 15, '#bdb5a0', 'left', 400, aw - 30, FT); y += 62; }
    sp.qs.forEach(function (q, i) {
      var ok = !q.need || S.found[q.need], asked = S.asked[sp.id + i], L = wrap(ok ? q.q : 'Find a clue to unlock this question.', aw - 50, 15, FU, 600), qh = Math.max(46, L.length * 20 + 20);
      if (y + qh > H - 80) return;
      if (ok) hit('q' + i, ax, y, aw, qh);
      cx.fillStyle = ok ? (asked ? 'rgba(30,32,40,.8)' : 'rgba(60,48,24,.9)') : 'rgba(20,20,24,.6)'; rr(ax, y, aw, qh, 10); cx.fill(); cx.strokeStyle = ok && !asked ? 'rgba(240,212,138,.7)' : 'rgba(255,255,255,.1)'; cx.stroke();
      L.forEach(function (l, k) { txt(l, ax + 38, y + qh / 2 - (L.length - 1) * 10 + k * 20, 15, ok ? (asked ? '#9a9488' : '#f3e6c4') : '#6a665e', 'left', 600, aw - 50); });
      txt(ok ? (asked ? '✓' : '?') : '🔒'.length ? '•' : '', ax + 18, y + qh / 2, 16, ok ? '#c9a24a' : '#555', 'center', 700);
      y += qh + 8;
    });
    button('back', 12, H - 64, Math.min(200, W * .45), 52, 'BACK', false, 'back');
  }
  function drawNotes(t) {
    var c = C(); sky(t, false); cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(0, 0, W, H); header('Notebook', c.title);
    var cw = Math.min(560, W - 24), x = (W - cw) / 2, y = 90, keys = Object.keys(c.clues);
    cx.fillStyle = 'rgba(232,220,192,.96)'; var h = Math.min(H - 180, keys.length * 52 + 60); rr(x, y, cw, h, 6); cx.fill();
    txt('CLUES FOUND: ' + clueCount() + ' / ' + keys.length, x + 20, y + 26, 12, '#7a5a2a', 'left', 700, null, FU, 2);
    keys.forEach(function (k, i) { var yy = y + 58 + i * 52; if (yy > y + h - 20) return; var f = S.found[k]; cx.fillStyle = f ? '#c9a24a' : 'rgba(0,0,0,.15)'; cx.beginPath(); cx.arc(x + 30, yy, 9, 0, 6.29); cx.fill(); txt(f ? c.clues[k] : '???', x + 50, yy, 17, f ? '#2a1a0b' : 'rgba(42,26,11,.35)', 'left', 400, cw - 70, FT); cx.strokeStyle = 'rgba(120,80,30,.2)'; cx.beginPath(); cx.moveTo(x + 20, yy + 26); cx.lineTo(x + cw - 20, yy + 26); cx.stroke(); });
    button('back', W / 2 - 100, H - 70, 200, 52, 'BACK', false, 'back');
  }
  function drawAcc1(t) {
    var c = C(); sky(t, false); cx.fillStyle = 'rgba(40,0,0,.6)'; cx.fillRect(0, 0, W, H); header('Who did it?', 'Choose the culprit'); hearts(18, 30);
    var n = c.suspects.length, por = W < H, cw = por ? W - 24 : Math.min(260, (W - 60) / n), ch = por ? Math.min((H - 190) / n - 10, 150) : Math.min(H * .55, 340);
    c.suspects.forEach(function (sp, i) { var x = por ? 12 : W / 2 - (cw * n + 20 * (n - 1)) / 2 + i * (cw + 20), y = por ? 90 + i * (ch + 10) : H * .5 - ch / 2; hit('pick' + i, x, y, cw, ch); panel(x, y, cw, ch);
      cx.save(); rr(x, y, cw, ch, 14); cx.clip(); var hs = por ? ch * .2 : cw * .18; portrait(por ? x + hs * 2 : x + cw / 2, por ? y + ch * .42 : y + ch * .36, hs, sp.look, ''); cx.restore();
      txt(sp.name, por ? x + hs * 4.2 : x + cw / 2, por ? y + ch / 2 - 10 : y + ch - 40, 18, '#fff', por ? 'left' : 'center', 600, cw - 20); txt(sp.role, por ? x + hs * 4.2 : x + cw / 2, por ? y + ch / 2 + 14 : y + ch - 18, 12, '#bdb5a0', por ? 'left' : 'center', 400, cw - 20); });
    button('back', W / 2 - 100, H - 66, 200, 52, 'BACK', false, 'back');
  }
  function drawAcc2(t) {
    var c = C(), sp = c.suspects.filter(function (s) { return s.id === S.pickSus; })[0]; sky(t, false); cx.fillStyle = 'rgba(40,0,0,.6)'; cx.fillRect(0, 0, W, H); header('Show your proof', 'Against ' + sp.name); hearts(18, 30);
    var keys = Object.keys(c.clues).filter(function (k) { return S.found[k]; }), cw = Math.min(560, W - 24), x = (W - cw) / 2, y = 96;
    if (!keys.length) { panel(x, y, cw, 70); txt('You have no clues yet. Search the places first.', W / 2, y + 35, 15, '#d8ccb0', 'center', 400, cw - 20, FT); }
    keys.forEach(function (k, i) { var yy = y + i * 62; hit('ev' + k, x, yy, cw, 54); cx.fillStyle = 'rgba(232,220,192,.95)'; rr(x, yy, cw, 54, 10); cx.fill(); txt(c.clues[k], x + 20, yy + 27, 17, '#2a1a0b', 'left', 600, cw - 40, FT); });
    button('back', W / 2 - 100, H - 66, 200, 52, 'BACK', false, 'back');
  }
  function drawFailed(t) { sky(t, true, true); cx.fillStyle = 'rgba(30,0,0,.7)'; cx.fillRect(0, 0, W, H); txt('The culprit escaped', W / 2, H * .36, Math.min(U() * 8, 44), '#f0e2c4', 'center', 700, W - 30, FT); txt('Too many wrong accusations. Try the case again.', W / 2, H * .36 + 46, 15, '#bdb5a0', 'center', 400, W - 40, FT); var bw = Math.min(260, W * .66); button('retry', W / 2 - bw / 2, H * .56, bw, 56, 'TRY AGAIN', true, 'play'); button('home', W / 2 - bw / 2, H * .56 + 68, bw, 48, 'CASE FILES', false, 'back'); }
  function drawStars(t) {
    sky(t, false); cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(0, 0, W, H);
    cx.save(); cx.shadowColor = 'rgba(255,200,120,.6)'; cx.shadowBlur = 24; txt('CASE CLOSED', W / 2, H * .3, Math.min(U() * 10, 56), '#f3e4bc', 'center', 700, W - 30, FT, 3); cx.restore();
    txt(C().title, W / 2, H * .3 + 46, 16, '#c9a24a', 'center', 600, W - 40, FU, 2);
    for (var i = 0; i < 3; i++) { var on = i < S.stars, sc = on ? 1 + .06 * Math.sin(t * .006 + i) : 1; icon('star', W / 2 + (i - 1) * 64, H * .48, 52 * sc, on ? '#f0c040' : 'rgba(255,255,255,.12)'); }
    var bw = Math.min(260, W * .66), last = S.ci + 1 >= CASES.length; button('next', W / 2 - bw / 2, H * .62, bw, 56, last ? 'ALL CASES' : 'NEXT CASE', true, 'play'); button('home', W / 2 - bw / 2, H * .62 + 68, bw, 48, 'CASE FILES', false, 'back');
  }
  function drawMsg(t, dt) {
    if (!S.msg) return; S.msgT += dt;
    var w = Math.min(W - 24, 560), lines = wrap(S.msg, w - 40, 17, FT), h = lines.length * 25 + (S.msgKind ? 70 : 46), x = W / 2 - w / 2, y = H - h - 84;
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, 0, W, H);
    cx.fillStyle = 'rgba(232,220,192,.97)'; rr(x, y, w, h, 12); cx.fill();
    var ty = y + 24;
    if (S.msgKind === 'clue') { txt('NEW CLUE ADDED TO NOTES', x + 20, ty, 12, '#8a6a1a', 'left', 700, null, FU, 2); ty += 26; }
    if (S.msgKind === 'hint') { txt('HINT', x + 20, ty, 12, '#2a6a8a', 'left', 700, null, FU, 2); ty += 26; }
    if (S.msgKind === 'bad') { txt('WRONG ACCUSATION · −1 HEART', x + 20, ty, 12, '#a02a22', 'left', 700, null, FU, 2); ty += 26; }
    lines.forEach(function (l, i) { txt(l, x + 20, ty + i * 25, 17, '#2a1a0b', 'left', 400, w - 40, FT); });
    txt('Tap to close', x + w - 16, y + h - 14, 11, 'rgba(42,26,11,.5)', 'right', 600);
  }
  function drawPaused() { BTN = []; cx.fillStyle = 'rgba(0,0,0,.72)'; cx.fillRect(0, 0, W, H); var r = Math.min(46, W * .1); cx.fillStyle = '#efe4c8'; rr(W / 2 - r * .6, H / 2 - r, r * .4, r * 2, 6); cx.fill(); rr(W / 2 + r * .2, H / 2 - r, r * .4, r * 2, 6); cx.fill(); }
  function drawLoad(p) { cx.fillStyle = '#06080f'; cx.fillRect(0, 0, W, H); txt('WHO DID IT?', W / 2, H * .44, Math.min(44, W * .09), '#f3e4bc', 'center', 700, null, FT, 4); var bw = Math.min(240, W * .6); cx.fillStyle = 'rgba(255,255,255,.1)'; rr((W - bw) / 2, H * .53, bw, 4, 2); cx.fill(); cx.fillStyle = '#c9a24a'; rr((W - bw) / 2, H * .53, Math.max(4, bw * p), 4, 2); cx.fill(); }

  var last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (S.sysPause || S.adOpen || window.__myFreeze) dt = 0;
    S.gt += dt * 1000; var gt = S.gt; BTN = [];
    switch (S.scr) {
      case 'title': drawTitle(gt); break; case 'cases': drawCases(gt); break;
      case 'intro': storyScreen(gt, dt, C().intro, S.intro, C().title, C().time); if (S.ci === 0) {} button('skipintro', W - 92, H - 58, 80, 40, 'SKIP'); break;
      case 'hub': drawHub(gt); break; case 'loc': drawLoc(gt); break; case 'talk': drawTalk(gt, dt); break; case 'notes': drawNotes(gt); break;
      case 'acc1': drawAcc1(gt); break; case 'acc2': drawAcc2(gt); break; case 'failed': drawFailed(gt); break;
      case 'solved': storyScreen(gt, dt, C().solve, S.solveIdx, 'Case Solved', C().title); break; case 'stars': drawStars(gt); break;
    }
    if (S.msg && S.scr !== 'title') { var keep = BTN; BTN = []; drawMsg(gt, dt); }
    if (S.flash > 0) { cx.fillStyle = 'rgba(200,30,20,' + (S.flash * .35) + ')'; cx.fillRect(0, 0, W, H); S.flash = Math.max(0, S.flash - dt * 2); }
    if (S.sysPause) drawPaused();
  }

  async function boot() {
    BR = window.bridge || null;
    if (BR) { try { await BR.initialize(); } catch (e) { BR = null; } }
    resize();
    var st = [null, null, null];
    if (BR) {
      try { S.sdkMute = BR.platform.isAudioEnabled === false; BR.platform.on('audio_state_changed', function (on) { S.sdkMute = !on; applyAudio(); }); } catch (e) {}
      try { BR.platform.on('pause_state_changed', function (p) { S.sysPause = !!p; applyAudio(); }); } catch (e) {}
      try { BR.advertisement.on('interstitial_state_changed', function (s) { if (s === 'opened') { S.adOpen = true; applyAudio(); } else if (s === 'closed' || s === 'failed') { S.adOpen = false; applyAudio(); } }); } catch (e) {}
      try { BR.advertisement.on('rewarded_state_changed', function (s) { if (s === 'opened') { S.adOpen = true; applyAudio(); } else if (s === 'rewarded') { var cb = rewardCb; rewardCb = null; if (cb) cb(); } else if (s === 'closed' || s === 'failed') { S.adOpen = false; rewardCb = null; applyAudio(); } }); } catch (e) {}
      try { S.rewardedOk = BR.advertisement.isRewardedSupported !== false; } catch (e) {}
      try { st = await BR.storage.get(['prog', 'snd', 'tut']); } catch (e) {}
    } else S.rewardedOk = true;
    if (!Array.isArray(st)) st = st && typeof st === 'object' ? [st.prog, st.snd, st.tut] : [null, null, null];
    try { var pr = st[0]; if (typeof pr === 'string') pr = JSON.parse(pr); if (pr && pr.done) S.prog = { done: pr.done, open: Math.max(1, Math.min(CASES.length, pr.open | 0)) }; } catch (e) {}
    S.snd = String(st[1]) !== '0' && st[1] !== false; S.tut = +(st[2] || 0) || 0;
    drawLoad(0);
    try { var ff = [['MYSerif', 'fonts/cardo-b.woff', '700'], ['MYSerif', 'fonts/cardo-r.woff', '400'], ['MYSans', 'fonts/fira-sb.woff', '600'], ['MYSans', 'fonts/fira-sb.woff', '400']]; await Promise.all(ff.map(function (f) { var fo = new FontFace(f[0], 'url(' + f[1] + ')', { weight: f[2] }); return fo.load().then(function (x) { document.fonts.add(x); }).catch(function () {}); })); } catch (e) {}
    await loadAudio(function (p) { drawLoad(p); try { if (BR) BR.setGameLoadingProgress(Math.round(p * 100)); } catch (e) {} });
    applyAudio(); S.scr = 'title';
    requestAnimationFrame(function (t) { frame(t); requestAnimationFrame(function () { try { if (BR) BR.platform.sendMessage('game_ready'); } catch (e) {} }); });
  }
  boot();
})();
