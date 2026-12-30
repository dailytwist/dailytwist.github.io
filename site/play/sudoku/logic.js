/* Sudoku logic shared by the puzzle maker and the in-game hints. Every technique returns a step a person can follow. */
(function (root) {
  const U = [], PEERS = [], UN = [];
  for (let r = 0; r < 9; r++) U.push({ t: 'row', n: r + 1, c: [...Array(9).keys()].map(c => r * 9 + c) });
  for (let c = 0; c < 9; c++) U.push({ t: 'column', n: c + 1, c: [...Array(9).keys()].map(r => r * 9 + c) });
  for (let b = 0; b < 9; b++) U.push({ t: 'box', n: b + 1, c: [...Array(9).keys()].map(i => (Math.floor(b / 3) * 3 + Math.floor(i / 3)) * 9 + (b % 3) * 3 + i % 3) });
  for (let i = 0; i < 81; i++) { UN[i] = U.filter(u => u.c.includes(i)); PEERS[i] = [...new Set(UN[i].flatMap(u => u.c))].filter(x => x !== i); }
  const bits = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; }, list = m => { const o = []; for (let d = 1; d <= 9; d++) if (m >> d & 1) o.push(d); return o; };
  const cell = i => 'row ' + (Math.floor(i / 9) + 1) + ', column ' + (i % 9 + 1);

  function cands(g) {
    return g.map((v, i) => { if (v) return 0; let m = 0x3fe; for (const p of PEERS[i]) if (g[p]) m &= ~(1 << g[p]); return m; });
  }
  /* exact solver: counts solutions up to `max` */
  function solve(g, max = 2, rnd = null) {
    const a = g.slice(), c = cands(a); let n = 0, sol = null;
    const rec = () => {
      let best = -1, bc = 10;
      for (let i = 0; i < 81; i++) if (!a[i]) { let m = 0x3fe; for (const p of PEERS[i]) if (a[p]) m &= ~(1 << a[p]); const k = bits(m); if (k < bc) { bc = k; best = i; c[i] = m; if (k <= 1) break; } }
      if (best < 0) { n++; if (!sol) sol = a.slice(); return n >= max; }
      if (!bc) return false;
      let ds = list(c[best]); if (rnd) ds.sort(() => rnd() - .5);
      for (const d of ds) { a[best] = d; if (rec()) return true; } a[best] = 0; return false;
    };
    rec(); return { n, sol };
  }
  /* human steps, easiest first. Returns {level, kind, cells, digits, place:[i,d] | drop:[[i,d]...], text} */
  function step(g, c) {
    const un = u => u.t + ' ' + u.n;
    for (const u of U.slice(18).concat(U.slice(0, 18))) for (let d = 1; d <= 9; d++) {        // hidden single
      const s = u.c.filter(i => c[i] >> d & 1);
      if (s.length === 1 && !u.c.some(i => g[i] === d)) return { level: u.t === 'box' ? 1 : 2, kind: 'Only place left', cells: s, unit: u.c, digits: [d], place: [s[0], d], text: `In ${un(u)}, the ${d} fits in only one square: ${cell(s[0])}.` };
    }
    for (let i = 0; i < 81; i++) if (!g[i] && bits(c[i]) === 1) { const d = list(c[i])[0]; return { level: 2, kind: 'Only number left', cells: [i], digits: [d], place: [i, d], text: `Every other number already appears in the row, column or box of ${cell(i)}. Only ${d} is left.` }; }
    for (const b of U.slice(18)) for (let d = 1; d <= 9; d++) {                                   // pointing pair
      const s = b.c.filter(i => c[i] >> d & 1); if (s.length < 2 || s.length > 3) continue;
      for (const u of U.slice(0, 18)) if (s.every(i => u.c.includes(i))) { const dr = u.c.filter(i => !b.c.includes(i) && c[i] >> d & 1).map(i => [i, d]); if (dr.length) return { level: 3, kind: 'Pointing pair', cells: s, unit: u.c, digits: [d], drop: dr, text: `In ${un(b)}, every ${d} sits in ${un(u)}. So ${d} can be crossed out in the rest of ${un(u)}.` }; }
    }
    for (const u of U.slice(0, 18)) for (let d = 1; d <= 9; d++) {                                // claiming
      const s = u.c.filter(i => c[i] >> d & 1); if (s.length < 2 || s.length > 3) continue;
      for (const b of U.slice(18)) if (s.every(i => b.c.includes(i))) { const dr = b.c.filter(i => !u.c.includes(i) && c[i] >> d & 1).map(i => [i, d]); if (dr.length) return { level: 3, kind: 'Claiming pair', cells: s, unit: b.c, digits: [d], drop: dr, text: `In ${un(u)}, every ${d} sits inside ${un(b)}. So ${d} can be crossed out in the rest of ${un(b)}.` }; }
    }
    const comb = (a, k) => k === 0 ? [[]] : a.flatMap((x, i) => comb(a.slice(i + 1), k - 1).map(r => [x, ...r]));
    for (const [k, nm, lv] of [[2, 'pair', 3], [3, 'triple', 4]]) for (const u of U) {
      const s = u.c.filter(i => c[i] && bits(c[i]) <= k);
      for (const t of comb(s, k)) { const m = t.reduce((a, i) => a | c[i], 0); if (bits(m) !== k) continue; const ds = list(m), dr = u.c.filter(i => !t.includes(i)).flatMap(i => ds.filter(d => c[i] >> d & 1).map(d => [i, d])); if (dr.length) return { level: lv, kind: 'Naked ' + nm, cells: t, unit: u.c, digits: ds, drop: dr, text: `${k === 2 ? 'Two' : 'Three'} squares in ${un(u)} can only hold ${ds.join(', ').replace(/, (\d)$/, ' and $1')}. No other square in that ${u.t} can use them.` }; }
    }
    for (const [k, nm, lv] of [[2, 'pair', 4], [3, 'triple', 5]]) for (const u of U) {
      const ds = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => { const n = u.c.filter(i => c[i] >> d & 1).length; return n >= 2 && n <= k; });
      for (const t of comb(ds, k)) { const s = u.c.filter(i => t.some(d => c[i] >> d & 1)); if (s.length !== k) continue; const dr = s.flatMap(i => list(c[i]).filter(d => !t.includes(d)).map(d => [i, d])); if (dr.length) return { level: lv, kind: 'Hidden ' + nm, cells: s, unit: u.c, digits: t, drop: dr, text: `In ${un(u)}, the numbers ${t.join(', ').replace(/, (\d)$/, ' and $1')} fit in only ${k === 2 ? 'two' : 'three'} squares. Those squares can hold nothing else.` }; }
    }
    for (let d = 1; d <= 9; d++) for (const [A, B, a, b] of [[U.slice(0, 9), U.slice(9, 18), 'rows', 'columns'], [U.slice(9, 18), U.slice(0, 9), 'columns', 'rows']]) {
      const R = A.map((u, k) => ({ u, k, p: u.c.map((i, x) => c[i] >> d & 1 ? x : -1).filter(x => x >= 0) })).filter(r => r.p.length === 2);
      for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (R[i].p[0] === R[j].p[0] && R[i].p[1] === R[j].p[1]) {
        const cs = [...R[i].p.map(x => R[i].u.c[x]), ...R[j].p.map(x => R[j].u.c[x])], dr = R[i].p.flatMap(x => B[x].c.filter(q => !cs.includes(q) && c[q] >> d & 1).map(q => [q, d]));
        if (dr.length) return { level: 5, kind: 'X-Wing', cells: cs, digits: [d], drop: dr, text: `In ${a} ${R[i].k + 1} and ${R[j].k + 1}, the ${d} can only go in ${b} ${R[i].p[0] + 1} and ${R[i].p[1] + 1}. That uses up both ${b}, so ${d} can be crossed out in the rest of them.` };
      }
    }
    return null;
  }
  function apply(g, c, s) { if (s.place) { const [i, d] = s.place; g[i] = d; c[i] = 0; for (const p of PEERS[i]) c[p] &= ~(1 << d); } else for (const [i, d] of s.drop) c[i] &= ~(1 << d); }
  function grade(g0) {
    const g = g0.slice(), c = cands(g), use = {}; let top = 0, n = 0;
    for (;;) { if (g.every(Boolean)) return { ok: true, top, n, use }; const s = step(g, c); if (!s) return { ok: false, top, n, use }; top = Math.max(top, s.level); n++; use[s.kind] = (use[s.kind] || 0) + 1; apply(g, c, s); }
  }
  const api = { U, PEERS, UN, cands, solve, step, apply, grade, bits, list, cell };
  if (typeof module !== 'undefined') module.exports = api; else root.SudokuLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
