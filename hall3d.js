/* hall3d.js: a turnable 3D view of the Living Faith Church Owerri main auditorium.
 * No library: it draws every chair on a canvas. Plan units are the pixels of the seating plan divided by 10.
 * Use: var v = HallView.create(canvas, { info: function (name) { return {...}; }, onPick: function (name) {} });
 *   info(name) -> { color: '#hex' (floor tint), chair: '#hex' (chairs), fill: 0..1 or null, glow: bool, dim: bool, sub: 'text under the name' }
 */
(function () {
  'use strict';
  // name, x1, y1, x2, y2 (plan px), rows, total seats, options
  var B = [];
  function add(n, x1, y1, x2, y2, rows, total, o) { B.push({ name: n, x1: x1 / 10, y1: y1 / 10, x2: x2 / 10, y2: y2 / 10, rows: rows, total: total, o: o || {} }); }
  // Honour (pastors): rows run left to right
  add('Honour 1', 1081, 150, 1531, 275, 8, 48, { rowsAlongX: true, face: 'left' });
  add('Honour 2', 1077, 302, 1531, 441, 8, 48, { rowsAlongX: true, face: 'left' });
  add('Honour 3', 1116, 463, 1529, 603, 7, 35, { rowsAlongX: true, face: 'left' });
  // Choir (Glory side)
  add('Choir 1', 112, 147, 402, 270, 4, 32, { rowsAlongX: true, face: 'right' });
  add('Choir 2', 110, 297, 402, 413, 4, 24, { rowsAlongX: true, face: 'right' });
  add('Choir 3', 108, 435, 400, 597, 3, 33, { rowsAlongX: true, face: 'right' });
  // first three rows of the main floor
  var colsA = [[68, 228], [262, 368], [398, 640], [671, 960], [997, 1188], [1222, 1338], [1376, 1525]];
  var colsB = [[68, 225], [260, 366], [397, 638], [669, 955], [993, 1185], [1218, 1334], [1371, 1521]];
  var colsC = [[68, 222], [258, 363], [395, 638], [668, 955], [991, 1181], [1214, 1330], [1370, 1520]];
  var yA = [680, 910], yB = [935, 1135], yC = [1157, 1256];
  // Grace: right four columns (door side first); Blessing: left three, counted from the middle outward
  var gA = ['Grace 3', 'Grace 2', 'Grace 1b', 'Grace 1a'], gB = ['Grace 6', 'Grace 5', 'Grace 4b', 'Grace 4a'], gC = ['Grace 9', 'Grace 8', 'Grace 7b', 'Grace 7a'];
  var tA = [58, 84, 42, 56], tB = [72, 72, 36, 48], tC = [36, 36, 21, 21];
  for (var i = 0; i < 4; i++) {
    var c = 3 + i;
    add(gA[i], colsA[c][0], yA[0], colsA[c][1], yA[1], 7, tA[i], i === 0 ? { cam: true } : {});
    add(gB[i], colsB[c][0], yB[0], colsB[c][1], yB[1], 6, tB[i]);
    add(gC[i], colsC[c][0], yC[0], colsC[c][1], yC[1], 3, tC[i]);
  }
  var bA = ['Blessing 1', 'Blessing 2a', 'Blessing 2b'], bB = ['Blessing 3', 'Blessing 4a', 'Blessing 4b'], bC = ['Blessing 5', 'Blessing 6a', 'Blessing 6b'];
  var uA = [91, 35, 49], uB = [72, 30, 42], uC = [36, 21, 21];
  for (i = 0; i < 3; i++) {
    var d = 2 - i;
    add(bA[i], colsA[d][0], yA[0], colsA[d][1], yA[1], 7, uA[i]);
    add(bB[i], colsB[d][0], yB[0], colsB[d][1], yB[1], 6, uB[i]);
    add(bC[i], colsC[d][0], yC[0], colsC[d][1], yC[1], 3, uC[i]);
  }
  // lower rows
  var cD = [[62, 362], [391, 633], [664, 953], [989, 1180], [1212, 1518]], yD = [1290, 1517];
  var cE = [[96, 356], [387, 630], [660, 951], [988, 1180], [1212, 1478]], yE = [1545, 1707];
  var cF = [[89, 351], [382, 628], [656, 950], [987, 1180], [1212, 1478]], yF = [1738, 1965];
  var cG = [[85, 346], [376, 624], [654, 947], [984, 1178], [1210, 1476]], yG = [1998, 2195];
  add('Peace 2', cD[0][0], yD[0], cD[0][1], yD[1], 8, 106, { notch: 'bl' });
  add('Peace 1', cD[1][0], yD[0], cD[1][1], yD[1], 7, 91);
  add('Victory 3', cD[2][0], yD[0], cD[2][1], yD[1], 7, 77);
  add('Victory 2', cD[3][0], yD[0], cD[3][1], yD[1], 7, 77);
  add('Victory 1', cD[4][0], yD[0], cD[4][1], yD[1], 7, 93, { notch: 'br' });
  add('Peace 4', cE[0][0], yE[0], cE[0][1], yE[1], 5, 55);
  add('Peace 3', cE[1][0], yE[0], cE[1][1], yE[1], 5, 65);
  add('Victory 6', cE[2][0], yE[0], cE[2][1], yE[1], 5, 55);
  add('Victory 5', cE[3][0], yE[0], cE[3][1], yE[1], 5, 55);
  add('Victory 4', cE[4][0], yE[0], cE[4][1], yE[1], 5, 55);
  add('Mercy 2', cF[0][0], yF[0], cF[0][1], yF[1], 7, 77);
  add('Mercy 1', cF[1][0], yF[0], cF[1][1], yF[1], 7, 91);
  add('Favour 3', cF[2][0], yF[0], cF[2][1], yF[1], 7, 77);
  add('Favour 2', cF[3][0], yF[0], cF[3][1], yF[1], 7, 77);
  add('Favour 1', cF[4][0], yF[0], cF[4][1], yF[1], 7, 84);
  add('Mercy 4', cG[0][0], yG[0], cG[0][1], yG[1], 6, 66);
  add('Mercy 3', cG[1][0], yG[0], cG[1][1], yG[1], 6, 78);
  add('Favour 6', cG[2][0], yG[0], cG[2][1], yG[1], 6, 66);
  add('Favour 5', cG[3][0], yG[0], cG[3][1], yG[1], 6, 66);
  add('Favour 4', cG[4][0], yG[0], cG[4][1], yG[1], 6, 72);

  // chairs for every block
  var CHAIRS = [];     // {b: index, x, y, w, h}
  B.forEach(function (b, bi) {
    var W = b.x2 - b.x1, H = b.y2 - b.y1, R = b.rows, T = b.total;
    var seats = Math.ceil(T / R), alongX = !b.o.rowsAlongX;
    var cols = alongX ? seats : R, rws = alongX ? R : seats;
    var cw = W / cols, ch = H / rws;
    b.cells = [];
    for (var r = 0; r < R; r++) for (var s = 0; s < seats; s++) b.cells.push([r, s]);
    // remove the extra seats (notches, the camera platform)
    var drop = b.cells.length - T;
    if (b.o.cam) {
      b.cells = b.cells.filter(function (c) { return !(c[0] >= 2 && c[0] <= 5 && c[1] >= 3 && c[1] <= 7); });
      drop = b.cells.length - T; if (drop < 0) drop = 0;
    }
    if (drop > 0) {
      var last = R - 1, rm = 0;
      var rowCells = b.cells.filter(function (c) { return c[0] === last; });
      var order = b.o.notch === 'br' ? rowCells.slice().reverse() : rowCells;
      var kill = {};
      order.slice(0, drop).forEach(function (c) { kill[c[1]] = 1; });
      b.cells = b.cells.filter(function (c) { return !(c[0] === last && kill[c[1]]); });
    }
    b.cw = cw; b.ch = ch; b.alongX = alongX;
    b.cells.forEach(function (c) {
      var r2 = c[0], s2 = c[1];
      var x = alongX ? b.x1 + (s2 + 0.5) * cw : b.x1 + (r2 + 0.5) * cw;
      var y = alongX ? b.y1 + (r2 + 0.5) * ch : b.y1 + (s2 + 0.5) * ch;
      CHAIRS.push({ b: bi, x: x, y: y, w: Math.min(cw * 0.72, 1.7), h: Math.min(ch * 0.62, 2.1), face: b.o.face || 'front' });
    });
  });
  var MAXX = 160, MAXY = 232, CX = 80, CY = 116;
  var NAMES = {};
  B.forEach(function (b, i) { NAMES[b.name] = i; });

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var st = { yaw: 0, pitch: 58 * Math.PI / 180, zoom: 1, panX: 0, panY: 0, W: 0, H: 0, dpr: 1, raf: 0, t0: Date.now() };
    var infoCache = {};
    function info(name) { return infoCache[name] || {}; }
    function refreshInfo() { infoCache = {}; if (opts.info) B.forEach(function (b) { infoCache[b.name] = opts.info(b.name) || {}; }); }
    function proj(x, y, z) {
      var dx = x - CX, dy = y - CY, cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      var rx = dx * cy - dy * sy, ry = dx * sy + dy * cy;
      var depth = ry * sp + z * cp;
      var k = 1 / (1 - depth * 0.0016);
      return { x: st.W / 2 + st.panX + rx * st.S * k, y: st.H / 2 + st.panY + (ry * cp - z * sp) * st.S * k, d: depth };
    }
    function fit() {
      st.S = 1;
      var pts = [[0, 0], [MAXX, 0], [MAXX, MAXY], [0, MAXY]].map(function (p) { return proj(p[0], p[1], 0); });
      var x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9;
      pts.forEach(function (p) { x1 = Math.min(x1, p.x); x2 = Math.max(x2, p.x); y1 = Math.min(y1, p.y); y2 = Math.max(y2, p.y); });
      var bw = x2 - x1, bh = y2 - y1 + 14;
      st.S = Math.min(st.W * 0.97 / bw, st.H * 0.97 / bh) * st.zoom;
    }
    function resize() {
      var r = canvas.getBoundingClientRect();
      st.dpr = Math.min(2, window.devicePixelRatio || 1);
      st.W = Math.max(50, r.width); st.H = Math.max(50, r.height);
      canvas.width = Math.round(st.W * st.dpr); canvas.height = Math.round(st.H * st.dpr);
      draw();
    }
    function poly(pts, fill, stroke, lw) {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
    }
    function box(x1, y1, x2, y2, z0, z1, top, side) {   // simple raised slab
      var P = function (x, y, z) { return proj(x, y, z); };
      var faces = [
        { pts: [P(x1, y2, z0), P(x2, y2, z0), P(x2, y2, z1), P(x1, y2, z1)], c: side },
        { pts: [P(x2, y1, z0), P(x2, y2, z0), P(x2, y2, z1), P(x2, y1, z1)], c: side },
        { pts: [P(x1, y1, z0), P(x1, y2, z0), P(x1, y2, z1), P(x1, y1, z1)], c: side },
        { pts: [P(x1, y1, z0), P(x2, y1, z0), P(x2, y1, z1), P(x1, y1, z1)], c: side },
        { pts: [P(x1, y1, z1), P(x2, y1, z1), P(x2, y2, z1), P(x1, y2, z1)], c: top }];
      faces.sort(function (a, b) { return (a.pts[0].d + a.pts[2].d) - (b.pts[0].d + b.pts[2].d); });
      faces.forEach(function (f) { poly(f.pts, f.c, '#0003', 0.5); });
    }
    function shade(hex, f) {
      var m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
      var n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f)));
      return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    function draw() {
      if (!st.W) return;
      fit();
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, st.W, st.H);
      var bg = ctx.createLinearGradient(0, 0, 0, st.H); bg.addColorStop(0, '#e8edf5'); bg.addColorStop(1, '#f8fafc');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, st.W, st.H);
      var P = proj;
      // hall floor and walls
      poly([P(3.8, 8.5, 0), P(156, 8.5, 0), P(156, 228, 0), P(3.8, 228, 0)], '#fdfcf8', '#475569', 2);
      // open floor in front of the altar (altar call space)
      poly([P(60, 44, 0), P(98, 44, 0), P(98, 66, 0), P(60, 66, 0)], '#f1ead2', null);
      // altar and steps
      var alt = '#d6d3c8', alts = '#a8a396';
      box(64, 54, 93, 62, 0, 1.2, alt, alts); box(67, 46, 90, 54, 0, 0.6, alt, alts);
      box(51, 24, 99, 34, 0, 0.9, alt, alts); box(55, 18, 95, 30, 0, 1.8, alt, alts);
      box(61, 12, 93, 44, 0, 3.2, '#e7e4d9', alts);
      // instrumentals, studios
      box(26.8, 9, 54.2, 11.8, 0, 1.4, '#cbd5e1', '#94a3b8');
      box(55.1, 222.8, 65.1, 225.7, 0, 5, '#cbd5e1', '#94a3b8'); box(94.5, 223.2, 105.8, 226.2, 0, 5, '#cbd5e1', '#94a3b8');
      // floor plates
      B.forEach(function (b) {
        var inf = info(b.name), col = inf.color || '#e2e8f0';
        poly([P(b.x1, b.y1, 0), P(b.x2, b.y1, 0), P(b.x2, b.y2, 0), P(b.x1, b.y2, 0)], inf.dim ? '#eef0f3' : col, inf.glow ? '#1d4ed8' : '#94a3b8', inf.glow ? 3 : 0.8);
      });
      // camera platform
      var cam = B[NAMES['Grace 3']];
      var cx1 = cam.x1 + 3 * cam.cw, cx2 = cam.x1 + 8 * cam.cw, cy1 = cam.y1 + 2 * cam.ch, cy2 = cam.y1 + 6 * cam.ch;
      box(cx1, cy1, cx2, cy2, 0, 2.2, '#cbd5e1', '#94a3b8');
      // chairs, sorted far to near
      var arr = new Array(CHAIRS.length), n = 0;
      var cp = Math.cos(st.pitch), sp = Math.sin(st.pitch), cyw = Math.cos(st.yaw), syw = Math.sin(st.yaw);
      for (var i = 0; i < CHAIRS.length; i++) {
        var ch = CHAIRS[i], dx = ch.x - CX, dy = ch.y - CY;
        arr[n++] = { c: ch, d: (dx * syw + dy * cyw) * sp };
      }
      arr.sort(function (a, b) { return a.d - b.d; });
      var pulse = 0.5 + 0.5 * Math.sin((Date.now() - st.t0) / 300);
      arr.forEach(function (o) {
        var c = o.c, b = B[c.b], inf = info(b.name);
        var base = inf.chair || '#64748b';
        if (inf.dim) base = '#cbd5e1';
        var lift = inf.glow ? 0.5 * pulse : 0;
        var x1 = c.x - c.w / 2, x2 = c.x + c.w / 2, y1 = c.y - c.h / 2, y2 = c.y + c.h / 2;
        var zs = 0.9 + lift;
        // seat (top) and backrest (toward the back, away from the altar)
        poly([P(x1, y1, zs), P(x2, y1, zs), P(x2, y2, zs), P(x1, y2, zs)], base, null);
        if (c.face === 'left') {
          poly([P(x2, y1, zs), P(x2, y2, zs), P(x2, y2, zs + 1.5), P(x2, y1, zs + 1.5)], shade(base, 0.72), null);
          poly([P(x1, y1, 0), P(x1, y2, 0), P(x1, y2, zs), P(x1, y1, zs)], shade(base, 0.6), null);
        } else if (c.face === 'right') {
          poly([P(x1, y1, zs), P(x1, y2, zs), P(x1, y2, zs + 1.5), P(x1, y1, zs + 1.5)], shade(base, 0.72), null);
          poly([P(x2, y1, 0), P(x2, y2, 0), P(x2, y2, zs), P(x2, y1, zs)], shade(base, 0.6), null);
        } else {
          poly([P(x1, y2, zs), P(x2, y2, zs), P(x2, y2, zs + 1.5), P(x1, y2, zs + 1.5)], shade(base, 0.72), null);
          poly([P(x1, y1, 0), P(x2, y1, 0), P(x2, y1, zs), P(x1, y1, zs)], shade(base, 0.6), null);
        }
      });
      // doors
      var door = '#16a34a';
      [[2.5, 66, 2.5, 70], [2.5, 124, 2.5, 140], [2.5, 175, 2.5, 190], [157, 14, 157, 33], [157, 66, 157, 90], [157, 125, 157, 145], [157, 174, 157, 190], [70, 229, 92, 229]].forEach(function (d) {
        var a = P(d[0], d[1], 0), b2 = P(d[2], d[3], 0);
        ctx.strokeStyle = door; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      });
      // labels
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      function label(text, x, y, z, size, color, bold) {
        var p = P(x, y, z); ctx.font = (bold ? 'bold ' : '') + size + 'px Arial, sans-serif';
        ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(text, p.x, p.y);
        ctx.fillStyle = color || '#0f172a'; ctx.fillText(text, p.x, p.y);
      }
      var fs = Math.max(7, Math.min(14, st.S * 1.55));
      label('ALTAR', 77, 36, 3.6, fs + 2, '#475569', true);
      label('Altar call space', 79, 55, 0.2, fs, '#92400e', false);
      label('Instruments', 40.5, 10.4, 1.5, fs - 1, '#475569', false);
      label('CAM', 87, 97, 2.6, fs - 1, '#475569', false);
      label('FAITH', 80, 231, 0, fs + 1, '#166534', true);
      label('Studio', 60, 224, 5.2, fs - 2, '#475569', false); label('Studio', 100, 224.5, 5.2, fs - 2, '#475569', false);
      [['HONOUR', 154, 25], ['GRACE', 154, 82], ['VICTORY', 154, 135], ['FAVOUR', 154, 183], ['BLESSING', 6.5, 76], ['PEACE', 6.5, 134], ['MERCY', 6.5, 183], ['CHOIR', 6.5, 30]].forEach(function (t) {
        label(t[0], t[1], t[2], 0.3, Math.max(7, fs - 3), '#166534', true);
      });
      var showAll = st.S > 3.2;
      B.forEach(function (b) {
        var inf = info(b.name), p = P((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, 2.8);
        var wpx = Math.abs(b.x2 - b.x1) * st.S;
        var nm = b.name;
        if (!inf.glow && wpx < 30 && !showAll) { if (wpx < 13) return; nm = nm.split(' ').pop(); }
        label(nm, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2 - (inf.sub ? 1.3 : 0), 2.8, fs, inf.glow ? '#1d4ed8' : '#0f172a', !!inf.glow);
        if (inf.sub && (wpx > 40 || showAll)) label(inf.sub, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2 + 2.2, 2.8, Math.max(7, fs - 2), '#334155', false);
      });
    }
    function loop() { if (st.stop) return; draw(); st.raf = requestAnimationFrame(loop); }
    // controls
    var ptrs = {}, lastD = 0, lastMid = null, moved = 0, startT = 0;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId);
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY, type: e.pointerType };
      moved = 0; startT = Date.now(); lastD = 0; lastMid = null;
    });
    canvas.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId]; if (!p) return;
      var ids = Object.keys(ptrs);
      if (ids.length === 2) {
        var o = ptrs[ids[0] === String(e.pointerId) ? ids[1] : ids[0]];
        var oldMid = lastMid || { x: (p.x + o.x) / 2, y: (p.y + o.y) / 2 };
        p.x = e.clientX; p.y = e.clientY;
        var d = Math.hypot(p.x - o.x, p.y - o.y);
        if (lastD) st.zoom = Math.max(0.7, Math.min(6, st.zoom * d / lastD));
        var mid = { x: (p.x + o.x) / 2, y: (p.y + o.y) / 2 };
        st.panX += mid.x - oldMid.x; st.panY += mid.y - oldMid.y;
        lastD = d; lastMid = mid; moved = 99; return;
      }
      var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      // On touch screens, a one-finger drag pans once the hall is enlarged;
      // at the overview it remains a rotate gesture. Desktop keeps modifier/right-drag pan.
      if ((p.type === 'touch' || p.type === 'pen') && st.zoom > 1.08 || e.shiftKey || st.zoom > 1.5 && e.buttons === 2) { st.panX += dx; st.panY += dy; }
      else { st.yaw += dx * 0.008; st.pitch = Math.max(0, Math.min(80 * Math.PI / 180, st.pitch + dy * 0.006)); }
    });
    function up(e) {
      var p = ptrs[e.pointerId]; delete ptrs[e.pointerId]; lastD = 0;
      lastMid = null;
      if (p && moved < 8 && Date.now() - startT < 500) pick(e.clientX, e.clientY);
    }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); st.zoom = Math.max(0.7, Math.min(6, st.zoom * (e.deltaY < 0 ? 1.12 : 0.89))); }, { passive: false });
    function inPoly(pt, pts) {
      var c = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        if (((pts[i].y > pt.y) !== (pts[j].y > pt.y)) && (pt.x < (pts[j].x - pts[i].x) * (pt.y - pts[i].y) / (pts[j].y - pts[i].y) + pts[i].x)) c = !c;
      }
      return c;
    }
    function pick(cx, cy) {
      var r = canvas.getBoundingClientRect(), pt = { x: cx - r.left, y: cy - r.top }, hit = null, best = -1e9;
      B.forEach(function (b) {
        var pts = [proj(b.x1, b.y1, 1.5), proj(b.x2, b.y1, 1.5), proj(b.x2, b.y2, 1.5), proj(b.x1, b.y2, 1.5)];
        if (inPoly(pt, pts)) { var d = pts[0].d + pts[2].d; if (d > best) { best = d; hit = b.name; } }
      });
      if (hit && opts.onPick) opts.onPick(hit);
    }
    var ro = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas); else window.addEventListener('resize', resize);
    var api = {
      refresh: function () { refreshInfo(); draw(); },
      view: function (mode) {
        if (mode === 'top') { st.yaw = 0; st.pitch = 0; } else if (mode === 'low') { st.yaw = 0; st.pitch = 28 * Math.PI / 180; } else { st.yaw = 0; st.pitch = 58 * Math.PI / 180; }
        st.zoom = 1; st.panX = 0; st.panY = 0;
      },
      turn: function (deg) { st.yaw += deg * Math.PI / 180; },
      zoomBy: function (f) { st.zoom = Math.max(0.7, Math.min(6, st.zoom * f)); },
      start: function () { st.stop = false; resize(); refreshInfo(); cancelAnimationFrame(st.raf); loop(); },
      stop: function () { st.stop = true; cancelAnimationFrame(st.raf); },
      names: function () { return B.map(function (b) { return b.name; }); },
      block: function (n) { var b = B[NAMES[n]]; return b ? { rows: b.rows, total: b.total } : null; },
      focus: function (name) {
        var b = B[NAMES[name]]; if (!b) return;
        st.zoom = 2.2; st.panX = 0; st.panY = 0;
        var m = proj((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, 0);
        st.panX = st.W / 2 - m.x; st.panY = st.H / 2 - m.y;
      }
    };
    return api;
  }

  // ---------- ready-made full screen viewer ----------
  function openOverlay(o) {
    var d = document.createElement('div');
    d.id = 'hallOv';
    d.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:3500;background:#f1f5f9;display:flex;flex-direction:column;font-family:Arial,sans-serif;color:#111';
    d.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:8px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);align-items:center">' +
      '<b style="flex:1 1 100%;font-size:16px" id="hvT"></b>' +
      '<button data-a="angle">Angle</button><button data-a="top">Top</button><button data-a="low">Low</button>' +
      '<button data-a="l">&#8634;</button><button data-a="r">&#8635;</button><button data-a="in">+</button><button data-a="out">&minus;</button>' +
      (o.modes ? o.modes.map(function (m) { return '<button data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') : '') +
      '<button data-a="close" style="margin-left:auto;background:#c5221f;color:#fff">Close</button></div>' +
      '<div id="hvL" style="font-size:12px;padding:4px 8px;background:#fff;border-bottom:1px solid #e5e7eb"></div>' +
      '<canvas style="flex:1 1 auto;width:100%;min-height:0"></canvas>' +
      '<div id="hvS" style="background:#fff;padding:10px 12px;border-top:1px solid #e5e7eb;font-size:15px;min-height:20px"></div>';
    var css = document.createElement('style');
    css.textContent = '#hallOv button{font-size:15px;border:0;border-radius:8px;padding:8px 11px;background:#e5e7eb;color:#111}#hallOv button.on{background:#1a73e8;color:#fff}';
    d.appendChild(css); document.body.appendChild(d);
    var c = d.querySelector('canvas'), v;
    d.querySelector('#hvT').textContent = o.title || 'Hall view';
    function legend() {
      d.querySelector('#hvL').innerHTML = (o.legend ? o.legend() : '') +
        '<span style="display:block;margin-top:4px;color:#475569">Touch: drag to rotate; pinch to zoom and move; after zooming, drag with one finger to pan. Tap a section for details.</span>';
    }
    function sheet(h) { d.querySelector('#hvS').innerHTML = h || ''; }
    v = create(c, { info: o.info, onPick: function (n) { if (o.onPick) o.onPick(n, sheet, close); } });
    function close() { v.stop(); d.remove(); if (o.onClose) o.onClose(); }
    d.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'), m = e.target.getAttribute && e.target.getAttribute('data-m');
      if (m) { if (o.onMode) o.onMode(m); d.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); v.refresh(); legend(); return; }
      if (!a) return;
      if (a === 'close') close(); else if (a === 'l') v.turn(-30); else if (a === 'r') v.turn(30); else if (a === 'in') v.zoomBy(1.3); else if (a === 'out') v.zoomBy(0.77); else v.view(a);
    });
    v.start(); legend();
    if (o.modes && o.mode) d.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === o.mode); });
    if (o.focus) setTimeout(function () { v.focus(o.focus); }, 50);
    return { view: v, sheet: sheet, close: close, refresh: function () { v.refresh(); legend(); } };
  }

  window.HallView = { create: create, openOverlay: openOverlay, blocks: B.map(function (b) { return { name: b.name, rows: b.rows, total: b.total }; }) };
})();
