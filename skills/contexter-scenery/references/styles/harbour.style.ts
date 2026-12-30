import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// Warehouses and merchants' houses at a northern harbour.
// Tall, narrow brick fronts with stepped, bell, neck, spout or plain gables, sandstone bands,
// white sash windows, stacked loading doors and hoist beams. Square 1 gets a hall with a tower.

export const meta = {
  about: "Warehouses and merchants' houses at a northern harbour: narrow brick fronts with gables and hoist beams",
  roles: ['townhouse', 'warehouse', 'hall'],
  tags: ['early-modern', 'northern-european', 'harbour', 'city', 'brick'],
} as const

function R(n) { return Math.round(n * 1000) / 1000; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// ---------- geometry kit ----------
function wallLoop(prefix, o, t, surface) {
  var h = t / 2;
  var c = [o[0] + h, o[1] + h, o[2] - h, o[3] - h];
  function w(id, f, to) {
    return { id: prefix + '-' + id, from: [R(f[0]), R(f[1])], to: [R(to[0]), R(to[1])], thickness: t, exterior: true, surface: surface, openings: [] };
  }
  var s = w('s', [c[0], c[1]], [c[2], c[1]]);
  var e = w('e', [c[2], c[1]], [c[2], c[3]]);
  var n = w('n', [c[2], c[3]], [c[0], c[3]]);
  var wv = w('w', [c[0], c[3]], [c[0], c[1]]);
  return { o: o, c: c, t: t, list: [s, e, n, wv], south: s, east: e, north: n, west: wv };
}
function roomOf(id, name, c, floorSurf, wallSurf) {
  return { id: id, name: name, outline: [[R(c[0]), R(c[1])], [R(c[2]), R(c[1])], [R(c[2]), R(c[3])], [R(c[0]), R(c[3])]], floor: floorSurf, walls: wallSurf };
}
function face(o, side) {
  if (side === 'south') return { pos: [(o[0] + o[2]) / 2, o[1]], rot: 0, L: o[2] - o[0] };
  if (side === 'east') return { pos: [o[2], (o[1] + o[3]) / 2], rot: 90, L: o[3] - o[1] };
  if (side === 'north') return { pos: [(o[0] + o[2]) / 2, o[3]], rot: 180, L: o[2] - o[0] };
  return { pos: [o[0], (o[1] + o[3]) / 2], rot: 270, L: o[3] - o[1] };
}
function bx(list, u0, u1, v0, v1, z0, z1, surface) {
  if (u1 - u0 < 0.01 || v1 - v0 < 0.005 || z1 - z0 < 0.01) return;
  list.push({ shape: 'box', size: [R(u1 - u0), R(v1 - v0), R(z1 - z0)], at: [R((u0 + u1) / 2), R((v0 + v1) / 2), R(z0)], surface: surface });
}
function poly(list, pts, v0, v1, surface, hole) {
  var p = { shape: 'outline', outline: pts.map(function (q) { return [R(q[0]), R(q[1])]; }), thick: R(v1 - v0), at: [0, R((v0 + v1) / 2), 0], surface: surface };
  if (hole) p.holes = [hole.map(function (q) { return [R(q[0]), R(q[1])]; })];
  list.push(p);
}
function compress(parts) {
  function key(p, flip) {
    if (p.shape === 'box' || p.shape === 'sphere' || p.shape === 'cylinder' || p.shape === 'cone') {
      return p.shape + '|' + p.size.join(',') + '|' + (flip ? -p.at[0] : p.at[0]) + ',' + p.at[1] + ',' + p.at[2] + '|' + p.surface + '|' + (p.rotate ? String(p.rotate) : '');
    }
    if (p.shape === 'outline') {
      var pts = p.outline.map(function (q) { return (flip ? -q[0] : q[0]) + ':' + q[1]; }).sort().join(';');
      var hs = p.holes ? p.holes[0].map(function (q) { return (flip ? -q[0] : q[0]) + ':' + q[1]; }).sort().join(';') : '';
      return 'o|' + pts + '|' + hs + '|' + p.thick + '|' + p.at[1] + '|' + p.surface;
    }
    return null;
  }
  var idx = {}, used = [], out = [];
  for (var i = 0; i < parts.length; i++) {
    var k = key(parts[i], false);
    if (k !== null) { if (!idx[k]) idx[k] = []; idx[k].push(i); }
  }
  for (var j = 0; j < parts.length; j++) {
    if (used[j]) continue;
    used[j] = true;
    var p = parts[j];
    var k2 = key(p, true);
    var cand = k2 !== null ? idx[k2] : null;
    if (cand) for (var m = 0; m < cand.length; m++) if (!used[cand[m]]) { used[cand[m]] = true; p.mirror = 'x'; break; }
    out.push(p);
  }
  return out;
}
function hbar(parts, gap, u0, u1, v0, v1, z0, z1, srf) {
  cutBar(parts, gap ? [gap] : [], u0, u1, v0, v1, z0, z1, srf);
}
// a horizontal bar from u0 to u1 that leaves out the given spans
function cutBar(parts, cuts, u0, u1, v0, v1, z0, z1, srf) {
  var list = cuts.slice().sort(function (a, b) { return a[0] - b[0]; });
  var u = u0;
  for (var i = 0; i < list.length; i++) {
    if (list[i][0] > u) bx(parts, u, Math.min(u1, list[i][0]), v0, v1, z0, z1, srf);
    u = Math.max(u, list[i][1]);
  }
  if (u < u1) bx(parts, u, u1, v0, v1, z0, z1, srf);
}
function facadeObject(id, name, f, parts, dv) {
  var pos = f.pos;
  if (dv) {
    var a = f.rot * Math.PI / 180;
    // outward is own -y: world (sin a, -cos a)
    pos = [pos[0] + Math.sin(a) * dv, pos[1] - Math.cos(a) * dv];
    parts.forEach(function (p) { if (p.at) p.at = [p.at[0], R(p.at[1] + dv), p.at[2]]; });
  }
  return { id: id, type: 'custom', name: name, position: [R(pos[0]), R(pos[1])], rotation: f.rot, parts: compress(parts) };
}
// points of an arc around (cu, cz), radius r, from angle a0 to a1 (degrees)
function arc(cu, cz, r, rz, a0, a1, steps) {
  var pts = [];
  for (var i = 0; i <= steps; i++) {
    var a = (a0 + (a1 - a0) * i / steps) * Math.PI / 180;
    pts.push([cu + r * Math.cos(a), cz + rz * Math.sin(a)]);
  }
  return pts;
}

// ---------- the style ----------
var BRICKS = ['#a8503a', '#b5654a', '#9a4a30', '#c0744f', '#a0563a', '#b86a45', '#c58a5c', '#94502f', '#b0603f', '#c9a070'];

export const hears = ['use']
export const room = { wide: [11, 14.5], deep: 17, row: [6.8, 9.6] }
export const water = 'sea'

export const options = {
  storeys: {
    type: 'string', enum: ['mixed', 'two', 'three', 'four'], default: 'mixed',
    description: 'Storeys below the roof; mixed: three or four, and up to five in a warehouse',
  },
  gables: {
    type: 'string', enum: ['mixed', 'stepped', 'bell', 'neck', 'spout', 'plain'], default: 'mixed',
    description: 'The shape of the gables over the street',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'red', 'yellow', 'painted'] }, { format: 'color' }], default: 'mixed',
    description: 'The colors of the bricks, or fronts painted over them; a color of your own is on both',
  },
  frames: {
    type: 'string', format: 'color', default: '#f2efe6', look: 'wood',
    description: 'The paint of the window frames',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'The tiles on the roofs',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Shutters, doors and awnings',
  },
} as const

const WALLS = {
  mixed: BRICKS,
  red: ['#a8503a', '#9a4a30', '#a0563a', '#94502f', '#8c4433'],
  yellow: ['#c9a070', '#d0ac7a', '#c4985f', '#d6b88a'],
  painted: BRICKS,
}
const STOREYS = { two: 2, three: 3, four: 4 }
/** A color that is set; nothing for a word, which the dice are for. */
const own = (value) => value[0] === '#' ? value : '';

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  var D = dice;
  var W = plot.wide, P = plot.deep, sq = plot.at === 'square';
  var nb = function (s) { return plot.edges[s] === 'neighbour'; };
  const trade = (i) => plot.use?.[i] === 'home' ? undefined : plot.use?.[i]
  var tower = !plot.use && sq && plot.number === 1;

  var t = 0.36;
  var stone = '#e2dac8';
  var trim = D.pick('trim', ['#e4ddcc', '#d8ccb1', '#e9e4d8', '#cfc3a8']);
  var roofCol = 'rooftiles:' + (own(set.roof) || D.pick('roof', ['#6a3a2e', '#3c3533', '#7d4433', '#5a3a31', '#45403e', '#80402f', '#3c3533']));
  var accent = own(set.accent) && 'wood:' + set.accent;
  var plinthCol = 'stone:' + D.pick('plinth', ['#6e6a62', '#77706a', '#5f5b55']);
  var floors = [], objects = [], roofs = [], zones = [];
  var floorRooms = [];

  // storey heights shared by all units of this house
  // The tower has three more than the hall below it.
  var maxSt = 7;
  var h0 = D.between('h0', 3.3, 3.8);
  var hs = [h0], el = [D.between('plinthh', 0.3, 0.6)];
  for (var k = 1; k < maxSt; k++) {
    hs.push(R(Math.max(2.45, D.between('h' + k, 2.75, 3.05) - 0.12 * (k - 1))));
    el.push(el[k - 1] + hs[k - 1] + 0.25);
  }
  hs[0] = R(hs[0]);
  function addLoop(k, loop, name) {
    while (floors.length <= k) floors.push({ id: 'f' + floors.length, name: floors.length === 0 ? 'ground floor' : 'floor ' + floors.length, height: hs[floors.length], elevation: R(el[floors.length]), walls: [], rooms: [] });
    var fl = floors[k];
    for (var i = 0; i < loop.list.length; i++) fl.walls.push(loop.list[i]);
    fl.rooms.push(roomOf('r' + k + '-' + name, name + ' ' + k, loop.c, 'planks', 'plaster:#ece6da'));
  }

  // ---- one brick front: storeys of windows, bands and ornaments ----
  // spec: f (face), wall per storey, n storeys, kind, cols, role, wrapL, wrapR, brick, id
  function brickFront(sp) {
    var f = sp.f, L = f.L, hL = L / 2, parts = sp.parts;
    var kind = sp.kind, brick = sp.brick, role = sp.role;
    var darker = sp.darker;
    var wl = sp.wrapL ? 0.06 : 0, wr = sp.wrapR ? 0.06 : 0;
    var hb = function (u0, u1, v0, v1, z0, z1, srf) { hbar(parts, sp.gap, u0, u1, v0, v1, z0, z1, srf); };
    var cols = sp.ground || sp.cols;
    var cuts = sp.gap ? [sp.gap] : [];
    for (var ci = 0; ci < cols.length; ci++) {
      var w0 = cols[ci].what(0);
      if (w0 === 'door' || w0 === 'bigdoor' || w0 === 'loading') cuts.push([cols[ci].u - 1.0, cols[ci].u + 1.0]);
    }
    cutBar(parts, cuts, -hL - wl, hL + wr, -0.06, 0.012, 0, el[0] + 0.3, plinthCol);
    for (var k = 0; k < sp.n; k++) {
      if (k) cols = sp.cols
      var e = el[k], h = hs[k], wall = sp.walls[k];
      // band at the floor line
      if (k > 0 && (role === 'front' || sp.bands !== 'none')) {
        if (sp.bands === 'stone') hb(-hL - wl, hL + wr, -0.07, 0.012, e - 0.2, e - 0.06, trim);
        else if (sp.bands === 'brick') hb(-hL - wl, hL + wr, -0.05, 0.012, e - 0.24, e - 0.06, darker);
      }
      // wall anchors
      if (k > 0 && sp.anchors && (role === 'front' || role === 'side')) {
        for (var a = 0; a < 2; a++) {
          var au = (a === 0 ? -1 : 1) * hL * 0.62;
          bx(parts, au - 0.025, au + 0.025, -0.05, 0.012, e - 0.45, e + 0.05, '#2b2826');
          bx(parts, au - 0.16, au + 0.16, -0.05, 0.012, e - 0.22, e - 0.17, '#2b2826');
        }
      }
      for (var c = 0; c < cols.length; c++) {
        var cu = cols[c].u, what = cols[c].what(k);
        if (!what) continue;
        var id = cols[c].id || 'o-' + sp.id + '-' + k + '-' + c;
        var at = R(cu + hL - t / 2);
        if (what === 'door' || what === 'bigdoor' || what === 'loading') {
          var dw = what === 'bigdoor' ? Math.min(1.9, cols[c].room - 0.3) : what === 'loading' ? Math.min(1.15, cols[c].room - 0.2) : Math.min(1.15, cols[c].room - 0.3);
          var dh = what === 'bigdoor' ? Math.min(2.7, h - 0.5) : what === 'loading' ? Math.min(2.0, h - 0.55) : Math.min(2.3, h - 0.9);
          var leaf = what === 'door' ? sp.doorCol : sp.shutCol;
          wall.openings.push({ id: id, type: 'door', at: at, width: R(dw), height: R(dh), sill: 0, surface: leaf });
          if (what === 'door' && h - dh > 0.85) {
            wall.openings.push({ id: id + '-fan', type: 'window', at: at, width: R(dw), height: 0.45, sill: R(dh + 0.14), surface: sp.frame, panes: 3 });
          }
          if (what === 'door' && role === 'front') {
            // stoop and a sandstone door case
            bx(parts, cu - dw / 2 - 0.35, cu + dw / 2 + 0.35, -0.85, -0.06, 0, e - 0.17, plinthCol);
            bx(parts, cu - dw / 2 - 0.25, cu + dw / 2 + 0.25, -0.55, -0.06, e - 0.17, e, plinthCol);
            bx(parts, cu - dw / 2 - 0.2, cu - dw / 2 - 0.02, -0.08, 0.012, e, e + dh + 0.65, trim);
            bx(parts, cu + dw / 2 + 0.02, cu + dw / 2 + 0.2, -0.08, 0.012, e, e + dh + 0.65, trim);
            poly(parts, [[cu - dw / 2 - 0.32, e + dh + 0.65], [cu + dw / 2 + 0.32, e + dh + 0.65], [cu, e + dh + 1.05]], -0.11, 0.012, trim);
          } else if (what === 'bigdoor' && role === 'front') {
            bx(parts, cu - dw / 2 - 0.2, cu + dw / 2 + 0.2, -0.3, -0.06, 0, e, plinthCol);
            archOver(parts, cu, dw, e + dh, sp.archCol);
          } else if (what === 'loading' && role === 'front') {
            archOver(parts, cu, dw, e + dh, sp.archCol);
          }
          continue;
        }
        if (what === 'shop') {
          var sw = Math.min(2.0, cols[c].room - 0.35), sh = Math.min(2.2, h - 1.0);
          wall.openings.push({ id: id, type: 'window', at: at, width: R(sw), height: R(sh), sill: 0.45, surface: sp.frame, panes: 3 });
          var za = e + 0.45 + sh + 0.18;
          bx(parts, cu - sw / 2 - 0.12, cu + sw / 2 + 0.12, -0.08, 0.012, e + 0.2, e + 0.45, trim);
          if (sp.ground) parts.at(-1).rest = true
          bx(parts, cu - sw / 2 - 0.15, cu + sw / 2 + 0.15, -1.0, -0.02, za, za + 0.06, sp.awning);
          bx(parts, cu - sw / 2 - 0.15, cu + sw / 2 + 0.15, -1.03, -0.97, za - 0.25, za + 0.06, sp.awning);
          continue;
        }
        // windows
        var big = what === 'win';
        var ww = Math.min(big ? sp.winW : sp.winW * 0.75, cols[c].room - 0.3);
        var sill = k === 0 ? Math.min(1.0, h - 2.4) : 0.65;
        var wh = Math.min(big ? h - sill - (k === 0 ? 0.55 : 0.42) : 1.1, 2.3);
        if (ww < 0.4 || wh < 0.6) continue;
        var ow = { id: id, type: 'window', at: at, width: R(ww), height: R(wh), sill: R(sill), surface: sp.frame, panes: ww > 1.0 ? 3 : 2 };
        if (sp.shutCol && kind === 'warehouse') ow.shutters = sp.shutCol;
        wall.openings.push(ow);
        if (role === 'front' || role === 'back' || role === 'side') {
          if (sp.heads === 'stone') {
            bx(parts, cu - ww / 2 - 0.1, cu + ww / 2 + 0.1, -0.06, 0.012, e + sill + wh, e + sill + wh + 0.18, trim);
            bx(parts, cu - 0.09, cu + 0.09, -0.08, 0.012, e + sill + wh - 0.05, e + sill + wh + 0.24, trim);
            bx(parts, cu - ww / 2 - 0.06, cu + ww / 2 + 0.06, -0.08, 0.012, e + sill - 0.08, e + sill, trim);
          } else if (sp.heads !== 'none') {
            archOver(parts, cu, ww, e + sill + wh, sp.archCol);
            bx(parts, cu - ww / 2 - 0.05, cu + ww / 2 + 0.05, -0.06, 0.012, e + sill - 0.07, e + sill, trim);
          }
        }
      }
    }
  }
  function archOver(parts, cu, w, z, col) {
    var hw = w / 2 + 0.14;
    var top = arc(cu, z + 0.06, hw, 0.22, 0, 180, 8);
    var pts = [[cu - hw, z], [cu + hw, z]].concat(top);
    poly(parts, pts, -0.045, 0.012, col);
  }

  // ---- the gable on top of a front ----
  function gableTop(parts, L, Eg, tp, type, brick, sp) {
    var hL = L / 2;
    var apex = Eg + hL * tp;
    var roofZ = function (u) { return Eg + (hL - Math.abs(u)) * tp; };
    var V0 = -0.12, V1 = 0.012;
    var base = Eg - 0.45;
    var pts, i;
    var cap = sp.copeCol;
    if (type === 'stepped') {
      var ns = Math.max(3, Math.round(hL / 0.72));
      var sw = hL / (ns + 0.5);
      var zstep = [];
      for (i = 0; i < ns; i++) zstep.push(roofZ(hL - (i + 1) * sw) + 0.4);
      var ztop = apex + 0.75;
      pts = cleanStepped(hL, base, sw, zstep, ztop);
      poly(parts, pts, V0, V1, brick);
      for (i = 0; i < ns; i++) bx(parts, -hL + i * sw, -hL + (i + 1) * sw, V0 - 0.04, V1, zstep[i], zstep[i] + 0.09, cap);
      for (i = 0; i < ns; i++) bx(parts, hL - (i + 1) * sw, hL - i * sw, V0 - 0.04, V1, zstep[i], zstep[i] + 0.09, cap);
      bx(parts, -sw / 2, sw / 2, V0 - 0.04, V1, ztop, ztop + 0.09, cap);
      parts.push({ shape: 'cone', size: [0.22, 0.22, 0.5], at: [0, -0.1, R(ztop + 0.09)], surface: cap });
      return { top: ztop, apex: apex };
    }
    if (type === 'bell') {
      var a = hL * 0.3, zt = apex + 0.25, zb = Eg + 0.55;
      var curve = [];
      for (i = 0; i <= 10; i++) {
        var x = i / 10;
        var u = -hL + (hL - a) * x;
        var zz = zb + (zt - zb) * Math.pow(0.5 - 0.5 * Math.cos(Math.PI * x), 0.8);
        curve.push([u, Math.max(zz, roofZ(u) + 0.25)]);
      }
      var top = arc(0, zt, a, a * 0.9, 180, 0, 10);
      pts = [[-hL, base]].concat(curve).concat(top);
      for (i = curve.length - 1; i >= 0; i--) pts.push([-curve[i][0], curve[i][1]]);
      pts.push([hL, base]);
      poly(parts, pts, V0, V1, brick);
      // sandstone edge along the bell and the crown
      var edge = curve.slice();
      var low = curve.map(function (q) { return [q[0] + 0.0, q[1] - 0.14]; }).reverse();
      poly(parts, edge.concat(low), V0 - 0.03, V0 + 0.01, cap);
      poly(parts, edge.map(function (q) { return [-q[0], q[1]]; }).reverse().concat(low.map(function (q) { return [-q[0], q[1]]; }).reverse()), V0 - 0.03, V0 + 0.01, cap);
      var crown = arc(0, zt, a + 0.12, a * 0.9 + 0.12, 180, 0, 10).concat(arc(0, zt, a - 0.05, a * 0.9 - 0.05, 0, 180, 10));
      poly(parts, crown, V0 - 0.03, V0 + 0.01, cap);
      parts.push({ shape: 'sphere', size: [0.26, 0.26, 0.26], at: [0, -0.13, R(zt + a * 0.9 + 0.08)], surface: cap });
      return { top: zt + a * 0.9, apex: apex };
    }
    if (type === 'neck') {
      var na = hL * 0.3, ledge = Eg + 0.7, zt2 = apex + 0.35;
      var cross = hL - (ledge - Eg) / tp;
      pts = [[-hL, base], [-hL, ledge], [-cross, ledge], [-na, roofZ(na)], [-na, zt2], [na, zt2], [na, roofZ(na)], [cross, ledge], [hL, ledge], [hL, base]];
      poly(parts, pts, V0, V1, brick);
      bx(parts, -hL, -cross, V0 - 0.04, V1, ledge, ledge + 0.1, cap);
      bx(parts, cross, hL, V0 - 0.04, V1, ledge, ledge + 0.1, cap);
      // scrolls beside the neck
      var r = Math.min(1.3, hL - na - 0.35);
      var zr = roofZ(na);
      if (r > 0.5) {
        poly(parts, [[-na, zr - 0.6]].concat(arc(-na, zr - 0.6, r, r * 1.2, 180, 90, 8)), V0 - 0.02, V1, cap);
        poly(parts, [[na, zr - 0.6]].concat(arc(na, zr - 0.6, r, r * 1.2, 0, 90, 8)), V0 - 0.02, V1, cap);
      }
      // pediment on the neck
      poly(parts, [[-na - 0.15, zt2], [na + 0.15, zt2], [0, zt2 + 0.75]], V0 - 0.04, V1, cap);
      bx(parts, -na - 0.12, na + 0.12, V0 - 0.04, V1, zt2 - 0.14, zt2, cap);
      return { top: zt2 + 0.75, apex: apex, neck: na };
    }
    if (type === 'spout') {
      var sw2 = Math.min(0.75, hL * 0.22), zt3 = apex + 0.9;
      pts = [[-hL, base], [-hL, Eg + 0.35], [-sw2, roofZ(sw2) + 0.35], [-sw2, zt3], [sw2, zt3], [sw2, roofZ(sw2) + 0.35], [hL, Eg + 0.35], [hL, base]];
      poly(parts, pts, V0, V1, brick);
      poly(parts, [[-hL, Eg + 0.35], [-sw2, roofZ(sw2) + 0.35], [-sw2, roofZ(sw2) + 0.5], [-hL, Eg + 0.5]], V0 - 0.04, V1, cap);
      poly(parts, [[hL, Eg + 0.35], [hL, Eg + 0.5], [sw2, roofZ(sw2) + 0.5], [sw2, roofZ(sw2) + 0.35]], V0 - 0.04, V1, cap);
      bx(parts, -sw2 - 0.06, sw2 + 0.06, V0 - 0.04, V1, zt3, zt3 + 0.12, cap);
      return { top: zt3, apex: apex, neck: sw2 };
    }
    // plain triangle with a coping
    pts = [[-hL, base], [-hL, Eg + 0.3], [0, apex + 0.3 * Math.sqrt(1 + tp * tp)], [hL, Eg + 0.3], [hL, base]];
    poly(parts, pts, V0, V1, brick);
    var cz = 0.3 * Math.sqrt(1 + tp * tp);
    poly(parts, [[-hL, Eg + 0.3], [0, apex + cz], [0, apex + cz + 0.16], [-hL, Eg + 0.46]], V0 - 0.04, V1, cap);
    poly(parts, [[hL, Eg + 0.3], [hL, Eg + 0.46], [0, apex + cz + 0.16], [0, apex + cz]], V0 - 0.04, V1, cap);
    bx(parts, -hL, -hL + 0.4, V0 - 0.05, V1, Eg - 0.1, Eg + 0.4, cap);
    bx(parts, hL - 0.4, hL, V0 - 0.05, V1, Eg - 0.1, Eg + 0.4, cap);
    return { top: apex + cz + 0.16, apex: apex };
  }
  function cleanStepped(hL, base, sw, zstep, ztop) {
    var ns = zstep.length, pts = [[-hL, base]], i;
    for (i = 0; i < ns; i++) {
      pts.push([-hL + i * sw, zstep[i]]);
      pts.push([-hL + (i + 1) * sw - (i === ns - 1 ? sw / 2 : 0), zstep[i]]);
    }
    // the last step is the centre pinnacle's foot
    pts.pop();
    pts.push([-sw / 2, zstep[ns - 1]]);
    pts.push([-sw / 2, ztop]);
    pts.push([sw / 2, ztop]);
    pts.push([sw / 2, zstep[ns - 1]]);
    for (i = ns - 1; i >= 0; i--) {
      if (i < ns - 1) pts.push([hL - (i + 1) * sw, zstep[i]]);
      pts.push([hL - i * sw, zstep[i]]);
    }
    pts.push([hL, base]);
    // insert the risers: between consecutive points with different heights at different u add a corner
    var out = [pts[0]];
    for (i = 1; i < pts.length; i++) {
      var p = pts[i], q = out[out.length - 1];
      if (Math.abs(p[0] - q[0]) > 0.001 && Math.abs(p[1] - q[1]) > 0.001) {
        if (p[1] > q[1]) out.push([q[0], p[1]]); else out.push([p[0], q[1]]);
      }
      out.push(p);
    }
    return out;
  }

  // details inside a gable: loading doors / windows / hoist
  function gableInside(parts, L, Eg, tp, kind, g, sp) {
    var hL = L / 2, roofZ = function (u) { return Eg + (hL - Math.abs(u)) * tp; };
    var VF = -0.135;
    var z = Eg + 0.25;
    var lv = 0;
    while (true) {
      var dh = kind === 'warehouse' ? 1.6 : 1.1;
      var dw = kind === 'warehouse' ? 1.0 : 0.75;
      if (z + dh > roofZ(dw / 2 + 0.4) - 0.3) break;
      if (kind === 'warehouse') {
        bx(parts, -dw / 2, dw / 2, VF - 0.03, VF + 0.01, z, z + dh, sp.shutCol);
        bx(parts, -0.02, 0.02, VF - 0.045, VF, z + 0.05, z + dh - 0.05, '#2a2a28');
        bx(parts, -dw / 2 - 0.08, dw / 2 + 0.08, VF - 0.02, VF + 0.01, z + dh, z + dh + 0.12, sp.archCol);
        // side windows on the first loft
        if (lv === 0 && roofZ(hL * 0.55 + 0.3) - 0.3 > z + 0.9) {
          var su = hL * 0.55;
          bx(parts, -su - 0.25, -su + 0.25, VF - 0.03, VF + 0.01, z + 0.1, z + 0.9, sp.shutCol);
          bx(parts, su - 0.25, su + 0.25, VF - 0.03, VF + 0.01, z + 0.1, z + 0.9, sp.shutCol);
        }
      } else {
        poly(parts, [[-dw / 2 - 0.08, z - 0.08], [dw / 2 + 0.08, z - 0.08], [dw / 2 + 0.08, z + dh + 0.08], [-dw / 2 - 0.08, z + dh + 0.08]], VF - 0.03, VF + 0.01, sp.frame,
          [[-dw / 2, z], [dw / 2, z], [dw / 2, z + dh], [-dw / 2, z + dh]]);
        bx(parts, -dw / 2, dw / 2, VF + 0.0, VF + 0.012, z, z + dh, '#2c3236');
        bx(parts, -0.025, 0.025, VF - 0.025, VF, z, z + dh, sp.frame);
        if (lv === 0 && roofZ(hL * 0.55 + 0.4) - 0.3 > z + dh) {
          var mu = hL * 0.55;
          parts.push({ shape: 'cylinder', size: [0.55, 0.55, 0.05], at: [R(-mu), R(VF - 0.02), R(z + 0.3)], rotate: [90, 0, 0], surface: sp.frame });
          parts.push({ shape: 'cylinder', size: [0.55, 0.55, 0.05], at: [R(mu), R(VF - 0.02), R(z + 0.3)], rotate: [90, 0, 0], surface: sp.frame });
        }
      }
      z += dh + 0.7;
      lv++;
      if (lv > 2) break;
    }
    if (kind === 'warehouse') {
      // hoist beam with a little hood, rope and hook
      var zh = Math.min(g.apex - 0.55, g.top - 0.9);
      bx(parts, -0.1, 0.1, -1.0, 0.012, zh, zh + 0.22, 'wood:#4a3a2c');
      poly(parts, [[-0.42, zh + 0.22], [0.42, zh + 0.22], [0, zh + 0.62]], -1.1, -0.13, sp.hoodCol);
      parts.push({ shape: 'cylinder', size: [0.03, 0.03, 2.2], at: [0, -0.85, R(zh - 2.2)], surface: '#8a7a5a' });
      bx(parts, -0.06, 0.06, -0.9, -0.8, zh - 2.36, zh - 2.2, '#2b2826');
    }
  }

  function isPainted(id, share) {
    return set.walls === 'mixed' || own(set.walls) ? D.chance(id + 'painted', share) : set.walls === 'painted';
  }

  // ---- unit: one narrow gabled house ----
  function unit(id, o, n, kind, gtype, wrapL, wrapR, sideL, sideR, deep, use) {
    var brick = 'brick:' + (own(set.walls) || D.pick(id + 'brick', WALLS[set.walls]));
    var painted = isPainted(id, kind === 'merchant' ? 0.32 : 0.1);
    var surf = painted ? 'plaster:' + (own(set.walls) || D.pick(id + 'paint', ['#ece6d6', '#e2cf9a', '#b9c7bf', '#ead8bd', '#d5dad2', '#f0e6c8', '#c9b28a'])) : brick;
    var darker = 'brick:' + D.pick(id + 'dark', ['#4a2620', '#5a2a22', '#3f2420']);
    var archCol = painted ? trim : D.chance(id + 'archstone', 0.3) ? trim : darker;
    var pitch = D.between(id + 'pitch', 52, 60), tp = Math.tan(pitch * Math.PI / 180);
    var loops = [];
    for (var k = 0; k < n; k++) { var lp = wallLoop(id + '-f' + k, o, t, surf); loops.push(lp); addLoop(k, lp, id); }
    var L = o[2] - o[0];
    var sp = {
      id: id, kind: kind, brick: surf, darker: darker, archCol: archCol,
      frame: set.frames,
      shutCol: accent || D.pick(id + 'shut', ['#4f7d5a', '#a8442e', '#5f8fa8', '#d1a548', '#3f6b52', '#e6e0cf', '#b9553a']),
      doorCol: accent || D.pick(id + 'door', ['#3f6b52', '#2f5a7a', 'wood:#7a5236', '#a8442e', '#c49a3a']),
      hoodCol: D.chance(id + 'hoodwood', 0.5) ? 'planks:#4a3a2c' : roofCol,
      copeCol: painted ? '#f1ede2' : (D.chance(id + 'copestone', 0.6) ? trim : darker),
      bands: D.pick(id + 'bands', kind === 'merchant' ? ['stone', 'stone', 'brick', 'none'] : ['brick', 'none', 'stone']),
      heads: kind === 'merchant' ? D.pick(id + 'heads', ['stone', 'stone', 'arch']) : 'arch',
      anchors: D.chance(id + 'anchors', kind === 'warehouse' ? 0.8 : 0.4),
      winW: kind === 'merchant' ? D.between(id + 'winw', 0.95, 1.2) : D.between(id + 'winw', 0.8, 1.0),
      parts: []
    };
    // columns of openings
    var cols = [];
    var ncol = kind === 'merchant' ? (L > 6.6 ? 3 : 2) : (L > 6.4 ? 3 : 1);
    var span = L * (ncol === 3 ? 0.31 : 0.23);
    var shop = !plot.use && kind === 'merchant' && D.chance(id + 'shop', sq ? 0.75 : 0.55);
    sp.awning = 'stripes:' + (own(set.accent) || D.pick(id + 'awning', ['#a8442e', '#3f6b52', '#2f5a7a', '#c49a3a']));
    var doorCol = kind === 'merchant' ? (ncol === 3 ? D.pick(id + 'doorc', [0, 1, 2, 1]) : D.whole(id + 'doorc', 0, 1)) : -1;
    for (var c = 0; c < ncol; c++) {
      var u = ncol === 1 ? 0 : -span + c * (2 * span / (ncol - 1));
      var room = ncol === 1 ? L - 1.2 : 2 * span / (ncol - 1);
      (function (c, u, room) {
        var col = { u: u, room: room };
        if (kind === 'warehouse') {
          var centre = ncol === 1 || c === 1;
          col.what = function (k) { return centre ? (k === 0 ? 'bigdoor' : 'loading') : (k === 0 ? 'small' : 'win'); };
        } else {
          col.what = function (k) { return k === 0 && c === doorCol ? 'door' : (k === 0 && shop ? 'shop' : 'win'); };
        }
        cols.push(col);
      })(c, u, room);
    }
    var walls = loops.map(function (l) { return l.south; });
    var ff = face(o, 'south');
    sp.f = ff; sp.walls = walls; sp.n = n; sp.cols = cols; sp.role = 'front'; sp.wrapL = wrapL; sp.wrapR = wrapR;
    let rear
    if (use) {
      // The merchant takes the left bays. A separate stoop under a fanlight leads upstairs.
      const [w, s, e, y] = loops[0].c
      const split = R(e - (n > 1 ? 2.45 : 0))
      const ground = floors[0]
      const shop = ground.rooms.at(-1)
      shop.use = use
      shop.outline = [[R(w), R(s)], [split, R(s)], [split, R(y)], [R(w), R(y)]]
      if (n > 1) {
        ground.rooms.push(roomOf(id + '-passage', 'Passage', [split, s, e, y], 'stone', 'plaster'))
        ground.walls.push({ id: id + '-partition', from: [split, R(s)], to: [split, R(y)], thickness: 0.16, exterior: false, openings: [] })
      }
      const col = (u, room, what, key) => ({ u, room, what: () => what, id: key })
      const left = -L / 2 + t / 2
      const end = left + split - w
      const panes = Math.max(1, Math.round((end - left - 1.94) / 2.28))
      const bay = (end - left - 1.94) / panes
      sp.ground = [col(left + 0.94, 1.85, 'door', id + '-door')]
      for (let i = 0; i < panes; i++) sp.ground.push(col(left + 1.94 + bay * (i + 0.5), bay, 'shop'))
      rear = [col(-left - 1, 1.85, 'door', id + '-yard'), col(0.82 - end, 1.45, 'win')]
      if (n > 1) {
        sp.ground.push(col(end + 1.22, 1.85, 'door', id + '-flats'))
        rear.push(col(-end - 1.22, 1.85, 'win'))
      }
      // A painted fascia across the leading edge of the striped shades.
      const z = el[0] + 2.51
      const a = left + 1.94
      bx(sp.parts, a, end, -1.11, -1, z, z + 0.45, sp.doorCol)
      sp.parts.at(-1).rest = true
      sp.parts.push({ shape: 'text', text: use.toUpperCase(), font: 'serif', at: [R((a + end) / 2), -1.12, R(z + 0.065)], size: [R(end - a - 0.14), 0.01, 0.32], surface: '#fff3cd' })
    }
    brickFront(sp);
    var Eg = el[n - 1] + hs[n - 1];
    // cornice at the foot of the gable
    bx(sp.parts, -L / 2 - (wrapL ? 0.06 : 0), L / 2 + (wrapR ? 0.06 : 0), -0.2, 0.012, Eg - 0.5, Eg - 0.36, sp.copeCol);
    var g = gableTop(sp.parts, L, Eg, tp, gtype, surf, sp);
    gableInside(sp.parts, L, Eg, tp, kind, g, sp);
    objects.push(facadeObject('front-' + id, 'front of ' + id, ff, sp.parts));

    // back: rows of windows, bands, and the same gable as the front
    var bparts = [];
    var fb = face(o, 'north');
    var bcols = [];
    var nb2 = L > 6.4 ? 3 : 2;
    var bspan = L * (nb2 === 3 ? 0.3 : 0.22);
    for (var b = 0; b < nb2; b++) (function (b, u) {
      var mid = nb2 === 3 ? b === 1 : b === 0;
      bcols.push({ u: u, room: nb2 === 3 ? bspan : 2 * bspan, what: function (k) { return kind === 'warehouse' && mid ? (k === 0 ? 'bigdoor' : 'loading') : (kind === 'merchant' ? 'win' : 'small'); } });
    })(b, -bspan + b * (2 * bspan / (nb2 - 1)));
    brickFront({ f: fb, ground: rear, walls: loops.map(function (l) { return l.north; }), n: n, cols: bcols, role: 'back', wrapL: wrapR, wrapR: wrapL, kind: kind, brick: surf, darker: darker, archCol: archCol, frame: sp.frame, shutCol: sp.shutCol, doorCol: sp.doorCol, bands: sp.bands, heads: 'none', anchors: false, winW: sp.winW * 0.9, id: id + 'b', parts: bparts });
    bx(bparts, -L / 2 - (wrapR ? 0.06 : 0), L / 2 + (wrapL ? 0.06 : 0), -0.2, 0.012, Eg - 0.5, Eg - 0.36, sp.copeCol);
    var gb = gableTop(bparts, L, Eg, tp, gtype, surf, sp);
    gableInside(bparts, L, Eg, tp, kind, gb, sp);
    objects.push(facadeObject('back-' + id, 'back of ' + id, fb, bparts));

    // open sides get a few small windows; party and neighbour walls stay blind
    var sides = [['west', sideL], ['east', sideR]];
    for (var s2 = 0; s2 < 2; s2++) {
      if (sides[s2][1] === 'party') continue;
      var sd = sides[s2][0];
      var fs = face(o, sd);
      var sparts = [];
      var nsc = Math.max(2, Math.round((fs.L - 1.6) / 2.9));
      var scols = [];
      for (var sc = 0; sc < nsc; sc++) (function (sc) {
        scols.push({ u: -fs.L / 2 + 1.0 + (sc + 0.5) * (fs.L - 2.0) / nsc, room: (fs.L - 2.0) / nsc, what: function (k) { return k === 0 && sc % 2 === 1 ? null : 'small'; } });
      })(sc);
      brickFront({ f: fs, walls: loops.map(function (l) { return l[sd]; }), n: n, cols: scols, role: 'side', wrapL: false, wrapR: false, kind: kind, brick: surf, darker: darker, archCol: archCol, frame: sp.frame, shutCol: sp.shutCol, doorCol: sp.doorCol, bands: sp.bands, heads: 'none', anchors: false, winW: 0.95, id: id + sd[0], parts: sparts });
      bx(sparts, -fs.L / 2, fs.L / 2, -0.2, 0.012, Eg - 0.5, Eg - 0.36, sp.copeCol);
      objects.push(facadeObject('side-' + id + '-' + sd, sd + ' side of ' + id, fs, sparts));
    }
    var items = [];
    if (D.chance(id + 'chim', 0.7)) items.push({ id: id + '-chimney', type: 'chimney', position: [R(D.chance(id + 'chimside', 0.5) ? o[0] + 0.5 : o[2] - 0.5), R(o[1] + (o[3] - o[1]) * D.between(id + 'chimy', 0.35, 0.7))], size: [0.5, 0.7], surface: darker });
    roofs.push({ id: id + '-roof', type: 'gable', rect: [R(o[0]), R(o[1]), R(o[2]), R(o[3])], eaves: R(Eg), pitch: R(pitch), ridge: 'y', overhang: 0.05, surface: roofCol, items: items });
    return sp;
  }

  // ---- broad house with eaves to the front, a cornice and a cross gable or a tower ----
  function broad(id, o, n, withTower) {
    var brick = 'brick:' + (own(set.walls) || D.pick(id + 'brick', WALLS[set.walls]));
    var painted = !withTower && isPainted(id, 0.25);
    var surf = painted ? 'plaster:' + (own(set.walls) || D.pick(id + 'paint', ['#ece6d6', '#d9cba5', '#e3d3b8'])) : brick;
    var darker = 'brick:' + D.pick(id + 'dark', ['#4a2620', '#5a2a22', '#3f2420']);
    var pitch = D.between(id + 'pitch', 46, 54), tp = Math.tan(pitch * Math.PI / 180);
    var L = o[2] - o[0], dd = o[3] - o[1];
    var Eg = el[n - 1] + hs[n - 1];
    var sp = {
      id: id, kind: 'merchant', brick: surf, darker: darker, archCol: trim, frame: set.frames,
      shutCol: accent || D.pick(id + 'shut', ['#2f4a3a', '#1f2a2e', '#3d5a6a']), doorCol: accent || D.pick(id + 'door', ['#2f4a3a', '#1f2a2e', 'wood:#5a3a26', '#33415a']),
      hoodCol: roofCol, copeCol: trim, bands: 'stone', heads: 'stone', anchors: false, winW: D.between(id + 'winw', 1.0, 1.2), parts: []
    };
    var T = withTower ? clamp(L * 0.32, 3.8, 4.6) : 0, pj = withTower ? 0.9 : 0;
    var tx0 = (o[0] + o[2]) / 2 - T / 2, tx1 = tx0 + T;
    var loops = [];
    for (var k = 0; k < n; k++) {
      var lp;
      if (withTower) lp = towerLoop(id + '-f' + k, o, tx0, tx1, pj, surf);
      else lp = wallLoop(id + '-f' + k, o, t, surf);
      loops.push(lp);
      while (floors.length <= k) floors.push({ id: 'f' + floors.length, name: floors.length === 0 ? 'ground floor' : 'floor ' + floors.length, height: hs[floors.length], elevation: R(el[floors.length]), walls: [], rooms: [] });
      for (var wi = 0; wi < lp.list.length; wi++) floors[k].walls.push(lp.list[wi]);
      floors[k].rooms.push(lp.room || roomOf('r' + k + '-' + id, 'hall ' + k, lp.c, 'planks', 'plaster:#ece6da'));
    }
    // front columns
    var nc = Math.max(3, Math.round(L / 2.3));
    if (withTower && nc % 2 === 0) nc++;
    var cols = [];
    for (var c = 0; c < nc; c++) {
      (function (c) {
        var u = -L / 2 + (c + 0.5) * L / nc;
        var inTower = withTower && Math.abs(u) < T / 2 + 0.6;
        cols.push({ u: u, room: L / nc, what: function (k) { return inTower ? null : (k === 0 && !withTower && c === Math.floor(nc / 2) ? 'door' : 'win'); } });
      })(c);
    }
    var ff = face(o, 'south');
    var front = withTower ? loops.map(function (l) { return l.fronts; }) : loops.map(function (l) { return l.south; });
    sp.f = ff; sp.n = n; sp.cols = cols; sp.role = 'front'; sp.wrapL = true; sp.wrapR = true;
    sp.walls = front;
    if (withTower) {
      sp.gap = [-T / 2, T / 2];
      // the main front is split by the tower: each opening goes to the piece of wall it lies on
      sp.walls = loops.map(function (l) {
        return { openings: { push: function (op) {
          var u = op.at - (L / 2 - t / 2);
          if (u < 0) l.frontW.openings.push(op);
          else { op.at = R(u - T / 2 + t / 2); l.frontE.openings.push(op); }
        } } };
      });
    }
    brickFront(sp);
    // cornice along the eaves
    hbar(sp.parts, sp.gap, -L / 2 - 0.06, L / 2 + 0.06, -0.32, 0.012, Eg - 0.32, Eg - 0.02, trim);
    hbar(sp.parts, sp.gap, -L / 2 - 0.06, L / 2 + 0.06, -0.2, 0.012, Eg - 0.5, Eg - 0.32, darker);
    objects.push(facadeObject('front-' + id, 'front of ' + id, ff, sp.parts, withTower ? pj + 0.1 : 0));
    // back and gable ends
    var fb = face(o, 'north'), bparts = [];
    var bcols = [];
    for (var b = 0; b < nc; b += 2) (function (b) { bcols.push({ u: L / 2 - (b + 0.5) * L / nc, room: L / nc, what: function (k) { return 'small'; } }); })(b);
    brickFront({ f: fb, walls: loops.map(function (l) { return l.north; }), n: n, cols: bcols, role: 'back', wrapL: true, wrapR: true, kind: 'merchant', brick: surf, darker: darker, archCol: trim, frame: set.frames, shutCol: sp.shutCol, doorCol: sp.doorCol, bands: 'none', heads: 'none', anchors: false, winW: 0.9, id: id + 'b', parts: bparts });
    objects.push(facadeObject('back-' + id, 'back of ' + id, fb, bparts));
    var sides = ['west', 'east'];
    for (var s = 0; s < 2; s++) {
      var fs = face(o, sides[s]), sparts = [];
      var hd = dd / 2, apex = Eg + hd * tp;
      var gt = D.chance(id + 'sidegable' + s, 0.5) ? 'stepped' : 'plain';
      if (gt === 'stepped') { var gg = gableTop(sparts, dd, Eg, tp, 'stepped', surf, sp); }
      else poly(sparts, [[-hd, Eg - 0.05], [hd, Eg - 0.05], [hd, Eg + 0.25], [0, apex + 0.3], [-hd, Eg + 0.25]], -0.1, 0.012, surf);
      var open = plot.edges[s === 0 ? 'left' : 'right'] === 'open' || plot.edges[s === 0 ? 'left' : 'right'] === 'water';
      if (open) {
        var scols = [{ u: -dd * 0.25, room: 1.4, what: function (k) { return 'small'; } }, { u: dd * 0.25, room: 1.4, what: function (k) { return 'small'; } }];
        brickFront({ f: fs, walls: loops.map(function (l) { return l[sides[s]]; }), n: n, cols: scols, role: 'side', wrapL: false, wrapR: false, kind: 'merchant', brick: surf, darker: darker, archCol: trim, frame: set.frames, shutCol: sp.shutCol, doorCol: sp.doorCol, bands: 'none', heads: 'none', anchors: true, winW: 0.8, id: id + sides[s][0], parts: sparts });
      } else bx(sparts, -hd, hd, -0.06, 0.012, 0, el[0] + 0.3, plinthCol);
      objects.push(facadeObject('side-' + id + '-' + sides[s], sides[s] + ' gable of ' + id, fs, sparts));
    }
    roofs.push({ id: id + '-roof', type: 'gable', rect: [R(o[0]), R(o[1]), R(o[2]), R(o[3])], eaves: R(Eg), pitch: R(pitch), ridge: 'x', overhang: 0.12, surface: roofCol,
      items: [{ id: id + '-chim-w', type: 'chimney', position: [R(o[0] + 0.7), R(o[1] + dd * 0.55)], size: [0.55, 0.7], surface: darker }, { id: id + '-chim-e', type: 'chimney', position: [R(o[2] - 0.7), R(o[1] + dd * 0.55)], size: [0.55, 0.7], surface: darker }] });
    return { sp: sp, Eg: Eg, tp: tp, T: T, pj: pj, tx0: tx0, tx1: tx1, surf: surf, darker: darker, loops: loops };
  }

  // floor outline with a tower standing forward out of the middle of the front
  function towerLoop(prefix, o, tx0, tx1, pj, surface) {
    var h = t / 2;
    var y0 = o[1], y1 = o[3];
    var pts = [[o[0] + h, y0 + h], [tx0 + h, y0 + h], [tx0 + h, y0 - pj + h], [tx1 - h, y0 - pj + h], [tx1 - h, y0 + h], [o[2] - h, y0 + h], [o[2] - h, y1 - h], [o[0] + h, y1 - h]];
    var names = ['sw', 'tw', 'ts', 'te', 'se', 'e', 'n', 'w'];
    var list = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      list.push({ id: prefix + '-' + names[i], from: [R(a[0]), R(a[1])], to: [R(b[0]), R(b[1])], thickness: t, exterior: true, surface: surface, openings: [] });
    }
    return {
      list: list, frontW: list[0], frontE: list[4], towerFront: list[2], towerW: list[1], towerE: list[3], east: list[5], north: list[6], west: list[7],
      room: { id: 'r-' + prefix, name: 'hall', outline: pts.map(function (p) { return [R(p[0]), R(p[1])]; }), floor: 'planks', walls: 'plaster:#ece6da' }
    };
  }

  // ---------------- layout ----------------
  var fm = D.between('front', 0.95, 1.35);
  var mL = nb('left') ? D.between('gapL', 0.14, 0.22) : D.between('alleyL', 1.0, 2.2);
  var mR = nb('right') ? D.between('gapR', 0.14, 0.22) : D.between('alleyR', 1.0, 2.2);
  if (plot.row || plot.use?.length) mL = mR = 0.1;
  var avail = W - mL - mR;
  var depthMax = P - fm - 2.6;
  var built = [];
  var goodsAt = [];

  if (tower || (!plot.use && sq && D.chance('broad', 0.5) && avail >= 9.5)) {
    var bw = Math.min(avail, tower ? 13.5 : D.between('broadw', 10, 13));
    var bx0 = mL + (avail - bw) * (nb('left') ? 0 : nb('right') ? 1 : 0.5);
    var bd = Math.min(depthMax, D.between('broadd', 9.5, 11.5));
    var nst = STOREYS[set.storeys] || (tower ? 3 : D.whole('broadn', 3, 4));
    var o = [bx0, fm, bx0 + bw, fm + bd];
    var info = broad('hall', o, nst, tower);
    if (tower) buildTower(info, o, nst);
    built.push(o);
  } else {
    const minimum = (use) => use === 'tavern' ? 8.1 : use === 'gallery' ? 6.6 : 6.1
    const pair = minimum(trade(0)) + minimum(trade(1))
    var twin = plot.use?.length ? avail >= pair && (plot.use.length > 1 || D.chance('twin', 0.6)) : avail >= 12.4 && D.chance('twin', 0.6);
    var units = twin ? 2 : 1;
    var ws = [];
    if (plot.use?.length) {
      const spare = (avail - pair) / 2
      ws = twin ? [minimum(trade(0)) + spare, minimum(trade(1)) + spare] : [Math.min(avail, D.between('merchant', 8.2, 9.6))]
    } else if (twin) {
      var a1 = D.between('uw1', 5.6, Math.min(8.2, avail - 5.8));
      var a2 = Math.min(avail - a1, D.between('uw2', 5.6, 8.2));
      ws = [a1, a2];
    } else ws = [plot.row ? avail : Math.min(avail, D.between('uw', 5.8, sq ? 9.5 : 8.4))];
    var used = ws.reduce(function (a, b) { return a + b; }, 0);
    var start = mL + (avail - used) * (nb('left') && !nb('right') ? 0 : nb('right') && !nb('left') ? 1 : D.between('slide', 0, 1));
    var x = start;
    var lastKind = null;
    for (var ui = 0; ui < units; ui++) {
      var uid = 'u' + (ui + 1);
      var kind = plot.use ? 'merchant' : lastKind === 'warehouse' ? (D.chance(uid + 'kind', 0.7) ? 'merchant' : 'warehouse') : (D.chance(uid + 'kind', sq ? 0.3 : 0.55) ? 'warehouse' : 'merchant');
      lastKind = kind;
      var gtypes = kind === 'warehouse' ? ['spout', 'stepped', 'spout', 'plain', 'stepped', 'neck'] : ['stepped', 'bell', 'neck', 'stepped', 'bell', 'neck', 'spout'];
      var gt = set.gables === 'mixed' ? D.pick(uid + 'gable', gtypes) : set.gables;
      var n = STOREYS[set.storeys] || (kind === 'warehouse' ? D.whole(uid + 'n', 3, 5) : D.whole(uid + 'n', 3, 4));
      if (trade(ui) && ws[ui] < minimum(trade(ui))) n = 1
      var ud = Math.min(depthMax, D.between(uid + 'd', 8.5, 11.5));
      var setback = ui > 0 ? D.between(uid + 'setback', 0, 0.25) : 0;
      var o2 = [x, fm + setback, x + ws[ui], fm + setback + ud];
      var leftEdge = ui > 0 ? 'party' : (nb('left') && x - mL < 0.6 ? 'neighbour' : 'open');
      var rightEdge = ui < units - 1 ? 'party' : (nb('right') && W - mR - (x + ws[ui]) < 0.6 ? 'neighbour' : 'open');
      unit(uid, o2, n, kind, gt, leftEdge !== 'party', rightEdge !== 'party', leftEdge, rightEdge, ud, trade(ui));
      if (kind === 'warehouse') goodsAt.push({ x: o2[0] + 0.45, y: o2[1] - 0.5, room: ws[ui] / 2 - 1.0 - 0.45 });
      built.push(o2);
      x += ws[ui];
    }
  }

  function buildTower(info, o, nst) {
    var T = info.T, pj = info.pj, tx0 = info.tx0, tx1 = info.tx1;
    var ty0 = o[1] - pj, ty1 = ty0 + T;
    var surf = info.surf;
    var tparts = [];
    var tf = face([tx0, ty0, tx1, ty1], 'south');
    // tower storeys above the main eaves
    var extra = 3;
    for (var k = nst; k < nst + extra; k++) {
      var lp = wallLoop('tw-f' + k, [tx0, ty0, tx1, ty1], t, surf);
      while (floors.length <= k) floors.push({ id: 'f' + floors.length, name: 'tower ' + (floors.length - nst + 1), height: hs[floors.length], elevation: R(el[floors.length]), walls: [], rooms: [] });
      for (var i = 0; i < 4; i++) floors[k].walls.push(lp.list[i]);
      floors[k].rooms.push(roomOf('r-tower-' + k, 'tower room', lp.c, 'planks', 'plaster:#ece6da'));
      var sides = ['south', 'east', 'west', 'north'];
      for (var s = 0; s < 4; s++) {
        if (k === nst && s > 0) continue;
        var top = k === nst + extra - 1;
        var ww = top ? 0.9 : 0.75, wh = Math.min(hs[k] - 1.0, top ? 1.9 : 1.5);
        lp[sides[s]].openings.push({ id: 'tw-w' + k + sides[s][0], type: 'window', at: R(T / 2 - t / 2), width: ww, height: R(wh), sill: R(top ? 0.5 : 0.75), surface: set.frames, panes: 2 });
      }
    }
    // tower base: portal in the front, windows above
    var L0 = info.loops;
    for (var k2 = 0; k2 < nst; k2++) {
      var tw = L0[k2].towerFront;
      if (k2 === 0) tw.openings.push({ id: 'portal', type: 'door', at: R(T / 2 - t / 2), width: 1.5, height: R(Math.min(2.8, hs[0] - 0.5)), sill: 0, surface: info.sp.doorCol });
      else tw.openings.push({ id: 'tw-l' + k2, type: 'window', at: R(T / 2 - t / 2), width: 1.0, height: R(hs[k2] - 1.1), sill: 0.7, surface: set.frames, panes: 2 });
    }
    var Etop = el[nst + extra - 1] + hs[nst + extra - 1];
    var hT = T / 2;
    // portal case, quoins, bands, clock
    cutBar(tparts, [[-0.96, 0.96]], -hT - 0.06, hT + 0.06, -0.06, 0.012, 0, el[0] + 0.3, plinthCol);
    bx(tparts, -0.95, -0.77, -0.1, 0.012, el[0], el[0] + 3.3, trim);
    bx(tparts, 0.77, 0.95, -0.1, 0.012, el[0], el[0] + 3.3, trim);
    tparts.push({ shape: 'outline', outline: [[-1.05, R(el[0] + 3.3)], [1.05, R(el[0] + 3.3)]].concat(arc(0, el[0] + 3.3, 1.05, 0.55, 0, 180, 10).map(function (p) { return [R(p[0]), R(p[1])]; })), thick: 0.12, at: [0, -0.05, 0], surface: trim });
    bx(tparts, -0.95, 0.95, -0.2, -0.06, 0, el[0], plinthCol);
    for (var q = 1; q < nst + extra; q++) bx(tparts, -hT - 0.06, hT + 0.06, -0.08, 0.012, el[q] - 0.2, el[q] - 0.06, trim);
    for (var zq = el[0] + 0.3; zq < Etop - 0.5; zq += 0.9) {
      bx(tparts, -hT - 0.06, -hT + 0.4, -0.05, 0.012, zq, zq + 0.45, trim);
      bx(tparts, hT - 0.4, hT + 0.06, -0.05, 0.012, zq, zq + 0.45, trim);
    }
    var cz = el[nst + extra - 2] + hs[nst + extra - 2] * 0.5;
    tparts.push({ shape: 'cylinder', size: [1.5, 1.5, 0.08], at: [0, -0.06, R(cz - 0.75)], rotate: [90, 0, 0], surface: '#20262b' });
    tparts.push({ shape: 'cylinder', size: [1.3, 1.3, 0.06], at: [0, -0.1, R(cz - 0.65)], rotate: [90, 0, 0], surface: '#efe8d4' });
    bx(tparts, -0.025, 0.025, -0.16, -0.12, cz - 0.05, cz + 0.45, '#20262b');
    bx(tparts, -0.025, 0.33, -0.17, -0.13, cz - 0.03, cz + 0.02, '#20262b');
    // gallery cornice under the spire
    bx(tparts, -hT - 0.12, hT + 0.12, -0.25, 0.012, Etop - 0.3, Etop - 0.05, trim);
    objects.push(facadeObject('tower-front', 'tower front', tf, tparts));
    roofs.push({ id: 'spire', type: 'hip', rect: [R(tx0), R(ty0), R(tx1), R(ty1)], eaves: R(Etop), pitch: 74, overhang: 0.15, surface: 'metal:#5f8f7a', items: [] });
  }

  // ---- ground: cobbles in front, a small yard behind ----
  zones.push({ id: 'cobbles', name: 'cobbles', outline: [[0, 0], [R(W), 0], [R(W), R(fm)], [0, R(fm)]], surface: 'paving:#8f8a82' });
  var backY = 0;
  for (var bi = 0; bi < built.length; bi++) backY = Math.max(backY, built[bi][3]);
  if (P - backY > 1.5) zones.push({ id: 'yard', name: 'yard', outline: [[0.2, R(backY + 0.2)], [R(W - 0.2), R(backY + 0.2)], [R(W - 0.2), R(P - 0.2)], [0.2, R(P - 0.2)]], surface: 'paving:#a39d92' });
  // goods by the warehouse doors, a lamp, a tree in the yard
  for (var gi = 0; gi < goodsAt.length; gi++) {
    var gs = goodsAt[gi];
    var nbar = Math.min(D.whole('barrels' + gi, 1, 3), Math.floor((gs.room - 0.4) / 0.66));
    if (nbar < 1) continue;
    var gparts = [];
    for (var b2 = 0; b2 < nbar; b2++) {
      gparts.push({ shape: 'turned', size: [0.6, 0.6, 0.85], at: [R(b2 * 0.66), 0, 0], profile: [[0.82, 0], [0.95, 0.25], [1, 0.5], [0.95, 0.75], [0.82, 1]], surface: 'wood:#7a5a3a' });
      gparts.push({ shape: 'cylinder', size: [0.61, 0.61, 0.04], at: [R(b2 * 0.66), 0, 0.18], surface: '#3b3633' });
      gparts.push({ shape: 'cylinder', size: [0.61, 0.61, 0.04], at: [R(b2 * 0.66), 0, 0.64], surface: '#3b3633' });
    }
    if (nbar * 0.66 + 0.5 < gs.room - 0.2 && D.chance('crate' + gi, 0.6)) bx(gparts, nbar * 0.66 - 0.25, nbar * 0.66 + 0.4, -0.3, 0.3, 0, 0.6, 'planks:#9a7a52');
    objects.push({ id: 'goods-' + gi, type: 'custom', name: 'barrels and crates', position: [R(gs.x), R(gs.y)], rotation: 0, parts: gparts });
  }
  if (P - backY > 4 && D.chance('yardtree', 0.5)) {
    var tsz = D.between('treesize', 3, 4.2);
    objects.push({ id: 'tree', type: 'tree', position: [R(D.between('treex', 2, W - 2)), R(backY + Math.min(P - backY - 1.5, 2.8))], rotation: 0, size: [R(tsz), R(tsz), R(tsz * 1.3)] });
  }
  if (P - backY > 3 && D.chance('shed', 0.5)) {
    objects.push({ id: 'shed', type: 'gardenshed', position: [R(W - 1.6), R(P - 1.25)], rotation: 180, accent: roofCol.replace('rooftiles:', '') });
  }
  if (D.chance('lamp', sq ? 0.8 : 0.35)) objects.push({ id: 'lamp', type: 'streetlamp', position: [R(W - 0.4), 0.35], rotation: 0, surface: '#2b2b2b' });

  // drop empty rooms (each floor needs at least one room) and return
  return {
    version: 1,
    name: (tower ? 'Hall with tower ' : 'Harbour house ') + plot.id,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'paving:#9a958c', plot: [0, 0, R(W), R(P)], zones: zones },
    materials: {},
    floors: floors,
    roofs: roofs,
    objects: objects
  };
}
