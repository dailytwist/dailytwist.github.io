/* Petal Chain: Garden Puzzle — original game by ReadyKit.
   Audio: Kenney.nl "Interface Sounds" + "Music Jingles" (CC0), "Cozy Puzzle Title" by MintoDog / OpenGameArt (CC0). */
(function () {
  'use strict';
  var BR = null;
  var cv = document.getElementById('c'), cx = cv.getContext('2d');
  var W = 0, H = 0, DPR = 1;

  // ---------------- text ----------------
  var L = {
    en: { title: 'Petal Chain', paused: 'PAUSED', level: 'LEVEL', tapBud: 'Tap a bud to turn its petals', tapSun: 'Now tap the sun flower!', goal: 'Bloom every bud with one sun', next: 'NEXT', retry: 'Some buds stayed closed. Turn them and try again!', win: 'GARDEN IN BLOOM!', turns: 'Turns', best: 'Best', hint: 'WATCH AD: HINT', map: 'GARDENS', locked: 'Complete the previous garden', worlds: ['Spring Meadow', 'Lotus Pond', 'Autumn Grove', 'Moon Garden'], stone: 'Stones stop pollen', lock: 'Golden buds cannot turn', play: 'PLAY', allDone: 'You bloomed every garden!' },
    es: { title: 'Petal Chain', paused: 'PAUSA', level: 'NIVEL', tapBud: 'Toca un capullo para girar sus pétalos', tapSun: '¡Ahora toca la flor sol!', goal: 'Haz florecer todos los capullos con un sol', next: 'SIGUIENTE', retry: 'Quedaron capullos cerrados. ¡Gíralos e inténtalo otra vez!', win: '¡JARDÍN EN FLOR!', turns: 'Giros', best: 'Mejor', hint: 'VER ANUNCIO: PISTA', map: 'JARDINES', locked: 'Completa el jardín anterior', worlds: ['Prado de Primavera', 'Estanque de Lotos', 'Bosque de Otoño', 'Jardín de la Luna'], stone: 'Las piedras frenan el polen', lock: 'Los capullos dorados no giran', play: 'JUGAR', allDone: '¡Hiciste florecer todos los jardines!' },
    fr: { title: 'Petal Chain', paused: 'PAUSE', level: 'NIVEAU', tapBud: 'Touche un bouton pour tourner ses pétales', tapSun: 'Touche maintenant la fleur soleil !', goal: 'Fais fleurir tous les boutons avec un soleil', next: 'SUIVANT', retry: 'Des boutons sont restés fermés. Tourne-les et réessaie !', win: 'JARDIN EN FLEURS !', turns: 'Tours', best: 'Record', hint: 'VOIR PUB : INDICE', map: 'JARDINS', locked: 'Termine le jardin précédent', worlds: ['Prairie de Printemps', 'Étang aux Lotus', 'Bosquet d’Automne', 'Jardin de Lune'], stone: 'Les pierres bloquent le pollen', lock: 'Les boutons dorés ne tournent pas', play: 'JOUER', allDone: 'Tu as fait fleurir tous les jardins !' },
    pt: { title: 'Petal Chain', paused: 'PAUSA', level: 'NÍVEL', tapBud: 'Toque num botão para girar as pétalas', tapSun: 'Agora toque na flor sol!', goal: 'Faça todos os botões florirem com um sol', next: 'PRÓXIMO', retry: 'Alguns botões ficaram fechados. Gire-os e tente de novo!', win: 'JARDIM FLORIDO!', turns: 'Giros', best: 'Melhor', hint: 'VER ANÚNCIO: DICA', map: 'JARDINS', locked: 'Complete o jardim anterior', worlds: ['Prado da Primavera', 'Lago de Lótus', 'Bosque de Outono', 'Jardim da Lua'], stone: 'Pedras param o pólen', lock: 'Botões dourados não giram', play: 'JOGAR', allDone: 'Você fez florir todos os jardins!' },
    de: { title: 'Petal Chain', paused: 'PAUSE', level: 'LEVEL', tapBud: 'Tippe eine Knospe an, um sie zu drehen', tapSun: 'Tippe jetzt die Sonnenblume an!', goal: 'Lass jede Knospe mit einer Sonne blühen', next: 'WEITER', retry: 'Einige Knospen blieben zu. Dreh sie und versuch es nochmal!', win: 'DER GARTEN BLÜHT!', turns: 'Züge', best: 'Rekord', hint: 'WERBUNG: TIPP', map: 'GÄRTEN', locked: 'Schließe den vorigen Garten ab', worlds: ['Frühlingswiese', 'Lotusteich', 'Herbsthain', 'Mondgarten'], stone: 'Steine stoppen den Pollen', lock: 'Goldene Knospen drehen sich nicht', play: 'SPIELEN', allDone: 'Alle Gärten blühen!' },
    ru: { title: 'Petal Chain', paused: 'ПАУЗА', level: 'УРОВЕНЬ', tapBud: 'Нажми на бутон, чтобы повернуть лепестки', tapSun: 'Теперь нажми на цветок-солнце!', goal: 'Раскрой все бутоны одним солнцем', next: 'ДАЛЕЕ', retry: 'Некоторые бутоны не раскрылись. Поверни их и попробуй снова!', win: 'САД РАСЦВЁЛ!', turns: 'Ходы', best: 'Рекорд', hint: 'РЕКЛАМА: ПОДСКАЗКА', map: 'САДЫ', locked: 'Пройди предыдущий сад', worlds: ['Весенний луг', 'Пруд лотосов', 'Осенняя роща', 'Лунный сад'], stone: 'Камни останавливают пыльцу', lock: 'Золотые бутоны не поворачиваются', play: 'ИГРАТЬ', allDone: 'Все сады расцвели!' },
    tr: { title: 'Petal Chain', paused: 'DURAKLATILDI', level: 'SEVİYE', tapBud: 'Yapraklarını çevirmek için tomurcuğa dokun', tapSun: 'Şimdi güneş çiçeğine dokun!', goal: 'Tek güneşle tüm tomurcukları açtır', next: 'İLERİ', retry: 'Bazı tomurcuklar açmadı. Çevir ve tekrar dene!', win: 'BAHÇE ÇİÇEK AÇTI!', turns: 'Hamle', best: 'En iyi', hint: 'REKLAM İZLE: İPUCU', map: 'BAHÇELER', locked: 'Önceki bahçeyi bitir', worlds: ['Bahar Çayırı', 'Lotus Göleti', 'Sonbahar Korusu', 'Ay Bahçesi'], stone: 'Taşlar poleni durdurur', lock: 'Altın tomurcuklar dönmez', play: 'OYNA', allDone: 'Tüm bahçeler çiçek açtı!' },
    ar: { title: 'Petal Chain', paused: 'متوقف', level: 'المستوى', tapBud: 'المس البرعم لتدوير بتلاته', tapSun: 'الآن المس زهرة الشمس!', goal: 'افتح كل البراعم بشمس واحدة', next: 'التالي', retry: 'بقيت براعم مغلقة. دوّرها وحاول مجددًا!', win: 'الحديقة أزهرت!', turns: 'الدورات', best: 'الأفضل', hint: 'شاهد إعلانًا: تلميح', map: 'الحدائق', locked: 'أكمل الحديقة السابقة', worlds: ['مرج الربيع', 'بركة اللوتس', 'بستان الخريف', 'حديقة القمر'], stone: 'الحجارة توقف حبوب اللقاح', lock: 'البراعم الذهبية لا تدور', play: 'العب', allDone: 'أزهرت كل الحدائق!' }
  };
  var T = L.en;

  // ---------------- state ----------------
  var PER = 15, NW = 4, NL = PER * NW;
  var S = { scr: 'load', li: 0, prog: { u: 0, s: [] }, snd: true, sdkMute: false, sysPause: false, adOpen: false, hidden: false,
    lv: null, taps: 0, anim: null, phase: 'idle', fx: [], amb: [], msg: '', msgT: 0, rotA: {}, winT: 0, tut: 0, hintGlow: -1, mapW: 0, rewardedOk: false };
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  function rot(m) { return ((m << 1) | (m >> 3)) & 15; }
  function rotN(m, k) { for (var i = 0; i < k; i++) m = rot(m); return m; }
  function stepsTo(m, sol) { for (var k = 0; k < 4; k++) if (rotN(m, k) === sol) return k; return 9; }

  // ---------------- level generator (seeded, deterministic) ----------------
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function sizeFor(li) { return li < 2 ? 3 : li < 6 ? 4 : li < 16 ? 5 : li < 34 ? 6 : 7; }
  function genLevel(li) {
    var w = Math.floor(li / PER), n = sizeFor(li);
    var target = li === 0 ? 3 : li === 1 ? 3 : Math.min(Math.floor(n * n * 0.5), 3 + Math.floor(li * 0.42) + (li % 3));
    for (var tries = 0; tries < 300; tries++) {
      var r = rng(li * 7919 + 101 + tries * 31337), lv = build(n, target, w, li, r);
      if (lv) return lv;
    }
    return build(n, 3, 0, li, rng(li + 1)) || build(3, 2, 0, 0, rng(5));
  }
  function build(n, target, w, li, r) {
    var g = new Array(n * n).fill(-1), path = {}, nodes = [], i, x, y;
    function ri(k) { return Math.floor(r() * k); }
    var sx = 1 + ri(n - 2), sy = 1 + ri(n - 2);
    if (n === 3) { sx = 0; sy = 1; }
    nodes.push({ x: sx, y: sy, sol: 0, sun: true, lock: true }); g[sy * n + sx] = 0;
    var guard = 0;
    while (nodes.length < target && guard++ < 900) {
      var ui = ri(nodes.length), u = nodes[ui], d = ri(4);
      if (u.sol & (1 << d)) continue;
      var len = 1 + Math.floor(Math.pow(r(), 1.7) * (n - 1)), ok = true, cells = [];
      x = u.x; y = u.y;
      for (var s = 1; s <= len; s++) {
        x += DX[d]; y += DY[d];
        if (x < 0 || y < 0 || x >= n || y >= n || g[y * n + x] >= 0) { ok = false; break; }
        if (s < len) cells.push(y * n + x);
      }
      if (!ok || path[y * n + x]) continue;
      u.sol |= 1 << d; cells.forEach(function (c) { path[c] = 1; });
      g[y * n + x] = nodes.length; nodes.push({ x: x, y: y, sol: 0 });
    }
    if (nodes.length < target) return null;
    // leaves get one decoy petal so every bud shows a direction
    for (i = 1; i < nodes.length; i++) { nodes[i].inner = !!nodes[i].sol; if (!nodes[i].sol) nodes[i].sol = 1 << ri(4); }
    var stones = [];
    if (w >= 1) {
      var ns = Math.min(Math.floor(n * 0.7), 1 + ri(Math.max(1, n - 2)));
      for (i = 0; i < 60 && stones.length < ns; i++) { var c = ri(n * n); if (g[c] < 0 && !path[c]) { g[c] = -2; stones.push(c); } }
    }
    if (w >= 2) { var nl = 1 + ri(Math.max(1, Math.floor(nodes.length / 4))); for (i = 0; i < nl; i++) nodes[1 + ri(nodes.length - 1)].lock = true; }
    // scramble
    var changed = 0, par = 0;
    nodes.forEach(function (nd) { nd.m = nd.sol; if (nd.sun || nd.lock) return; var k = ri(4); nd.m = rotN(nd.sol, k); });
    var free = nodes.filter(function (nd) { return nd.inner && !nd.lock && rot(nd.sol) !== nd.sol; });
    free.forEach(function (nd) { if (nd.m !== nd.sol) changed++; });
    if (!free.length) return null;
    var need = Math.max(1, Math.ceil(free.length * 0.6));
    for (i = 0; changed < need && i < 40; i++) { var f = free[ri(free.length)]; if (f.m === f.sol) { f.m = rotN(f.sol, 1 + ri(3)); if (f.m !== f.sol) changed++; } }
    if (li === 0) { free[0].m = rotN(free[0].sol, 3); }
    var lv = { n: n, g: g, nodes: nodes, stones: stones, w: w };
    if (simulate(lv).all) return null;
    lv.par = nodes.reduce(function (a, nd) { return a + (nd.inner && !nd.lock ? stepsTo(nd.m, nd.sol) : 0); }, 0);
    return lv;
  }
  // pollen spread: returns bloom order and flight segments
  function simulate(lv) {
    var n = lv.n, open = {}, shots = [], q = [0], tm = { 0: 0 }; open[0] = true;
    while (q.length) {
      var ui = q.shift(), u = lv.nodes[ui];
      for (var d = 0; d < 4; d++) {
        if (!(u.m & (1 << d))) continue;
        var x = u.x, y = u.y, dist = 0, hit = -1, stop = 'edge';
        while (true) {
          var nx = x + DX[d], ny = y + DY[d];
          if (nx < 0 || ny < 0 || nx >= n || ny >= n) { dist += 0.55; x += DX[d] * 0.55; y += DY[d] * 0.55; break; }
          x = nx; y = ny; dist++;
          var c = lv.g[y * n + x];
          if (c === -2) { stop = 'stone'; dist -= 0.45; x -= DX[d] * 0.45; y -= DY[d] * 0.45; break; }
          if (c >= 0) { hit = c; stop = 'bud'; break; }
        }
        var t0 = tm[ui] + 0.25, t1 = t0 + dist * 0.16;
        shots.push({ from: ui, x0: u.x, y0: u.y, x1: x, y1: y, t0: t0, t1: t1, hit: hit, stop: stop });
        if (hit >= 0 && !open[hit]) { open[hit] = true; tm[hit] = t1; q.push(hit); }
      }
    }
    var all = lv.nodes.every(function (nd, i) { return open[i]; });
    var end = shots.reduce(function (a, s) { return Math.max(a, s.t1); }, 0.3);
    return { open: open, shots: shots, tm: tm, all: all, end: end + 0.35 };
  }

  // ---------------- themes ----------------
  var TH = [
    { sky: ['#bfe8a6', '#5f9e4c'], tile: ['#8a6440', '#6c4b2e'], tileEdge: '#5a3d24', petal: ['#ff9ec4', '#ff6f9f'], bud: ['#ffd1e3', '#f37aa6'], center: '#ffd24a', amb: 'petal', ink: '#24452a' },
    { sky: ['#a7e3ee', '#2f86a3'], tile: ['#5fae6a', '#3f8a4c'], tileEdge: '#2e6b3a', petal: ['#fff4fb', '#f7a8d6'], bud: ['#fde2f1', '#e98cc2'], center: '#ffe27a', amb: 'bubble', ink: '#123c4c', pad: true },
    { sky: ['#f6c58a', '#a95631'], tile: ['#8b5a35', '#6a3f22'], tileEdge: '#4f2d17', petal: ['#ffb36b', '#ff6b3d'], bud: ['#ffd6a6', '#e8743f'], center: '#ffe066', amb: 'leaf', ink: '#4a2412' },
    { sky: ['#3a3f8f', '#0d1033'], tile: ['#34386f', '#23264f'], tileEdge: '#171a3c', petal: ['#c9b6ff', '#8a6bff'], bud: ['#dcd2ff', '#7d64e8'], center: '#8ff7ff', amb: 'firefly', ink: '#e9e6ff', glow: true }
  ];

  // ---------------- audio (recorded files) ----------------
  var AC = null, master = null, sfx = null, mus = null, BUF = {}, musSrc = null;
  var SND = ['rotate', 'hit', 'hit2', 'sparkle', 'click', 'fail', 'launch', 'star', 'tap', 'win', 'wilt', 'music'];
  function audible() { return S.snd && !S.sdkMute && !S.adOpen && !S.hidden && !S.sysPause; }
  function ensureAC() {
    if (AC) return AC;
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination);
      sfx = AC.createGain(); sfx.gain.value = .9; sfx.connect(master); mus = AC.createGain(); mus.gain.value = .3; mus.connect(master); } catch (e) { AC = null; }
    return AC;
  }
  function loadAudio(onProg) {
    ensureAC(); var done = 0;
    return Promise.all(SND.map(function (n) {
      return fetch('audio/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
        return new Promise(function (res) { if (!AC) return res(); AC.decodeAudioData(ab, function (b) { BUF[n] = b; res(); }, function () { res(); }); });
      }).catch(function () {}).then(function () { done++; onProg(done / SND.length); });
    }));
  }
  function applyAudio() {
    var on = audible();
    if (!AC) return;
    try { master.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, .03); } catch (e) { master.gain.value = on ? 1 : 0; }
    try { if (on && AC.state === 'suspended') AC.resume(); else if (!on && AC.state === 'running') AC.suspend(); } catch (e) {}
  }
  function startMusic() {
    if (musSrc || !BUF.music || !AC) return;
    try { musSrc = AC.createBufferSource(); musSrc.buffer = BUF.music; musSrc.loop = true; musSrc.loopStart = .03; musSrc.loopEnd = BUF.music.duration - .03; musSrc.connect(mus); musSrc.start(0, .03); } catch (e) { musSrc = null; }
  }
  function play(n, vol, rate, delay) {
    if (!audible() || !AC || !BUF[n]) return;
    try { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 1 : vol; s.connect(g); g.connect(sfx); s.start(AC.currentTime + (delay || 0)); } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { S.hidden = document.hidden; applyAudio(); });

  // ---------------- storage ----------------
  function save(keys) {
    var data = { prog: JSON.stringify(S.prog), snd: S.snd ? '1' : '0' }, ks = keys || ['prog', 'snd'];
    if (BR) { try { BR.storage.set(ks, ks.map(function (k) { return data[k]; })); } catch (e) {} }
  }

  // ---------------- ads ----------------
  function interstitial() {
    if (!BR) return;
    try { BR.advertisement.showInterstitial(); } catch (e) {}
  }
  var rewardCb = null;
  function rewarded(cb) {
    if (!BR) { cb(); return; }
    rewardCb = cb;
    try { BR.advertisement.showRewarded(); } catch (e) { rewardCb = null; }
  }

  // ---------------- layout ----------------
  var LY = {};
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    layout();
  }
  function layout() {
    var hb = Math.max(52, Math.min(70, H * .1)), bb = Math.max(64, Math.min(86, H * .12));
    LY.hb = hb; LY.bb = bb; LY.btn = Math.min(54, hb * .78, W / 7);
    if (!S.lv) return;
    var n = S.lv.n, aw = W - 24, ah = H - hb - bb - 64;
    var c = Math.floor(Math.min(aw / n, ah / n, 112));
    if (S.cover) { c = Math.floor(Math.min(aw / n, (H * .62) / n)); }
    LY.c = c; LY.bx = Math.round((W - c * n) / 2); LY.by = S.cover ? Math.round(H * .3 + (H * .66 - c * n) / 2) : Math.round(hb + 46 + (ah - c * n) / 2);
  }
  window.addEventListener('resize', resize);

  // ---------------- drawing helpers ----------------
  function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function petal(len, wid) { cx.beginPath(); cx.moveTo(0, 0); cx.bezierCurveTo(wid, -len * .25, wid * .8, -len * .8, 0, -len); cx.bezierCurveTo(-wid * .8, -len * .8, -wid, -len * .25, 0, 0); cx.closePath(); }
  function lingrad(y0, y1, a, b) { var g = cx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function font(sz, wt) { return (wt || 800) + ' ' + Math.round(sz) + 'px "Trebuchet MS","Segoe UI",system-ui,sans-serif'; }
  function text(t, x, y, sz, col, al, wt, maxW) { cx.font = font(sz, wt); cx.fillStyle = col; cx.textAlign = al || 'center'; cx.textBaseline = 'middle'; cx.fillText(t, x, y, maxW || W - 20); }

  function drawSky(t) {
    var th = TH[S.lv ? S.lv.w : S.mapW];
    cx.fillStyle = lingrad(0, H, th.sky[0], th.sky[1]); cx.fillRect(0, 0, W, H);
    // soft hills / ripples
    cx.save(); cx.globalAlpha = .18; cx.fillStyle = '#fff';
    for (var i = 0; i < 3; i++) { cx.beginPath(); var yy = H * (.72 + i * .1); cx.moveTo(0, yy);
      for (var x = 0; x <= W; x += 24) cx.lineTo(x, yy + Math.sin(x / (90 + i * 40) + i * 2 + t * .0002) * (10 + i * 6));
      cx.lineTo(W, H); cx.lineTo(0, H); cx.closePath(); cx.globalAlpha = .07 + i * .03; cx.fill(); }
    cx.restore();
    drawAmbient(th, t);
  }
  function drawAmbient(th, t) {
    if (S.amb.length < 26 && !(S.sysPause || S.adOpen)) S.amb.push({ x: Math.random() * W, y: Math.random() * H, v: .3 + Math.random() * .7, a: Math.random() * 6.28, s: .6 + Math.random() * .8 });
    var frozen = S.sysPause || S.adOpen;
    S.amb.forEach(function (p) {
      if (!frozen) {
      p.a += .01 * p.v;
      if (th.amb === 'petal') { p.y += .35 * p.v; p.x += Math.sin(p.a) * .4; }
      else if (th.amb === 'bubble') { p.y -= .25 * p.v; p.x += Math.sin(p.a) * .2; }
      else if (th.amb === 'leaf') { p.y += .45 * p.v; p.x += Math.sin(p.a * 1.3) * .7; }
      else { p.x += Math.cos(p.a) * .3; p.y += Math.sin(p.a * .7) * .3; }
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; } if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a);
      if (th.amb === 'petal') { cx.globalAlpha = .55; cx.fillStyle = '#ffd3e4'; cx.scale(p.s, p.s); petal(9, 5); cx.fill(); }
      else if (th.amb === 'bubble') { cx.globalAlpha = .35; cx.strokeStyle = '#fff'; cx.lineWidth = 1.4; cx.beginPath(); cx.arc(0, 0, 4 * p.s, 0, 6.28); cx.stroke(); }
      else if (th.amb === 'leaf') { cx.globalAlpha = .6; cx.fillStyle = p.v > .6 ? '#e8742f' : '#f4b33f'; cx.scale(p.s, p.s); petal(11, 6); cx.fill(); cx.strokeStyle = 'rgba(80,30,10,.5)'; cx.lineWidth = .8; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -10); cx.stroke(); }
      else { var gl = .4 + .6 * Math.abs(Math.sin(t * .002 * p.v + p.a)); cx.globalAlpha = gl; var gr = cx.createRadialGradient(0, 0, 0, 0, 0, 7 * p.s); gr.addColorStop(0, '#fffbc4'); gr.addColorStop(1, 'rgba(255,240,140,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, 7 * p.s, 0, 6.28); cx.fill(); }
      cx.restore();
    });
  }
  function drawTile(x, y, c, th, k) {
    if (th.pad) {
      cx.save(); cx.translate(x + c / 2, y + c / 2); cx.rotate((k * 1.7) % 6.28);
      cx.fillStyle = lingrad(-c / 2, c / 2, th.tile[0], th.tile[1]); cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, c * .46, .25, 6.03); cx.closePath(); cx.fill();
      cx.strokeStyle = 'rgba(255,255,255,.18)'; cx.lineWidth = 1.2; for (var i = 0; i < 5; i++) { cx.beginPath(); cx.moveTo(0, 0); var a = .6 + i * 1.1; cx.lineTo(Math.cos(a) * c * .38, Math.sin(a) * c * .38); cx.stroke(); }
      cx.restore(); return;
    }
    var p = c * .05; rr(x + p, y + p, c - 2 * p, c - 2 * p, c * .2);
    cx.fillStyle = lingrad(y, y + c, th.tile[0], th.tile[1]); cx.fill();
    cx.strokeStyle = th.tileEdge; cx.lineWidth = Math.max(1, c * .025); cx.stroke();
    cx.save(); cx.clip(); cx.fillStyle = 'rgba(0,0,0,.12)';
    for (var j = 0; j < 5; j++) { var sx = x + ((k * 37 + j * 53) % 100) / 100 * c, sy = y + ((k * 61 + j * 29) % 100) / 100 * c; cx.beginPath(); cx.ellipse(sx, sy, c * .04, c * .025, j, 0, 6.28); cx.fill(); }
    cx.fillStyle = 'rgba(255,255,255,.07)'; cx.fillRect(x, y, c, c * .22); cx.restore();
  }
  function drawStone(x, y, c) {
    cx.save(); cx.translate(x + c / 2, y + c / 2);
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(c * .03, c * .16, c * .33, c * .14, 0, 0, 6.28); cx.fill();
    var g = cx.createRadialGradient(-c * .1, -c * .12, c * .05, 0, 0, c * .38); g.addColorStop(0, '#c9c4bb'); g.addColorStop(1, '#6f6a63');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(-c * .32, c * .08); cx.bezierCurveTo(-c * .36, -c * .2, -c * .1, -c * .3, c * .08, -c * .26); cx.bezierCurveTo(c * .3, -c * .22, c * .36, 0, c * .3, c * .12); cx.bezierCurveTo(c * .2, c * .24, -c * .22, c * .26, -c * .32, c * .08); cx.fill();
    cx.fillStyle = 'rgba(120,170,80,.75)'; for (var i = 0; i < 4; i++) { cx.beginPath(); cx.arc(-c * .18 + i * c * .07, -c * .16 + (i % 2) * c * .03, c * .035, 0, 6.28); cx.fill(); }
    cx.restore();
  }
  // a bud/flower; m = petal mask, o = openness 0..1, ang = extra rotation (animation)
  function drawFlower(nd, x, y, c, o, ang, th, t, wilt) {
    var r = c * .5;
    cx.save(); cx.translate(x, y); cx.rotate(ang || 0);
    if (nd.sun) return drawSun(nd, r, o, th, t);
    if (o > .01) { var gg = cx.createRadialGradient(0, 0, r * .1, 0, 0, r * 1.05); gg.addColorStop(0, 'rgba(255,250,200,' + (.45 * o) + ')'); gg.addColorStop(1, 'rgba(255,250,200,0)'); cx.fillStyle = gg; cx.beginPath(); cx.arc(0, 0, r * 1.05, 0, 6.28); cx.fill(); }
    // leaves (sepals) on diagonals
    cx.fillStyle = th.glow ? '#3fa37a' : '#4f9a3c';
    for (var i = 0; i < 4; i++) { cx.save(); cx.rotate(Math.PI / 4 + i * Math.PI / 2); cx.scale(1, 1); petal(r * (.55 + .15 * o), r * .2); cx.fill(); cx.restore(); }
    // decorative petals when open
    if (o > 0) { for (i = 0; i < 4; i++) { cx.save(); cx.rotate(Math.PI / 4 + i * Math.PI / 2); cx.globalAlpha = o; cx.fillStyle = th.petal[0]; petal(r * .62 * o, r * .3); cx.fill(); cx.restore(); } }
    // direction petals
    for (var d = 0; d < 4; d++) {
      if (!(nd.m & (1 << d))) continue;
      cx.save(); cx.rotate(d * Math.PI / 2);
      var len = r * (.78 + .2 * o), wid = r * (.2 + .24 * o);
      var pg = cx.createLinearGradient(0, 0, 0, -len); pg.addColorStop(0, th.petal[1]); pg.addColorStop(1, wilt ? '#9a8a7a' : th.petal[0]);
      cx.fillStyle = pg; petal(len, wid); cx.fill();
      cx.strokeStyle = 'rgba(255,255,255,.45)'; cx.lineWidth = Math.max(1, r * .03); cx.beginPath(); cx.moveTo(0, -len * .15); cx.quadraticCurveTo(wid * .15, -len * .55, 0, -len * .86); cx.stroke();
      cx.restore();
    }
    // bud body / center
    var br = r * (.36 - .1 * o);
    var bg = cx.createRadialGradient(-br * .35, -br * .4, br * .1, 0, 0, br);
    if (o > .5) { bg.addColorStop(0, '#fff3a8'); bg.addColorStop(1, th.center); }
    else { bg.addColorStop(0, wilt ? '#b9a99a' : th.bud[0]); bg.addColorStop(1, wilt ? '#6d5f52' : th.bud[1]); }
    cx.fillStyle = bg; cx.beginPath(); cx.arc(0, 0, br, 0, 6.28); cx.fill();
    if (o > .5) { cx.fillStyle = 'rgba(120,70,0,.45)'; for (i = 0; i < 7; i++) { var a = i * 2.4; cx.beginPath(); cx.arc(Math.cos(a) * br * .5, Math.sin(a) * br * .5, br * .12, 0, 6.28); cx.fill(); } }
    else { cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = Math.max(1, r * .035); cx.beginPath(); cx.arc(0, 0, br * .62, -2.4, -1.2); cx.stroke(); }
    if (nd.lock) { cx.strokeStyle = '#ffd54a'; cx.lineWidth = Math.max(2, r * .07); cx.setLineDash([r * .12, r * .08]); cx.beginPath(); cx.arc(0, 0, r * .48, 0, 6.28); cx.stroke(); cx.setLineDash([]); }
    cx.restore();
  }
  function drawSun(nd, r, o, th, t) {
    var pulse = S.phase === 'idle' ? .5 + .5 * Math.sin(t * .005) : 0;
    var gg = cx.createRadialGradient(0, 0, r * .2, 0, 0, r * 1.15); gg.addColorStop(0, 'rgba(255,230,120,' + (.55 + .3 * pulse) + ')'); gg.addColorStop(1, 'rgba(255,200,80,0)');
    cx.fillStyle = gg; cx.beginPath(); cx.arc(0, 0, r * 1.15, 0, 6.28); cx.fill();
    cx.save(); cx.rotate(t * .0004);
    for (var i = 0; i < 12; i++) { cx.save(); cx.rotate(i * Math.PI / 6); cx.fillStyle = i % 2 ? '#ffc93c' : '#ffb21f'; petal(r * .62, r * .16); cx.fill(); cx.restore(); }
    cx.restore();
    for (var d = 0; d < 4; d++) { if (!(nd.m & (1 << d))) continue; cx.save(); cx.rotate(d * Math.PI / 2);
      var pg = cx.createLinearGradient(0, 0, 0, -r); pg.addColorStop(0, '#ff8a1f'); pg.addColorStop(1, '#ffe07a'); cx.fillStyle = pg; petal(r * .98, r * .3); cx.fill(); cx.restore(); }
    var g = cx.createRadialGradient(-r * .1, -r * .12, r * .04, 0, 0, r * .34); g.addColorStop(0, '#9b5a22'); g.addColorStop(1, '#5a2f10');
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r * .34, 0, 6.28); cx.fill();
    cx.fillStyle = 'rgba(255,210,120,.55)'; for (i = 0; i < 16; i++) { var a = i * 2.39996, rad = r * .27 * Math.sqrt((i + .5) / 16); cx.beginPath(); cx.arc(Math.cos(a) * rad, Math.sin(a) * rad, r * .028, 0, 6.28); cx.fill(); }
    cx.restore();
  }
  // icons
  function icon(kind, x, y, s, col) {
    cx.save(); cx.translate(x, y); cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = s * .11; cx.lineCap = 'round'; cx.lineJoin = 'round';
    if (kind === 'map') { for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) { rr(-s * .4 + i * s * .29, -s * .4 + j * s * .29, s * .22, s * .22, s * .05); cx.fill(); } }
    else if (kind === 'restart') { cx.beginPath(); cx.arc(0, 0, s * .32, -.6, 4.4); cx.stroke(); cx.beginPath(); cx.moveTo(s * .34, -s * .42); cx.lineTo(s * .3, -s * .14); cx.lineTo(s * .04, -s * .22); cx.stroke(); }
    else if (kind === 'hint') { cx.beginPath(); cx.arc(0, -s * .08, s * .26, 2.5, 7.0); cx.stroke(); cx.beginPath(); cx.moveTo(-s * .13, s * .2); cx.lineTo(s * .13, s * .2); cx.moveTo(-s * .09, s * .34); cx.lineTo(s * .09, s * .34); cx.stroke(); }
    else if (kind === 'snd' || kind === 'mute') { cx.beginPath(); cx.moveTo(-s * .38, -s * .13); cx.lineTo(-s * .2, -s * .13); cx.lineTo(0, -s * .32); cx.lineTo(0, s * .32); cx.lineTo(-s * .2, s * .13); cx.lineTo(-s * .38, s * .13); cx.closePath(); cx.fill();
      if (kind === 'snd') { cx.beginPath(); cx.arc(s * .05, 0, s * .2, -.8, .8); cx.stroke(); cx.beginPath(); cx.arc(s * .05, 0, s * .36, -.8, .8); cx.stroke(); }
      else { cx.beginPath(); cx.moveTo(s * .14, -s * .14); cx.lineTo(s * .38, s * .14); cx.moveTo(s * .38, -s * .14); cx.lineTo(s * .14, s * .14); cx.stroke(); } }
    else if (kind === 'next') { cx.beginPath(); cx.moveTo(-s * .25, 0); cx.lineTo(s * .25, 0); cx.moveTo(s * .05, -s * .22); cx.lineTo(s * .27, 0); cx.lineTo(s * .05, s * .22); cx.stroke(); }
    else if (kind === 'back') { cx.beginPath(); cx.moveTo(s * .25, 0); cx.lineTo(-s * .25, 0); cx.moveTo(-s * .05, -s * .22); cx.lineTo(-s * .27, 0); cx.lineTo(-s * .05, s * .22); cx.stroke(); }
    else if (kind === 'lock') { rr(-s * .26, -s * .04, s * .52, s * .4, s * .08); cx.fill(); cx.beginPath(); cx.arc(0, -s * .06, s * .17, Math.PI, 0); cx.stroke(); }
    cx.restore();
  }
  function star(x, y, r, on, sc) {
    cx.save(); cx.translate(x, y); cx.scale(sc || 1, sc || 1); cx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * .45 : r; cx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
    cx.closePath(); cx.fillStyle = on ? '#ffd23f' : 'rgba(255,255,255,.22)'; cx.fill(); if (on) { cx.strokeStyle = '#c7861a'; cx.lineWidth = r * .1; cx.stroke(); } cx.restore();
  }
  var BTN = [];
  function button(id, x, y, w, h, fill, label, ic, tcol) {
    BTN.push({ id: id, x: x, y: y, w: w, h: h });
    cx.save(); cx.fillStyle = 'rgba(0,0,0,.22)'; rr(x, y + 4, w, h, h / 2); cx.fill();
    cx.fillStyle = fill; rr(x, y, w, h, h / 2); cx.fill();
    cx.fillStyle = 'rgba(255,255,255,.22)'; rr(x + 4, y + 3, w - 8, h * .42, h / 3); cx.fill();
    if (ic && !label) icon(ic, x + w / 2, y + h / 2, h * .62, tcol || '#fff');
    else if (ic) { icon(ic, x + h * .55, y + h / 2, h * .5, tcol || '#fff'); text(label, x + w / 2 + h * .25, y + h / 2 + 1, Math.min(h * .36, 20), tcol || '#fff', 'center', 900, w - h * 1.1); }
    else text(label, x + w / 2, y + h / 2 + 1, Math.min(h * .4, 24), tcol || '#fff', 'center', 900, w - 16);
    cx.restore();
  }

  // ---------------- game flow ----------------
  function loadLevel(li) {
    S.li = li; S.lv = genLevel(li); S.taps = 0; S.phase = 'idle'; S.anim = null; S.rotA = {}; S.fx = []; S.msg = ''; S.hintGlow = -1;
    S.lv.open = {}; S.scr = 'play'; S.tut = li === 0 ? 1 : 0;
    if (li === 0) S.msg = T.tapBud; else if (li === 1) S.msg = T.goal; else if (li === PER) S.msg = T.stone; else if (li === PER * 2) S.msg = T.lock;
    S.msgT = 0; layout();
    try { if (BR) BR.platform.sendMessage('level_started', { world: S.lv.w + 1, level: li + 1 }); } catch (e) {}
  }
  function cellAt(px, py) {
    var c = LY.c, x = Math.floor((px - LY.bx) / c), y = Math.floor((py - LY.by) / c), n = S.lv.n;
    if (x < 0 || y < 0 || x >= n || y >= n) return -1; return y * n + x;
  }
  function tapCell(k) {
    var lv = S.lv, id = lv.g[k]; if (id < 0) return;
    var nd = lv.nodes[id];
    if (S.phase === 'fail') resetBlooms();
    if (nd.sun) { launch(); return; }
    if (nd.lock) { play('fail', .5); S.rotA[id] = { t: 0, shake: true }; return; }
    nd.m = rot(nd.m); S.taps++; S.rotA[id] = { t: 0 }; play('rotate', .8, .95 + Math.random() * .1);
    if (S.hintGlow === id) S.hintGlow = -1;
    if (S.tut === 1 && nodeSolvedAll()) { S.tut = 2; S.msg = T.tapSun; }
  }
  function nodeSolvedAll() { return simulate(S.lv).all; }
  function resetBlooms() { S.lv.open = {}; S.phase = 'idle'; S.anim = null; }
  function launch() {
    if (S.phase === 'run') return;
    resetBlooms(); var res = simulate(S.lv);
    S.anim = { t: 0, res: res, played: {} }; S.phase = 'run'; play('launch', .7);
    if (S.tut) { S.tut = 0; S.msg = ''; }
  }
  function finishRun() {
    var res = S.anim.res;
    if (res.all) {
      S.phase = 'win'; S.winT = 0;
      var par = S.lv.par, st = S.taps <= par ? 3 : S.taps <= par + 2 + Math.floor(par / 3) ? 2 : 1;
      S.stars = st; var old = S.prog.s[S.li] || 0; if (st > old) S.prog.s[S.li] = st;
      if (S.li + 1 > S.prog.u) S.prog.u = S.li + 1;
      save(['prog']); play('win', .9);
      for (var i = 0; i < st; i++) play('star', .55, 1 + i * .12, .55 + i * .25);
      for (i = 0; i < 70; i++) burst(W / 2, LY.by + LY.c * S.lv.n / 2, TH[S.lv.w].petal[i % 2], 1);
      try { if (BR) BR.platform.sendMessage('level_completed', { level: S.li + 1, stars: st }); } catch (e) {}
    } else {
      S.phase = 'fail'; S.msg = T.retry; S.msgT = 0; play('wilt', .8);
    }
  }
  function burst(x, y, col, big) {
    for (var i = 0; i < (big ? 1 : 10); i++) S.fx.push({ x: x, y: y, vx: (Math.random() - .5) * (big ? 14 : 5), vy: (Math.random() - .7) * (big ? 14 : 5), a: Math.random() * 6.28, va: (Math.random() - .5) * .3, l: 1, col: col, s: .6 + Math.random() * .8 });
  }
  function nextLevel() {
    var n = S.li + 1;
    if (n >= NL) { S.scr = 'map'; S.mapW = NW - 1; S.msg = T.allDone; return; }
    if (n >= 3) interstitial();
    loadLevel(n);
  }
  function useHint() {
    var lv = S.lv, best = -1;
    lv.nodes.forEach(function (nd, i) { if (best < 0 && nd.inner && !nd.lock && nd.m !== nd.sol && rot(nd.sol) !== nd.sol) best = i; });
    if (best < 0) lv.nodes.forEach(function (nd, i) { if (best < 0 && nd.inner && !nd.lock && nd.m !== nd.sol) best = i; });
    if (best < 0) return;
    lv.nodes[best].m = lv.nodes[best].sol; S.rotA[best] = { t: 0 }; S.hintGlow = best; play('sparkle', .9);
    if (S.phase === 'fail') resetBlooms();
  }

  // ---------------- input ----------------
  function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); if (ensureAC() && AC.state === 'suspended' && audible()) { try { AC.resume(); } catch (er) {} } startMusic();
    if (S.scr === 'load' || S.sysPause) return;
    var p = pt(e);
    for (var i = BTN.length - 1; i >= 0; i--) { var b = BTN[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { press(b.id); return; } }
    if (S.scr === 'play' && S.phase !== 'run' && S.phase !== 'win') { var k = cellAt(p.x, p.y); if (k >= 0) tapCell(k); }
  });
  function press(id) {
    play('click', .6);
    if (id === 'snd') { S.snd = !S.snd; applyAudio(); save(['snd']); if (S.snd) startMusic(); return; }
    if (id === 'map') { S.scr = 'map'; S.mapW = S.lv ? S.lv.w : 0; S.msg = ''; interstitial(); return; }
    if (id === 'restart') { S.lv.nodes.forEach(function (nd) { nd.m = nd.m; }); loadLevel(S.li); return; }
    if (id === 'hint') { rewarded(useHint); return; }
    if (id === 'next') { nextLevel(); return; }
    if (id === 'replay') { loadLevel(S.li); return; }
    if (id === 'wprev') { S.mapW = Math.max(0, S.mapW - 1); return; }
    if (id === 'wnext') { S.mapW = Math.min(NW - 1, S.mapW + 1); return; }
    if (id === 'back') { S.scr = 'play'; if (!S.lv) loadLevel(Math.min(S.prog.u, NL - 1)); return; }
    if (id.indexOf('L') === 0) { var li = +id.slice(1); if (li <= S.prog.u) loadLevel(li); else play('fail', .5); }
  }

  // ---------------- render ----------------
  var last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (S.sysPause || S.adOpen) dt = 0;
    BTN = [];
    S.gt = (S.gt || 0) + dt * 1000;
    if (S.scr === 'map') drawMap(S.gt); else drawPlay(S.gt, dt);
    if (S.sysPause) drawPaused();
  }
  function drawHUD() {
    var hb = LY.hb, b = LY.btn, y = (hb - b) / 2 + 6, th = TH[S.lv.w];
    button('map', 12, y, b, b, 'rgba(0,0,0,.28)', null, 'map');
    button('snd', W - 12 - b, y, b, b, 'rgba(0,0,0,.28)', null, (S.snd && !S.sdkMute) ? 'snd' : 'mute');
    text(T.level + ' ' + (S.li + 1), W / 2, y + b * .34, Math.min(26, b * .46), '#fff', 'center', 900, W - 2 * b - 40);
    var wn = T.worlds[S.lv.w]; text(wn, W / 2, y + b * .82, Math.min(14, b * .26), 'rgba(255,255,255,.85)', 'center', 700, W - 2 * b - 40);
    // turns + stars preview
    var par = S.lv.par, st = S.taps <= par ? 3 : S.taps <= par + 2 + Math.floor(par / 3) ? 2 : 1;
    var yy = hb + 22, sr = 9;
    cx.save(); cx.fillStyle = 'rgba(0,0,0,.25)'; rr(W / 2 - 92, yy - 15, 184, 30, 15); cx.fill(); cx.restore();
    for (var i = 0; i < 3; i++) star(W / 2 - 64 + i * 22, yy, sr, i < st);
    text(T.turns + ': ' + S.taps, W / 2 + 40, yy + 1, 15, '#fff', 'center', 800, 90);
  }
  function drawBottom() {
    var b = LY.btn, y = H - LY.bb + (LY.bb - b) / 2 - 4;
    button('restart', 16, y, b, b, 'rgba(0,0,0,.3)', null, 'restart');
    if (S.rewardedOk && S.phase !== 'win') { var w = Math.min(260, W - 2 * b - 80); button('hint', (W - w) / 2, y, w, b, '#7a52d6', T.hint, 'hint'); }
  }
  function drawBoard(t, dt) {
    var lv = S.lv, n = lv.n, c = LY.c, th = TH[lv.w], i, k;
    // board frame
    cx.save(); cx.fillStyle = 'rgba(0,0,0,.2)'; rr(LY.bx - 10, LY.by - 6, c * n + 20, c * n + 20, c * .3); cx.fill();
    cx.fillStyle = th.pad ? 'rgba(40,120,160,.55)' : 'rgba(70,45,25,.35)'; rr(LY.bx - 10, LY.by - 10, c * n + 20, c * n + 20, c * .3); cx.fill(); cx.restore();
    for (k = 0; k < n * n; k++) drawTile(LY.bx + (k % n) * c, LY.by + Math.floor(k / n) * c, c, th, k);
    lv.stones.forEach(function (s) { drawStone(LY.bx + (s % n) * c, LY.by + Math.floor(s / n) * c, c); });
    // pollen trails
    var A = S.anim;
    if (A) {
      A.t += dt;
      A.res.shots.forEach(function (s) {
        if (A.t < s.t0) return;
        var k2 = Math.min(1, (A.t - s.t0) / Math.max(.01, s.t1 - s.t0)), x0 = LY.bx + (s.x0 + .5) * c, y0 = LY.by + (s.y0 + .5) * c, x1 = LY.bx + (s.x1 + .5) * c, y1 = LY.by + (s.y1 + .5) * c;
        var px = x0 + (x1 - x0) * k2, py = y0 + (y1 - y0) * k2;
        cx.save(); cx.strokeStyle = 'rgba(255,240,150,' + (A.t > s.t1 + .4 ? Math.max(0, .5 - (A.t - s.t1 - .4)) : .5) + ')'; cx.lineWidth = c * .08; cx.lineCap = 'round'; cx.setLineDash([c * .05, c * .13]);
        cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(px, py); cx.stroke(); cx.setLineDash([]); cx.restore();
        if (k2 < 1) { var gr = cx.createRadialGradient(px, py, 0, px, py, c * .2); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.4, '#ffe066'); gr.addColorStop(1, 'rgba(255,220,80,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(px, py, c * .2, 0, 6.28); cx.fill(); }
        else if (!A.played[s.from + '_' + s.x1 + '_' + s.y1]) {
          A.played[s.from + '_' + s.x1 + '_' + s.y1] = 1;
          if (s.hit >= 0 && A.res.tm[s.hit] === s.t1) { var cnt = Object.keys(S.lv.open).length; S.lv.open[s.hit] = t; play(cnt % 2 ? 'hit2' : 'hit', .85, Math.min(1.6, 1 + cnt * .05)); for (var q = 0; q < 10; q++) burst(x1, y1, th.petal[q % 2]); }
          else if (s.stop === 'stone') play('tap', .5, .8);
        }
      });
      if (!S.lv.open[0]) S.lv.open[0] = t;
      if (A.t > A.res.end && S.phase === 'run') finishRun();
    }
    // flowers
    lv.nodes.forEach(function (nd, id) {
      var x = LY.bx + (nd.x + .5) * c, y = LY.by + (nd.y + .5) * c, ra = S.rotA[id], ang = 0;
      if (ra) { ra.t += dt; if (ra.shake) { ang = Math.sin(ra.t * 40) * .12 * Math.max(0, 1 - ra.t * 3); if (ra.t > .35) delete S.rotA[id]; } else { var kk = Math.min(1, ra.t / .16); ang = -Math.PI / 2 * (1 - (1 - Math.pow(1 - kk, 3))); if (kk >= 1) delete S.rotA[id]; } }
      var o = 0; if (lv.open[id]) o = Math.min(1, (t - lv.open[id]) / 260);
      if (S.phase === 'win') o = 1;
      var wilt = S.phase === 'fail' && !lv.open[id];
      if (wilt) ang += Math.sin(t * .02 + id) * .05;
      if (id === S.hintGlow) { cx.save(); cx.strokeStyle = 'rgba(255,255,255,' + (.5 + .4 * Math.sin(t * .008)) + ')'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, c * .47, 0, 6.28); cx.stroke(); cx.restore(); }
      drawFlower(nd, x, y, c, o, ang, th, t, wilt);
    });
    // tutorial hand
    if (S.tut === 1 || S.tut === 2) {
      var target = -1; if (S.tut === 2) target = 0; else lv.nodes.forEach(function (nd, ii) { if (target < 0 && nd.inner && nd.m !== nd.sol) target = ii; });
      if (target >= 0) { var nd2 = lv.nodes[target]; hand(LY.bx + (nd2.x + .62) * c, LY.by + (nd2.y + .62) * c, c, t); }
    }
  }
  function hand(x, y, c, t) {
    var k = .5 + .5 * Math.sin(t * .008), s = Math.max(16, c * .45) / 26;
    cx.save(); cx.translate(x + k * 6, y + k * 6); cx.scale(s, s);
    cx.beginPath(); cx.moveTo(4, 0); cx.lineTo(4, 14); cx.quadraticCurveTo(2, 12, 0, 13); cx.quadraticCurveTo(-1, 16, 3, 20); cx.lineTo(8, 26); cx.lineTo(18, 26);
    cx.quadraticCurveTo(21, 20, 21, 15); cx.lineTo(21, 10); cx.quadraticCurveTo(21, 8, 19, 8); cx.quadraticCurveTo(17, 8, 17, 10); cx.lineTo(17, 9); cx.quadraticCurveTo(17, 6, 14.5, 6);
    cx.quadraticCurveTo(12.5, 6, 12.5, 8.5); cx.quadraticCurveTo(12, 5.5, 10, 5.5); cx.quadraticCurveTo(8, 5.5, 8, 8); cx.lineTo(8, 0); cx.quadraticCurveTo(8, -2.5, 6, -2.5); cx.quadraticCurveTo(4, -2.5, 4, 0); cx.closePath();
    cx.fillStyle = '#fff'; cx.strokeStyle = '#3a2a1a'; cx.lineWidth = 1.6; cx.fill(); cx.stroke(); cx.restore();
  }
  function drawFx(dt) {
    S.fx = S.fx.filter(function (p) { return p.l > 0; });
    S.fx.forEach(function (p) { if (dt > 0) { p.x += p.vx; p.y += p.vy; p.vy += .25; p.vx *= .98; p.a += p.va; p.l -= dt * .9; }
      cx.save(); cx.globalAlpha = Math.max(0, p.l); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(p.s, p.s); cx.fillStyle = p.col; petal(10, 5); cx.fill(); cx.restore(); });
  }
  function drawMsg(dt) {
    if (!S.msg) return; S.msgT += dt;
    var fs = Math.max(14, Math.min(19, W * .042)), y = LY.by - 26;
    if (S.lv && S.lv.n && LY.by - LY.hb < 80) y = LY.by + LY.c * S.lv.n + 26;
    cx.font = font(fs, 800); var tw = Math.min(cx.measureText(S.msg).width + 30, W - 16);
    cx.save(); cx.globalAlpha = Math.min(1, S.msgT * 4); cx.fillStyle = 'rgba(20,30,20,.72)'; rr(W / 2 - tw / 2, y - fs, tw, fs * 2, fs); cx.fill();
    text(S.msg, W / 2, y + 1, fs, '#fff6c8', 'center', 800, W - 36); cx.restore();
  }
  function drawWin(t, dt) {
    S.winT += dt; var k = Math.min(1, S.winT / .4), cw = Math.min(360, W - 40), ch = Math.min(300, H * .6), x = (W - cw) / 2, y = (H - ch) / 2;
    cx.save(); cx.globalAlpha = k * .5; cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); cx.restore();
    cx.save(); cx.translate(W / 2, H / 2); var sc = .85 + .15 * (1 - Math.pow(1 - k, 3)); cx.scale(sc, sc); cx.translate(-W / 2, -H / 2);
    cx.fillStyle = 'rgba(0,0,0,.25)'; rr(x, y + 6, cw, ch, 28); cx.fill();
    cx.fillStyle = lingrad(y, y + ch, '#fffaf0', '#ffe9c9'); rr(x, y, cw, ch, 28); cx.fill();
    text(T.win, W / 2, y + ch * .16, Math.min(28, cw * .08), TH[S.lv.w].ink === '#e9e6ff' ? '#5a3fb0' : '#7a3d1c', 'center', 900, cw - 30);
    for (var i = 0; i < 3; i++) { var d = Math.max(0, Math.min(1, (S.winT - .5 - i * .25) * 4)); star(W / 2 - 62 + i * 62, y + ch * .42 - (i === 1 ? 10 : 0), 26, i < S.stars && d > 0, i < S.stars ? .6 + .4 * d : 1); }
    text(T.turns + ': ' + S.taps, W / 2, y + ch * .62, 18, '#8a5a3a', 'center', 800);
    cx.restore();
    if (k >= 1) { var bw = Math.min(220, cw - 40), bh = 54; button('next', (W - bw) / 2, y + ch - bh - 22, bw, bh, '#4caf50', T.next, 'next'); button('replay', x + 14, y + ch - bh - 22, bh, bh, '#c98a4a', null, 'restart'); }
  }
  function drawPlay(t, dt) {
    if (!S.lv) return;
    drawSky(t);
    if (!S.cover) drawHUD(); drawBoard(t, dt); drawFx(dt); if (!S.cover) { drawBottom(); drawMsg(dt); }
    if (S.phase === 'win') drawWin(t, dt);
  }
  function drawMap(t) {
    S.lv = S.lv || null; var w = S.mapW, th = TH[w], keepLv = S.lv; S.lv = { w: w }; drawSky(t); S.lv = keepLv;
    var b = LY.btn, top = 14;
    button('back', 12, top, b, b, 'rgba(0,0,0,.28)', null, 'back');
    button('snd', W - 12 - b, top, b, b, 'rgba(0,0,0,.28)', null, (S.snd && !S.sdkMute) ? 'snd' : 'mute');
    text(T.map, W / 2, top + b / 2, Math.min(26, W * .06), '#fff', 'center', 900, W - 2 * b - 40);
    var ty = top + b + 30; text(T.worlds[w], W / 2, ty, Math.min(24, W * .055), '#fff', 'center', 900, W - 140);
    cx.font = font(Math.min(24, W * .055), 900); var tw2 = Math.min(cx.measureText(T.worlds[w]).width, W - 140) / 2 + 14;
    if (w > 0) button('wprev', W / 2 - tw2 - 40, ty - 20, 40, 40, 'rgba(0,0,0,.3)', null, 'back');
    if (w < NW - 1) button('wnext', W / 2 + tw2, ty - 20, 40, 40, 'rgba(0,0,0,.3)', null, 'next');
    var cols = W > H ? 5 : 3, rows = Math.ceil(PER / cols), gw = Math.min(W - 40, cols * 96), gh = Math.min(H - ty - 60, rows * 100);
    var cs = Math.min(gw / cols, gh / rows), ox = (W - cs * cols) / 2, oy = ty + 34;
    for (var i = 0; i < PER; i++) {
      var li = w * PER + i, x = ox + (i % cols) * cs + cs * .1, y = oy + Math.floor(i / cols) * cs + cs * .05, s = cs * .8, open = li <= S.prog.u;
      BTN.push({ id: 'L' + li, x: x, y: y, w: s, h: s });
      cx.save(); cx.fillStyle = 'rgba(0,0,0,.25)'; rr(x, y + 4, s, s, s * .26); cx.fill();
      cx.fillStyle = open ? lingrad(y, y + s, th.petal[0], th.petal[1]) : 'rgba(0,0,0,.3)'; rr(x, y, s, s, s * .26); cx.fill();
      if (li === S.li && S.lv) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; rr(x, y, s, s, s * .26); cx.stroke(); }
      if (open) { text(String(li + 1), x + s / 2, y + s * .42, s * .34, '#fff', 'center', 900); var stc = S.prog.s[li] || 0; for (var j = 0; j < 3; j++) star(x + s / 2 - s * .24 + j * s * .24, y + s * .78, s * .09, j < stc); }
      else icon('lock', x + s / 2, y + s / 2, s * .42, 'rgba(255,255,255,.6)');
      cx.restore();
    }
    if (S.msg) { cx.font = font(16, 800); var tw = Math.min(cx.measureText(S.msg).width + 30, W - 16); cx.fillStyle = 'rgba(0,0,0,.4)'; rr(W / 2 - tw / 2, H - 50, tw, 34, 17); cx.fill(); text(S.msg, W / 2, H - 33, 16, '#fff6c8'); }
  }
  function drawPaused() {
    BTN = [];
    cx.save(); cx.fillStyle = 'rgba(10,20,10,.55)'; cx.fillRect(0, 0, W, H);
    var r = Math.min(56, W * .12); cx.fillStyle = 'rgba(255,255,255,.92)'; cx.beginPath(); cx.arc(W / 2, H / 2 - 20, r, 0, 6.28); cx.fill();
    cx.fillStyle = '#3d6b35'; rr(W / 2 - r * .36, H / 2 - 20 - r * .42, r * .24, r * .84, r * .08); cx.fill(); rr(W / 2 + r * .12, H / 2 - 20 - r * .42, r * .24, r * .84, r * .08); cx.fill();
    text(T.paused, W / 2, H / 2 + r + 6, Math.min(28, W * .07), '#fff', 'center', 900); cx.restore();
  }
  function drawLoad(p) {
    cx.fillStyle = lingrad(0, H, '#bfe8a6', '#5f9e4c'); cx.fillRect(0, 0, W, H);
    text('Petal Chain', W / 2, H * .42, Math.min(44, W * .1), '#fff', 'center', 900);
    var bw = Math.min(260, W * .6); cx.fillStyle = 'rgba(0,0,0,.25)'; rr((W - bw) / 2, H * .52, bw, 14, 7); cx.fill();
    cx.fillStyle = '#ffd23f'; rr((W - bw) / 2, H * .52, Math.max(14, bw * p), 14, 7); cx.fill();
  }

  // ---------------- boot ----------------
  async function boot() {
    BR = window.bridge || null;
    if (BR) { try { await BR.initialize(); } catch (e) { BR = null; } }
    resize();
    var stored = [null, null];
    if (BR) {
      try { var lang = (BR.platform.language || 'en').slice(0, 2); if (L[lang]) T = L[lang]; } catch (e) {}
      try { S.sdkMute = BR.platform.isAudioEnabled === false; BR.platform.on('audio_state_changed', function (on) { S.sdkMute = !on; applyAudio(); }); } catch (e) {}
      try { BR.platform.on('pause_state_changed', function (p) { S.sysPause = !!p; applyAudio(); }); } catch (e) {}
      try { BR.advertisement.on('interstitial_state_changed', function (st) { if (st === 'opened') { S.adOpen = true; applyAudio(); } else if (st === 'closed' || st === 'failed') { S.adOpen = false; applyAudio(); } }); } catch (e) {}
      try { BR.advertisement.on('rewarded_state_changed', function (st) {
        if (st === 'opened') { S.adOpen = true; applyAudio(); }
        else if (st === 'rewarded') { var cb = rewardCb; rewardCb = null; if (cb) cb(); }
        else if (st === 'closed' || st === 'failed') { S.adOpen = false; rewardCb = null; applyAudio(); }
      }); } catch (e) {}
      try { S.rewardedOk = BR.advertisement.isRewardedSupported !== false; } catch (e) { S.rewardedOk = false; }
      try { stored = await BR.storage.get(['prog', 'snd']); } catch (e) {}
    } else S.rewardedOk = true;
    try { var pr = JSON.parse(stored[0] || 'null'); if (pr && typeof pr.u === 'number') S.prog = { u: Math.min(pr.u, NL - 1), s: pr.s || [] }; } catch (e) {}
    S.snd = stored[1] !== '0';
    drawLoad(0);
    await loadAudio(function (p) { drawLoad(p); try { if (BR) BR.setGameLoadingProgress(Math.round(p * 100)); } catch (e) {} });
    applyAudio();
    loadLevel(Math.min(S.prog.u, NL - 1));
    requestAnimationFrame(function (t) { frame(t); requestAnimationFrame(function () { try { if (BR) BR.platform.sendMessage('game_ready'); } catch (e) {} }); });
  }
  boot();
})();
