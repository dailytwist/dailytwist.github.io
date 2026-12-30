/* Builds one logic case from a number. The clues always leave exactly one possible story. */
(function (root) {
  const WHO = { clara: 'Clara', crane: 'Mr. Crane', gus: 'Gus', hale: 'Mr. Hale', ivy: 'Ivy', moreau: 'Dr. Moreau', pike: 'Mr. Pike', rosa: 'Rosa', tom: 'Tom' };
  /* what a witness could see in the portraits: 1 yes, 0 no, null hard to tell (never used) */
  const LOOK = {
    hat: ['wore a hat', { crane: 1, gus: 1, clara: null }], glass: ['wore glasses or a monocle', { moreau: 1, pike: 1 }], hair: ['had a moustache', { gus: 1, hale: 1 }], tie: ['wore a long necktie', { crane: 1, moreau: 1, pike: 1, hale: null }],
    long: ['had long hair', { ivy: 1, rosa: 1 }], white: ['had white hair', { gus: 1, hale: 1 }], apron: ['wore an apron', { tom: 1 }], scarf: ['wore a scarf', { rosa: 1 }]
  };
  const ROOM = { alley: ['the back alley', 'in'], beach: ['the beach', 'on'], front: ['the shop', 'in'], garden: ['the garden', 'in'], hall: ['the front hall', 'in'], kitchen: ['the kitchen', 'in'], lamp: ['the lamp room', 'in'], library: ['the library', 'in'], office: ['the office', 'in'], stairs: ['the spiral stairs', 'on'], store: ['the storeroom', 'in'], study: ['the study', 'in'] };
  const PLACE = [['Ravenmoor Manor', ['hall', 'library', 'study', 'garden', 'kitchen', 'stairs', 'store']], ['Greyhaven Lighthouse', ['lamp', 'stairs', 'beach', 'office', 'store']], ['Bell’s Bakery', ['front', 'kitchen', 'store', 'alley', 'office']]];
  const ITEM = { suitcase: 'suitcase', basket: 'basket', toolbox: 'toolbox', hatbox: 'hatbox', violin: 'violin case', mailbag: 'mailbag', pot: 'flowerpot', umbrella: 'umbrella' };
  const LOOT = ['silver teapot', 'pocket watch', 'ruby brooch', 'blue stamp', 'golden key', 'music box', 'porcelain owl', 'ivory chess king', 'crystal bell', 'pearl necklace', 'old sea map', 'brass compass', 'jade frog', 'recipe book', 'signet ring', 'snow globe', 'fountain pen', 'sugar tongs', 'opal earring', 'lucky coin', 'glass marble', 'silver thimble', 'tin soldier', 'magic lens', 'amber beetle', 'sealed letter', 'garnet ring', 'velvet mask', 'copper medal', 'clockwork mouse'];
  const HOUR = ['just after eight', 'at half past eight', 'around nine', 'at a quarter past nine', 'shortly before ten', 'as the clock struck ten', 'a little after ten', 'close to eleven'];
  const perms = n => { const o = [], f = (a, r) => { if (!r.length) return o.push(a); r.forEach((x, i) => f([...a, x], [...r.slice(0, i), ...r.slice(i + 1)])); }; f([], [...Array(n).keys()]); return o; };
  function build(rnd, level) {
    const pick = a => a[Math.floor(rnd() * a.length)], some = (a, n) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
    const N = level === 'easy' ? 3 : 4, PP = perms(N), [place, rs] = pick(PLACE), S = some(Object.keys(WHO), N), R = some(rs, N), I = some(Object.keys(ITEM), N), crime = Math.floor(rnd() * N), loot = pick(LOOT), hour = pick(HOUR);
    const sr = pick(PP), si = pick(PP), thief = sr.indexOf(crime);                                                  /* sr[s] = room of suspect s, si[s] = item */
    const worlds = []; for (const a of PP) for (const b of PP) worlds.push([a, b]);
    const s = i => WHO[S[i]], r = i => ROOM[R[i]][0], at = i => ROOM[R[i]][1] + ' ' + ROOM[R[i]][0], it = i => 'the ' + ITEM[I[i]], cap = x => x[0].toUpperCase() + x.slice(1), ix = [...Array(N).keys()], C = [];
    const add = (k, w, t, f) => { if (f([sr, si])) C.push({ k, w, t, f }); };
    for (const a of ix) for (const b of ix) {
      add('sr-', 1, pick([`${s(a)} was not ${at(b)}.`, `${s(a)} never went near ${r(b)}.`]), w => w[0][a] !== b); add('si-', 1, `${s(a)} was not carrying ${it(b)}.`, w => w[1][a] !== b);
      add('ri+', 2, pick([`${cap(it(b))} was seen ${at(a)}.`, `Whoever was ${at(a)} had ${it(b)}.`]), w => w[1][w[0].indexOf(a)] === b); add('ri-', 1.5, pick([`Nobody took ${it(b)} ${ROOM[R[a]][1]}to ${r(a)}.`, `${cap(it(b))} was never ${at(a)}.`]), w => w[1][w[0].indexOf(a)] !== b);
      if (level === 'easy') { add('sr+', .5, `${s(a)} was ${at(b)} the whole time.`, w => w[0][a] === b); add('si+', .5, `${s(a)} was carrying ${it(b)}.`, w => w[1][a] === b); }
      for (const c of ix) if (c > b && N > 3) { add('sr/', 1.4, `${s(a)} was ${at(b)} or ${at(c)}.`, w => w[0][a] === b || w[0][a] === c); add('si/', 1.4, `${s(a)} had ${it(b)} or ${it(c)}.`, w => w[1][a] === b || w[1][a] === c); add('rs/', 1.4, `It was ${s(b)} or ${s(c)} ${at(a)}.`, w => w[0][b] === a || w[0][c] === a); }
    }
    for (const k in LOOK) { const [txt, m] = LOOK[k], v = S.map(x => x in m ? m[x] : 0); if (v.includes(null)) continue; const n = v.filter(Boolean).length; if (!n || n === N) continue; for (const a of ix) { const y = w => v[w[0].indexOf(a)], z = w => v[w[1].indexOf(a)]; add('look', 2.6, `The person ${at(a)} ${txt}.`, w => y(w) === 1); add('look', 2.6, `The person with ${it(a)} ${txt}.`, w => z(w) === 1); if (n > 1) { const neg = txt.replace('wore', 'did not wear').replace('had', 'did not have'); add('look', 1.8, `The person ${at(a)} ${neg}.`, w => !y(w)); add('look', 1.8, `The person with ${it(a)} ${neg}.`, w => !z(w)); } } }
    /* hard cases: everyone says one thing, and only the thief lies */
    let say = null, base = worlds;
    if (level === 'hard') {
      say = ix.map(a => { const T = []; for (const b of ix) { T.push([`I was ${at(b)}.`, w => w[0][a] === b], [`I was not ${at(b)}.`, w => w[0][a] !== b], [`I had ${it(b)}.`, w => w[1][a] === b]); for (const c of ix) if (c !== a) T.push([`${s(c)} was ${at(b)}.`, w => w[0][c] === b], [`${s(c)} had ${it(b)}.`, w => w[1][c] === b], [`${s(c)} was not ${at(b)}.`, w => w[0][c] !== b]); } const ok = T.filter(t => t[1]([sr, si]) === (a !== thief) && !(a === thief && t[0] === `I was ${at(crime)}.`) && t[0] !== `I was not ${at(crime)}.`); const g = pick(['I was ', 'I had', s((a + 1) % N), s((a + 2) % N)]), p = ok.filter(t => t[0].startsWith(g)); const c = pick(p.length ? p : ok); return { t: c[0], f: c[1] }; });
      base = worlds.filter(w => { const th = w[0].indexOf(crime); return say.every((q, a) => q.f(w) === (a !== th)); });
    }
    /* add clues until one story is left, then drop every clue that is not needed */
    let left = base, use = []; const pool = C.map(c => ({ c, o: Math.pow(rnd(), 1 / c.w) })).sort((a, b) => b.o - a.o).map(x => x.c), cnt = {}, lim = { 'ri+': N === 3 ? 1 : 2, 'sr+': 1, 'si+': 1, look: 2, 'sr-': 2, 'si-': 2, 'ri-': 2, 'sr/': 1, 'si/': 1, 'rs/': 1 };
    for (const c of pool) { if (left.length === 1) break; if ((cnt[c.k] || 0) >= lim[c.k]) continue; const n = left.filter(c.f); if (n.length < left.length) { left = n; use.push(c); cnt[c.k] = (cnt[c.k] || 0) + 1; } }
    if (left.length !== 1) return null;
    for (const c of use.slice()) { const o = use.filter(x => x !== c); if (base.filter(w => o.every(x => x.f(w))).length === 1) use = o; }
    const min = { easy: 3, medium: 5, hard: 3 }[level], max = { easy: 5, medium: 7, hard: 6 }[level]; if (use.length < min || use.length > max || new Set(use.map(c => c.k)).size < 3) return null;
    use = some(use, use.length); return { level, N, place, S, R, I, crime, loot, hour, sr, si, thief, item: si[thief], say: say && say.map(q => q.t), clues: use.map(c => c.t), test: use.map(c => c.f), sayTest: say && say.map(q => q.f) };
  }
  const make = (seedRnd, level) => { for (let i = 0; i < 4000; i++) { const c = build(seedRnd, level); if (c) return c; } };
  const api = { WHO, ROOM, ITEM, make, perms }; if (typeof module !== 'undefined') module.exports = api; else root.CaseMaker = api;
})(typeof window !== 'undefined' ? window : globalThis);
