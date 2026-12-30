/* Finds deals that can really be won (draw one and draw three) by playing them to the end. */
const { dealFrom } = require('../site/play/solitaire/deal.js'), fs = require('fs'); const red = c => (c / 13 | 0) === 1 || (c / 13 | 0) === 2, rk = c => c % 13, st = c => c / 13 | 0;
function solve(seed, draw, limit) {
  const g = dealFrom(seed), T = g.tab.map(c => ({ d: c.down.slice(), u: c.up.slice() })), F = [0, 0, 0, 0]; let tal = g.stock.slice().reverse(), pos = 0, nodes = 0; const seen = new Set(), path = [];   /* tal[0] is drawn first; pos = cards in the waste */
  const key = () => T.map(c => c.d.length + ':' + c.u.join('.')).sort().join('|') + '#' + F.join() + '#' + (draw === 1 ? '' : pos) + '#' + tal.length;
  const reach = () => { if (draw === 1) return tal.map((_, i) => i); const s = new Set(); if (pos) s.add(pos - 1); for (let i = pos + 2; i < tal.length; i += 3) s.add(i); if (tal.length) s.add(tal.length - 1); for (let i = 2; i < tal.length; i += 3) s.add(i); return [...s]; };
  const safe = c => { const r = rk(c); if (r < 2) return true; const o = red(c) ? [0, 3] : [1, 2]; return o.every(x => F[x] >= r); };
  function rec(depth) {
    if (F[0] + F[1] + F[2] + F[3] === 52) return true; if (++nodes > limit || depth > 260) return false; const k = key(); if (seen.has(k)) return false; seen.add(k);
    const mv = [];
    for (let a = 0; a < 7; a++) { const u = T[a].u; if (!u.length) continue; const c = u[u.length - 1]; if (F[st(c)] === rk(c)) mv.push([safe(c) ? 100 : 40 + (u.length === 1 && T[a].d.length ? 25 : 0), 'tf', a]); }
    if (mv.some(m => m[0] === 100)) { const m = mv.find(m => m[0] === 100); return go(m, depth); }
    for (let a = 0; a < 7; a++) { const u = T[a].u; if (!u.length) continue; for (let i = 0; i < u.length; i++) { if (i > 0 && !(F[st(u[i - 1])] === rk(u[i - 1]))) continue; const c = u[i]; for (let b = 0; b < 7; b++) { if (a === b) continue; const v = T[b].u; if (v.length ? rk(v[v.length - 1]) === rk(c) + 1 && red(v[v.length - 1]) !== red(c) : rk(c) === 12 && !(i === 0 && !T[a].d.length)) mv.push([i === 0 ? 60 + T[a].d.length + (T[a].d.length ? 10 : -20) : 12, 'tt', a, i, b]); } } }
    for (const i of reach()) { const c = tal[i]; if (F[st(c)] === rk(c)) mv.push([safe(c) ? 58 : 30, 'wf', i]); for (let b = 0; b < 7; b++) { const v = T[b].u; if (v.length ? rk(v[v.length - 1]) === rk(c) + 1 && red(v[v.length - 1]) !== red(c) : rk(c) === 12) mv.push([rk(c) === 12 ? 45 : 35 - (i > pos ? 0 : 1), 'wt', i, b]); } }
    mv.sort((x, y) => y[0] - x[0]); for (const m of mv) if (go(m, depth)) return true; return false;
  }
  function go(m, depth) {
    const sT = T.map(c => [c.d.slice(), c.u.slice()]), sF = F.slice(), sl = tal, sp = pos;
    if (m[1] === 'tf') { const c = T[m[2]].u.pop(); F[st(c)]++; } else if (m[1] === 'tt') { const x = T[m[2]].u.splice(m[3]); T[m[4]].u.push(...x); } else { const c = tal[m[2]]; tal = tal.filter((_, i) => i !== m[2]); pos = m[2]; if (m[1] === 'wf') F[st(c)]++; else T[m[3]].u.push(c); }
    for (const c of T) if (!c.u.length && c.d.length) c.u.push(c.d.pop()); path.push(m); if (rec(depth + 1)) return true; path.pop();
    sT.forEach((x, i) => { T[i].d = x[0]; T[i].u = x[1]; }); sF.forEach((x, i) => F[i] = x); tal = sl; pos = sp; return false;
  }
  return rec(0) ? { n: path.length, nodes } : null;
}
const out = { 1: [], 3: [] }, N = +process.argv[2] || 300; for (const d of [1, 3]) { let tried = 0; for (let s = 1000 * d; out[d].length < N && tried < 6000; s++) { tried++; const r = solve(s, d, d === 1 ? 6000 : 12000); if (r) out[d].push(s); } console.log('draw', d, 'winnable', out[d].length, 'of', tried); }
fs.writeFileSync(__dirname + '/../site/play/solitaire/deals.json', JSON.stringify(out));
