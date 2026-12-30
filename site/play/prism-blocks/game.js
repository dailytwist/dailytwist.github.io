(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var SDK = null;

  // ---------- texts ----------
  var L = {
    en: { sub: 'Drag the blocks. Fill rows, columns and squares!', h1: '↔ Rows', h2: '↕ Columns', h3: '▦ 3×3', play: 'PLAY', resume: 'CONTINUE', best: 'BEST', over: 'NO MORE MOVES', score: 'SCORE', nb: 'NEW BEST!', revive: 'WATCH AD · REVIVE', again: 'PLAY AGAIN', pause: 'PAUSED', unpause: 'RESUME', restart: 'NEW GAME', combo: 'COMBO', great: ['GOOD!', 'GREAT!', 'AMAZING!', 'UNBELIEVABLE!'] },
    es: { sub: '¡Arrastra los bloques. Llena filas, columnas y cuadros!', h1: '↔ Filas', h2: '↕ Columnas', h3: '▦ 3×3', play: 'JUGAR', resume: 'CONTINUAR', best: 'RÉCORD', over: 'SIN MOVIMIENTOS', score: 'PUNTOS', nb: '¡NUEVO RÉCORD!', revive: 'VER ANUNCIO · REVIVIR', again: 'OTRA VEZ', pause: 'PAUSA', unpause: 'SEGUIR', restart: 'NUEVA PARTIDA', combo: 'COMBO', great: ['¡BIEN!', '¡GENIAL!', '¡INCREÍBLE!', '¡IMPRESIONANTE!'] },
    fr: { sub: 'Glisse les blocs. Remplis lignes, colonnes et carrés !', h1: '↔ Lignes', h2: '↕ Colonnes', h3: '▦ 3×3', play: 'JOUER', resume: 'CONTINUER', best: 'RECORD', over: 'PLUS DE COUPS', score: 'SCORE', nb: 'NOUVEAU RECORD !', revive: 'VOIR PUB · REVIVRE', again: 'REJOUER', pause: 'PAUSE', unpause: 'REPRENDRE', restart: 'NOUVELLE PARTIE', combo: 'COMBO', great: ['BIEN !', 'SUPER !', 'GÉNIAL !', 'INCROYABLE !'] },
    pt: { sub: 'Arraste os blocos. Complete linhas, colunas e quadrados!', h1: '↔ Linhas', h2: '↕ Colunas', h3: '▦ 3×3', play: 'JOGAR', resume: 'CONTINUAR', best: 'RECORDE', over: 'SEM JOGADAS', score: 'PONTOS', nb: 'NOVO RECORDE!', revive: 'VER ANÚNCIO · REVIVER', again: 'DE NOVO', pause: 'PAUSA', unpause: 'VOLTAR', restart: 'NOVO JOGO', combo: 'COMBO', great: ['BOM!', 'ÓTIMO!', 'INCRÍVEL!', 'INACREDITÁVEL!'] },
    de: { sub: 'Zieh die Blöcke. Fülle Reihen, Spalten und Quadrate!', h1: '↔ Reihen', h2: '↕ Spalten', h3: '▦ 3×3', play: 'SPIELEN', resume: 'WEITER', best: 'REKORD', over: 'KEINE ZÜGE MEHR', score: 'PUNKTE', nb: 'NEUER REKORD!', revive: 'WERBUNG · WIEDERBELEBEN', again: 'NOCHMAL', pause: 'PAUSE', unpause: 'WEITER', restart: 'NEUES SPIEL', combo: 'KOMBO', great: ['GUT!', 'SUPER!', 'FANTASTISCH!', 'UNGLAUBLICH!'] },
    ru: { sub: 'Перетаскивай блоки. Заполняй ряды, столбцы и квадраты!', h1: '↔ Ряды', h2: '↕ Столбцы', h3: '▦ 3×3', play: 'ИГРАТЬ', resume: 'ПРОДОЛЖИТЬ', best: 'РЕКОРД', over: 'НЕТ ХОДОВ', score: 'ОЧКИ', nb: 'НОВЫЙ РЕКОРД!', revive: 'РЕКЛАМА · ВОСКРЕСИТЬ', again: 'ЕЩЁ РАЗ', pause: 'ПАУЗА', unpause: 'ДАЛЬШЕ', restart: 'НОВАЯ ИГРА', combo: 'КОМБО', great: ['ХОРОШО!', 'ОТЛИЧНО!', 'ПОТРЯСАЮЩЕ!', 'НЕВЕРОЯТНО!'] },
    tr: { sub: 'Blokları sürükle. Satır, sütun ve kareleri doldur!', h1: '↔ Satır', h2: '↕ Sütun', h3: '▦ 3×3', play: 'OYNA', resume: 'DEVAM', best: 'REKOR', over: 'HAMLE KALMADI', score: 'SKOR', nb: 'YENİ REKOR!', revive: 'REKLAM İZLE · CANLAN', again: 'TEKRAR', pause: 'DURAKLATILDI', unpause: 'DEVAM', restart: 'YENİ OYUN', combo: 'KOMBO', great: ['İYİ!', 'HARİKA!', 'MUHTEŞEM!', 'İNANILMAZ!'] },
    ar: { sub: 'اسحب القطع واملأ الصفوف والأعمدة والمربعات!', h1: '↔ صفوف', h2: '↕ أعمدة', h3: '▦ 3×3', play: 'العب', resume: 'متابعة', best: 'الأفضل', over: 'لا توجد حركات', score: 'النقاط', nb: 'رقم قياسي جديد!', revive: 'شاهد إعلانًا · إحياء', again: 'العب مجددًا', pause: 'متوقف', unpause: 'استئناف', restart: 'لعبة جديدة', combo: 'كومبو', great: ['جيد!', 'رائع!', 'مذهل!', 'لا يصدق!'] }
  };
  var M = {
    en: { lvl: 'LEVEL', ms: 'MISSIONS', done: 'MISSION COMPLETE!', theme: 'NEW GEM COLORS UNLOCKED!', next: 'New colors at level', xp: 'XP', m: { score: 'Score {n} in one game', lines: 'Clear {n} lines in one game', combo: 'Get a combo x{n}', boxes: 'Clear {n} squares 3×3 in one game', pieces: 'Place {n} blocks in one game' } },
    es: { lvl: 'NIVEL', ms: 'MISIONES', done: '¡MISIÓN CUMPLIDA!', theme: '¡NUEVOS COLORES!', next: 'Nuevos colores en nivel', xp: 'XP', m: { score: 'Haz {n} puntos en una partida', lines: 'Borra {n} líneas en una partida', combo: 'Logra un combo x{n}', boxes: 'Borra {n} cuadros 3×3 en una partida', pieces: 'Coloca {n} bloques en una partida' } },
    fr: { lvl: 'NIVEAU', ms: 'MISSIONS', done: 'MISSION ACCOMPLIE !', theme: 'NOUVELLES COULEURS !', next: 'Nouvelles couleurs au niveau', xp: 'XP', m: { score: 'Fais {n} points en une partie', lines: 'Efface {n} lignes en une partie', combo: 'Fais un combo x{n}', boxes: 'Efface {n} carrés 3×3 en une partie', pieces: 'Pose {n} blocs en une partie' } },
    pt: { lvl: 'NÍVEL', ms: 'MISSÕES', done: 'MISSÃO CUMPRIDA!', theme: 'NOVAS CORES!', next: 'Novas cores no nível', xp: 'XP', m: { score: 'Faça {n} pontos numa partida', lines: 'Limpe {n} linhas numa partida', combo: 'Faça um combo x{n}', boxes: 'Limpe {n} quadrados 3×3 numa partida', pieces: 'Coloque {n} blocos numa partida' } },
    de: { lvl: 'LEVEL', ms: 'MISSIONEN', done: 'MISSION ERFÜLLT!', theme: 'NEUE FARBEN!', next: 'Neue Farben ab Level', xp: 'XP', m: { score: '{n} Punkte in einem Spiel', lines: '{n} Reihen in einem Spiel räumen', combo: 'Kombo x{n} schaffen', boxes: '{n} 3×3-Quadrate in einem Spiel räumen', pieces: '{n} Blöcke in einem Spiel legen' } },
    ru: { lvl: 'УРОВЕНЬ', ms: 'ЗАДАНИЯ', done: 'ЗАДАНИЕ ВЫПОЛНЕНО!', theme: 'НОВЫЕ ЦВЕТА!', next: 'Новые цвета на уровне', xp: 'XP', m: { score: 'Набери {n} очков за игру', lines: 'Убери {n} линий за игру', combo: 'Сделай комбо x{n}', boxes: 'Убери {n} квадратов 3×3 за игру', pieces: 'Поставь {n} блоков за игру' } },
    tr: { lvl: 'SEVİYE', ms: 'GÖREVLER', done: 'GÖREV TAMAM!', theme: 'YENİ RENKLER!', next: 'Yeni renkler seviye', xp: 'XP', m: { score: 'Bir oyunda {n} puan yap', lines: 'Bir oyunda {n} çizgi temizle', combo: 'x{n} kombo yap', boxes: 'Bir oyunda {n} adet 3×3 kare temizle', pieces: 'Bir oyunda {n} blok yerleştir' } },
    ar: { lvl: 'المستوى', ms: 'المهام', done: 'اكتملت المهمة!', theme: 'ألوان جديدة!', next: 'ألوان جديدة في المستوى', xp: 'XP', m: { score: 'اجمع {n} نقطة في لعبة واحدة', lines: 'امسح {n} صفوف في لعبة واحدة', combo: 'حقق كومبو x{n}', boxes: 'امسح {n} مربعات 3×3 في لعبة واحدة', pieces: 'ضع {n} قطعة في لعبة واحدة' } }
  };
  var lang = ((navigator.language || 'en').slice(0, 2)).toLowerCase();
  var T = L[lang] || L.en, TM = M[lang] || M.en;

  // ---------- pieces ----------
  var SHAPES = [
    [[0,0]], [[0,0],[1,0]], [[0,0],[0,1]], [[0,0],[1,0],[2,0]], [[0,0],[0,1],[0,2]],
    [[0,0],[1,0],[2,0],[3,0]], [[0,0],[0,1],[0,2],[0,3]], [[0,0],[1,0],[2,0],[3,0],[4,0]], [[0,0],[0,1],[0,2],[0,3],[0,4]],
    [[0,0],[1,0],[0,1],[1,1]], [[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],
    [[0,0],[0,1],[1,1]], [[1,0],[0,1],[1,1]], [[0,0],[1,0],[0,1]], [[0,0],[1,0],[1,1]],
    [[0,0],[0,1],[0,2],[1,2]], [[1,0],[1,1],[1,2],[0,2]], [[0,0],[1,0],[2,0],[0,1]], [[0,0],[1,0],[2,0],[2,1]],
    [[0,0],[1,0],[1,1],[1,2]], [[0,0],[1,0],[0,1],[0,2]], [[0,1],[1,1],[2,1],[2,0]], [[0,0],[0,1],[1,1],[2,1]],
    [[0,0],[1,0],[2,0],[1,1]], [[1,0],[0,1],[1,1],[2,1]], [[0,0],[0,1],[0,2],[1,1]], [[1,0],[1,1],[1,2],[0,1]],
    [[0,0],[1,0],[1,1],[2,1]], [[1,0],[2,0],[0,1],[1,1]], [[0,0],[0,1],[1,1],[1,2]], [[1,0],[1,1],[0,1],[0,2]],
    [[0,0],[1,1]], [[1,0],[0,1]], [[0,0],[0,1],[0,2],[1,2],[2,2]], [[0,0],[1,0],[2,0],[0,1],[0,2]]
  ];
  var W8 = [3,4,4,5,5,4,4,2,2,6,1,4,4,4,4,3,3,3,3,3,3,3,3,4,4,4,4,3,3,3,3,2,2,2,2];
  var THEMES = [
    [[255,107,203],[125,249,255],[255,209,102],[94,240,160],[199,125,255],[255,140,90],[110,160,255]],
    [[255,94,98],[255,180,60],[255,230,90],[255,120,170],[250,150,110],[255,210,140],[230,90,140]],
    [[60,220,200],[90,170,255],[140,240,255],[70,200,140],[160,140,255],[120,230,210],[60,140,220]],
    [[200,255,90],[120,255,140],[255,255,120],[90,230,200],[180,240,110],[140,220,90],[230,255,170]],
    [[255,215,120],[235,190,90],[255,240,190],[210,170,110],[255,200,150],[245,225,160],[200,160,80]],
    [[255,120,255],[170,110,255],[110,130,255],[255,90,180],[210,150,255],[140,200,255],[255,170,230]]
  ];
  var COLORS = THEMES[0].slice();
  var META = { xp: 0, lvl: 1, done: 0, ms: null, theme: 0 };
  function needXp(l) { return 250 + l * 200; }
  function themeFor(l) { return Math.min(THEMES.length - 1, Math.floor((l - 1) / 2)); }
  function applyTheme() { META.theme = themeFor(META.lvl); var t = THEMES[META.theme]; for (var i = 0; i < t.length; i++) COLORS[i] = t[i]; }
  var MTYPES = ['score', 'lines', 'combo', 'boxes', 'pieces'];
  function mkMission(k) {
    var tier = Math.floor(META.done / 3), t = MTYPES[(META.done * 7 + k * 3 + tier) % MTYPES.length], n;
    if (t === 'score') n = 300 + tier * 250 + k * 100;
    else if (t === 'lines') n = 6 + tier * 4 + k * 2;
    else if (t === 'combo') n = Math.min(8, 2 + tier + (k > 1 ? 1 : 0));
    else if (t === 'boxes') n = 2 + tier * 2 + k;
    else n = 25 + tier * 15 + k * 5;
    return { t: t, n: n, p: 0 };
  }
  function ensureMs() { if (!META.ms || META.ms.length !== 3) { META.ms = [mkMission(0), mkMission(1), mkMission(2)]; } }
  function mText(m) { return TM.m[m.t].replace('{n}', m.n); }
  function saveMeta() { store('meta', JSON.stringify({ x: META.xp, l: META.lvl, d: META.done, m: META.ms })); }
  function loadMeta() { try { var o = JSON.parse(fetchK('meta') || 'null'); if (o) { META.xp = o.x || 0; META.lvl = o.l || 1; META.done = o.d || 0; META.ms = o.m || null; } } catch (e) {} ensureMs(); applyTheme(); }
  function runVal(t) { var R = S.run || {}; return t === 'score' ? S.score : t === 'lines' ? (R.lines || 0) : t === 'combo' ? (R.combo || 0) : t === 'boxes' ? (R.boxes || 0) : (R.pieces || 0); }
  function checkMissions() {
    if (!META.ms) return;
    META.ms.forEach(function (m, k) {
      var v = runVal(m.t); if (v > m.p) m.p = Math.min(v, m.n);
      if (m.p >= m.n && !m.ok) {
        m.ok = true; META.done++; S.run.bonus = (S.run.bonus || 0) + 150;
        floatText(W / 2, by + bs * (0.6 + 0.09 * (S.run.mc = (S.run.mc || 0) + 1) % 3), '★ ' + TM.done, '#5ef0a0', 0.72); play('best', .7); happy();
      }
    });
  }
  function refreshMs() { META.ms = META.ms.map(function (m, k) { return m.ok ? mkMission(k) : { t: m.t, n: m.n, p: 0 }; }); }
  function msHtml() {
    return META.ms.map(function (m) { var pc = Math.round(100 * Math.min(1, m.p / m.n)); return '<div class="ms' + (m.ok ? ' ok' : '') + '"><div class="mt">' + (m.ok ? '✓ ' : '') + mText(m) + '</div><div class="mb"><i style="width:' + pc + '%"></i></div></div>'; }).join('');
  }
  function lvlHtml() {
    var nx = needXp(META.lvl), pc = Math.round(100 * META.xp / nx), nt = themeFor(META.lvl) < THEMES.length - 1 ? '<div class="nt">' + TM.next + ' ' + (2 * (themeFor(META.lvl) + 1) + 1) + '</div>' : '';
    return '<div class="lv"><b>' + TM.lvl + ' ' + META.lvl + '</b><span>' + META.xp + ' / ' + nx + ' ' + TM.xp + '</span></div><div class="mb big2"><i style="width:' + pc + '%"></i></div>' + nt;
  }
  function renderMeta() {
    ['metaMenu', 'metaOver'].forEach(function (id) { var e = $(id); if (e) e.innerHTML = lvlHtml() + '<div class="mh">' + TM.ms + '</div>' + msHtml(); });
  }
  function awardXp() {
    var gain = Math.round(S.score / 4) + (S.run.bonus || 0), up = false;
    META.xp += gain;
    while (META.xp >= needXp(META.lvl)) { META.xp -= needXp(META.lvl); META.lvl++; up = true; }
    var oldT = META.theme; applyTheme();
    saveMeta(); renderMeta();
    var g = $('xpGain'); if (g) g.textContent = '+' + gain + ' ' + TM.xp + (META.theme !== oldT ? '  ·  ' + TM.theme : (up ? '  ·  ' + TM.lvl + ' ' + META.lvl + '!' : ''));
  }

  var N = 9;
  var S = { boot0: Date.now(), board: [], tray: [null, null, null], score: 0, best: 0, combo: 0, moves: 0, state: 'menu', sound: true, sdkMute: false, revived: false, drag: null, fx: [], texts: [], shake: 0, shown: 0, lastAd: 0, games: 0 };
  function emptyBoard() { S.board = []; for (var i = 0; i < N * N; i++) S.board.push(0); }

  // ---------- SDK helpers (CrazyGames or Playgama) ----------
  var PG = window.bridge || null, PGD = {};
  function env() { try { return SDK ? SDK.environment : 'none'; } catch (e) { return 'none'; } }
  function sdkOk() { var e = env(); return e === 'crazygames' || e === 'local'; }
  function pgMsg(m) { try { if (PG) PG.platform.sendMessage(m); } catch (e) {} }
  function gStart() { try { if (sdkOk()) SDK.game.gameplayStart(); } catch (e) {} pgMsg('gameplay_started'); }
  function gStop() { try { if (sdkOk()) SDK.game.gameplayStop(); } catch (e) {} pgMsg('gameplay_stopped'); }
  function happy() { try { if (sdkOk()) SDK.game.happytime(); } catch (e) {} }
  function store(k, v) { try { if (sdkOk()) SDK.data.setItem(k, v); else if (PG) { PGD[k] = v; PG.storage.set(k, v); } else localStorage.setItem('pb_' + k, v); } catch (e) {} }
  function fetchK(k) { try { return sdkOk() ? SDK.data.getItem(k) : (PG ? (PGD[k] == null ? null : PGD[k]) : localStorage.getItem('pb_' + k)); } catch (e) { return null; } }
  function adsOk(type) {
    if (sdkOk()) return true;
    if (!PG) return false;
    try { return type === 'rewarded' ? !!PG.advertisement.isRewardedSupported : !!PG.advertisement.isInterstitialSupported; } catch (e) { return false; }
  }
  var adPlaying = false;
  function ad(type, onDone, onReward) {
    if (!adsOk(type)) { onDone && onDone(false); return; }
    var fin = false;
    function end(ok) { if (fin) return; fin = true; adPlaying = false; applyMute(); if (ok && onReward) onReward(); onDone && onDone(ok); }
    if (sdkOk()) {
      try {
        SDK.ad.requestAd(type, {
          adStarted: function () { adPlaying = true; applyMute(); },
          adFinished: function () { end(true); },
          adError: function () { end(false); }
        });
      } catch (e) { end(false); }
      return;
    }
    try {
      if (type === 'rewarded') {
        var got = false;
        var h = function (st) {
          if (st === 'opened') { adPlaying = true; applyMute(); }
          if (st === 'rewarded') got = true;
          if (st === 'closed' || st === 'failed') { try { PG.advertisement.off('rewarded_state_changed', h); } catch (e) {} end(got); }
        };
        PG.advertisement.on('rewarded_state_changed', h); PG.advertisement.showRewarded();
      } else {
        var h2 = function (st) {
          if (st === 'opened') { adPlaying = true; applyMute(); }
          if (st === 'closed' || st === 'failed') { try { PG.advertisement.off('interstitial_state_changed', h2); } catch (e) {} end(st === 'closed'); }
        };
        PG.advertisement.on('interstitial_state_changed', h2); PG.advertisement.showInterstitial();
        setTimeout(function () { var s2 = PG.advertisement.interstitialState; if (s2 !== 'opened' && s2 !== 'loading') end(false); }, 2500);
      }
    } catch (e) { end(false); }
  }

  // ---------- audio (recorded CC0 files: Kenney.nl + MintoDog/OpenGameArt) ----------
  var AC = null, master = null, sfxBus = null, musBus = null, BUF = {}, musSrc = null, hidden = false;
  var SNDS = ['pick', 'place', 'clear1', 'clear2', 'combo', 'bad', 'click', 'revive', 'over', 'best', 'music'];
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination);
      sfxBus = AC.createGain(); sfxBus.gain.value = .9; sfxBus.connect(master); musBus = AC.createGain(); musBus.gain.value = .32; musBus.connect(master); loadSounds(); } catch (e) {} }
    return AC;
  }
  function loadSounds() {
    SNDS.forEach(function (n) {
      fetch('audio/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
        return new Promise(function (res, rej) { AC.decodeAudioData(ab, res, rej); });
      }).then(function (b) { BUF[n] = b; if (n === 'music') startMusic(); }).catch(function () {});
    });
  }
  function audible() { return S.sound && !S.sdkMute && !adPlaying && !hidden && !S.sysPause; }
  function startMusic() {
    if (musSrc || !BUF.music || !AC) return;
    try { musSrc = AC.createBufferSource(); musSrc.buffer = BUF.music; musSrc.loop = true; musSrc.loopStart = 0.03; musSrc.loopEnd = BUF.music.duration - 0.03; musSrc.connect(musBus); musSrc.start(0, 0.03); } catch (e) { musSrc = null; }
  }
  function applyMute() {
    var on = audible();
    if (master && AC) { try { master.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, .03); } catch (e) { master.gain.value = on ? 1 : 0; } }
    if (AC) { try { if (on && AC.state === 'suspended') AC.resume(); else if (!on && AC.state === 'running') AC.suspend(); } catch (e) {} }
    $('snd').classList.toggle('off', !(S.sound && !S.sdkMute));
  }
  function play(n, vol, rate, delay) {
    if (!audible() || !AC || !BUF[n]) return;
    try { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 1 : vol; s.connect(g); g.connect(sfxBus); s.start(AC.currentTime + (delay || 0)); } catch (e) {}
  }
  function sPick() { play('pick', .7, 1.1); }
  function sPlace() { play('place', .9, .95 + Math.random() * .1); }
  function sClear(n, combo) { var st = Math.min(combo, 6); for (var i = 0; i < Math.min(2 + n, 6); i++) play(i % 2 ? 'clear2' : 'clear1', .8, 1 + (i + st) * .06, i * .07); if (combo > 1) play('combo', .7, 1 + Math.min(combo, 5) * .04, .12); }
  function sBad() { play('bad', .6); }
  function sOver() { play('over', .9); }
  function sBest() { play('best', .9); }
  function sClick() { play('click', .6); }
  document.addEventListener('visibilitychange', function () { hidden = document.hidden; applyMute(); });
  window.addEventListener('pointerdown', function () { var c = ac(); if (c && c.state === 'suspended' && audible()) c.resume(); startMusic(); }, true);

  // ---------- layout ----------
  var cv = $('c'), cx = cv.getContext('2d'), W, H, DPR, cell, bx, by, bs, trayRects = [], land = false;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    land = W > H * 1.05;
    var topPad = 86;
    if (land) {
      bs = Math.min(H - topPad - 30, (W - 60) * 0.58); bs = Math.floor(bs / N) * N; cell = bs / N;
      bx = Math.max(20, (W - bs - bs * 0.42 - 40) / 2); by = topPad + (H - topPad - 20 - bs) / 2;
      var tx = bx + bs + 40, tw = Math.min(bs * 0.42, W - tx - 20), th = bs / 3;
      trayRects = [0, 1, 2].map(function (i) { return { x: tx, y: by + i * th, w: tw, h: th }; });
    } else {
      bs = Math.min(W - 24, (H - topPad - 40) * 0.68); bs = Math.floor(bs / N) * N; cell = bs / N;
      bx = (W - bs) / 2; by = topPad + 6;
      var ty = by + bs + 14, tH = Math.min(H - ty - 64, bs * 0.4), tW = bs / 3;
      trayRects = [0, 1, 2].map(function (i) { return { x: bx + i * tW, y: ty, w: tW, h: tH }; });
    }
  }
  window.addEventListener('resize', resize);

  // ---------- generation ----------
  function rndShape() {
    var tot = 0, i; for (i = 0; i < W8.length; i++) tot += W8[i];
    var r = Math.random() * tot; for (i = 0; i < W8.length; i++) { r -= W8[i]; if (r <= 0) return i; } return 0;
  }
  function dims(sh) { var mx = 0, my = 0; sh.forEach(function (p) { mx = Math.max(mx, p[0]); my = Math.max(my, p[1]); }); return [mx + 1, my + 1]; }
  function fits(sh, gx, gy) {
    for (var k = 0; k < sh.length; k++) { var x = gx + sh[k][0], y = gy + sh[k][1]; if (x < 0 || y < 0 || x >= N || y >= N || S.board[y * N + x]) return false; } return true;
  }
  function canPlace(sh) { for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (fits(sh, x, y)) return true; return false; }
  function newTray() {
    // try to guarantee at least one placeable piece
    for (var tries = 0; tries < 30; tries++) {
      var t = [0, 1, 2].map(function () { var s = rndShape(); return { s: s, c: 1 + Math.floor(Math.random() * COLORS.length) }; });
      if (t.some(function (p) { return canPlace(SHAPES[p.s]); }) || tries === 29) { S.tray = t; return; }
    }
  }

  // ---------- game flow ----------
  function newGame() {
    emptyBoard(); S.score = 0; S.combo = 0; S.moves = 0; S.revived = false; S.fx = []; S.texts = []; S.run = { lines: 0, boxes: 0, combo: 0, pieces: 0, bonus: 0 }; if (META.ms) { refreshMs(); saveMeta(); renderMeta(); }
    newTray(); S.state = 'play'; S.shown = 0; saveGame(); showOv(null); $('menuBtn').style.display = 'block'; gStart();
  }
  function saveGame() {
    store('best', String(S.best));
    if (S.state === 'play') { store('game', JSON.stringify({ b: S.board, t: S.tray, s: S.score, c: S.combo, r: S.revived, u: S.run })); saveMeta(); }
    else store('game', '');
  }
  function showOv(id) { ['menu', 'over', 'pausem'].forEach(function (k) { $(k).classList.toggle('on', k === id); }); }
  function checkOver() {
    var any = false;
    S.tray.forEach(function (p) { if (p && canPlace(SHAPES[p.s])) any = true; });
    if (!any && S.tray.some(function (p) { return p; })) gameOver();
  }
  function gameOver() {
    S.state = 'over'; gStop(); sOver(); S.games++; awardXp();
    var nb = S.score > S.best; if (nb) { S.best = S.score; happy(); sBest(); }
    saveGame();
    $('final').textContent = S.score; $('t_new').style.display = nb && S.score > 0 ? 'block' : 'none';
    $('bestOver').textContent = T.best + ': ' + S.best;
    $('revive').style.display = (!S.revived && adsOk('rewarded')) ? 'block' : 'none';
    setTimeout(function () { if (S.state === 'over') { showOv('over'); $('menuBtn').style.display = 'none'; } }, 700);
  }
  function revive() { play("revive", .8);
    S.revived = true;
    // clear the 3 most-filled rows and give small pieces
    var rows = []; for (var y = 0; y < N; y++) { var c = 0; for (var x = 0; x < N; x++) if (S.board[y * N + x]) c++; rows.push([c, y]); }
    rows.sort(function (a, b) { return b[0] - a[0]; });
    for (var k = 0; k < 3; k++) { var yy = rows[k][1]; for (var xx = 0; xx < N; xx++) { if (S.board[yy * N + xx]) burst(xx, yy, S.board[yy * N + xx]); S.board[yy * N + xx] = 0; } }
    S.tray = [{ s: 0, c: 2 }, { s: 1, c: 4 }, { s: 13, c: 1 }];
    S.state = 'play'; showOv(null); $('menuBtn').style.display = 'block'; saveGame(); gStart(); sClear(3, 1);
  }

  function place(i, gx, gy) {
    var p = S.tray[i], sh = SHAPES[p.s];
    sh.forEach(function (q) { S.board[(gy + q[1]) * N + gx + q[0]] = p.c; });
    S.tray[i] = null; S.score += sh.length; S.moves++; S.run.pieces++;
    if (S.tut) { S.tut = false; store('tut', '1'); }
    sPlace();
    // find clears
    var rows = [], cols = [], boxes = [], x, y, b;
    for (y = 0; y < N; y++) { for (x = 0; x < N && S.board[y * N + x]; x++); if (x === N) rows.push(y); }
    for (x = 0; x < N; x++) { for (y = 0; y < N && S.board[y * N + x]; y++); if (y === N) cols.push(x); }
    for (b = 0; b < 9; b++) { var ox = (b % 3) * 3, oy = Math.floor(b / 3) * 3, full = true; for (var k = 0; k < 9; k++) if (!S.board[(oy + Math.floor(k / 3)) * N + ox + k % 3]) full = false; if (full) boxes.push(b); }
    var n = rows.length + cols.length + boxes.length;
    if (n) {
      var kill = {};
      rows.forEach(function (yy) { for (var xx = 0; xx < N; xx++) kill[yy * N + xx] = 1; });
      cols.forEach(function (xx) { for (var yy = 0; yy < N; yy++) kill[yy * N + xx] = 1; });
      boxes.forEach(function (bb) { var ox2 = (bb % 3) * 3, oy2 = Math.floor(bb / 3) * 3; for (var k2 = 0; k2 < 9; k2++) kill[(oy2 + Math.floor(k2 / 3)) * N + ox2 + k2 % 3] = 1; });
      Object.keys(kill).forEach(function (idx) { idx = +idx; burst(idx % N, Math.floor(idx / N), S.board[idx]); S.board[idx] = 0; });
      S.combo++; S.run.lines += rows.length + cols.length; S.run.boxes += boxes.length; if (S.combo > S.run.combo) S.run.combo = S.combo;
      var pts = (n * 18 + (n - 1) * 20) * S.combo;
      S.score += pts;
      var cxp = bx + (gx + dims(sh)[0] / 2) * cell, cyp = by + (gy + dims(sh)[1] / 2) * cell;
      floatText(cxp, cyp, '+' + pts, '#ffd166', 1);
      floatText(W / 2, by + bs * 0.42, T.great[Math.min(3, n - 1 + (S.combo > 2 ? 1 : 0))] + (S.combo > 1 ? '  ' + T.combo + ' x' + S.combo : ''), '#ffffff', 1.6);
      sClear(n, S.combo); S.shake = Math.min(12, 4 + n * 3);
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
    } else { S.combo = 0; }
    if (!S.tray[0] && !S.tray[1] && !S.tray[2]) newTray();
    if (S.score > S.best && S.best > 0 && !S.beatShown) { S.beatShown = true; floatText(W / 2, by + bs * 0.6, T.nb, '#5ef0a0', 1.4); happy(); }
    checkMissions(); saveGame(); checkOver();
  }

  // ---------- fx ----------
  function burst(x, y, c) {
    var col = COLORS[(c - 1) % COLORS.length];
    for (var k = 0; k < 7; k++) S.fx.push({ x: bx + (x + .5) * cell, y: by + (y + .5) * cell, vx: (Math.random() - .5) * 7, vy: (Math.random() - .8) * 7, s: cell * (.18 + Math.random() * .2), l: 1, c: col });
  }
  function floatText(x, y, t, col, sz) { S.texts.push({ x: x, y: y, t: t, c: col, l: 1, sz: sz }); }

  // ---------- drawing ----------
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function gem(x, y, s, c, alpha) {
    var col = COLORS[(c - 1) % COLORS.length], p = s * 0.06, r = s * 0.18;
    cx.globalAlpha = alpha == null ? 1 : alpha;
    var g = cx.createLinearGradient(x, y, x, y + s);
    g.addColorStop(0, 'rgb(' + Math.min(255, col[0] + 50) + ',' + Math.min(255, col[1] + 50) + ',' + Math.min(255, col[2] + 50) + ')');
    g.addColorStop(1, 'rgb(' + (col[0] * .7 | 0) + ',' + (col[1] * .7 | 0) + ',' + (col[2] * .7 | 0) + ')');
    cx.fillStyle = g; rr(x + p, y + p, s - 2 * p, s - 2 * p, r); cx.fill();
    cx.fillStyle = 'rgba(255,255,255,.35)'; rr(x + p * 2.2, y + p * 2, s - p * 4.4, (s - p * 4) * .38, r * .7); cx.fill();
    cx.fillStyle = 'rgba(0,0,0,.18)'; rr(x + p * 2, y + s * .7, s - p * 4, s * .2 - p, r * .5); cx.fill();
    cx.globalAlpha = 1;
  }
  function drawBg(t) {
    var g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1847'); g.addColorStop(1, '#0d0b22');
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    for (var i = 0; i < 6; i++) {
      var px = (Math.sin(t / 7000 + i * 1.7) * .5 + .5) * W, py = (Math.cos(t / 9000 + i * 2.3) * .5 + .5) * H, rad = Math.max(W, H) * .25;
      var rg = cx.createRadialGradient(px, py, 0, px, py, rad), col = COLORS[i];
      rg.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',.10)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = rg; cx.fillRect(0, 0, W, H);
    }
  }
  function drawBoard(hl) {
    cx.fillStyle = 'rgba(255,255,255,.06)'; rr(bx - 8, by - 8, bs + 16, bs + 16, 18); cx.fill();
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var alt = ((Math.floor(x / 3) + Math.floor(y / 3)) % 2) === 0;
      cx.fillStyle = alt ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.035)';
      rr(bx + x * cell + 1.5, by + y * cell + 1.5, cell - 3, cell - 3, cell * .14); cx.fill();
      var v = S.board[y * N + x];
      if (v) gem(bx + x * cell, by + y * cell, cell, v, hl && hl[y * N + x] ? 0.55 + 0.45 * Math.abs(Math.sin(performance.now() / 120)) : 1);
    }
  }
  function drawPiece(p, ox, oy, s, alpha) { SHAPES[p.s].forEach(function (q) { gem(ox + q[0] * s, oy + q[1] * s, s, p.c, alpha); }); }
  function trayScale(sh, r) { var d = dims(sh); return Math.min(cell * .62, (r.w * .82) / Math.max(d[0], 2.5), (r.h * .82) / Math.max(d[1], 2.5)); }
  function drawTray() {
    S.tray.forEach(function (p, i) {
      if (!p || (S.drag && S.drag.i === i)) return;
      var r = trayRects[i], sh = SHAPES[p.s], s = trayScale(sh, r), d = dims(sh);
      var ok = canPlace(sh);
      drawPiece(p, r.x + (r.w - d[0] * s) / 2, r.y + (r.h - d[1] * s) / 2, s, ok ? 1 : .3);
    });
  }
  function drawHUD() {
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillStyle = 'rgba(255,255,255,.6)'; cx.font = '700 13px system-ui,sans-serif';
    cx.fillText(T.best + ' ' + S.best, W / 2, 22);
    cx.fillStyle = '#fff'; cx.font = '900 ' + Math.min(44, W * .1) + 'px system-ui,sans-serif';
    cx.fillText(S.shown, W / 2, 56);
  }
  function previewCells() {
    var d = S.drag; if (!d || d.gx == null) return null;
    var sh = SHAPES[S.tray[d.i].s], tmp = S.board.slice(), hl = {};
    sh.forEach(function (q) { tmp[(d.gy + q[1]) * N + d.gx + q[0]] = 9; });
    var x, y;
    for (y = 0; y < N; y++) { for (x = 0; x < N && tmp[y * N + x]; x++); if (x === N) for (x = 0; x < N; x++) hl[y * N + x] = 1; }
    for (x = 0; x < N; x++) { for (y = 0; y < N && tmp[y * N + x]; y++); if (y === N) for (y = 0; y < N; y++) hl[y * N + x] = 1; }
    for (var b = 0; b < 9; b++) { var ox = (b % 3) * 3, oy = Math.floor(b / 3) * 3, full = true, k; for (k = 0; k < 9; k++) if (!tmp[(oy + Math.floor(k / 3)) * N + ox + k % 3]) full = false; if (full) for (k = 0; k < 9; k++) hl[(oy + Math.floor(k / 3)) * N + ox + k % 3] = 1; }
    return hl;
  }

  // first-launch onboarding: a hand shows how to drag a block onto the board
  function drawTutorial(t) {
    var i = S.tray.findIndex(function (p) { return p && canPlace(SHAPES[p.s]); }); if (i < 0) return;
    var p = S.tray[i], sh = SHAPES[p.s], r = trayRects[i], d = dims(sh), ts = trayScale(sh, r);
    var fx = r.x + r.w / 2, fy = r.y + r.h / 2, tx = bx + cell * 4.5, ty = by + cell * 4.5;
    var cyc = (t % 2600) / 2600, k = cyc < .15 ? 0 : cyc > .75 ? 1 : (cyc - .15) / .6; k = k * k * (3 - 2 * k);
    var hx = fx + (tx - fx) * k, hy = fy + (ty - fy) * k, a = cyc > .88 ? (1 - cyc) / .12 : 1;
    cx.save(); cx.globalAlpha = .45 * a; drawPiece(p, hx - d[0] * (ts + (cell - ts) * k) / 2, hy - d[1] * (ts + (cell - ts) * k) / 2, ts + (cell - ts) * k, 1); cx.restore();
    cx.save(); cx.globalAlpha = a; cx.translate(hx + cell * .25, hy + cell * .3); var u = Math.max(18, cell * .55) / 24;
    cx.scale(u, u); cx.beginPath(); cx.moveTo(4, 0); cx.lineTo(4, 14); cx.quadraticCurveTo(2, 12, 0, 13); cx.quadraticCurveTo(-1, 16, 3, 20); cx.lineTo(8, 26); cx.lineTo(18, 26);
    cx.quadraticCurveTo(21, 20, 21, 15); cx.lineTo(21, 10); cx.quadraticCurveTo(21, 8, 19, 8); cx.quadraticCurveTo(17, 8, 17, 10); cx.lineTo(17, 9); cx.quadraticCurveTo(17, 6, 14.5, 6);
    cx.quadraticCurveTo(12.5, 6, 12.5, 8.5); cx.quadraticCurveTo(12, 5.5, 10, 5.5); cx.quadraticCurveTo(8, 5.5, 8, 8); cx.lineTo(8, 0); cx.quadraticCurveTo(8, -2.5, 6, -2.5); cx.quadraticCurveTo(4, -2.5, 4, 0); cx.closePath();
    cx.fillStyle = '#fff'; cx.strokeStyle = '#2a1f4a'; cx.lineWidth = 1.6; cx.fill(); cx.stroke(); cx.restore();
    cx.save(); var msg = T.sub, fs = Math.max(13, Math.min(18, W * .042)); cx.font = '800 ' + fs + 'px system-ui,sans-serif';
    var tw = Math.min(cx.measureText(msg).width + 28, W - 16), yy = by - fs * 1.6;
    if (yy < 74) yy = by + cell * N + fs * 1.4;
    if (yy + fs > H - 8) yy = by + fs * 1.3;
    cx.fillStyle = 'rgba(20,12,40,.82)'; rr(W / 2 - tw / 2, yy - fs * .95, tw, fs * 1.9, fs * .95); cx.fill();
    cx.fillStyle = '#ffd86b'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(msg, W / 2, yy, W - 36); cx.restore();
  }

  var last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min(50, t - (last || t)); last = t;
    if (S.shown < S.score) S.shown = Math.min(S.score, S.shown + Math.max(1, Math.ceil((S.score - S.shown) * .15)));
    else S.shown = S.score;
    drawBg(t);
    cx.save();
    if (S.shake > 0) { cx.translate((Math.random() - .5) * S.shake, (Math.random() - .5) * S.shake); S.shake *= .86; if (S.shake < .4) S.shake = 0; }
    var hl = previewCells();
    drawBoard(hl);
    var d = S.drag;
    if (d && d.gx != null) {
      var p = S.tray[d.i]; SHAPES[p.s].forEach(function (q) { gem(bx + (d.gx + q[0]) * cell, by + (d.gy + q[1]) * cell, cell, p.c, .38); });
      if (hl) Object.keys(hl).forEach(function (k) { k = +k; if (S.board[k]) { cx.fillStyle = 'rgba(255,255,255,.28)'; rr(bx + (k % N) * cell + 2, by + Math.floor(k / N) * cell + 2, cell - 4, cell - 4, cell * .16); cx.fill(); } });
    }
    drawTray();
    if (S.tut && S.state === 'play' && !d) drawTutorial(t);
    if (d) { var pp = S.tray[d.i], dd = dims(SHAPES[pp.s]); drawPiece(pp, d.px - dd[0] * cell / 2, d.py - dd[1] * cell / 2, cell, .95); }
    // particles
    for (var i = S.fx.length - 1; i >= 0; i--) {
      var f = S.fx[i]; f.vy += .35; f.x += f.vx; f.y += f.vy; f.l -= .022 * dt / 16;
      if (f.l <= 0) { S.fx.splice(i, 1); continue; }
      cx.globalAlpha = f.l; cx.fillStyle = 'rgb(' + f.c[0] + ',' + f.c[1] + ',' + f.c[2] + ')'; cx.fillRect(f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
    }
    cx.globalAlpha = 1;
    cx.restore();
    drawHUD();
    for (var j = S.texts.length - 1; j >= 0; j--) {
      var tx = S.texts[j]; tx.l -= .012 * dt / 16; tx.y -= .5;
      if (tx.l <= 0) { S.texts.splice(j, 1); continue; }
      cx.globalAlpha = Math.min(1, tx.l * 2); cx.textAlign = 'center'; cx.textBaseline = 'middle';
      var fs = Math.min(W * .075, 34) * tx.sz * (tx.l > .85 ? 1 + (tx.l - .85) * 2 : 1);
      cx.font = '900 ' + fs + 'px system-ui,sans-serif'; cx.lineWidth = fs * .16; cx.strokeStyle = 'rgba(20,15,50,.8)';
      cx.strokeText(tx.t, tx.x, tx.y); cx.fillStyle = tx.c; cx.fillText(tx.t, tx.x, tx.y);
    }
    cx.globalAlpha = 1;
  }

  // ---------- input ----------
  function liftOffset(e) { return e.pointerType === 'touch' ? cell * 1.9 : 0; }
  cv.addEventListener('pointerdown', function (e) {
    if (S.state !== 'play') return;
    for (var i = 0; i < 3; i++) {
      var r = trayRects[i];
      if (S.tray[i] && e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h) {
        S.drag = { i: i, px: e.clientX, py: e.clientY - liftOffset(e), lift: liftOffset(e), gx: null, gy: null };
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        sPick(); updateDrag(e); return;
      }
    }
  });
  function updateDrag(e) {
    var d = S.drag; if (!d) return;
    d.px = e.clientX; d.py = e.clientY - d.lift;
    var sh = SHAPES[S.tray[d.i].s], dd = dims(sh);
    var gx = Math.round((d.px - dd[0] * cell / 2 - bx) / cell), gy = Math.round((d.py - dd[1] * cell / 2 - by) / cell);
    if (fits(sh, gx, gy)) { d.gx = gx; d.gy = gy; } else { d.gx = null; d.gy = null; }
  }
  cv.addEventListener('pointermove', function (e) { if (S.drag) { e.preventDefault(); updateDrag(e); } });
  function endDrag() {
    var d = S.drag; if (!d) return; S.drag = null;
    if (d.gx != null) place(d.i, d.gx, d.gy); else sBad();
  }
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', function () { S.drag = null; });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---------- buttons ----------
  function midgameThen(cb) {
    var now = Date.now();
    if (now - (S.lastAd || S.boot0) < 120000) return cb();
    ad('midgame', function (ok) { if (ok) S.lastAd = Date.now(); cb(); });
  }
  $('play').addEventListener('click', function () { newGame(); });
  $('resume').addEventListener('click', function () { S.state = 'play'; showOv(null); $('menuBtn').style.display = 'block'; gStart(); });
  $('again').addEventListener('click', function () { midgameThen(newGame); });
  $('revive').addEventListener('click', function () { ad('rewarded', null, revive); });
  $('menuBtn').addEventListener('click', function () { if (S.state !== 'play') return; S.state = 'pause'; gStop(); showOv('pausem'); });
  $('unpause').addEventListener('click', function () { S.state = 'play'; showOv(null); gStart(); });
  $('restart').addEventListener('click', function () { midgameThen(newGame); });
  $('snd').addEventListener('click', function () { S.sound = !S.sound; applyMute(); sClick(); store('snd', S.sound ? '1' : '0'); });

  function texts() {
    $('t_sub').textContent = T.sub; $('t_h1').textContent = T.h1; $('t_h2').textContent = T.h2; $('t_h3').textContent = T.h3;
    $('play').textContent = T.play; $('resume').textContent = T.resume; $('t_over').textContent = T.over; $('t_score').textContent = T.score;
    $('t_new').textContent = T.nb; $('revive').textContent = T.revive; $('again').textContent = T.again; $('t_pause').textContent = T.pause;
    $('unpause').textContent = T.unpause; $('restart').textContent = T.restart;
    if (T === L.ar) document.documentElement.dir = 'rtl';
  }

  async function boot() {
    resize(); emptyBoard(); newTray(); texts();
    if (window.CrazyGames && window.CrazyGames.SDK) {
      SDK = window.CrazyGames.SDK;
      try { await SDK.init(); } catch (e) {}
      try { if (sdkOk()) SDK.game.loadingStart(); } catch (e) {}
      try {
        if (sdkOk()) {
          S.sdkMute = !!(SDK.game.settings && SDK.game.settings.muteAudio);
          SDK.game.addSettingsChangeListener(function (st) { S.sdkMute = !!st.muteAudio; applyMute(); });
        }
      } catch (e) {}
    }
    if (!sdkOk() && PG) {
      try { await PG.initialize(); } catch (e) { PG = null; }
      if (PG) {
        try { var pl = (PG.platform.language || 'en').slice(0, 2); if (L[pl]) { T = L[pl]; TM = M[pl] || M.en; texts(); } } catch (e) {}
        try { S.sdkMute = PG.platform.isAudioEnabled === false; PG.platform.on('audio_state_changed', function (on) { S.sdkMute = !on; applyMute(); }); } catch (e) {}
        try { PG.platform.on('pause_state_changed', function (p) { if (p && S.state === 'play') { S.state = 'pause'; showOv('pausem'); } S.sysPause = !!p; applyMute(); }); } catch (e) {}
        try { var vals = await PG.storage.get(['best', 'game', 'snd', 'tut']); PGD.best = vals[0]; PGD.game = vals[1]; PGD.snd = vals[2]; PGD.tut = vals[3]; } catch (e) {}
        try { var mv = await PG.storage.get(['meta']); PGD.meta = mv[0]; } catch (e) {}
        try { PG.setGameLoadingProgress && PG.setGameLoadingProgress(100); } catch (e) {}
      }
    } else { PG = null; }
    S.best = parseInt(fetchK('best'), 10) || 0;
    S.sound = fetchK('snd') !== '0';
    S.tut = fetchK('tut') !== '1';
    loadMeta(); S.run = { lines: 0, boxes: 0, combo: 0, pieces: 0, bonus: 0 };
    var g = null; try { g = JSON.parse(fetchK('game') || 'null'); } catch (e) {}
    if (g && g.b && g.b.length === N * N) {
      S.board = g.b; S.tray = g.t; S.score = g.s || 0; S.shown = S.score; S.combo = g.c || 0; S.revived = !!g.r; if (g.u) S.run = g.u;
      if (!S.tray.some(function (p) { return p; })) newTray();
      $('resume').style.display = 'block';
    }
    $('bestMenu').textContent = S.best ? T.best + ': ' + S.best : '';
    renderMeta(); applyMute();
    try { if (sdkOk()) SDK.game.loadingStop(); } catch (e) {}
    requestAnimationFrame(frame);
    pgMsg('game_ready');
    if (S.board.some(function (v) { return v; })) { S.state = 'play'; showOv(null); $('menuBtn').style.display = 'block'; gStart(); } else newGame(); // land directly
  }
  boot();
})();
