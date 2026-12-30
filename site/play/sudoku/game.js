(async () => {
  const { $, el, icon, get, set, rng, shuffle, fmt, daily, snd, modal, today } = Kit, L = SudokuLogic;
  const LV = { daily: 'Daily', easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' }, WEEK = ['expert', 'easy', 'easy', 'medium', 'medium', 'hard', 'hard'];
  const book = await fetch('book.json').then(r => r.json());
  let mode, date = Kit.param('d') || today(), g, sol, v, notes, sel = 40, pen = false, hist = [], miss = 0, hints = 0, over = false, tip = null, id;
  const board = $('#board'), pad = $('#pad'), cells = [], clk = Kit.clock(t => { $('#clk').textContent = fmt(t); });

  /* every book puzzle can be turned, mirrored and renumbered: still one solution, still the same difficulty */
  function twist(s, r) {
    const p = '0' + shuffle([...'123456789'], r).join(''), band = () => shuffle([0, 1, 2], r).flatMap(b => shuffle([0, 1, 2], r).map(x => b * 3 + x)), R = band(), C = band(), T = r() < .5; let o = '';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) o += p[+(T ? s[C[j] * 9 + R[i]] : s[R[i] * 9 + C[j]])]; return o;
  }
  for (let i = 0; i < 81; i++) { const c = el('button', { className: 'c' + ([2, 5].includes(Math.floor(i / 9)) ? ' b3' : i > 71 ? ' b9' : ''), tabIndex: -1, onpointerdown(e) { e.preventDefault(); pick(i); } }); c.setAttribute('role', 'gridcell'); cells.push(c); board.append(c); }
  for (let d = 1; d <= 9; d++) pad.append(el('button', { html: `<span>${d}</span><small></small>`, 'aria-label': 'Number ' + d, onclick: () => put(d) }));
  const tool = (n, t, f) => { const b = el('button', { html: icon(n) + `<span>${t}</span>`, onclick: f }); $('#tools').append(b); return b; };
  const bU = tool('undo', 'Undo', undo); tool('erase', 'Erase', () => put(0)); const bN = tool('pen', 'Notes', () => { pen = !pen; bN.setAttribute('aria-pressed', pen); snd('tap'); }); tool('hint', 'Hint', hint);
  const tabs = {}; for (const k in LV) $('#lv').append(tabs[k] = el('button', { textContent: LV[k], onclick() { snd('tap'); if (k === 'daily') date = today(); start(k); } }));
  $('.bar').append(el('button', { className: 'ib', title: 'New puzzle', 'aria-label': 'New puzzle', html: icon('again'), onclick: ask }), el('button', { className: 'ib', title: 'Past daily puzzles', 'aria-label': 'Past daily puzzles', html: icon('cal'), onclick: cal }), Kit.soundBtn(), el('button', { className: 'ib', title: 'How to play', 'aria-label': 'How to play', html: icon('help'), onclick: help }));

  function start(m, fresh) {
    mode = m; set('sudoku_mode', m); for (const k in tabs) tabs[k].setAttribute('aria-pressed', k === m);
    let lv = m, seed; if (m === 'daily') { lv = WEEK[Kit.dow(date)]; seed = 'sudoku' + date; id = 'sudoku_d_' + date; } else { id = 'sudoku_' + m; const s = get(id); seed = !fresh && s ? s.seed : 's' + Date.now() + Math.random(); }
    const r = rng(seed); g = [...twist(book[lv][Math.floor(r() * book[lv].length)], r)].map(Number); sol = L.solve(g, 1).sol;
    const s = !fresh && get(id); v = s && s.v ? s.v.slice() : g.slice(); notes = s && s.n ? s.n.slice() : Array(81).fill(0); miss = s ? s.m : 0; hints = s ? s.h : 0; hist = []; over = v.every((x, i) => x === sol[i]); clk.t = s ? s.t : 0; seedNow = seed; sel = g.findIndex(x => !x); noTip();
    $('#ti').firstChild.textContent = m === 'daily' ? 'Daily Sudoku' : 'Sudoku'; $('#sub').textContent = m === 'daily' ? Kit.nice(date) + ', ' + LV[lv].toLowerCase() : LV[lv] + ', free play'; over ? clk.stop() : clk.start(); save(); draw(); if (over && m === 'daily') setTimeout(won, 350);
  }
  let seedNow; const save = () => set(id, { seed: seedNow, v, n: notes, m: miss, h: hints, t: Math.round(clk.t) }); setInterval(() => { if (!over && clk.on) save(); }, 5000); addEventListener('pagehide', save);
  const bad = i => v[i] && !g[i] && v[i] !== sol[i];
  function draw() {
    const a = v[sel]; cells.forEach((c, i) => {
      const s = v[i], ns = notes[i]; c.className = 'c' + ([2, 5].includes(Math.floor(i / 9)) ? ' b3' : i > 71 ? ' b9' : '') + (g[i] ? ' g' : '') + (bad(i) ? ' err' : '');
      if (tip) { if (tip.cells.includes(i)) c.classList.add('h'); else if (tip.unit && tip.unit.includes(i)) c.classList.add('u'); } else if (!over) { if (i === sel) c.classList.add('sel'); else if (a && s === a) c.classList.add('same'); else if (L.PEERS[sel].includes(i)) c.classList.add('peer'); }
      if (s) { if (c.textContent !== '' + s) c.textContent = s; } else if (ns) { c.innerHTML = '<div class="n">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<span${(ns >> d & 1) && a === d ? ' class="hot"' : ''}>${ns >> d & 1 ? d : ''}</span>`).join('') + '</div>'; } else c.textContent = '';
      c.setAttribute('aria-label', L.cell(i) + (s ? ', ' + s : ', empty'));
    });
    [...pad.children].forEach((b, k) => { const n = 9 - v.filter((x, i) => x === k + 1 && x === sol[i]).length; b.disabled = n === 0 || over; b.lastChild.textContent = n || ''; }); bU.disabled = !hist.length || over;
  }
  function pick(i) { if (over) return; if (tip) noTip(); sel = i; snd('mark', .5); draw(); }
  function put(d) {
    if (over) return; if (tip) noTip(); const i = sel; if (g[i] || (v[i] === sol[i] && v[i])) { snd('mark', .4); return; }
    hist.push([v.slice(), notes.slice()]); if (hist.length > 300) hist.shift();
    if (!d) { v[i] = 0; notes[i] = 0; snd('erase', .6); } else if (pen) { v[i] = 0; notes[i] ^= 1 << d; snd('mark'); }
    else if (v[i] === d) v[i] = 0; else { v[i] = d; notes[i] = 0; cells[i].classList.remove('in'); if (d === sol[i]) { for (const p of L.PEERS[i]) notes[p] &= ~(1 << d); snd('place', .8, .95 + d * .02); } else { miss++; snd('bad', .5); } }
    draw(); if (d && !pen && v[i] === d) { cells[i].classList.add('in'); if (d === sol[i]) for (const u of L.UN[i]) if (u.c.every(x => v[x] === sol[x])) { u.c.forEach((x, k) => setTimeout(() => { cells[x].classList.add('wave'); setTimeout(() => cells[x].classList.remove('wave'), 520); }, k * 32)); snd('good', .55); } }
    save(); if (v.every((x, k) => x === sol[k])) win();
  }
  function undo() { if (!hist.length || over) return; [v, notes] = hist.pop(); snd('erase', .5); noTip(); draw(); save(); }
  function hint() {
    if (over) return; if (tip) return noTip(); const w = v.findIndex((x, i) => bad(i)); const box = $('#tip'); clk.on;
    if (w >= 0) { tip = { cells: [w] }; box.replaceChildren(el('b', { textContent: 'Fix this first' }), el('span', { textContent: `The ${v[w]} in ${L.cell(w)} is wrong.` }), el('div', { className: 'row' }, el('button', { className: 'btn go', textContent: 'Remove it', onclick() { hist.push([v.slice(), notes.slice()]); v[w] = 0; sel = w; noTip(); draw(); save(); } }))); }
    else { const c = L.cands(v), gg = v.slice(), pre = []; let s; for (let k = 0; k < 60; k++) { s = L.step(gg, c); if (!s) break; if (s.place) break; pre.push(s); L.apply(gg, c, s); } if (!s) return; const t = pre[0] || s; hints++; tip = t; sel = (t.place || t.cells)[0]; const more = pre.length; snd('open', .6);
      box.replaceChildren(el('b', { textContent: t.kind }), el('span', { textContent: t.text }), el('div', { className: 'row' }, t.place ? el('button', { className: 'btn go', textContent: 'Fill it in', onclick() { const [i, d] = t.place; noTip(); sel = i; const p = pen; pen = false; put(d); pen = p; } }) : el('button', { className: 'btn go', textContent: 'Mark my notes', onclick() { hist.push([v.slice(), notes.slice()]); const cc = L.cands(v); for (let i = 0; i < 81; i++) if (!v[i]) notes[i] = cc[i]; L.apply(gg.slice(), notes, t); noTip(); draw(); save(); } }), el('button', { className: 'btn', textContent: 'Close', onclick() { noTip(); draw(); } }))); }
    box.classList.add('on'); draw();
  }
  function noTip() { tip = null; $('#tip').classList.remove('on'); }
  function win() {
    over = true; clk.stop(); save(); noTip(); draw(); cells.forEach((c, i) => setTimeout(() => { c.classList.add('wave'); setTimeout(() => c.classList.remove('wave'), 520); }, (Math.floor(i / 9) + i % 9) * 45)); snd('win'); Kit.confetti();
    if (mode === 'daily') daily.done('sudoku', date, { t: Math.round(clk.t), m: miss, h: hints }); else { const b = get('sudoku_best', {}); if (!b[mode] || clk.t < b[mode]) { b[mode] = Math.round(clk.t); set('sudoku_best', b); } } setTimeout(won, 1100);
  }
  function won() {
    const st = daily.streak('sudoku'), b = get('sudoku_best', {})[mode], D = mode === 'daily';
    modal({ title: miss ? 'Solved' : 'Solved with no mistakes', body: `<p>${D ? 'You finished the puzzle for ' + Kit.nice(date) + '.' : LV[mode] + ' puzzle finished.'}</p><div class="facts"><div><b>${fmt(clk.t)}</b>Time</div><div><b>${miss}</b>Mistakes</div><div><b>${hints}</b>Hints</div><div><b>${D ? st : b ? fmt(b) : '0:00'}</b>${D ? 'Day streak' : 'Best time'}</div></div>`,
      actions: [D ? { t: 'Play another', go: 1, icon: 'play', fn: () => start(get('sudoku_free', 'medium'), get('sudoku_' + get('sudoku_free', 'medium')) ? 0 : 1) } : { t: 'New puzzle', go: 1, icon: 'play', fn: () => start(mode, 1) }, { t: 'Share', icon: 'share', keep: 1, fn: b => Kit.share(`DailyTwist Sudoku${D ? ' No. ' + Math.max(1, Kit.dayNo(date)) : ', ' + mode}: solved in ${fmt(clk.t)}, ${miss} mistake${miss === 1 ? '' : 's'}\nhttps://www.mydailytwist.com/games/sudoku/`, b) }] });
  }
  function ask() { if (mode === 'daily') return modal({ title: 'Start this puzzle again?', body: '<p>Your numbers, notes and time for this puzzle will be cleared.</p>', actions: [{ t: 'Start again', go: 1, fn: () => start('daily', 1) }, { t: 'Keep playing' }] }); if (over || v.every((x, i) => x === g[i])) return start(mode, 1); modal({ title: 'New ' + mode + ' puzzle?', body: '<p>This one is not finished yet. It will be replaced.</p>', actions: [{ t: 'New puzzle', go: 1, fn: () => start(mode, 1) }, { t: 'Keep playing' }] }); }
  function cal() { const n = Math.min(35, Math.max(1, Kit.dayNo(today()))), box = el('div', { id: 'cal' }); for (let k = n - 1; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); const s = Kit.iso(d); box.append(el('button', { className: (daily.get('sudoku', s) ? 'done' : '') + (s === date && mode === 'daily' ? ' now' : ''), textContent: d.getDate(), title: Kit.nice(s), 'aria-label': Kit.nice(s), onclick() { Kit.close(); date = s; start('daily'); } })); } const w = el('div', {}, el('p', { textContent: 'Pick a day. Solved puzzles are green. Mondays are the easiest, Sundays the hardest.' }), box); modal({ title: 'Daily puzzles', body: w }); }
  function help() { modal({ title: 'How to play', body: '<p>Fill the board so every row, every column and every 3 by 3 box holds the numbers 1 to 9, once each.</p><ul><li>Tap a square, then a number. Tap the same number again to clear it.</li><li>Turn on <b>Notes</b> to write small numbers while you think.</li><li><b>Hint</b> explains the next logical step and shows where it is. You decide if it fills the square.</li><li>On a keyboard: arrows move, 1 to 9 fill, N switches notes, Backspace erases, Z undoes.</li></ul>', actions: [{ t: 'Got it', go: 1 }] }); }
  addEventListener('keydown', e => { if ($('#modal.on') || e.ctrlKey && e.key !== 'z' || e.metaKey && e.key !== 'z') return; const k = e.key, mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[k]; if (mv) { const r = Math.floor(sel / 9), c = sel % 9; pick(Math.abs(mv) === 9 ? (r + mv / 9 + 9) % 9 * 9 + c : r * 9 + (c + mv + 9) % 9); e.preventDefault(); } else if (/^[1-9]$/.test(k)) put(+k); else if (k === 'Backspace' || k === 'Delete' || k === '0') put(0); else if (k === 'n' || k === 'N') bN.click(); else if (k === 'z' || k === 'Z') undo(); else if (k === 'h' || k === 'H') hint(); });
  const m0 = Kit.param('m') || 'daily'; start(LV[m0] ? m0 : 'daily'); window.__t = { put, pick, hint, get s() { return { v, sol, g, over, miss, mode, t: clk.t }; } };
})();
