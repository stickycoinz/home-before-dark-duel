/* Drawing kit, lettering, Mr. Sunshine, and the ten streets.
   Suburb pieces are adapted from Home Before Dark V5. */
var Art = (function () {
  'use strict';
  var W = 720, FLOOR = 900, INK = '#231935', CREAM = '#fff3d3', GOLD = '#ffcf37', TAU = Math.PI * 2;
  var c = null;
  function use(ctx) { c = ctx; }
  var rect = function (x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); };
  var poly = function (p, col) { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
  var circ = function (x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
  var oval = function (x, y, w, h, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0, w), Math.max(0, h), 0, 0, TAU); c.fill(); };
  var line = function (x, y, a, b, t, col) { c.lineWidth = t; c.strokeStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke(); };
  function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function star(x, y, r, col) { poly([x, y - r, x + 0.2 * r, y - 0.23 * r, x + r, y, x + 0.2 * r, y + 0.2 * r, x, y + r, x - 0.2 * r, y + 0.2 * r, x - r, y, x - 0.2 * r, y - 0.23 * r], col); }
  function shade(col, f) { var n = parseInt(col.slice(1, 7), 16), m = function (v) { return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f); }; return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')'; }
  function rng(s) { return function () { s = Math.imul(1664525, s) + 1013904223 | 0; return (s >>> 0) / 4294967296; }; }

  // Block letters: straight strokes on a 10 x 14 grid, matched to the V5 logo.
  var F = {
    A: 'M1.7 14V4L4 1.7H7L9.3 4V14M1.7 8.6H9.3', B: 'M1.7 1.7H7.6L9 3.2V5.6L7.8 7H1.7M7.8 7L9.3 8.4V10.8L7.8 12.3H1.7V1.7', C: 'M10.4 1.7H3.6L1.7 3.6V10.4L3.6 12.3H10.4', D: 'M1.7 1.7H7L9.3 4V10L7 12.3H1.7Z', E: 'M10 1.7H1.7V12.3H10M1.7 7H8.8', F: 'M10 1.7H1.7V14M1.7 7.2H8.8',
    G: 'M10.2 1.7H3.6L1.7 3.6V10.4L3.6 12.3H9.3V7.2H5.8', H: 'M1.7 0V14M9.3 0V14M1.7 7H9.3', I: 'M1.8 0V14', J: 'M7.8 0V10.2L5.8 12.3H0', K: 'M1.7 0V14M9.6 .6L3 7L9.9 13.4', L: 'M1.7 0V12.3H9.4', M: 'M1.7 14V2.2L6 8L10.3 2.2V14', N: 'M1.7 14V2L9.3 12V0', O: 'M3.6 1.7H7.4L9.3 3.6V10.4L7.4 12.3H3.6L1.7 10.4V3.6Z', P: 'M1.7 14V1.7H7.6L9.3 3.4V6.6L7.6 8.3H1.7', Q: 'M3.6 1.7H7.4L9.3 3.6V10.4L7.4 12.3H3.6L1.7 10.4V3.6ZM6.2 9.2L10.4 13.8',
    R: 'M1.7 14V1.7H7.6L9.3 3.4V6L7.6 7.7H1.7M6 7.7L9.6 14', S: 'M10 1.7H3.2L1.7 3.2V5.6L3.2 7H7.8L9.3 8.5V10.8L7.8 12.3H1', T: 'M0 1.7H10M5 1.7V14', U: 'M1.7 0V10.4L3.6 12.3H7.4L9.3 10.4V0', V: 'M1.4 0L5.5 12L9.6 0', W: 'M1.6 0L3.7 12L6.8 4L9.9 12L12 0', X: 'M1.2 .4L9.8 13.6M9.8 .4L1.2 13.6', Y: 'M1.2 .4L5.4 7L9.6 .4M5.4 7V14', Z: 'M.8 1.7H9L1.6 12.3H9.8',
    0: 'M3.6 1.7H7.4L9.3 3.6V10.4L7.4 12.3H3.6L1.7 10.4V3.6Z', 1: 'M.6 3.4L3.6 1.4V14', 2: 'M1 1.7H7.6L9.2 3.3V5.6L1.9 12.3H9.8', 3: 'M1 1.7H7.6L9 3.2V5.6L7.8 7H3.6M7.8 7L9.3 8.4V10.8L7.8 12.3H1', 4: 'M7.4 14V1.6L1.4 9.4H10.4', 5: 'M9.4 1.7H2V6.5H7.6L9.3 8.2V10.6L7.6 12.3H1', 6: 'M9 1.7H3.6L1.7 3.6V10.4L3.6 12.3H7.4L9.3 10.6V8.4L7.6 6.7H1.7', 7: 'M.8 1.7H9L4.4 14', 8: 'M3.3 1.7H7.7L9 3V5.6L7.7 7H3.3L2 5.6V3ZM3.3 7H7.7L9.3 8.5V10.8L7.7 12.3H3.3L1.7 10.8V8.5Z', 9: 'M2 12.3H7.4L9.3 10.4V3.6L7.4 1.7H3.6L1.7 3.4V5.6L3.4 7.3H9.3',
    '.': 'M.4 12.3H3.2', ',': 'M2 11V13L.8 15', '!': 'M1.8 0V8.6M1.8 10.8V14', '?': 'M.8 1.7H6.6L8 3.2V5.4L4.4 7.6V9M4.4 10.8V14', "'": 'M1.6 0V4', '-': 'M.6 7H6', ':': 'M1.8 3V6M1.8 9.4V12.4', '/': 'M7 0L1 14', '%': 'M1.6 1.8V4.4M9 0L2 14M9.4 9.6V12.2', '+': 'M.6 7H7.4M4 3.6V10.4', '>': 'M1 2L6.5 7L1 12', '<': 'M6.5 2L1 7L6.5 12'
  }, FW = { I: 3.6, J: 9.4, M: 12, W: 13.6, 1: 5.6, '.': 3.6, ',': 3.4, '!': 3.6, "'": 3.2, '-': 6.6, ':': 3.6, '/': 8, '?': 9.4, '+': 8, '>': 7.5, '<': 7.5, L: 9.8, T: 10, ' ': 5 }, FP = {};
  function fw(s, size) { var w = 0; for (var i = 0; i < s.length; i++) w += (FW[s[i]] || 11) + 1.2; return (w - 1.2) * size / 14; }
  function text(s, x, y, size, col, o) {
    o = o || {}; s = String(s).toUpperCase(); var k = size / 14, w = fw(s, size), al = o.align || 'center';
    if (o.max && w > o.max) { size *= o.max / w; k = size / 14; w = o.max; }
    c.save(); c.translate(al === 'center' ? x - w / 2 : al === 'right' ? x - w : x, y - size / 2); if (o.skew) c.transform(1, 0, -o.skew, 1, 0, 0); c.scale(k, k); c.lineJoin = 'miter'; c.lineCap = 'butt'; c.miterLimit = 3;
    var pass = function (dx, dy, lw, st) { c.save(); c.translate(dx, dy); c.lineWidth = lw; c.strokeStyle = st; for (var i = 0; i < s.length; i++) { var ch = s[i]; if (F[ch]) c.stroke(FP[ch] || (FP[ch] = new Path2D(F[ch]))); c.translate((FW[ch] || 11) + 1.2, 0); } c.restore(); };
    var lw = o.w || 3.3;
    if (o.deep) for (var d = o.deep; d > 0; d -= 1) pass(d * 0.5, d, lw + 4.4, o.out || INK);
    if (o.out || o.deep) { c.lineCap = 'square'; pass(0, 0, lw + (o.ow || 4), o.out || INK); c.lineCap = 'butt'; }
    pass(0, 0, lw, col || CREAM); c.restore(); return w;
  }
  function body(s, x, y, size, col, o) { o = o || {}; c.font = (o.bold || 800) + ' ' + size + 'px Arial, Helvetica, sans-serif'; c.fillStyle = col || CREAM; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; var words = s.split(' '), L = [], cur = ''; words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (o.wrap && c.measureText(t).width > o.wrap && cur) { L.push(cur); cur = w; } else cur = t; }); L.push(cur); L.forEach(function (l, i) { c.fillText(l, x, y + i * size * 1.28); }); return L.length; }

  // Per-street colour: sky stops top to bottom, silhouettes far to near, structure colours.
  var P = {
    maple: { sky: ['#8c2b58', '#ea5752', '#ff9849', '#ffcd67', '#fd7554'], hill: ['#eb8061', '#d96e60'], mid: '#af4b56', near: '#793653', dark: '#4f2948', win: '#ffae5d', sun: '#ffe579', wall: '#62334d', trim: '#ffe9ab', road: '#685065', set: 'suburb' },
    lava: { sky: ['#3a0d2a', '#8d1532', '#e0361f', '#ff7a1f', '#ffc04a'], hill: ['#b5252b', '#8f1c30'], mid: '#6d1530', near: '#4a1029', dark: '#2e0a20', win: '#ffd23d', sun: '#ffb03a', wall: '#4b1c33', trim: '#ffbf6b', road: '#5a2a3a', set: 'volcano' },
    trees: { sky: ['#0f4b5a', '#1f8a7a', '#74c98a', '#d9ee9a', '#8fce7d'], hill: ['#5fb585', '#3f9678'], mid: '#287a68', near: '#17574f', dark: '#0e3b3c', win: '#fff0a0', sun: '#fff3a0', wall: '#6b4630', trim: '#d8ff9a', road: '#4b6a4b', set: 'forest' },
    moon: { sky: ['#0b1038', '#1d2a6b', '#3f4fa3', '#7f86d6', '#4a4a96'], hill: ['#4a52a0', '#39408a'], mid: '#2b2f70', near: '#1c1f53', dark: '#121439', win: '#ffe58a', sun: '#e8ecff', wall: '#333a7c', trim: '#c9d4ff', road: '#4d5396', set: 'suburb', night: 1 },
    rush: { sky: ['#2f2a78', '#7c3f9e', '#e0609a', '#ff9f80', '#c75a8c'], hill: ['#b9559a', '#93458f'], mid: '#64327c', near: '#432560', dark: '#2a1846', win: '#ffe06a', sun: '#ffd58a', wall: '#523070', trim: '#ffd0e8', road: '#4a4160', set: 'city' },
    flood: { sky: ['#132f4a', '#1f5a7a', '#3f8fa5', '#9ad0c5', '#4a93a5'], hill: ['#4f98a8', '#397f94'], mid: '#275f7a', near: '#1a4560', dark: '#102d44', win: '#ffe9a0', sun: '#f3f0c0', wall: '#2c4f6b', trim: '#c5f5ee', road: '#4a6578', set: 'suburb', rain: 1 },
    sun: { sky: ['#1a8fd0', '#4fc0ea', '#a5e6f0', '#fff3c0', '#ffd98a'], hill: ['#7fd0c8', '#58b8b5'], mid: '#3b98a0', near: '#2a7480', dark: '#1d5264', win: '#fff6c8', sun: '#ffe23d', wall: '#c8604f', trim: '#fff6d8', road: '#8a7f8c', set: 'coast' },
    gale: { sky: ['#4a5560', '#7a8a80', '#b5b88a', '#e8d9a0', '#a8a078'], hill: ['#a09a78', '#858465'], mid: '#666c55', near: '#474f45', dark: '#2e3634', win: '#ffe9a0', sun: '#fff0b8', wall: '#5b5a55', trim: '#fff2c4', road: '#6a665f', set: 'farm' },
    bounce: { sky: ['#d9437a', '#ff7f8a', '#ffb7a0', '#ffe3b8', '#ffa3a0'], hill: ['#ff9a98', '#ef7d90'], mid: '#cf5a80', near: '#9c3f70', dark: '#6b2b58', win: '#fff0b0', sun: '#fff0a0', wall: '#8a4a86', trim: '#c9ffe2', road: '#4f9a6a', set: 'suburb' },
    snow: { sky: ['#5a7fc0', '#8fb5e0', '#c9dff2', '#fbeee8', '#dce8f5'], hill: ['#b9d0e8', '#9dbada'], mid: '#7596c0', near: '#50719f', dark: '#35507c', win: '#ffd87a', sun: '#fff6d0', wall: '#4a6498', trim: '#ffffff', road: '#c5d8ea', set: 'forest', snow: 1 }
  };

  function dusk(h, sat, val, mixv) { if (typeof h !== 'string' || h[0] !== '#') return h; var n = parseInt(h.slice(1, 7), 16), q = [n >> 16, (n >> 8) & 255, n & 255], g = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11, ink = [22, 16, 44]; return '#' + q.map(function (v, i) { v = (g + (v - g) * sat) * val; v = v * (1 - mixv) + ink[i] * mixv; return ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2); }).join('') + h.slice(7); }
  Object.keys(P).forEach(function (id) { var p = P[id], soft = id === 'snow' || id === 'bounce' || id === 'sun' ? 0.56 : id === 'moon' ? 0.9 : 0.68; Object.keys(p).forEach(function (k) { if (k === 'win') return; if (Array.isArray(p[k])) p[k] = p[k].map(function (h) { return dusk(h, 0.88, soft * 0.9, k === 'hill' ? 0.2 : 0.14); }); else if (typeof p[k] === 'string' && p[k][0] === '#') p[k] = k === 'sun' ? dusk(p[k], 0.85, 0.92, 0) : k === 'trim' ? dusk(p[k], 0.7, 0.8, 0.05) : dusk(p[k], 0.72, soft + 0.02, 0.2); }); });
  function cloud(x, y, w, h, col) { rect(x, y, w, h * 0.22, col); rect(x + w * 0.1, y - h * 0.25, w * 0.65, h * 0.26, col); rect(x + w * 0.4, y - h * 0.6, w * 0.29, h * 0.38, col); rect(x + w * 0.48, y - h, w * 0.15, h * 0.45, col); rect(x + w * 0.72, y - h * 0.1, w * 0.14, h * 0.16, col); rect(x - w * 0.11, y + h * 0.45, w * 0.38, h * 0.09, col); }
  function pine(x, y, s, col, cap) { rect(x - s * 0.058, y - s * 0.86, s * 0.116, s * 0.86, col); for (var i = 0; i < 3; i++) { var b = y - s * (0.53 - i * 0.17); poly([x, b - s * 0.58, x - s * (0.2 + 0.06 * i), b, x + s * (0.2 + 0.06 * i), b], col); if (cap) poly([x, b - s * 0.58, x - s * 0.09, b - s * 0.36, x + s * 0.02, b - s * 0.4, x + s * 0.09, b - s * 0.36], cap); } }
  function elm(x, y, s, col, lit) { var a = s * 0.35; rect(x - s * 0.055, y - s * 0.63, s * 0.11, s * 0.63, col);[[0, -0.8, 0.91], [-0.2, -0.56, 0.8], [0.21, -0.56, 0.74]].forEach(function (q) { var xx = x + q[0] * s, yy = y + q[1] * s; circ(xx, yy, a * q[2], col); if (lit) { c.save(); c.beginPath(); c.arc(xx, yy, a * q[2], 0, 7); c.clip(); circ(xx + 6, yy - 8, a * q[2], lit); c.restore(); } }); }
  function house(x, y, w, h, col, roof, lit, rand, cap) {
    var xx = x + w * 0.52, yp = y - h, a = w * (0.23 + 0.13 * rand()); rect(x, yp, w, h, col); rect(x + w * 0.72, yp - a * 0.91, w * 0.085, a * 0.84, col);
    poly([x - 6, yp + 1, xx, yp - a, x + w + 6, yp + 1], cap || roof);
    for (var j = 0; j < Math.floor(h / 43); j++) for (var i = 0; i < Math.floor(w / 41); i++) { var p = x + 14 + i * 39, q = yp + 10 + 42 * j, l = rand() > 0.55 ? lit : roof; rect(p, q, 16, 19, l); rect(p + 7, q, 2, 18, col); rect(p, q + 8, 16, 2, col); }
  }
  function block(x, y, w, h, col, lit, rand) { rect(x, y - h, w, h, col); if (rand() > 0.5) rect(x + w * 0.3, y - h - 16, w * 0.3, 18, col); if (rand() > 0.6) rect(x + w * 0.5, y - h - 44, 3, 44, col); for (var j = 0; j < h / 26 - 1; j++) for (var i = 0; i < w / 18 - 1; i++) if (rand() > 0.55) rect(x + 8 + i * 18, y - h + 12 + j * 26, 8, 12, lit); }

  // Paint one street's backdrop. top = world y of the top of the screen.
  var GROUND = { maple: 0.64, lava: 0.67, trees: 0.86, moon: 0.56, rush: 0.86, flood: 0.79, sun: 0.75, gale: 0.55, bounce: 0.6, snow: 0.76 }, pics = {};
  Object.keys(GROUND).forEach(function (id) { var m = pics[id] = new Image(); m.src = 'bg/' + id + '.webp'; var yes = function () { m.ok = 1; }; m.onload = function () { setTimeout(yes, 500); }; if (m.decode) m.decode().then(yes, function () { }); });
  function ready(id) { var m = pics[id]; return !!(m && m.ok && m.naturalWidth); }
  // unpack the next street off the main thread, a few seconds before it drops
  function prep(id) { var m = pics[id]; if (!m || !m.ok || m.bit || m.busy || !window.createImageBitmap) return; m.busy = 1; createImageBitmap(m).then(function (b) { m.bit = b; m.busy = 0; }, function () { m.busy = 0; }); }
  // A painted street, drawn a little larger than the screen so it can drift with the camera.
  function painted(map, scale, top, bottom) {
    var m = pics[map.id], p = P[map.id], W = api.W || 720, old = c, cv = document.createElement('canvas'), H = bottom - top, f = GROUND[map.id], iw = m.naturalWidth, ih = m.naturalHeight, k = Math.max(W / iw, Math.min(1.32, (846 - top) / (f * ih))), w = iw * k, h = ih * k, y = Math.min(top, 846 - f * h), q = Math.min(1, 1.25 / scale);
    if (y + h < bottom && f > 0.7) { k = Math.max(k, H / ih); w = iw * k; h = ih * k; y = top; } scale *= q; cv.width = Math.round(W * scale); cv.height = Math.round(H * scale); c = cv.getContext('2d', { alpha: false }); c.setTransform(scale, 0, 0, scale, 0, -top * scale); c.imageSmoothingQuality = 'high';
    rect(0, top, W, H, '#0b0814'); c.drawImage(m.bit || m, (W - w) / 2, y, w, h); if (m.bit) { m.bit.close(); m.bit = null; }
    var g = c.createLinearGradient(0, 520, 0, 930), sc = p.sun; g.addColorStop(0, sc + '00'); g.addColorStop(0.72, sc + '2e'); g.addColorStop(1, sc + '00'); c.globalCompositeOperation = 'screen'; rect(0, 520, W, 410, g); c.globalCompositeOperation = 'source-over';
    g = c.createLinearGradient(0, 900, 0, Math.min(bottom, 1120)); g.addColorStop(0, '#0b081400'); g.addColorStop(1, '#0b0814e0'); rect(0, 900, W, bottom - 900, g);
    cv.flat = 1; cv.dark = '#0b0814'; c = old; return cv;
  }
  function scene(map, scale, top, bottom, sunY) {
    if (ready(map.id)) return painted(map, scale, top, bottom);
    var cv = document.createElement('canvas'), H = bottom - top, p = P[map.id], old = c, r = rng(7259 + map.id.length * 83 + map.id.charCodeAt(0) * 17), i, x, y, h;
    cv.width = Math.round(W * scale); cv.height = Math.round(H * scale); c = cv.getContext('2d', { alpha: false }); c.setTransform(scale, 0, 0, scale, 0, -top * scale);
    var g = c.createLinearGradient(0, top, 0, 860); p.sky.forEach(function (q, i) { g.addColorStop([0, 0.3, 0.55, 0.78, 1][i], q); }); rect(0, top, W, H, g);
    var hal = c.createRadialGradient(360, sunY, 40, 360, sunY, 620); hal.addColorStop(0, p.sun + 'b0'); hal.addColorStop(0.45, p.sun + '40'); hal.addColorStop(1, p.sun + '00'); rect(0, top, W, 1000 - top, hal);
    for (i = 0; i < 22; i++) { var a = i * TAU / 22, s = 0.02 + (i % 4) * 0.007, q = function (R, A) { return [360 + Math.cos(A) * R, sunY + Math.sin(A) * R]; }; poly([].concat(q(80, a - s), q(520 + r() * 420, a - 0.075), q(500 + r() * 420, a + 0.075), q(80, a + s)), p.sun + '1c'); }
    for (i = 0; i < (p.night ? 130 : 46); i++) { x = r() * W; y = top + r() * (p.night ? 760 : 420); var u = r() * 2; rect(x, y, u + 1, u + 1, CREAM + (p.night ? 'cc' : '77')); if (i % 11 === 0) star(x, y, 7, CREAM + 'aa'); }
    for (i = 0; i < 13; i++) cloud(r() * 860 - 140, top + 120 + r() * (640 - top), 80 + r() * 190, 16 + r() * 40, (i % 3 ? p.sky[3] : p.sun) + '3c');
    var tv = document.createElement('canvas'); tv.width = cv.width; tv.height = Math.round((bottom - 160) * scale); c = tv.getContext('2d'); c.setTransform(scale, 0, 0, scale, 0, -160 * scale); cv.town = tv; cv.dark = p.dark;
    for (var j = 0; j < 2; j++) { var pts = [-10, 860]; for (i = -1; i < 15; i++) { x = i * 58; pts.push(x, (p.set === 'volcano' ? 560 : 600) + j * 62 + Math.sin(x * 0.014 + j * 2) * 34 + r() * 26); } pts.push(W + 20, 860); poly(pts, p.hill[j]); }
    if (p.set === 'volcano') { poly([330, 640, 470, 410, 500, 425, 535, 408, 700, 660], p.hill[0]); poly([470, 410, 500, 425, 535, 408, 545, 430, 526, 470, 512, 440, 500, 520, 486, 445, 474, 460, 462, 424], '#ffd23d'); for (i = 0; i < 9; i++) circ(505 + (r() - 0.5) * 60 - i * 11, 385 - i * 26, 22 + i * 7, '#3a0d2a38'); }
    var cap = p.snow ? '#f5faff' : null;
    if (p.set === 'city') { for (i = -10; i < W; i += 44 + r() * 26) block(i, 830, 52 + r() * 26, 170 + r() * 230, p.hill[1], p.win + '90', r); for (i = -20; i < W; i += 70 + r() * 26) block(i, 850, 78 + r() * 26, 110 + r() * 190, p.mid, p.win, r); }
    else if (p.set === 'coast') { rect(0, 700, W, 130, '#2a9fc4'); for (i = 0; i < 40; i++) rect(r() * W, 704 + r() * 110, 20 + r() * 50, 3, '#d8fbff90'); poly([560, 700, 560, 610, 625, 690], '#fff8e8'); poly([552, 700, 552, 625, 512, 692], '#ffdf8a'); poly([505, 702, 640, 702, 618, 724, 526, 724], p.near); [90, 210, 640].forEach(function (x, k) { var hh = 190 + k * 36; c.lineCap = 'round'; c.strokeStyle = p.near; c.lineWidth = 13; c.beginPath(); c.moveTo(x, 850); c.quadraticCurveTo(x + 8, 850 - hh * 0.6, x + 32, 850 - hh); c.stroke(); for (var m = 0; m < 7; m++) { var A = m * TAU / 7 + 0.3; c.lineWidth = 11; c.beginPath(); c.moveTo(x + 32, 850 - hh); c.quadraticCurveTo(x + 32 + Math.cos(A) * 50, 850 - hh + Math.sin(A) * 30 - 24, x + 32 + Math.cos(A) * 82, 850 - hh + Math.sin(A) * 44 + 18); c.stroke(); } }); }
    else if (p.set === 'farm') { poly([90, 830, 90, 660, 150, 606, 210, 660, 210, 830], p.mid); rect(128, 740, 44, 90, p.near); rect(560, 560, 10, 280, p.mid); for (i = 0; i < 4; i++) { c.save(); c.translate(565, 562); c.rotate(i * TAU / 4 + 0.4); poly([-6, 0, -17, -112, 17, -112, 6, 0], p.near); c.restore(); } for (i = 0; i < 90; i++) { x = r() * W; line(x, 850, x + 14 + r() * 20, 800 - r() * 34, 3, i % 3 ? p.mid : p.near); } }
    else {
      if (p.set === 'suburb') { x = 590; line(x - 22, 640, x - 34, 830, 6, p.hill[1]); line(x + 22, 640, x + 34, 830, 6, p.hill[1]); line(x - 26, 700, x + 30, 780, 3, p.hill[1]); line(x + 26, 700, x - 30, 780, 3, p.hill[1]); rect(x - 42, 566, 84, 76, p.hill[1]); poly([x - 52, 568, x, 534, x + 52, 568], p.hill[1]); rect(x - 42, 590, 84, 8, p.hill[0]); }
      for (x = -60; x < W; x += 95 + r() * 40) { if (r() > 0.3 || p.set === 'forest') pine(x, 790, 110 + r() * 110, p.mid, cap && cap + '88'); if (p.set !== 'forest') house(x, 800, 128, 58 + r() * 60, p.mid, shade(p.mid, 0.08), p.win, r, cap); }
      for (x = -40; x < W; x += 160 + r() * 70) { elm(x, 858, 120 + r() * 80, p.near, shade(p.near, 0.12)); if (p.set !== 'forest') house(x + 46, 868, 170, 90 + r() * 60, p.near, shade(p.near, 0.1), p.win, r, cap); }
      if (p.set === 'forest') for (i = 0; i < 9; i++) pine(r() * W, 880, 180 + r() * 170, i % 2 ? p.near : p.dark, cap);
    }
    if (p.set !== 'coast') for (i = 0; i < 14; i++) pine(r() * W, 893, 60 + r() * 70, p.near, cap);
    rect(0, 850, W, bottom - 850, p.dark);
    for (x = -8; x < W + 20; x += 25) { y = 826 + r() * 7; rect(x, y, 21, 90, p.dark); poly([x, y, x + 10, y - 9, x + 21, y], cap || p.dark); rect(x, y + 2, 2, 62, shade(p.dark, 0.13)); }
    rect(0, 848, W, 7, shade(p.dark, -0.25)); rect(0, 880, W, 8, shade(p.dark, -0.25));
    // utility poles frame the arena
    if (p.set === 'suburb' || p.set === 'farm' || p.set === 'city') [18, 702].forEach(function (x, k) { var pc = p.dark; rect(x - 6, 470 + k * 60, 12, 440, pc); rect(x - 46, 492 + k * 60, 92, 8, pc); [-1, 0, 1].forEach(function (i) { rect(x + i * 36 - 4, 480 + k * 60, 8, 13, pc); }); c.strokeStyle = pc; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 36, 484 + k * 60); c.quadraticCurveTo(360, 640, k ? 0 : 720, 500 + k * 20); c.stroke(); });
    var dk = c.createLinearGradient(0, 940, 0, bottom); dk.addColorStop(0, '#00000000'); dk.addColorStop(1, '#0c0618d0'); rect(0, 940, W, bottom - 940, dk);
    c = old; return cv;
  }

  // Platforms: legs first, then decks, so they overlap cleanly while the street rearranges.
  function legs(a, p) {
    var x = a.x, y = a.y, w = a.w, t = a.t, B = FLOOR, wall = p.wall, d = shade(p.wall, -0.35), l = shade(p.wall, 0.18);
    if (t === 'garage') { rect(x + 10, y + 12, w - 20, B - y - 8, INK); rect(x + 15, y + 18, w - 30, B - y - 16, wall); rect(x + 30, y + 38, w - 60, B - y - 36, d); for (var z = y + 48; z < B - 3; z += 17) rect(x + 34, z, w - 68, 2, l); for (var j = 0; j < 4; j++) { var cw = (w - 84) / 4; rect(x + 38 + j * (cw + 3), y + 50, cw, 12, INK); rect(x + 39 + j * (cw + 3), y + 51, cw - 2, 8, j % 3 ? p.win : wall); } }
    else if (t === 'tower') { [x + 22, x + w - 34].forEach(function (v) { rect(v, y + 16, 12, B - y - 16, INK); rect(v + 2, y + 16, 5, B - y - 16, l); }); line(x + 28, y + 90, x + w - 28, y + 210, 7, wall); line(x + w - 28, y + 90, x + 28, y + 210, 7, wall); rect(x + 16, y + 30, w - 32, 52, INK); for (var i = 0; i < 4; i++) { rect(x + 22 + i * (w - 42) / 4, y + 36, (w - 52) / 4, 38, wall); rect(x + 24 + i * (w - 42) / 4, y + 38, (w - 58) / 4, 5, p.win); } }
    else if (t === 'van') { var h = B - y; if (h > 120) { rect(x + w / 2 - 8, y + 100, 16, h, INK); h = 110; } rect(x + 3, y + 10, w - 6, h - 20, INK); rect(x + 7, y + 17, w - 14, h - 38, '#d8503f'); for (i = 0; i < 4; i++) { var e = (w - 35) / 4; rect(x + 13 + i * (e + 3), y + 21, e, h * 0.31, INK); rect(x + 15 + i * (e + 3), y + 22, e - 4, 4, p.win); } rect(x + 6, y + h * 0.62, w - 12, 5, p.trim); [x + 36, x + w - 36].forEach(function (v) { circ(v, y + h - 13, 16, INK); circ(v, y + h - 13, 7, p.trim); }); }
    else if (t === 'tree') { var m = x + w / 2; poly([m - 17, y + 20, m + 17, y + 20, m + 26, 1240, m - 26, 1240], INK); poly([m - 12, y + 20, m + 12, y + 20, m + 20, 1240, m - 20, 1240], wall); line(m, y + 110, x + w * 0.16, y + 24, 14, INK); line(m, y + 80, x + w * 0.84, y + 22, 14, INK); line(m, y + 110, x + w * 0.16, y + 24, 7, wall); line(m, y + 80, x + w * 0.84, y + 22, 7, wall); [[-0.44, 6, 30], [0.44, 8, 32], [-0.2, 34, 26], [0.24, 36, 24]].forEach(function (q) { circ(m + q[0] * w, y + q[1] + 12, q[2], p.near); circ(m + q[0] * w - 5, y + q[1] + 6, q[2] * 0.74, p.mid); }); }
    else if (t === 'deck') [x + 16, x + w - 26].forEach(function (v) { rect(v, y + 6, 10, B - y - 6, INK); rect(v + 2, y + 6, 4, B - y - 6, wall); });
    else if (t === 'tramp') { [x + 12, x + w - 20].forEach(function (v) { rect(v, y, 8, 60, INK); }); }
  }
  function deck(a, p, now) {
    var x = a.x, y = a.y, w = a.w, t = a.t, i, j;
    if (t === 'street') {
      var eg = c.createLinearGradient(0, y, 0, y + 190); eg.addColorStop(0, INK); eg.addColorStop(0.45, shade(p.road, -0.82).replace('rgb', 'rgba').replace(')', ',0.96)')); eg.addColorStop(1, 'rgba(11,8,20,0)'); c.fillStyle = eg; c.fillRect(x, y + 4, w, 186); rect(x + 4, y + 10, w - 8, 36, shade(p.road, -0.35)); rect(x + 4, y + 13, w - 8, 14, p.road); rect(x + 4, y + 54, w - 8, 3, shade(p.road, -0.5));
      for (j = x + 28; j < x + w - 50; j += 80) rect(j, y + 18, 34, 5, p.snow ? '#8fb0d0' : p.trim); rect(x, y + 1, w, 8, shade(p.trim, -0.35)); rect(x, y, w, p.snow ? 9 : 5, p.trim);
      [x, x + w - 56].forEach(function (z, k) { rect(z, y + 11, 56, 19, INK); c.save(); c.beginPath(); c.rect(z + 2, y + 13, 52, 15); c.clip(); for (j = -1; j < 4; j++) poly([z + 6 + j * 18, y + 29, z + 16 + j * 18, y + 12, z + 25 + j * 18, y + 12, z + 15 + j * 18, y + 29], GOLD); c.restore(); });
      var s1 = shade(p.road, -0.62), s2 = shade(p.road, -0.4); for (j = 0; j < w / 46; j++) { var sx = x + 14 + j * 46 + (j * 17) % 20, sy = y + 68 + (j * 37) % 62, sr = 7 + (j * 13) % 9; if (sx + sr * 2 > x + w) break; c.globalAlpha *= 1; poly([sx, sy + sr * 0.5, sx + sr * 0.6, sy - sr * 0.3, sx + sr * 1.7, sy - sr * 0.2, sx + sr * 2, sy + sr * 0.5, sx + sr * 1.2, sy + sr], s1); poly([sx + sr * 0.6, sy - sr * 0.3, sx + sr * 1.7, sy - sr * 0.2, sx + sr * 1.3, sy + sr * 0.15, sx + sr * 0.5, sy + sr * 0.2], s2); } return;
    }
    if (t === 'tramp') { var s = a.squish > 0 ? 14 * Math.sin(a.squish / 0.2 * Math.PI) : 0; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(x + 6, y + 6); c.quadraticCurveTo(x + w / 2, y + 6 + s * 2, x + w - 6, y + 6); c.stroke(); c.strokeStyle = '#6effc1'; c.lineWidth = 8; c.stroke(); for (i = 0; i < 3; i++) { var u = x + w / 2 + i * 26 - 26, v = y - 12 - 4 * Math.sin(now * 6 + i); poly([u - 9, v + 5, u, v - 3, u + 9, v + 5, u + 9, v, u, v - 9, u - 9, v], '#97ffdb'); } return; }
    rect(x - 4, y - 1, w + 8, 25, INK); rect(x, y, w, 14, shade(p.wall, 0.28)); rect(x, y, w, p.snow ? 9 : 5, p.trim); rect(x, y + 13, w, 6, shade(p.wall, -0.15)); for (i = x + 24; i < x + w - 3; i += 34) rect(i, y + 7, 3, 10, shade(p.wall, -0.25));
    if (t === 'wing') { [x + 14, x + w - 40].forEach(function (z) { rect(z, y + 22, 26, 6, p.trim); poly([z + 4, y + 28, z + 22, y + 28, z + 13, y + 44 + 5 * Math.sin(now * 20)], '#8ff0ff'); }); }
  }

  /* Mr. Sunshine is the clock. Ten rays; one goes out each second.
     left = seconds remaining 0..10, mood: grin | wide | blink | asleep */
  function sun(x, y, R, col, left, mood, now, night) {
    var i, on, a; c.save(); c.translate(x, y);
    for (i = 0; i < 4; i++) circ(0, 0, R + 10 + (3 - i) * 15, col + '20');
    for (i = 0; i < 10; i++) {
      a = (i + 0.5) * TAU / 10 - Math.PI / 2; on = left > 9 - i; var part = on ? 1 : 0, last = on && left <= 10 - i;
      c.save(); c.rotate(a); var L = on ? R * 0.52 + 4 * Math.sin(now * 5 + i) : R * 0.13; if (last) L *= 0.45 + 0.55 * (left - Math.floor(left) || 1);
      poly([-R * 0.2, -R - 7, 0, -R - 13 - L, R * 0.2, -R - 7], INK); poly([-R * 0.14, -R - 9, 0, -R - 8 - L, R * 0.14, -R - 9], on ? (left <= 3 ? '#ff5a3c' : '#ffe77f') : '#00000000'); c.restore();
    }
    circ(0, 0, R + 5, INK); circ(0, 0, R, '#fff6c8'); circ(0, 4, R - 5, left <= 3 && left > 0 ? shade(col, 0) : col);
    c.scale(R / 100, R / 100); var ek = mood === 'blink' ? 0.1 : mood === 'wide' ? 1.25 : 1, lx = Math.sin(now * 0.8) * 5;
    [-1, 1].forEach(function (k) { c.save(); c.translate(k * 31 + lx, -14); c.scale(1, ek); if (mood === 'asleep') { c.restore(); c.save(); c.strokeStyle = '#622239'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(k * 31, -16, 12, 0.2, Math.PI - 0.2); c.stroke(); } else { oval(0, 0, mood === 'wide' ? 13 : 10, mood === 'wide' ? 24 : 24, '#622239'); oval(-3, -9, 3.4, 7, '#fff'); } c.restore(); });
    if (mood === 'asleep') { c.beginPath(); c.arc(0, 32, 12, 0, TAU); c.fillStyle = '#752335'; c.fill(); }
    else { c.beginPath(); c.moveTo(-60, 14); c.quadraticCurveTo(-5, 52, 56, 12); c.bezierCurveTo(42, 78, -44, 80, -60, 14); c.fillStyle = '#752335'; c.fill(); c.save(); c.clip(); c.beginPath(); c.moveTo(-60, 12); c.quadraticCurveTo(-5, 52, 56, 10); c.lineTo(48, 32); c.quadraticCurveTo(-5, 66, -50, 32); c.fillStyle = '#fffbe0'; c.fill(); for (i = -4; i <= 4; i++) line(-2 + 12 * i, 16, -2 + 11 * i, 62, 1.6, '#923e39'); c.restore(); }
    c.restore();
  }

  function bus(x, dir) { c.save(); c.translate(x, FLOOR); c.scale(dir, 1); rect(-152, -118, 304, 104, INK); rect(-146, -112, 292, 92, '#ffc21f'); rect(-146, -56, 292, 7, INK); for (var i = 0; i < 6; i++) { rect(-136 + i * 41, -102, 34, 34, INK); rect(-133 + i * 41, -99, 28, 28, '#bfeaff'); circ(-119 + i * 41, -80, 9, ['#f0b088', '#8a5a3c', '#d89068'][i % 3]); } rect(112, -102, 32, 42, INK); rect(115, -99, 27, 36, '#dff6ff'); rect(140, -44, 14, 16, '#fff6c0'); rect(148, -24, 12, 10, INK);[-92, 92].forEach(function (v) { circ(v, -14, 22, INK); circ(v, -14, 9, '#cfc5d8'); }); c.restore(); }

  var api = { INK: INK, CREAM: CREAM, GOLD: GOLD, P: P, use: use, rect: rect, poly: poly, circ: circ, oval: oval, dusk: dusk, line: line, rr: rr, star: star, shade: shade, text: text, fw: fw, body: body, scene: scene, ready: ready, prep: prep, legs: legs, deck: deck, sun: sun, bus: bus }; return api;
})();
