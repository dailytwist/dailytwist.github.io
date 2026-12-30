/* language: ?lang=es loads i18n/es.js, a list of sentences. Text is swapped as it enters the page, before it is painted. */
(function () {
  var l = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1]; window.DT_LANG = l || 'en'; if (!l || l === 'en') return; document.documentElement.lang = l;
  var D = null, seen = {}, miss = window.__miss = {}, base = document.currentScript.src.replace(/i18n\.js.*/, '');
  var key = function (s) { return s.replace(/[\s\u00a0]+/g, ' ').trim(); };
  function T(s) {
    if (!D || s == null) return s; var k = key(String(s)); if (!k || !/[A-Za-z]{2}/.test(k)) return s; if (seen[k] !== undefined) return seen[k] === null ? s : String(s).replace(/^(\s*)[\s\S]*?(\s*)$/, function (_, a, b) { return a + seen[k] + b; });
    var r = D.t[k]; if (r === undefined) for (var i = 0; i < D.p.length && r === undefined; i++) { var m = k.match(D.p[i][0]); if (m) r = typeof D.p[i][1] === 'function' ? D.p[i][1].apply(null, m.slice(1)) : D.p[i][1].replace(/\$(\d)/g, function (_, n) { return m[n] || ''; }); }
    if (r === undefined && k === k.toUpperCase() && k !== k.toLowerCase()) { if (!D.u) { D.u = {}; Object.keys(D.t).forEach(function (q) { var Q = q.toUpperCase(); if (!D.u[Q]) D.u[Q] = D.t[q].toUpperCase(); }); } if (D.v[k] === undefined) r = D.u[k]; }
    if (r === undefined) { if (!D.v[k]) miss[k] = 1; r = null; } else D.v[r] = 1; if (Object.keys(seen).length < 4000) seen[k] = r; return r === null ? s : T.call ? String(s).replace(/^(\s*)[\s\S]*?(\s*)$/, function (_, a, b) { return a + r + b; }) : r;
  }
  window.DT_T = T; window.DT_DICT = function (d) { d.v = {}; Object.keys(d.t).forEach(function (k) { d.v[d.t[k]] = 1; }); D = d; };
  document.write('<script src="' + base + l + '.js"><\/script>');
  var A = ['aria-label', 'title', 'placeholder', 'alt'];
  function walk(n) { if (n.nodeType === 3) { var p = n.parentNode && n.parentNode.nodeName; if (p === 'SCRIPT' || p === 'STYLE') return; var v = n.nodeValue, r = T(v); if (r !== v) n.nodeValue = r; return; } if (n.nodeType !== 1 || n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE' || n.hasAttribute('data-raw')) return; A.forEach(function (a) { var v = n.getAttribute(a); if (v) { var r = T(v); if (r !== v) n.setAttribute(a, r); } }); for (var c = n.firstChild; c; c = c.nextSibling) walk(c); }
  new MutationObserver(function (L) { L.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') walk(m.target); else walk(m.target); }); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: A });
  /* canvas texts */
  var C = CanvasRenderingContext2D.prototype; ['fillText', 'strokeText', 'measureText'].forEach(function (f) { var o = C[f]; C[f] = function (s) { arguments[0] = T(s); return o.apply(this, arguments); }; });
})();
