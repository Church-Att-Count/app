/* hall3d.js: a turnable 3D view of the Winners Chapel Owerri main auditorium.
 * No library: it draws every chair on a canvas. Plan units are the pixels of the seating plan divided by 10.
 * Use: var v = HallView.create(canvas, { info: function (name) { return {...}; }, onPick: function (name) {} });
 *   info(name) -> { color: '#hex' (floor tint), chair: '#hex' (chairs), fill: 0..1 or null, glow: bool, dim: bool, sub: 'text under the name' }
 */
(function () {
  'use strict';
  // name, x1, y1, x2, y2 (plan px), rows, total seats, options
  var B = [];
  function add(n, x1, y1, x2, y2, rows, total, o) { B.push({ name: n, x1: x1 / 10, y1: y1 / 10, x2: x2 / 10, y2: y2 / 10, rows: rows, total: total, o: o || {} }); }
  // Honour (pastors) sit on the right of the altar and face left toward it; the Choir sits on the left and faces right toward it.
  add('Honour 1', 1081, 150, 1531, 275, 8, 40, { rowsAlongX: true, face: 'L' });
  add('Honour 2', 1077, 302, 1531, 441, 8, 40, { rowsAlongX: true, face: 'L' });
  add('Honour 3', 1116, 463, 1529, 603, 7, 42, { rowsAlongX: true, face: 'L' });
  add('Choir 1', 112, 147, 402, 270, 7, 35, { rowsAlongX: true, face: 'R' });
  add('Choir 2', 110, 297, 402, 413, 6, 24, { rowsAlongX: true, face: 'R' });
  add('Choir 3', 108, 435, 400, 597, 6, 36, { rowsAlongX: true, face: 'R' });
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
  // the two studio galleries above the Faith door: raised cubicles reached by a few steps (no chairs are drawn)
  add('Studio 1', 540, 2215, 660, 2265, 1, 0, { gallery: true });
  add('Studio 2', 940, 2215, 1060, 2265, 1, 0, { gallery: true });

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
      CHAIRS.push(b.o.face ? { b: bi, x: x, y: y, f: b.o.face, w: Math.min(cw * 0.62, 2.1), h: Math.min(ch * 0.72, 1.7) } : { b: bi, x: x, y: y, w: Math.min(cw * 0.72, 1.7), h: Math.min(ch * 0.62, 2.1) });
    });
  });

  // ---------- walkway navigation: a grid over the floor; chairs, stage and walls block it; the person follows the aisles ----------
  var NG = 0.5, NW = 320, NH = 468, NAV = null;
  function paintTo(arr, x1, y1, x2, y2, v, from) {     // set cells to v, or copy them from another grid (from) to undo a block
    var a = Math.max(0, Math.floor(x1 / NG)), b = Math.min(NW - 1, Math.ceil(x2 / NG)), c = Math.max(0, Math.floor(y1 / NG)), d = Math.min(NH - 1, Math.ceil(y2 / NG));
    for (var j = c; j <= d; j++) for (var i = a; i <= b; i++) arr[j * NW + i] = from ? from[j * NW + i] : v;
  }
  function buildNav() {
    var hard = new Uint8Array(NW * NH), soft = new Uint8Array(NW * NH);
    var paint = paintTo;
    var rects = B.map(function (b) { return [b.x1, b.y1, b.x2, b.y2]; });
    rects.push([51, 8, 99, 44]);
    rects.forEach(function (r) { paint(soft, r[0] - 1.0, r[1] - 1.0, r[2] + 1.0, r[3] + 1.0, 1); });
    rects.forEach(function (r) { paint(hard, r[0] - 0.3, r[1] - 0.3, r[2] + 0.3, r[3] + 0.3, 1); });
    // nobody walks in the narrow aisle between the a and b halves of a cluster (for example Blessing 2a and 2b)
    B.forEach(function (l) {
      var m = /^(.* \d+)a$/.exec(l.name); if (!m) return;
      var r = B[NAMES[m[1] + 'b']]; if (!r) return;
      var gx1 = Math.min(l.x2, r.x2), gx2 = Math.max(l.x1, r.x1), lo = Math.max(l.y1, r.y1), hi = Math.min(l.y2, r.y2);
      if (l.x1 > r.x2) { gx1 = r.x2; gx2 = l.x1; } else if (r.x1 > l.x2) { gx1 = l.x2; gx2 = r.x1; } else return;
      paint(hard, gx1 - 0.4, lo - 0.4, gx2 + 0.4, hi + 0.4, 1); paint(soft, gx1 - 0.4, lo - 0.4, gx2 + 0.4, hi + 0.4, 1);
    });
    paint(hard, 0, 0, 4.5, 233, 1); paint(hard, 155.5, 0, 160, 233, 1); paint(hard, 0, 0, 160, 9, 1); paint(hard, 0, 227.5, 160, 233, 1);
    var h2 = new Uint8Array(hard), h3 = new Uint8Array(hard);       // keep-out grids: nobody walks along the front of the altar when going to Honour or the Choir
    paint(h2, 46, 8, 104, 68, 1); paint(h3, 46, 8, 104, 64, 1);
    var pref = new Uint8Array(NW * NH); paintTo(pref, 4.5, 91, 155.5, 93.8, 1);     // the aisle behind the first row (G1a ... B2b, behind the camera stand)
    return { hard: hard, soft: soft, h2: h2, h3: h3, pref: pref };
  }
  function navCell(x, y) { return { i: Math.max(0, Math.min(NW - 1, Math.round(x / NG))), j: Math.max(0, Math.min(NH - 1, Math.round(y / NG))) }; }
  function navFree(x, y, H) {                       // nearest walkable cell to a point
    var c = navCell(x, y), best = null, bd = 1e9;
    for (var r = 0; r < 30 && !best; r++) {
      for (var dj = -r; dj <= r; dj++) for (var di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        var i = c.i + di, j = c.j + dj; if (i < 0 || j < 0 || i >= NW || j >= NH || H[j * NW + i]) continue;
        var d = di * di + dj * dj + (NAV.soft[j * NW + i] ? 6 : 0); if (d < bd) { bd = d; best = { i: i, j: j }; }
      }
    }
    return best || c;
  }
  function clearLine(ax, ay, bx, by, H) {
    var L = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)), n = Math.max(1, Math.ceil(L / 0.25));
    for (var k = 0; k <= n; k++) {
      var c = navCell(ax + (bx - ax) * k / n, ay + (by - ay) * k / n), q = c.j * NW + c.i;
      if (H[q] || NAV.soft[q]) return false;
    }
    return true;
  }
  function route(x1, y1, x2, y2, avoid, names) {        // returns a list of [x, y] along the walkways
    if (!NAV) NAV = buildNav();
    var H = NAV.hard;
    if (avoid) {
      var base = (x1 > 46 && x1 < 104 && y1 >= 64 && y1 < 68.5) ? NAV.h3 : NAV.h2;
      H = new Uint8Array(base);
      paintTo(H, 104.2, 14, 111.2, 61.5, 1); paintTo(H, 40.3, 14, 46, 61.5, 1);          // the fronts of Honour and Choir: nobody travels along them
      (names || []).forEach(function (n) {                                                // ...except in front of the cluster being left or reached, entered from the gaps behind
        var b = B[NAMES[n]]; if (!b || !isHC(n)) return;
        var fam = B.filter(function (q) { return q.name.charAt(0) === b.name.charAt(0) && isHC(q.name); }).sort(function (u, v2) { return u.y1 - v2.y1; }), k = fam.indexOf(b);
        var lo = k > 0 ? fam[k - 1].y2 : b.y1, hi = k < fam.length - 1 ? fam[k + 1].y1 : b.y2;
        if (b.o.face === 'L') paintTo(H, 104.2, lo, 111.2, hi, 0, base); else paintTo(H, 40.3, lo, 46, hi, 0, base);
      });
    }
    var seen = (names || []).indexOf('Grace 3') >= 0;
    if (!seen) { H = new Uint8Array(H); paintTo(H, 62, 44, 99.3, 68.4, 1); }        // nobody walks along the front of Grace 3, except to or from Grace 3
    var prefOn = avoid || (!seen && y1 < 70 && y2 < 70);        // between first-row clusters, use the aisle behind them
    var s = navFree(x1, y1, H), g = navFree(x2, y2, H), N = NW * NH;
    var gs = new Float32Array(N).fill(1e9), par = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    var heap = [], push = function (f, q) { heap.push([f, q]); var i = heap.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; var t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } };
    var pop = function () { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } } return top; };
    var sq = s.j * NW + s.i, gq = g.j * NW + g.i; gs[sq] = 0; push(0, sq);
    var h = function (i, j) { var dx = Math.abs(i - g.i), dy = Math.abs(j - g.j); return (dx + dy) + (1.414 - 2) * Math.min(dx, dy); };
    var found = false;
    while (heap.length) {
      var cur = pop()[1]; if (done[cur]) continue; done[cur] = 1; if (cur === gq) { found = true; break; }
      var ci = cur % NW, cj = (cur / NW) | 0;
      for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) {
        if (!di && !dj) continue; var ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= NW || nj >= NH) continue;
        var nq = nj * NW + ni; if (H[nq] || done[nq]) continue;
        if (di && dj && (H[cj * NW + ni] || H[nj * NW + ci])) continue;   // no squeezing diagonally between chairs
        var cost = (di && dj ? 1.414 : 1) * (prefOn && NAV.pref[nq] ? 0.4 : (NAV.soft[nq] ? 4 : 1)), ng = gs[cur] + cost;
        if (ng < gs[nq]) { gs[nq] = ng; par[nq] = cur; push(ng + h(ni, nj), nq); }
      }
    }
    if (!found) return [[x1, y1], [x2, y2]];
    var pts = [], q = gq; while (q !== -1) { pts.push([(q % NW) * NG, ((q / NW) | 0) * NG]); q = par[q]; }
    pts.reverse(); pts[0] = [x1, y1]; pts.push([x2, y2]);
    var out = [pts[0]], a = 0;                    // pull the string tight, but only through clear aisle space
    while (a < pts.length - 1) {
      var b = pts.length - 1; while (b > a + 1 && !clearLine(pts[a][0], pts[a][1], pts[b][0], pts[b][1], H)) b--;
      out.push(pts[b]); a = b;
    }
    return out;
  }
  function isHC(n) { return /^(Honour|Choir)/.test(n || ''); }
  function standPoint(b) {                        // the aisle in front of a block, on the side the chairs face
    if (b.o.gallery) return [(b.x1 + b.x2) / 2, b.y1 - 2.6];     // the foot of the gallery steps
    if (b.o.face === 'L') return [b.x1 - 1.6, (b.y1 + b.y2) / 2];
    if (b.o.face === 'R') return [b.x2 + 1.6, (b.y1 + b.y2) / 2];
    return [(b.x1 + b.x2) / 2, b.y1 - 1.6];
  }
  var MAXX = 160, MAXY = 232, CX = 80, CY = 116;
  var NAMES = {};
  B.forEach(function (b, i) { NAMES[b.name] = i; });

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var st = { yaw: 0, pitch: 58 * Math.PI / 180, zoom: 1, panX: 0, panY: 0, W: 0, H: 0, dpr: 1, raf: 0, t0: Date.now(), dirty: true, moving: 0, panMode: false, S: 1 };
    var infoCache = {}, anyGlow = false;
    function info(name) { return infoCache[name] || {}; }
    function refreshInfo() { infoCache = {}; anyGlow = false; if (opts.info) B.forEach(function (b) { var i = opts.info(b.name) || {}; infoCache[b.name] = i; if (i.glow) anyGlow = true; }); st.dirty = true; }
    function proj(x, y, z) {
      var dx = x - CX, dy = y - CY, cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      var rx = dx * cy - dy * sy, ry = dx * sy + dy * cy;
      var depth = ry * sp + z * cp;
      var k = 1 / (1 - depth * 0.0016);
      return { x: st.W / 2 + st.panX + rx * st.S * k, y: st.H / 2 + st.panY + (ry * cp - z * sp) * st.S * k, d: depth };
    }
    function fit() {
      var keep = { panX: st.panX, panY: st.panY }; st.S = 1; st.panX = 0; st.panY = 0;
      var pts = [[-14, 0, 0], [MAXX + 14, 0, 0], [MAXX + 14, MAXY, 0], [-14, MAXY, 0], [-14, 0, 9], [MAXX + 14, 0, 9]].map(function (q) { return proj(q[0], q[1], q[2]); });
      var x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9;
      pts.forEach(function (q) { x1 = Math.min(x1, q.x); x2 = Math.max(x2, q.x); y1 = Math.min(y1, q.y); y2 = Math.max(y2, q.y); });
      st.S = Math.min(st.W * 0.97 / (x2 - x1), st.H * 0.97 / (y2 - y1 + 10)) * st.zoom;
      st.panX = keep.panX; st.panY = keep.panY;
    }
    function resize() {
      var r = canvas.getBoundingClientRect();
      st.dpr = Math.min(2, window.devicePixelRatio || 1);
      st.W = Math.max(50, r.width); st.H = Math.max(50, r.height);
      canvas.width = Math.round(st.W * st.dpr); canvas.height = Math.round(st.H * st.dpr);
      st.dirty = true;
    }
    function shade(hex, f) {
      var m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
      var n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f)));
      return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    function poly(pts, fill, stroke, lw) {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
    }
    // light comes from the front-left above; brightness of a face from its outward direction in the hall
    var LX = -0.45, LY = 0.35, LZ = 0.82;
    function lit(nx, ny, nz) { var d = nx * LX + ny * LY + nz * LZ; return 0.5 + 0.5 * Math.max(0, d); }
    // a solid block: draws only the faces that point toward the viewer
    function cuboid(x1, y1, x2, y2, z0, z1, col, noTop) {
      var cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), sp = Math.sin(st.pitch), cp = Math.cos(st.pitch);
      // view direction toward the camera in hall coordinates
      var vx = -sy * sp, vy = cy * sp, vz = cp;
      var P = proj, f = [];
      if (vy > 0) f.push([[P(x1, y2, z0), P(x2, y2, z0), P(x2, y2, z1), P(x1, y2, z1)], lit(0, 1, 0)]);
      if (vy < 0) f.push([[P(x1, y1, z0), P(x2, y1, z0), P(x2, y1, z1), P(x1, y1, z1)], lit(0, -1, 0)]);
      if (vx > 0) f.push([[P(x2, y1, z0), P(x2, y2, z0), P(x2, y2, z1), P(x2, y1, z1)], lit(1, 0, 0)]);
      if (vx < 0) f.push([[P(x1, y1, z0), P(x1, y2, z0), P(x1, y2, z1), P(x1, y1, z1)], lit(-1, 0, 0)]);
      if (!noTop) f.push([[P(x1, y1, z1), P(x2, y1, z1), P(x2, y2, z1), P(x1, y2, z1)], lit(0, 0, 1)]);
      f.forEach(function (q) { poly(q[0], shade(col, q[1] * 1.08), null); });
    }
    function drawFloor() {
      var P = proj;
      var g = ctx.createLinearGradient(0, 0, 0, st.H); g.addColorStop(0, '#dbe3ee'); g.addColorStop(1, '#f1f5f9');
      ctx.fillStyle = g; ctx.fillRect(0, 0, st.W, st.H);
      // soft shadow outside the hall
      poly([P(0, 4, 0), P(160, 4, 0), P(160, 233, 0), P(0, 233, 0)], 'rgba(15,23,42,.10)', null);
      poly([P(3.8, 8.5, 0), P(156, 8.5, 0), P(156, 228, 0), P(3.8, 228, 0)], '#d4d7da', '#64748b', 1.5);
      // floor boards
      ctx.strokeStyle = 'rgba(71,85,105,.13)'; ctx.lineWidth = 1;                       // grey marble tiles, as in the hall
      for (var y = 16; y < 228; y += 8) { var a = P(3.8, y, 0), b = P(156, y, 0); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      for (var x = 12; x < 156; x += 8) { var a2 = P(x, 8.5, 0), b2 = P(x, 228, 0); ctx.beginPath(); ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y); ctx.stroke(); }
      // aisle carpet down the middle and across
      poly([P(66, 66, 0), P(94, 66, 0), P(94, 228, 0), P(66, 228, 0)], 'rgba(190,50,70,.16)', null);
    }
    function drawWalls() {
      var P = proj, H = 11;
      var walls = [[3.8, 8.5, 156, 8.5, 0, -1], [156, 8.5, 156, 228, 1, 0], [156, 228, 3.8, 228, 0, 1], [3.8, 228, 3.8, 8.5, -1, 0]];
      var list = [];
      walls.forEach(function (w) {
        var mx = (w[0] + w[2]) / 2, my = (w[1] + w[3]) / 2, m = P(mx, my, 0), c = P(CX, CY, 0);
        list.push({ w: w, far: m.d < c.d });
      });
      list.forEach(function (o) {
        var w = o.w, h = o.far ? H : 1.6;
        var q = [P(w[0], w[1], 0), P(w[2], w[3], 0), P(w[2], w[3], h), P(w[0], w[1], h)];
        poly(q, o.far ? 'rgba(244,236,222,.88)' : 'rgba(200,190,175,.55)', '#64748b', 1);
        if (o.far && w[1] === 8.5 && w[3] === 8.5) {           // the altar wall: dark panel with gold grid, big screen, church emblem
          var Q = function (x, z) { return P(x, 8.5, z); };
          poly([Q(36, 0), Q(114, 0), Q(114, 11), Q(36, 11)], '#2b2a2c', '#111', 1);
          ctx.strokeStyle = 'rgba(214,170,70,.75)'; ctx.lineWidth = 1;
          for (var gx = 42; gx < 114; gx += 6) { var g1 = Q(gx, 0), g2 = Q(gx, 11); ctx.beginPath(); ctx.moveTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); ctx.stroke(); }
          [2.8, 5.6, 8.4].forEach(function (gz) { var g1 = Q(36, gz), g2 = Q(114, gz); ctx.beginPath(); ctx.moveTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); ctx.stroke(); });
          poly([Q(62, 6.4), Q(88, 6.4), Q(88, 10.4), Q(62, 10.4)], '#15171a', '#3b3f46', 1);        // the big screen
          var ring = [], fl = [], k;
          for (k = 0; k < 16; k++) ring.push(Q(75 + 2 * Math.cos(k * Math.PI / 8), 3 + 2 * Math.sin(k * Math.PI / 8)));
          poly(ring, '#d4a82f', '#8a6a12', 1);
          fl = [Q(73.2, 4.6), Q(74, 6.4), Q(74.6, 5.2), Q(75, 6.9), Q(75.4, 5.2), Q(76, 6.4), Q(76.8, 4.6)];
          poly(fl, '#dc2626', null);                                                                  // flame of the emblem
        }
        if (o.far && (w[0] === 3.8 || w[0] === 156) && w[0] === w[2]) {   // wall screens near the altar
          var T = function (y, z) { return P(w[0], y, z); };
          poly([T(26, 3.2), T(44, 3.2), T(44, 6.6), T(26, 6.6)], '#15171a', '#475569', 1);
        }
        if (o.far) { // a row of windows
          for (var t = 0.1; t < 0.95; t += 0.16) {
            var ax = w[0] + (w[2] - w[0]) * t, ay = w[1] + (w[3] - w[1]) * t, bx = w[0] + (w[2] - w[0]) * (t + 0.08), by = w[1] + (w[3] - w[1]) * (t + 0.08);
            poly([P(ax, ay, 5), P(bx, by, 5), P(bx, by, 9), P(ax, ay, 9)], 'rgba(186,230,253,.55)', 'rgba(71,85,105,.5)', 0.7);
          }
        }
      });
    }
    function drawStage() {
      var alt = '#b92424';
      cuboid(51, 24, 99, 34, 0, 1, '#a31d1d'); cuboid(55, 18, 95, 30, 0, 2, '#b92424'); cuboid(61, 12, 93, 39.6, 0, 3.4, '#c62828');
      cuboid(59, 39.6, 95, 41.8, 0, 2.3, '#b02323'); cuboid(57, 41.8, 97, 44, 0, 1.2, '#9a1b1b');   // the three wide red altar steps
      cuboid(66, 18, 88, 26, 3.4, 4.6, '#7a1414');              // pulpit
      cuboid(45.5, 38, 51.5, 44, 0, 2.4, '#1f2124'); cuboid(98.5, 38, 104.5, 44, 0, 2.4, '#1f2124');   // the two black speaker boxes at the front
      [[48.5, 41], [101.5, 41]].forEach(function (f) { var c = proj(f[0], f[1], 2.9); ctx.fillStyle = '#60a5fa'; ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(2.5, st.S * 0.9), 0, 7); ctx.fill(); ctx.fillStyle = '#f9a8d4'; ctx.beginPath(); ctx.arc(c.x + 2, c.y - 1, Math.max(1.6, st.S * 0.55), 0, 7); ctx.fill(); });
      [[63, 36.5], [77, 36.5], [91, 36.5]].forEach(function (f) { var c = proj(f[0], f[1], 3.6); ctx.fillStyle = '#93c5fd'; ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(2, st.S * 0.7), 0, 7); ctx.fill(); });   // flower arrangements
      cuboid(26.8, 9, 54.2, 11.8, 0, 1.6, '#94a3b8');
     
    }
    function chairColors(inf) { var c = inf.dim ? '#cbd5e1' : (inf.chair || '#5b6b8c'); return c; }
    function draw() {
      if (!st.W) return;
      fit();
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, st.W, st.H);
      var P = proj;
      drawFloor(); drawWalls();
      // floor plates (carpet of each block)
      B.forEach(function (b) {
        var inf = info(b.name), col = inf.color || '#e2e8f0';
        if (b.o.gallery) { if (inf.glow) poly([P(b.x1 - 0.8, b.y1 - 2.2, 0), P(b.x2 + 0.8, b.y1 - 2.2, 0), P(b.x2 + 0.8, b.y2 + 0.5, 0), P(b.x1 - 0.8, b.y2 + 0.5, 0)], 'rgba(59,130,246,.18)', '#1d4ed8', 3); return; }
        poly([P(b.x1 - 0.5, b.y1 - 0.5, 0), P(b.x2 + 0.5, b.y1 - 0.5, 0), P(b.x2 + 0.5, b.y2 + 0.5, 0), P(b.x1 - 0.5, b.y2 + 0.5, 0)], inf.dim ? '#e8eaee' : col, inf.glow ? '#1d4ed8' : 'rgba(71,85,105,.55)', inf.glow ? 3 : 0.8);
      });
      drawStage();
      B.forEach(function (b) {
        if (!b.o.gallery) return;
        var inf = info(b.name), col = inf.dim ? '#e8eaee' : (inf.color || '#cbd5e1'), cx = (b.x1 + b.x2) / 2, g = 4;
        cuboid(cx - 1.7, b.y1 - 1.7, cx + 1.7, b.y1, 0, 1.4, '#a8a29e');            // three steps up
        cuboid(cx - 1.7, b.y1 - 1.1, cx + 1.7, b.y1, 0, 2.7, '#a8a29e');
        cuboid(cx - 1.7, b.y1 - 0.5, cx + 1.7, b.y1, 0, 4, '#a8a29e');
        cuboid(b.x1, b.y1, b.x2, b.y2, 0, g, '#94a3b8');                            // the gallery floor
        cuboid(b.x1 + 0.3, b.y1 + 1.8, b.x2 - 0.3, b.y2 - 0.2, g, g + 5, col);      // the cubicle
        poly([P(cx - 1.3, b.y1 + 1.8, g), P(cx + 1.3, b.y1 + 1.8, g), P(cx + 1.3, b.y1 + 1.8, g + 3.6), P(cx - 1.3, b.y1 + 1.8, g + 3.6)], '#44403c', '#292524', 1);   // the door
      });
      var cam = B[NAMES['Grace 3']];
      cuboid(cam.x1 + 3 * cam.cw, cam.y1 + 2 * cam.ch, cam.x1 + 8 * cam.cw, cam.y1 + 6 * cam.ch, 0, 2.4, '#c62828');
      // chairs, far to near
      var cp = Math.cos(st.yaw), sp = Math.sin(st.yaw), pt = Math.sin(st.pitch);
      var arr = new Array(CHAIRS.length);
      for (var i = 0; i < CHAIRS.length; i++) { var c = CHAIRS[i]; arr[i] = { c: c, d: ((c.x - CX) * sp + (c.y - CY) * cp) * pt }; }
      arr.sort(function (a, b) { return a.d - b.d; });
      var simple = st.moving > Date.now() || st.S < 1.7;
      var pulse = 0.5 + 0.5 * Math.sin((Date.now() - st.t0) / 280);
      arr.forEach(function (o) {
        var c = o.c, b = B[c.b], inf = info(b.name), base = chairColors(inf);
        var lift = inf.glow ? 0.6 * pulse : 0;
        var x1 = c.x - c.w / 2, x2 = c.x + c.w / 2, y1 = c.y - c.h / 2, y2 = c.y + c.h / 2;
        if (c.f) {                                   // sideways chairs: the backrest is on the far side from the altar
          var bx1 = c.f === 'L' ? x2 - c.w * 0.22 : x1, bx2 = c.f === 'L' ? x2 : x1 + c.w * 0.22;
          var sx1 = c.f === 'L' ? x1 : bx2, sx2 = c.f === 'L' ? bx1 : x2;
          cuboid(sx1, y1, sx2, y2, lift, 1 + lift, shade(base, 0.9));
          cuboid(bx1, y1, bx2, y2, lift, 2.7 + lift, base);
        } else if (simple) {
          poly([P(x1, y1, 1 + lift), P(x2, y1, 1 + lift), P(x2, y2, 1 + lift), P(x1, y2, 1 + lift)], shade(base, 1.12), null);
          poly([P(x1, y2, 1 + lift), P(x2, y2, 1 + lift), P(x2, y2, 2.6 + lift), P(x1, y2, 2.6 + lift)], shade(base, 0.7), null);
        } else {
          cuboid(x1, y1, x2, y2 - c.h * 0.22, lift, 1 + lift, shade(base, 0.9));               // seat cushion
          cuboid(x1, y2 - c.h * 0.22, x2, y2, lift, 2.7 + lift, base);                          // backrest
        }
      });
      // doors
      [[2.5, 66, 2.5, 70], [2.5, 124, 2.5, 140], [2.5, 175, 2.5, 190], [157, 14, 157, 33], [157, 66, 157, 90], [157, 125, 157, 145], [157, 174, 157, 190], [70, 229, 92, 229]].forEach(function (d) {
        var a = P(d[0], d[1], 0), b2 = P(d[2], d[3], 0);
        ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      });
      // labels
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      function label(text, x, y, z, size, color, bold, halo, hw) {
        var q = P(x, y, z); ctx.font = (bold ? 'bold ' : '') + size + 'px Arial, sans-serif';
        ctx.lineWidth = hw || 3; ctx.strokeStyle = halo || 'rgba(255,255,255,.92)'; ctx.strokeText(text, q.x, q.y);
        ctx.fillStyle = color || '#0f172a'; ctx.fillText(text, q.x, q.y);
      }
      var fs = Math.max(7, Math.min(14, st.S * 1.55));
      var GCOL = { H: '#7c2d12', G: '#15803d', V: '#1e40af', F: '#be185d', M: '#6b21a8', P: '#0f766e', B: '#b45309', CC: '#be123c', C: '#be123c', S: '#334155' };
      function gkey(n) { return n.indexOf('Choir') === 0 ? 'C' : n.charAt(0); }
      function short(n) { var p = n.split(' '); return n.charAt(0) + (p[1] || ''); }
      label('ALTAR', 77, 36, 5.2, fs + 2, '#44403c', true);
      label('Instruments', 40.5, 10.4, 1.8, fs - 1, '#475569', false);
      label('CAM', 87, 97, 3, fs - 1, '#475569', false);
      label('FAITH', 80, 231, 0, fs + 1, '#166534', true);
      var big = Math.max(12, Math.min(26, st.S * 2.5));
      [['HONOUR', 154, 25], ['GRACE', 154, 82], ['VICTORY', 154, 135], ['FAVOUR', 154, 183], ['BLESSING', 6.5, 84], ['PEACE', 6.5, 134], ['MERCY', 6.5, 183], ['CHOIR', 6.5, 22]].forEach(function (t) {
        var ox = t[1] < 80 ? -2.4 : 162.4, q0 = P(ox, t[2] - 6, 0.3), q1 = P(ox, t[2] + 6, 0.3), qm = P(ox, t[2], 0.3);
        var ang = Math.atan2(q1.y - q0.y, q1.x - q0.x); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
        ctx.save(); ctx.translate(qm.x, qm.y); ctx.rotate(ang);
        ctx.font = 'bold ' + Math.max(10, big - 6) + 'px Arial, sans-serif'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.97)'; ctx.strokeText(t[0], 0, 0);
        ctx.fillStyle = GCOL[t[0] === 'CHOIR' ? 'C' : t[0].charAt(0)] || '#166534'; ctx.fillText(t[0], 0, 0); ctx.restore();
      });

      var late = [];
      if (opts.crowd) {                                  // several walking people (used by the live demo): each is {x, y, z, color, label, walking}
        var cr = (opts.crowd() || []).map(function (c) { return { c: c, d: P(c.x, c.y, 0).y }; }).sort(function (a, b) { return a.d - b.d; });
        cr.forEach(function (o) {
          var c = o.c, T = Date.now() - st.t0, ph = (c.id || 0) * 0.9, zo2 = c.z || 0;
          var sw2 = c.walking ? Math.sin(T / 120 + ph) * 1.1 : 0, bb = zo2 + Math.abs(Math.sin(T / (c.walking ? 120 : 340) + ph)) * (c.walking ? 1.2 : 0.4);
          var f1 = P(c.x, c.y, zo2); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(f1.x, f1.y, st.S * 1.4, st.S * 0.65, 0, 0, 7); ctx.fill();
          cuboid(c.x - 0.7, c.y - 0.4 + sw2, c.x - 0.1, c.y + 0.4 + sw2, bb, 3.4 + bb, '#1e293b');
          cuboid(c.x + 0.1, c.y - 0.4 - sw2, c.x + 0.7, c.y + 0.4 - sw2, bb, 3.4 + bb, '#1e293b');
          cuboid(c.x - 1, c.y - 0.6, c.x + 1, c.y + 0.6, 3.4 + bb, 7 + bb, c.color || '#ea580c');
          var h1 = P(c.x, c.y, 8.4 + bb), r1 = Math.max(3, st.S * 0.95);
          ctx.fillStyle = '#fcd9b6'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(h1.x, h1.y, r1, 0, 7); ctx.fill(); ctx.stroke();
          if (c.label) late.push([c.label, c.x, c.y, 12.6 + bb, Math.max(10, fs - 1), c.color || '#9a3412', true, 'rgba(255,255,255,.97)', 4.5]);
        });
      }
      // the person: stands at the cluster being counted, or at the Faith door; a dashed arrow shows the way to the next cluster
      if (opts.who) {
        var w = opts.who(st.goTo) || {}, at = B[NAMES[w.at]], nx = B[NAMES[w.next]];
        var tp = at ? standPoint(at) : [80, 223];
        var nowT = Date.now(), dt = Math.min(0.1, (nowT - (st.pt || nowT)) / 1000); st.pt = nowT;
        if (!st.pp) st.pp = { x: 80, y: 223 };                       // the person starts at the Faith door and walks to the cluster along the aisles
        var tkey = tp[0] + ',' + tp[1], gal = at && at.o.gallery;
        if (st.tkey !== tkey) { st.tkey = tkey; st.pend = true; }
        st.climb = st.climb || 0;
        if (st.pend && st.climb > 0) st.climb = Math.max(0, st.climb - dt / 1.0);       // climb down first when leaving a gallery
        if (st.pend && st.climb <= 0) { st.path = route(st.pp.x, st.pp.y, tp[0], tp[1], isHC(w.at) || isHC(st.prevAt), [w.at, st.prevAt]); st.prevAt = w.at; st.pi = 1; st.pend = false; }
        var moving = !st.pend && st.path && st.pi < st.path.length, stepL = 45 * dt;
        while (moving && stepL > 0) {
          var wp = st.path[st.pi], ddx = wp[0] - st.pp.x, ddy = wp[1] - st.pp.y, dist = Math.sqrt(ddx * ddx + ddy * ddy);
          if (dist <= stepL) { st.pp.x = wp[0]; st.pp.y = wp[1]; stepL -= dist; st.pi++; moving = st.pi < st.path.length; }
          else { st.pp.x += ddx / dist * stepL; st.pp.y += ddy / dist * stepL; stepL = 0; }
        }
        if (!st.pend && !moving && gal && st.climb < 1) st.climb = Math.min(1, st.climb + dt / 1.6);   // climb the steps to the door
        var walking = st.pend || moving || (gal && st.climb < 1);
        var zo = 0, cyo = 0;
        if (st.climb > 0) { cyo = st.climb * (at && at.o.gallery ? 3.4 : 3.4); zo = 4 * Math.max(0, Math.min(1, (st.climb * 3.4 - 0.9) / 2.5)); }
        var px = st.pp.x, py = st.pp.y + cyo;
        if (at && nx && w.at !== w.next && !walking) {
          var ak = w.at + '>' + w.next; st.arrows = st.arrows || {};
          if (!st.arrows[ak]) { var np = standPoint(nx); st.arrows[ak] = route(tp[0], tp[1], np[0], np[1], isHC(w.at) || isHC(w.next), [w.at, w.next]); }
          var ar = st.arrows[ak], ph = ((Date.now() - st.t0) / 900) % 1;
          ctx.strokeStyle = '#ea580c'; ctx.lineWidth = Math.max(2, st.S * 0.6); ctx.lineJoin = 'round'; ctx.setLineDash([st.S * 1.6, st.S * 1.1]); ctx.lineDashOffset = -ph * st.S * 2.7;
          ctx.beginPath(); ar.forEach(function (q, i) { var pp = P(q[0], q[1], 0.4); if (i) ctx.lineTo(pp.x, pp.y); else ctx.moveTo(pp.x, pp.y); }); ctx.stroke(); ctx.setLineDash([]);
          var e1 = ar[ar.length - 1], e0 = ar[Math.max(0, ar.length - 2)], ex = e1[0] - e0[0], ey = e1[1] - e0[1], eL = Math.sqrt(ex * ex + ey * ey) || 1; ex /= eL; ey /= eL;
          var h1 = P(e1[0] + ex * 1.6, e1[1] + ey * 1.6, 0.4), h2 = P(e1[0] - ey * 1.8, e1[1] + ex * 1.8, 0.4), h3 = P(e1[0] + ey * 1.8, e1[1] - ex * 1.8, 0.4);
          poly([h1, h2, h3], '#ea580c', '#fff', 1.5);
        }
        var bob = zo + Math.abs(Math.sin((Date.now() - st.t0) / (walking ? 110 : 260))) * (walking ? 1.3 : 0.5), sw = walking ? Math.sin((Date.now() - st.t0) / 110) * 1.1 : 0;
        var f0 = P(px, py, zo), sh = f0;
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(f0.x, f0.y, st.S * 1.5, st.S * 0.7, 0, 0, 7); ctx.fill();
        cuboid(px - 0.7, py - 0.4 + sw, px - 0.1, py + 0.4 + sw, bob, 3.4 + bob, '#1e3a8a');      // legs swing when walking
        cuboid(px + 0.1, py - 0.4 - sw, px + 0.7, py + 0.4 - sw, bob, 3.4 + bob, '#1e3a8a');
        cuboid(px - 1, py - 0.6, px + 1, py + 0.6, 3.4 + bob, 7 + bob, '#ea580c');      // body
        var hd = P(px, py, 8.4 + bob), hr = Math.max(3, st.S * 0.95);
        ctx.fillStyle = '#fcd9b6'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(hd.x, hd.y, hr, 0, 7); ctx.fill(); ctx.stroke();
        late.push([at ? (walking ? 'Walking to ' : 'YOU: ') + w.at : 'YOU: tap a block to walk there', px, py, 12.6 + bob, Math.max(11, fs), '#9a3412', true, '#fff7ed', 5]);
        if (nx && at && !walking && w.at !== w.next) late.push(['Next: ' + w.next, standPoint(nx)[0], standPoint(nx)[1], 6, Math.max(11, fs), '#9a3412', true, '#fff7ed', 5]);
      }
      var showAll = st.S > 3.2;
      B.forEach(function (b) {
        var inf = info(b.name), wpx = Math.abs(b.x2 - b.x1) * st.S, bpx = Math.abs(b.y2 - b.y1) * st.S, gc = GCOL[gkey(b.name)] || '#0f172a';
        var useShort = (wpx < 84 && !(showAll && wpx > 60)) || bpx < 44, nm = useShort ? short(b.name) : b.name;
        var sz = Math.max(12, Math.min(useShort ? 26 : 20, st.S * (useShort ? 2.6 : 2.0)));
        if (bpx < sz * 0.9 && !inf.glow) sz = Math.max(9, bpx * 0.8);
        var cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2 - (inf.sub && !useShort ? 1.3 : 0), zz = b.o.gallery ? 10.5 : 3.6;
        if (inf.glow) label(nm, cx, cy, zz, sz + 3, gc, true, '#fde047', 6); else label(nm, cx, cy, zz, sz, gc, true, 'rgba(255,255,255,.96)', 4.5);
        if (inf.sub && (wpx > 50 || showAll) && !useShort) label(inf.sub, cx, (b.y1 + b.y2) / 2 + 2.6, zz, Math.max(8, sz - 5), '#334155', true, 'rgba(255,255,255,.95)', 3.5);
      });
      late.forEach(function (l) { label.apply(null, l); });
    }
    var last = 0;
    function loop(t) {
      if (st.stop) return;
      var animating = (anyGlow || !!opts.who || !!opts.crowd) && (t - last > 70);
      if (st.dirty || animating) { st.dirty = false; last = t; draw(); }
      st.raf = requestAnimationFrame(loop);
    }
    function touch() { st.dirty = true; st.moving = Date.now() + 220; setTimeout(function () { st.dirty = true; }, 260); }
    // ----- controls: one finger turns (or moves when zoomed in or Move is on), two fingers pinch and move
    var ptrs = {}, lastD = 0, lastM = null, moved = 0, startT = 0;
    canvas.style.touchAction = 'none';
    function pan() { return st.panMode || st.zoom > 1.25; }
    canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = 0; startT = Date.now(); lastD = 0; lastM = null; });
    canvas.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId]; if (!p) return;
      var ids = Object.keys(ptrs);
      if (ids.length >= 2) {
        p.x = e.clientX; p.y = e.clientY;
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (lastD) st.zoom = Math.max(0.7, Math.min(6, st.zoom * d / lastD));
        if (lastM) { st.panX += m.x - lastM.x; st.panY += m.y - lastM.y; }
        lastD = d; lastM = m; moved = 99; touch(); return;
      }
      var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (pan()) { st.panX += dx; st.panY += dy; }
      else { st.yaw += dx * 0.008; st.pitch = Math.max(0, Math.min(80 * Math.PI / 180, st.pitch + dy * 0.006)); }
      touch();
    });
    function up(e) {
      var p = ptrs[e.pointerId]; delete ptrs[e.pointerId]; lastD = 0; lastM = null;
      if (p && moved < 8 && Date.now() - startT < 500) pick(e.clientX, e.clientY);
    }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); st.zoom = Math.max(0.7, Math.min(6, st.zoom * (e.deltaY < 0 ? 1.12 : 0.89))); touch(); }, { passive: false });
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
        var zz = b.o.gallery ? 6 : 1.5, pts = [proj(b.x1, b.y1, zz), proj(b.x2, b.y1, zz), proj(b.x2, b.y2, zz), proj(b.x1, b.y2, zz)];
        if (inPoly(pt, pts)) { var d = pts[0].d + pts[2].d; if (d > best) { best = d; hit = b.name; } }
      });
      if (hit && opts.onPick) opts.onPick(hit);
    }
    var ro = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas); else window.addEventListener('resize', resize);
    return {
      refresh: function () { refreshInfo(); },
      goTo: function (n) { st.goTo = n; st.dirty = true; },
      view: function (mode) {
        if (mode === 'top') { st.yaw = 0; st.pitch = 0; } else if (mode === 'low') { st.yaw = 0; st.pitch = 28 * Math.PI / 180; } else { st.yaw = 0; st.pitch = 58 * Math.PI / 180; }
        st.zoom = 1; st.panX = 0; st.panY = 0; st.dirty = true;
      },
      turn: function (deg) { st.yaw += deg * Math.PI / 180; touch(); },
      zoomBy: function (f) { st.zoom = Math.max(0.7, Math.min(6, st.zoom * f)); touch(); },
      setPanMode: function (on) { st.panMode = !!on; },
      panMode: function () { return st.panMode; },
      start: function () { st.stop = false; resize(); refreshInfo(); cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(loop); },
      stop: function () { st.stop = true; cancelAnimationFrame(st.raf); },
      names: function () { return B.map(function (b) { return b.name; }); },
      block: function (n) { var b = B[NAMES[n]]; return b ? { rows: b.rows, total: b.total } : null; },
      focus: function (name) {
        var b = B[NAMES[name]]; if (!b) return;
        st.zoom = 2.2; st.panX = 0; st.panY = 0; fit();
        var m = proj((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, 0);
        st.panX = st.W / 2 - m.x; st.panY = st.H / 2 - m.y; st.dirty = true;
      }
    };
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
    function legend() { d.querySelector('#hvL').innerHTML = o.legend ? o.legend() : ''; }
    function sheet(h) { d.querySelector('#hvS').innerHTML = h || ''; }
    v = create(c, { info: o.info, who: o.who, onPick: function (n) { if (o.who) v.goTo(n); if (o.onPick) o.onPick(n, sheet, close); } });
    function close() { v.stop(); d.remove(); if (o.onClose) o.onClose(); }
    d.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'), m = e.target.getAttribute && e.target.getAttribute('data-m');
      if (m) { if (o.onMode) o.onMode(m); d.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); v.refresh(); legend(); return; }
      if (!a) return;
      if (a === 'close') close(); else if (a === 'l') v.turn(-30); else if (a === 'r') v.turn(30); else if (a === 'in') v.zoomBy(1.3); else if (a === 'out') v.zoomBy(0.77); else if (a === 'pan') { v.setPanMode(!v.panMode()); e.target.textContent = v.panMode() ? 'Move: on' : 'Move: off'; e.target.classList.toggle('on', v.panMode()); } else v.view(a);
    });
    v.start(); legend();
    if (o.modes && o.mode) d.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === o.mode); });
    if (o.focus) setTimeout(function () { v.focus(o.focus); }, 50);
    return { view: v, sheet: sheet, close: close, refresh: function () { v.refresh(); legend(); } };
  }

  window.HallView = { create: create, openOverlay: openOverlay, route: function (a, b, c, d, e, f) { return route(a, b, c, d, e, f); }, stand: function (n) { return standPoint(B[NAMES[n]]); }, isGallery: function (n) { var b = B[NAMES[n]]; return !!(b && b.o.gallery); }, _route: function (a, b, c, d, e, f) { return route(a, b, c, d, e, f); }, _rects: function () { return B.map(function (b) { return [b.name, b.x1, b.y1, b.x2, b.y2]; }); }, _stand: function (n) { return standPoint(B[NAMES[n]]); }, blocks: B.map(function (b) { return { name: b.name, rows: b.rows, total: b.total }; }) };
})();
