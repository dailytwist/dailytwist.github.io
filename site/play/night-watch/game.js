/* Night Watch: The Still Museum — original game by ReadyKit.
   Audio: Kenney.nl "RPG Audio", "Interface Sounds", "Music Jingles" (CC0); "Insistent" by yd / OpenGameArt (CC0).
   Fonts: Cardo and Fira Sans, SIL Open Font License 1.1 (see fonts/). */
(function () {
  'use strict';
  var BR = null, cv = document.getElementById('c'), cx = cv.getContext('2d'), W = 0, H = 0, DPR = 1;
  var LANG = window.NW_LANG, T = LANG.en;
  var HOUR = 45, HOURS = 6, NN = 5;
  var AI = { interval: [8.5, 7, 6, 5.2, 4.5], chance: [.42, .52, .62, .7, .78], grace: [6, 4.6, 3.8, 3.1, 2.6], drain: [1, 1.15, 1.3, 1.45, 1.6] };
  var NEXT = { 0: [1, 2], 1: [3, 2], 2: [4, 1], 3: [5], 4: [6] };
  var S = { scr: 'load', prog: { n: 1, done: false }, snd: true, sdkMute: false, sysPause: false, adOpen: false, hidden: false, rewardedOk: false,
    night: 1, time: 0, power: 100, lights: [false, false, false, false, false], view: 'office', cam: 0, flash: { L: 0, R: 0 }, her: null, out: false,
    hint: -1, hintT: 0, adUsed: false, scareT: 0, msgT: 0, noteIdx: 0, staticT: 0, shake: 0, flick: 0, creakT: 8, gt: 0, px: 0, pxS: 0, paySup: false, cat: {}, buying: false };
  var XL = { en: ['UNLOCK ALL NIGHTS', '+40% POWER'], es: ['DESBLOQUEAR NOCHES', '+40% ENERGÍA'], fr: ['DÉBLOQUER LES NUITS', '+40% ÉNERGIE'], pt: ['DESBLOQUEAR NOITES', '+40% ENERGIA'], de: ['ALLE NÄCHTE FREI', '+40% STROM'], ru: ['ОТКРЫТЬ ВСЕ НОЧИ', '+40% ЭНЕРГИИ'], tr: ['TÜM GECELERİ AÇ', '+%40 GÜÇ'], ar: ['افتح كل الليالي', '+40% طاقة'] };
  function xl(i) { var l = 'en'; for (var k in LANG) if (LANG[k] === T) l = k; return (XL[l] || XL.en)[i]; }

  // ---------------- audio (recorded files) ----------------
  var AC = null, master, sfx, mus, BUF = {}, musSrc = null;
  var SND = ['step1', 'step2', 'step3', 'creak1', 'creak2', 'door', 'switch', 'click', 'page', 'static', 'nopower', 'scare', 'dawn', 'nightstart', 'music'];
  function audible() { return S.snd && !S.sdkMute && !S.adOpen && !S.hidden && !S.sysPause && !S.buying; }
  function ensureAC() { if (AC) return AC; try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); sfx = AC.createGain(); sfx.connect(master); mus = AC.createGain(); mus.gain.value = .55; mus.connect(master); } catch (e) { AC = null; } return AC; }
  function loadAudio(prog) {
    ensureAC(); var d = 0;
    return Promise.all(SND.map(function (n) {
      return fetch('audio/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (res) { if (!AC) return res(); AC.decodeAudioData(ab, function (b) { BUF[n] = b; res(); }, function () { res(); }); }); }).catch(function () {}).then(function () { d++; prog(d / SND.length); });
    }));
  }
  function applyAudio() { if (!AC) return; var on = audible(); try { master.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, .03); } catch (e) { master.gain.value = on ? 1 : 0; } try { if (on && AC.state === 'suspended') AC.resume(); else if (!on && AC.state === 'running') AC.suspend(); } catch (e) {} }
  function startMusic() { if (musSrc || !BUF.music || !AC) return; try { musSrc = AC.createBufferSource(); musSrc.buffer = BUF.music; musSrc.loop = true; musSrc.connect(mus); musSrc.start(0); } catch (e) { musSrc = null; } }
  function play(n, vol, rate, pan, delay) {
    if (!audible() || !AC || !BUF[n]) return;
    try { var s = AC.createBufferSource(), g = AC.createGain(), node = g; s.buffer = BUF[n]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 1 : vol; s.connect(g);
      if (pan && AC.createStereoPanner) { var p = AC.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); node = p; }
      node.connect(sfx); s.start(AC.currentTime + (delay || 0)); } catch (e) {}
  }
  function steps(n, vol, pan, rate) { for (var i = 0; i < n; i++) play('step' + (1 + i % 3), vol, (rate || .9) + Math.random() * .08, pan, i * .38); }
  document.addEventListener('visibilitychange', function () { S.hidden = document.hidden; applyAudio(); });

  function save() { if (!BR) return; try { BR.storage.set(['prog', 'snd'], [JSON.stringify(S.prog), S.snd ? '1' : '0']); } catch (e) {} }
  function interstitial() { if (BR) { try { BR.advertisement.showInterstitial(); } catch (e) {} } }
  var rewardCb = null;
  function unlockAll() { S.prog.all = true; S.prog.n = NN; save(); }
  function cellVisible() { return S.paySup && !S.buying && (S.prog.bank > 0 || S.cat.power_pack) && S.power < 55; }
  function buy(id, grant) {
    if (!BR || !S.paySup || S.buying) return; S.buying = true; applyAudio();
    BR.payments.purchase(id).then(function () { S.buying = false; applyAudio(); grant(); if (id === 'power_pack') { try { BR.payments.consumePurchase(id).catch(function () {}); } catch (e) {} } save(); })
      .catch(function () { S.buying = false; applyAudio(); });
  }
  function addPower(v) { S.power = Math.min(100, S.power + v); if (S.out && S.power > 0) S.out = false; }
  function rewarded(cb) { if (!BR) { cb(); return; } rewardCb = cb; try { BR.advertisement.showRewarded(); } catch (e) { rewardCb = null; } }


  // ---------------- helpers ----------------
  var ART = window.NWART, OFF = null, ROOMS = {}, HALL = null, L = {};
  var FT = '"NWSerif",Georgia,"Times New Roman",serif', FU = '"NWSans","Segoe UI",Roboto,Arial,sans-serif';
  function resize() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0); ART.setDPR(DPR); OFF = null; ROOMS = {}; HALL = null; }
  window.addEventListener('resize', resize);
  var U = function () { return Math.min(W, H) / 100; };
  function F(sz, wt, fam) { return (wt || 700) + ' ' + Math.round(sz) + 'px ' + (fam || FU); }
  function txt(t, x, y, sz, col, al, wt, mw, fam, ls) { cx.font = F(sz, wt, fam); cx.fillStyle = col; cx.textAlign = al || 'center'; cx.textBaseline = 'middle'; if (ls && 'letterSpacing' in cx) cx.letterSpacing = ls + 'px'; cx.fillText(t, x, y, mw || W - 20); if (ls && 'letterSpacing' in cx) cx.letterSpacing = '0px'; }
  function wrap(t, maxW, sz, fam) { cx.font = F(sz, 400, fam); var words = t.split(' '), lines = [], line = ''; words.forEach(function (w) { var tt = line ? line + ' ' + w : w; if (cx.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }); if (line) lines.push(line); return lines; }
  function rr(x, y, w, h, r) { ART.rr(cx, x, y, w, h, r); }
  function lg(x0, y0, x1, y1, a, b) { return ART.lg(cx, x0, y0, x1, y1, [[0, a], [1, b]]); }
  function noise(x, y, w, h, a) { ART.noise(cx, x, y, w, h, a); }
  function icon(n, x, y, s, col) {
    cx.save(); cx.translate(x, y); cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = Math.max(1.5, s * .11); cx.lineCap = 'round'; cx.lineJoin = 'round';
    if (n === 'torch') { cx.beginPath(); cx.moveTo(-s * .5, -s * .14); cx.lineTo(s * .05, -s * .14); cx.lineTo(s * .22, -s * .3); cx.lineTo(s * .22, s * .3); cx.lineTo(s * .05, s * .14); cx.lineTo(-s * .5, s * .14); cx.closePath(); cx.stroke(); cx.beginPath(); cx.moveTo(s * .34, -s * .28); cx.lineTo(s * .52, -s * .42); cx.moveTo(s * .36, 0); cx.lineTo(s * .58, 0); cx.moveTo(s * .34, s * .28); cx.lineTo(s * .52, s * .42); cx.stroke(); }
    else if (n === 'cam') { rr(-s * .5, -s * .3, s * .7, s * .6, s * .1); cx.stroke(); cx.beginPath(); cx.moveTo(s * .22, -s * .12); cx.lineTo(s * .52, -s * .3); cx.lineTo(s * .52, s * .3); cx.lineTo(s * .22, s * .12); cx.stroke(); cx.beginPath(); cx.arc(-s * .3, -s * .1, s * .06, 0, 6.29); cx.fill(); }
    else if (n === 'back') { cx.beginPath(); cx.moveTo(s * .1, -s * .35); cx.lineTo(-s * .3, 0); cx.lineTo(s * .1, s * .35); cx.moveTo(-s * .28, 0); cx.lineTo(s * .45, 0); cx.stroke(); }
    else if (n === 'bulb') { cx.beginPath(); cx.arc(0, -s * .1, s * .3, Math.PI * .8, Math.PI * 2.2); cx.lineTo(s * .12, s * .32); cx.lineTo(-s * .12, s * .32); cx.closePath(); cx.stroke(); cx.beginPath(); cx.moveTo(-s * .12, s * .44); cx.lineTo(s * .12, s * .44); cx.stroke(); }
    else if (n === 'play') { cx.beginPath(); cx.moveTo(-s * .25, -s * .35); cx.lineTo(s * .38, 0); cx.lineTo(-s * .25, s * .35); cx.closePath(); cx.fill(); }
    else if (n === 'ad') { rr(-s * .5, -s * .34, s, s * .68, s * .12); cx.stroke(); cx.beginPath(); cx.moveTo(-s * .12, -s * .17); cx.lineTo(s * .2, 0); cx.lineTo(-s * .12, s * .17); cx.closePath(); cx.fill(); }
    else if (n === 'snd' || n === 'mute') { cx.beginPath(); cx.moveTo(-s * .45, -s * .15); cx.lineTo(-s * .2, -s * .15); cx.lineTo(s * .08, -s * .4); cx.lineTo(s * .08, s * .4); cx.lineTo(-s * .2, s * .15); cx.lineTo(-s * .45, s * .15); cx.closePath(); cx.fill();
      cx.beginPath(); if (n === 'snd') { cx.arc(s * .1, 0, s * .25, -.8, .8); cx.moveTo(s * .3, -s * .32); cx.arc(s * .1, 0, s * .42, -.8, .8); } else { cx.moveTo(s * .22, -s * .18); cx.lineTo(s * .5, s * .18); cx.moveTo(s * .5, -s * .18); cx.lineTo(s * .22, s * .18); } cx.stroke(); }
    cx.restore();
  }
  var BTN = [];
  function button(id, x, y, w, h, label, active, ic, primary) {
    BTN.push({ id: id, x: x, y: y, w: w, h: h });
    cx.save();
    if (active || primary) { cx.fillStyle = lg(0, y, 0, y + h, '#f0d48a', '#b8913e'); rr(x, y, w, h, h * .28); cx.fill(); cx.strokeStyle = 'rgba(255,246,214,.8)'; cx.lineWidth = 1; cx.stroke(); }
    else { cx.fillStyle = 'rgba(10,12,16,.74)'; rr(x, y, w, h, h * .28); cx.fill(); cx.strokeStyle = 'rgba(214,190,130,.38)'; cx.lineWidth = 1; cx.stroke(); cx.fillStyle = 'rgba(255,255,255,.04)'; rr(x + 1, y + 1, w - 2, h * .45, h * .26); cx.fill(); }
    var col = (active || primary) ? '#1a1206' : '#efe4c8', fs = Math.min(h * .3, 17), lab = label || '';
    cx.font = F(fs, 600); var tw = lab ? Math.min(cx.measureText(lab).width + (('letterSpacing' in cx) ? lab.length * 1.2 : 0), w - (ic ? h * .9 : 12)) : 0, is = h * .42, gap = lab && ic ? h * .2 : 0, tot = (ic ? is : 0) + gap + tw, sx = x + w / 2 - tot / 2;
    if (ic) icon(ic, sx + is / 2, y + h / 2, is, col);
    if (lab) txt(lab, sx + (ic ? is + gap : 0), y + h / 2 + 1, fs, col, 'left', 600, w - (ic ? h * .9 : 12), FU, 1.2);
    cx.restore();
  }

  // ---------------- layout + caches ----------------
  function layout() {
    var por = W < H * 1.05; L.por = por; L.m = Math.round(W * .035); L.k = Math.min(W, H * 1.7) / 1000;
    L.fy = H * (por ? .6 : .7); L.ws = L.fy - H * (por ? .12 : .17);
    var dw = W * (por ? .27 : .18); L.dw = dw; L.dy = H * (por ? .25 : .16);
    var mx = W * (por ? .03 : .05); L.doors = { L: [mx, L.dy, dw, L.fy - L.dy], R: [W - mx - dw, L.dy, dw, L.fy - L.dy] };
    var pw = W * (por ? .3 : .22); L.pt = [W / 2 - pw / 2, H * (por ? .28 : .14), pw, pw * .64];
    L.dt = H * (por ? .69 : .74); L.db = H * (por ? .75 : .81);
    L.dx = por ? [W * .1, W * .9, -W * .02, W * 1.02] : [W * .24, W * .76, W * .16, W * .84];
    var mw = Math.min(W * (por ? .3 : .13), 220), mh = mw * .74; L.mon = [W / 2 - mw / 2, L.dt - mh - mw * .02, mw, mh];
    L.lamp = [L.dx[1] - W * (por ? .1 : .055), L.dt + (L.db - L.dt) * .45];
    L.mug = [L.dx[0] + W * (por ? .09 : .05), L.dt + (L.db - L.dt) * .6];
  }
  function ensureOffice() { if (!OFF) { layout(); OFF = ART.renderOffice(W, H, L); DUST = []; for (var i = 0; i < 42; i++) DUST.push([Math.random(), Math.random(), Math.random() * 6.28, .3 + Math.random() * .7]); } }
  var DUST = [];

  // ---------------- screens ----------------
  function hud(t, hy, cam) {
    var u = U(), sz = Math.max(13, u * 3.4);
    cx.fillStyle = lg(0, 0, 0, 70, 'rgba(0,0,0,.7)', 'rgba(0,0,0,0)'); cx.fillRect(0, 0, W, 70);
    txt((T.night + ' ' + S.night).toUpperCase(), 18, 28, sz, '#d9c27a', 'left', 600, null, FU, 3);
    var hr = Math.floor(S.time / HOUR); txt((hr === 0 ? 12 : hr) + ' AM', W - 18, 30, sz * 1.9, '#f3ead2', 'right', 700, null, FT);
    // battery
    var bw = Math.min(150, W * .3), bh = 22, px = 16, py = H - Math.max(48, Math.min(64, H * .09)) - 12 - bh - 30;
    if (cam) { bw = Math.min(110, W * .25); bh = 16; cx.font = F(sz, 600); px = 18 + cx.measureText((T.night + ' ' + S.night).toUpperCase()).width + (T.night.length + 2) * 3 + 22; py = 20; }
    var low = S.power < 20, col = low ? '#ff6b57' : S.power < 45 ? '#e9b44c' : '#9be27a';
    cx.strokeStyle = 'rgba(240,230,200,.7)'; cx.lineWidth = 1.5; rr(px, py, bw, bh, 5); cx.stroke(); cx.fillStyle = 'rgba(240,230,200,.7)'; rr(px + bw + 2, py + 6, 5, bh - 12, 2); cx.fill();
    var segs = 10, sw = (bw - 8) / segs, on = Math.ceil(S.power / 10);
    for (var i = 0; i < segs; i++) { cx.fillStyle = i < on ? col : 'rgba(255,255,255,.06)'; if (low && i < on && Math.sin(t * .012) < 0) cx.fillStyle = 'rgba(255,107,87,.35)'; cx.fillRect(px + 4 + i * sw, py + 4, sw - 2, bh - 8); }
    txt(Math.ceil(S.power) + '%', px + bw + 14, py + bh / 2 + 1, sz * 1.05, col, 'left', 600);
    var use = 1 + S.lights.filter(Boolean).length + (S.view === 'cam' ? 1 : 0) + ((S.flash.L > 0) + (S.flash.R > 0)) * 2; use = Math.min(5, use);
    if (!cam) txt(T.power.toUpperCase(), px, py - 12, sz * .72, 'rgba(240,230,200,.6)', 'left', 600, null, FU, 2);
    cx.font = F(sz * .72, 600); var ux = px + cx.measureText(T.power.toUpperCase()).width + T.power.length * 2 + 10;
    if (!cam) for (i = 0; i < 5; i++) { cx.fillStyle = i < use ? (i >= 3 ? '#ff6b57' : '#9be27a') : 'rgba(255,255,255,.1)'; cx.fillRect(ux + i * 7, py - 18, 5, 12); }
    if (cellVisible()) { var cw2 = Math.min(250, W * .52), ch2 = 38, cy2 = cam ? H - Math.max(48, Math.min(62, H * .09)) - 12 - ch2 - 8 - (S.rewardedOk && !S.adUsed && S.power > 0 ? 46 : 0) : py - 10 - (S.rewardedOk && !S.adUsed && S.power > 0 ? 46 : 0); button('cell', W - cw2 - 12, cy2, cw2, ch2, xl(1) + (S.prog.bank > 0 ? '  ×' + S.prog.bank : '  ·  ' + S.cat.power_pack), false, 'bulb'); }
    if (S.rewardedOk && !S.adUsed && S.power < 55 && S.power > 0) { var aw = Math.min(250, W * .52), ah = 38; button('adpow', W - aw - 12, cam ? H - Math.max(48, Math.min(62, H * .09)) - 12 - ah - 8 : py - 10, aw, ah, T.ad, false, 'ad', true); }
    if (S.hint >= 0) { var mw2 = Math.min(W - 24, 540), lines = wrap(T.hints[S.hint], mw2 - 30, sz * .95), lh = sz * 1.3, bh2 = lines.length * lh + 18, by = hy == null ? 58 : hy - bh2;
      cx.fillStyle = 'rgba(6,8,10,.82)'; rr(W / 2 - mw2 / 2, by, mw2, bh2, 12); cx.fill(); cx.strokeStyle = 'rgba(217,194,122,.55)'; cx.lineWidth = 1; cx.stroke(); cx.fillStyle = '#d9c27a'; cx.fillRect(W / 2 - mw2 / 2 + 10, by + 9, 3, bh2 - 18);
      lines.forEach(function (l, k) { txt(l, W / 2 + 4, by + 9 + lh / 2 + k * lh, sz * .95, '#f3e6c4', 'center', 400, mw2 - 30); }); }
  }
  function bottomBar(btns) {
    var bh = Math.max(48, Math.min(62, H * .09)), gap = 10, n = btns.length, bw = Math.min(230, (W - 24 - gap * (n - 1)) / n), tot = bw * n + gap * (n - 1), x = (W - tot) / 2, y = H - bh - 12;
    btns.forEach(function (b, i) { button(b[0], x + i * (bw + gap), y, bw, bh, W < 420 && b[3] ? '' : b[1], b[2], b[3]); });
  }
  function drawOffice(t) {
    ensureOffice();
    var px = S.pxS, tx1 = -px * L.m * .45, tx2 = -px * L.m, sw = Math.sin(t * .0007) * 1.5, out = S.out, fl = S.flick;
    cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
    cx.drawImage(OFF.bg.c, -L.m + tx1, sw * .5, W + 2 * L.m, H);
    cx.save(); cx.translate(tx1, sw * .5);
    ['L', 'R'].forEach(function (k) {
      var d = L.doors[k], on = S.flash[k] > 0 && !out, here = S.her && S.her.pos === (k === 'L' ? 5 : 6);
      cx.save(); ART.arch(cx, d[0], d[1], d[2], d[3]); cx.clip();
      if (on) { var a = .85 + Math.random() * .15; cx.globalAlpha = a; cx.drawImage(OFF.doorLit[k].c, d[0], d[1], d[2], d[3]); cx.globalAlpha = 1;
        if (here) ART.statue(cx, d[0] + d[2] / 2, d[1] + d[3] * .985, Math.min(d[3] * .86, d[2] * 2), 2, S.her.tilt, 'f', 1, 0);
        cx.fillStyle = ART.rg(cx, d[0] + d[2] / 2, d[1] + d[3] * .6, d[2] * .2, d[0] + d[2] / 2, d[1] + d[3] * .55, d[3] * .8, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.75)']]); cx.fillRect(d[0], d[1], d[2], d[3]); }
      else if (here) { ART.statue(cx, d[0] + d[2] / 2, d[1] + d[3] * .985, Math.min(d[3] * .86, d[2] * 2), 2, S.her.tilt, 'f', .05, 0);
        if (Math.sin(t * .004 + (k === 'L' ? 0 : 2)) > .55) { var ey = d[1] + d[3] * .985 - Math.min(d[3] * .86, d[2] * 2) * .79, ex = d[0] + d[2] / 2; cx.fillStyle = 'rgba(210,255,220,.75)'; cx.beginPath(); cx.arc(ex - d[2] * .035, ey, 1.6, 0, 6.29); cx.arc(ex + d[2] * .035, ey, 1.6, 0, 6.29); cx.fill(); } }
      cx.restore();
    });
    cx.restore();
    // flashlight beams
    if (!out) ['L', 'R'].forEach(function (k) { if (S.flash[k] <= 0) return; var d = L.doors[k], s = k === 'L' ? -1 : 1; cx.save(); cx.globalCompositeOperation = 'lighter';
      cx.fillStyle = ART.lg(cx, W / 2, H, d[0] + d[2] / 2, d[1] + d[3] * .5, [[0, 'rgba(255,236,190,.0)'], [.5, 'rgba(255,236,190,.05)'], [1, 'rgba(255,236,190,.12)']]);
      cx.beginPath(); cx.moveTo(W / 2 + s * W * .08, H); cx.lineTo(W / 2 + s * W * .14, H); cx.lineTo(d[0] + tx1 + (s < 0 ? d[2] * .95 : d[2] * .05), d[1] + d[3] * .2); cx.lineTo(d[0] + tx1 + (s < 0 ? d[2] * .05 : d[2] * .95), d[1] + d[3] * .95); cx.closePath(); cx.fill(); cx.restore(); });
    cx.drawImage(OFF.fg.c, -L.m + tx2, sw, W + 2 * L.m, H);
    cx.save(); cx.translate(tx2, sw);
    // monitor screen
    var M = L.mon;
    if (!out) { cx.fillStyle = '#0c2414'; cx.fillRect(M[0], M[1], M[2], M[3]); noise(M[0], M[1], M[2], M[3], .18); txt('CAM ' + '0' + (S.cam + 1), M[0] + M[2] / 2, M[1] + M[3] * .45, M[3] * .2, 'rgba(150,255,170,.7)', 'center', 600); if (Math.sin(t * .006) > 0) { cx.fillStyle = '#ff4a3a'; cx.beginPath(); cx.arc(M[0] + M[2] * .82, M[1] + M[3] * .18, M[3] * .05, 0, 6.29); cx.fill(); }
      cx.fillStyle = 'rgba(0,0,0,.25)'; for (var yy = M[1]; yy < M[1] + M[3]; yy += 3) cx.fillRect(M[0], yy, M[2], 1); }
    cx.fillStyle = ART.lg(cx, M[0], M[1], M[0] + M[2], M[1] + M[3], [[0, 'rgba(255,255,255,.1)'], [.4, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.02)']]); cx.fillRect(M[0], M[1], M[2], M[3]);
    // steam
    var mg = L.mug, mr = 15 * L.k; cx.strokeStyle = 'rgba(220,220,220,.09)'; cx.lineWidth = 3 * L.k + 1;
    for (var s2 = 0; s2 < 3; s2++) { cx.beginPath(); for (var j = 0; j < 12; j++) { var yy2 = mg[1] - mr * 2.3 - j * mr * .35, xx2 = mg[0] + (s2 - 1) * mr * .4 + Math.sin(t * .002 + j * .6 + s2 * 2) * mr * .25 * (j / 6); if (j) cx.lineTo(xx2, yy2); else cx.moveTo(xx2, yy2); } cx.stroke(); }
    cx.restore();
    // light
    var dim = out ? 0 : 1 - fl * .7, lp = L.lamp, lx = lp[0] + tx2, ly = lp[1] - 60 * L.k * 1.25 + sw;
    cx.fillStyle = 'rgba(0,0,0,' + (out ? .72 : .22 + fl * .45) + ')'; cx.fillRect(0, 0, W, H);
    if (!out) { cx.save(); cx.globalCompositeOperation = 'lighter';
      cx.fillStyle = ART.rg(cx, lx, ly, 4, lx, ly + 40 * L.k, Math.max(W, H) * .45, [[0, 'rgba(255,214,140,' + (.42 * dim) + ')'], [.35, 'rgba(255,190,110,' + (.12 * dim) + ')'], [1, 'rgba(255,190,110,0)']]); cx.fillRect(0, 0, W, H);
      var P = L.pt, pcx = P[0] + P[2] / 2 + tx1; cx.fillStyle = ART.rg(cx, pcx, P[1] - 10, 4, pcx, P[1] + P[3] * .4, P[2] * .75, [[0, 'rgba(255,225,170,' + (.22 * dim) + ')'], [1, 'rgba(255,225,170,0)']]); cx.fillRect(P[0] + tx1 - P[2] * .3, P[1] - 30, P[2] * 1.6, P[3] * 1.5);
      cx.restore();
      cx.fillStyle = 'rgba(255,235,200,.5)'; DUST.forEach(function (d) { d[1] -= .00012 * d[3]; d[0] += Math.sin(t * .0005 + d[2]) * .00015; if (d[1] < 0) d[1] = 1; var x = lx - W * .25 + d[0] * W * .5, y = ly - H * .2 + d[1] * H * .6, dd = Math.hypot(x - lx, y - ly) / (W * .3); if (dd < 1) { cx.globalAlpha = (1 - dd) * .6 * d[3] * dim; cx.beginPath(); cx.arc(x, y, d[3] * 1.4, 0, 6.29); cx.fill(); } }); cx.globalAlpha = 1; }
    else { cx.fillStyle = 'rgba(40,60,110,.12)'; cx.fillRect(0, 0, W, H); }
    // danger pulse when she waits at a door
    if (S.her && S.her.pos >= 5 && !out) { var pa = .1 + .08 * Math.sin(t * .009); cx.fillStyle = ART.rg(cx, W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .75, [[0, 'rgba(120,0,0,0)'], [1, 'rgba(120,0,0,' + pa + ')']]); cx.fillRect(0, 0, W, H); }
    cx.drawImage(OFF.vig.c, 0, 0, W, H);
    noise(0, 0, W, H, .045);
    if (out) txt(T.noPower, W / 2, H * .42, U() * 7, '#ff6a5a', 'center', 700, null, FT, 4);
    hud(t);
    bottomBar([['fl', T.left, S.flash.L > 0, 'torch'], ['cams', T.cams, false, 'cam'], ['fr', T.right, S.flash.R > 0, 'torch']]);
  }
  var MAP = [[.5, .1], [.2, .38], [.8, .38], [.2, .7], [.8, .7]];
  var SPOT = [[.5, .4], [.35, .45], [.62, .5], [.5, .3], [.5, .3]];
  function drawCams(t) {
    cx.fillStyle = '#050607'; cx.fillRect(0, 0, W, H);
    var land = W > H * 1.15, vx, vy, vw, vh, mx, my, mw, mh, bb = Math.max(48, Math.min(62, H * .09)) + 24 + (S.rewardedOk && !S.adUsed && S.power < 55 && S.power > 0 ? 50 : 0) + (cellVisible() ? 46 : 0);
    if (land) { vx = 12; vy = 56; vw = W * .64; vh = H - vy - bb; mx = vx + vw + 14; my = vy; mw = W - mx - 12; mh = vh; }
    else { vx = 10; vy = 56; vw = W - 20; vh = Math.min(H * .44, vw * .78); mx = 10; my = vy + vh + 10; mw = W - 20; mh = H - my - bb; }
    vw = Math.round(vw); vh = Math.round(vh);
    var key = S.cam + ':' + vw + 'x' + vh; if (!ROOMS[key]) ROOMS[key] = ART.renderRoom(S.cam, vw, vh);
    var RM = ROOMS[key], lit = S.lights[S.cam], here = S.her && S.her.pos === S.cam, jit = S.staticT > 0 ? (Math.random() - .5) * 8 : 0;
    cx.save(); cx.beginPath(); cx.rect(vx, vy, vw, vh); cx.clip();
    cx.drawImage((lit ? RM.lit : RM.nv).c, vx + jit, vy, vw, vh);
    if (S.cam === 2) { var gx = vx + RM.bx + RM.bW * .8, gy = vy + RM.fy - (RM.fy - vh * .12) * .45, pl = vh * .14; cx.strokeStyle = lit ? '#d8b058' : '#6adf80'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(gx, gy); var pa = Math.sin(t * .003) * .3; cx.lineTo(gx + Math.sin(pa) * pl, gy + Math.cos(pa) * pl); cx.stroke(); cx.fillStyle = cx.strokeStyle; cx.beginPath(); cx.arc(gx + Math.sin(pa) * pl, gy + Math.cos(pa) * pl, vh * .018, 0, 6.29); cx.fill(); }
    if (here) { var sp = SPOT[S.cam], corr = S.cam >= 3, sh = vh * (corr ? .52 : .6), fy2 = vy + RM.fy + (vh - RM.fy) * (corr ? .35 : .4); ART.statue(cx, vx + vw * sp[0] + jit, fy2, sh, S.cam === 0 ? 0 : S.cam >= 3 ? 2 : 1, S.her.tilt, lit ? 'm' : 'n', 1, lit ? 0 : .5 + .5 * Math.sin(t * .006)); }
    if (!lit) { cx.fillStyle = 'rgba(0,30,8,.25)'; cx.fillRect(vx, vy, vw, vh); }
    cx.fillStyle = 'rgba(0,0,0,.22)'; for (var yy = vy; yy < vy + vh; yy += 3) cx.fillRect(vx, yy, vw, 1);
    var band = vy + ((t * .08) % (vh + 60)) - 30; cx.fillStyle = 'rgba(255,255,255,.04)'; cx.fillRect(vx, band, vw, 22);
    noise(vx, vy, vw, vh, lit ? .07 : .16);
    if (S.staticT > 0) { S.staticT -= 1 / 60; noise(vx, vy, vw, vh, .75); }
    cx.restore();
    // cctv frame
    var c1 = 'rgba(220,255,225,.85)', bl = Math.min(vw, vh) * .08; cx.strokeStyle = c1; cx.lineWidth = 2;
    [[vx + 8, vy + 8, 1, 1], [vx + vw - 8, vy + 8, -1, 1], [vx + 8, vy + vh - 8, 1, -1], [vx + vw - 8, vy + vh - 8, -1, -1]].forEach(function (c) { cx.beginPath(); cx.moveTo(c[0], c[1] + c[3] * bl); cx.lineTo(c[0], c[1]); cx.lineTo(c[0] + c[2] * bl, c[1]); cx.stroke(); });
    var fs = Math.max(11, U() * 2.9);
    txt('CAM 0' + (S.cam + 1) + '  ·  ' + T.rooms[S.cam].toUpperCase(), vx + 20, vy + 24, fs, c1, 'left', 600, vw - 120, FU, 1.5);
    var hr = Math.floor(S.time / HOUR), mn = Math.floor((S.time % HOUR) / HOUR * 60), sc = Math.floor(t / 1000) % 60;
    txt((hr === 0 ? 12 : hr) + ':' + (mn < 10 ? '0' : '') + mn + ':' + (sc < 10 ? '0' : '') + sc + ' AM', vx + vw - 20, vy + vh - 22, fs, c1, 'right', 600, null, FU, 1);
    if (Math.sin(t * .006) > 0) { cx.fillStyle = '#ff3b2e'; cx.beginPath(); cx.arc(vx + vw - 62, vy + 24, 5, 0, 6.29); cx.fill(); } txt('REC', vx + vw - 20, vy + 24, fs, '#ff6b5e', 'right', 600);
    if (!lit) txt('NV', vx + 20, vy + vh - 22, fs, 'rgba(150,255,170,.8)', 'left', 600, null, FU, 2);
    // floor plan
    cx.fillStyle = 'rgba(12,16,20,.9)'; rr(mx, my, mw, mh, 12); cx.fill(); cx.strokeStyle = 'rgba(214,190,130,.25)'; cx.lineWidth = 1; cx.stroke();
    cx.save(); cx.beginPath(); rr(mx, my, mw, mh, 12); cx.clip(); cx.strokeStyle = 'rgba(120,170,200,.06)'; for (var gx2 = mx; gx2 < mx + mw; gx2 += 18) { cx.beginPath(); cx.moveTo(gx2, my); cx.lineTo(gx2, my + mh); cx.stroke(); } for (var gy2 = my; gy2 < my + mh; gy2 += 18) { cx.beginPath(); cx.moveTo(mx, gy2); cx.lineTo(mx + mw, gy2); cx.stroke(); } cx.restore();
    var P = MAP.map(function (m) { return [mx + mw * m[0], my + 14 + (mh - 28) * m[1]]; }), off = [mx + mw * .5, my + mh - 22];
    cx.strokeStyle = 'rgba(170,200,190,.28)'; cx.lineWidth = Math.max(6, mw * .03); cx.lineCap = 'round';
    [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]].forEach(function (e) { cx.beginPath(); cx.moveTo(P[e[0]][0], P[e[0]][1]); cx.lineTo(P[e[1]][0], P[e[1]][1]); cx.stroke(); });
    cx.beginPath(); cx.moveTo(P[3][0], P[3][1]); cx.lineTo(off[0], off[1]); cx.lineTo(P[4][0], P[4][1]); cx.stroke();
    cx.fillStyle = '#d9c27a'; rr(off[0] - 26, off[1] - 11, 52, 22, 6); cx.fill(); txt('YOU', off[0], off[1] + 1, 11, '#1a1206', 'center', 700, null, FU, 1.5);
    var bw = Math.min(mw * .42, 160), bh = Math.min((mh - 40) * .17, 44);
    P.forEach(function (p, i) { button('c' + i, p[0] - bw / 2, p[1] - bh / 2, bw, bh, T.rooms[i], i === S.cam); if (S.lights[i]) { cx.fillStyle = '#ffd86b'; cx.shadowColor = '#ffd86b'; cx.shadowBlur = 8; cx.beginPath(); cx.arc(p[0] + bw / 2 - 7, p[1] - bh / 2 + 7, 4, 0, 6.29); cx.fill(); cx.shadowBlur = 0; } });
    hud(t, vy + vh - 40, true);
    bottomBar([['office', T.office, false, 'back'], ['light', T.light + ': ' + (S.lights[S.cam] ? T.on : T.off), S.lights[S.cam], 'bulb']]);
  }
  function drawTitle(t) {
    if (!HALL) HALL = ART.renderHall(W, H);
    cx.drawImage(HALL.c.c, 0, 0, W, H);
    cx.save(); cx.globalCompositeOperation = 'lighter';
    var por = W < H, wins = por ? [.08, .72] : [.06, .22, .68, .84], ww = W * (por ? .2 : .1);
    wins.forEach(function (wx, i) { var x = W * wx, a = .05 + .015 * Math.sin(t * .0007 + i); cx.fillStyle = ART.lg(cx, 0, H * .1, 0, H, [[0, 'rgba(140,170,230,' + a + ')'], [1, 'rgba(140,170,230,0)']]); var dir = x < W / 2 ? 1 : -1; cx.beginPath(); cx.moveTo(x, HALL.fy * .2); cx.lineTo(x + ww, HALL.fy * .2); cx.lineTo(x + ww + dir * W * .2, H); cx.lineTo(x + dir * W * .2, H); cx.closePath(); cx.fill(); });
    cx.fillStyle = ART.rg(cx, W / 2, HALL.pTop - H * .3, 10, W / 2, HALL.pTop, Math.min(W, H) * .45, [[0, 'rgba(255,225,170,.28)'], [1, 'rgba(255,225,170,0)']]); cx.fillRect(0, 0, W, H);
    cx.restore();
    var sh = Math.min(H * .4, W * .62), blink = (t % 7000) > 6850, tilt = Math.floor(t / 7000) % 2 ? .16 : -.06;
    ART.statue(cx, W / 2, HALL.pTop, sh, 0, tilt, 'm', 1, 0);
    if (blink) { cx.fillStyle = 'rgba(0,0,0,.85)'; cx.fillRect(0, 0, W, H); }
    ART.fog(cx, W, H * .62, H * .3, t, .9, .02); ART.fog(cx, W, H * .7, H * .32, t + 9000, .7, -.035);
    cx.fillStyle = ART.rg(cx, W / 2, H * .5, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .8, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.85)']]); cx.fillRect(0, 0, W, H);
    var u = U(), ts = Math.min(u * 11, 78), ty = H * .13;
    cx.save(); cx.shadowColor = 'rgba(255,210,130,.45)'; cx.shadowBlur = 24; cx.font = F(ts, 700, FT); cx.textAlign = 'center'; cx.textBaseline = 'middle'; if ('letterSpacing' in cx) cx.letterSpacing = (ts * .12) + 'px';
    cx.fillStyle = ART.lg(cx, 0, ty - ts / 2, 0, ty + ts / 2, [[0, '#fff3d0'], [.5, '#e2c07a'], [1, '#a07a34']]); cx.fillText(T.title, W / 2 + ts * .06, ty, W - 24); if ('letterSpacing' in cx) cx.letterSpacing = '0px'; cx.restore();
    var sy = ty + ts * .85; cx.strokeStyle = 'rgba(217,194,122,.5)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(W / 2 - Math.min(W * .3, 200), sy); cx.lineTo(W / 2 - Math.min(W * .3, 200) * .1 - 60, sy); cx.moveTo(W / 2 + Math.min(W * .3, 200) * .1 + 60, sy); cx.lineTo(W / 2 + Math.min(W * .3, 200), sy); cx.stroke();
    txt(T.sub.toUpperCase(), W / 2, sy, Math.min(u * 3.2, 18), '#cdb98a', 'center', 600, Math.min(W * .4, 240), FU, 4);
    if (S.cover) { noise(0, 0, W, H, .04); return; }
    var R = ['I', 'II', 'III', 'IV', 'V'], nb = Math.min(46, (W - 40) / 6), unl = S.paySup && S.cat.unlock_all && !S.prog.all && S.prog.n < NN; var bw = Math.min(280, W * .66), bh = 58, by = Math.min(H * .8, H - 36 - nb - 14 - bh - (unl ? 54 : 0)); button('play', W / 2 - bw / 2, by, bw, bh, T.play + '  ·  ' + T.night + ' ' + Math.min(S.prog.n, NN), false, 'play', true);
    for (var i = 1; i <= NN; i++) { var x = W / 2 + (i - 3) * (nb + 10) - nb / 2, y = by + bh + 14; if (i <= S.prog.n) button('n' + i, x, y, nb, nb, R[i - 1]); else { cx.fillStyle = 'rgba(255,255,255,.05)'; rr(x, y, nb, nb, nb * .28); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.1)'; cx.stroke(); txt(R[i - 1], x + nb / 2, y + nb / 2, nb * .32, 'rgba(255,255,255,.22)', 'center', 700, null, FT); } }
    if (unl) { var uw = Math.min(280, W * .66); button('unlock', W / 2 - uw / 2, by + bh + 14 + nb + 12, uw, 40, xl(0) + '  ·  ' + S.cat.unlock_all, false); }
    txt(T.phones.toUpperCase(), W / 2, H - 18, 11, 'rgba(230,220,200,.5)', 'center', 600, null, FU, 2);
    button('snd', W - 58, 14, 44, 44, '', false, S.snd && !S.sdkMute ? 'snd' : 'mute');
    noise(0, 0, W, H, .04);
  }
  function drawNote(t, dt) {
    S.msgT += dt; cx.fillStyle = '#060504'; cx.fillRect(0, 0, W, H);
    cx.fillStyle = ART.rg(cx, W / 2, H * .45, 10, W / 2, H / 2, Math.max(W, H) * .7, [[0, 'rgba(90,60,30,.35)'], [1, 'rgba(0,0,0,0)']]); cx.fillRect(0, 0, W, H);
    var cw = Math.min(560, W - 32), u = U(), sz = Math.max(16, Math.min(22, u * 4.6)), lines = wrap(T.notes[S.noteIdx], cw - 56, sz, FT), lh = sz * 1.5, ch = lines.length * lh + 130, x = (W - cw) / 2, y = (H - ch) / 2;
    cx.save(); cx.globalAlpha = Math.min(1, S.msgT * 2); cx.translate(W / 2, H / 2); cx.rotate(-.014); cx.translate(-W / 2, -H / 2);
    cx.shadowColor = 'rgba(0,0,0,.7)'; cx.shadowBlur = 30; cx.shadowOffsetY = 10; cx.fillStyle = '#d8c9a4'; cx.fillRect(x, y, cw, ch); cx.shadowColor = 'transparent';
    cx.fillStyle = ART.rg(cx, x + cw / 2, y + ch / 2, Math.min(cw, ch) * .3, x + cw / 2, y + ch / 2, Math.max(cw, ch) * .75, [[0, 'rgba(255,250,230,.35)'], [.7, 'rgba(120,80,30,.1)'], [1, 'rgba(70,40,10,.55)']]); cx.fillRect(x, y, cw, ch);
    cx.strokeStyle = 'rgba(110,60,20,.25)'; cx.lineWidth = 6; cx.beginPath(); cx.arc(x + cw * .84, y + ch * .78, Math.min(cw, ch) * .12, .3, 5.6); cx.stroke();
    cx.strokeStyle = 'rgba(90,110,150,.25)'; cx.lineWidth = 1; for (var i = 0; i < lines.length + 1; i++) { cx.beginPath(); cx.moveTo(x + 22, y + 76 + i * lh); cx.lineTo(x + cw - 22, y + 76 + i * lh); cx.stroke(); }
    cx.strokeStyle = 'rgba(170,60,50,.35)'; cx.beginPath(); cx.moveTo(x + 40, y + 10); cx.lineTo(x + 40, y + ch - 10); cx.stroke();
    var head = S.noteIdx < NN ? (T.night + ' ' + (S.noteIdx + 1)).toUpperCase() : T.endT.toUpperCase(); txt(head, W / 2, y + 40, sz * 1.15, '#4a2a12', 'center', 700, null, FT, 3);
    lines.forEach(function (l, k) { txt(l, W / 2 + 8, y + 76 + lh * .5 + k * lh - lh * .08, sz, '#2a190b', 'center', 400, cw - 70, FT); });
    cx.fillStyle = '#8a8a90'; cx.strokeStyle = '#5a5a60'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x + cw * .2, y - 14); cx.lineTo(x + cw * .2, y + 34); cx.arc(x + cw * .2 + 8, y + 34, 8, 3.14, 0, true); cx.lineTo(x + cw * .2 + 16, y - 6); cx.stroke();
    cx.restore();
    noise(0, 0, W, H, .05);
    if (S.msgT > .6) txt(T.tap.toUpperCase(), W / 2, Math.min(H - 20, y + ch + 36), 12, 'rgba(230,220,200,' + (.4 + .3 * Math.sin(t * .005)) + ')', 'center', 600, null, FU, 3);
  }
  function drawScare(t, dt) {
    S.scareT += dt; var k = Math.min(1, S.scareT / .22);
    cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
    if (S.scareT < 1.7) {
      var sh = 1 - S.scareT / 1.7, ox = (Math.random() - .5) * 34 * sh, oy = (Math.random() - .5) * 34 * sh, sc = Math.min(W, H) / 22 * (.6 + k * .75 + S.scareT * .15), mo = Math.min(1, S.scareT * 3);
      [['r', -6], ['c', 6], ['f', 0]].forEach(function (v) { cx.save(); cx.globalAlpha = v[0] === 'f' ? 1 : .55; cx.globalCompositeOperation = v[0] === 'f' ? 'source-over' : 'lighter'; cx.translate(W / 2 + ox + v[1] * sh * 2, H * .62 + oy); cx.scale(sc, sc); cx.translate(0, 10); ART.head(cx, ART.PAL[v[0]], Math.sin(S.scareT * 30) * .05, mo * 2.2, 1); cx.restore(); });
      if (S.scareT < .12 || (S.scareT > .3 && S.scareT < .36)) { cx.fillStyle = 'rgba(255,255,255,.55)'; cx.fillRect(0, 0, W, H); }
      cx.fillStyle = ART.rg(cx, W / 2, H / 2, Math.min(W, H) * .2, W / 2, H / 2, Math.max(W, H) * .7, [[0, 'rgba(30,0,0,0)'], [.6, 'rgba(30,0,0,.55)'], [1, 'rgba(10,0,0,.95)']]); cx.fillRect(0, 0, W, H); cx.fillStyle = ART.lg(cx, 0, 0, 0, H * .5, [[0, 'rgba(0,0,0,.85)'], [1, 'rgba(0,0,0,0)']]); cx.fillRect(0, 0, W, H * .5);
      noise(0, 0, W, H, .28 * (1 - k * .4));
    } else {
      var a = Math.min(1, (S.scareT - 1.7) * 2);
      cx.save(); cx.globalAlpha = a * .1; ART.statue(cx, W / 2, H * 1.15, H * 1.1, 2, .2, 'm', 1, 0); cx.restore();
      cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(0, 0, W, H);
      cx.globalAlpha = a; txt(T.found, W / 2, H * .36, Math.min(U() * 9, 54), '#f0e2c4', 'center', 700, null, FT, 2);
      var hr = Math.floor(S.time / HOUR); txt((T.night + ' ' + S.night + '  ·  ' + (hr === 0 ? 12 : hr) + ' AM').toUpperCase(), W / 2, H * .36 + 46, 13, '#a8956a', 'center', 600, null, FU, 3); cx.globalAlpha = 1;
      var bw = Math.min(260, W * .64); button('retry', W / 2 - bw / 2, H * .54, bw, 56, T.retry, false, 'play', true); button('menu', W / 2 - bw / 2, H * .54 + 68, bw, 48, T.menu);
      noise(0, 0, W, H, .06);
    }
  }
  function drawDawn(t, dt) {
    S.msgT += dt; var k = Math.min(1, S.msgT / 2.2);
    cx.fillStyle = ART.lg(cx, 0, 0, 0, H, [[0, 'rgb(' + Math.round(10 + 70 * k) + ',' + Math.round(12 + 60 * k) + ',' + Math.round(24 + 70 * k) + ')'], [.6, 'rgb(' + Math.round(10 + 220 * k) + ',' + Math.round(10 + 130 * k) + ',' + Math.round(12 + 60 * k) + ')'], [1, '#1a0c06']]); cx.fillRect(0, 0, W, H);
    cx.save(); cx.globalCompositeOperation = 'lighter'; for (var i = 0; i < 7; i++) { var a = (i - 3) * .18 + Math.sin(t * .0003 + i) * .02; cx.fillStyle = 'rgba(255,200,120,' + (.06 * k) + ')'; cx.beginPath(); cx.moveTo(W / 2, H * .72); cx.lineTo(W / 2 + Math.sin(a - .05) * H * 1.4, H * .72 - Math.cos(a - .05) * H * 1.4); cx.lineTo(W / 2 + Math.sin(a + .05) * H * 1.4, H * .72 - Math.cos(a + .05) * H * 1.4); cx.closePath(); cx.fill(); } cx.restore();
    cx.fillStyle = 'rgba(255,210,140,' + k + ')'; cx.beginPath(); cx.arc(W / 2, H * .74, Math.min(W, H) * .12, 3.14, 6.29); cx.fill(); cx.fillStyle = '#120a05'; cx.fillRect(0, H * .74, W, H * .26);
    cx.save(); cx.shadowColor = 'rgba(255,200,120,.7)'; cx.shadowBlur = 30; txt(T.dawn, W / 2, H * .38, Math.min(U() * 18, 120), '#fff4dc', 'center', 700, null, FT, 4); cx.restore();
    txt((T.night + ' ' + S.night).toUpperCase() + '  ✓', W / 2, H * .38 + Math.min(U() * 12, 80), 15, '#2a1608', 'center', 700, null, FU, 4);
    if (S.msgT > 1.5) txt(T.tap.toUpperCase(), W / 2, H * .88, 12, 'rgba(255,220,170,' + (.5 + .3 * Math.sin(t * .005)) + ')', 'center', 600, null, FU, 3);
  }
  function drawPaused() { BTN = []; cx.fillStyle = 'rgba(0,0,0,.72)'; cx.fillRect(0, 0, W, H); var r = Math.min(46, W * .1); cx.fillStyle = '#efe4c8'; rr(W / 2 - r * .6, H / 2 - r, r * .4, r * 2, 6); cx.fill(); rr(W / 2 + r * .2, H / 2 - r, r * .4, r * 2, 6); cx.fill(); }
  function drawLoad(p) { cx.fillStyle = '#050608'; cx.fillRect(0, 0, W, H); txt('NIGHT WATCH', W / 2, H * .44, Math.min(48, W * .1), '#efe4c8', 'center', 700, null, FT, 6); var bw = Math.min(240, W * .6); cx.fillStyle = 'rgba(255,255,255,.1)'; rr((W - bw) / 2, H * .53, bw, 4, 2); cx.fill(); cx.fillStyle = '#d9c27a'; rr((W - bw) / 2, H * .53, Math.max(4, bw * p), 4, 2); cx.fill(); }

  // ---------------- night flow ----------------
  function startNight(n) {
    S.night = n; S.time = 0; S.power = 100; S.lights = [false, false, false, false, false]; S.view = 'office'; S.cam = 0; S.flash = { L: 0, R: 0 }; S.out = false; S.adUsed = false;
    S.her = { pos: 0, moveT: AI.interval[n - 1] * 1.6, doorT: 0, seen: 0, from: 0, tilt: 0 }; S.hint = n === 1 ? 0 : -1; S.hintT = 0; S.scr = 'play'; S.creakT = 6;
    play('nightstart', .7);
    try { if (BR) BR.platform.sendMessage('level_started', { level: n }); } catch (e) {}
  }
  function showNote(i, then) { S.scr = 'note'; S.noteIdx = i; S.noteThen = then; S.msgT = 0; play('page', .8); }
  function update(dt) {
    if (S.scr !== 'play' || dt === 0) return;
    var n = S.night - 1, h = S.her;
    S.time += dt; S.flick = Math.max(0, S.flick - dt);
    if (S.time >= HOUR * HOURS) { dawn(); return; }
    // power
    if (!S.out) {
      var lit = S.lights.filter(Boolean).length, use = .055 + lit * .11 + (S.view === 'cam' ? .04 : 0) + ((S.flash.L > 0) + (S.flash.R > 0)) * .45;
      S.power -= use * AI.drain[n] * dt;
      if (S.power <= 0) { S.power = 0; S.out = true; S.lights = [false, false, false, false, false]; S.view = 'office'; play('nopower', 1); S.flick = .8; }
    }
    S.flash.L = Math.max(0, S.flash.L - dt); S.flash.R = Math.max(0, S.flash.R - dt);
    // the statue
    if (h.pos <= 4) {
      var watched = !S.out && (S.lights[h.pos] || (S.view === 'cam' && S.cam === h.pos));
      if (!watched) {
        h.moveT -= dt;
        if (h.moveT <= 0) {
          h.moveT = (S.out ? 2.2 : AI.interval[n]) * (.7 + Math.random() * .6);
          if (S.out || Math.random() < AI.chance[n]) {
            var opts = NEXT[h.pos], to = opts[Math.floor(Math.random() * opts.length)];
            h.from = h.pos; h.pos = to; h.tilt = (Math.random() - .5) * .5;
            var pan = to === 1 || to === 3 || to === 5 ? -.8 : to === 0 ? 0 : .8, near = to >= 3 ? (to >= 5 ? 1 : .7) : .35;
            steps(to >= 5 ? 3 : 2, near, pan, to >= 5 ? .8 : .9);
            if (to >= 5) { play('creak' + (1 + Math.floor(Math.random() * 2)), .9, .85, pan, .9); h.doorT = 0; h.seen = 0; }
            if (S.view === 'cam' && (S.cam === h.from || S.cam === to)) { S.staticT = .35; play('static', .4); }
          }
        }
      }
    } else {
      var side = h.pos === 5 ? 'L' : 'R';
      h.doorT += dt;
      if (S.flash[side] > 0) { h.seen += dt; if (h.seen >= .6) { h.pos = n >= 2 ? (side === 'L' ? 3 : 4) : (side === 'L' ? 1 : 2); h.moveT = AI.interval[n] * (n >= 2 ? .8 : 1.2); play('door', .8, .9, side === 'L' ? -.8 : .8); steps(3, .5, side === 'L' ? -.6 : .6, 1.05); } }
      else if (h.doorT >= AI.grace[n] + (S.out ? -1 : 0)) { scare(); return; }
    }
    // ambience
    S.creakT -= dt; if (S.creakT <= 0) { S.creakT = 7 + Math.random() * 10; play('creak' + (1 + Math.floor(Math.random() * 2)), .25, .7 + Math.random() * .3, Math.random() * 2 - 1); }
    if (Math.random() < dt * .06) S.flick = .15;
    if (S.hint >= 0) { S.hintT += dt; if (S.hintT > 9) { S.hintT = 0; S.hint++; if (S.hint >= T.hints.length) S.hint = -1; } }
  }
  function scare() { S.scr = 'scare'; S.scareT = 0; play('scare', 1); S.shake = 1; try { if (BR) BR.platform.sendMessage('level_failed', { level: S.night }); } catch (e) {} }
  function dawn() {
    S.scr = 'dawn'; S.msgT = 0; play('dawn', .9);
    if (S.night >= NN) S.prog.done = true; else S.prog.n = Math.max(S.prog.n, S.night + 1);
    save(); try { if (BR) BR.platform.sendMessage('level_completed', { level: S.night }); } catch (e) {}
  }

  // ---------------- input ----------------
  cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { var p = pt(e); S.px = Math.max(-1, Math.min(1, (p.x / W - .5) * 2)); } });
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); if (ensureAC() && AC.state === 'suspended' && audible()) { try { AC.resume(); } catch (er) {} } startMusic();
    if (S.scr === 'load' || S.sysPause) return;
    var p = pt(e);
    for (var i = BTN.length - 1; i >= 0; i--) { var b = BTN[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { press(b.id); return; } }
    if (S.scr === 'note' && S.msgT > .6) { var f = S.noteThen; play('page', .6); f(); }
    else if (S.scr === 'dawn' && S.msgT > 1.5) afterDawn();
  });
  window.addEventListener('keydown', function (e) {
    if (S.scr !== 'play' || S.sysPause) return;
    var k = e.code;
    if (k === 'KeyA' || k === 'ArrowLeft') press('fl'); else if (k === 'KeyD' || k === 'ArrowRight') press('fr'); else if (k === 'Space' || k === 'KeyS') press(S.view === 'cam' ? 'office' : 'cams');
    if (k === 'Space') e.preventDefault();
  });
  function afterDawn() {
    if (S.night >= NN) { showNote(5, function () { S.scr = 'title'; }); return; }
    interstitial(); var nx = S.night + 1; showNote(nx - 1, function () { startNight(nx); });
  }
  function press(id) {
    if (id === 'snd') { S.snd = !S.snd; applyAudio(); save(); if (S.snd) startMusic(); return; }
    play('click', .6);
    if (id === 'play') { var n = Math.min(S.prog.n, NN); showNote(n - 1, function () { startNight(n); }); return; }
    if (id.indexOf('n') === 0 && id.length === 2) { var k = +id[1]; if (k <= S.prog.n) showNote(k - 1, function () { startNight(k); }); return; }
    if (id === 'unlock') { buy('unlock_all', unlockAll); return; }
    if (id === 'retry') { interstitial(); startNight(S.night); return; }
    if (id === 'menu') { interstitial(); S.scr = 'title'; return; }
    if (S.scr !== 'play') return;
    if (id === 'fl' || id === 'fr') { if (S.out && S.power <= 0) { play('nopower', .5); return; } var sd = id === 'fl' ? 'L' : 'R'; S.flash[sd] = 1.6; play('switch', .8, 1, sd === 'L' ? -.6 : .6); return; }
    if (id === 'cams') { if (S.out) { play('nopower', .5); return; } S.view = 'cam'; S.staticT = .3; play('static', .5); return; }
    if (id === 'office') { S.view = 'office'; play('switch', .5); return; }
    if (id === 'light') { S.lights[S.cam] = !S.lights[S.cam]; play('switch', .9); return; }
    if (id.indexOf('c') === 0) { S.cam = +id[1]; S.staticT = .3; play('static', .45); return; }
    if (id === 'cell') { if (S.prog.bank > 0) { S.prog.bank--; addPower(40); save(); } else buy('power_pack', function () { addPower(40); }); return; }
    if (id === 'adpow') { rewarded(function () { S.power = Math.min(100, S.power + 25); S.adUsed = true; if (S.out && S.power > 0) S.out = false; }); return; }
  }

  var last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (S.sysPause || S.adOpen || S.buying || window.__nwFreeze) dt = 0;
    S.gt += dt * 1000; var gt = S.gt; BTN = []; S.pxS += (S.px - S.pxS) * Math.min(1, dt * 4);
    update(dt);
    if (S.scr === 'title') drawTitle(gt); else if (S.scr === 'note') drawNote(gt, dt); else if (S.scr === 'scare') drawScare(gt, dt); else if (S.scr === 'dawn') drawDawn(gt, dt);
    else if (S.scr === 'play') { if (S.view === 'cam') drawCams(gt); else drawOffice(gt); }
    if (S.sysPause) drawPaused();
  }

  async function boot() {
    BR = window.bridge || null;
    if (BR) { try { await BR.initialize(); } catch (e) { BR = null; } }
    resize();
    var st = [null, null];
    if (BR) {
      try { var l = (BR.platform.language || 'en').slice(0, 2); if (LANG[l]) T = LANG[l]; } catch (e) {}
      try { S.sdkMute = BR.platform.isAudioEnabled === false; BR.platform.on('audio_state_changed', function (on) { S.sdkMute = !on; applyAudio(); }); } catch (e) {}
      try { BR.platform.on('pause_state_changed', function (p) { S.sysPause = !!p; applyAudio(); }); } catch (e) {}
      try { BR.advertisement.on('interstitial_state_changed', function (s) { if (s === 'opened') { S.adOpen = true; applyAudio(); } else if (s === 'closed' || s === 'failed') { S.adOpen = false; applyAudio(); } }); } catch (e) {}
      try { BR.advertisement.on('rewarded_state_changed', function (s) { if (s === 'opened') { S.adOpen = true; applyAudio(); } else if (s === 'rewarded') { var cb = rewardCb; rewardCb = null; if (cb) cb(); } else if (s === 'closed' || s === 'failed') { S.adOpen = false; rewardCb = null; applyAudio(); } }); } catch (e) {}
      try { S.rewardedOk = BR.advertisement.isRewardedSupported !== false; } catch (e) {}
      try { S.paySup = !!(BR.payments && BR.payments.isSupported); } catch (e) {}
      try { st = await BR.storage.get(['prog', 'snd']); } catch (e) {}
    } else S.rewardedOk = true;
    if (!Array.isArray(st)) st = st && typeof st === 'object' ? [st.prog, st.snd] : [null, null];
    try { var pr = st[0]; if (typeof pr === 'string') pr = JSON.parse(pr); if (pr && pr.n) S.prog = { n: Math.min(NN, Math.max(1, pr.n)), done: !!pr.done, all: !!pr.all, bank: Math.max(0, pr.bank | 0) }; } catch (e) {}
    if (S.prog.bank == null) S.prog.bank = 0;
    if (S.paySup) {
      try { var cat = await BR.payments.getCatalog(); (cat || []).forEach(function (c) { if (c && c.id) S.cat[c.id] = c.price || ((c.priceValue != null ? c.priceValue : '') + ' ' + (c.priceCurrencyCode || '')).trim(); }); } catch (e) {}
      try { var pu = await BR.payments.getPurchases(); (pu || []).forEach(function (p) { if (!p) return; if (p.id === 'unlock_all') unlockAll(); else if (p.id === 'power_pack') { S.prog.bank++; save(); try { BR.payments.consumePurchase('power_pack').catch(function () {}); } catch (e) {} } }); } catch (e) {}
      if (!S.cat.unlock_all && !S.cat.power_pack) S.paySup = false;
    }
    S.snd = String(st[1]) !== '0' && st[1] !== false;
    drawLoad(0);
    try { var ff = [['NWSerif', 'fonts/cardo-b.woff', '700'], ['NWSerif', 'fonts/cardo-r.woff', '400'], ['NWSans', 'fonts/fira-sb.woff', '600']]; await Promise.all(ff.map(function (f) { var fo = new FontFace(f[0], 'url(' + f[1] + ')', { weight: f[2] }); return fo.load().then(function (x) { document.fonts.add(x); }).catch(function () {}); })); } catch (e) {}
    await loadAudio(function (p) { drawLoad(p); try { if (BR) BR.setGameLoadingProgress(Math.round(p * 100)); } catch (e) {} });
    applyAudio(); S.scr = 'title';
    requestAnimationFrame(function (t) { frame(t); requestAnimationFrame(function () { try { if (BR) BR.platform.sendMessage('game_ready'); } catch (e) {} }); });
  }
  boot();
})();
