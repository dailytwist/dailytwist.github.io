/* Makes the sudoku books: every puzzle has exactly one solution and can be solved with the listed techniques, no guessing. */
const L = require('../site/play/sudoku/logic.js'), fs = require('fs');
let S = 20261230; const rnd = () => { S |= 0; S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const want = { easy: [], medium: [], hard: [], expert: [] }, N = +process.argv[2] || 110, seen = new Set(), t0 = Date.now();
const need = k => want[k].length < N;
while (Object.keys(want).some(need) && Date.now() - t0 < (+process.argv[3] || 500) * 1000) {
  const full = L.solve(Array(81).fill(0), 1, rnd).sol, g = full.slice(); let clues = 81;
  const floor = need('easy') && rnd() < .35 ? 38 : need('medium') && rnd() < .5 ? 32 : 24;
  for (const i of sh([...Array(41).keys()])) {
    if (clues <= floor) break; const j = 80 - i; if (!g[i] && !g[j]) continue; const a = g[i], b = g[j]; g[i] = g[j] = 0;
    if (L.solve(g, 2).n !== 1) { g[i] = a; g[j] = b; } else clues -= i === j ? 1 : 2;
  }
  const r = L.grade(g); if (!r.ok) continue;
  const lv = r.top <= 1 && clues >= 36 ? 'easy' : r.top <= 2 && clues <= 34 && clues >= 28 ? 'medium' : r.top === 3 && clues <= 30 ? 'hard' : r.top >= 4 && clues <= 28 ? 'expert' : null;
  const s = g.join(''); if (!lv || !need(lv) || seen.has(s)) continue; seen.add(s); want[lv].push({ s, clues, n: r.n, use: r.use });
}
for (const k in want) { want[k].sort((a, b) => a.n - b.n); console.log(k, want[k].length, 'clues', Math.min(...want[k].map(x => x.clues)), '-', Math.max(...want[k].map(x => x.clues))); }
fs.writeFileSync(__dirname + '/../site/play/sudoku/book.json', JSON.stringify(Object.fromEntries(Object.entries(want).map(([k, v]) => [k, v.map(x => x.s)]))));
fs.writeFileSync('/tmp/sudoku_stats.json', JSON.stringify(want));
