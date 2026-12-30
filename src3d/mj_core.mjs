const shuffle=(a,r=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* layouts: [layer, x, y, columns, rows]; one unit is one tile */
const rows = (z, ws, y0 = 0, w = 8) => ws.flatMap((n, i) => n ? [[z, (w - n) / 2, y0 + i, n, 1]] : []), cols = (z, hs, h = 8) => hs.flatMap((n, i) => n ? [[z, i, (h - n) / 2, 1, n]] : []);
export const LAY = {
  turtle: ['Turtle', [[0, 1, 0, 12, 1], [0, 3, 1, 8, 1], [0, 2, 2, 10, 1], [0, 1, 3, 12, 2], [0, 2, 5, 10, 1], [0, 3, 6, 8, 1], [0, 1, 7, 12, 1], [0, 0, 3.5, 1, 1], [0, 13, 3.5, 2, 1], [1, 4, 1, 6, 6], [2, 5, 2, 4, 4], [3, 6, 3, 2, 2], [4, 6.5, 3.5, 1, 1]]],
  pyramid: ['Pyramid', [[0, 0, 0, 7, 8], [1, 1, 1, 5, 6], [2, 2, 2, 3, 4], [3, 3, 3, 1, 2]]],
  fortress: ['Fortress', [[0, 0, 0, 8, 2], [0, 0, 6, 8, 2], [0, 0, 2, 2, 4], [0, 6, 2, 2, 4], [0, 3, 3, 2, 2], [1, 0, 0, 2, 2], [1, 6, 0, 2, 2], [1, 0, 6, 2, 2], [1, 6, 6, 2, 2], [1, 3, 3, 2, 2], [2, .5, .5, 1, 1], [2, 6.5, .5, 1, 1], [2, .5, 6.5, 1, 1], [2, 6.5, 6.5, 1, 1]]],
  winds: ['Four winds', [0, 4].flatMap(x => [0, 5].flatMap(y => [[0, x, y, 3, 4], [1, x + .5, y + .5, 2, 3], [2, x + 1, y + 1, 1, 2]])).concat([[0, .5, 4, 6, 1]])],
  butterfly: ['Butterfly', [...cols(0, [4, 6, 8, 4, 8, 6, 4]), ...cols(1, [0, 4, 6, 2, 6, 4, 0]), ...cols(2, [0, 2, 4, 0, 4, 2, 0])]],
  lantern: ['Lantern', [...rows(0, [2, 4, 6, 8, 8, 8, 8, 6, 4, 2]), ...rows(1, [0, 2, 4, 6, 6, 6, 6, 4, 2, 0]), ...rows(2, [0, 0, 2, 4, 4, 4, 4, 2, 0, 0]), ...rows(3, [0, 0, 0, 2, 2, 2, 2, 0, 0, 0])]],
  steps: ['Steps', [[0, 0, 0, 7, 8], [1, 0, 0, 7, 6], [2, 0, 0, 7, 4], [3, 0, 0, 7, 2]]],
  hourglass: ['Hourglass', [...rows(0, [8, 6, 4, 2, 2, 4, 6, 8]), ...rows(1, [6, 4, 2, 0, 0, 2, 4, 6]), ...rows(2, [4, 2, 0, 0, 0, 0, 2, 4])]]
};
export const place = k => LAY[k][1].flatMap(([z, x, y, c, r]) => Array.from({ length: c * r }, (_, i) => ({ x: x + i % c, y: y + Math.floor(i / c), z })));
/* a tile is free when nothing lies on it and its left or its right side is open */
export function links(P) { return P.map(a => { const o = { up: [], l: [], r: [] }; P.forEach((b, j) => { if (b === a) return; const dx = b.x - a.x, dy = Math.abs(b.y - a.y); if (b.z === a.z + 1 && Math.abs(dx) < 1 && dy < 1) o.up.push(j); if (b.z === a.z && dy < 1) { if (dx === -1) o.l.push(j); if (dx === 1) o.r.push(j); } }); return o; }); }
export const free = (L, on, i) => on[i] && !L[i].up.some(j => on[j]) && (!L[i].l.some(j => on[j]) || !L[i].r.some(j => on[j]));
/* deals pairs backwards, so there is always a way to clear the board */
export function dealKinds(P, L, on0, kinds, r) { for (let t = 0; t < 400; t++) { const on = on0.slice(), k = Array(P.length).fill(-1), q = shuffle(kinds.slice(), r); let ok = true; while (q.length) { const f = P.map((_, i) => i).filter(i => free(L, on, i)); if (f.length < 2) { ok = false; break; } shuffle(f, r); const top = f.sort((a, b) => P[b].z - P[a].z + (r() - .5) * 2.4), a = top[0], b = top[1 + Math.floor(r() * Math.min(3, top.length - 1))]; k[a] = k[b] = q.pop(); on[a] = on[b] = false; } if (ok) return k; } return null; }

