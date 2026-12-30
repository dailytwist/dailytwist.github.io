/* card = suit*13 + rank (0 = ace). Suits: 0 spades, 1 hearts, 2 diamonds, 3 clubs. The same number always gives the same deal. */
function dealFrom(seed) {
  let s = seed >>> 0; const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const d = [...Array(52).keys()]; for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  const tab = []; let k = 0; for (let c = 0; c < 7; c++) { tab.push({ down: d.slice(k, k + c), up: [d[k + c]] }); k += c + 1; } return { tab, stock: d.slice(k), waste: [], found: [0, 0, 0, 0] };   /* stock is drawn from its end */
}
if (typeof module !== 'undefined') module.exports = { dealFrom };
