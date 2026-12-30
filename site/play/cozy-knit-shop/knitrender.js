// Procedural realistic knit stitch renderer
var Knit = (function () {
  var cache = {};
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }
  // one stitch = V made of two leaning loops; size w x h (h ~ 0.8w)
  var COL = {};
  function stitch(color, w, h, purl) {
    if (color.charAt(0) !== '#') color = COL[color] || '#888888';
    var key = color + w + 'x' + h + (purl ? 'p' : '');
    if (cache[key]) return cache[key];
    var c = document.createElement('canvas'); c.width = w; c.height = Math.round(h * 1.32); var hh = h; h = c.height;
    var x = c.getContext('2d');
    if (purl) {
      for (var i = 0; i < 2; i++) {
        var yy = h * (0.32 + i * 0.36);
        var g = x.createLinearGradient(0, yy - h * 0.2, 0, yy + h * 0.2);
        g.addColorStop(0, shade(color, -0.35)); g.addColorStop(0.45, shade(color, 0.15)); g.addColorStop(1, shade(color, -0.4));
        x.fillStyle = g; x.beginPath(); x.ellipse(w * (0.5 + (i ? 0.22 : -0.22)), yy, w * 0.42, h * 0.17, 0, 0, Math.PI * 2); x.fill();
      }
    } else {
      for (var s = -1; s <= 1; s += 2) {
        x.save(); x.translate(w * 0.5 + s * w * 0.235, h * 0.5); x.rotate(s * 0.4);
        var rx = w * 0.215, ry = h * 0.5;
        var g2 = x.createRadialGradient(-s * rx * 0.25, -ry * 0.25, rx * 0.1, 0, 0, ry);
        g2.addColorStop(0, shade(color, 0.28)); g2.addColorStop(0.45, shade(color, 0.05)); g2.addColorStop(0.85, shade(color, -0.3)); g2.addColorStop(1, shade(color, -0.5));
        x.fillStyle = g2; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); x.fill();
        // twist fibres
        x.strokeStyle = shade(color, -0.25); x.globalAlpha = 0.35; x.lineWidth = Math.max(0.6, w / 34);
        for (var k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(-rx, k * ry * 0.22 - ry * 0.12); x.quadraticCurveTo(0, k * ry * 0.22 + ry * 0.05, rx, k * ry * 0.22 + ry * 0.14); x.stroke(); }
        x.globalAlpha = 1; x.restore();
      }
    }
    cache[key] = c; return c;
  }
  // draw grid [rows][cols] of color hex (null = empty) with stitch size sw
  function drawGrid(ctx, grid, ox, oy, sw, opts) {
    opts = opts || {};
    var sh = Math.round(sw * 0.82), off = Math.round((Math.round(sh * 1.32) - sh) / 2);
    for (var r = 0; r < grid.length; r++) for (var c0 = 0; c0 < grid[r].length; c0++) {
      var cc = grid[r][c0]; if (!cc) continue; if (cc.charAt(0) !== '#') cc = COL[cc] || '#888888';
      ctx.fillStyle = shade(cc, -0.62); ctx.fillRect(ox + c0 * sw, oy + r * sh, sw, sh);
    }
    for (var r2 = 0; r2 < grid.length; r2++) {
      var row = grid[r2];
      for (var col = 0; col < row.length; col++) {
        var c = row[col]; if (!c) continue;
        var purl = opts.ribRows && r2 >= grid.length - opts.ribRows && (col % 2 === 1);
        ctx.drawImage(stitch(c, sw, sh, purl), ox + col * sw, oy + r2 * sh - off);
      }
    }
  }
  return { stitch: stitch, drawGrid: drawGrid, shade: shade, setColors: function (c) { COL = c; } };
})();
