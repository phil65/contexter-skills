import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// Timber-framed village, central Europe.
// Two or three storeys of dark oak framing over pale infill, jettied upper floors,
// steep red-brown tile roofs; gables to the street or eaves with a cross gable.

export const meta = {
  about: 'Timber-framed houses: dark oak over pale plaster, upper floors that reach out, steep roofs',
  roles: ['house', 'townhouse'],
  tags: ['medieval', 'central-european', 'village', 'timber-frame', 'rustic'],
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
// A facade frame: origin in the middle of the outer face, u to the right seen from outside, v < 0 outwards.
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
// a frame around a window: board with a hole
function surround(list, u0, u1, z0, z1, m, v0, v1, surface) {
  poly(list, [[u0 - m, z0 - m], [u1 + m, z0 - m], [u1 + m, z1 + m], [u0 - m, z1 + m]], v0, v1, surface,
    [[u0, z0], [u1, z0], [u1, z1], [u0, z1]]);
}
// a brace: bottom segment [b0,b1] at zb, top segment [t0,t1] at zt
function brace(list, b0, b1, zb, t0, t1, zt, v0, v1, surface) {
  if (zt - zb < 0.25) return;
  poly(list, [[b0, zb], [b1, zb], [t1, zt], [t0, zt]], v0, v1, surface);
}
// Pairs of parts that mirror each other across u = 0 become one part with mirror "x".
function compress(parts) {
  function key(p, flip) {
    if (p.shape === 'box' || p.shape === 'sphere' || p.shape === 'cushion' || p.shape === 'cylinder') {
      return p.shape + '|' + p.size.join(',') + '|' + (flip ? -p.at[0] : p.at[0]) + ',' + p.at[1] + ',' + p.at[2] + '|' + p.surface;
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
    if (cand) {
      for (var m = 0; m < cand.length; m++) {
        if (!used[cand[m]]) { used[cand[m]] = true; p.mirror = 'x'; break; }
      }
    }
    out.push(p);
  }
  return out;
}
function facadeObject(id, name, f, parts) {
  return { id: id, type: 'custom', name: name, position: [R(f.pos[0]), R(f.pos[1])], rotation: f.rot, parts: compress(parts) };
}

// ---------- the style ----------
export const hears = ['use']
export const room = { wide: [11, 14.5], deep: 17 }

export const options = {
  storeys: {
    type: 'string', enum: ['mixed', 'two', 'three'], default: 'mixed',
    description: 'Storeys below the roof; mixed: two, and more often three at the square',
  },
  pitch: {
    type: 'integer', minimum: 42, maximum: 60, default: 51,
    description: 'How steep the roofs are, in degrees; each house is a little different',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow', 'colorful'] }, { format: 'color' }], default: 'mixed',
    description: 'The plaster between the beams',
  },
  framing: {
    type: 'string', enum: ['plain', 'mixed', 'rich'], default: 'mixed',
    description: 'Only posts and rails, or crossed beams all over, also on the ground floor',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'All wood: the frames, boards in the gables, benches, fences',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'The tiles on the roofs',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Shutters and doors',
  },
} as const

const INFILL = {
  mixed: ['#f3eee2', '#f1e9d6', '#ece0c2', '#efdcd0', '#e9e6dc', '#ead8aa', '#f4f0e8', '#e3e5d8', '#f0e2c8', '#f2ece0'],
  white: ['#f6f3ea', '#f3eee2', '#efebe0', '#f4f0e8'],
  yellow: ['#ead8aa', '#e8cf98', '#ecd9a4', '#e3c48a'],
  colorful: ['#e3b9a2', '#c9d6bd', '#bfd0d8', '#e8cf98', '#d9a08c'],
}
const STOREYS = { two: 2, three: 3 }
/** A color that is set; nothing for a word, which the dice are for. */
const own = (value) => value[0] === '#' ? value : '';

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  var D = dice;
  var W = plot.wide, P = plot.deep, sq = plot.at === 'square';
  var nb = function (s) { return plot.edges[s] === 'neighbour'; };

  // palette: dark oak or ox-blood timber, pale lime infill, red-brown tiles
  var woodOr = function (usual) { return 'wood:' + (own(set.wood) || usual); };
  var timber = own(set.wood) ? 'wood:' + set.wood : D.pick('timber', ['#3a2a20', '#4b3425', '#5b2f25', '#2f2b29', '#664028', '#433a35', '#523a2a', '#6e2f26', '#4a2c22']);
  var infill = D.pick('infill', INFILL[set.walls] || [set.walls]);
  var roofCol = 'rooftiles:' + (own(set.roof) || D.pick('roofcol', ['#9a4732', '#8a3f2e', '#7a4334', '#a45a3c', '#6e3d31', '#93503a', '#844a3b', '#5f4840']));
  var gfStyle = set.framing === 'rich' ? 'frame' : D.pick('gf', ['frame', 'frame', 'frame', 'stone', 'plaster', 'plaster']);
  var stoneCol = 'stone:' + D.pick('stonecol', ['#b9ab93', '#a99e8b', '#c4b59b', '#9f9585', '#b5a58a']);
  var gfSurface = gfStyle === 'stone' ? stoneCol
    : gfStyle === 'plaster' ? 'plaster:' + D.pick('gfcol', set.walls === 'mixed' ? ['#e8dcc2', '#d9c49e', '#e6e0d3', '#cfb68f', '#e4d0b3', '#dfe0d6'] : INFILL[set.walls] || [set.walls])
      : 'plaster:' + infill;
  var upSurface = 'plaster:' + infill;
  var winFrame = D.pick('wframe', ['#f4f1e8', '#f4f1e8', '#eee6d4', '#f4f1e8', '#d9d2c0', timber]);
  var accent = own(set.accent) ? 'wood:' + set.accent : null;
  var shutters = D.chance('shut', 0.38) ? accent || D.pick('shutcol', ['#4f6b4c', '#7a2f2a', '#55697d', '#6b5a3a', '#3f5d57', '#8a6a3a']) : null;
  var doorCol = accent || D.pick('door', ['wood:#6b4a32', 'wood:#5a3a26', '#4d5e3f', '#7a3a2c', 'wood:#8a6644', '#3f4f5f', 'wood:#4f3524']);
  var trimCol = D.pick('trim', ['#d9ccb2', '#e6dccb', '#cbbd9f', '#b7ad9d']);
  var plinthCol = 'stone:' + D.pick('plinth', ['#9b9283', '#8f877b', '#a59a86']);

  var gableFront = D.chance('gablefront', sq ? 0.55 : 0.62);
  var n = STOREYS[set.storeys] || (sq ? (D.chance('st3', 0.55) ? 3 : 2) : (D.chance('st3', 0.12) ? 3 : 2));
  var ov = D.between('ov', 0.4, 0.56);
  var pitch = gableFront ? D.between('pitch', 48, 57) : D.between('pitch', 45, 53);
  pitch += set.pitch - options.pitch.default;
  var tanp = Math.tan(pitch * Math.PI / 180);
  var jet = D.chance('jetty', sq ? 0.85 : 0.7) ? D.between('jet', 0.22, 0.4) : 0;
  var t = 0.28;
  var h0 = D.between('h0', 2.5, 2.8), hu = D.between('hu', 2.35, 2.55);
  var plinth = gfStyle === 'stone' ? D.between('plinthh', 0.25, 0.45) : D.between('plinthh', 0.15, 0.35);

  // ---- footprint ----
  var want = gableFront ? D.between('wantG', 7.2, 9.4) : D.between('wantE', 9.8, 13.2);
  if (sq) want += 1.0;
  var mW = nb('left') ? ov + D.between('gapW', 0.08, 0.3) : D.between('yardW', 1.8, 3.6);
  var mE = nb('right') ? ov + D.between('gapE', 0.08, 0.3) : D.between('yardE', 1.8, 3.6);
  var minW = gableFront ? 6.8 : 8.6;
  if (use) {
    minW = Math.max(minW, use === 'tavern' ? 8.2 : 7.1)
    want = Math.max(want, minW)
  }
  if (W - mW - mE < minW) {
    var fW = nb('left') ? 0 : mW - (ov + 0.35), fE = nb('right') ? 0 : mE - (ov + 0.35);
    var need = minW - (W - mW - mE);
    if (fW + fE > 0) { var kk = Math.min(1, need / (fW + fE)); mW -= fW * kk; mE -= fE * kk; }
  }
  var avail = W - mW - mE;
  var bw = Math.min(want, avail);
  var extra = avail - bw;
  var extraSide = nb('left') && !nb('right') ? 'east' : nb('right') && !nb('left') ? 'west' : (D.chance('extraside', 0.5) ? 'east' : 'west');
  var x0 = extraSide === 'east' ? mW : mW + extra;
  var x1 = x0 + bw;
  var fm = ov + D.between('front', 0.12, sq ? 0.4 : 0.9);
  if (use) fm = Math.max(fm, 1.05)
  var wantD = gableFront ? D.between('wantDG', 10.5, 13.5) : D.between('wantDE', 8.2, 10.2);
  var bd = Math.min(wantD, P - fm - ov - 3.2);
  var y0 = fm, y1 = fm + bd;

  // storeys
  var rects = [], elev = [], hts = [];
  var e = plinth;
  for (var k = 0; k < n; k++) {
    rects.push([x0, y0 + jet * (n - 1 - k), x1, y1]);
    elev.push(e);
    hts.push(k === 0 ? h0 : hu);
    e += hts[k] + 0.25;
  }
  var E = elev[n - 1] + hts[n - 1];

  // window and bay rhythm
  var bwFront = D.between('bayf', 1.15, 1.42);
  var bwSide = D.between('bays', 1.6, 2.0);
  var frontPat = D.pick('frontpat', ['alt', 'pairs', 'dense', 'inner', 'pairs']);
  var closedStyle = D.pick('closed', ['X', 'rails', 'brace', 'half', 'X']);
  var cornerStyle = D.pick('corner', ['out', 'in', 'K', 'out']);
  var underStyle = D.pick('under', ['none', 'X', 'stud', 'none', 'X']);
  var winW = D.between('winw', 0.72, 0.95);
  var winS = D.between('sill', 0.78, 0.92);
  var winH = D.between('winh', 1.1, 1.3);
  if (set.framing === 'plain') { closedStyle = 'rails'; cornerStyle = 'none'; underStyle = 'none'; }
  if (set.framing === 'rich') { closedStyle = 'X'; cornerStyle = 'K'; underStyle = 'X'; }
  var boxes = D.chance('boxes', 0.45);
  var flowerCol = D.pick('flowers', ['#c8343a', '#d0587a', '#e07a3a', '#c8343a', '#f1efe6']);
  var gableClad = set.framing === 'rich' ? 'frame' : D.pick('clad', ['frame', 'frame', 'frame', 'boards', 'tiles']);
  var backClad = D.pick('backclad2', ['boards', 'tiles', 'boards']);
  var gj = (gableFront && D.chance('gj', 0.5)) ? D.between('gjd', 0.12, Math.min(0.22, ov - 0.15)) : 0;

  var floors = [], objects = [], roofs = [];
  var TB = timber;

  function bayTypes(nB, role, k) {
    var ty = [];
    for (var i = 0; i < nB; i++) {
      var d = Math.min(i, nB - 1 - i);
      var x = 'C';
      if (d > 0) {
        if (role === 'front') {
          if (frontPat === 'alt') x = d % 2 === 1 ? 'W' : 'C';
          else if (frontPat === 'pairs') x = d % 3 !== 0 ? 'W' : 'C';
          else if (frontPat === 'dense') x = 'W';
          else x = (d >= 2 && d % 2 === 0) ? 'W' : 'C';
        } else if (role === 'back') x = (d + k) % 2 === 1 ? 'W' : 'C';
        else if (role === 'sideOpen') x = (d + k) % 3 === 1 ? 'W' : 'C';
        else x = (k > 0 && i === Math.floor(nB / 2)) ? 'W' : 'C';
      }
      ty.push(x);
    }
    if (role === 'front') {
      var cnt = ty.filter(function (q) { return q === 'W'; }).length;
      if (cnt < 2) for (var j = 1; j < nB - 1; j++) ty[j] = (Math.min(j, nB - 1 - j) % 2 === 1) ? 'W' : 'C';
    }
    return ty;
  }

  // One storey of one facade: framing (or plain masonry), its openings and what hangs on it.
  function storeyFacade(side, k, role, wall, framed, jetIn, door) {
    var o = rects[k];
    var f = face(o, side), L = f.L, hL = L / 2;
    var ez = elev[k], h = hts[k];
    var parts = [];
    var wrap = (side === 'south' || side === 'north') ? 0.055 : 0;
    var nB = Math.max(role === 'sideNb' ? 2 : 3, Math.round(L / (role === 'front' ? bwFront : bwSide)));
    var us = [];
    for (var i = 0; i <= nB; i++) us.push(-hL + i * L / nB);
    var ty = bayTypes(nB, role, k);
    var doorBay = -1;
    if (door) {
      var cands = [];
      for (var c = 1; c < nB - 1; c++) cands.push(c);
      if (!cands.length) cands = [Math.floor(nB / 2)];
      doorBay = gableFront ? D.pick('doorbay', cands) : cands[Math.floor((cands.length - (D.chance('doormid', 0.5) ? 1 : 0)) / 2)];
      ty[doorBay] = 'D';
    }
    var zs = ez + (k === 0 ? 0.16 : 0.14), zt = ez + h - 0.16;
    var ws = Math.min(winS, h - 1.35), wh = Math.min(k === 0 ? winH * 0.95 : winH, h - 0.32 - ws);
    var V = [-0.055, 0.012], VP = [-0.05, 0.012], VB = [-0.042, 0.012];
    var gfWall = k === 0 && !framed;

    // plinth on the ground storey
    if (k === 0) bx(parts, -hL - (wrap ? 0.075 : 0), hL + (wrap ? 0.075 : 0), -0.075, 0.012, 0, ez + 0.03, plinthCol);
    // jetty: joist band and brackets under the storey that sticks out
    if (jetIn > 0.05) {
      bx(parts, -hL - 0.05, hL + 0.05, -0.03, jetIn - 0.06, ez - 0.27, ez - 0.14, TB);
      for (var b = 0; b <= nB; b++) {
        if (b % 2 === 1 && b !== nB) continue;
        var bu = b === 0 ? -hL + 0.1 : b === nB ? hL - 0.1 : us[b];
        bx(parts, bu - 0.075, bu + 0.075, jetIn * 0.3, jetIn - 0.06, ez - 0.43, ez - 0.27, TB);
      }
    }
    var dSpan = null;
    if (door) {
      var dmid = (us[doorBay] + us[doorBay + 1]) / 2, dhw = Math.min(1.0, us[doorBay + 1] - us[doorBay] - 0.24) / 2;
      dSpan = [dmid - dhw - 0.01, dmid + dhw + 0.01];
    }
    if (framed) {
      var sz0 = k === 0 ? ez - 0.02 : ez - 0.14, sz1 = k === 0 ? ez + 0.16 : ez + 0.14;
      if (dSpan) {
        bx(parts, -hL - wrap, dSpan[0], V[0], V[1], sz0, sz1, TB);
        bx(parts, dSpan[1], hL + wrap, V[0], V[1], sz0, sz1, TB);
      } else bx(parts, -hL - wrap, hL + wrap, V[0], V[1], sz0, sz1, TB);
      bx(parts, -hL - wrap, hL + wrap, V[0], V[1], ez + h - 0.16, ez + h + 0.1, TB);
      for (var p = 0; p <= nB; p++) {
        var a0 = p === 0 ? -hL - wrap : p === nB ? hL - 0.2 : us[p] - 0.09;
        var a1 = p === 0 ? -hL + 0.2 : p === nB ? hL + wrap : us[p] + 0.09;
        bx(parts, a0, a1, VP[0], VP[1], zs, zt, TB);
      }
    } else if (k === 0) {
      // masonry ground floor: dressed corner stones
      for (var qz = 0, zq = ez; zq < ez + h - 0.3; qz++, zq += 0.42) {
        var qw = qz % 2 ? 0.28 : 0.45;
        bx(parts, -hL - wrap, -hL + qw, -0.045, 0.012, zq, zq + 0.36, trimCol);
        bx(parts, hL - qw, hL + wrap, -0.045, 0.012, zq, zq + 0.36, trimCol);
      }
      // masonry ground floor: a timber sill on top carries the framed storey
      if (n > 1 && jetIn < 0.05) bx(parts, -hL - wrap, hL + wrap, V[0], V[1], ez + h - 0.12, ez + h + 0.1, TB);
    }

    for (var q = 0; q < nB; q++) {
      var a = q === 0 ? -hL + 0.2 : us[q] + 0.09;
      var bb = q === nB - 1 ? hL - 0.2 : us[q + 1] - 0.09;
      var mid = (us[q] + us[q + 1]) / 2;
      var clear = bb - a;
      var kind = ty[q];
      if (kind === 'W') {
        var ww = Math.min(winW, clear - 0.08);
        if (ww < 0.45 || ws + wh > h - 0.25) kind = 'C';
        else {
          var ow = { id: 'w-' + side[0] + k + '-' + q, type: 'window', at: R(mid + hL - t / 2), width: R(ww), height: R(wh), sill: R(ws), surface: winFrame, panes: 2 };
          if (shutters && role !== 'sideNb') ow.shutters = shutters;
          wall.openings.push(ow);
          if (framed) {
            bx(parts, a, bb, VB[0], VB[1], ez + ws - 0.14, ez + ws, TB);
            if (ez + ws + wh + 0.13 < zt - 0.08) bx(parts, a, bb, VB[0], VB[1], ez + ws + wh, ez + ws + wh + 0.13, TB);
            var ub = ez + ws - 0.14;
            if (underStyle === 'X' && role === 'front' && ub - zs > 0.4) {
              brace(parts, a, a + 0.15, zs, bb - 0.15, bb, ub, VB[0], VB[1], TB);
              brace(parts, bb - 0.15, bb, zs, a, a + 0.15, ub, VB[0], VB[1], TB);
            } else if (underStyle === 'stud' && role === 'front' && ub - zs > 0.3) {
              bx(parts, mid - 0.07, mid + 0.07, VB[0], VB[1], zs, ub, TB);
            }
          } else if (gfWall) {
            surround(parts, mid - ww / 2, mid + ww / 2, ez + ws, ez + ws + wh, 0.11, -0.04, 0.012, trimCol);
          }
          if ((boxes || (k === 0 && !framed)) && role === 'front') {
            var zb = ez + ws - 0.02;
            bx(parts, mid - ww / 2 - 0.04, mid + ww / 2 + 0.04, -0.27, -0.06, zb - 0.2, zb, woodOr('#5e4330'));
            parts.push({ shape: 'cushion', size: [R(ww + 0.02), 0.2, 0.18], at: [R(mid), -0.165, R(zb - 0.04)], surface: flowerCol });
          }
          continue;
        }
      }
      if (kind === 'D') {
        var dw = Math.min(1.0, clear - 0.06), dh = Math.min(2.05, h - 0.35);
        wall.openings.push({ id: 'door-' + side[0], type: 'door', at: R(mid + hL - t / 2), width: R(dw), height: R(dh), sill: 0, surface: doorCol });
        if (framed) bx(parts, a, bb, VB[0], VB[1], ez + dh, ez + dh + 0.14, TB);
        else {
          bx(parts, mid - dw / 2 - 0.13, mid - dw / 2 - 0.01, -0.045, 0.012, ez, ez + dh + 0.13, trimCol);
          bx(parts, mid + dw / 2 + 0.01, mid + dw / 2 + 0.13, -0.045, 0.012, ez, ez + dh + 0.13, trimCol);
          bx(parts, mid - dw / 2 - 0.01, mid + dw / 2 + 0.01, -0.045, 0.012, ez + dh, ez + dh + 0.13, trimCol);
        }
        // a little tiled canopy on brackets over the door
        var cz = ez + dh + (framed ? 0.2 : 0.2);
        if (jet < 0.05 ? cz + 0.42 < ez + h + 0.05 : cz + 0.42 < ez + h - 0.62) {
          poly(parts, [[mid - dw / 2 - 0.4, cz], [mid + dw / 2 + 0.4, cz], [mid, cz + 0.42]], -0.75, -0.06, roofCol);
          bx(parts, mid - dw / 2 - 0.3, mid - dw / 2 - 0.2, -0.7, -0.06, cz - 0.3, cz, TB);
          bx(parts, mid + dw / 2 + 0.2, mid + dw / 2 + 0.3, -0.7, -0.06, cz - 0.3, cz, TB);
        }
        // a stone step in front
        bx(parts, mid - dw / 2 - 0.2, mid + dw / 2 + 0.2, -0.42, -0.07, 0, ez, plinthCol);
        continue;
      }
      if (!framed) continue;
      // closed bay
      var corner = q === 0 || q === nB - 1;
      var lo = ez + ws - 0.14, hi = ez + ws + wh;
      var BW = 0.16;
      if (corner) {
        var outer = q === 0 ? a : bb, inner = q === 0 ? bb : a, sgn = q === 0 ? 1 : -1;
        if (cornerStyle === 'none') bx(parts, a, bb, VB[0], VB[1], lo, lo + 0.14, TB);
        else if (cornerStyle === 'out') {
          // from the foot of the inner post up to the head of the corner post
          brace(parts, Math.min(inner, inner - sgn * BW), Math.max(inner, inner - sgn * BW), zs,
            Math.min(outer, outer + sgn * BW), Math.max(outer, outer + sgn * BW), zt, VB[0], VB[1], TB);
          if (closedStyle !== 'X') bx(parts, a, bb, VB[0], VB[1], lo, lo + 0.14, TB);
        } else if (cornerStyle === 'in') {
          brace(parts, Math.min(outer, outer + sgn * BW), Math.max(outer, outer + sgn * BW), zs,
            Math.min(inner, inner - sgn * BW), Math.max(inner, inner - sgn * BW), zt, VB[0], VB[1], TB);
          if (closedStyle !== 'X') bx(parts, a, bb, VB[0], VB[1], lo, lo + 0.14, TB);
        } else {
          // half a "man": two braces from the corner post down to the sill and up to the plate
          var zm = (zs + zt) / 2;
          brace(parts, Math.min(inner, inner - sgn * BW), Math.max(inner, inner - sgn * BW), zs,
            Math.min(outer, outer + sgn * BW), Math.max(outer, outer + sgn * BW), zm + 0.08, VB[0], VB[1], TB);
          brace(parts, Math.min(outer, outer + sgn * BW), Math.max(outer, outer + sgn * BW), zm - 0.08,
            Math.min(inner, inner - sgn * BW), Math.max(inner, inner - sgn * BW), zt, VB[0], VB[1], TB);
        }
        continue;
      }
      if (role === 'sideNb') continue;
      if (role !== 'front') { bx(parts, a, bb, VB[0], VB[1], lo, lo + 0.14, TB); continue; }
      if (closedStyle === 'X' || (closedStyle === 'brace' && role !== 'front')) {
        brace(parts, a, a + BW, zs, bb - BW, bb, zt, VB[0], VB[1], TB);
        if (closedStyle === 'X') brace(parts, bb - BW, bb, zs, a, a + BW, zt, VB[0], VB[1], TB);
      } else {
        bx(parts, a, bb, VB[0], VB[1], lo, lo + 0.14, TB);
        if (hi + 0.13 < zt - 0.08) bx(parts, a, bb, VB[0], VB[1], hi, hi + 0.13, TB);
        if (closedStyle === 'brace') {
          var right = mid < 0;
          if (right) brace(parts, a, a + BW, zs, bb - BW, bb, lo, VB[0], VB[1], TB);
          else brace(parts, bb - BW, bb, zs, a, a + BW, lo, VB[0], VB[1], TB);
        } else if (closedStyle === 'half' && lo - zs > 0.4) {
          brace(parts, a, a + BW, zs, bb - BW, bb, lo, VB[0], VB[1], TB);
          brace(parts, bb - BW, bb, zs, a, a + BW, lo, VB[0], VB[1], TB);
        }
      }
    }
    objects.push(facadeObject('frame-' + side + '-' + k, 'timber frame, ' + side + ' storey ' + (k + 1), f, parts));
    return doorBay >= 0 ? { mid: (us[doorBay] + us[doorBay + 1]) / 2, hL: hL } : null;
  }

  // A gable triangle above eaves E on the given side of rect o: infill, framing and attic windows.
  function gableFace(o, side, Eg, tp, proj, clad, id) {
    var f = face(o, side), L = f.L, hL = L / 2;
    var apex = Eg + hL * tp;
    var parts = [];
    var roofZ = function (u) { return Eg + (hL - Math.abs(u)) * tp; };
    var fillSurf = clad === 'boards' ? 'planks:' + (own(set.wood) || D.pick(id + 'boards', ['#7a5a3e', '#6a4c34', '#8a6a48', '#5f4a3a']))
      : clad === 'tiles' ? 'rooftiles:' + (own(set.roof) || D.pick(id + 'tiles', ['#6b4a40', '#5a4b46', '#7c4536']))
        : 'plaster:' + infill;
    var F0 = -proj - 0.025, M = [-proj - 0.07, -proj - 0.02];
    poly(parts, [[-hL, Eg + 0.1], [hL, Eg + 0.1], [hL, Eg + 0.12], [0, apex + 0.08], [-hL, Eg + 0.12]], F0, 0.012, fillSurf);
    if (proj > 0) bx(parts, -hL, hL, -proj - 0.03, -0.06, Eg - 0.06, Eg + 0.12, TB);
    bx(parts, -hL, hL, M[0] - 0.005, M[1], Eg + 0.1, Eg + 0.27, TB);
    // verge boards along the slopes
    var vb = 0.2;
    poly(parts, [[-hL, Eg + 0.1], [0, apex + 0.03], [0, apex - vb], [-hL + (vb + 0.1) / tp, Eg + 0.1]], M[0], M[1], TB);
    poly(parts, [[hL, Eg + 0.1], [hL - (vb + 0.1) / tp, Eg + 0.1], [0, apex - vb], [0, apex + 0.03]], M[0], M[1], TB);
    var z0 = Eg + 0.27;
    var nG = Math.max(2, Math.round(L / bwFront));
    var gs = [];
    for (var i = 0; i <= nG; i++) gs.push(-hL + i * L / nG);
    var zc0 = z0 + (apex - z0) * D.between(id + 'collar', 0.4, 0.5);
    var zc1 = zc0 + 0.17;
    var he = hL - (zc1 - Eg) / tp - 0.02;
    var winBays = [];
    if (nG % 2 === 1) winBays.push((nG - 1) / 2);
    else { winBays.push(nG / 2 - 1); winBays.push(nG / 2); }
    var winZ0 = z0 + 0.3, winZ1 = Math.min(z0 + 1.05, zc0 - 0.12);
    if (clad === 'frame') {
      if (he > 0.6) bx(parts, -he, he, M[0], M[1], zc0, zc1, TB);
      for (var g = 1; g < nG; g++) {
        var top = Math.min(he > 0.6 ? zc0 : apex, roofZ(Math.abs(gs[g]) + 0.09) - 0.06);
        if (top - z0 > 0.35) bx(parts, gs[g] - 0.08, gs[g] + 0.08, M[0], M[1], z0, top, TB);
      }
      if (he > 0.6 && apex - zc1 > 0.8) {
        bx(parts, -0.08, 0.08, M[0], M[1], zc1, apex - 0.12, TB);
        var zk = zc1 + (apex - zc1) * 0.5;
        var reach = Math.min(he * 0.75, (hL - (zk - Eg) / tp) - 0.1);
        if (reach > 0.45) {
          brace(parts, -reach, -reach + 0.15, zc1, -0.23, -0.08, zk, M[0], M[1], TB);
          brace(parts, reach - 0.15, reach, zc1, 0.08, 0.23, zk, M[0], M[1], TB);
        }
      }
      // braces in the full-height bays of the lower gable
      for (var j = 0; j < nG; j++) {
        if (winBays.indexOf(j) >= 0) continue;
        var ga = gs[j] + 0.08, gb = gs[j + 1] - 0.08;
        var ztop = he > 0.6 ? zc0 : apex;
        if (roofZ(Math.max(Math.abs(ga), Math.abs(gb))) - 0.08 < ztop) continue;
        if (gb - ga < 0.4) continue;
        if (closedStyle === 'X' || closedStyle === 'half') {
          brace(parts, ga, ga + 0.15, z0, gb - 0.15, gb, ztop, M[0], M[1], TB);
          brace(parts, gb - 0.15, gb, z0, ga, ga + 0.15, ztop, M[0], M[1], TB);
        } else if (gs[j] < 0) brace(parts, ga, ga + 0.15, z0, gb - 0.15, gb, ztop, M[0], M[1], TB);
        else brace(parts, gb - 0.15, gb, z0, ga, ga + 0.15, ztop, M[0], M[1], TB);
      }
    } else {
      bx(parts, -0.08, 0.08, M[0], M[1], z0, apex - 0.1, TB);
    }
    // attic windows
    for (var wb = 0; wb < winBays.length; wb++) {
      var j2 = winBays[wb];
      var ca = gs[j2] + 0.08, cb = gs[j2 + 1] - 0.08;
      var cm = (gs[j2] + gs[j2 + 1]) / 2;
      var aw = Math.min(0.62, cb - ca - 0.16);
      var limit = roofZ(Math.max(Math.abs(cm - aw / 2), Math.abs(cm + aw / 2))) - 0.3;
      var z1 = Math.min(winZ1, limit);
      if (clad !== 'frame') { z1 = Math.min(z0 + 1.1, limit); }
      if (aw < 0.35 || z1 - winZ0 < 0.45) continue;
      surround(parts, cm - aw / 2, cm + aw / 2, winZ0, z1, 0.07, M[0] - 0.01, M[1], winFrame);
      bx(parts, cm - aw / 2, cm + aw / 2, F0 - 0.012, F0 + 0.002, winZ0, z1, '#2f3437');
      bx(parts, cm - 0.025, cm + 0.025, M[0], M[1] - 0.01, winZ0, z1, winFrame);
      bx(parts, cm - aw / 2, cm + aw / 2, M[0], M[1] - 0.01, winZ0 + (z1 - winZ0) * 0.55, winZ0 + (z1 - winZ0) * 0.55 + 0.045, winFrame);
    }
    objects.push(facadeObject('gable-' + id, 'gable, ' + side, f, parts));
  }

  // ---- build the storeys ----
  var doorInfo = null;
  var gableSides = gableFront ? ['south', 'north'] : ['east', 'west'];
  for (var s = 0; s < n; s++) {
    var framed = s > 0 || gfStyle === 'frame';
    var loop = wallLoop('f' + s, rects[s], t, s === 0 ? gfSurface : upSurface);
    var sides = ['south', 'east', 'north', 'west'];
    for (var si = 0; si < 4; si++) {
      var side = sides[si];
      var role = side === 'south' ? 'front' : side === 'north' ? 'back'
        : (side === 'east' ? (nb('right') ? 'sideNb' : 'sideOpen') : (nb('left') ? 'sideNb' : 'sideOpen'));
      var jetIn = (side === 'south' && s > 0) ? rects[s][1] - rects[s - 1][1] : 0;
      if (use && !s && (role === 'front' || role === 'back')) continue
      var d = storeyFacade(side, s, role, loop[side], framed, jetIn, s === 0 && side === 'south');
      if (d) doorInfo = d;
    }
    floors.push({
      id: 'f' + s, name: s === 0 ? 'ground floor' : 'floor ' + s, height: R(hts[s]), elevation: R(elev[s]),
      walls: loop.list, rooms: [roomOf('r' + s, s === 0 ? 'parlour' : 'chambers ' + s, loop.c, 'planks', 'plaster:#efe8da')]
    });
  }
  if (use) market()

  function market() {
    const ground = floors[0]
    const [south, , north] = ground.walls
    const [w, s] = south.from
    const [e, n] = north.from
    const split = R(e - 2.55)
    const span = split - w
    const finish = ground.rooms[0]
    const room = (id, name, a, b) => ({ ...finish, id, name, outline: [[a, s], [b, s], [b, n], [a, n]] })
    ground.rooms = [{ ...room('shop', 'Shop', w, split), use }, room('passage', 'Passage', split, e)]
    ground.walls.push({ id: 'partition', from: [split, s], to: [split, n], thickness: 0.16, exterior: false, openings: [] })
    const entrance = (id, at, surface) => ({ id, type: 'door', at: R(at), width: 1, height: 2.08, sill: 0, surface })
    const left = 1.92
    const width = R(span - left - 0.38)
    const x = left + width / 2
    south.openings.push(entrance('front-door', 0.89, doorCol),
      { id: 'shop-window', type: 'window', at: R(x), width, height: 1.32, sill: 0.78, surface: timber, panes: 3 },
      entrance('flats-door', span + 1.28, timber))
    north.openings.push(entrance('yard-door', e - w - 1.1, timber),
      { id: 'stock-window', type: 'window', at: 3.75, width: 1.1, height: 1.1, sill: 0.85, surface: timber })

    const parts = []
    const iron = '#302e28'
    const z = ground.elevation
    const box = (u, out, up, a, b, h, surface, rest = false) => parts.push({
      shape: 'box', at: [R(u), R(-out), R(up)], size: [R(a), R(b), R(h)], surface, ...(rest && { rest }),
    })
    box((e - w) / 2, 0.03, 0, e - w + 0.28, 0.16, z, plinthCol)
    box((e - w) / 2, 0.05, z + ground.height - 0.18, e - w + 0.3, 0.2, 0.24, timber)
    for (const u of [0, 1.69, span, e - w]) box(u, 0.06, z, 0.2, 0.2, ground.height, timber)
    box(x, 0.08, z + 2.11, width + 0.48, 0.22, 0.16, timber)
    // The bottom shutter folds down onto two brackets, the top one shelters it.
    box(x, 0.36, z + 0.69, width + 0.2, 0.78, 0.09, doorCol, true)
    parts.push({ shape: 'box', at: [R(x), -0.37, R(z + 2.14)], size: [R(width + 0.24), 0.79, 0.07], rotate: [16, 0, 0], surface: doorCol })
    for (const side of [-1, 1]) {
      const u = x + side * (width / 2 - 0.16)
      box(u, 0.33, z + 0.57, 0.11, 0.66, 0.12, timber)
      box(u, 0.11, z + 0.24, 0.11, 0.17, 0.36, timber)
      box(u, 0.35, z + 0.677, 0.08, 0.66, 0.02, iron)
    }
    if (use === 'bakery') {
      const loaf = (u, v) => parts.push({ shape: 'sphere', at: [R(u), v, R(z + 0.78)], size: [0.43, 0.25, 0.2], surface: '#c38339' })
      for (const u of [-0.48, 0, 0.48]) loaf(x + u, -0.38)
    }
    // A projecting sign on two iron links.
    box(1.69, 0.72, z + 2.43, 0.07, 1.5, 0.07, iron)
    for (const out of [0.52, 1.26]) box(1.69, out, z + 2.22, 0.036, 0.036, 0.22, iron)
    box(1.69, 0.89, z + 1.7, 0.1, 1.05, 0.54, doorCol, true)
    for (const up of [1.73, 2.17]) box(1.69, 0.89, z + up, 0.12, 1.06, 0.035, '#d6ac57')
    for (const side of [-1, 1]) parts.push({ shape: 'text', text: use.toUpperCase(), at: [R(1.69 + side * 0.06), -0.89, R(z + 1.83)], rotate: side * 90, size: [0.96, 0.01, 0.27], surface: '#fff2c3', font: 'serif' })
    if (use === 'tavern') {
      const at = [R(span + 0.14), -0.57, 0]
      parts.push({ shape: 'turned', at, size: [0.76, 0.76, 0.94], profile: [[0.83, 0], [1, 0.46], [1, 0.54], [0.83, 1]], surface: 'wood:#99572d', rest: true })
      for (const up of [0.13, 0.74]) parts.push({ shape: 'cylinder', at: [at[0], at[1], up], size: [0.71, 0.71, 0.07], surface: iron })
    }
    objects.push({ id: 'market', name: 'Market stall', type: 'custom', parts, position: [w, R(s - 0.14)], rotation: 0 })
  }

  var top = rects[n - 1];
  gableFace(top, gableSides[0], E, tanp, gableFront ? gj : 0, gableClad, 'a');
  gableFace(top, gableSides[1], E, tanp, 0, gableFront ? backClad : gableClad, 'b');

  // chimney(s)
  var items = [];
  var chimSurf = D.chance('chimbrick', 0.6) ? 'brick:#8a4a36' : 'plaster:' + infill;
  if (gableFront) items.push({ id: 'chimney', type: 'chimney', position: [R(x0 + bw * D.between('chx', 0.3, 0.7)), R(y0 + bd * D.between('chy', 0.45, 0.75))], size: [0.55, 0.6], surface: chimSurf });
  else items.push({ id: 'chimney', type: 'chimney', position: [R(x0 + bw * D.between('chx', 0.25, 0.75)), R(y0 + bd * D.between('chy', 0.55, 0.7))], size: [0.55, 0.6], surface: chimSurf });
  if (D.chance('skylight', 0.35)) {
    var skx = x0 + bw * D.between('skx', 0.25, 0.75);
    if (gableFront) items.push({ id: 'skylight', type: 'skylight', position: [R(x0 + bw * 0.75), R(y0 + bd * 0.3)], size: [0.55, 0.75] });
    else items.push({ id: 'skylight', type: 'skylight', position: [R(skx), R(y1 - bd * 0.25)], size: [0.55, 0.75] });
  }
  roofs.push({ id: 'roof', type: 'gable', rect: [R(x0), R(y0), R(x1), R(y1)], eaves: R(E), pitch: R(pitch), ridge: gableFront ? 'y' : 'x', overhang: R(ov), surface: roofCol, items: items });

  // dormers break up the long eaves slopes
  function dormers(side, half, chance) {
    if (!D.chance('dorm' + side, chance)) return;
    var f = face(top, side), L = f.L, parts = [];
    var d = 1.35, hd = D.between('dormh' + side, 1.15, 1.4), w = D.between('dormw', 1.2, 1.6);
    var zb = E + d * tanp + 0.2, ztop = zb + hd, Lb = hd / tanp + 0.35;
    if (ztop + 0.8 > E + half * tanp - 0.25 || d + Lb + 0.45 > half - 0.2) return;
    var nd = L > 9.5 ? 2 : 1;
    for (var i = 0; i < nd; i++) {
      var c = nd === 1 ? 0 : (i ? 1 : -1) * L * 0.24;
      bx(parts, c - w / 2, c + w / 2, d, d + Lb, zb - 0.35, ztop, upSurface);
      bx(parts, c - w / 2, c - w / 2 + 0.12, d - 0.03, d, zb - 0.1, ztop, TB);
      bx(parts, c + w / 2 - 0.12, c + w / 2, d - 0.03, d, zb - 0.1, ztop, TB);
      bx(parts, c - w / 2 + 0.25, c + w / 2 - 0.25, d - 0.02, d, zb + 0.15, ztop - 0.2, '#2f3437');
      bx(parts, c - 0.03, c + 0.03, d - 0.04, d - 0.015, zb + 0.15, ztop - 0.2, winFrame);
      poly(parts, [[c - w / 2 - 0.22, ztop], [c + w / 2 + 0.22, ztop], [c, ztop + (w / 2 + 0.22) * 0.9]], d - 0.25, d + Lb + 0.45, roofCol);
    }
    objects.push(facadeObject('dormers-' + side, 'dormers, ' + side, f, parts));
  }
  var hasCross = false;
  // cross gable (Zwerchhaus) over the middle of an eaves front
  if (!use && !gableFront && D.chance('zwerch', sq ? 0.6 : 0.4)) {
    var ha = 2.1;
    var zd = Math.max(2.9, (ha + 0.25 + 0.35) / tanp);
    var mainRidge = (bd / 2) * tanp;
    var zw = Math.min(D.between('zw', 3.0, 4.2), 2 * (mainRidge - ha - 0.25 - 0.45) / tanp, bw - 3.0);
    if (zw >= 2.6 && zd < bd / 2 - 0.4) {
      var zx = x0 + bw / 2 + D.between('zwoff', -0.15, 0.15) * (bw - zw);
      var zr = [zx - zw / 2, y0, zx + zw / 2, y0 + zd];
      var eA = E + 0.25;
      rects.push(zr); elev.push(eA); hts.push(ha);
      var zl = wallLoop('fa', zr, t, upSurface);
      var nA = rects.length - 1;
      storeyFacade('south', nA, 'front', zl.south, true, 0, false);
      floors.push({ id: 'fa', name: 'attic', height: ha, elevation: R(eA), walls: zl.list, rooms: [roomOf('ra', 'attic', zl.c, 'planks', 'plaster:#efe8da')] });
      gableFace(zr, 'south', eA + ha, tanp, 0, gableClad, 'z');
      hasCross = true;
      roofs.push({ id: 'roof-cross', type: 'gable', rect: [R(zr[0]), R(zr[1]), R(zr[2]), R(zr[3])], eaves: R(eA + ha), pitch: R(pitch), ridge: 'y', overhang: R(Math.min(ov, 0.4)), surface: roofCol, items: [] });
    }
  }

  if (gableFront) { dormers('east', bw / 2, 0.8); dormers('west', bw / 2, 0.8); }
  else { if (!hasCross) dormers('south', bd / 2, 0.75); dormers('north', bd / 2, 0.5); }
  // ---- yard and garden ----
  var g0 = rects[0];
  var zones = [];
  zones.push({ id: 'forecourt', name: 'cobbles', outline: [[R(x0 - 0.3), 0], [R(x1 + 0.3), 0], [R(x1 + 0.3), R(g0[1])], [R(x0 - 0.3), R(g0[1])]], surface: 'paving:#a9a196' });
  var sideX0 = extraSide === 'east' ? x1 : (extraSide === 'west' ? x1 - bw - extra : x1);
  if (extra > 1.2) {
    var yx0 = extraSide === 'east' ? x1 + 0.05 : x0 - extra + 0.05, yx1 = extraSide === 'east' ? x1 + extra - 0.05 : x0 - 0.05;
    zones.push({ id: 'yard', name: 'yard', outline: [[R(yx0), 0], [R(yx1), 0], [R(yx1), R(y1 + 1.5)], [R(yx0), R(y1 + 1.5)]], surface: D.chance('yardgravel', 0.5) ? 'gravel' : 'paving:#b3aa9c' });
    if (extra > 2.6) {
      // a gateway with a little tiled roof between the house and the neighbour
      var half = (yx1 - yx0) / 2 - 0.12;
      var gw = Math.min(3.2, 2 * half - 0.5);
      var gcx = (yx0 + yx1) / 2, gy = g0[1] + D.between('gatey', 0.6, 1.8);
      var gparts = [];
      var rh = Math.min(gw / 2 + 0.25, half);
      var pier = 'plaster:' + (gfStyle === 'stone' ? '#cfc4ae' : infill);
      bx(gparts, -gw / 2 - 0.2, -gw / 2 + 0.05, -0.2, 0.2, 0, 2.5, gfStyle === 'stone' ? stoneCol : pier);
      bx(gparts, gw / 2 - 0.05, gw / 2 + 0.2, -0.2, 0.2, 0, 2.5, gfStyle === 'stone' ? stoneCol : pier);
      bx(gparts, -gw / 2 + 0.05, -0.01, -0.04, 0.04, 0.05, 2.2, doorCol.indexOf('wood') === 0 ? doorCol : 'planks:#6b4a32');
      bx(gparts, 0.01, gw / 2 - 0.05, -0.04, 0.04, 0.05, 2.2, doorCol.indexOf('wood') === 0 ? doorCol : 'planks:#6b4a32');
      bx(gparts, -rh, rh, -0.22, 0.22, 2.5, 2.62, TB);
      gparts.push({ shape: 'outline', outline: [[R(-rh), 2.6], [R(rh), 2.6], [0, R(2.6 + rh * 0.75)]], thick: 0.75, at: [0, 0, 0], surface: roofCol });
      objects.push({ id: 'gateway', type: 'custom', name: 'yard gate', position: [R(gcx), R(gy)], rotation: 0, parts: gparts });
    }
  }

  // bench by the door
  if (doorInfo && g0[1] > 1.05) {
    var dx = (x0 + x1) / 2 + doorInfo.mid;
    var bside = dx - x0 > x1 - dx ? -1 : 1;
    var bxp = dx + bside * 1.55;
    if (bxp - 0.8 > x0 + 0.25 && bxp + 0.8 < x1 - 0.25) objects.push({ id: 'bench', type: 'bench', position: [R(bxp), R(g0[1] - 0.62)], rotation: 0, surface: woodOr('#7a5a3c') });
  }

  // garden behind
  var gy0 = y1 + ov + 0.5, gy1 = P - 0.4;
  var gd = gy1 - gy0;
  if (gd > 2.2) {
    // slots across the garden width so that nothing stands in anything else
    var nslot = Math.max(3, Math.floor((W - 1) / 2.2));
    var slotW = (W - 1) / nslot;
    var treeSlot = gd > 3.0 ? D.whole('treeslot', 0, nslot - 1) : -1;
    if (treeSlot >= 0) {
      var ts = D.between('treesize', 3.2, 4.6);
      objects.push({ id: 'tree', type: 'tree', position: [R(0.5 + slotW * (treeSlot + 0.5)), R(clamp(gy0 + Math.max(1.6, gd * D.between('treey', 0.45, 0.75)), gy0 + 1.2, gy1 - 0.6))], rotation: R(D.between('treer', 0, 360)), size: [R(ts), R(ts), R(ts * 1.25)] });
    }
    var placed = 0;
    for (var bi = 0; bi < nslot && placed < 3; bi++) {
      if (bi === treeSlot || bi === treeSlot - 1 || bi === treeSlot + 1 || !D.chance('bush' + bi, 0.6)) continue;
      var bs = Math.min(slotW - 0.3, D.between('bushs' + bi, 0.9, 1.4));
      objects.push({ id: 'bush-' + bi, type: 'bush', position: [R(0.5 + slotW * (bi + 0.5)), R(gy1 - 0.25 - bs / 2)], rotation: 0, size: [R(bs), R(bs), R(bs * 0.85)], accent: D.pick('bushc' + bi, ['#e8e2d0', '#d76d8a', '#f0d36a', '#b9c97a']) });
      placed++;
    }
    objects.push({ id: 'fence-back', type: 'fence', position: [R(W / 2), R(P - 0.12)], rotation: 0, size: [R(W - 0.3), 0.08, 1.0], surface: woodOr('#8a6a4c') });
    if (D.chance('beds', 0.6) && gd > 4) {
      var bx0 = treeSlot < 0 ? (D.chance('bedside', 0.5) ? 0.8 : W - 4.8) : (0.5 + slotW * (treeSlot + 0.5) < W / 2 ? W - 4.8 : 0.8);
      zones.push({ id: 'kitchen-garden', name: 'vegetable beds', outline: [[R(bx0), R(gy0 + 0.6)], [R(bx0 + 4), R(gy0 + 0.6)], [R(bx0 + 4), R(gy0 + 2.6)], [R(bx0), R(gy0 + 2.6)]], surface: '#6e5a44' });
      var rows = [];
      for (var ri = 0; ri < 4; ri++) rows.push({ shape: 'cushion', size: [3.4, 0.28, 0.22], at: [0, R(-0.75 + ri * 0.5), 0], surface: D.pick('row' + ri, ['#6f9a45', '#88a84f', '#5d8a3e', '#9ab35a']) });
      objects.push({ id: 'vegetables', type: 'custom', name: 'vegetable rows', position: [R(bx0 + 2), R(gy0 + 1.6)], rotation: 0, parts: rows });
    }
  }
  // a woodpile against the back wall
  if (!use && D.chance('wood', 0.55)) {
    var wl = D.between('woodl', 1.4, 2.4);
    var wx = x0 + bw * D.between('woodx', 0.2, 0.8);
    var wp = [];
    bx(wp, -wl / 2, wl / 2, -0.25, 0.25, 0, 1.15, 'bark:#7a5d42');
    bx(wp, -wl / 2 - 0.1, wl / 2 + 0.1, -0.35, 0.35, 1.15, 1.2, 'planks:#6a5038');
    objects.push({ id: 'woodpile', type: 'custom', name: 'woodpile', position: [R(wx), R(y1 + 0.38)], rotation: 0, parts: wp });
  }
  // side fences or hedges along open sides
  if (!nb('left')) objects.push({ id: 'hedge-w', type: D.chance('hedgew', 0.5) ? 'hedge' : 'fence', position: [0.35, R((y1 + P) / 2)], rotation: 90, size: [R(Math.max(1, P - y1 - 0.4)), 0.6, 1.1] });
  if (!nb('right')) objects.push({ id: 'hedge-e', type: D.chance('hedgee', 0.5) ? 'hedge' : 'fence', position: [R(W - 0.35), R((y1 + P) / 2)], rotation: 90, size: [R(Math.max(1, P - y1 - 0.4)), 0.6, 1.1] });

  return {
    version: 1,
    name: 'Timber house ' + plot.id,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, R(W), R(P)], zones: zones },
    materials: {},
    floors: floors,
    roofs: roofs,
    objects: objects
  };
}
