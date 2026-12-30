(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var BR = null, adOk = true, muted = false;

  // ---------- data ----------
  var COLORS = {
    red: '#c8323a', cream: '#efe6d2', green: '#2f7a4a', navy: '#24396b', mustard: '#d9a22b', pink: '#e98aa8',
    sky: '#7fb6e0', plum: '#7b3f78', white: '#fbfaf6', brown: '#7a5034', mint: '#8fd1b5', coral: '#ef7d5a'
  };
  var COLOR_UNLOCK = { red: 0, cream: 0, green: 0, navy: 0, white: 0, mustard: 2, pink: 3, sky: 5, brown: 7, plum: 9, mint: 11, coral: 13 };
  var ITEMS = {
    scarf: { name: 'Scarf', cols: 9, rows: 16, lvl: 0, pay: 30, who: 'all', season: 'Winter' },
    hat: { name: 'Beanie', cols: 14, rows: 12, lvl: 1, pay: 45, who: 'all', season: 'Winter' },
    tee: { name: 'Summer top', cols: 16, rows: 14, lvl: 2, pay: 55, who: 'all', season: 'Summer' },
    sweater: { name: 'Sweater', cols: 16, rows: 18, lvl: 3, pay: 70, who: 'all', season: 'Winter' },
    vest: { name: 'Vest', cols: 16, rows: 16, lvl: 4, pay: 65, who: 'm', season: 'Spring' },
    dress: { name: 'Dress', cols: 16, rows: 22, lvl: 4, pay: 90, who: 'f', season: 'Summer' }
  };
  // motifs as small bitmaps ('#'=motif)
  var MOTIFS = {
    plain: { lvl: 0, name: 'Plain', m: null },
    stripes: { lvl: 1, name: 'Stripes', m: 'stripes' },
    heart: { lvl: 2, name: 'Heart', m: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'] },
    star: { lvl: 4, name: 'Star', m: ['...#...', '..###..', '#######', '.#####.', '.##.##.', '##...##'] },
    snow: { lvl: 6, name: 'Snowflake', m: ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'] },
    tree: { lvl: 8, name: 'Pine tree', m: ['...#...', '..###..', '.#####.', '..###..', '.#####.', '#######', '...#...'] },
    cat: { lvl: 10, name: 'Kitty', m: ['#.....#', '##...##', '#######', '#.###.#', '#######', '.#####.'] },
    name: { lvl: 3, name: 'Name', m: 'name' },
    letter: { lvl: 12, name: 'Initial', m: 'letter' }
  };
  var FONT = {A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','♥':'000101111111010',' ':'000000000000000'};
  var LETTERS = {
    A: ['.###.', '#...#', '#####', '#...#', '#...#'], B: ['####.', '#...#', '####.', '#...#', '####.'], E: ['#####', '#....', '####.', '#....', '#####'],
    L: ['#....', '#....', '#....', '#....', '#####'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
    O: ['.###.', '#...#', '#...#', '#...#', '.###.'], S: ['.####', '#....', '.###.', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..'],
    Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'], K: ['#..#.', '#.#..', '##...', '#.#..', '#..#.'], R: ['####.', '#...#', '####.', '#..#.', '#...#'],
    D: ['####.', '#...#', '#...#', '#...#', '####.'], J: ['..###', '...#.', '...#.', '#..#.', '.##..'], Z: ['#####', '...#.', '..#..', '.#...', '#####']
  };
  var CUSTOMERS = [
    { id: 0, name: 'Lily', img: 'c0', g: 'f' }, { id: 1, name: 'Omar', img: 'c1', g: 'm' }, { id: 2, name: 'Mia', img: 'c2', g: 'f' },
    { id: 3, name: 'Theo', img: 'c3', g: 'm' }, { id: 4, name: 'Sara', img: 'c4', g: 'f' }, { id: 5, name: 'Noah', img: 'c5', g: 'm' }
  ];
  var LESSONS = {
    caston: { t: 'Casting on', d: 'Every piece starts here. You make the first row of loops on your needle. Each loop will grow into a column of stitches.' },
    rib: { t: 'Ribbing: Knit 1, Purl 1', d: 'A <b>knit</b> stitch makes a smooth "V". A <b>purl</b> stitch makes a little bump. Alternating them makes a stretchy edge, like on cuffs and hats.' },
    knit: { t: 'Stockinette stitch', d: 'Rows of knit stitches make the smooth fabric you see on sweaters. Keep an even rhythm so every row has the same tension.' },
    color: { t: 'Joining a new color', d: 'To change color, you simply start knitting with the new yarn and leave a tail to weave in later. Follow the chart row by row.' },
    motif: { t: 'Colorwork chart', d: 'Knitters read a chart from the bottom up. Each square is one stitch. Two yarns are carried along the row to draw the picture.' },
    bindoff: { t: 'Binding off', d: 'To finish, lift each loop over the next one so the stitches can not unravel. Then the piece is ready to wear!' }
  };
  var SHOP = [
    { id: 'needles', name: 'Bamboo needles', d: 'Wider perfect zone', cost: 120 },
    { id: 'basket', name: 'Big yarn basket', d: '+10% coins on every order', cost: 200 },
    { id: 'lamp', name: 'Reading lamp', d: 'Slower timing bar', cost: 300 },
    { id: 'goldyarn', name: 'Golden yarn', d: '+25% coins on 5-star pieces', cost: 500 },
    { id: 'kitty', name: 'Shop kitty', d: 'Customers tip +5 coins', cost: 800 }
  ];

  Knit.setColors(COLORS);
  function IMG(p) { return (window.__IMG && __IMG[p]) || p; }
  // ---------- state ----------
  var S = { coins: 0, lvl: 0, done: 0, stars: 0, seen: {}, owned: {}, album: [], daily: '', streak: 0, snd: 1 };
  function save() { try { var d = JSON.stringify(S); localStorage.setItem('cozyknit', d); if (BR && BR.storage) BR.storage.set('cozyknit', d).catch(function () {}); } catch (e) {} }
  function load(cb) {
    var apply = function (d) { try { if (d) { var o = JSON.parse(d); for (var k in o) S[k] = o[k]; } } catch (e) {} cb(); };
    try {
      if (BR && BR.storage) { BR.storage.get('cozyknit').then(function (d) { apply(d || localStorage.getItem('cozyknit')); }).catch(function () { apply(localStorage.getItem('cozyknit')); }); return; }
      apply(localStorage.getItem('cozyknit'));
    } catch (e) { cb(); }
  }

  // ---------- audio ----------
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; }
  function tone(f, d, type, v, when) {
    if (muted || !S.snd) return; var a = ac(); if (!a) return; var t = a.currentTime + (when || 0);
    var o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  function click() { tone(1800, 0.04, 'triangle', 0.05); tone(900, 0.05, 'sine', 0.04, 0.02); }
  function good() { tone(660, 0.12, 'sine', 0.1); tone(990, 0.16, 'sine', 0.08, 0.06); }
  function meh() { tone(330, 0.12, 'triangle', 0.08); }
  function chime() { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.35, 'sine', 0.09, i * 0.09); }); }
  function coinS() { tone(1320, 0.08, 'square', 0.04); tone(1760, 0.1, 'square', 0.035, 0.05); }

  // ---------- helpers ----------
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function unlockedColors() { return Object.keys(COLORS).filter(function (c) { return COLOR_UNLOCK[c] <= S.lvl; }); }
  function unlockedMotifs() { return Object.keys(MOTIFS).filter(function (m) { return MOTIFS[m].lvl <= S.lvl; }); }
  function unlockedItems() { return Object.keys(ITEMS).filter(function (i) { return ITEMS[i].lvl <= S.lvl; }); }
  function toast(t) { var e = $('toast'); e.innerHTML = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2200); }
  function coinUI() { $('coins').textContent = S.coins; $('lvl').textContent = 'Level ' + (S.lvl + 1); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  // ---------- order / pattern ----------
  function makeOrder(daily) {
    var motifs = unlockedMotifs(), cols = unlockedColors();
    var cu = rnd(CUSTOMERS);
    var items = unlockedItems().filter(function (i) { return ITEMS[i].who === 'all' || ITEMS[i].who === cu.g; });
    var it = S.done < 1 ? 'scarf' : daily ? rnd(items.filter(function (i) { return ITEMS[i].pay >= 55; }).concat(items).slice(0, 3)) : rnd(items);
    var mo = S.done < 1 ? 'plain' : rnd(motifs);
    if ((it === 'scarf' || it === 'hat') && (mo === 'name' || mo === 'letter' || mo === 'cat' || mo === 'tree' || mo === 'snow')) mo = rnd(['plain', 'stripes', 'heart'].filter(function (m) { return motifs.indexOf(m) >= 0; }));
    var main = rnd(cols), alt = rnd(cols.filter(function (c) { return c !== main && Math.abs(lum(COLORS[c]) - lum(COLORS[main])) > 50; }).concat([main === 'white' ? 'navy' : 'white']));
    var o = { item: it, motif: mo, main: main, alt: alt, cust: cu, daily: !!daily, letter: cu.name[0] };
    if (mo === 'name') o.text = cu.name.toUpperCase();
    return o;
  }
  function lum(h) { var n = parseInt(h.slice(1), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); }
  function textBitmap(t) {
    t = (t || '').toUpperCase().split('').filter(function (ch) { return FONT[ch]; }).join('').slice(0, 10);
    var rows = ['', '', '', '', ''];
    for (var i = 0; i < t.length; i++) { var f = FONT[t[i]]; for (var r = 0; r < 5; r++) rows[r] += f.substr(r * 3, 3).replace(/1/g, '#').replace(/0/g, '.') + (i < t.length - 1 ? '.' : ''); }
    return rows;
  }
  function buildPattern(o) {
    var I = ITEMS[o.item], C = I.cols, R = I.rows, grid = [], m = null;
    var rib = o.item === 'scarf' ? 1 : 2;
    if (o.text) {
      m = textBitmap(o.text);
      if (m[0].length * 2 + 4 <= 22) m = m.reduce(function (acc, row) { var d = row.split('').map(function (ch) { return ch + ch; }).join(''); acc.push(d, d); return acc; }, []);
      C = Math.max(C, m[0].length + 4); if (C % 2) C++; R = Math.max(R, m.length + rib + 6);
    }
    for (var r = 0; r < R; r++) { var row = []; for (var c = 0; c < C; c++) row.push(o.main); grid.push(row); }
    if (o.motif === 'stripes') { for (var r2 = 0; r2 < R; r2++) if (Math.floor((R - 1 - r2 - rib) / 2) % 2 === 1 && R - 1 - r2 >= rib) for (var c2 = 0; c2 < C; c2++) grid[r2][c2] = o.alt; }
    else if (!m && o.motif === 'letter') m = LETTERS[o.letter] || textBitmap(o.letter);
    else if (!m && MOTIFS[o.motif] && MOTIFS[o.motif].m && typeof MOTIFS[o.motif].m !== 'string') m = MOTIFS[o.motif].m;
    if (m) {
      var mh = m.length, mw = m[0].length, oy = Math.floor((R - rib - mh) / 2), ox = Math.floor((C - mw) / 2);
      if (o.item === 'dress') oy = Math.floor(R * 0.18);
      else if (o.item !== 'scarf' && o.item !== 'hat') oy = Math.max(0, Math.floor((R - rib - mh) * 0.3));
      for (var y = 0; y < mh; y++) for (var x = 0; x < mw; x++) if (m[y][x] === '#') grid[oy + y][ox + x] = o.alt;
    }
    return { grid: grid, rib: rib, cols: C, rows: R };
  }

  // ---------- scene ----------
  var order = null, pat = null;
  function setGranny(happy) { var e = $('granny'); e.src = happy ? IMG('img/granny_happy.webp') : IMG('img/granny.webp'); e.classList.toggle('happy', !!happy); }
  function newCustomer() {
    var daily = S.daily !== today() && S.done >= 2;
    order = makeOrder(daily); pat = buildPattern(order);
    var c = $('cust'); c.classList.remove('in'); c.src = IMG('img/' + order.cust.img + '.webp');
    setTimeout(function () { c.classList.add('in'); }, 60);
    setGranny(false);
    var I = ITEMS[order.item];
    $('ordName').textContent = order.cust.name + (order.daily ? ' · Daily order' : '');
    $('ordText').innerHTML = 'Could you knit me a <b>' + COLNAME(order.main) + ' ' + I.name.toLowerCase() + '</b>' + (order.motif === 'plain' ? '' : order.text ? ' with my name <b>' + order.text + '</b> in <b>' + COLNAME(order.alt) + '</b>' : ' with a <b>' + (order.motif === 'letter' ? 'letter ' + order.letter : MOTIFS[order.motif].name.toLowerCase()) + '</b> in <b>' + COLNAME(order.alt) + '</b>') + '? <span class="muted">(' + I.season + ')</span>';
    $('ordPay').textContent = (I.pay * (order.daily ? 2 : 1));
    drawPreview($('ordPrev'), order, pat, 1);
    setTimeout(function () { $('order').classList.add('on'); }, 500);
  }
  function COLNAME(c) { return c === 'navy' ? 'navy' : c === 'sky' ? 'sky blue' : c; }

  // shape drawing of finished piece
  var BODY = { sweater: [0.22, 0.56], tee: [0.22, 0.56], vest: [0.2, 0.6], dress: [0.22, 0.56], hat: [0.12, 0.76], scarf: [0.3, 0.4] };
  function shapePath(x, item, W, H) {
    x.beginPath();
    var bw = W * 0.56, bx = (W - bw) / 2, sh = H * 0.1;
    if (item === 'sweater') {
      x.moveTo(bx, sh); x.lineTo(bx - W * 0.2, sh + H * 0.08); x.lineTo(bx - W * 0.22, H * 0.78); x.lineTo(bx - W * 0.06, H * 0.8); x.lineTo(bx, H * 0.4);
      x.lineTo(bx, H); x.lineTo(bx + bw, H); x.lineTo(bx + bw, H * 0.4); x.lineTo(bx + bw + W * 0.06, H * 0.8); x.lineTo(bx + bw + W * 0.22, H * 0.78); x.lineTo(bx + bw + W * 0.2, sh + H * 0.08); x.lineTo(bx + bw, sh);
      x.quadraticCurveTo(W / 2, sh + H * 0.13, bx, sh);
    } else if (item === 'tee') {
      x.moveTo(bx, sh); x.lineTo(bx - W * 0.17, sh + H * 0.1); x.lineTo(bx - W * 0.1, H * 0.36); x.lineTo(bx, H * 0.32);
      x.lineTo(bx, H); x.lineTo(bx + bw, H); x.lineTo(bx + bw, H * 0.32); x.lineTo(bx + bw + W * 0.1, H * 0.36); x.lineTo(bx + bw + W * 0.17, sh + H * 0.1); x.lineTo(bx + bw, sh);
      x.quadraticCurveTo(W / 2, sh + H * 0.12, bx, sh);
    } else if (item === 'vest') {
      bw = W * 0.6; bx = (W - bw) / 2;
      x.moveTo(bx + W * 0.08, sh); x.quadraticCurveTo(bx, H * 0.22, bx - W * 0.01, H * 0.34); x.lineTo(bx, H); x.lineTo(bx + bw, H); x.lineTo(bx + bw + W * 0.01, H * 0.34);
      x.quadraticCurveTo(bx + bw, H * 0.22, bx + bw - W * 0.08, sh); x.lineTo(W / 2 + W * 0.06, sh); x.lineTo(W / 2, H * 0.42); x.lineTo(W / 2 - W * 0.06, sh); x.closePath();
    } else if (item === 'dress') {
      var tw = W * 0.42, tx = (W - tw) / 2;
      x.moveTo(tx, sh); x.lineTo(tx - W * 0.1, sh + H * 0.06); x.lineTo(tx - W * 0.05, H * 0.24); x.lineTo(tx + W * 0.02, H * 0.22);
      x.quadraticCurveTo(tx + W * 0.03, H * 0.38, tx + W * 0.01, H * 0.44); x.lineTo(W * 0.06, H); x.quadraticCurveTo(W / 2, H * 1.03, W * 0.94, H);
      x.lineTo(tx + tw - W * 0.01, H * 0.44); x.quadraticCurveTo(tx + tw - W * 0.03, H * 0.38, tx + tw - W * 0.02, H * 0.22); x.lineTo(tx + tw + W * 0.05, H * 0.24); x.lineTo(tx + tw + W * 0.1, sh + H * 0.06); x.lineTo(tx + tw, sh);
      x.quadraticCurveTo(W / 2, sh + H * 0.1, tx, sh);
    } else if (item === 'hat') {
      x.moveTo(W * 0.12, H); x.lineTo(W * 0.12, H * 0.45); x.bezierCurveTo(W * 0.12, H * 0.05, W * 0.88, H * 0.05, W * 0.88, H * 0.45); x.lineTo(W * 0.88, H); x.closePath();
    } else {
      x.moveTo(W * 0.3, 0); x.lineTo(W * 0.7, 0); x.lineTo(W * 0.7, H); x.lineTo(W * 0.3, H); x.closePath();
    }
  }
  function drawPiece(cv, o, p, full) {
    var x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
    var g = p.grid, rows = g.length, cols = g[0].length;
    // texture canvas of knitted fabric
    var sw = 18, shh = Math.round(sw * 0.82), tc = document.createElement('canvas'); tc.width = cols * sw; tc.height = rows * shh;
    var tx = tc.getContext('2d'); Knit.drawGrid(tx, g, 0, 0, sw, { ribRows: p.rib });
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = W * 0.04; x.shadowOffsetY = W * 0.02;
    shapePath(x, o.item, W, H); x.fillStyle = COLORS[o.main]; x.fill(); x.restore();
    x.save(); shapePath(x, o.item, W, H); x.clip();
    // map texture into body area, tile main color texture for sleeves
    var base = document.createElement('canvas'); base.width = sw * 4; base.height = shh * 4; Knit.drawGrid(base.getContext('2d'), [[COLORS[o.main], COLORS[o.main], COLORS[o.main], COLORS[o.main]], [COLORS[o.main], COLORS[o.main], COLORS[o.main], COLORS[o.main]], [COLORS[o.main], COLORS[o.main], COLORS[o.main], COLORS[o.main]], [COLORS[o.main], COLORS[o.main], COLORS[o.main], COLORS[o.main]]], 0, 0, sw);
    var BD = BODY[o.item] || BODY.sweater, sc = (o.item === 'dress' ? W * 0.88 : W * BD[1]) / tc.width;
    x.save(); x.scale(sc, sc); x.fillStyle = x.createPattern(base, 'repeat'); x.fillRect(0, 0, W / sc, H / sc); x.restore();
    var bx = o.item === 'dress' ? W * 0.06 : W * BD[0];
    var dh = Math.min(H, tc.height * sc), by = H - dh;
    x.drawImage(tc, bx, by, tc.width * sc, dh);
    // soft lighting
    var lg = x.createLinearGradient(0, 0, W, H); lg.addColorStop(0, 'rgba(255,240,220,.18)'); lg.addColorStop(0.6, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.22)');
    x.fillStyle = lg; x.fillRect(0, 0, W, H);
    x.restore();
    if (o.item === 'hat') { // pompom
      var pr = W * 0.11, px = W / 2, py = H * 0.12;
      var pg = x.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr); pg.addColorStop(0, Knit.shade(COLORS[o.alt], 0.3)); pg.addColorStop(1, Knit.shade(COLORS[o.alt], -0.3));
      x.fillStyle = pg; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1;
      for (var i = 0; i < 40; i++) { var a = Math.random() * 7, rr = pr * (0.4 + Math.random() * 0.6); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); x.stroke(); }
    }
    if (o.item === 'scarf') { // fringe
      x.strokeStyle = COLORS[o.main]; x.lineWidth = W * 0.012; x.lineCap = 'round';
      for (var f = 0; f < 9; f++) { var fx = W * 0.32 + f * W * 0.045; x.beginPath(); x.moveTo(fx, H - 2); x.lineTo(fx + (Math.random() - 0.5) * 4, H + 14); x.stroke(); }
    }
  }
  function drawPreview(cv, o, p) { drawPiece(cv, o, p); }

  // ---------- knitting ----------
  var K = null;
  function lesson(id, cb) {
    if (S.seen[id]) { cb(); return; }
    S.seen[id] = 1; save();
    var L = LESSONS[id]; $('lesT').textContent = L.t; $('lesD').innerHTML = L.d; $('lesson').classList.add('on');
    $('lesOk').onclick = function () { click(); $('lesson').classList.remove('on'); cb(); };
  }
  function startKnit() {
    $('order').classList.remove('on'); click();
    var g = pat.grid, R = g.length;
    K = { work: [], row: 0, phase: 'caston', loops: 0, perfect: 0, total: 0, yarn: order.main, pos: 0, dir: 1, run: false, ribIdx: 0 };
    for (var r = 0; r < R; r++) { var row = []; for (var c = 0; c < pat.cols; c++) row.push(null); K.work.push(row); }
    $('knit').classList.add('on'); buildYarns(); drawChart(); drawWork(); setHint('');
    lesson('caston', phaseCast);
  }
  function setHint(t) { $('kHint').innerHTML = t; }
  function setBtns(list) {
    var b = $('kBtns'); b.innerHTML = '';
    list.forEach(function (it) { var e = document.createElement('button'); e.className = 'kb ' + (it.cls || ''); e.innerHTML = it.t; e.onpointerdown = function (ev) { ev.preventDefault(); it.f(e); }; b.appendChild(e); });
  }
  function phaseCast() {
    K.phase = 'caston'; setHint('Tap <b>Cast on</b> to make <b>' + pat.cols + '</b> loops');
    setBtns([{ t: 'Cast on', cls: 'big', f: function () {
      if (K.loops >= pat.cols) return; K.loops++; click(); drawWork();
      setHint('Loops: <b>' + K.loops + ' / ' + pat.cols + '</b>');
      if (K.loops >= pat.cols) { good(); setTimeout(function () { lesson('rib', phaseRib); }, 350); }
    } }]);
  }
  function phaseRib() {
    K.phase = 'rib'; K.ribIdx = 0; var R = pat.grid.length; K.row = R - 1;
    var upd = function () { var need = K.ribIdx % 2 === 0 ? 'K' : 'P'; setHint('Rib row ' + (R - K.row) + ' of ' + pat.rib + ' · next stitch: <b>' + (need === 'K' ? 'KNIT' : 'PURL') + '</b>'); drawWork(); };
    var press = function (t, el) {
      var need = K.ribIdx % 2 === 0 ? 'K' : 'P';
      if (t !== need) { meh(); el.classList.add('bad'); setTimeout(function () { el.classList.remove('bad'); }, 250); K.total++; return; }
      click(); K.work[K.row][K.ribIdx] = pat.grid[K.row][K.ribIdx]; K.ribIdx++; K.perfect++; K.total++;
      if (K.ribIdx >= pat.cols) { K.ribIdx = 0; K.row--; good(); if (R - 1 - K.row >= pat.rib) { drawWork(); setTimeout(function () { lesson('knit', phaseBody); }, 300); return; } }
      upd();
    };
    setBtns([{ t: '<span class="v">V</span> Knit', f: function (el) { press('K', el); } }, { t: '<span class="v">–</span> Purl', f: function (el) { press('P', el); } }]);
    upd();
  }
  function rowColors(r) { var s = {}; pat.grid[r].forEach(function (c) { s[c] = 1; }); return Object.keys(s); }
  var STEPS = [
    { id: 'insert', t: 'Insert', d: 'Push the right needle into the front of the loop' },
    { id: 'wrap', t: 'Wrap yarn', d: 'Wrap the yarn around the right needle' },
    { id: 'pull', t: 'Pull through', d: 'Pull the new loop through' },
    { id: 'slide', t: 'Slide off', d: 'Slide the old loop off the left needle' }
  ];
  function handImg(i) { var e = $('kHand'); e.src = IMG('img/hand' + i + '.webp'); e.classList.remove('mv'); void e.offsetWidth; e.classList.add('mv'); }
  function phaseBody() {
    K.phase = 'body'; K.step = 0; K.rowsDone = 0;
    var b = $('kBtns'); b.innerHTML = '';
    STEPS.forEach(function (s, i) {
      var e = document.createElement('button'); e.className = 'kb st'; e.innerHTML = '<span class="n">' + (i + 1) + '</span>' + s.t; e.dataset.i = i;
      e.onpointerdown = function (ev) { ev.preventDefault(); stepPress(i, e); }; b.appendChild(e);
    });
    prepRow();
  }
  function glowStep() {
    [].forEach.call(document.querySelectorAll('.kb.st'), function (e) { e.classList.toggle('glow', K.rowsDone < 3 && +e.dataset.i === K.step && !K.needYarn); });
  }
  function prepRow() {
    if (K.row < 0) { lesson('bindoff', phaseBind); return; }
    var cs = rowColors(K.row);
    if (cs.length === 1 && cs[0] !== K.yarn) {
      K.needYarn = cs[0]; setHint('Chart says: change to <b>' + COLNAME(cs[0]) + '</b> yarn'); highlightYarn(cs[0]); glowStep();
      if (!S.seen.color) lesson('color', function () {});
      return;
    }
    if (cs.length > 1 && !K.motifOn) {
      var other = cs.filter(function (c) { return c !== K.yarn; })[0];
      K.needYarn = other; K.motifYarn = true; setHint('The picture starts! Join the <b>' + COLNAME(other) + '</b> yarn'); highlightYarn(other); glowStep();
      if (!S.seen.motif) lesson('motif', function () {});
      return;
    }
    K.needYarn = null; highlightYarn(null); K.rowT = performance.now();
    setHint('Row <b>' + (pat.grid.length - K.row) + ' / ' + pat.grid.length + '</b> · ' + (K.rowsDone < 3 ? 'follow the glowing step' : 'knit the stitch: <b>Insert → Wrap → Pull → Slide</b>'));
    glowStep(); drawChart();
  }
  function pickYarn(c) {
    if (!K || K.phase !== 'body') return;
    if (K.needYarn && c === K.needYarn) { good(); if (K.motifYarn) { K.motifOn = true; K.motifYarn = false; } else K.yarn = c; K.needYarn = null; prepRow(); }
    else if (K.needYarn) { meh(); toast('Check the chart: wrong yarn'); }
  }
  function stepPress(i, el) {
    if (K.phase !== 'body') return;
    if (K.needYarn) { meh(); toast('Pick the <b>' + COLNAME(K.needYarn) + '</b> yarn first'); return; }
    K.total++;
    if (i !== K.step) { meh(); el.classList.add('bad'); setTimeout(function () { el.classList.remove('bad'); }, 250); pop(STEPS[K.step].t + ' first!'); K.miss = (K.miss || 0) + 1; return; }
    click(); handImg(i); K.perfect++; K.step++;
    setHint('<b>' + STEPS[i].t + '</b>: ' + STEPS[i].d);
    if (K.step >= 4) {
      K.step = 0; K.rowsDone++;
      var fast = performance.now() - K.rowT < 2600; if (fast) { K.perfect++; pop('Perfect!'); good(); } else pop('Good');
      K.total++;
      var n = K.rowsDone > 3 ? 2 : 1;
      for (var q = 0; q < n && K.row >= 0; q++) {
        if (q > 0) { var cs2 = rowColors(K.row); if (cs2.length === 1 && cs2[0] !== K.yarn) break; if (cs2.length > 1 && !K.motifOn) break; }
        for (var c = 0; c < pat.cols; c++) K.work[K.row][c] = pat.grid[K.row][c];
        if (rowColors(K.row).length === 1) K.motifOn = false;
        K.row--;
      }
      drawWork(); setTimeout(prepRow, 150);
    } else glowStep();
  }
  function knitRow() { var b = document.querySelector('.kb.st[data-i="' + K.step + '"]'); if (b) stepPress(K.step, b); }
  function pop(t) { var e = $('kPop'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  function phaseBind() {
    K.phase = 'bind'; K.bind = 0;
    setHint('Tap <b>Bind off</b> to close all loops');
    setBtns([{ t: 'Bind off', cls: 'big', f: function () { K.bind += 1; click(); setHint('Closing loops… <b>' + Math.min(K.bind, pat.cols) + ' / ' + pat.cols + '</b>'); drawWork(); if (K.bind >= pat.cols) { K.bind = 0; finish(); } } }]);
  }
  function finish() {
    setBtns([]); chime();
    var q = K.perfect / Math.max(1, K.total), stars = q > 0.85 ? 5 : q > 0.7 ? 4 : q > 0.5 ? 3 : 2;
    var I = ITEMS[order.item], pay = order.mine ? 10 : I.pay * (order.daily ? 2 : 1);
    pay = Math.round(pay * (0.6 + stars * 0.1) * (S.owned.basket ? 1.1 : 1) * (S.owned.goldyarn && stars === 5 ? 1.25 : 1)) + (S.owned.kitty ? 5 : 0);
    $('knit').classList.remove('on');
    setGranny(true);
    var pc = $('held'); drawPiece(pc, order, pat); pc.classList.add('on');
    S.album.unshift({ item: order.item, motif: order.motif, main: order.main, alt: order.alt, letter: order.letter, text: order.text, stars: stars, who: order.cust.name });
    if (S.album.length > 60) S.album.length = 60;
    S.done++; S.stars += stars; if (order.daily) S.daily = today();
    var lvlUp = false, need = 2 + S.lvl; if (S.done >= levelNeed(S.lvl + 1)) { S.lvl++; lvlUp = true; }
    K.pay = pay; save();
    setTimeout(function () {
      $('resStars').innerHTML = '★★★★★'.slice(0, stars) + '<span class="off">' + '★★★★★'.slice(0, 5 - stars) + '</span>';
      $('resTxt').textContent = order.mine ? 'You made it yourself! Save it or share it with friends.' : rnd(['I love it, it is so cozy!', 'This is beautiful, thank you!', 'My favourite piece ever!', 'It fits perfectly!']);
      $('resWho').textContent = order.cust.name; $('resPay').textContent = '+' + pay;
      $('res').classList.add('on'); $('resDbl').style.display = adOk && !order.mine ? '' : 'none';
      if (lvlUp) setTimeout(function () { showLevelUp(); }, 900);
    }, 900);
  }
  function levelNeed(l) { var n = 0; for (var i = 1; i <= l; i++) n += 1 + Math.floor(i * 0.8); return n; }
  function showLevelUp() {
    var news = [];
    Object.keys(ITEMS).forEach(function (k) { if (ITEMS[k].lvl === S.lvl) news.push('New item: <b>' + ITEMS[k].name + '</b>'); });
    Object.keys(MOTIFS).forEach(function (k) { if (MOTIFS[k].lvl === S.lvl) news.push('New pattern: <b>' + MOTIFS[k].name + '</b>'); });
    Object.keys(COLOR_UNLOCK).forEach(function (k) { if (COLOR_UNLOCK[k] === S.lvl) news.push('New yarn: <b style="color:' + COLORS[k] + '">' + COLNAME(k) + '</b>'); });
    toast('Level ' + (S.lvl + 1) + '!<br>' + (news.join('<br>') || 'Customers pay more now'));
  }
  function collect(mult) {
    var p = K.pay * mult; S.coins += p; save(); coinUI(); coinS();
    $('res').classList.remove('on'); $('held').classList.remove('on');
    $('cust').classList.remove('in'); drawRack();
    if (S.done % 3 === 0) interstitial();
    setTimeout(newCustomer, 900);
  }

  // ---------- drawing knit panel ----------
  function buildYarns() {
    var y = $('kYarns'); y.innerHTML = '';
    unlockedColors().forEach(function (c) {
      var b = document.createElement('button'); b.className = 'yarn'; b.dataset.c = c; b.style.setProperty('--c', COLORS[c]);
      b.title = c; b.onpointerdown = function (e) { e.preventDefault(); pickYarn(c); }; y.appendChild(b);
    });
  }
  function highlightYarn(c) { [].forEach.call(document.querySelectorAll('.yarn'), function (b) { b.classList.toggle('need', b.dataset.c === c); b.classList.toggle('cur', b.dataset.c === K.yarn); }); }
  function drawChart() {
    var cv = $('kChart'), x = cv.getContext('2d'), g = pat.grid, R = g.length, C = pat.cols, s = Math.floor(Math.min(cv.width / C, cv.height / R));
    x.clearRect(0, 0, cv.width, cv.height); var ox = (cv.width - s * C) / 2, oy = (cv.height - s * R) / 2;
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      x.fillStyle = COLORS[g[r][c]]; x.fillRect(ox + c * s, oy + r * s, s - 1, s - 1);
      if (K && K.work[r][c]) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(ox + c * s, oy + r * s, s - 1, s - 1); }
    }
    if (K && K.row >= 0) { x.strokeStyle = '#ffd34d'; x.lineWidth = 2; x.strokeRect(ox - 1, oy + K.row * s - 1, s * C + 1, s + 1); }
  }
  function drawWork() {
    var cv = $('kWork'), x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
    var AW = document.body.classList.contains('land') ? W * 0.6 : W, C = pat.cols, R = pat.grid.length, sw = Math.floor(Math.min((AW - 50) / C, (H - 60) / (R * 0.82))), sh = Math.round(sw * 0.82);
    var ox = (AW - sw * C) / 2 + 10, oy = H - 34 - sh * R;
    // rows already knitted (bottom-up)
    Knit.drawGrid(x, K.work, ox, oy, sw, { ribRows: pat.rib });
    // needle with loops at top of work
    var topRow = K.phase === 'caston' ? R : Math.max(0, K.row + 1), ny = oy + topRow * sh - 4;
    if (K.phase === 'bind') ny = oy - 4;
    var ng = x.createLinearGradient(0, ny - 5, 0, ny + 5); ng.addColorStop(0, '#f2d29b'); ng.addColorStop(1, '#a5733b');
    x.fillStyle = ng; x.beginPath(); x.roundRect ? x.roundRect(ox - 26, ny - 4, sw * C + 52, 8, 4) : x.rect(ox - 26, ny - 4, sw * C + 52, 8); x.fill();
    x.fillStyle = '#7a4f24'; x.beginPath(); x.arc(ox + sw * C + 30, ny, 7, 0, 7); x.fill();
    var n = K.phase === 'caston' ? K.loops : (K.phase === 'bind' ? C - K.bind : C);
    for (var i = 0; i < n; i++) {
      var lx = ox + i * sw + sw / 2, col = COLORS[K.phase === 'caston' ? order.main : (K.yarn)];
      x.strokeStyle = Knit.shade(col, -0.15); x.lineWidth = Math.max(2, sw * 0.18); x.beginPath(); x.ellipse(lx, ny + 2, sw * 0.3, sw * 0.42, 0, 0, Math.PI * 2); x.stroke();
    }
    if (K.phase === 'rib' && K.ribIdx < C) { x.fillStyle = '#ffd34d'; x.beginPath(); x.moveTo(ox + K.ribIdx * sw + sw / 2, ny + sw * 0.9); x.lineTo(ox + K.ribIdx * sw + sw * 0.2, ny + sw * 1.4); x.lineTo(ox + K.ribIdx * sw + sw * 0.8, ny + sw * 1.4); x.fill(); }
    drawChart();
  }

  // ---------- album / shop ----------
  function openAlbum() {
    click(); var l = $('albList'); l.innerHTML = '';
    if (!S.album.length) l.innerHTML = '<p class="muted">Your finished pieces will be shown here.</p>';
    S.album.slice(0, 30).forEach(function (a) {
      var d = document.createElement('div'); d.className = 'alb'; var cv = document.createElement('canvas'); cv.width = 160; cv.height = 180;
      var o = { item: a.item, motif: a.motif, main: a.main, alt: a.alt, letter: a.letter, text: a.text }; drawPiece(cv, o, buildPattern(o));
      d.appendChild(cv); var t = document.createElement('div'); t.innerHTML = '<b>' + a.who + '</b> <span class="st">' + '★★★★★'.slice(0, a.stars) + '</span>'; d.appendChild(t); l.appendChild(d);
    });
    var g = $('albGlos'); g.innerHTML = Object.keys(LESSONS).filter(function (k) { return S.seen[k]; }).map(function (k) { return '<div class="gl"><b>' + LESSONS[k].t + '</b><br>' + LESSONS[k].d + '</div>'; }).join('') || '<p class="muted">Knit to learn new techniques.</p>';
    $('album').classList.add('on');
  }
  function openShop() {
    click(); var l = $('shopList'); l.innerHTML = '';
    SHOP.forEach(function (s) {
      var d = document.createElement('div'); d.className = 'sh' + (S.owned[s.id] ? ' own' : '');
      d.innerHTML = '<div><b>' + s.name + '</b><br><span class="muted">' + s.d + '</span></div>';
      var b = document.createElement('button'); b.className = 'buy'; b.innerHTML = S.owned[s.id] ? 'Owned' : '<span class="coin"></span>' + s.cost;
      b.onclick = function () { if (S.owned[s.id]) return; if (S.coins < s.cost) { meh(); toast('Not enough coins'); return; } S.coins -= s.cost; S.owned[s.id] = 1; save(); coinUI(); chime(); openShop(); applyDecor(); };
      d.appendChild(b); l.appendChild(d);
    });
    $('shopFree').style.display = adOk ? '' : 'none';
    $('shop').classList.add('on');
  }
  function applyDecor() { $('kitty').style.display = S.owned.kitty ? '' : 'none'; }

  // ---------- ads ----------
  function rewarded(cb) {
    if (!BR || !BR.advertisement) { cb(); return; }
    var done = false, h = function (st) {
      if (st === 'rewarded') done = true;
      if (st === 'closed' || st === 'failed') { try { BR.advertisement.off(BR.EVENT_NAME.REWARDED_STATE_CHANGED, h); } catch (e) {} if (done) cb(); else if (st === 'failed') toast('No ad available right now'); }
    };
    try { BR.advertisement.on(BR.EVENT_NAME.REWARDED_STATE_CHANGED, h); BR.advertisement.showRewarded(); } catch (e) { cb(); }
  }
  function interstitial() { try { if (BR && BR.advertisement) BR.advertisement.showInterstitial(); } catch (e) {} }

  // ---------- rack ----------
  function drawRack() {
    var r = $('rack'); r.innerHTML = '';
    S.album.slice(0, 5).forEach(function (a) {
      var d = document.createElement('div'); d.className = 'hang'; var cv = document.createElement('canvas'); cv.width = 108; cv.height = 120;
      var o = { item: a.item, motif: a.motif, main: a.main, alt: a.alt, letter: a.letter, text: a.text }; drawPiece(cv, o, buildPattern(o)); d.appendChild(cv); r.appendChild(d);
    });
  }
  // ---------- share / save ----------
  function shareCanvas() {
    var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var bg = $('bg'); try { var s = Math.max(W / bg.naturalWidth, H / bg.naturalHeight); x.filter = 'blur(10px) brightness(.8)'; x.drawImage(bg, (W - bg.naturalWidth * s) / 2, (H - bg.naturalHeight * s) / 2, bg.naturalWidth * s, bg.naturalHeight * s); x.filter = 'none'; } catch (e) { x.fillStyle = '#6b3a22'; x.fillRect(0, 0, W, H); }
    x.fillStyle = 'rgba(255,248,235,.93)'; x.beginPath(); x.roundRect ? x.roundRect(70, 70, W - 140, H - 140, 50) : x.rect(70, 70, W - 140, H - 140); x.fill();
    var pc = document.createElement('canvas'); pc.width = 720; pc.height = 800; drawPiece(pc, order, pat); x.drawImage(pc, (W - 720) / 2, 200);
    x.fillStyle = '#7a3a1d'; x.textAlign = 'center'; x.font = 'bold 64px Georgia, serif';
    x.fillText(order.mine ? 'I knitted this!' : 'Knitted for ' + order.cust.name, W / 2, 160);
    x.font = 'bold 44px Trebuchet MS, sans-serif'; x.fillStyle = '#b8352a'; x.fillText('Cozy Knit Shop', W / 2, H - 150);
    x.font = '32px Trebuchet MS, sans-serif'; x.fillStyle = '#8b6a52'; x.fillText('Knit yours and learn real stitches!', W / 2, H - 100);
    return c;
  }
  var DL = null;
  try { if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { DL = d; }).catch(function () {}); } catch (e) {}
  function savePhoto() {
    click(); var c = shareCanvas();
    if (DL) { c.toBlob(function (b) { DL.save({ filename: 'my-cozy-knit.png', data: b }).then(function () { toast('Photo saved'); }).catch(function () {}); }, 'image/png'); return; }
    try { c.toBlob(function (b) { var a = document.createElement('a'); a.download = 'my-cozy-knit.png'; a.href = URL.createObjectURL(b); document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000); toast('Photo saved'); }, 'image/png'); } catch (e) { toast('Could not save here'); }
  }
  function sharePhoto() {
    click(); var c = shareCanvas(), text = (order.mine ? 'I knitted this' : 'I knitted this for ' + order.cust.name) + ' in Cozy Knit Shop!';
    if (BR && BR.social && BR.social.isShareSupported) { try { BR.social.share({ text: text }).catch(function () {}); return; } catch (e) {} }
    c.toBlob(function (b) {
      try {
        var f = new File([b], 'my-cozy-knit.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: text }).catch(function () {}); return; }
        if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
      } catch (e) {}
      savePhoto(); toast('Photo saved: share it on WhatsApp or Facebook');
    }, 'image/png');
  }
  // ---------- studio ----------
  var ST = { item: 'sweater', main: 'navy', alt: 'white' };
  function openStudio() {
    click();
    var its = unlockedItems(); if (its.indexOf(ST.item) < 0) ST.item = its[its.length - 1];
    var mk = function (box, list, cur, fn, sw) {
      box.innerHTML = '';
      list.forEach(function (k) { var e = document.createElement('button'); e.className = sw ? 'sw' + (k === cur ? ' on' : '') : 'opt' + (k === cur ? ' on' : ''); if (sw) e.style.background = COLORS[k]; else e.textContent = ITEMS[k].name; e.onclick = function () { click(); fn(k); openStudioDraw(); }; box.appendChild(e); });
    };
    window.openStudioDraw = function () {
      mk($('stItems'), its, ST.item, function (k) { ST.item = k; });
      mk($('stMain'), unlockedColors(), ST.main, function (k) { ST.main = k; }, 1);
      mk($('stAlt'), unlockedColors(), ST.alt, function (k) { ST.alt = k; }, 1);
      var o = studioOrder(); drawPiece($('stPrev'), o, buildPattern(o));
    };
    $('stText').oninput = function () { var o = studioOrder(); drawPiece($('stPrev'), o, buildPattern(o)); };
    openStudioDraw(); $('studio').classList.add('on');
  }
  function studioOrder() {
    var t = ($('stText').value || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 10);
    var o = { item: ST.item, motif: t.trim() ? 'name' : 'plain', main: ST.main, alt: ST.alt, cust: { name: 'You', img: '' }, mine: true, letter: 'A' };
    if (t.trim()) o.text = t.trim();
    if ((o.item === 'scarf' || o.item === 'hat') && o.text && o.text.length > 3) o.item = 'sweater';
    return o;
  }
  function startStudio() {
    $('studio').classList.remove('on');
    order = studioOrder(); pat = buildPattern(order);
    $('cust').classList.remove('in'); $('order').classList.remove('on');
    startKnit();
  }
  window.__ckd = { drawPiece: drawPiece, buildPattern: buildPattern, cover: function (o) { order = o; pat = buildPattern(o); setGranny(true); var pc = $('held'); drawPiece(pc, o, pat); pc.classList.add('on'); } };
  // ---------- boot ----------
  function bind() {
    $('ordGo').onclick = startKnit;
    $('resOk').onclick = function () { collect(1); };
    $('resDbl').onclick = function () { rewarded(function () { collect(2); }); };
    $('bAlbum').onclick = openAlbum; $('bShop').onclick = openShop; $('bDesign').onclick = openStudio; $('stGo').onclick = startStudio;
    $('resSave').onclick = savePhoto; $('resShare').onclick = sharePhoto;
    [].forEach.call(document.querySelectorAll('.close'), function (b) { b.onclick = function () { click(); b.closest('.modal').classList.remove('on'); }; });
    $('shopFree').onclick = function () { rewarded(function () { S.coins += 40; save(); coinUI(); coinS(); toast('+40 coins'); }); };
    $('snd').onclick = function () { S.snd = S.snd ? 0 : 1; save(); $('snd').classList.toggle('off', !S.snd); };
    $('play').onclick = function () { ac(); click(); $('title').classList.remove('on'); newCustomer(); };
    window.addEventListener('keydown', function (e) { if (e.code === 'Space' && K && K.phase === 'body') { e.preventDefault(); knitRow(); } });
    window.addEventListener('resize', fit); fit();
  }
  function fit() {
    var land = innerWidth > innerHeight * 1.05; document.body.classList.toggle('land', land);
  }
  function start() {
    load(function () {
      coinUI(); applyDecor(); drawRack(); $('snd').classList.toggle('off', !S.snd);
      $('title').classList.add('on'); bind();
      try { if (BR) BR.platform.sendMessage('game_ready'); } catch (e) {}
    });
  }
  window.addEventListener('load', function () {
    if (window.bridge) {
      BR = window.bridge;
      BR.initialize().then(function () {
        try {
          BR.platform.on(BR.EVENT_NAME.AUDIO_STATE_CHANGED, function (on) { muted = !on; });
          BR.game.on(BR.EVENT_NAME.VISIBILITY_STATE_CHANGED, function (s) { muted = s === 'hidden'; if (AC) { if (muted) AC.suspend(); else AC.resume(); } });
          BR.advertisement.on(BR.EVENT_NAME.INTERSTITIAL_STATE_CHANGED, function (s) { muted = s === 'opened'; });
        } catch (e) {}
        start();
      }).catch(function () { BR = null; start(); });
    } else start();
  });
})();
