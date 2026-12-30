(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d');
  var BR = null, W = 0, H = 0, DPR = 1, SC = 1, camX = 700, camY = 900;
  var KEY = 'hoppymarket';
  var WW = 1400, WH = 1400, E = 0;   // E = extra width of the East Wing once it is open
  var VER = '1.1.1', TOUCH = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  function isProc(e) { return !!e.raw; }

  // ---------------- sprites ----------------
  var SPR = {}, SPRN = ['hero','helper','cashier','cat','bear','dog','fox','panda','bunny','tree','cow','hive','oven','press','trash','plot2','shelf2','counter2','plant','bush','crate','carrot','apple','wheat','bread','milk','honey','juice','coin','coins','bag','sprout','wheatgrow','gate','fence','cash','gem','h_straw','h_chef','h_crown','h_cowboy','h_santa','h_glasses','heart','flowers','coop','vat','cakery','bus','egg','cheese','berry','cake','berryplant','barrier','chest','quest','trk_green','trk_blue','trk_red','trk_gold','watch'];
  var PACK = {"core":[["hero",0,9708],["cashier",9708,9446],["cat",19154,10486],["bear",29640,10364],["dog",40004,10956],["fox",50960,10954],["panda",61914,9760],["bunny",71674,9262],["tree",80936,25532],["trash",106468,16636],["plot2",123104,19058],["shelf2",142162,13724],["counter2",155886,14368],["plant",170254,22438],["bush",192692,21222],["crate",213914,13634],["carrot",227548,4606],["apple",232154,5410],["bread",237564,5486],["milk",243050,3534],["honey",246584,6802],["juice",253386,5974],["coin",259360,6268],["coins",265628,6622],["bag",272250,5572],["sprout",277822,6178],["gate",284000,27974],["fence",311974,29250],["cash",341224,6824],["gem",348048,4872],["flowers",352920,26098],["barrier",379018,13330],["quest",392348,8180]],"more":[["helper",0,9938],["cow",9938,22024],["hive",31962,21012],["oven",52974,18864],["press",71838,22498],["wheat",94336,7370],["wheatgrow",101706,9106],["h_straw",110812,5226],["h_chef",116038,3962],["h_crown",120000,6400],["h_cowboy",126400,4666],["h_santa",131066,5144],["h_glasses",136210,3504],["heart",139714,4658],["coop",144372,25532],["vat",169904,23764],["cakery",193668,23630],["bus",217298,17468],["egg",234766,5546],["cheese",240312,6860],["berry",247172,8992],["cake",256164,9848],["berryplant",266012,18008],["chest",284020,10976],["trk_green",294996,18464],["trk_blue",313460,15166],["trk_red",328626,17180],["trk_gold",345806,21288],["watch",367094,4678]]};
  function progress(p) { try { if (BR) BR.setGameLoadingProgress(Math.round(p)); } catch (e) {} }
  // sprites travel in two files: what the first screen needs, then everything else while the player is already playing
  function loadPack(name, cb, tell) {
    var list = PACK[name], left = list.length;
    function one() { left--; if (tell) progress(60 + 40 * (1 - left / list.length)); if (left === 0) cb(); }
    function put(n, src) { var im = SPR[n]; im.onload = im.onerror = function () { im.onload = im.onerror = null; one(); }; im.src = src; }
    function single() { list.forEach(function (e) { put(e[0], (window.__IMG && window.__IMG[e[0]]) || ('img/' + e[0] + '.webp')); }); }
    if (window.__IMG) { single(); return; }
    fetch('img/' + name + '.bin').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (d) {
      if (tell) progress(60);
      list.forEach(function (e) { put(e[0], URL.createObjectURL(new Blob([d.slice(e[1], e[1] + e[2])], { type: 'image/webp' }))); });
    }).catch(single);
  }
  function loadSprites(cb) {
    SPRN.forEach(function (n) { SPR[n] = new Image(); }); progress(10);
    loadPack('core', function () { cb(); setTimeout(function () { loadPack('more', function () {}); }, 50); }, true);
  }
  // sprites are resized once per size and reused, instead of being rescaled every frame
  var SC1 = {}, SC1n = 0;
  function sized(n, h) {
    var im = SPR[n]; if (!im || !im.width) return null;
    var px = Math.ceil(h * SC * DPR / 6) * 6; if (px >= im.height * 0.92 || px < 4) return im;
    var k = n + px, c = SC1[k]; if (c) return c;
    if (SC1n > 260) { SC1 = {}; SC1n = 0; }
    c = document.createElement('canvas'); c.height = px; c.width = Math.max(1, Math.round(px * im.width / im.height));
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); SC1[k] = c; SC1n++; return c;
  }
  function spr(n, x, y, h, flip, rot, sq) {
    var im = SPR[n]; if (!im || !im.width) return;
    var w = h * im.width / im.height, c = sized(n, h);
    if (!flip && !rot && (!sq || sq === 1)) { ctx.drawImage(c, x - w / 2, y - h, w, h); return h; }
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(flip ? -1 : 1, sq || 1);
    ctx.drawImage(c, -w / 2, -h, w, h); ctx.restore(); return h;
  }
  function sprW(n, x, y, w) { var im = SPR[n]; if (!im || !im.width) return 0; var h = w * im.height / im.width; ctx.drawImage(im, x - w / 2, y - h, w, h); return h; }

  // ---------------- data ----------------
  var PROD = {
    carrot: { name: 'Carrots', price: 3 },
    apple: { name: 'Apples', price: 3 },
    bread: { name: 'Bread', price: 7, raw: 'wheat', proc: 'oven' },
    milk: { name: 'Milk', price: 9 },
    honey: { name: 'Honey', price: 14 },
    juice: { name: 'Juice', price: 12, raw: 'apple', proc: 'press' },
    egg: { name: 'Eggs', price: 16 },
    berry: { name: 'Strawberries', price: 18 },
    cheese: { name: 'Cheese', price: 26, raw: 'milk', proc: 'vat' },
    cake: { name: 'Cake', price: 34, raw: 'berry', proc: 'cakery' }
  };
  // producers / processors / shelves positions
  var DEF = {
    f_carrot: { kind: 'field', item: 'carrot', x: 330, y: 280, w: 170, h: 110, grow: 1.6, max: 10 },
    f_apple: { kind: 'tree', item: 'apple', x: 560, y: 250, w: 130, h: 110, grow: 2.0, max: 10 },
    f_wheat: { kind: 'wheat', item: 'wheat', x: 800, y: 280, w: 170, h: 110, grow: 1.7, max: 10 },
    f_cow: { kind: 'cow', item: 'milk', x: 1040, y: 260, w: 130, h: 90, grow: 3.0, max: 8 },
    f_hive: { kind: 'hive', item: 'honey', x: 330, y: 460, w: 110, h: 70, grow: 4.0, max: 8 },
    oven: { kind: 'oven', item: 'bread', raw: 'wheat', x: 820, y: 460, w: 110, h: 70, time: 2.2 },
    press: { kind: 'press', item: 'juice', raw: 'apple', x: 1060, y: 460, w: 100, h: 70, time: 2.6 },
    s_carrot: { kind: 'shelf', item: 'carrot', x: 400, y: 720 },
    s_apple: { kind: 'shelf', item: 'apple', x: 620, y: 720 },
    s_bread: { kind: 'shelf', item: 'bread', x: 840, y: 720 },
    s_milk: { kind: 'shelf', item: 'milk', x: 1040, y: 720 },
    s_honey: { kind: 'shelf', item: 'honey', x: 730, y: 880 },
    s_juice: { kind: 'shelf', item: 'juice', x: 950, y: 880 },
    f_coop: { kind: 'coop', item: 'egg', x: 1340, y: 270, w: 140, h: 90, grow: 2.6, max: 8 },
    f_berry: { kind: 'field', item: 'berry', x: 1600, y: 280, w: 170, h: 110, grow: 2.0, max: 10 },
    vat: { kind: 'vat', item: 'cheese', raw: 'milk', x: 1330, y: 460, w: 100, h: 70, time: 2.6 },
    cakery: { kind: 'cakery', item: 'cake', raw: 'berry', x: 1610, y: 460, w: 110, h: 70, time: 2.8 },
    s_egg: { kind: 'shelf', item: 'egg', x: 1250, y: 720 },
    s_berry: { kind: 'shelf', item: 'berry', x: 1450, y: 720 },
    s_cheese: { kind: 'shelf', item: 'cheese', x: 1650, y: 720 },
    s_cake: { kind: 'shelf', item: 'cake', x: 1450, y: 880 }
  };
  var SEQ = [
    { id: 'f_carrot', cost: 10, label: 'Carrot Field' },
    { id: 's_carrot', cost: 15, label: 'Carrot Shelf' },
    { id: 'f_apple', cost: 10, label: 'Apple Tree' },
    { id: 's_apple', cost: 20, label: 'Apple Shelf' },
    { id: 'cashier', cost: 60, label: 'Cashier', x: 560, y: 1040 },
    { id: 'f_wheat', cost: 80, label: 'Wheat Field' },
    { id: 'oven', cost: 130, label: 'Bakery Oven' },
    { id: 's_bread', cost: 110, label: 'Bread Shelf' },
    { id: 'farmer1', cost: 180, label: 'Helper', x: 300, y: 860 },
    { id: 'f_cow', cost: 270, label: 'Cow' },
    { id: 's_milk', cost: 280, label: 'Milk Shelf' },
    { id: 'farmer2', cost: 480, label: 'Helper', x: 300, y: 960 },
    { id: 'f_hive', cost: 650, label: 'Bee Hive' },
    { id: 's_honey', cost: 580, label: 'Honey Shelf' },
    { id: 'press', cost: 900, label: 'Juice Press' },
    { id: 's_juice', cost: 800, label: 'Juice Shelf' },
    { id: 'annex', cost: 1600, label: 'East Wing', x: 1085, y: 800 },
    { id: 'f_coop', cost: 1200, label: 'Chicken Coop' },
    { id: 's_egg', cost: 1000, label: 'Egg Shelf' },
    { id: 'farmer3', cost: 1800, label: 'Helper', x: 1250, y: 960 },
    { id: 'f_berry', cost: 2300, label: 'Strawberries' },
    { id: 's_berry', cost: 2000, label: 'Berry Shelf' },
    { id: 'vat', cost: 3000, label: 'Cheese Vat' },
    { id: 's_cheese', cost: 2600, label: 'Cheese Shelf' },
    { id: 'farmer4', cost: 3600, label: 'Helper', x: 1650, y: 960 },
    { id: 'cakery', cost: 4800, label: 'Cake Kitchen' },
    { id: 's_cake', cost: 4200, label: 'Cake Shelf' },
    { id: 'golden', cost: 14000, label: 'Golden Market', x: 1075, y: 958 }
  ];
  var UPG = [
    { id: 'speed', name: 'Running Shoes', d: 'Move faster', base: 40, max: 8 },
    { id: 'cap', name: 'Bigger Basket', d: 'Carry more items', base: 45, max: 10 },
    { id: 'grow', name: 'Fertilizer', d: 'Crops & animals produce faster', base: 60, max: 8 },
    { id: 'flow', name: 'Shop Sign', d: 'More customers come in', base: 70, max: 8 },
    { id: 'price', name: 'Top Quality', d: 'Everything sells for 8% more', base: 90, max: 10 },
    { id: 'help', name: 'Helper Training', d: 'Helpers carry more & walk faster', base: 120, max: 8 }
  ];
  var COS = [
    { id: 'h_straw', slot: 'hat', name: 'Straw Hat', perk: '+5% speed', cost: 5 },
    { id: 'h_glasses', slot: 'eyes', name: 'Cool Shades', perk: '+5% cash', cost: 8 },
    { id: 'h_chef', slot: 'hat', name: 'Chef Hat', perk: '+2 carry', cost: 12 },
    { id: 'h_cowboy', slot: 'hat', name: 'Cowboy Hat', perk: '+12% speed', cost: 18 },
    { id: 'h_santa', slot: 'hat', name: 'Winter Hat', perk: '+10% customers', cost: 25 },
    { id: 'h_crown', slot: 'hat', name: 'Golden Crown', perk: '+15% cash', cost: 45 }
  ];
  function wear(id) { return S.cos && (S.cos.hat === id || S.cos.eyes === id); }
  var UPPAD = { x: 1048, y: 1082 };
  var REG = { x: 430, y: 1090, w: 110, h: 46 }, CASH = { x: 430, y: 1038 }, PILE = { x: 322, y: 1092 };
  var TRASH = { x: 292, y: 690, w: 44, h: 44 };
  var DOORX = 920, QY = 1148, AISLE = 1000, BACKX = 710;

  // ---------------- state ----------------
  var S = { money: 0, gems: 0, xp: 0, slvl: 1, day: '', streak: 0, cos: { owned: {}, hat: '', eyes: '' }, moved: 0, un: { f_carrot: 1, s_carrot: 1 }, up: { speed: 0, cap: 0, grow: 0, flow: 0, help: 0, price: 0 }, qi: 0, q: null, vips: 0, trk: 0, streak: 0, lvl: 1, pile: 0, tut: 0, snd: 1, stock: { s_carrot: 4 }, sold: 0, t: 0, buys: 2 };
  var ents = {}, shelves = [], producers = [], procs = [], customers = [], helpers = [], queue = [], parts = [], pops = [];
  var P = { x: 700, y: 760, vx: 0, vy: 0, dir: 1, face: 1, phase: 0, stack: [], cd: 0, padT: 0 };
  var speedT = 0, bonus = null, bonusT = 50, musicOn = false, stepT = 0, lastPad = null;
  var cashier = null, spawnT = 2, serveT = 0, boostT = 0, cashCd = 30, nowT = 0, muted = false, paused = false;
  var joy = { on: false, id: -1, ox: 0, oy: 0, x: 0, y: 0 }, keys = {};
  var started = false, groundCv = null;

  function priceMul() { return 1 + 0.75 * (S.lvl - 1); }
  function costMul() { return 1 + 0.9 * (S.lvl - 1); }
  function pcost(e) { return Math.round(e.cost * costMul()); }
  function cap() { return 6 + 2 * S.up.cap + (wear('h_chef') ? 2 : 0); }
  function speed() { return 345 * (1 + 0.09 * S.up.speed) * (1 + (wear('h_straw') ? 0.05 : 0) + (wear('h_cowboy') ? 0.12 : 0)) * (speedT > 0 ? 1.6 : rush > 0 ? 1.4 : 1); }
  function cashMul() { return priceMul() * (1 + 0.08 * (S.up.price || 0)) * (boostT > 0 ? 2 : 1) * (1 + (wear('h_glasses') ? 0.05 : 0) + (wear('h_crown') ? 0.15 : 0)); }
  function growMul() { return 0.75 * Math.pow(0.87, S.up.grow); }
  function fmt(n) { n = Math.floor(n); if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M'; if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K'; return '' + n; }

  // ---------------- save ----------------
  var savedAt = 0, dirty = false;
  function save(now) {
    if (!loaded) return; dirty = true;
    if (!now && Date.now() - savedAt < 10000) return;   // batch: at most one write every ten seconds, or at once when the page is hidden
    savedAt = Date.now(); dirty = false; S.t = savedAt;
    S.stock = {}; shelves.forEach(function (e) { S.stock[e.id] = e.stock; });
    try { if (BR && BR.storage) BR.storage.set(KEY, JSON.stringify(S)).catch(function () {}); } catch (e) {}
  }
  var loaded = false;
  function load(cb) {
    function apply(d) { try { if (d) { var o = typeof d === 'string' ? JSON.parse(d) : d; for (var k in o) S[k] = o[k]; } } catch (e) {} loaded = true; cb(); }
    try { if (BR && BR.storage) { BR.storage.get(KEY).then(apply, function () { apply(null); }); return; } } catch (e) {}
    apply(null);
  }

  // ---------------- world build ----------------
  function build() {
    var ne = S.un.annex ? 600 : 0;
    if (ne !== E) { E = ne; WW = 1400 + E; WALLS = walls(); if (groundCv) makeGround(); }
    var old = ents; ents = {}; shelves = []; producers = []; procs = [];
    for (var id in S.un) {
      var d = DEF[id]; if (!d) continue;
      if (old[id]) { var oe = old[id]; ents[id] = oe; if (oe.kind === 'shelf') shelves.push(oe); else if (isProc(oe)) procs.push(oe); else producers.push(oe); continue; }
      var e = { id: id }; for (var k in d) e[k] = d[k];
      if (e.kind === 'shelf') { e.w = 130; e.h = 50; e.max = 12; e.stock = (S.stock && S.stock[id]) || 0; shelves.push(e); }
      else if (isProc(e)) { e.inn = 0; e.out = 0; e.t = 0; procs.push(e); }
      else { e.items = S.tut ? 2 : e.max * 0.6; producers.push(e); }
      ents[id] = e;
    }
    cashier = S.un.cashier ? { x: CASH.x, y: CASH.y, phase: 0 } : null;
    var nh = (S.un.farmer1 ? 1 : 0) + (S.un.farmer2 ? 1 : 0) + (S.un.farmer3 ? 1 : 0) + (S.un.farmer4 ? 1 : 0);
    while (helpers.length < nh) helpers.push({ x: BACKX, y: 640, stack: [], path: [], task: null, phase: 0, dir: 1, face: 1, t: 0, wait: 0 });
    if (helpers.length > nh) helpers.length = nh;
  }
  function hasSource(it) { return SEQ.some(function (q) { var d = DEF[q.id]; return d && d.kind !== 'shelf' && d.item === it && S.un[q.id]; }); }
  function visiblePads() {
    var out = [];
    for (var i = 0; i < SEQ.length && out.length < (S.tut ? 2 : 1); i++) {
      var s = SEQ[i]; if (S.un[s.id]) continue;
      var d = DEF[s.id];
      if (d && d.kind === 'shelf' && !hasSource(d.item)) continue;   // goods first, then the shelf
      out.push({ id: s.id, label: s.label, cost: pcost(s), x: s.x || d.x, y: s.y || d.y, paid: (S.paid && S.paid[s.id]) || 0, seq: s });
      if (s.id === 'annex') break;   // everything after it stands inside the East Wing
    }
    return out;
  }
  var pads = [];

  // ---------------- audio ----------------
  var AC = null, BUF = {}, mus = null, musG = null, LOOP = 58.1818;
  var SND = ['pick', 'drop', 'coin', 'buy', 'quest', 'vip', 'horn', 'load', 'truck', 'tick', 'late', 'gem', 'wake', 'error', 'music'];
  function initAudio() {
    if (AC) { if (AC.state === 'suspended' && !muted) AC.resume(); return; }
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    SND.forEach(function (n) {
      fetch((window.__SND && window.__SND[n]) || ('snd/' + n + '.mp3')).then(function (r) { return r.arrayBuffer(); }).then(function (d) {
        AC.decodeAudioData(d, function (bf) { BUF[n] = bf; if (n === 'music') playMusic(); }, function () {});
      }).catch(function () {});
    });
  }
  function playMusic() {
    if (!AC || mus || !BUF.music) return;
    mus = AC.createBufferSource(); musG = AC.createGain(); mus.buffer = BUF.music; mus.loop = true; mus.loopStart = 0.2; mus.loopEnd = 0.2 + LOOP;
    musG.gain.value = S.snd ? 0.3 : 0; mus.connect(musG); musG.connect(AC.destination); mus.start(0, 0.06);
  }
  function snd(n, vol, rate) {
    if (!S.snd || muted || !AC || !BUF[n]) return;
    try { var o = AC.createBufferSource(), g = AC.createGain(); o.buffer = BUF[n]; o.playbackRate.value = rate || 1; g.gain.value = vol == null ? 0.6 : vol; o.connect(g); g.connect(AC.destination); o.start(); } catch (e) {}
  }
  var sndT = 0;
  function sPick() { if (nowT - sndT < 0.05) return; sndT = nowT; snd('pick', 0.5, 0.95 + Math.min(0.5, P.stack.length * 0.03)); }
  function sDrop() { if (nowT - sndT < 0.05) return; sndT = nowT; snd('drop', 0.5, 0.95 + Math.random() * 0.1); }
  function sCoin() { snd('coin', 0.45); }
  function sBuy() { snd('buy', 0.55); }

  // ---------------- input ----------------
  function bindInput() {
    cv.addEventListener('pointerdown', function (e) {
      if (joy.on) return; joy.on = true; joy.id = e.pointerId; joy.ox = joy.x = e.clientX; joy.oy = joy.y = e.clientY;
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      if (AC && AC.state === 'suspended' && !muted) AC.resume();
    });
    cv.addEventListener('pointermove', function (e) { if (joy.on && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; } });
    var end = function (e) { if (e.pointerId === joy.id) { joy.on = false; joy.id = -1; } };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    addEventListener('keydown', function (e) { keys[e.key.toLowerCase()] = 1; if (e.key.indexOf('Arrow') === 0 || e.key === ' ') e.preventDefault(); });
    addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = 0; });
    addEventListener('blur', function () { keys = {}; joy.on = false; });
  }
  function inputVec() {
    var x = 0, y = 0;
    if (keys.a || keys.arrowleft) x -= 1; if (keys.d || keys.arrowright) x += 1;
    if (keys.w || keys.arrowup) y -= 1; if (keys.s || keys.arrowdown) y += 1;
    if (joy.on) {
      var dx = joy.x - joy.ox, dy = joy.y - joy.oy, l = Math.hypot(dx, dy), R = 50;
      if (l > R) { joy.ox = joy.x - dx / l * R; joy.oy = joy.y - dy / l * R; l = R; dx = joy.x - joy.ox; dy = joy.y - joy.oy; }
      if (l > 6) { x = dx / R; y = dy / R; }
    }
    var m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    return { x: x, y: y };
  }

  // ---------------- collision ----------------
  function walls() {
    var r = [];
    // fence of farm left/right handled by bounds; shop walls with door gaps
    r.push({ x: 240, y: 588, w: 410, h: 24 }); r.push({ x: 770, y: 588, w: 390 + E, h: 24 });
    r.push({ x: 240, y: 588, w: 24, h: 604 }); r.push({ x: 1136 + E, y: 588, w: 24, h: 604 });
    r.push({ x: 240, y: 1168, w: 610, h: 24 }); r.push({ x: 990, y: 1168, w: 170 + E, h: 24 });
    return r;
  }
  var WALLS = walls();
  function solids() {
    var r = WALLS.slice();
    shelves.forEach(function (s) { r.push({ x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h }); });
    r.push({ x: REG.x - REG.w / 2, y: REG.y - REG.h / 2, w: REG.w, h: REG.h });
    r.push({ x: TRASH.x - TRASH.w / 2, y: TRASH.y - TRASH.h / 2, w: TRASH.w, h: TRASH.h });
    procs.forEach(function (p) { r.push({ x: p.x - p.w / 2, y: p.y - p.h / 2 + 10, w: p.w, h: p.h - 20 }); });
    producers.forEach(function (p) {
      if (p.kind === 'hive') r.push({ x: p.x - 30, y: p.y - 20, w: 60, h: 40 });
      if (p.kind === 'cow' || p.kind === 'coop') r.push({ x: p.x - 45, y: p.y - 18, w: 90, h: 36 });
      if (p.kind === 'tree') r.push({ x: p.x - 16, y: p.y + 10, w: 32, h: 24 });
    });
    return r;
  }
  function collide(o, rad) {
    var sol = solids();
    for (var i = 0; i < sol.length; i++) {
      var b = sol[i];
      var cx = Math.max(b.x, Math.min(o.x, b.x + b.w)), cy = Math.max(b.y, Math.min(o.y, b.y + b.h));
      var dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy);
      if (d < rad) {
        if (d < 0.01) { o.y = b.y + b.h + rad; continue; }
        o.x = cx + dx / d * rad; o.y = cy + dy / d * rad;
      }
    }
    o.x = Math.max(150, Math.min(WW - 150, o.x)); o.y = Math.max(90, Math.min(WH - 120, o.y));
  }
  function nearRect(o, e, m) { return o.x > e.x - e.w / 2 - m && o.x < e.x + e.w / 2 + m && o.y > e.y - e.h / 2 - m && o.y < e.y + e.h / 2 + m; }

  // ---------------- particles ----------------
  function popText(x, y, t, c) { pops.push({ x: x, y: y, t: t, c: c || '#fff', life: 1 }); }
  function flyCoin(x1, y1, x2, y2, toHud) { parts.push({ x1: x1, y1: y1, x2: x2, y2: y2, t: 0, hud: toHud, kind: 'coin' }); }
  function flyItem(it, x1, y1, x2, y2) { parts.push({ x1: x1, y1: y1, x2: x2, y2: y2, t: 0, kind: 'item', it: it }); }
  function confetti(x, y) { for (var i = 0; i < 40; i++) parts.push({ kind: 'conf', x: x, y: y, vx: (Math.random() - .5) * 500, vy: -Math.random() * 500 - 100, t: 0, c: ['#ff5d5d', '#ffd23f', '#4cc95a', '#4aa3ff', '#ff8ad8'][i % 5] }); }

  // ---------------- customers ----------------
  var SPECIES = ['cat', 'bear', 'dog', 'fox', 'bunny', 'panda'];
  var FUR = { cat: ['#f2a65a', '#9a9a9a', '#3d3d3d', '#f5e6d0'], bear: ['#a0693a', '#7a4a2a', '#d9a066'], dog: ['#d9b380', '#8a5a3a', '#f0f0f0'], fox: ['#f07a2a'], bunny: ['#f4f0ea', '#cfa98a', '#b0b0b0'], panda: ['#ffffff'] };
  var SHIRT = ['#ff6b6b', '#4aa3ff', '#ffd23f', '#9b6bff', '#2ec4b6', '#ff8ad8', '#ff9f43', '#6ab04c'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function maxCustomers() { return 3 + shelves.length; }
  function spawnCustomer(vip) {
    if (!shelves.length) return;
    var avail = shelves.slice().sort(function () { return Math.random() - .5; });
    var n = Math.min(avail.length, vip ? 2 : Math.random() < 0.55 ? 1 : 2);
    var wants = [];
    for (var i = 0; i < n; i++) wants.push({ s: avail[i], n: vip ? 3 : 1 + Math.floor(Math.random() * (S.tut ? 3 : 2)), got: 0 });
    var sp = pick(SPECIES);
    var c = { x: DOORX + (Math.random() - .5) * 40, y: 1330, sp: sp, fur: pick(FUR[sp]), shirt: pick(SHIRT), wants: wants, wi: 0, path: [], st: 'walk', phase: Math.random() * 6, dir: 1, face: -1, spd: 185 + Math.random() * 35, wait: 0, bag: 0, takeT: 0, pay: 0, vip: vip ? 1 : 0, tl: 75 };
    goShelf(c);
    customers.push(c);
  }
  function goShelf(c) {
    var w = c.wants[c.wi], s = w.s;
    var fx = s.x + (Math.random() - .5) * 50, fy = s.y + s.h / 2 + 46;
    var p = [];
    if (c.y > AISLE + 10) p.push({ x: c.x > 1000 ? DOORX : c.x, y: AISLE });
    p.push({ x: fx, y: AISLE }); p.push({ x: fx, y: fy });
    c.path = p; c.st = 'walk'; c.next = 'shop';
  }
  function goQueue(c) {
    c.path = [{ x: c.x, y: AISLE }, { x: 820, y: AISLE }, { x: 820, y: QY }];
    c.st = 'walk'; c.next = 'queue'; queue.push(c);
  }
  function queuePos(i) { return { x: CASH.x + i * 58, y: QY }; }
  function leave(c) {
    c.path = [{ x: Math.max(c.x, 820), y: QY }, { x: DOORX, y: QY }, { x: DOORX, y: 1340 }];
    c.st = 'walk'; c.next = 'gone';
  }
  function moveAlong(o, dt, spd) {
    if (!o.path.length) return true;
    var t = o.path[0], dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy), st = spd * dt;
    if (Math.abs(dx) > 2) o.dir = dx > 0 ? 1 : -1;
    o.face = dy < -Math.abs(dx) * 0.6 ? -1 : 1;
    o.phase += dt * 10;
    if (d <= st) { o.x = t.x; o.y = t.y; o.path.shift(); return !o.path.length; }
    o.x += dx / d * st; o.y += dy / d * st; return false;
  }
  function updCustomers(dt) {
    spawnT -= dt;
    var interval = (S.tut ? 2.3 : 1.6) * Math.pow(0.87, S.up.flow) / (wear('h_santa') ? 1.1 : 1);
    if (spawnT <= 0) {
      spawnT = interval * (0.7 + Math.random() * 0.6);
      if (customers.length < maxCustomers() * (wear('h_santa') ? 1.1 : 1) && (S.tut || (customers.length < 3 && shelves.some(function (s) { return s.stock > 0; })))) spawnCustomer();
    }
    for (var i = customers.length - 1; i >= 0; i--) {
      var c = customers[i];
      if (c.st === 'walk') {
        if (moveAlong(c, dt, c.spd)) {
          if (c.next === 'shop') { c.st = 'shop'; c.face = -1; c.wait = 0; }
          else if (c.next === 'queue') { c.st = 'queue'; }
          else if (c.next === 'gone') { customers.splice(i, 1); continue; }
        }
      } else if (c.st === 'shop') {
        if (c.vip) { c.tl -= dt; if (c.tl <= 0) { popText(c.x, c.y - 90, 'Too slow...', '#ffb0b0'); c.vip = 0; c.pay = 0; c.path = [{ x: c.x, y: AISLE }, { x: DOORX, y: AISLE }, { x: DOORX, y: 1340 }]; c.st = 'walk'; c.next = 'gone'; continue; } }
        var w = c.wants[c.wi]; c.wait += dt; c.takeT -= dt;
        if (w.s.stock > 0 && c.takeT <= 0) {
          w.s.stock--; w.got++; c.takeT = 0.3; c.wait = 0; c.bag++;
          flyItem(w.s.item, w.s.x, w.s.y - 10, c.x, c.y - 40);
        }
        if (w.got >= w.n) {
          c.pay += w.n * PROD[w.s.item].price;
          c.wi++;
          if (c.wi < c.wants.length) goShelf(c); else goQueue(c);
        }
      } else if (c.st === 'queue') {
        var qi = queue.indexOf(c), qp = queuePos(qi);
        if (Math.hypot(qp.x - c.x, qp.y - c.y) > 3) { c.path = [qp]; moveAlong(c, dt, c.spd); c.path = []; }
        else c.face = -1;
      }
    }
    // serving
    var front = queue[0];
    var serving = Math.hypot(P.x - CASH.x, P.y - CASH.y) < 52 || (!!cashier && !cashier.sleep);
    if (front && front.st === 'queue' && Math.hypot(front.x - CASH.x, front.y - QY) < 4 && serving) {
      serveT += dt;
      var need = Math.hypot(P.x - CASH.x, P.y - CASH.y) < 52 ? 0.28 : 0.65;
      if (serveT >= need) {
        serveT = 0;
        var amt = Math.round(front.pay * cashMul() * (front.vip ? 4 : 1));
        S.pile += amt; S.sold++; rushAdd(front.vip ? 20 : 5); qAdd('serve', 1); qAdd('earn', amt);
        front.wants.forEach(function (w) { qAdd('sell_' + w.s.item, w.n); });
        if (front.vip) { S.vips++; S.gems += 2; qAdd('vip', 1); confetti(front.x, front.y - 40); gemFx(front.x + 20, front.y - 70); toast('VIP is happy!  4x cash  +2 gems'); }
        for (var k = 0; k < Math.min(8, 2 + amt / 6); k++) flyCoin(front.x, front.y - 30, PILE.x + (Math.random() - .5) * 30, PILE.y - 10, false);
        popText(front.x, front.y - 70, '+$' + amt, '#ffe066');
        sCoin();
        queue.shift(); leave(front); heartFx(front.x, front.y - 80); addXp(1);
        if (S.sold % 15 === 0) { S.gems++; gemFx(front.x, front.y - 60); }
      }
    } else serveT = 0;
  }

  // ---------------- helpers AI ----------------
  function helperCap() { return 4 + S.up.help; }
  function helperSpd() { return 185 * (1 + 0.1 * S.up.help); }
  function zone(y) { return y < 600 ? 'farm' : 'shop'; }
  function pathTo(o, tx, ty) {
    var a = zone(o.y), b = zone(ty), p = [];
    if (a === 'shop') p.push({ x: o.x, y: 640 });
    if (a !== b) {
      if (a === 'shop') { p.push({ x: BACKX, y: 640 }); p.push({ x: BACKX, y: 560 }); }
      else { p.push({ x: BACKX, y: 560 }); p.push({ x: BACKX, y: 640 }); }
    }
    if (b === 'shop') p.push({ x: tx, y: 640 });
    p.push({ x: tx, y: ty });
    return p;
  }
  function spot(e) {
    if (e.kind === 'shelf') return { x: e.x, y: e.y - e.h / 2 - 20 };
    if (e.kind === 'tree') return { x: e.x + 40, y: e.y + 45 };
    if (e.kind === 'cow' || e.kind === 'hive' || e.kind === 'coop') return { x: e.x, y: e.y + 52 };
    if (isProc(e)) return { x: e.x, y: e.y + e.h / 2 + 20 };
    return { x: e.x, y: e.y + e.h / 2 + 12 };
  }
  function sourceFor(item) {
    for (var i = 0; i < producers.length; i++) if (producers[i].item === item) return producers[i];
    for (i = 0; i < procs.length; i++) if (procs[i].item === item) return procs[i];
    return null;
  }
  function avail(src) { return isProc(src) ? src.out : Math.floor(src.items); }
  function chooseTask(h) {
    var best = null, bs = 0;
    shelves.forEach(function (s) {
      if (helpers.some(function (o) { return o !== h && o.task && o.task.to === s; })) return;
      var src = sourceFor(s.item); if (!src || avail(src) < 1) return;
      var need = s.max - s.stock; if (need < 3) return;
      var waiting = customers.some(function (c) { return c.st === 'shop' && c.wants[c.wi].s === s; }) ? 20 : 0;
      var sc = need + waiting;
      if (sc > bs) { bs = sc; best = { from: src, to: s }; }
    });
    procs.forEach(function (pr) {
      if (helpers.some(function (o) { return o !== h && o.task && o.task.to === pr; })) return;
      var src = sourceFor(pr.raw); if (!src || avail(src) < 2 || pr.inn > 4) return;
      var sc = 8 - pr.inn;
      if (sc > bs) { bs = sc; best = { from: src, to: pr }; }
    });
    return best;
  }
  function updHelpers(dt) {
    helpers.forEach(function (h, idx) {
      h.t -= dt; if (!h.tired) h.tired = 5 + Math.floor(Math.random() * 5);
      if (h.sleep) { if (Math.hypot(P.x - h.x, P.y - h.y) < 70) { h.sleep = 0; wakeFx(h); } return; }
      if (!h.task) {
        h.wait -= dt;
        if (h.wait <= 0) {
          h.task = chooseTask(h); h.wait = 1;
          if (h.task) { var sp = spot(h.task.from); h.path = pathTo(h, sp.x + (idx - 1) * 14, sp.y); h.st = 'go'; }
          else if (!h.path.length) { h.path = pathTo(h, 700 + (idx - 1) * 50, 520); }
        }
        if (h.path.length) moveAlong(h, dt, helperSpd() * 0.6);
        return;
      }
      if (h.st === 'go') { if (moveAlong(h, dt, helperSpd())) { h.st = 'pick'; h.wait = 3; } }
      else if (h.st === 'pick') {
        var src = h.task.from, want = h.task.to.kind === 'shelf' ? h.task.to.item : h.task.to.raw;
        h.wait -= dt;
        if (h.t <= 0 && h.stack.length < helperCap() && avail(src) >= 1) {
          if (isProc(src)) src.out--; else src.items -= 1;
          h.stack.push(want); h.t = 0.14;
        }
        if (h.stack.length >= helperCap() || (h.stack.length && avail(src) < 1) || h.wait <= 0) {
          if (!h.stack.length) { h.task = null; return; }
          var sp2 = spot(h.task.to); h.path = pathTo(h, sp2.x, sp2.y); h.st = 'carry';
        }
      } else if (h.st === 'carry') { if (moveAlong(h, dt, helperSpd())) h.st = 'drop'; }
      else if (h.st === 'drop') {
        var to = h.task.to;
        if (h.t <= 0 && h.stack.length) {
          if (to.kind === 'shelf' && to.stock < to.max) { h.stack.pop(); to.stock++; to.pop = 1; h.t = 0.12; }
          else if (to.kind !== 'shelf' && to.inn < 12) { h.stack.pop(); to.inn++; h.t = 0.12; }
          else { h.stack = []; }
        }
        if (!h.stack.length) { h.task = null; h.wait = 0.2; h.done = (h.done || 0) + 1; if (S.tut && h.done >= h.tired) { h.sleep = 1; h.done = 0; h.tired = 5 + Math.floor(Math.random() * 5); } }
      }
    });
  }

  // ---------------- player interactions ----------------
  function itemCount(it) { var n = 0; P.stack.forEach(function (s) { if (s === it) n++; }); return n; }
  function removeItem(it) { for (var i = P.stack.length - 1; i >= 0; i--) if (P.stack[i] === it) { P.stack.splice(i, 1); return true; } return false; }
  function hasUse(it) { return shelves.some(function (s) { return s.item === it; }) || procs.some(function (p) { return p.raw === it; }); }
  function interact(dt) {
    P.cd -= dt;
    var did = false;
    if (P.cd <= 0) {
      for (var i = 0; i < producers.length && !did; i++) {
        var p = producers[i];
        if (nearRect(P, p, 46) && p.items >= 1 && P.stack.length < cap() && hasUse(p.item)) {
          p.items -= 1; p.pop = 1; P.stack.push(p.item); flyItem(p.item, p.x, p.y, P.x, P.y - 50); sPick(); did = true;
        }
      }
      for (i = 0; i < procs.length && !did; i++) {
        var pr = procs[i];
        if (!nearRect(P, pr, 52)) continue;
        if (itemCount(pr.raw) && pr.inn < 12) { removeItem(pr.raw); pr.inn++; flyItem(pr.raw, P.x, P.y - 50, pr.x, pr.y); sDrop(); did = true; }
        else if (pr.out > 0 && P.stack.length < cap()) { pr.out--; P.stack.push(pr.item); flyItem(pr.item, pr.x, pr.y, P.x, P.y - 50); sPick(); did = true; }
      }
      for (i = 0; i < shelves.length && !did; i++) {
        var s = shelves[i];
        if (nearRect(P, s, 50) && s.stock < s.max && itemCount(s.item)) {
          removeItem(s.item); s.stock++; s.pop = 1; qAdd('stock', 1); rushAdd(1); flyItem(s.item, P.x, P.y - 50, s.x, s.y); sDrop(); did = true;
        }
      }
      for (i = 0; i < trucks.length && !did; i++) did = loadTruck(trucks[i]);
      if (!did && nearRect(P, TRASH, 34) && P.stack.length) { var it = P.stack.pop(); flyItem(it, P.x, P.y - 50, TRASH.x, TRASH.y); sDrop(); did = true; }
      if (did) P.cd = 0.06;
    }
    // money pile
    if (S.pile > 0 && Math.hypot(P.x - PILE.x, P.y - PILE.y) < 78) {
      var take = Math.max(1, Math.min(S.pile, Math.ceil(Math.max(S.pile * 3, 25) * dt)));
      S.pile -= take; S.money += take;
      if (Math.random() < 0.6) flyCoin(PILE.x, PILE.y - 10, P.x, P.y - 40, true);
      if (Math.random() < 0.25) snd('coin', 0.14, 1.1 + Math.random() * 0.2);
      if (S.pile <= 0) { S.pile = 0; save(); }
    }
    // pads
    var onPad = null;
    pads.forEach(function (pd) { if (Math.hypot(P.x - pd.x, P.y - pd.y) < 48) onPad = pd; });
    if (onPad && S.money > 0) {
      P.padT += dt;
      if (P.padT > 0.25) {
        var rem = onPad.cost - onPad.paid, rate = Math.max(onPad.cost / 1.4, 20);
        var pay = Math.min(S.money, rem, Math.ceil(rate * dt));
        S.money -= pay; onPad.paid += pay; S.paid = S.paid || {}; S.paid[onPad.id] = onPad.paid;
        if (Math.random() < 0.5) flyCoin(P.x, P.y - 40, onPad.x, onPad.y, false);
        if (Math.random() < 0.2) snd('tick', 0.3, 0.8 + 0.7 * onPad.paid / onPad.cost);
        if (onPad.paid >= onPad.cost) unlock(onPad);
      }
    } else P.padT = 0;
    // upgrade pad
    var onUp = S.tut && Math.hypot(P.x - UPPAD.x, P.y - UPPAD.y) < 46;
    if (onUp && lastPad !== 'up') { lastPad = 'up'; renderUp(); $('upM').classList.add('on'); keys = {}; joy.on = false; }
    else if (!onUp && lastPad === 'up') lastPad = null;
  }
  // ---------------- telemetry (Bridge custom events) ----------------
  function tele(n, d) { try { if (BR && BR.analytics && BR.analytics.send) BR.analytics.send(n, d || {}); } catch (e) {} }
  var fr = [], frT = 0;
  function perf(ms) {
    if (ms > 0 && ms < 5000) { fr.push(ms); frT += ms; }
    if (frT < 30000) return;
    var a = fr.slice().sort(function (x, y) { return x - y; }), n = a.length, q = function (p) { return Math.round(a[Math.min(n - 1, Math.floor(n * p))] * 10) / 10; }, ov = function (t) { return a.filter(function (x) { return x > t; }).length; };
    tele('performance_sample', { target_fps: 60, window_ms: Math.round(frT), active_ms: Math.round(frT), frame_count: n, fps_avg: Math.round(n / frT * 10000) / 10, fps_p10: Math.round(10000 / q(0.9)) / 10, frame_time_p50_ms: q(0.5), frame_time_p95_ms: q(0.95), frame_time_p99_ms: q(0.99), frame_time_max_ms: q(1), frames_over_50ms: ov(50), frames_over_100ms: ov(100), frames_over_250ms: ov(250), frames_over_500ms: ov(500), frames_over_1000ms: ov(1000), game_version: VER });
    fr = []; frT = 0;
  }

  // ---------------- quests ----------------
  var QS = [
    { t: 'serve', n: 2, d: 'Serve 2 customers' },
    { t: 'un_f_apple', n: 1, d: 'Grow an Apple Tree' },
    { t: 'stock', n: 8, d: 'Put 8 items on shelves' },
    { t: 'un_s_apple', n: 1, d: 'Build the Apple Shelf' },
    { t: 'sell_apple', n: 5, d: 'Sell 5 apples' },
    { t: 'truck', n: 1, d: 'Load a delivery truck' },
    { t: 'upg', n: 1, d: 'Buy an upgrade' },
    { t: 'un_cashier', n: 1, d: 'Hire a Cashier' },
    { t: 'serve', n: 10, d: 'Serve 10 customers' },
    { t: 'un_s_bread', n: 1, d: 'Start selling bread' },
    { t: 'sell_bread', n: 8, d: 'Sell 8 loaves of bread' },
    { t: 'un_farmer1', n: 1, d: 'Hire a Helper' },
    { t: 'vip', n: 1, d: 'Serve a VIP customer' },
    { t: 'un_s_milk', n: 1, d: 'Start selling milk' },
    { t: 'truck', n: 3, d: 'Load 3 delivery trucks' },
    { t: 'earn', n: 1500, d: 'Earn $1500' },
    { t: 'upg', n: 2, d: 'Buy 2 upgrades' },
    { t: 'un_s_honey', n: 1, d: 'Start selling honey' },
    { t: 'serve', n: 25, d: 'Serve 25 customers' },
    { t: 'un_s_juice', n: 1, d: 'Start selling juice' },
    { t: 'un_annex', n: 1, d: 'Open the East Wing' },
    { t: 'truck', n: 5, d: 'Load 5 delivery trucks' },
    { t: 'un_s_egg', n: 1, d: 'Start selling eggs' },
    { t: 'vip', n: 2, d: 'Serve 2 VIP customers' },
    { t: 'un_s_berry', n: 1, d: 'Start selling strawberries' },
    { t: 'un_s_cheese', n: 1, d: 'Start selling cheese' },
    { t: 'un_s_cake', n: 1, d: 'Start selling cakes' }
  ];
  var qDone = 0;
  function nextQ() {
    var q;
    for (;;) {
      q = QS[S.qi];
      if (!q) {
        var sh = shelves.length ? pick(shelves) : null, k = Math.min(3, Math.floor((S.qi - QS.length) / 6)), r = Math.floor(Math.random() * 5), n;
        if (r === 0 || !sh) { n = 15 + k * 5; q = { t: 'serve', n: n, d: 'Serve ' + n + ' customers' }; }
        else if (r === 1) { n = 10 + k * 5; q = { t: 'sell_' + sh.item, n: n, d: 'Sell ' + n + ' ' + PROD[sh.item].name.toLowerCase() }; }
        else if (r === 4) { n = 3 + k; q = { t: 'truck', n: n, d: 'Load ' + n + ' delivery trucks' }; }
        else if (r === 2) q = { t: 'vip', n: 1, d: 'Serve a VIP customer' };
        else { n = Math.round(basePad() * 0.4 / 50) * 50 + 200; q = { t: 'earn', n: n, d: 'Earn $' + fmt(n) }; }
      } else if (q.t.indexOf('un_') === 0 && S.un[q.t.slice(3)]) { S.qi++; continue; }
      else if (q.t === 'upg' && UPG.every(function (u) { return S.up[u.id] >= u.max; })) { S.qi++; continue; }
      break;
    }
    S.q = { t: q.t, n: q.n, d: q.d, got: 0 };
  }
  function basePad() { return pads[0] ? pads[0].cost : 100; }
  function qAdd(t, n) {
    if (!S.q || S.q.t !== t || S.q.got >= S.q.n) return;
    S.q.got = Math.min(S.q.n, S.q.got + n);
    if (S.q.got >= S.q.n) { qDone = 0.001; snd('quest', 0.55); }
  }
  function qReward() { return Math.max(10, Math.min(3000, Math.round(basePad() * 0.2))); }
  function qClaim() {
    if (!S.q || S.q.got < S.q.n) return;
    var c = qReward(), big = (S.qi + 1) % 5 === 0, g = big ? 4 : 1;
    S.money += c; S.gems += g; S.qi++; qDone = 0;
    tele('quest_completed', { step_index: S.qi, quest_type: S.q.t.indexOf('sell_') === 0 ? 'sell' : S.q.t.indexOf('un_') === 0 ? 'unlock' : S.q.t });
    toast('Goal complete!  +$' + fmt(c) + '  +' + g + (g > 1 ? ' gems' : ' gem')); confetti(P.x, P.y - 60); sBuy();
    nextQ(); save();
  }

  // ---------------- Market Rush ----------------
  var rush = 0, rushV = 45, rain = [], rainT = 0, rushGot = 0;
  function rushAdd(n) { if (rush > 0) return; rushV = Math.min(100, rushV + n); if (rushV >= 100) startRush(); }
  function startRush() {
    rush = 15; rushV = 100; rushGot = 0; rainT = 0; toast('MARKET RUSH! Grab the coins!'); snd('truck', 0.6); confetti(P.x, P.y - 60);
    if (mus) mus.playbackRate.value = 1.14; if (S.tut) { spawnCustomer(); spawnCustomer(); }
  }
  function coinValue() { return Math.max(1, Math.round(basePad() * 0.012)); }
  function updRush(dt) {
    if (rush > 0) {
      rush -= dt; rushV = Math.max(0, rush / 15 * 100); rainT -= dt;
      if (rainT <= 0 && rain.length < 16) {
        rainT = 0.3; var a = Math.random() * 6.28, r = 60 + Math.random() * 230, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * 0.8;
        if (zone(P.y) === 'shop' && P.y < 1180) { x = Math.max(275, Math.min(1105 + E, x)); y = Math.max(650, Math.min(1140, y)); } else { x = Math.max(230, Math.min(1180 + E, x)); y = Math.max(150, Math.min(1275, y)); }
        rain.push({ x: x, y: y, h: 330, v: 0, t: 0, big: Math.random() < 0.12 });
      }
      if (rush <= 0) { rushV = 0; if (mus) mus.playbackRate.value = 1; if (rushGot) toast('Rush over!  +$' + fmt(rushGot)); tele('rush_done', { coins_cash: rushGot }); save(); }
    }
    for (var i = rain.length - 1; i >= 0; i--) {
      var c = rain[i]; c.t += dt;
      if (c.h > 0) { c.v += 900 * dt; c.h -= c.v * dt; if (c.h <= 0) { c.h = 0; } }
      var d = Math.hypot(P.x - c.x, P.y - c.y);
      if (c.h < 60 && d < 95) { c.x += (P.x - c.x) * Math.min(1, dt * 9); c.y += (P.y - c.y) * Math.min(1, dt * 9); }
      if (c.h < 60 && d < 34) { var v = coinValue() * (c.big ? 6 : 1.4); v = Math.round(v); S.money += v; rushGot += v; popText(c.x, c.y - 60, '+$' + fmt(v), '#ffe066'); snd('coin', 0.3, 1 + Math.random() * 0.25); rain.splice(i, 1); continue; }
      if (c.t > 9) rain.splice(i, 1);
    }
  }
  function drawRain(c) { if (c.t > 7.5 && Math.sin(nowT * 16) > 0) return; var r = c.big ? 21 : 15; shadow(c.x, c.y, r * (1 - c.h / 500), 4); ctx.save(); ctx.translate(c.x, c.y - c.h - r); ctx.scale(Math.max(0.25, Math.abs(Math.cos(c.t * 5 + c.x))), 1); drawCoin(0, 0, r); ctx.restore(); }

  // ---------------- delivery trucks: load the order before the clock runs out ----------------
  var idX = 0, idY = 0, idT = 0, trucks = [], trT = 12, BAYS = [700, 1150], KERB = 1348, LANE = 1394;
  var TRK = { trk_green: { h: 105, bx: 44, by: 64, w: 66 }, trk_blue: { h: 110, bx: 37, by: 61, w: 104 }, trk_red: { h: 105, bx: 46, by: 54, w: 70 }, trk_gold: { h: 150, bx: 52, by: 64, w: 84 } };
  function truckOrder(gold) {
    var pool = shelves.filter(function (s) { return hasSource(s.item); }).map(function (s) { return s.item; });
    if (!pool.length) return null;
    // favour the newest goods, but never more than two kinds
    var a = pool[Math.min(pool.length - 1, Math.floor(Math.pow(Math.random(), 0.7) * pool.length))], o = [], first = S.trk === 0;
    if (first) return [{ it: 'carrot', n: 3, got: 0 }];
    var n = Math.min(14, 3 + Math.floor(shelves.length / 3) + Math.floor(S.up.cap / 2) + Math.floor(Math.random() * 3));
    if (isRaw(a)) n = Math.ceil(n * 0.7);
    if (pool.length > 1 && n >= 6 && Math.random() < 0.55) {
      var b = pick(pool.filter(function (x) { return x !== a; })), m = Math.floor(n / 2);
      o.push({ it: a, n: n - m, got: 0 }); o.push({ it: b, n: m, got: 0 });
    } else o.push({ it: a, n: n, got: 0 });
    return o;
  }
  function isRaw(it) { return !!PROD[it].raw; }
  function truckGot(t) { return t.order.reduce(function (s, o) { return s + o.got; }, 0); }
  function truckLeft(t) { return t.order.reduce(function (s, o) { return s + o.n - o.got; }, 0); }
  function truckValue(t) { return t.order.reduce(function (s, o) { return s + o.got * PROD[o.it].price; }, 0) * cashMul() * (t.gold ? 4 : 2.6); }
  function streakMul() { return 1 + Math.min(10, S.streak) * 0.1; }
  function honk(f) { snd('horn', 0.4, f / 392); }
  function sendTruck() {
    var bay = -1, n = shelves.length >= 5 ? 2 : 1;
    for (var i = 0; i < n; i++) if (!trucks.some(function (t) { return t.bay === i; })) { bay = i; break; }
    if (bay < 0) return;
    var gold = S.trk > 0 && (S.trk + trucks.length + 1) % 5 === 0, o = truckOrder(gold); if (!o) return;
    var tot = o.reduce(function (s, x) { return s + x.n * (isRaw(x.it) ? 1.5 : 1); }, 0), lim = Math.round((gold ? 75 : 95) + tot * 3);
    trucks.push({ bay: bay, x: Math.max(BAYS[bay] + 700, camX + W / SC / 2 + 160), y: LANE, st: 'in', order: o, tl: lim, tm: lim, gold: gold, sp: gold ? 'trk_gold' : tot > 10 ? 'trk_blue' : pick(['trk_green', 'trk_red']), bump: 0, v: 0 });
    toast(gold ? 'GOLDEN truck! Triple pay!' : 'Delivery truck! Load it fast!'); honk(gold ? 523 : 392);
  }
  function loadTruck(t) {
    if (t.st !== 'load' || Math.abs(P.x - t.x) > 110 || P.y < 1215) return false;
    for (var i = 0; i < t.order.length; i++) {
      var o = t.order[i];
      if (o.got < o.n && removeItem(o.it)) {
        o.got++; t.bump = 1; flyItem(o.it, P.x, P.y - 50, t.x + 30, t.y - 50); snd('load', 0.6, 0.9 + 0.045 * t.order.reduce(function (s, q) { return s + q.got; }, 0));
        if (!truckLeft(t)) finishTruck(t);
        return true;
      }
    }
    return false;
  }
  function finishTruck(t) {
    var fast = t.tl / t.tm > 0.45; S.streak++; S.trk++;
    var pay = Math.round(truckValue(t) * streakMul() * (fast ? 1.5 : 1));
    S.money += pay; S.gems += t.gold ? 3 : 1; t.st = 'go'; t.wait = 0.45; t.ok = 1; t.fast = fast;
    qAdd('truck', 1); rushAdd(18); qAdd('earn', pay); addXp(3);
    popText(t.x, t.y - 120, '+$' + fmt(pay), '#ffe066'); if (fast) popText(t.x, t.y - 146, 'FAST! x1.5', '#8dff9a');
    toast(S.streak > 1 ? 'Delivery streak x' + S.streak + '!  +' + Math.round((streakMul() - 1) * 100) + '% pay' : 'Truck loaded!  +$' + fmt(pay));
    confetti(t.x, t.y - 60); gemFx(t.x - 70, t.y - 100); for (var k = 0; k < 10; k++) flyCoin(t.x + (Math.random() - .5) * 80, t.y - 50, P.x, P.y - 40, true);
    snd('truck', 0.6);
    tele('truck_loaded', { gold: t.gold ? 1 : 0, fast: fast ? 1 : 0, streak: S.streak, time_left_sec: Math.round(t.tl) }); trT = 18 + Math.random() * 12; save();
  }
  function updTrucks(dt) {
    if (!S.tut || !S.un.cashier) return;
    if (Math.hypot(P.x - idX, P.y - idY) > 12) { idX = P.x; idY = P.y; idT = 0; } else idT += dt;
    if (idT < 20) trT -= dt;
    if (trT <= 0) { trT = 45 + Math.random() * 20; sendTruck(); }
    for (var i = trucks.length - 1; i >= 0; i--) {
      var t = trucks[i], bx = BAYS[t.bay]; t.bump = Math.max(0, t.bump - dt * 6);
      if (t.st === 'in') {
        var d = t.x - bx; t.v = Math.max(50, Math.min(560, d * 2.6)); t.x -= t.v * dt; t.y = KERB + (LANE - KERB) * Math.max(0, Math.min(1, (d - 20) / 170));
        if (t.x <= bx) { t.x = bx; t.y = KERB; t.v = 0; t.st = 'load'; t.pop = 1; }
      } else if (t.st === 'load') {
        var o = Math.ceil(t.tl); if (idT < 20 && !document.querySelector('.modal.on')) t.tl -= dt;
        if (truckGot(t) && Math.ceil(t.tl) !== o && t.tl > 0 && t.tl <= 10) snd('tick', 0.55, t.tl < 5 ? 1.3 : 1);
        if (t.tl <= 0) {
          var part = Math.round(truckValue(t) * 0.5); if (part) { S.money += part; popText(t.x, t.y - 120, '+$' + fmt(part), '#ffe066'); }
          S.streak = 0; t.st = 'go'; t.wait = 0.2; if (truckGot(t)) { toast('So close! Another truck will come'); snd('late', 0.35); } if (!S.trk) trT = 8; tele('truck_missed', { loaded: t.order.reduce(function (s, q) { return s + q.got; }, 0) });
        }
      } else {
        t.wait -= dt; if (t.wait > 0) continue;
        t.v = Math.min(720, t.v + 620 * dt); t.x -= t.v * dt; t.y = Math.min(LANE, t.y + 90 * dt);
        if (Math.random() < dt * 22) parts.push({ kind: 'dust', x: t.x + 80, y: t.y - 8, t: 0 });
        if (t.x < -260) trucks.splice(i, 1);
      }
    }
  }
  function truckGuide() {
    for (var i = 0; i < trucks.length; i++) { var t = trucks[i]; if (t.st !== 'load') continue;
      var can = 0, need = truckLeft(t); t.order.forEach(function (o) { can += Math.min(itemCount(o.it), o.n - o.got); });
      if (can && (can >= need || P.stack.length >= cap() || P.y > 1190 || (can >= 3 && zone(P.y) === 'shop'))) return { x: t.x, y: 1268, t: S.trk > 2 ? '' : 'Bring the goods to the truck' };
      if (S.trk < 3 && !can && !P.stack.length) { var s = sourceFor(t.order[0].it); if (s) return { x: s.x, y: s.y, t: 'Pick ' + need + ' ' + PROD[t.order[0].it].name.toLowerCase() + ' for the truck' }; }
    }
    return null;
  }
  function drawTruck(t) {
    var g = TRK[t.sp], mv = t.st !== 'load', j = mv ? Math.abs(Math.sin(nowT * 18)) * 2.5 : Math.sin(nowT * 22) * 0.4 + t.bump * 3, w = t.gold ? 1 : 0;
    if (t.st === 'load') { var a = 0.35 + Math.sin(nowT * 5) * 0.15; rr(t.x - 95, 1244, 190, 48, 14, 'rgba(255,214,70,' + a + ')'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(t.x - 95, 1244, 190, 48, 14); ctx.stroke(); ctx.setLineDash([]); }
    if (w) circ(t.x, t.y - 52, 66 + Math.sin(nowT * 4) * 5, 'rgba(255,225,110,.25)');
    shadow(t.x, t.y - 3, 84, 10);
    // goods sit in the bed, behind its side panel
    var all = []; t.order.forEach(function (o) { for (var k = 0; k < o.got; k++) all.push(o.it); });
    var per = Math.floor(g.w / 14);
    all.forEach(function (it, k) { drawItem(it, t.x + g.bx - g.w / 2 + 8 + (k % per) * 14, t.y - j - g.by - 17 - Math.floor(k / per) * 11, 0.85); });
    spr(t.sp, t.x, t.y - j, g.h);
  }
  function truckBubble(t) {
    if (t.st !== 'load') return;
    var n = t.order.length, w = 36 + n * 58, x = t.x - w / 2, y = t.y - (t.gold ? 200 : 168), urgent = t.tl < 12 && truckGot(t) > 0, s = urgent ? 1 + Math.abs(Math.sin(nowT * 8)) * 0.06 : 1;
    ctx.save(); ctx.translate(t.x, y + 20); ctx.scale(s, s); ctx.translate(-t.x, -y - 20);
    rr(x, y, w, 44, 13, t.gold ? '#fff0b8' : '#fff'); ctx.beginPath(); ctx.moveTo(t.x - 7, y + 43); ctx.lineTo(t.x, y + 53); ctx.lineTo(t.x + 7, y + 43); ctx.fill();
    spr('watch', x + 20, y + 32, 26);
    t.order.forEach(function (o, i) { var ox = x + 48 + i * 58, left = o.n - o.got; drawItem(o.it, ox, y + 17, 1); ctx.textAlign = 'left'; ctx.font = '900 16px Trebuchet MS, Arial, sans-serif'; ctx.fillStyle = left ? '#5a3a1a' : '#2fae48'; ctx.fillText(left ? 'x' + left : 'OK', ox + 13, y + 23); });
    rr(x + 9, y + 34, w - 18, 6, 3, 'rgba(60,30,0,.18)'); rr(x + 9, y + 34, Math.max(5, (w - 18) * t.tl / t.tm), 6, 3, urgent ? '#ff4d4d' : t.tl / t.tm > 0.45 ? '#3ccf55' : '#ffb020');
    ctx.restore();
  }
  function truckHud() {
    var b = $('trk'), t = trucks.filter(function (q) { return q.st === 'load'; }).sort(function (a, c) { return a.tl - c.tl; }), h = '';
    b.classList.toggle('hide', !t.length || !started);
    t.forEach(function (q) { h += '<div class="tk' + (q.tl < 12 && truckGot(q) ? ' ur' : '') + (q.gold ? ' gd' : '') + '"><b>' + Math.ceil(q.tl) + '</b>' + q.order.map(function (o) { return '<span class="' + (o.got >= o.n ? 'dn' : '') + '"><img src="' + SPR[o.it].src + '" alt="">' + o.got + '/' + o.n + '</span>'; }).join('') + '</div>'; });
    if (h !== truckHud.l) { truckHud.l = h; b.innerHTML = h; }
  }

  // ---------------- street events: tour bus, VIP, treasure ----------------
  var bus = null, busT = 70, vipT = 45, chest = null, chestT = 80;
  var seen1 = {};
  function firstStep(n) { if (!seen1[n]) { seen1[n] = 1; tele('first_steps', { step_id: n, play_sec: Math.round(nowT) }); } }
  function updEvents(dt) {
    if (!S.tut) { if (S.moved) firstStep('moved'); if (S.sold) firstStep('first_sale'); if (S.money) firstStep('first_cash'); }
    if (qDone) { qDone += dt; if (qDone > 2.2) qClaim(); }
    if (!S.tut) return;
    if (shelves.length >= 2) {
      vipT -= dt;
      if (vipT <= 0) { vipT = 80 + Math.random() * 35; if (!customers.some(function (c) { return c.vip; }) && customers.length < maxCustomers() + 8) { spawnCustomer(1); toast('A VIP is coming! Serve fast for 4x cash'); snd('vip', 0.5); } }
    }
    if (!bus && shelves.length >= 3) {
      busT -= dt;
      if (busT <= 0) { busT = 110 + Math.random() * 40; bus = { x: Math.max(DOORX + 700, P.x + W / SC), st: 0, n: 5 + Math.min(3, Math.floor(shelves.length / 3)), t: 0 }; toast('Tour bus! Fill your shelves!'); honk(320); }
    }
    if (bus) {
      if (bus.st === 0) { bus.x -= Math.max(60, Math.min(420, (bus.x - DOORX + 25) * 2)) * dt; if (bus.x <= DOORX) { bus.st = 1; bus.t = 0.3; } }
      else if (bus.st === 1) { bus.t -= dt; if (bus.t <= 0) { if (bus.n > 0) { bus.n--; bus.t = 0.45; if (customers.length < maxCustomers() + 8) spawnCustomer(); } else { bus.st = 2; } } }
      else { bus.x -= 380 * dt; if (bus.x < -250) bus = null; }
    }
    if (!chest) { chestT -= dt; if (chestT <= 0) { var sp = pick(BSPOTS); chest = { x: sp[0], y: sp[1] + 10, h: 10, life: 40, born: nowT }; chestT = 95 + Math.random() * 45; if (bonus && Math.hypot(bonus.x - chest.x, bonus.y - chest.y) < 100) { chest = null; chestT = 5; } } }
    else {
      chest.life -= dt;
      if (Math.hypot(P.x - chest.x, P.y - chest.y) < 48) {
        var c = Math.max(15, Math.round(basePad() * 0.15)); S.money += c; S.gems += 1;
        popText(chest.x, chest.y - 70, '+$' + fmt(c), '#ffe066'); gemFx(chest.x, chest.y - 40); confetti(chest.x, chest.y - 20); sBuy(); chest = null; save();
      } else if (chest.life <= 0) chest = null;
    }
  }
  function drawBus() { var b = bus.st === 1 ? 0 : Math.abs(Math.sin(nowT * 14)) * 2; shadow(bus.x, 1391, 72, 10); spr('bus', bus.x, 1394 - b, 120); }
  function drawChest(c) { if (c.life < 6 && Math.sin(nowT * 14) > 0) return; var b = Math.abs(Math.sin(nowT * 3)) * 5; circ(c.x, c.y - 24, 40 + b, 'rgba(255,225,110,.28)'); shadow(c.x, c.y, 34, 9); spr('chest', c.x, c.y + 4 - b, 50); }

  // ---------------- extras ----------------
  function heartFx(x, y) { parts.push({ kind: 'heart', x: x, y: y, t: 0 }); }
  function gemFx(x, y) { parts.push({ kind: 'gemfx', x: x, y: y, t: 0 }); popText(x, y - 30, '+1', '#ff8ad8'); snd('gem', 0.4); }
  function wakeFx(o) { popText(o.x, o.y - 90, 'Back to work!', '#fff'); snd('wake', 0.5); }
  function needXp() { return 8 + S.slvl * 6; }
  function addXp(n) {
    S.xp += n;
    if (S.xp >= needXp()) { S.xp -= needXp(); S.slvl++; S.gems += 3; toast('Shop level ' + S.slvl + '!  +3 gems'); confetti(P.x, P.y - 60); sBuy(); save(); }
  }
  var BSPOTS = [[560, 1000], [760, 1060], [560, 900], [500, 520], [950, 545]];
  function updBonus(dt) {
    if (!S.tut) return;
    if (!bonus) {
      bonusT -= dt;
      if (bonusT <= 0) { var sp = pick(BSPOTS); bonus = { x: sp[0], y: sp[1], type: Math.random() < 0.5 ? 'speed' : 'cash', life: 25, st: 0 }; bonusT = 80 + Math.random() * 50; }
      return;
    }
    bonus.life -= dt;
    if (bonus.life <= 0) { bonus = null; return; }
    if (Math.hypot(P.x - bonus.x, P.y - bonus.y) < 44) {
      bonus.st += dt;
      if (bonus.st > 0.6) {
        var b = bonus; bonus = null; keys = {}; joy.on = false;
        if (!canReward()) return;
        $('bonT').textContent = b.type === 'speed' ? 'Super Speed' : 'Cash Bonus'; $('bonP').textContent = b.type === 'speed' ? 'Watch an ad and run super fast for 60 seconds!' : 'Watch an ad and get $' + fmt(bonusCash()) + '!';
        $('bonM').classList.add('on');
        $('bonGo').onclick = function () { $('bonM').classList.remove('on'); rewarded(function () {
          if (b.type === 'speed') { speedT = 60; toast('Super speed for 60s!'); }
          else { var a = bonusCash(); S.money += a; toast('+$' + fmt(a)); sCoin(); }
          sBuy(); save();
        }); };
      }
    } else bonus.st = 0;
  }
  function bonusCash() { var pd = pads[0]; return Math.max(30, Math.round(((pd ? pd.cost : 100) * 0.5))); }
  function unlock(pd) {
    if (pd.id === 'golden') { P.padT = -3; pd.paid = pd.cost - 1; S.paid[pd.id] = pd.paid; S.money += 1; showGold(); return; }
    S.un[pd.id] = 1; delete S.paid[pd.id]; S.buys++;
    if (!S.tut && S.buys >= 4) { S.tut = 1; tele('tutorial_completed', { play_sec: Math.round(nowT) }); }
    var si = 0; SEQ.forEach(function (q, i) { if (q.id === pd.id) si = i + 1; });
    tele('progression_completed', { step_id: pd.id, step_index: si, market: S.lvl, play_sec: Math.round(nowT) });
    build(); pads = visiblePads(); if (ents[pd.id]) ents[pd.id].born = nowT; if (pd.id === 'cashier' && cashier) cashier.born = nowT;
    for (var k = 0; k < 10; k++) parts.push({ kind: 'puff', x: pd.x + (Math.random() - .5) * 90, y: pd.y + (Math.random() - .5) * 50, t: 0 });
    confetti(pd.x, pd.y); sBuy();
    toast(pd.label + ' unlocked!');
    if (pd.id.indexOf('farmer') === 0) { var h = helpers[helpers.length - 1]; h.x = pd.x; h.y = pd.y; }
    qAdd('un_' + pd.id, 1);
    save();
    if (S.buys >= 10 && S.buys % 4 === 2) breakAd();   // skipped while the player is still learning
  }
  function showGold() { $('goldMul').textContent = 'x' + (1 + 0.75 * S.lvl).toFixed(2).replace(/\.?0+$/, ''); $('goldM').classList.add('on'); }
  function goGolden() {
    $('goldM').classList.remove('on');
    S.lvl++; S.un = { f_carrot: 1, s_carrot: 1 }; bus = chest = null; trucks = []; rain = []; trT = 15; vipT = busT = 60; ents = {}; S.paid = {}; S.stock = {}; S.money = 100; S.pile = 0; cashier = null;
    customers = []; queue = []; helpers = []; P.stack = []; P.x = 700; P.y = 760;
    build(); pads = visiblePads(); confetti(P.x, P.y); sBuy(); save(); hud();
    toast('Welcome to Market ' + S.lvl + '!');
    tele('market_reached', { market: S.lvl }); breakAd();
  }

  // ---------------- update ----------------
  function update(dt) {
    nowT += dt;
    if (boostT > 0) boostT -= dt;
    if (cashCd > 0) cashCd -= dt;
    var v = inputVec(), sp = speed();
    P.vx = v.x * sp; P.vy = v.y * sp;
    if (Math.abs(v.x) + Math.abs(v.y) > 0.05) {
      P.x += P.vx * dt; P.y += P.vy * dt; P.phase += dt * 13;
      if (Math.abs(v.x) > 0.15) P.dir = v.x > 0 ? 1 : -1;
      P.face = v.y < -Math.abs(v.x) * 0.6 ? -1 : 1;
    }
    collide(P, 16);
    producers.forEach(function (p) { if (p.items < p.max) p.items = Math.min(p.max, p.items + dt / (p.grow * growMul())); });
    procs.forEach(function (p) {
      if (p.inn > 0 && p.out < 10) { p.t += dt; if (p.t >= p.time * growMul()) { p.t = 0; p.inn--; p.out++; } } else p.t = 0;
    });
    interact(dt);
    updCustomers(dt);
    updHelpers(dt);
    if (cashier) {
      cashier.phase += dt * 3;
      if (!cashier.sleep) { cashier.awake = (cashier.awake || 0) + dt; if (cashier.awake > (cashier.lim || (cashier.lim = 70 + Math.random() * 60))) { cashier.sleep = 1; cashier.awake = 0; cashier.lim = 0; } }
      else if (Math.hypot(P.x - cashier.x, P.y - cashier.y) < 75) { cashier.sleep = 0; wakeFx(cashier); }
    }
    if (speedT > 0) speedT -= dt;
    updBonus(dt); updEvents(dt); updTrucks(dt); updRush(dt);
    // footstep dust
    if (Math.abs(P.vx) + Math.abs(P.vy) > 1) { stepT -= dt; if (stepT <= 0) { stepT = 0.18; parts.push({ kind: 'dust', x: P.x + (Math.random() - .5) * 10, y: P.y, t: 0 }); } if (!S.moved) { S.moved = 1; } }
    shelves.concat(producers, procs).forEach(function (e) { if (e.pop > 0) e.pop = Math.max(0, e.pop - dt * 4); });
    for (var i = parts.length - 1; i >= 0; i--) {
      var q = parts[i]; q.t += dt;
      if (q.kind === 'conf') { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 900 * dt; if (q.t > 1.4) parts.splice(i, 1); }
      else if (q.kind === 'dust' || q.kind === 'heart' || q.kind === 'gemfx' || q.kind === 'puff') { if (q.t > (q.kind === 'dust' ? 0.5 : 1.1)) parts.splice(i, 1); }
      else if (q.t > 0.35) parts.splice(i, 1);
    }
    for (i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt * 0.9; pops[i].y -= dt * 40; if (pops[i].life <= 0) pops.splice(i, 1); }
    var cx = Math.max(W / SC / 2 + 60, Math.min(WW - W / SC / 2 - 60, P.x)), cy = Math.max(H / SC / 2 + 20, Math.min(WH - H / SC / 2 - 20, P.y - 20));
    if (W / SC + 120 > WW) cx = WW / 2;
    if (H / SC + 40 > WH) cy = WH / 2;
    camX += (cx - camX) * Math.min(1, dt * 9); if (P.y > 1170) cy = Math.max(cy, 1400 - H / SC / 2 + 85 / SC); camY += (cy - camY) * Math.min(1, dt * 9);
  }

  // ---------------- guide ----------------
  function guide() {
    if (!S.tut) {
      var cs = ents.s_carrot, cf = ents.f_carrot, p0 = pads[0];
      if (!S.moved) return { x: P.x, y: P.y - 10, t: TOUCH ? 'Drag anywhere to walk' : 'Walk with W A S D or the arrow keys', none: 1 };
      if (!cf || !cs) return p0 ? { x: p0.x, y: p0.y, t: 'Stand on the spot to build the ' + p0.label } : null;
      if (queue.length && queue[0].st === 'queue' && Math.hypot(P.x - CASH.x, P.y - CASH.y) > 52) return { x: CASH.x, y: CASH.y, t: 'Stand at the register to serve' };
      if (S.pile > 0) return { x: PILE.x, y: PILE.y, t: 'Collect your money' };
      var pd = pads[0];
      if (pd && S.money > 0 && S.money + S.pile >= pd.cost - pd.paid) return { x: pd.x, y: pd.y, t: 'Stand here to buy the ' + pd.label };
      if (itemCount('carrot') && !(nearRect(P, cf, 34) && cf.items >= 1 && itemCount('carrot') < 4)) return { x: cs.x, y: cs.y, t: 'Put the carrots on the shelf' };
      if (cs.stock < 4) return { x: cf.x, y: cf.y, t: 'Walk to the field to pick carrots' };
      return Math.hypot(P.x - CASH.x, P.y - CASH.y) > 52 ? { x: CASH.x, y: CASH.y, t: 'A customer is coming! Go to the register' } : null;
    }
    var best = null;
    pads.forEach(function (pd) { if (S.money >= pd.cost - pd.paid && (!best || pd.cost < best.cost)) best = pd; });
    if (!cashier && queue.length > 1 && queue[0].st === 'queue' && Math.hypot(P.x - CASH.x, P.y - CASH.y) > 60) return { x: CASH.x, y: CASH.y, t: 'Customers are waiting at the register' };
    if (best && !P.stack.length) return { x: best.x, y: best.y, t: '' };
    var tg = truckGuide(); if (tg) return tg;
    if (best) return { x: best.x, y: best.y, t: '' };
    if (S.pile > 40 && !itemCount('x')) return { x: PILE.x, y: PILE.y, t: '' };
    return null;
  }

  // ---------------- drawing helpers ----------------
  function ell(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); ctx.fill(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }
  function rr(x, y, w, h, r, c) { ctx.fillStyle = c; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fill(); }
  function shadow(x, y, rx, ry) { ell(x, y, rx, ry || rx * 0.4, 'rgba(40,30,10,.22)'); }
  function shade(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    if (a > 0) { r += (255 - r) * a; g += (255 - g) * a; b += (255 - b) * a; } else { r *= 1 + a; g *= 1 + a; b *= 1 + a; }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }

  var IH = { carrot: 24, apple: 20, wheat: 24, bread: 18, milk: 24, honey: 22, juice: 24, egg: 20, cheese: 20, berry: 22, cake: 22 };
  function drawItem(it, x, y, s) { spr(it, x, y + 10 * s, (IH[it] || 22) * s); }
  function drawCoin(x, y, r) { spr('coin', x, y + r, r * 2); }

  function drawCritter(o, key) {
    var moving = o === P ? Math.abs(P.vx) + Math.abs(P.vy) > 1 : (o.path ? o.path.length > 0 : false);
    var sn = Math.sin(o.phase || 0);
    var bob = moving ? Math.abs(sn) * 5 : 0, sq = moving ? 1 - Math.abs(Math.cos(o.phase)) * 0.05 : 1 + Math.sin(nowT * 2.5 + (o.phase || 0)) * 0.015;
    shadow(o.x, o.y, 20, 7);
    spr(key, o.x, o.y - bob, 76, (o.dir || 1) < 0, moving ? sn * 0.07 : 0, sq);
  }
  function drawStack(o, stack, top) {
    var n = stack.length; if (!n) return;
    for (var i = 0; i < n; i++) {
      var sway = Math.sin(nowT * 4 + i * 0.5) * i * 0.25;
      drawItem(stack[i], o.x + sway + (o.dir || 1) * 2, top - 8 - i * 9, 0.9);
    }
    if (o === P && n >= cap()) {
      ctx.font = '900 13px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 3; ctx.strokeStyle = '#7a1e1e'; ctx.strokeText('MAX', o.x, top - 18 - n * 9); ctx.fillStyle = '#fff'; ctx.fillText('MAX', o.x, top - 18 - n * 9);
    }
  }

  // ---------------- ground (pre-rendered) ----------------
  function makeGround() {
    var g = document.createElement('canvas'), k = 1.25; g.width = WW * k; g.height = WH * k;
    var c = g.getContext('2d'); c.scale(k, k);
    var gr = c.createLinearGradient(0, 0, 0, WH); gr.addColorStop(0, '#86cf5f'); gr.addColorStop(1, '#6fbb4f'); c.fillStyle = gr; c.fillRect(0, 0, WW, WH);
    var rnd = mulberry(7);
    for (var i = 0; i < 900; i++) { var x = rnd() * WW, y = rnd() * WH; c.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(20,80,20,.09)'; c.beginPath(); c.ellipse(x, y, 6 + rnd() * 10, 2 + rnd() * 3, 0, 0, 6.28); c.fill(); }
    for (i = 0; i < 260; i++) { x = rnd() * WW; y = rnd() * WH; c.strokeStyle = 'rgba(40,110,30,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 6); c.moveTo(x + 3, y); c.lineTo(x + 4, y - 7); c.stroke(); }
    for (i = 0; i < 70; i++) { x = rnd() * WW; y = rnd() * WH; if (x > 220 && x < 1180 + E && y > 60 && y < 1200) continue; c.fillStyle = ['#fff', '#ffd23f', '#ff8ad8'][i % 3]; c.beginPath(); c.arc(x, y, 3, 0, 6.28); c.fill(); }
    // farm dirt area
    c.fillStyle = '#c99a63'; roundRect(c, 180, 120, 1040 + E, 440, 40); c.fill();
    c.fillStyle = 'rgba(255,255,255,.08)'; for (i = 0; i < 300; i++) { c.beginPath(); c.arc(180 + rnd() * (1040 + E), 120 + rnd() * 440, 1 + rnd() * 2.5, 0, 6.28); c.fill(); }
    c.fillStyle = 'rgba(90,50,20,.12)'; for (i = 0; i < 300; i++) { c.beginPath(); c.arc(180 + rnd() * (1040 + E), 120 + rnd() * 440, 1 + rnd() * 2.5, 0, 6.28); c.fill(); }
    // path from back door to farm
    c.fillStyle = '#d8b17c'; roundRect(c, 650, 540, 120, 60, 10); c.fill();
    // fence
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(170, 560); c.lineTo(170, 105); c.lineTo(1230 + E, 105); c.lineTo(1230 + E, 560); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(170, 580); c.lineTo(170, 125); c.moveTo(170, 125); c.stroke();
    for (x = 170; x <= 1230 + E; x += 40) { c.fillStyle = '#a06a35'; roundRect(c, x - 5, 90, 10, 30, 3); c.fill(); }
    for (y = 125; y <= 560; y += 40) { c.fillStyle = '#a06a35'; roundRect(c, 165, y - 15, 10, 30, 3); c.fill(); roundRect(c, 1225 + E, y - 15, 10, 30, 3); c.fill(); }
    // street & sidewalk at bottom
    c.fillStyle = '#d9d2c3'; c.fillRect(0, 1240, WW, 60); c.fillStyle = '#c2b8a3'; for (x = 0; x < WW; x += 60) c.fillRect(x, 1240, 2, 60);
    c.fillStyle = '#5c6470'; c.fillRect(0, 1300, WW, 100); c.fillStyle = '#f5f0e0'; for (x = 20; x < WW; x += 90) c.fillRect(x, 1347, 50, 6);
    c.fillStyle = '#d8b17c'; c.fillRect(860, 1190, 120, 50);
    // shop floor
    var fx = 240, fy = 588, fw = 920 + E, fh = 604;
    c.fillStyle = '#f7ead0'; c.fillRect(fx, fy, fw, fh);
    for (y = fy; y < fy + fh; y += 46) for (x = fx; x < fx + fw; x += 46) {
      var odd = ((x - fx) / 46 + (y - fy) / 46) % 2 === 0;
      c.fillStyle = odd ? '#fbf1dc' : '#f1dfbd'; var tw = Math.min(44, fx + fw - x - 1); c.fillRect(x + 1, y + 1, tw, Math.min(44, fy + fh - y - 1));
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3, y + 3, Math.min(40, tw), 3);
    }
    var sh = c.createLinearGradient(0, fy, 0, fy + 60); sh.addColorStop(0, 'rgba(90,60,20,.18)'); sh.addColorStop(1, 'rgba(90,60,20,0)'); c.fillStyle = sh; c.fillRect(fx, fy, fw, 60);
    // rug near entrance
    c.fillStyle = '#d9534f'; roundRect(c, 860, 1110, 120, 54, 10); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; roundRect(c, 868, 1118, 104, 38, 6); c.stroke();
    // side fences (top-down lattice strips)
    [[240, 588, 24, 604], [1136 + E, 588, 24, 604]].forEach(function (r) {
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(r[0] + 6, r[1] + 6, r[2], r[3]);
      c.fillStyle = '#5fae3a'; roundRect(c, r[0], r[1], r[2], r[3], 6); c.fill();
      c.strokeStyle = '#3f8a26'; c.lineWidth = 2; for (var yy = r[1] + 8; yy < r[1] + r[3]; yy += 16) { c.beginPath(); c.moveTo(r[0] + 3, yy); c.lineTo(r[0] + r[2] - 3, yy + 8); c.moveTo(r[0] + r[2] - 3, yy); c.lineTo(r[0] + 3, yy + 8); c.stroke(); }
      c.fillStyle = '#7cc84f'; c.fillRect(r[0] + 2, r[1], 4, r[3]);
    });
    groundCv = g;
  }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------------- entity drawing ----------------
  function drawField(e) {
    shadow(e.x, e.y + 56, 105, 14);
    sprW('plot2', e.x, e.y + 66, 215);
    var n = Math.floor(e.items), k = 0;
    for (var j = 0; j < 2; j++) for (var i = 0; i < 5; i++, k++) {
      var px = e.x - 72 + i * 36, py = e.y - 6 + j * 40;
      if (k < n) spr({ carrot: 'sprout', wheat: 'wheatgrow', berry: 'berryplant' }[e.item], px, py + 10, e.item === 'wheat' ? 44 : 36, false, e.item === 'wheat' ? Math.sin(nowT * 2 + px) * 0.05 : 0);
    }
    sign(e.x + 118, e.y + 50, e.item);
  }
  function sign(x, y, it) {
    rr(x - 2, y - 2, 4, 14, 1, '#7a4a22'); rr(x - 18, y - 18, 36, 20, 5, '#fff4dc'); ctx.strokeStyle = '#a06a35'; ctx.lineWidth = 2; ctx.strokeRect(x - 18, y - 18, 36, 20);
    drawItem(it, x, y - 8, 0.7);
  }
  function drawTree(e) {
    shadow(e.x, e.y + 36, 70, 18);
    spr('tree', e.x, e.y + 42, 210);
    var spots = [[-45, -120], [5, -150], [45, -105], [-15, -95], [30, -140], [-55, -85], [0, -120], [55, -80], [-30, -145], [20, -78]];
    for (var i = 0; i < Math.floor(e.items); i++) drawItem('apple', e.x + spots[i][0], e.y + spots[i][1], 1.1);
  }
  function drawCow(e) {
    shadow(e.x, e.y + 26, 62, 14);
    spr('cow', e.x, e.y + 30 + Math.sin(nowT * 1.5) * 0.5, 120);
    for (var i = 0; i < Math.floor(e.items); i++) drawItem('milk', e.x - 45 + (i % 4) * 22, e.y + 48 + Math.floor(i / 4) * 14, 1);
  }
  function drawCoop(e) {
    shadow(e.x, e.y + 30, 78, 16);
    spr('coop', e.x, e.y + 38 + Math.sin(nowT * 1.7) * 0.5, 140);
    for (var i = 0; i < Math.floor(e.items); i++) drawItem('egg', e.x - 45 + (i % 4) * 24, e.y + 52 + Math.floor(i / 4) * 14, 1);
  }
  function drawHive(e) {
    var x = e.x, y = e.y;
    shadow(x, y + 24, 48, 12);
    spr('hive', x, y + 26, 104);
    for (var i = 0; i < 3; i++) { var a = nowT * 3 + i * 2.1, bx = x + Math.cos(a) * 48, by = y - 50 + Math.sin(a * 1.3) * 18; ell(bx, by, 4, 3, '#ffd23f'); ctx.fillStyle = '#2a1d14'; ctx.fillRect(bx - 1, by - 3, 2, 6); ell(bx - 1, by - 4, 3, 2, 'rgba(255,255,255,.8)'); }
    for (i = 0; i < Math.floor(e.items); i++) drawItem('honey', x - 33 + (i % 4) * 22, y + 46 + Math.floor(i / 4) * 16, 1);
  }
  function drawProc(e) {
    var x = e.x, y = e.y, i;
    shadow(x, y + 34, 62, 14);
    if (e.kind === 'oven') {
      spr('oven', x, y + 38, 128);
      if (e.inn > 0) { var f = 0.55 + Math.sin(nowT * 12) * 0.2; ctx.fillStyle = 'rgba(255,' + (150 + f * 60 | 0) + ',40,' + (f * 0.7) + ')'; ctx.beginPath(); ctx.ellipse(x, y - 14, 20, 14, 0, 0, 6.28); ctx.fill();
        for (i = 0; i < 3; i++) { var t = (nowT * 0.8 + i / 3) % 1; circ(x + Math.sin(t * 6) * 4, y - 92 - t * 40, 6 + t * 7, 'rgba(240,240,240,' + (0.6 - t * 0.6) + ')'); } }
    } else spr(e.kind, x, y + 38, 124, false, 0, e.inn > 0 ? 1 + Math.sin(nowT * 10) * 0.015 : 1);
    if (e.inn > 0) { rr(x - 74, y - 86, 40, 22, 11, 'rgba(255,255,255,.92)'); drawItem(e.raw, x - 64, y - 75, 0.6); ctx.fillStyle = '#5a3a1a'; ctx.font = '800 12px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(e.inn, x - 54, y - 70); }
    for (i = 0; i < e.out; i++) drawItem(e.item, x - 44 + (i % 5) * 22, y + 52 + Math.floor(i / 5) * 16, 0.95);
    sign(x + 72, y + 28, e.item);
  }
  function drawShelf(s) {
    var bot = s.y + s.h / 2 + 14;
    shadow(s.x, bot - 4, 76, 10);
    var hh = sprW('shelf2', s.x, bot, 146), top = bot - hh;
    for (var i = 0; i < s.stock; i++) drawItem(s.item, s.x - 47 + (i % 6) * 19, top + 44 + Math.floor(i / 6) * 18, 0.95);
    var ty = bot + 4;
    rr(s.x - 22, ty, 44, 16, 5, '#fff'); ctx.fillStyle = '#2e8f3a'; ctx.font = '800 12px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('$' + fmt(PROD[s.item].price * priceMul()), s.x, ty + 12);
    if (s.stock === 0) { var a = 0.5 + Math.sin(nowT * 6) * 0.5; ctx.globalAlpha = a; rr(s.x - 28, top - 22, 56, 20, 10, '#ff5d5d'); ctx.fillStyle = '#fff'; ctx.font = '900 11px Trebuchet MS, Arial, sans-serif'; ctx.fillText('EMPTY', s.x, top - 8); ctx.globalAlpha = 1; }
  }
  function drawRegister() {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(CASH.x, CASH.y, 30, 16, 0, 0, 6.28); ctx.stroke(); ctx.setLineDash([]);
    shadow(REG.x, REG.y + 26, 68, 10);
    sprW('counter2', REG.x, REG.y + 34, 140);
  }
  function drawPile() {
    var n = Math.min(12, Math.ceil(S.pile / 8));
    if (!n) return;
    shadow(PILE.x, PILE.y + 8, 34, 10);
    var pos = [[0, 0], [-18, 6], [18, 6], [-9, -6], [9, -6], [0, 10], [-26, -4], [26, -4], [0, -12], [-18, -14], [18, -14], [0, 4]];
    for (var i = 0; i < n; i++) spr('cash', PILE.x + pos[i][0], PILE.y + 10 + pos[i][1] - (i > 8 ? 10 : 0), 30);
  }
  function drawTrash() { shadow(TRASH.x, TRASH.y + 20, 24, 7); spr('trash', TRASH.x, TRASH.y + 24, 58); }
  function drawDeco(d) { shadow(d[1], d[2], d[0] === 'tree' ? 60 : 24, d[0] === 'tree' ? 16 : 8); spr(d[0], d[1], d[2] + 4, d[3]); }
  var DECO = [['plant', 1112, 640, 62], ['plant', 1112, 1145, 62], ['tree', 90, 330, 190], ['tree', 80, 760, 180], ['tree', 100, 1130, 190], ['tree', 1320, 290, 190], ['tree', 1310, 740, 180], ['tree', 1330, 1120, 190], ['bush', 200, 1225, 50], ['bush', 1200, 1225, 50], ['crate', 1180, 140, 46], ['crate', 1150, 160, 40], ['bush', 230, 160, 44], ['flowers', 300, 1222, 44], ['flowers', 1200, 560, 40], ['flowers', 140, 900, 44], ['flowers', 1260, 960, 44]];
  function drawPad(pd) {
    var p = pd.paid / pd.cost, pulse = 1 + Math.sin(nowT * 4) * 0.03;
    ctx.save(); ctx.translate(pd.x, pd.y); ctx.scale(pulse, pulse);
    rr(-46, -32, 92, 64, 14, 'rgba(255,255,255,.35)');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.setLineDash([10, 7]); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-46, -32, 92, 64, 14); else ctx.rect(-46, -32, 92, 64); ctx.stroke(); ctx.setLineDash([]);
    if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-46, 32 - 64 * p, 92, 64 * p); ctx.clip(); rr(-46, -32, 92, 64, 14, 'rgba(76,201,90,.6)'); ctx.restore(); }
    var it = DEF[pd.id] ? DEF[pd.id].item : null;
    if (pd.id === 'golden') { spr('coins', 0, 6, 36); }
    else if (pd.id === 'annex') spr('barrier', 0, 8, 38);
    else if (it) drawItem(it, 0, -10, 1.2);
    else spr(pd.id === 'cashier' ? 'cashier' : 'helper', 0, 6, 44);
    ctx.fillStyle = '#fff'; ctx.font = '900 16px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,40,20,.7)'; var t = '$' + fmt(pd.cost - pd.paid); ctx.strokeText(t, 0, 22); ctx.fillText(t, 0, 22);
    ctx.font = '800 13px Trebuchet MS, Arial, sans-serif'; ctx.lineWidth = 3; ctx.strokeText(pd.label, 0, -38); ctx.fillText(pd.label, 0, -38);
    ctx.restore();
  }
  function bubble(c) {
    if (c.vip) spr('h_crown', c.x, c.y - 64, 20);
    if (c.st !== 'shop' && c.st !== 'queue') return;
    var x = c.x, y = c.y - 76;
    if (c.st === 'queue' && queue[0] !== c) return;
    rr(x - 24, y - 16, 48, 28, 12, '#fff');
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 5, y + 10); ctx.lineTo(x, y + 18); ctx.lineTo(x + 5, y + 10); ctx.fill();
    if (c.st === 'shop') {
      var w = c.wants[c.wi]; drawItem(w.s.item, x - 9, y - 2, 0.8);
      ctx.fillStyle = c.wait > 8 ? '#e0453a' : '#5a3a1a'; ctx.font = '900 13px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(w.n - w.got, x + 3, y + 3);
      if (c.vip) { rr(x - 24, y - 26, 48, 7, 3, 'rgba(60,30,0,.55)'); rr(x - 24, y - 26, Math.max(4, 48 * c.tl / 75), 7, 3, c.tl > 25 ? '#ffc93c' : '#ff5d5d'); }
    } else { drawCoin(x - 8, y - 2, 7); ctx.fillStyle = '#2e8f3a'; ctx.font = '900 12px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('$', x + 2, y + 3); }
  }
  function drawArrow(g) {
    var b = Math.sin(nowT * 6) * 6, x = g.x, y = g.y - 70 + b;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.moveTo(-14, -18 + 3); ctx.lineTo(14, -18 + 3); ctx.lineTo(14, 0 + 3); ctx.lineTo(24, 0 + 3); ctx.lineTo(0, 26 + 3); ctx.lineTo(-24, 3); ctx.lineTo(-14, 3); ctx.fill();
    var gr = ctx.createLinearGradient(0, -20, 0, 26); gr.addColorStop(0, '#ffe066'); gr.addColorStop(1, '#ff9f1a');
    ctx.fillStyle = gr; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(14, -20); ctx.lineTo(14, 0); ctx.lineTo(24, 0); ctx.lineTo(0, 26); ctx.lineTo(-24, 0); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // off-screen pointer
    var sx = (g.x - camX) * SC + W / 2, sy = (g.y - camY) * SC + H / 2;
    if (sx < 20 || sx > W - 20 || sy < 60 || sy > H - 60) {
      var a = Math.atan2(sy - H / 2, sx - W / 2), ca = Math.cos(a), sa = Math.sin(a);
      var kx = (W / 2 - 36) / Math.max(0.001, Math.abs(ca)), ky = (H / 2 - 80) / Math.max(0.001, Math.abs(sa)), r = Math.min(kx, ky);
      var px = W / 2 + ca * r, py = H / 2 + sa * r;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.translate(px, py); ctx.rotate(a);
      ctx.fillStyle = '#ffb020'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-12, -16); ctx.lineTo(-6, 0); ctx.lineTo(-12, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * (W / 2 - camX * SC), DPR * (H / 2 - camY * SC));
    }
  }

  function scaled(e, fn) {
    var a = e.born ? Math.min(1, (nowT - e.born) / 0.45) : 1, sc = 1;
    if (e.born && a < 1) { var t = a - 1; sc = 1 + 2.7 * t * t * t + 1.7 * t * t; } else if (e.born) e.born = 0;
    var sx = sc, sy = sc; if (e.pop) { sx *= 1 + e.pop * 0.07; sy *= 1 - e.pop * 0.06; }
    var ax = e.x, ay = e.y + (e.h || 40) / 2 + 10;
    ctx.save(); ctx.translate(ax, ay); ctx.scale(sx, sy); ctx.translate(-ax, -ay); fn(); ctx.restore();
  }
  function drawFenceRow(x1, x2, y, front) {
    var im = SPR.fence; if (!im || !im.width) return;
    var w = 76, h = w * im.height / im.width;
    for (var x = x1; x < x2 - 4; x += w - 4) { if (x > camX + W / SC / 2 || x + w < camX - W / SC / 2) continue; var ww = Math.min(w, x2 - x + 4); ctx.drawImage(im, 0, 0, im.width * ww / w, im.height, x, y - h + 14, ww, h); }
  }
  function drawGate() {
    shadow(DOORX, 1196, 90, 12);
    var h = spr('gate', DOORX, 1204, 190);
    ctx.save(); ctx.font = '900 15px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = '#6b3a12'; ctx.strokeText('HOPPY MARKET', DOORX, 1204 - 166); ctx.fillStyle = '#fff4d6'; ctx.fillText('HOPPY MARKET', DOORX, 1204 - 166); ctx.restore();
  }
  function drawCos() {
    var moving = Math.abs(P.vx) + Math.abs(P.vy) > 1, bob = moving ? Math.abs(Math.sin(P.phase)) * 5 : 0, rot = moving ? Math.sin(P.phase) * 0.07 : 0, fl = P.dir < 0;
    ctx.save(); ctx.translate(P.x, P.y - bob); ctx.rotate(rot); ctx.scale(fl ? -1 : 1, 1);
    if (S.cos.eyes) spr(S.cos.eyes, 0, -40, 14);
    if (S.cos.hat) { var hh = S.cos.hat === 'h_crown' ? 22 : S.cos.hat === 'h_chef' ? 30 : 24; spr(S.cos.hat, 0, -57, hh); }
    ctx.restore();
  }
  function zzz(o) {
    var t = nowT * 1.2;
    for (var i = 0; i < 3; i++) { var k = (t + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.font = '900 ' + (12 + k * 10) + 'px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#3b2a6b'; ctx.strokeText('Z', o.x + 18 + k * 16, o.y - 80 - k * 34); ctx.fillStyle = '#fff'; ctx.fillText('Z', o.x + 18 + k * 16, o.y - 80 - k * 34); }
    ctx.globalAlpha = 1;
  }
  function drawUpPad() {
    if (!S.tut) return;
    var x = UPPAD.x, y = UPPAD.y, p = 1 + Math.sin(nowT * 3) * 0.03;
    ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
    rr(-44, -30, 88, 60, 14, 'rgba(74,163,255,.35)'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-44, -30, 88, 60, 14); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(16, -2); ctx.lineTo(6, -2); ctx.lineTo(6, 14); ctx.lineTo(-6, 14); ctx.lineTo(-6, -2); ctx.lineTo(-16, -2); ctx.closePath(); ctx.fill();
    ctx.font = '900 13px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,60,120,.8)'; ctx.strokeText('UPGRADES', 0, -38); ctx.fillText('UPGRADES', 0, -38);
    ctx.restore();
  }
  function drawBonus() {
    if (!bonus) return;
    var x = bonus.x, y = bonus.y, p = 1 + Math.sin(nowT * 6) * 0.05, blink = bonus.life < 6 && Math.sin(nowT * 14) > 0;
    if (blink) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
    var g = ctx.createRadialGradient(0, 0, 5, 0, 0, 52); g.addColorStop(0, 'rgba(255,230,90,.9)'); g.addColorStop(1, 'rgba(255,170,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 56, 34, 0, 0, 6.28); ctx.fill();
    rr(-40, -26, 80, 52, 14, 'rgba(255,201,60,.85)'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-40, -26, 80, 52, 14); ctx.stroke();
    if (bonus.type === 'cash') spr('cash', 0, 12, 34); else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(-12, 4); ctx.lineTo(0, 4); ctx.lineTo(-4, 20); ctx.lineTo(12, -4); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill(); }
    rr(14, -38, 34, 22, 6, '#5a3a00'); ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.moveTo(26, -33); ctx.lineTo(36, -27); ctx.lineTo(26, -21); ctx.fill();
    ctx.font = '900 13px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,50,0,.9)'; var t = bonus.type === 'cash' ? '+$' + fmt(bonusCash()) : 'SPEED x2'; ctx.strokeText(t, 0, 44); ctx.fillStyle = '#fff'; ctx.fillText(t, 0, 44);
    if (bonus.st > 0) { ctx.strokeStyle = '#4cc95a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 30, -1.57, -1.57 + 6.28 * bonus.st / 0.6); ctx.stroke(); }
    ctx.restore();
  }
  function groundArrow(g) {
    var dx = g.x - P.x, dy = g.y - P.y, d = Math.hypot(dx, dy); if (d < 130) return;
    var a = Math.atan2(dy, dx), r = 62, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * 0.85;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.75); ctx.rotate(a);
    var pu = 1 + Math.sin(nowT * 8) * 0.08; ctx.scale(pu, pu);
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.moveTo(24, 4); ctx.lineTo(-10, -16); ctx.lineTo(-2, 4); ctx.lineTo(-10, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4cd964'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-10, -20); ctx.lineTo(-2, 0); ctx.lineTo(-10, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function seen0(e) { return Math.abs(e.x - camX) < W / SC / 2 + 200 && Math.abs(e.y - camY) < H / SC / 2 + 150; }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#6fbb4f'; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * (W / 2 - camX * SC), DPR * (H / 2 - camY * SC));
    if (groundCv) {
      var gk = groundCv.width / WW, gx = Math.max(0, camX - W / SC / 2), gy = Math.max(0, camY - H / SC / 2), gw = Math.min(WW, camX + W / SC / 2) - gx, gh = Math.min(WH, camY + H / SC / 2) - gy;
      if (gw > 0 && gh > 0) ctx.drawImage(groundCv, gx * gk, gy * gk, gw * gk, gh * gk, gx, gy, gw, gh);
    }
    drawFenceRow(240, 650, 600, 0); drawFenceRow(770, 1160 + E, 600, 0);
    pads.forEach(drawPad);
    drawUpPad(); drawBonus();
    // flat things first
    producers.forEach(function (p) { if ((p.kind === 'field' || p.kind === 'wheat') && seen0(p)) { if (p.born || p.pop) scaled(p, function () { drawField(p); }); else drawField(p); } });
    // sortable list, only what the camera can see
    var vx = W / SC / 2 + 130, vt = camY - H / SC / 2 - 40, vb = camY + H / SC / 2 + 230;
    function seen(e) { return Math.abs(e.x - camX) < vx && e.y > vt && e.y < vb; }
    var L = [];
    producers.forEach(function (p) { if (!seen(p)) return; if (p.kind === 'tree') L.push([p.y + 30, drawTree, p]); else if (p.kind === 'cow') L.push([p.y + 20, drawCow, p]); else if (p.kind === 'hive') L.push([p.y + 15, drawHive, p]); else if (p.kind === 'coop') L.push([p.y + 20, drawCoop, p]); });
    procs.forEach(function (p) { if (seen(p)) L.push([p.y + 30, drawProc, p]); });
    shelves.forEach(function (s) { if (seen(s)) L.push([s.y + s.h / 2, drawShelf, s]); });
    L.push([REG.y + REG.h / 2, drawRegister, null]);
    L.push([PILE.y + 6, drawPile, null]);
    L.push([TRASH.y + 20, drawTrash, null]);
    DECO.forEach(function (d) { var dx = d[1] > 1100 && E ? d[1] + E : d[1]; if (Math.abs(dx - camX) < vx && d[2] > vt && d[2] < vb) L.push([d[2], drawDeco, dx === d[1] ? d : [d[0], dx, d[2], d[3]]]); });
    if (!E) [700, 860, 1020].forEach(function (by) { L.push([by + 60, drawDeco, ['barrier', 1196, by + 60, 58]]); });
    if (bus) L.push([1394, drawBus, null]);
    trucks.forEach(function (t) { L.push([t.y, drawTruck, t]); });
    rain.forEach(function (c) { if (seen(c)) L.push([c.y, drawRain, c]); });
    if (chest) L.push([chest.y, drawChest, chest]);
    L.push([1192, function () { drawFenceRow(240, 850, 1192, 1); drawFenceRow(990, 1160 + E, 1192, 1); }, null]);
    L.push([1196, drawGate, null]);
    customers.forEach(function (c) { if (seen(c)) L.push([c.y, function (c) { drawCritter(c, c.sp); if (c.bag) spr('bag', c.x + c.dir * 22, c.y - 8, 26); }, c]); });
    helpers.forEach(function (h) { if (seen(h)) L.push([h.y, function (h) { drawCritter(h, 'helper'); drawStack(h, h.stack, h.y - 72); if (h.sleep) zzz(h); }, h]); });
    if (cashier) L.push([cashier.y, function (c) { drawCritter(c, 'cashier'); if (c.sleep) zzz(c); }, cashier]);
    L.push([P.y, function () { drawCritter(P, 'hero'); drawCos(); drawStack(P, P.stack, P.y - 72 - (S.cos.hat ? 12 : 0)); }, null]);
    L.sort(function (a, b) { return a[0] - b[0]; });
    L.forEach(function (o) { var e = o[2]; if (e && (e.born || e.pop)) { scaled(e, function () { o[1](e); }); } else o[1](e); });
    customers.forEach(function (c) { if (seen(c)) bubble(c); }); trucks.forEach(truckBubble);
    // particles
    if (parts.length > 60) parts.splice(0, parts.length - 60);
    parts.forEach(function (q) {
      if (q.kind === 'conf') { ctx.fillStyle = q.c; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.t * 10); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); return; }
      if (q.kind === 'dust') { var k = q.t / 0.5; ctx.globalAlpha = 0.5 * (1 - k); circ(q.x, q.y - k * 8, 5 + k * 8, '#fff'); ctx.globalAlpha = 1; return; }
      if (q.kind === 'puff') { var k2 = q.t / 1.1; ctx.globalAlpha = 0.8 * (1 - k2); circ(q.x, q.y - k2 * 30, 12 + k2 * 22, '#fffaf0'); ctx.globalAlpha = 1; return; }
      if (q.kind === 'heart') { var k3 = q.t / 1.1; ctx.globalAlpha = 1 - k3 * k3; spr('heart', q.x + Math.sin(q.t * 8) * 4, q.y - k3 * 50, 26 * (0.6 + Math.min(1, q.t * 5) * 0.4)); ctx.globalAlpha = 1; return; }
      if (q.kind === 'gemfx') { var k4 = q.t / 1.1; ctx.globalAlpha = 1 - k4 * k4; spr('gem', q.x, q.y - k4 * 60, 30); ctx.globalAlpha = 1; return; }
      var t = q.t / 0.35, x = q.x1 + (q.x2 - q.x1) * t, y = q.y1 + (q.y2 - q.y1) * t - Math.sin(t * 3.14) * 40;
      if (q.kind === 'coin') drawCoin(x, y, 7); else drawItem(q.it, x, y, 0.9);
    });
    pops.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.font = '900 20px Trebuchet MS, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,40,10,.8)'; ctx.strokeText(p.t, p.x, p.y); ctx.fillStyle = p.c; ctx.fillText(p.t, p.x, p.y); ctx.globalAlpha = 1; });
    var g = started ? guide() : null;
    if (g && !g.none) { drawArrow(g); groundArrow(g); }
    $('hint').textContent = g && g.t ? g.t : '';
    // joystick
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (joy.on && TOUCH) {
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 54, 0, 6.28); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.stroke();
      var dx = joy.x - joy.ox, dy = joy.y - joy.oy, l = Math.hypot(dx, dy); if (l > 50) { dx = dx / l * 50; dy = dy / l * 50; }
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(joy.ox + dx, joy.oy + dy, 24, 0, 6.28); ctx.fill();
    }
  }

  // ---------------- HUD / UI ----------------
  var lastMoney = -1;
  function hud() {
    var m = Math.floor(S.money);
    if (m !== lastMoney) { $('money').textContent = fmt(m); lastMoney = m; }
    $('lvl').textContent = S.lvl > 1 ? 'Market ' + S.lvl : '';
    $('gems').textContent = S.gems; $('slvl').textContent = S.slvl; $('xpb').style.width = Math.min(100, S.xp / needXp() * 100) + '%';
    $('cosB').classList.toggle('hide', !S.tut); $('upB').classList.toggle('hide', S.buys < 3);
    var qc = $('questC'); qc.classList.toggle('hide', !S.q || !started);
    if (S.q) { var ok = S.q.got >= S.q.n; $('qD').textContent = ok ? 'Goal complete!' : S.q.d; $('qN').textContent = ok ? '+$' + fmt(qReward()) : fmt(S.q.got) + '/' + fmt(S.q.n); $('qB').style.width = (S.q.got / S.q.n * 100) + '%'; qc.classList.toggle('ok', ok); }
    truckHud();
    var fv = $('fev'); fv.classList.toggle('hide', !started); fv.classList.toggle('on', rush > 0); $('glow').classList.toggle('on', rush > 0); $('fevB').style.width = rushV + '%';
    var dbl = $('dblB');
    if (boostT > 0) { $('dblT').textContent = '2x  ' + Math.ceil(boostT) + 's'; dbl.classList.add('off'); } else { $('dblT').textContent = 'Ad: 2x Cash'; dbl.classList.remove('off'); }
    dbl.classList.toggle('hide', !started || !canReward());
    var pd = pads[0], cb = $('cashB');
    var showCash = canReward() && S.buys >= 4 && pd && pd.id !== 'golden' && S.money < pd.cost - pd.paid && cashCd <= 0;
    cb.classList.toggle('hide', !showCash);
    if (showCash) $('cashT').textContent = 'Ad: +$' + fmt(cashAmt());
  }
  function cashAmt() { var pd = pads[0]; return pd ? Math.max(20, Math.round((pd.cost - pd.paid) * 0.4)) : 20; }
  var toastT = 0;
  function toast(t) { var e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, 1800); }
  var IC = {
    speed: '<svg viewBox="0 0 24 24"><path d="M3 15c3 0 4-6 8-6 3 0 3 3 6 3h3v4H4z" fill="#ff6b6b"/><path d="M4 16h17v3H4z" fill="#5a3a1a"/><path d="M1 8h5M0 11h4" stroke="#5a3a1a" stroke-width="2" stroke-linecap="round"/></svg>',
    cap: '<svg viewBox="0 0 24 24"><path d="M3 10h18l-2 10H5z" fill="#d9a066"/><path d="M7 10l3-6M17 10l-3-6" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/><path d="M6 13h12M7 16h10" stroke="#8a5a2b" stroke-width="1.5"/></svg>',
    grow: '<svg viewBox="0 0 24 24"><path d="M12 21V10" stroke="#3fae4a" stroke-width="2.5" stroke-linecap="round"/><path d="M12 12c-5 0-7-3-7-7 4 0 7 2 7 7zM12 10c0-4 3-7 8-7 0 5-3 7-8 7z" fill="#4cc95a"/><path d="M6 21h12" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/></svg>',
    flow: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="10" rx="2" fill="#ff9f43"/><path d="M12 14v7M8 21h8" stroke="#8a5a2b" stroke-width="2.5" stroke-linecap="round"/><path d="M8 9h8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    price: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.6 5.9 20.9l1.2-6.9-5-4.8 6.9-.9z" fill="#ffc93c" stroke="#c48f00" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5" fill="#cfa98a"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8z" fill="#4cc95a"/><rect x="7" y="2" width="10" height="4" rx="2" fill="#2e8f3a"/></svg>'
  };
  function renderCos() {
    var h = '';
    COS.forEach(function (c) {
      var own = S.cos.owned[c.id], on = wear(c.id);
      h += '<div class="ci' + (on ? ' on' : '') + '" data-cos="' + c.id + '"><img src="' + SPR[c.id].src + '"><b>' + c.name + '</b><small>' + c.perk + '</small>' +
        (own ? '<div class="pr">' + (on ? 'Wearing' : 'Wear') + '</div>' : '<div class="pr"><i></i>' + c.cost + '</div>') + '</div>';
    });
    $('cosList').innerHTML = h;
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function daily() {
    var t = today(); if (S.day === t) return false;
    var y = new Date(Date.now() - 864e5), ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    S.streak = S.day === ys ? (S.streak % 7) + 1 : 1;
    var n = S.streak, cash = Math.round(40 * n * costMul()), gem = n === 7 ? 10 : 2;
    var dl = ''; for (var i = 1; i <= 7; i++) dl += '<div class="' + (i < n ? 'd' : i === n ? 't' : '') + '">Day ' + i + '</div>';
    $('dayList').innerHTML = dl; $('dayCash').textContent = fmt(cash); $('dayGem').textContent = gem;
    var give = function (m) { S.day = t; S.money += cash * m; S.gems += gem * m; $('dayM').classList.remove('on'); sBuy(); save(); };
    $('dayTake').onclick = function () { give(1); };
    $('dayDbl').style.display = canReward() ? '' : 'none'; $('dayDbl').onclick = function () { rewarded(function () { give(2); }); };
    $('dayM').classList.add('on');
    return true;
  }
  function upCost(u) { return Math.round(u.base * Math.pow(1.75, S.up[u.id]) * costMul()); }
  function renderUp() {
    var h = '';
    UPG.forEach(function (u) {
      var l = S.up[u.id], mx = l >= u.max, c = upCost(u), can = !mx && S.money >= c;
      if (u.id === 'help' && !helpers.length) return;
      var dots = ''; for (var i = 0; i < u.max; i++) dots += '<i class="' + (i < l ? 'f' : '') + '"></i>';
      h += '<div class="up"><div class="ic">' + IC[u.id] + '</div><div class="tx"><b>' + u.name + '</b><small>' + u.d + '</small><div class="dots">' + dots + '</div></div>' +
        '<button class="btn ' + (mx ? 'no' : can ? 'green' : 'no') + '" data-up="' + u.id + '">' + (mx ? 'MAX' : '$' + fmt(c)) + '</button></div>';
    });
    $('upList').innerHTML = h;
  }

  // ---------------- ads ----------------
  function canReward() { try { return window.__PREVIEW || !!(BR && BR.advertisement && BR.advertisement.isRewardedSupported); } catch (e) { return false; } }
  function rewarded(cb) {
    if (window.__PREVIEW) { cb(); return; }
    if (!canReward()) { toast('No ad available right now'); return; }
    var done = false, h = function (st) {
      if (st === 'opened') { adOpen = true; syncPause(); }
      if (st === 'rewarded') done = true;
      if (st === 'closed' || st === 'failed') { adOpen = false; syncPause(); try { BR.advertisement.off(BR.EVENT_NAME.REWARDED_STATE_CHANGED, h); } catch (e) {} if (done) cb(); else if (st === 'failed') toast('No ad available right now'); }
    };
    try { BR.advertisement.on(BR.EVENT_NAME.REWARDED_STATE_CHANGED, h); BR.advertisement.showRewarded(); } catch (e) { toast('No ad available right now'); }
  }
  // one place decides mute and pause
  var adOpen = false, platAudio = true, platPause = false, hidden = false;
  function syncPause() {
    paused = adOpen || platPause; muted = paused || hidden || !platAudio; if (paused || hidden) { keys = {}; joy.on = false; }
    if (AC) { if (muted) AC.suspend(); else AC.resume(); }
  }
  // the game only picks the calm moments (a new building just opened, moving to a new town); the Bridge paces the ads
  function breakAd() { interstitial(); }
  function interstitial() { try { if (BR && BR.advertisement) BR.advertisement.showInterstitial(); } catch (e) {} }

  // ---------------- offline ----------------
  function offline() {
    if (!S.t || !helpers.length || !cashier) return;
    var el = Math.min(3600, (Date.now() - S.t) / 1000); if (el < 60) return;
    var sum = 0; shelves.forEach(function (s) { sum += PROD[s.item].price; });
    var amt = Math.round(el * 0.012 * sum * helpers.length * priceMul());
    if (amt < 10) return;
    $('offAmt').textContent = fmt(amt); $('offM').classList.add('on');
    $('offTake').onclick = function () { S.money += amt; $('offM').classList.remove('on'); sCoin(); save(); };
    $('offDbl').style.display = canReward() ? '' : 'none'; $('offDbl').onclick = function () { rewarded(function () { S.money += amt * 2; $('offM').classList.remove('on'); sCoin(); save(); }); };
  }

  // ---------------- title art ----------------
  function titleArt() {
    var tc = $('tcv'), c = tc.getContext('2d');
    var saved = ctx; ctx = c;
    c.clearRect(0, 0, 440, 340);
    c.save(); c.scale(2, 2);
    sprW('counter2', 110, 160, 170);
    ['carrot', 'apple', 'bread', 'milk', 'honey', 'juice'].forEach(function (it, i) { drawItem(it, 52 + i * 18, 88, 0.9); });
    spr('hero', 150, 168, 110); spr('cat', 46, 168, 80);
    drawCoin(30, 40, 12); drawCoin(195, 34, 10); drawCoin(185, 70, 8);
    c.restore(); ctx = saved;
  }

  // ---------------- loop ----------------
  var hudT = 0, last = 0, saveT = 0, lastF = 0;
  function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; 
    if (started && !paused) { if (!document.hidden && !document.querySelector('.modal.on')) perf(t - lastF); update(dt); saveT += dt; if (saveT > 15 || dirty && Date.now() - savedAt >= 10000) { saveT = 0; save(); } }
    if (started && !document.hidden) watchSpeed(t - lastF);
    lastF = t;
    render(); hudT -= dt; if (hudT <= 0) { hudT = 0.1; hud(); }
    requestAnimationFrame(frame);
  }
  // slow device: draw fewer pixels until it runs smoothly again
  var QUAL = 1, slowN = 0, frN = 0, frS = 0;
  function watchSpeed(ms) {
    if (ms <= 0 || ms > 250) return;
    frN++; frS += ms; if (frS < 1000) return;
    var avg = frS / frN; frN = frS = 0;
    if (avg > 21) { if (++slowN >= 2 && QUAL > 0.5) { QUAL = Math.max(0.5, QUAL * 0.78); slowN = 0; resize(); tele('quality_lowered', { quality: Math.round(QUAL * 100), frame_ms: Math.round(avg) }); } } else slowN = 0;
  }
  function resize() {
    DPR = Math.min(1.5, window.devicePixelRatio || 1) * QUAL; SC1 = {}; SC1n = 0; W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    SC = Math.min(W / 660, H / 560); if (W < H) SC = Math.min(W / 440, H / 780);
    SC = Math.max(0.42, Math.min(1.6, SC));
  }

  function bindUI() {
    $('playB').onclick = function () {
      if (started) return;
      $('title').classList.remove('on'); started = true;
      initAudio();
      try { if (BR && BR.platform) BR.platform.sendMessage('level_started', { world: 'market', level: String(S.lvl) }); } catch (e) {}
      if (S.sold > 0 && !daily()) offline();
      tele('session_play', { returning: S.sold > 0, game_version: VER });
    };
    $('title').onclick = function () { $('playB').onclick(); };
    addEventListener('keydown', function (e) { if (!started && /^(Arrow|Enter| |[wasdWASD]$)/.test(e.key)) $('playB').onclick(); });
    $('keysL').textContent = TOUCH ? 'Drag to walk' : 'Walk: W A S D or arrow keys';
    $('questC').onclick = qClaim;
    $('upB').onclick = function () { renderUp(); $('upM').classList.add('on'); };
    $('cosB').onclick = function () { renderCos(); $('cosM').classList.add('on'); };
    $('cosList').onclick = function (e) {
      var b = e.target.closest('[data-cos]'); if (!b) return;
      var c = COS.filter(function (x) { return x.id === b.dataset.cos; })[0];
      if (!S.cos.owned[c.id]) { if (S.gems < c.cost) { toast('Not enough gems'); snd('error', 0.5); return; } S.gems -= c.cost; S.cos.owned[c.id] = 1; sBuy(); }
      if (S.cos[c.slot] === c.id) S.cos[c.slot] = ''; else S.cos[c.slot] = c.id;
      renderCos(); save();
    };
    $('upList').onclick = function (e) {
      var b = e.target.closest('[data-up]'); if (!b) return;
      var u = UPG.filter(function (x) { return x.id === b.dataset.up; })[0], c = upCost(u);
      if (S.up[u.id] >= u.max || S.money < c) { snd('error', 0.5); return; }
      S.money -= c; S.up[u.id]++; qAdd('upg', 1); tele('upgrade_purchased', { upgrade_id: u.id, level: S.up[u.id] }); sBuy(); renderUp(); save();
    };
    document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { $(b.dataset.close).classList.remove('on'); }; });
    $('sndB').onclick = function () { S.snd = S.snd ? 0 : 1; $('sndW').style.display = S.snd ? '' : 'none'; $('sndB').classList.toggle('off', !S.snd); if (musG) musG.gain.value = S.snd ? 0.3 : 0; save(); };
    $('dblB').onclick = function () { if (boostT > 0) return; rewarded(function () { boostT = 120; toast('2x cash for 2 minutes!'); sBuy(); }); };
    $('cashB').onclick = function () { var a = cashAmt(); rewarded(function () { S.money += a; cashCd = 90; sCoin(); toast('+$' + fmt(a)); save(); }); };
    $('goldGo').onclick = goGolden;
    document.addEventListener('visibilitychange', function () { hidden = document.hidden; syncPause(); if (hidden) save(1); });
  }

  function start() {
    load(function () {
      S.paid = S.paid || {}; S.cos = S.cos || { owned: {}, hat: '', eyes: '' }; if (S.gems == null) S.gems = 0; if (!S.slvl) { S.slvl = 1; S.xp = 0; }
      if (S.up.price == null) S.up.price = 0; if (!S.qi) S.qi = 0; if (!S.vips) S.vips = 0; if (!S.trk) S.trk = 0; if (!S.streak) S.streak = 0;
      if (!S.un.f_carrot) { S.un.f_carrot = 1; S.buys++; } if (!S.un.s_carrot) { S.un.s_carrot = 1; S.buys++; }
      build(); pads = visiblePads(); if (!S.q) nextQ();
      if (!S.tut) spawnT = 0.5;
      if (!S.tut && !S.sold && shelves.length) {
        P.x = 660; P.y = 940; spawnCustomer(); var fc = customers[customers.length - 1];
        fc.wants = [{ s: shelves[0], n: 2, got: 2 }]; fc.wi = 1; fc.pay = 2 * PROD.carrot.price; fc.bag = 2; fc.x = CASH.x; fc.y = QY; fc.path = []; fc.st = 'queue'; queue.push(fc);
      }
      $('sndW').style.display = S.snd ? '' : 'none'; $('sndB').classList.toggle('off', !S.snd);
      loadSprites(function () {
      makeGround(); titleArt(); $('qI').src = SPR.quest.src;
      camX = P.x; camY = P.y;
      bindUI(); bindInput();
      document.body.classList.remove('boot');
      requestAnimationFrame(function (t) { frame(t); try { if (BR) BR.platform.sendMessage('game_ready'); } catch (e) {} });
      });
    });
  }
  resize(); addEventListener('resize', resize);
  window.__hm = { guide: guide, S: S, breakAd: breakAd, ev: function () { return { bus: bus, chest: chest, helpers: helpers, queue: queue, nowT: nowT }; }, trucks: function () { return trucks; }, rushInfo: function () { return [rush, rushV, rain.length, rushGot]; }, force: function (k) { if (k === 'rush') startRush(); if (k === 'truck') sendTruck(); if (k === 'bus') busT = 0; if (k === 'vip') vipT = 0; if (k === 'chest') chestT = 0; }, P: P, get customers() { return customers; }, get pads() { return pads; }, ents: function () { return ents; }, step: function (n, dt) { for (var i = 0; i < n; i++) update(dt || 1 / 30); }, render: render, start: function () { $('playB').onclick(); } };
  window.addEventListener('load', function () {
    if (window.bridge) {
      BR = window.bridge; try { BR.gameVersion = VER; } catch (e) {}
      BR.initialize().then(function () {
        try {
          var dt = BR.device && BR.device.type; if (dt) TOUCH = dt === 'mobile' || dt === 'tablet';
          platAudio = BR.platform.isAudioEnabled !== false; platPause = !!BR.platform.isPaused; adOpen = BR.advertisement.interstitialState === 'opened'; syncPause();
          BR.platform.on(BR.EVENT_NAME.AUDIO_STATE_CHANGED, function (on) { platAudio = !!on; syncPause(); });
          BR.platform.on(BR.EVENT_NAME.PAUSE_STATE_CHANGED, function (p) { platPause = !!p; syncPause(); if (p) save(1); });
          BR.advertisement.on(BR.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, function (st) { adOpen = st === 'opened'; syncPause(); });
        } catch (e) {}
        start();
      }).catch(function () { BR = null; start(); });
    } else start();
  });
})();
