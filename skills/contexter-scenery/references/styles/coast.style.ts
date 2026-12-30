import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// Mediterranean hillside village style
// Stepped 1-to-2.5 storey clustered volumes, visible outside-rendered terrace pergolas/parasols/pots/tables,
// warm terracotta & pastel palette, outside stairs, small shuttered windows on all 4 sides

export const meta = {
  about: 'Mediterranean houses on a hillside, plastered in warm colors, with terraces, pergolas and outside stairs',
  roles: ['house'],
  tags: ['mediterranean', 'coast', 'village', 'cosy'],
} as const

export const hears = ['use']
export const room = { wide: [11, 14.5], deep: 17 }
export const ground = 'beach'

export const options = {
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow', 'colorful'] }, { format: 'color' }], default: 'mixed',
    description: 'The color of the plaster',
  },
  roofs: {
    type: 'string', enum: ['mixed', 'tiled', 'flat'], default: 'mixed',
    description: 'Low roofs of red tiles, or flat ones with a wall around them',
  },
  shutters: {
    type: 'string', anyOf: [{ enum: ['mixed', 'blue', 'green', 'brown'] }, { format: 'color' }], default: 'mixed', look: 'accent',
    description: 'The color of the shutters and most doors; one of your own is on awnings and parasols, too',
  },
  pergolas: {
    type: 'boolean', default: true,
    description: 'Wooden frames with flowers on the terraces and over the doors',
  },
  tiles: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed', look: 'roof',
    description: 'The color of the tiles on the roofs that have some',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'The wood of pergolas, tables and chairs',
  },
} as const

/** A color that is set; nothing for a word, which the dice are for. */
const own = (value) => value[0] === '#' ? value : '';

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const SLAB = 0.25;
  const PLINTH = 0.15;
  const W = plot.wide;
  const D = plot.deep;
  const isSquare = plot.at === 'square';
  const r2 = (n) => Math.round(n * 100) / 100;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  let idSeq = 0;
  const uid = (p) => `${p}-${++idSeq}`;

  // --- Sun-baked Mediterranean Palette ---
  const whitePalette = [
    'plaster:#f6f2ea', 'plaster:#f2ede4', 'plaster:#f7f4ec'
  ];
  const pastelPalette = [
    'plaster:#f0e2c8', // warm limestone cream
    'plaster:#ebd0a2', // sun-baked ochre
    'plaster:#e8c1a4', // soft apricot terracotta
    'plaster:#e5bfb4', // dusty rose plaster
    'plaster:#efe4b8', // pale Mediterranean lemon
    'plaster:#d8e3e6', // pale sea-mist
    'plaster:#e6d3b3', // warm sand
    'plaster:#e2b69e'  // faded coral-terracotta
  ];
  const stonePalette = [
    'stone:#d5cab6', 'stone:#c9bea8', 'stone:#dcd2c0'
  ];
  const roofTilePalette = [
    'rooftiles:#c47a54', 'rooftiles:#b66b47', 'rooftiles:#cc885e', 'rooftiles:#ac6240'
  ];
  const shutterPalette = [
    'wood:#3c6e94', 'wood:#4b80a6', 'wood:#305878', // Aegean blues
    'wood:#5a7352', 'wood:#6a8060', // olive greens
    'wood:#447c78', // weathered turquoise
    'wood:#91523c', // warm sienna
    'wood:#6e4f38'  // bleached walnut
  ];
  const shutterColors = {
    mixed: shutterPalette,
    blue: shutterPalette.slice(0, 3),
    green: shutterPalette.slice(3, 6),
    brown: shutterPalette.slice(6)
  }[set.shutters] || ['wood:' + set.shutters];
  const awningPalette = [
    'stripes:#3b6b8c', 'stripes:#b85a3a', 'stripes:#587550', 'stripes:#c48840'
  ];
  const parasolColors = ['#c95540', '#3d6e94', '#d49a42', '#e8dfd0', '#5a7852'];
  const bougPalette = ['#c43b72', '#d45084', '#c94558', '#de7244'];

  const colors = {
    mixed: pastelPalette,
    white: whitePalette,
    yellow: ['plaster:#ebd0a2', 'plaster:#efe4b8', 'plaster:#e8c98c', 'plaster:#f0dca8'],
    colorful: ['plaster:#e0a084', 'plaster:#dba3a0', 'plaster:#b9d0d6', 'plaster:#e3bf74', 'plaster:#c2d0ac']
  }[set.walls] || ['plaster:' + set.walls];
  const isWhite = set.walls === 'mixed' ? dice.chance('is-white', isSquare ? 0.32 : 0.40) : set.walls === 'white';
  const wallSurf = isWhite ? dice.pick('white', whitePalette) : dice.pick('pastel', colors);
  const secWallSurf = dice.chance('two-tone', 0.45)
    ? (isWhite ? dice.pick('sec-p', colors) : dice.pick('sec-w', whitePalette))
    : wallSurf;
  const stone = dice.pick('stone', stonePalette);
  const roofTile = own(set.tiles) ? 'rooftiles:' + set.tiles : dice.pick('rooftile', roofTilePalette);
  const shutterSurf = dice.pick('shutters', shutterColors);
  const doorSurf = dice.chance('door-match', 0.65) ? shutterSurf : dice.pick('door-alt', shutterColors);
  const winFrame = dice.chance('win-white', 0.62) ? 'wood:#f2ede4' : shutterSurf;
  // Warm terracotta / limestone terrace floors (no cold grey rooftops!)
  const terraceTile = dice.pick('terrace-tile', ['tiles:#c88460', 'tiles:#d29672', 'tiles:#be7956', 'stone:#dfd4be']);
  const woodOr = (usual) => 'wood:' + (own(set.wood) || usual);
  const pergolaWood = own(set.wood) ? 'wood:' + set.wood : dice.pick('pergola-wood', ['wood:#967450', 'wood:#826242', 'wood:#a88660']);
  const bougColor = dice.pick('boug', bougPalette);
  const awningSurf = own(set.shutters) ? 'stripes:' + set.shutters : dice.pick('awning', awningPalette);
  const parasolSurf = own(set.shutters) || dice.pick('parasol', parasolColors);

  // --- 5 Stepped, Horizontal & Clustered Mediterranean Archetypes ---
  // A: step-front-terrace  (1-storey wide front terrace + 2-storey rear terracotta/flat house + pergola + stairs)
  // B: side-step-cascade   (L-stepped: 2-storey terracotta block + lower 1-storey flat terrace wing + pergola + stairs)
  // C: courtyard-walled    (L-shaped house + whitewashed front courtyard wall + gate + courtyard pergola & dining!)
  // D: square-loggia       (2-storey + stepped-back roof terrace townhouse with café awning, Juliette balconies, terrace pergola!)
  // E: hillside-cluster    (3 interlocking low stepped volumes: 1-storey front -> 2-storey mid -> small corner belvedere + outside stairs!)
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  let archetype;
  if (use) archetype = 'square-loggia'
  else if (isSquare) {
    archetype = dice.pick('arch-sq', ['square-loggia', 'square-loggia', 'step-front-terrace', 'side-step-cascade', 'courtyard-walled']);
  } else {
    archetype = dice.pick('arch-way', ['step-front-terrace', 'side-step-cascade', 'courtyard-walled', 'hillside-cluster', 'square-loggia']);
  }

  const wallT = 0.34;
  const pitch = r2(dice.between('pitch', 16, 22));
  const overhang = r2(dice.between('overhang', 0.24, 0.36));
  const h0 = r2(dice.between('h0', 2.75, 3.05));
  const h1 = r2(dice.between('h1', 2.55, 2.80));
  const h2 = r2(dice.between('h2', 2.40, 2.65));

  // Whether the roof is flat; `share` of all houses where both kinds are wanted.
  function isFlat(name, share) {
    return set.roofs === 'mixed' ? dice.chance(name, share) : set.roofs === 'flat';
  }
  function wallLen(w) {
    return Math.hypot(w.to[0] - w.from[0], w.to[1] - w.from[1]);
  }
  function addOpening(wall, op) {
    const len = wallLen(wall);
    const half = op.width / 2;
    if (op.at - half < wallT / 2 + 0.18 || op.at + half > len - wallT / 2 - 0.18) return false;
    for (const o of wall.openings) {
      if (Math.abs(o.at - op.at) < (o.width + op.width) / 2 + 0.1) return false;
    }
    wall.openings.push(op);
    return true;
  }
  function bayCenters(len, count, margin) {
    const m = margin || 0.92;
    if (count <= 0 || len < 2 * m + 0.5) return [];
    if (count === 1) return [r2(len / 2)];
    const out = [];
    for (let i = 0; i < count; i++) out.push(r2(m + ((len - 2 * m) * i) / (count - 1)));
    return out;
  }
  function makeRectWalls(prefix, rx0, ry0, rx1, ry1, surf) {
    return [
      { id: uid(prefix + '-s'), from: [rx0, ry0], to: [rx1, ry0], thickness: wallT, exterior: true, surface: surf, openings: [] },
      { id: uid(prefix + '-e'), from: [rx1, ry0], to: [rx1, ry1], thickness: wallT, exterior: true, surface: surf, openings: [] },
      { id: uid(prefix + '-n'), from: [rx1, ry1], to: [rx0, ry1], thickness: wallT, exterior: true, surface: surf, openings: [] },
      { id: uid(prefix + '-w'), from: [rx0, ry1], to: [rx0, ry0], thickness: wallT, exterior: true, surface: surf, openings: [] }
    ];
  }
  function addSmallWindows(wall, fh, count, seedPrefix, withShutters) {
    const len = wallLen(wall);
    const cs = bayCenters(len, count, 0.95);
    const ww = r2(dice.between(seedPrefix + '-w', 0.76, 0.92));
    const wh = r2(Math.min(fh - 1.12, dice.between(seedPrefix + '-h', 1.02, 1.22)));
    const sill = r2(clamp(fh - wh - 0.52, 0.92, 1.12));
    cs.forEach((at, i) => {
      addOpening(wall, {
        id: uid('win-' + seedPrefix + '-' + i), type: 'window', at, width: ww, height: wh, sill,
        surface: winFrame, panes: 2, shutters: withShutters ? shutterSurf : undefined
      });
    });
  }

  // --- Outside-rendered architectural & lived-in custom parts ---
  // CRITICAL: Every terrace pergola, umbrella, table, chair, and planter is placed as floor:undefined
  // with anchor OUTSIDE ground-floor rooms, and parts strictly INSIDE terrace interior (clear of ground-floor wall strips!).
  function buildTerraceLifeObject(prefix, rect, zTerrace, anchorX, anchorY, opts) {
    const [tx0, ty0, tx1, ty1] = rect;
    const margin = 0.45; // safely inside 0.34m ground-floor wall strips!
    const ix0 = tx0 + margin, ix1 = tx1 - margin;
    const iy0 = ty0 + margin, iy1 = ty1 - margin;
    const iw = ix1 - ix0, id = iy1 - iy0;
    if (iw < 1.2 || id < 1.0) return null;

    const parts = [];
    const toLocal = (wx, wy) => [r2(wx - anchorX), r2(wy - anchorY)];
    const cx = (ix0 + ix1) / 2;
    const cy = (iy0 + iy1) / 2;

    // 1. Wooden slatted Pergola with cascading bougainvillea (strictly inside [ix0..ix1] x [iy0..iy1]!)
    if (opts.pergola && set.pergolas && iw >= 1.9 && id >= 1.4) {
      const pw = r2(Math.min(iw - 0.20, opts.maxPW || 4.6));
      const pd = r2(Math.min(id - 0.20, opts.maxPD || 2.8));
      const ph = 2.25;
      const pcx = opts.pergShiftX ? clamp(cx + opts.pergShiftX, ix0 + pw / 2 + 0.08, ix1 - pw / 2 - 0.08) : cx;
      const pcy = cy;
      const [lcx, lcy] = toLocal(pcx, pcy);
      const postT = 0.11;
      const hx = pw / 2 - postT / 2;
      const hy = pd / 2 - postT / 2;
      [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]].forEach(([dx, dy]) => {
        parts.push({
          shape: 'box', size: [postT, postT, ph],
          at: [r2(lcx + dx), r2(lcy + dy), r2(zTerrace)], round: 0.01, surface: pergolaWood
        });
      });
      [-hy, hy].forEach((dy) => {
        parts.push({
          shape: 'box', size: [pw, 0.10, 0.13],
          at: [lcx, r2(lcy + dy), r2(zTerrace + ph - 0.04)], round: 0.01, surface: pergolaWood
        });
      });
      const rafters = clamp(Math.round(pw / 0.50), 5, 10);
      for (let i = 0; i < rafters; i++) {
        const rx = -pw / 2 + (pw * i) / (rafters - 1);
        parts.push({
          shape: 'box', size: [0.065, pd, 0.09],
          at: [r2(lcx + rx), lcy, r2(zTerrace + ph + 0.08)], round: 0.008, surface: pergolaWood
        });
      }
      // Vibrant bougainvillea vine & blossoms kept cleanly inset inside pergola footprint!
      if (opts.bougainvillea) {
        const vWx = clamp(pcx + (opts.vineLeft ? -hx + 0.35 : hx - 0.35), ix0 + 0.45, ix1 - 0.45);
        const vWy = clamp(pcy - hy + 0.35, iy0 + 0.45, iy1 - 0.45);
        const [vx, vy] = toLocal(vWx, vWy);
        parts.push({ shape: 'sphere', size: [0.80, 0.75, 0.60], at: [vx, vy, r2(zTerrace + ph - 0.12)], surface: '#456b3a' });
        parts.push({ shape: 'sphere', size: [0.50, 0.48, 0.44], at: [r2(vx + (opts.vineLeft ? 0.22 : -0.22)), vy, r2(zTerrace + ph + 0.08)], surface: bougColor });
        parts.push({ shape: 'sphere', size: [0.46, 0.44, 0.40], at: [vx, r2(vy + 0.20), r2(zTerrace + ph + 0.12)], surface: bougColor });
      }
    }

    // 2. Outdoor dining table + chairs + colorful Mediterranean sun umbrella (clamped cleanly inside interior!)
    if (opts.table && iw >= 2.2 && id >= 1.7) {
      const paraR = opts.parasol ? Math.min(1.05, iw / 2 - 0.08, id / 2 - 0.08) : 0.85;
      const tWx = clamp(opts.tableX || cx, ix0 + paraR, ix1 - paraR);
      const tWy = clamp(opts.tableY || cy, iy0 + paraR, iy1 - paraR);
      const [tcx, tcy] = toLocal(tWx, tWy);
      parts.push({ shape: 'cylinder', size: [0.10, 0.10, 0.72], at: [tcx, tcy, r2(zTerrace)], surface: 'iron' });
      parts.push({ shape: 'cylinder', size: [0.92, 0.92, 0.05], at: [tcx, tcy, r2(zTerrace + 0.72)], surface: woodOr('#a8825a') });
      [-0.66, 0.66].forEach((dx) => {
        if (tWx + dx - 0.24 < ix0 || tWx + dx + 0.24 > ix1) return;
        parts.push({ shape: 'box', size: [0.40, 0.40, 0.05], at: [r2(tcx + dx), tcy, r2(zTerrace + 0.44)], round: 0.01, surface: woodOr('#7c5b3e') });
        parts.push({ shape: 'box', size: [0.06, 0.40, 0.46], at: [r2(tcx + dx + (dx < 0 ? -0.17 : 0.17)), tcy, r2(zTerrace + 0.46)], round: 0.01, surface: woodOr('#7c5b3e') });
        parts.push({ shape: 'cylinder', size: [0.28, 0.28, 0.44], at: [r2(tcx + dx), tcy, r2(zTerrace)], surface: 'iron' });
      });
      if (opts.parasol && paraR >= 0.75) {
        const pdia = r2(paraR * 1.95);
        parts.push({ shape: 'cylinder', size: [0.055, 0.055, 2.35], at: [tcx, tcy, r2(zTerrace + 0.75)], surface: pergolaWood });
        parts.push({ shape: 'cone', size: [pdia, pdia, 0.50], at: [tcx, tcy, r2(zTerrace + 2.25)], surface: parasolSurf });
      }
    }

    // 3. Clustered terracotta pots strictly inside interior
    const potSpots = [
      [ix0 + 0.34, iy0 + 0.34],
      [ix1 - 0.34, iy0 + 0.34]
    ];
    potSpots.forEach(([px, py], idx) => {
      if (idx === 1 && iw < 2.6) return;
      if (px - 0.28 < ix0 || px + 0.28 > ix1 || py - 0.28 < iy0 || py + 0.28 > iy1) return;
      const [lpx, lpy] = toLocal(px, py);
      parts.push({ shape: 'cylinder', size: [0.38, 0.38, 0.42], top: 1.25, at: [lpx, lpy, r2(zTerrace)], surface: 'ceramic:#b86244' });
      parts.push({ shape: 'sphere', size: [0.50, 0.50, 0.46], at: [lpx, lpy, r2(zTerrace + 0.36)], surface: '#4a703e' });
      if (idx === 0 || opts.bougainvillea) {
        parts.push({ shape: 'sphere', size: [0.24, 0.24, 0.22], at: [r2(lpx + 0.10), r2(lpy - 0.08), r2(zTerrace + 0.60)], surface: bougColor });
      }
    });

    if (!parts.length) return null;
    return {
      id: uid(prefix), type: 'custom', name: 'Terrace Pergola & Furniture',
      position: [r2(anchorX), r2(anchorY)], rotation: 0, parts
    };
  }

  function makeOutsideStairs(stairW, run, rise, parapetSide) {
    const parts = [];
    const steps = Math.max(8, Math.round(rise / 0.21));
    const treadD = run / steps;
    const stepH = rise / steps;
    const wallSideW = 0.22;

    for (let i = 0; i < steps; i++) {
      const zTop = (i + 1) * stepH;
      const yMid = -run / 2 + (i + 0.5) * treadD;
      parts.push({
        shape: 'box', size: [r2(stairW - 0.04), r2(treadD + 0.02), r2(Math.max(0.05, zTop - 0.04))],
        at: [0, r2(yMid), 0], surface: wallSurf
      });
      parts.push({
        shape: 'box', size: [r2(stairW), r2(treadD + 0.03), 0.05],
        at: [0, r2(yMid), r2(zTop - 0.05)], round: 0.008, surface: stone
      });
    }
    const sides = parapetSide === 'both' ? [-1, 1] : [parapetSide === 'left' ? -1 : 1];
    const segs = 4;
    for (const s of sides) {
      const sx = r2(s * (stairW / 2 + wallSideW / 2 - 0.02));
      for (let k = 0; k < segs; k++) {
        const segRun = run / segs;
        const yMid = -run / 2 + (k + 0.5) * segRun;
        const hSeg = r2(rise * ((k + 0.85) / segs) + 0.82);
        parts.push({
          shape: 'box', size: [wallSideW, r2(segRun + 0.03), hSeg],
          at: [sx, r2(yMid), 0], round: 0.02, surface: wallSurf
        });
        parts.push({
          shape: 'box', size: [r2(wallSideW + 0.04), r2(segRun + 0.04), 0.05],
          at: [sx, r2(yMid), hSeg], round: 0.01, surface: stone
        });
      }
    }
    return parts;
  }

  function makePlanterParts(withFlowers) {
    const parts = [
      { shape: 'cylinder', size: [0.42, 0.42, 0.44], top: 1.25, at: [0, 0, 0], surface: 'ceramic:#b86244' },
      { shape: 'sphere', size: [0.54, 0.54, 0.48], at: [0, 0, 0.38], surface: '#4a703e' }
    ];
    if (withFlowers) {
      parts.push({ shape: 'sphere', size: [0.25, 0.25, 0.23], at: [0.12, -0.14, 0.62], surface: bougColor });
      parts.push({ shape: 'sphere', size: [0.22, 0.22, 0.20], at: [-0.14, 0.10, 0.58], surface: bougColor });
    }
    return parts;
  }

  function addFlatRoofAndParapet(floorsArr, roofsArr, prefix, rx0, ry0, rx1, ry1, topElev, surf, addChimney) {
    const pElev = r2(topElev + SLAB);
    const pH = r2(dice.between(prefix + '-ph', 0.68, 0.82));
    const pwalls = makeRectWalls(prefix + '-par', rx0, ry0, rx1, ry1, surf);
    floorsArr.push({
      id: uid(prefix + '-par'), name: 'Roof Terrace',
      height: pH, elevation: pElev, walls: pwalls,
      rooms: [{
        id: uid(prefix + '-rpar'), name: 'Roof Deck',
        outline: [[rx0, ry0], [rx1, ry0], [rx1, ry1], [rx0, ry1]],
        floor: terraceTile, walls: surf, open: true
      }]
    });
    const rRect = [r2(rx0 - wallT / 2), r2(ry0 - wallT / 2), r2(rx1 + wallT / 2), r2(ry1 + wallT / 2)];
    const items = [];
    if (addChimney) {
      items.push({
        id: uid('chim-' + prefix), type: 'chimney',
        position: [r2(rx0 + (rx1 - rx0) * 0.24), r2(ry0 + (ry1 - ry0) * 0.76)],
        size: [0.58, 0.58], surface: surf
      });
    }
    roofsArr.push({
      id: uid('roof-' + prefix), type: 'flat', rect: rRect,
      eaves: r2(pElev - 0.05), pitch: 0, thickness: 0.20, overhang: 0,
      surface: terraceTile, items
    });
    return pElev;
  }

  function addTerracottaRoof(roofsArr, prefix, rx0, ry0, rx1, ry1, eavesZ, rType, opts) {
    const rRect = [r2(rx0 - wallT / 2), r2(ry0 - wallT / 2), r2(rx1 + wallT / 2), r2(ry1 + wallT / 2)];
    const items = [];
    if (opts && opts.chimney) {
      items.push({
        id: uid('chim-' + prefix), type: 'chimney',
        position: [r2((rx0 + rx1) / 2 + (opts.chDx || 0.85)), r2((ry0 + ry1) / 2 + (opts.chDy || 0.65))],
        size: [0.58, 0.58], surface: wallSurf
      });
    }
    roofsArr.push({
      id: uid('roof-' + prefix), type: rType, rect: rRect,
      eaves: eavesZ, pitch: (opts && opts.pitch) || pitch,
      ridge: rType === 'gable' ? ((opts && opts.ridge) || ((rx1 - rx0) >= (ry1 - ry0) ? 'x' : 'y')) : undefined,
      fall: rType === 'shed' ? ((opts && opts.fall) || 'south') : undefined,
      thickness: 0.20, overhang: (opts && opts.overhang !== undefined) ? opts.overhang : overhang,
      surface: roofTile, items
    });
  }

  const floors = [];
  const roofs = [];
  const objects = [];
  const zones = [];
  let gMinX = W, gMaxX = 0, gMinY = D, gMaxY = 0;
  const noteFootprint = (ax0, ay0, ax1, ay1) => {
    gMinX = Math.min(gMinX, ax0); gMaxX = Math.max(gMaxX, ax1);
    gMinY = Math.min(gMinY, ay0); gMaxY = Math.max(gMaxY, ay1);
  };

  // =========================================================================
  // ARCHETYPE A: STEP-FRONT-TERRACE
  // Wide 1-storey front terrace (with visible pergola + table + parasol!) -> 2-storey rear house + outside stairs
  // =========================================================================
  if (archetype === 'step-front-terrace') {
    const bw = r2(clamp(dice.between('bw', 7.8, 10.6), 7.2, W - 2.4));
    const frontD = r2(dice.between('fd', 3.6, 4.8));
    const backD = r2(clamp(dice.between('bd', 5.8, 7.6), 5.4, D - frontD - 4.2));
    const stairSide = dice.pick('st-side', ['left', 'right']);
    const stairW = 1.12;

    let x0 = r2((W - bw) / 2);
    if (stairSide === 'right') x0 = r2(clamp(x0 - 0.55, 0.7, W - bw - stairW - 0.85));
    else x0 = r2(clamp(x0 + 0.55, stairW + 0.85, W - bw - 0.7));
    const x1 = r2(x0 + bw);
    const y0 = r2(dice.between('y0', 1.5, 2.4));
    const yMid = r2(y0 + frontD);
    const y1 = r2(yMid + backD);
    noteFootprint(x0, y0, x1, y1);

    const f0W = [
      { id: uid('f0-s'), from: [x0, y0], to: [x1, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-e1'), from: [x1, y0], to: [x1, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-e2'), from: [x1, yMid], to: [x1, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-n'), from: [x1, y1], to: [x0, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-w2'), from: [x0, y1], to: [x0, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-w1'), from: [x0, yMid], to: [x0, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-int'), from: [x0, yMid], to: [x1, yMid], thickness: wallT, exterior: false, openings: [] }
    ];
    const gBays = bayCenters(bw, bw >= 8.6 ? 4 : bw >= 6.6 ? 3 : 2, 1.0);
    const doorIdx = dice.pick('didx', gBays.length >= 4 ? [1, 2] : gBays.length === 3 ? [0, 1, 2] : [0, 1]);
    gBays.forEach((at, i) => {
      if (i === doorIdx) {
        addOpening(f0W[0], { id: uid('door-f0'), type: 'door', at, width: 1.02, height: 2.08, sill: 0, surface: doorSurf, open: false });
      } else {
        addOpening(f0W[0], { id: uid('win-f0-' + i), type: 'window', at, width: 0.86, height: 1.16, sill: 0.96, surface: winFrame, panes: 2, shutters: shutterSurf });
      }
    });
    // Windows on ALL 4 sides of ground floor!
    addSmallWindows(f0W[3], h0, 2, 'f0n', true);
    addSmallWindows(f0W[2], h0, 2, 'f0e2', true);
    addSmallWindows(f0W[4], h0, 2, 'f0w2', true);
    if (stairSide !== 'right') addSmallWindows(f0W[1], h0, 1, 'f0e1', true);
    if (stairSide !== 'left') addSmallWindows(f0W[5], h0, 1, 'f0w1', true);

    floors.push({
      id: 'f0', name: 'Ground Floor', height: h0, elevation: PLINTH, walls: f0W,
      rooms: [
        { id: uid('r0-front'), name: 'Front Room', outline: [[x0, y0], [x1, y0], [x1, yMid], [x0, yMid]], floor: terraceTile, walls: wallSurf },
        { id: uid('r0-back'), name: 'Rear Room', outline: [[x0, yMid], [x1, yMid], [x1, y1], [x0, y1]], floor: terraceTile, walls: wallSurf }
      ]
    });

    const f1Elev = r2(PLINTH + h0 + SLAB);
    const f1W = makeRectWalls('f1', x0, yMid, x1, y1, secWallSurf);
    const f1Bays = bayCenters(bw, bw >= 8.2 ? 3 : 2, 1.1);
    f1Bays.forEach((at, i) => {
      if (i === Math.floor(f1Bays.length / 2)) {
        addOpening(f1W[0], { id: uid('gdoor-f1'), type: 'glassdoor', at, width: 1.25, height: 2.08, sill: 0, surface: winFrame, open: false });
      } else {
        addOpening(f1W[0], { id: uid('win-f1-s-' + i), type: 'window', at, width: 0.84, height: 1.12, sill: 0.96, surface: winFrame, panes: 2, shutters: shutterSurf });
      }
    });
    addSmallWindows(f1W[1], h1, 2, 'f1e', true);
    addSmallWindows(f1W[2], h1, 2, 'f1n', true);
    addSmallWindows(f1W[3], h1, 2, 'f1w', true);

    floors.push({
      id: 'f1', name: 'Upper Floor & Terrace', height: h1, elevation: f1Elev, walls: f1W,
      rooms: [
        { id: uid('r1-main'), name: 'Upper Living', outline: [[x0, yMid], [x1, yMid], [x1, y1], [x0, y1]], floor: terraceTile, walls: secWallSurf },
        { id: uid('r1-terrace'), name: 'Sun Terrace', outline: [[x0, y0], [x1, y0], [x1, yMid], [x0, yMid]], floor: terraceTile, walls: wallSurf, open: true }
      ]
    });

    // VISIBLE outside-rendered Pergola + Bougainvillea + Café Table + Parasol ON Floor 1 Sun Terrace!
    const tLife = buildTerraceLifeObject('tlife-a1', [x0, y0, x1, yMid], f1Elev, r2((x0 + x1) / 2), r2(y0 - wallT / 2 - 0.08), {
      pergola: true, bougainvillea: true, vineLeft: stairSide === 'right',
      table: true, parasol: dice.chance('a-para', 0.55),
      maxPW: r2(bw * 0.52), maxPD: r2(frontD - 1.1),
      pergShiftX: stairSide === 'right' ? -1.1 : 1.1,
      tableX: stairSide === 'right' ? x1 - 1.8 : x0 + 1.8
    });
    if (tLife) objects.push(tLife);

    // Roof on rear 2-storey block: mostly warm low terracotta hip/gable/shed (~75%) or flat parapet terrace (~25%)
    const topZ = r2(f1Elev + h1);
    if (isFlat('a-flat', 0.25)) {
      const pElev = addFlatRoofAndParapet(floors, roofs, 'f1', x0, yMid, x1, y1, topZ, secWallSurf, true);
      const topLife = buildTerraceLifeObject('tlife-a2', [x0, yMid, x1, y1], pElev, r2((x0 + x1) / 2), r2(y1 + wallT / 2 + 0.08), {
        pergola: true, bougainvillea: false, table: true, parasol: true, maxPW: 4.0, maxPD: 2.6
      });
      if (topLife) objects.push(topLife);
    } else {
      addTerracottaRoof(roofs, 'f1', x0, yMid, x1, y1, topZ, dice.pick('f1-rt', ['hip', 'gable', 'shed']), { chimney: true, ridge: 'x', fall: 'south' });
    }

    // Outside staircase hugging the side up to Floor 1 terrace!
    const stairRun = r2(Math.min(frontD + 0.4, 4.0));
    const stairX = stairSide === 'right' ? r2(x1 + wallT / 2 + stairW / 2 + 0.08) : r2(x0 - wallT / 2 - stairW / 2 - 0.08);
    const stairY = r2(yMid - stairRun / 2 - 0.1);
    if (stairX - stairW / 2 - 0.25 >= 0.1 && stairX + stairW / 2 + 0.25 <= W - 0.1 && stairY - stairRun / 2 >= 0.2) {
      objects.push({
        id: uid('ext-stairs'), type: 'custom', name: 'Outside Limestone Stairs',
        position: [stairX, stairY], rotation: 0,
        parts: makeOutsideStairs(stairW, stairRun, f1Elev, stairSide === 'right' ? 'right' : 'left')
      });
    }
  }

  // =========================================================================
  // ARCHETYPE B: SIDE-STEP-CASCADE
  // Asymmetric L-stepped 2-storey terracotta house + lower 1-storey flat terrace wing (pergola + parasol + outside stairs!)
  // =========================================================================
  else if (archetype === 'side-step-cascade') {
    const wingSide = dice.pick('wside', ['left', 'right']);
    const mainW = r2(clamp(dice.between('mw', 5.4, 6.8), 5.2, W - 4.8));
    const wingW = r2(clamp(dice.between('ww', 3.8, 5.2), 3.6, W - mainW - 1.6));
    const mainD = r2(clamp(dice.between('md', 8.4, 10.8), 8.0, D - 4.2));
    const wingD = r2(clamp(mainD - dice.between('wd-diff', 1.0, 2.2), 5.6, mainD - 0.8));

    const totW = mainW + wingW;
    const baseL = r2(clamp((W - totW) / 2 + dice.between('xsh', -0.3, 0.3), 0.7, W - totW - 0.7));
    const mx0 = wingSide === 'right' ? baseL : r2(baseL + wingW);
    const mx1 = r2(mx0 + mainW);
    const wx0 = wingSide === 'right' ? mx1 : baseL;
    const wx1 = r2(wx0 + wingW);
    const y0 = r2(dice.between('y0', 1.6, 2.6));
    const y1 = r2(y0 + mainD);
    const wy0 = r2(y0 + (mainD - wingD) * 0.45);
    const wy1 = r2(wy0 + wingD);
    noteFootprint(Math.min(mx0, wx0), y0, Math.max(mx1, wx1), y1);

    const f0W = [];
    if (wingSide === 'right') {
      f0W.push(
        { id: uid('f0-ms'), from: [mx0, y0], to: [mx1, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-me1'), from: [mx1, y0], to: [mx1, wy0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-int'), from: [mx1, wy0], to: [mx1, wy1], thickness: wallT, exterior: false, openings: [] },
        { id: uid('f0-me2'), from: [mx1, wy1], to: [mx1, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mn'), from: [mx1, y1], to: [mx0, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mw'), from: [mx0, y1], to: [mx0, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-ws'), from: [mx1, wy0], to: [wx1, wy0], thickness: wallT, exterior: true, surface: secWallSurf, openings: [] },
        { id: uid('f0-we'), from: [wx1, wy0], to: [wx1, wy1], thickness: wallT, exterior: true, surface: secWallSurf, openings: [] },
        { id: uid('f0-wn'), from: [wx1, wy1], to: [mx1, wy1], thickness: wallT, exterior: true, surface: secWallSurf, openings: [] }
      );
    } else {
      f0W.push(
        { id: uid('f0-ms'), from: [mx0, y0], to: [mx1, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-me'), from: [mx1, y0], to: [mx1, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mn'), from: [mx1, y1], to: [mx0, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mw2'), from: [mx0, y1], to: [mx0, wy1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-int'), from: [mx0, wy1], to: [mx0, wy0], thickness: wallT, exterior: false, openings: [] },
        { id: uid('f0-mw1'), from: [mx0, wy0], to: [mx0, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-wn'), from: [mx0, wy1], to: [wx0, wy1], thickness: wallT, exterior: true, surface: secWallSurf, openings: [] },
        { id: uid('f0-ww'), from: [wx0, wy1], to: [wx0, wy0], thickness: wallT, exterior: true, surface: secWallSurf, openings: [] },
        { id: uid('f0-ws'), from: [wx0, wy0], to: [mx0, wy0], thickness: wallT, exterior: true, surface: secWallSurf, openings: [] }
      );
    }
    addOpening(f0W[0], { id: uid('door-m0'), type: 'door', at: r2(mainW * 0.35), width: 1.0, height: 2.08, sill: 0, surface: doorSurf, open: false });
    addOpening(f0W[0], { id: uid('win-m0'), type: 'window', at: r2(mainW * 0.74), width: 0.84, height: 1.14, sill: 0.98, surface: winFrame, panes: 2, shutters: shutterSurf });
    // All other sides windowed!
    const mBack = f0W.find((w) => w.id.includes('-mn'));
    const mOuter = f0W.find((w) => w.id.includes(wingSide === 'right' ? '-mw' : '-me'));
    const wSouth = f0W.find((w) => w.id.includes('-ws'));
    const wOuter = f0W.find((w) => w.id.includes(wingSide === 'right' ? '-we' : '-ww'));
    const wNorth = f0W.find((w) => w.id.includes('-wn'));
    if (mBack) addSmallWindows(mBack, h0, 2, 'b0mn', true);
    if (mOuter) addSmallWindows(mOuter, h0, 2, 'b0mo', true);
    if (wSouth) addSmallWindows(wSouth, h0, 1, 'b0ws', true);
    if (wOuter) addSmallWindows(wOuter, h0, 2, 'b0wo', true);
    if (wNorth) addSmallWindows(wNorth, h0, 1, 'b0wn', true);

    floors.push({
      id: 'f0', name: 'Ground Floor', height: h0, elevation: PLINTH, walls: f0W,
      rooms: [
        { id: uid('r0-m'), name: 'Main Ground', outline: [[mx0, y0], [mx1, y0], [mx1, y1], [mx0, y1]], floor: terraceTile, walls: wallSurf },
        { id: uid('r0-w'), name: 'Wing Ground', outline: [[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]], floor: terraceTile, walls: secWallSurf }
      ]
    });

    const f1Elev = r2(PLINTH + h0 + SLAB);
    const f1W = makeRectWalls('f1', mx0, y0, mx1, y1, wallSurf);
    addSmallWindows(f1W[0], h1, 2, 'f1ms', true);
    addSmallWindows(f1W[2], h1, 2, 'f1mn', true);
    addSmallWindows(wingSide === 'right' ? f1W[3] : f1W[1], h1, 2, 'f1mo', true);
    const sideToWing = wingSide === 'right' ? f1W[1] : f1W[3];
    addOpening(sideToWing, { id: uid('gdoor-wing'), type: 'glassdoor', at: r2(mainD * 0.5), width: 1.2, height: 2.08, sill: 0, surface: winFrame, open: false });

    floors.push({
      id: 'f1', name: 'Upper Floor & Side Terrace', height: h1, elevation: f1Elev, walls: f1W,
      rooms: [
        { id: uid('r1-m'), name: 'Main Upper', outline: [[mx0, y0], [mx1, y0], [mx1, y1], [mx0, y1]], floor: terraceTile, walls: wallSurf },
        { id: uid('r1-wt'), name: 'Wing Terrace', outline: [[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]], floor: terraceTile, walls: secWallSurf, open: true }
      ]
    });

    // VISIBLE Pergola + Bougainvillea + Café Table + Parasol ON Wing Sun Terrace!
    const wAnchorX = wingSide === 'right' ? r2(wx1 + wallT / 2 + 0.08) : r2(wx0 - wallT / 2 - 0.08);
    const tLife = buildTerraceLifeObject('tlife-b1', [wx0, wy0, wx1, wy1], f1Elev, wAnchorX, r2((wy0 + wy1) / 2), {
      pergola: true, bougainvillea: true, vineLeft: wingSide === 'left',
      table: true, parasol: dice.chance('b-para', 0.65), maxPW: r2(wingW - 0.9), maxPD: 3.4
    });
    if (tLife) objects.push(tLife);

    // Warm low-pitched terracotta hip/gable roof on Main 2-storey block!
    if (isFlat('b-flat', 0)) {
      addFlatRoofAndParapet(floors, roofs, 'f1', mx0, y0, mx1, y1, r2(f1Elev + h1), wallSurf, true);
    } else {
      addTerracottaRoof(roofs, 'f1', mx0, y0, mx1, y1, r2(f1Elev + h1), dice.pick('b-rt1', ['hip', 'gable', 'shed']), { chimney: true, fall: 'south' });
    }

    // Outside stairs leading up from front yard to the Wing Terrace!
    const stW = 1.05;
    const stRun = r2(clamp(wy0 - 0.45, 2.2, 3.6));
    const stX = wingSide === 'right' ? r2(wx1 - stW / 2 - 0.15) : r2(wx0 + stW / 2 + 0.15);
    const stY = r2(wy0 - wallT / 2 - stRun / 2 - 0.06);
    if (stY - stRun / 2 >= 0.2 && stRun >= 2.2) {
      objects.push({
        id: uid('ext-stairs-b'), type: 'custom', name: 'Terrace Steps',
        position: [stX, stY], rotation: 0,
        parts: makeOutsideStairs(stW, stRun, f1Elev, wingSide === 'right' ? 'right' : 'left')
      });
    }
  }

  // =========================================================================
  // ARCHETYPE C: COURTYARD-WALLED
  // L-shaped 1+2 storey house + whitewashed front courtyard wall + gate + courtyard dining table/parasol + terrace pergola!
  // =========================================================================
  else if (archetype === 'courtyard-walled') {
    const totW = r2(clamp(dice.between('cw', 8.8, 11.4), 8.2, W - 1.4));
    const x0 = r2(clamp((W - totW) / 2, 0.7, W - totW - 0.7));
    const x1 = r2(x0 + totW);
    const wingLeft = dice.chance('cw-left', 0.5);
    const wingW = r2(totW * dice.between('cw-ws', 0.40, 0.48));
    const courtY0 = r2(dice.between('cy0', 1.2, 2.0));
    const courtD = r2(dice.between('cd', 3.6, 4.8));
    const yMid = r2(courtY0 + courtD);
    const y1 = r2(Math.min(D - 2.6, yMid + dice.between('md', 6.2, 7.8)));
    const wx0 = wingLeft ? x0 : r2(x1 - wingW);
    const wx1 = wingLeft ? r2(x0 + wingW) : x1;
    const cx0 = wingLeft ? wx1 : x0;
    const cx1 = wingLeft ? x1 : wx0;
    noteFootprint(x0, courtY0, x1, y1);

    const f0W = [];
    if (wingLeft) {
      f0W.push(
        { id: uid('f0-ws'), from: [wx0, courtY0], to: [wx1, courtY0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-we'), from: [wx1, courtY0], to: [wx1, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-cs'), from: [wx1, yMid], to: [x1, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-me'), from: [x1, yMid], to: [x1, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mn'), from: [x1, y1], to: [x0, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mw2'), from: [x0, y1], to: [x0, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mw1'), from: [x0, yMid], to: [x0, courtY0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-int'), from: [x0, yMid], to: [wx1, yMid], thickness: wallT, exterior: false, openings: [] }
      );
    } else {
      f0W.push(
        { id: uid('f0-cs'), from: [x0, yMid], to: [wx0, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-ww'), from: [wx0, yMid], to: [wx0, courtY0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-ws'), from: [wx0, courtY0], to: [wx1, courtY0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-me1'), from: [x1, courtY0], to: [x1, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-me2'), from: [x1, yMid], to: [x1, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mn'), from: [x1, y1], to: [x0, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-mw'), from: [x0, y1], to: [x0, yMid], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
        { id: uid('f0-int'), from: [wx0, yMid], to: [x1, yMid], thickness: wallT, exterior: false, openings: [] }
      );
    }
    const wSouth = f0W.find((w) => w.id.includes('-ws'));
    const cSouth = f0W.find((w) => w.id.includes('-cs'));
    const mNorth = f0W.find((w) => w.id.includes('-mn'));
    const mEast = f0W.find((w) => w.id.includes('-me2') || w.id.includes('-me'));
    const mWest = f0W.find((w) => w.id.includes('-mw2') || w.id.includes('-mw'));
    if (wSouth) addSmallWindows(wSouth, h0, 1, 'cws', true);
    if (cSouth) addOpening(cSouth, { id: uid('door-court'), type: 'door', at: r2(wallLen(cSouth) * 0.45), width: 1.05, height: 2.08, sill: 0, surface: doorSurf, open: false });
    if (mNorth) addSmallWindows(mNorth, h0, 3, 'cmn', true);
    if (mEast) addSmallWindows(mEast, h0, 2, 'cme', true);
    if (mWest) addSmallWindows(mWest, h0, 2, 'cmw', true);

    floors.push({
      id: 'f0', name: 'Ground Floor', height: h0, elevation: PLINTH, walls: f0W,
      rooms: [
        { id: uid('r0-bar'), name: 'Main House', outline: [[x0, yMid], [x1, yMid], [x1, y1], [x0, y1]], floor: terraceTile, walls: wallSurf },
        { id: uid('r0-lw'), name: 'Front Wing', outline: [[wx0, courtY0], [wx1, courtY0], [wx1, yMid], [wx0, yMid]], floor: terraceTile, walls: wallSurf }
      ]
    });

    const f1Elev = r2(PLINTH + h0 + SLAB);
    const f1W = makeRectWalls('f1', x0, yMid, x1, y1, secWallSurf);
    const f1Bays = bayCenters(totW, totW >= 8.6 ? 3 : 2, 1.15);
    f1Bays.forEach((at, i) => {
      const worldX = x0 + at;
      if (worldX > wx0 + 0.6 && worldX < wx1 - 0.6) {
        addOpening(f1W[0], { id: uid('gdoor-c1-' + i), type: 'glassdoor', at, width: 1.15, height: 2.08, sill: 0, surface: winFrame, open: false });
      } else {
        addOpening(f1W[0], { id: uid('win-c1-' + i), type: 'window', at, width: 0.85, height: 1.14, sill: 0.98, surface: winFrame, panes: 2, shutters: shutterSurf });
      }
    });
    addSmallWindows(f1W[1], h1, 2, 'c1e', true);
    addSmallWindows(f1W[2], h1, 3, 'c1n', true);
    addSmallWindows(f1W[3], h1, 2, 'c1w', true);

    floors.push({
      id: 'f1', name: 'Upper Floor & Terrace', height: h1, elevation: f1Elev, walls: f1W,
      rooms: [
        { id: uid('r1-bar'), name: 'Upper Rooms', outline: [[x0, yMid], [x1, yMid], [x1, y1], [x0, y1]], floor: terraceTile, walls: secWallSurf },
        { id: uid('r1-wt'), name: 'Wing Sun Terrace', outline: [[wx0, courtY0], [wx1, courtY0], [wx1, yMid], [wx0, yMid]], floor: terraceTile, walls: wallSurf, open: true }
      ]
    });

    // VISIBLE Pergola + Bougainvillea ON Wing Roof Terrace!
    const tLife = buildTerraceLifeObject('tlife-c1', [wx0, courtY0, wx1, yMid], f1Elev, r2((wx0 + wx1) / 2), r2(courtY0 - wallT / 2 - 0.08), {
      pergola: true, bougainvillea: true, vineLeft: wingLeft, table: false, parasol: false,
      maxPW: r2(wingW - 0.8), maxPD: r2(courtD - 0.9)
    });
    if (tLife) objects.push(tLife);

    // Low terracotta roof on Rear Bar
    if (isFlat('c-flat', 0)) {
      addFlatRoofAndParapet(floors, roofs, 'f1', x0, yMid, x1, y1, r2(f1Elev + h1), secWallSurf, true);
    } else {
      addTerracottaRoof(roofs, 'f1', x0, yMid, x1, y1, r2(f1Elev + h1), dice.pick('c-rt', ['gable', 'hip']), { chimney: true, ridge: 'x' });
    }

    // Ground-level Courtyard Patio Table + Colorful Sun Umbrella (outside in the walled courtyard!)
    const courtCx = r2((cx0 + cx1) / 2);
    const courtCy = r2((courtY0 + yMid) / 2);
    if (cx1 - cx0 >= 3.2 && courtD >= 3.2) {
      objects.push({
        id: uid('court-dining'), type: 'custom', name: 'Courtyard Table & Parasol',
        position: [courtCx, courtCy], rotation: 0,
        parts: [
          { shape: 'cylinder', size: [0.10, 0.10, 0.72], at: [0, 0, 0], surface: 'iron' },
          { shape: 'cylinder', size: [1.0, 1.0, 0.05], at: [0, 0, 0.72], surface: woodOr('#a8825a') },
          { shape: 'cylinder', size: [0.055, 0.055, 2.35], at: [0, 0, 0.75], surface: pergolaWood },
          { shape: 'cone', size: [2.35, 2.35, 0.55], at: [0, 0, 2.25], surface: parasolSurf },
          { shape: 'box', size: [0.42, 0.42, 0.05], at: [-0.72, 0, 0.44], round: 0.01, surface: woodOr('#7c5b3e'), mirror: 'x' },
          { shape: 'cylinder', size: [0.30, 0.30, 0.44], at: [-0.72, 0, 0], surface: 'iron', mirror: 'x' }
        ]
      });
    }

    // Whitewashed courtyard wall + terracotta tile cap + timber gate + cascading bougainvillea!
    const cwLen = r2(cx1 - cx0 - 0.45);
    const gateW = 1.15;
    const sideLen = r2((cwLen - gateW) / 2);
    if (sideLen > 0.35) {
      const cwParts = [
        { shape: 'box', size: [sideLen, 0.28, 1.48], at: [r2(-(gateW + sideLen) / 2), 0, 0], round: 0.02, surface: wallSurf, mirror: 'x' },
        { shape: 'box', size: [r2(sideLen + 0.04), 0.34, 0.07], at: [r2(-(gateW + sideLen) / 2), 0, 1.48], round: 0.015, surface: roofTile, mirror: 'x' },
        { shape: 'box', size: [r2(gateW - 0.04), 0.08, 1.52], at: [0, 0, 0.04], round: 0.01, surface: doorSurf },
        { shape: 'box', size: [r2(gateW + 0.55), 0.30, 0.24], at: [0, 0, 1.62], round: 0.02, surface: wallSurf },
        { shape: 'box', size: [r2(gateW + 0.62), 0.36, 0.08], at: [0, 0, 1.86], round: 0.015, surface: roofTile },
        { shape: 'sphere', size: [0.72, 0.55, 0.60], at: [r2((gateW + sideLen) / 2), -0.05, 1.52], surface: '#456b3a' },
        { shape: 'sphere', size: [0.42, 0.38, 0.38], at: [r2((gateW + sideLen) / 2 - 0.14), -0.18, 1.68], surface: bougColor },
        { shape: 'sphere', size: [0.36, 0.34, 0.34], at: [r2((gateW + sideLen) / 2 + 0.16), -0.16, 1.56], surface: bougColor }
      ];
      objects.push({
        id: uid('court-wall'), type: 'custom', name: 'Courtyard Wall & Gate',
        position: [courtCx, r2(courtY0)], rotation: 0, parts: cwParts
      });
    }
    zones.push({
      id: uid('z-court'), name: 'Courtyard Patio',
      outline: [[r2(cx0), r2(courtY0)], [r2(cx1), r2(courtY0)], [r2(cx1), r2(yMid)], [r2(cx0), r2(yMid)]],
      surface: terraceTile
    });
  }

  // =========================================================================
  // ARCHETYPE D: SQUARE-LOGGIA
  // 2-storey + stepped-back roof terrace (pergola + parasol + striped café awning + Juliette balconies + front café seating!)
  // =========================================================================
  else if (archetype === 'square-loggia') {
    const bw = r2(clamp(dice.between('sw', 7.8, 10.6), use ? 8.1 : 7.4, W - 1.6));
    const bd = r2(clamp(dice.between('sd', 8.0, 10.2), 7.6, D - 4.0));
    const x0 = r2(clamp((W - bw) / 2 + dice.between('sx', -0.35, 0.35), 0.75, W - bw - 0.75));
    const x1 = r2(x0 + bw);
    const y0 = use ? 2.4 : isSquare ? r2(dice.between('sy0', 1.8, 2.5)) : r2(dice.between('sy0w', 1.6, 2.4));
    const y1 = r2(y0 + bd);
    noteFootprint(x0, y0, x1, y1);

    const f0W = makeRectWalls('f0', x0, y0, x1, y1, wallSurf);
    const gBays = bayCenters(bw, bw >= 8.8 ? 4 : 3, 1.0);
    const doorIdx = gBays.length === 4 ? dice.pick('sq-di4', [1, 2]) : 1;
    const span = r2(bw - 2.6)
    const doorAt = use ? r2(span - 1.14) : gBays[doorIdx]
    if (use) {
      const door = (id, at) => ({ id, type: 'door', at, width: 1.12, height: 2.15, sill: 0, surface: doorSurf })
      f0W[0].openings.push(door('front-door', doorAt), door('flats-door', r2(bw - 1.3)),
        { id: 'display', type: 'window', at: r2((span - 1.6) / 2), width: r2(span - 2.5), height: 1.7, sill: 0.54, surface: winFrame, panes: 3 })
      f0W[2].openings.push(door('yard-door', r2(bw - 1.2)),
        { id: 'rear', type: 'window', at: 4, width: 1.1, height: 1.24, sill: 0.86, surface: winFrame, panes: 2 })
    } else gBays.forEach((at, i) => {
      if (i === doorIdx) {
        addOpening(f0W[0], { id: uid('door-sq0'), type: 'door', at, width: 1.18, height: 2.12, sill: 0, surface: doorSurf, open: false });
      } else {
        addOpening(f0W[0], { id: uid('win-sq0-' + i), type: 'window', at, width: 0.90, height: 1.20, sill: 0.95, surface: winFrame, panes: 2, shutters: shutterSurf });
      }
    });
    addSmallWindows(f0W[1], h0, 3, 'sq0e', true);
    if (!use) addSmallWindows(f0W[2], h0, 3, 'sq0n', true);
    addSmallWindows(f0W[3], h0, 3, 'sq0w', true);

    floors.push({
      id: 'f0', name: 'Ground Floor', height: h0, elevation: PLINTH, walls: f0W,
      rooms: [{ id: uid('r0-sq'), name: 'Ground Hall', outline: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], floor: terraceTile, walls: wallSurf }]
    });

    if (use) {
      const split = r2(x0 + span)
      f0W.push({ id: 'partition', from: [split, y0], to: [split, y1], exterior: false, thickness: 0.16, openings: [] })
      const room = (id, name, a, b) => ({ id, name, outline: [[a, y0], [b, y0], [b, y1], [a, y1]], floor: terraceTile, walls: wallSurf })
      floors[0].rooms = [{ ...room('shop', 'Shop', x0, split), use }, room('passage', 'Passage', split, x1)]
    }
    const f1Elev = r2(PLINTH + h0 + SLAB);
    const f1W = makeRectWalls('f1', x0, y0, x1, y1, wallSurf);
    const uBays = bayCenters(bw, bw >= 8.6 ? 3 : 2, 1.15);
    const balcUs = [];
    uBays.forEach((at, i) => {
      if (i === Math.floor(uBays.length / 2) || (uBays.length === 3 && dice.chance('all-balc', 0.45))) {
        addOpening(f1W[0], { id: uid('gdoor-sq1-' + i), type: 'glassdoor', at, width: 1.05, height: 2.08, sill: 0, surface: winFrame, open: false });
        balcUs.push(at);
      } else {
        addOpening(f1W[0], { id: uid('win-sq1-' + i), type: 'window', at, width: 0.85, height: 1.16, sill: 0.96, surface: winFrame, panes: 2, shutters: shutterSurf });
      }
    });
    addSmallWindows(f1W[1], h1, 2, 'sq1e', true);
    addSmallWindows(f1W[2], h1, 2, 'sq1n', true);
    addSmallWindows(f1W[3], h1, 2, 'sq1w', true);
    floors.push({
      id: 'f1', name: 'First Floor', height: h1, elevation: f1Elev, walls: f1W,
      rooms: [{ id: uid('r1-sq'), name: 'First Floor', outline: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], floor: terraceTile, walls: wallSurf }]
    });

    // Floor 2: Stepped-back top studio + wide front sun terrace (with visible pergola + bougainvillea + table!)
    const f2Elev = r2(f1Elev + h1 + SLAB);
    const setBack = r2(dice.between('sb2', 2.8, 3.6));
    const y2Start = r2(y0 + setBack);
    const f2W = makeRectWalls('f2', x0, y2Start, x1, y1, secWallSurf);
    if (use) addOpening(f2W[0], { id: 'terrace-door', type: 'glassdoor', at: r2(bw / 2), width: 1.35, height: 2, sill: 0, surface: winFrame })
    addSmallWindows(f2W[0], h2, 2, 'sq2s', true);
    addSmallWindows(f2W[1], h2, 1, 'sq2e', true);
    addSmallWindows(f2W[2], h2, 2, 'sq2n', true);
    addSmallWindows(f2W[3], h2, 1, 'sq2w', true);
    floors.push({
      id: 'f2', name: 'Top Floor & Roof Terrace', height: h2, elevation: f2Elev, walls: f2W,
      rooms: [
        { id: uid('r2-sq'), name: 'Top Floor', outline: [[x0, y2Start], [x1, y2Start], [x1, y1], [x0, y1]], floor: terraceTile, walls: secWallSurf },
        { id: uid('r2-ter'), name: 'Front Roof Terrace', outline: [[x0, y0], [x1, y0], [x1, y2Start], [x0, y2Start]], floor: terraceTile, walls: wallSurf, open: true }
      ]
    });

    // VISIBLE Roof Terrace Pergola + Bougainvillea + Café Table + Parasol on Floor 2!
    const tLife = buildTerraceLifeObject('tlife-sq2', [x0, y0, x1, y2Start], f2Elev, r2((x0 + x1) / 2), r2(y0 - wallT / 2 - 0.14), {
      pergola: true, bougainvillea: true, vineLeft: dice.chance('sqv', 0.5),
      table: true, parasol: true, maxPW: r2(Math.min(bw - 1.4, 4.8)), maxPD: r2(setBack - 0.9)
    });
    if (tLife) objects.push(tLife);

    // Warm low terracotta roof on top floor (~75%) or flat parapet (~25%)
    if (isFlat('sq-flat', 0.25)) {
      addFlatRoofAndParapet(floors, roofs, 'sq2', x0, y2Start, x1, y1, r2(f2Elev + h2), secWallSurf, true);
    } else {
      addTerracottaRoof(roofs, 'sq2', x0, y2Start, x1, y1, r2(f2Elev + h2), dice.pick('sq-rt', ['hip', 'gable']), { chimney: true, ridge: 'x' });
    }

    // Facade custom details: plinth, striped awning, Juliette balconies, warm lantern!
    const fFaceY = r2(y0 - wallT / 2);
    const fAnchorY = r2(fFaceY - 0.06);
    const vF = 0.06;
    const facParts = [];
    const doorLX = r2(doorAt - bw / 2);
    const halfBW = r2((bw + wallT) / 2);
    if (use) {
      // The lettering goes on the hanging edge so the cloth never hides it.
      const centre = -1.3
      facParts.push(
        { shape: 'box', at: [centre, -0.78, 2.68], size: [span, 1.8, 0.06], rotate: [16, 0, 0], surface: awningSurf },
        { shape: 'box', at: [centre, -1.63, 2.12], size: [span, 0.04, 0.38], surface: shutterSurf },
        { shape: 'text', text: use.toUpperCase(), at: [centre, -1.66, 2.16], size: [r2(span - 0.6), 0.01, 0.3], surface: '#fff3d4' },
      )
      for (const x of [centre - span / 2 + 0.14, centre + span / 2 - 0.14])
        facParts.push({ shape: 'tube', thick: 0.04, path: [[r2(x), 0.07, 1.86], [r2(x), -1.62, 2.43]], surface: 'iron' })
    } else {
      if (doorLX - 0.7 > -halfBW + 0.1) {
        facParts.push({ shape: 'box', size: [r2(doorLX - 0.7 - (-halfBW)), 0.05, 0.55], at: [r2((-halfBW + doorLX - 0.7) / 2), r2(vF - 0.018), 0], round: 0.01, surface: stone });
      }
      if (halfBW > doorLX + 0.7 + 0.1) {
        facParts.push({ shape: 'box', size: [r2(halfBW - (doorLX + 0.7)), 0.05, 0.55], at: [r2((doorLX + 0.7 + halfBW) / 2), r2(vF - 0.018), 0], round: 0.01, surface: stone });
      }
      // Striped café awning on ground floor
      const awnW = r2(Math.min(bw - 0.8, 5.4));
      facParts.push({
        shape: 'box', size: [awnW, 1.25, 0.06],
        at: [0, r2(vF - 0.62), r2(PLINTH + 2.38)], rotate: [20, 0, 0], round: 0.01, surface: awningSurf
      });
      facParts.push({
        shape: 'tube', sharp: true, thick: 0.035,
        path: [[r2(awnW / 2 - 0.15), r2(vF - 0.02), r2(PLINTH + 2.08)], [r2(awnW / 2 - 0.15), r2(vF - 1.08), r2(PLINTH + 2.22)]],
        mirror: 'x', surface: 'iron'
      });
    }
    // Juliette balconies
    for (const at of balcUs) {
      const bu = r2(at - bw / 2);
      const bW = 1.45, bD = 0.48;
      facParts.push({ shape: 'box', size: [bW, bD, 0.10], at: [bu, r2(vF - bD / 2), r2(f1Elev - 0.08)], round: 0.015, surface: stone });
      facParts.push({ shape: 'box', size: [bW, 0.04, 0.04], at: [bu, r2(vF - bD + 0.04), r2(f1Elev + 0.92)], surface: 'iron' });
      [-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66].forEach((du) => {
        facParts.push({ shape: 'box', size: [0.025, 0.025, 0.92], at: [r2(bu + du), r2(vF - bD + 0.04), f1Elev], surface: 'iron' });
      });
      [-bW / 2 + 0.02, bW / 2 - 0.02].forEach((su) => {
        facParts.push({ shape: 'box', size: [0.03, bD, 0.04], at: [r2(bu + su), r2(vF - bD / 2), r2(f1Elev + 0.92)], surface: 'iron' });
      });
    }
    objects.push({
      id: uid('facade-sq'), type: 'custom', name: 'Front Awning & Balconies',
      position: [r2((x0 + x1) / 2), fAnchorY], rotation: 0, parts: facParts
    });

    // Sidewalk café bistro table & chairs in front of square-loggia houses (clear of front door!)
    if (plot.use ? use === 'cafe' || use === 'tavern' : isSquare && y0 >= 1.9) {
      const cafeSide = use || doorLX >= 0 ? -1 : 1;
      const cafeX = r2(clamp((x0 + x1) / 2 + cafeSide * (bw * 0.32), x0 + 1.0, x1 - 1.0));
      const cafeY = r2(Math.max(0.8, y0 - 1.15));
      if (Math.abs(cafeX - (x0 + doorAt)) >= 1.7) {
        objects.push({
          id: uid('cafe-sq'), type: 'custom', name: 'Square Cafe Table',
          position: [cafeX, cafeY], rotation: 0,
          parts: [
            { shape: 'cylinder', size: [0.08, 0.08, 0.72], at: [0, 0, 0], surface: 'iron' },
            { shape: 'cylinder', size: [0.85, 0.85, 0.04], at: [0, 0, 0.72], ...(use && { rest: true }), surface: 'marble' },
            { shape: 'box', size: [0.38, 0.38, 0.04], at: [-0.62, 0, 0.44], ...(use && { rest: true }), round: 0.01, surface: woodOr('#7c5b3e'), mirror: 'x' },
            { shape: 'cylinder', size: [0.26, 0.26, 0.44], at: [-0.62, 0, 0], surface: 'iron', mirror: 'x' }
          ]
        });
      }
    }
  }

  // =========================================================================
  // ARCHETYPE E: HILLSIDE-CLUSTER
  // 3 stepped Aegean/Mediterranean volumes cascading back (1-storey front -> 2-storey mid -> small corner belvedere!)
  // =========================================================================
  else {
    const bw = r2(clamp(dice.between('ew', 7.8, 10.2), 7.4, W - 2.4));
    const d0 = r2(dice.between('ed0', 3.2, 4.0));
    const d1 = r2(dice.between('ed1', 3.4, 4.4));
    const d2 = r2(dice.between('ed2', 3.8, 4.8));
    const stSide = dice.pick('es-side', ['left', 'right']);
    const stW = 1.08;
    const x0 = stSide === 'right'
      ? r2(clamp((W - bw) / 2 - 0.5, 0.65, W - bw - stW - 0.85))
      : r2(clamp((W - bw) / 2 + 0.5, stW + 0.85, W - bw - 0.65));
    const x1 = r2(x0 + bw);
    const y0 = r2(dice.between('ey0', 1.4, 2.2));
    const yA = r2(y0 + d0);
    const yB = r2(yA + d1);
    const y1 = r2(Math.min(D - 1.8, yB + d2));
    noteFootprint(x0, y0, x1, y1);

    const f0W = [
      { id: uid('f0-s'), from: [x0, y0], to: [x1, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-e1'), from: [x1, y0], to: [x1, yA], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-e2'), from: [x1, yA], to: [x1, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-n'), from: [x1, y1], to: [x0, y1], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-w2'), from: [x0, y1], to: [x0, yA], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-w1'), from: [x0, yA], to: [x0, y0], thickness: wallT, exterior: true, surface: wallSurf, openings: [] },
      { id: uid('f0-int'), from: [x0, yA], to: [x1, yA], thickness: wallT, exterior: false, openings: [] }
    ];
    const eBays = bayCenters(bw, bw >= 8.2 ? 3 : 2, 1.0);
    const eDoorIdx = eBays.length === 3 ? dice.pick('edidx', [0, 1]) : 0;
    eBays.forEach((at, i) => {
      if (i === eDoorIdx) {
        addOpening(f0W[0], { id: uid('door-e0'), type: 'door', at, width: 1.0, height: 2.08, sill: 0, surface: doorSurf, open: false });
      } else {
        addOpening(f0W[0], { id: uid('win-e0-' + i), type: 'window', at, width: 0.84, height: 1.12, sill: 0.98, surface: winFrame, panes: 2, shutters: shutterSurf });
      }
    });
    addSmallWindows(f0W[3], h0, 3, 'e0n', true);
    addSmallWindows(f0W[2], h0, 2, 'e0e2', true);
    addSmallWindows(f0W[4], h0, 2, 'e0w2', true);
    if (stSide !== 'right') addSmallWindows(f0W[1], h0, 1, 'e0e1', true);
    if (stSide !== 'left') addSmallWindows(f0W[5], h0, 1, 'e0w1', true);

    floors.push({
      id: 'f0', name: 'Ground Tier', height: h0, elevation: PLINTH, walls: f0W,
      rooms: [
        { id: uid('r0-ea'), name: 'Lower Front', outline: [[x0, y0], [x1, y0], [x1, yA], [x0, yA]], floor: terraceTile, walls: wallSurf },
        { id: uid('r0-eb'), name: 'Lower Core', outline: [[x0, yA], [x1, yA], [x1, y1], [x0, y1]], floor: terraceTile, walls: wallSurf }
      ]
    });

    const f1Elev = r2(PLINTH + h0 + SLAB);
    const f1W = makeRectWalls('f1', x0, yA, x1, y1, wallSurf);
    addOpening(f1W[0], { id: uid('gdoor-e1'), type: 'glassdoor', at: r2(bw * 0.5), width: 1.15, height: 2.08, sill: 0, surface: winFrame, open: false });
    if (bw >= 7.8) {
      addOpening(f1W[0], { id: uid('win-e1-l'), type: 'window', at: r2(bw * 0.18), width: 0.78, height: 1.06, sill: 1.0, surface: winFrame, panes: 2, shutters: shutterSurf });
      addOpening(f1W[0], { id: uid('win-e1-r'), type: 'window', at: r2(bw * 0.82), width: 0.78, height: 1.06, sill: 1.0, surface: winFrame, panes: 2, shutters: shutterSurf });
    }
    addSmallWindows(f1W[1], h1, 2, 'e1e', true);
    addSmallWindows(f1W[2], h1, 2, 'e1n', true);
    addSmallWindows(f1W[3], h1, 2, 'e1w', true);

    floors.push({
      id: 'f1', name: 'Middle Tier & Terrace', height: h1, elevation: f1Elev, walls: f1W,
      rooms: [
        { id: uid('r1-e'), name: 'Middle Living', outline: [[x0, yA], [x1, yA], [x1, y1], [x0, y1]], floor: terraceTile, walls: wallSurf },
        { id: uid('r1-et'), name: 'Lower Sun Terrace', outline: [[x0, y0], [x1, y0], [x1, yA], [x0, yA]], floor: terraceTile, walls: wallSurf, open: true }
      ]
    });

    // VISIBLE Pergola + Bougainvillea + Café Table on Lower Sun Terrace!
    const tLife1 = buildTerraceLifeObject('tlife-e1', [x0, y0, x1, yA], f1Elev, r2((x0 + x1) / 2), r2(y0 - wallT / 2 - 0.14), {
      pergola: true, bougainvillea: true, vineLeft: stSide === 'right',
      table: true, parasol: false, maxPW: r2(bw * 0.54), maxPD: r2(d0 - 0.9),
      pergShiftX: stSide === 'right' ? -1.0 : 1.0,
      tableX: stSide === 'right' ? x1 - 1.8 : x0 + 1.8
    });
    if (tLife1) objects.push(tLife1);

    // Compact 3rd-tier corner belvedere (~55% of hillside clusters) OR warm terracotta/parapet top on 2nd tier!
    const f2Elev = r2(f1Elev + h1 + SLAB);
    const b2W = r2(bw * dice.between('eb2', 0.50, 0.64));
    const b2Left = dice.chance('eb2-l', 0.5);
    const bx0 = b2Left ? x0 : r2(x1 - b2W);
    const bx1 = b2Left ? r2(x0 + b2W) : x1;
    const f2W = makeRectWalls('f2', bx0, yB, bx1, y1, secWallSurf);
    addSmallWindows(f2W[0], h2, 1, 'e2s', true);
    addSmallWindows(f2W[1], h2, 1, 'e2e', true);
    addSmallWindows(f2W[2], h2, 1, 'e2n', true);
    addSmallWindows(f2W[3], h2, 1, 'e2w', true);
    floors.push({
      id: 'f2', name: 'Belvedere Tier', height: h2, elevation: f2Elev, walls: f2W,
      rooms: [
        { id: uid('r2-e'), name: 'Belvedere', outline: [[bx0, yB], [bx1, yB], [bx1, y1], [bx0, y1]], floor: terraceTile, walls: secWallSurf },
        { id: uid('r2-et'), name: 'Upper Terrace', outline: [[x0, yA], [x1, yA], [x1, yB], [x0, yB]], floor: terraceTile, walls: wallSurf, open: true }
      ]
    });

    // VISIBLE Sun Umbrella & Pots ON Upper Terrace (Floor 2)!
    const tLife2 = buildTerraceLifeObject('tlife-e2', [x0, yA, x1, yB], f2Elev, r2(x0 - wallT / 2 - 0.14), r2((yA + yB) / 2), {
      pergola: false, bougainvillea: true, table: true, parasol: true
    });
    if (tLife2) objects.push(tLife2);

    // Belvedere roof: flat parapet or low terracotta hip!
    if (isFlat('eb-flat', 0.55)) {
      addFlatRoofAndParapet(floors, roofs, 'e2', bx0, yB, bx1, y1, r2(f2Elev + h2), secWallSurf, true);
    } else {
      addTerracottaRoof(roofs, 'e2', bx0, yB, bx1, y1, r2(f2Elev + h2), 'hip', { chimney: true });
    }

    // Outside Aegean stairs climbing up to Floor 1 Terrace
    const stRun = r2(Math.min(d0 + 0.5, 3.6));
    const stX = stSide === 'right' ? r2(x1 + wallT / 2 + stW / 2 + 0.08) : r2(x0 - wallT / 2 - stW / 2 - 0.08);
    const stY = r2(yA - stRun / 2 - 0.08);
    if (stX - stW / 2 - 0.25 >= 0.1 && stX + stW / 2 + 0.25 <= W - 0.1 && stY - stRun / 2 >= 0.2) {
      objects.push({
        id: uid('ext-stairs-e'), type: 'custom', name: 'Outside Aegean Stairs',
        position: [stX, stY], rotation: 0,
        parts: makeOutsideStairs(stW, stRun, f1Elev, stSide === 'right' ? 'right' : 'left')
      });
    }
  }

  // --- GROUND ZONES ---
  zones.unshift({
    id: uid('z-front'), name: 'Limestone Street Apron',
    outline: [[0, 0], [W, 0], [W, r2(Math.max(1.2, gMinY + 0.1))], [0, r2(Math.max(1.2, gMinY + 0.1))]],
    surface: isSquare ? 'paving:#dad1c0' : dice.pick('c-apron', ['paving:#d9d0be', 'stone:#d4cab6', 'gravel:#ded6c6'])
  });

  // --- RICH STREET-LEVEL GROUND FLOOR ARCHITECTURE (breaks up long plain lower walls on front & sides!) ---
  const smoothTrim = dice.pick('c-smtrim', ['concrete:#e2dac8', 'concrete:#d8cfbc', 'plaster:#f4efe4']);
  if (floors.length > 0) {
    // Always target the street-facing front wall (for courtyard-walled, that's the front wing's -ws wall, NOT recessed -cs!)
    const f0South = archetype === 'courtyard-walled'
      ? floors[0].walls.find((w) => w.id.includes('-ws'))
      : floors[0].walls[0];
    if (archetype !== 'square-loggia' && f0South && f0South.from[1] === f0South.to[1] && f0South.to[0] > f0South.from[0]) {
      const fx0 = f0South.from[0], fx1 = f0South.to[0], fy0 = f0South.from[1];
      const fLen = fx1 - fx0;
      const halfFL = r2((fLen + wallT) / 2);
      const fFaceY = r2(fy0 - wallT / 2);
      const fAnchorY = r2(fFaceY - 0.06);
      const vF = 0.06;
      const trimParts = [];

      // 1. Stone/limestone ground plinth + projecting terracotta cornice band between ground & upper storey!
      const doorOp = f0South.openings.find((o) => o.type === 'door');
      const doorU = doorOp ? r2(doorOp.at - fLen / 2) : null;
      const plH = r2(dice.between('cplh', 0.55, 0.78));
      const plSurf = dice.chance('cpl-stone', 0.65) ? stone : smoothTrim;
      if (doorOp) {
        const dL = r2(doorU - doorOp.width / 2 - 0.08);
        const dR = r2(doorU + doorOp.width / 2 + 0.08);
        if (dL > -halfFL + 0.1) trimParts.push({ shape: 'box', size: [r2(dL - (-halfFL)), 0.055, plH], at: [r2((-halfFL + dL) / 2), r2(vF - 0.022), 0], round: 0.01, surface: plSurf });
        if (halfFL > dR + 0.1) trimParts.push({ shape: 'box', size: [r2(halfFL - dR), 0.055, plH], at: [r2((dR + halfFL) / 2), r2(vF - 0.022), 0], round: 0.01, surface: plSurf });
      } else {
        trimParts.push({ shape: 'box', size: [r2(fLen + wallT), 0.055, plH], at: [0, r2(vF - 0.022), 0], round: 0.01, surface: plSurf });
      }
      // Subtle horizontal plaster/terracotta drip ledge along top of ground floor
      trimParts.push({
        shape: 'box', size: [r2(fLen + wallT - 0.06), 0.11, 0.10],
        at: [0, r2(vF - 0.05), r2(PLINTH + h0 - 0.05)], round: 0.015, surface: dice.chance('c-ledge-t', 0.5) ? roofTile : smoothTrim
      });

      // 2. Window sills, window flowerboxes, door portal, lantern, & ground-floor vine trellis / awning!
      let benchPlaced = false;
      for (const op of f0South.openings) {
        const u = r2(op.at - fLen / 2);
        if (op.type === 'window') {
          trimParts.push({
            shape: 'box', size: [r2(op.width + 0.20), 0.14, 0.08],
            at: [u, r2(vF - 0.065), r2(PLINTH + op.sill - 0.08)], round: 0.01, surface: smoothTrim
          });
          // Terracotta flowerbox / planter right on ground-floor window sill!
          if (dice.chance('cwbox-' + Math.round(op.at * 10), 0.65)) {
            const bz = r2(PLINTH + op.sill);
            trimParts.push({ shape: 'box', size: [r2(op.width * 0.72), 0.18, 0.16], at: [u, r2(vF - 0.10), bz], round: 0.015, surface: 'ceramic:#b86244' });
            trimParts.push({ shape: 'cushion', size: [r2(op.width * 0.70), 0.18, 0.12], at: [u, r2(vF - 0.11), r2(bz + 0.14)], surface: '#4a703e' });
            trimParts.push({ shape: 'sphere', size: [0.16, 0.16, 0.14], at: [r2(u - 0.14), r2(vF - 0.15), r2(bz + 0.21)], surface: bougColor });
            trimParts.push({ shape: 'sphere', size: [0.15, 0.15, 0.13], at: [r2(u + 0.16), r2(vF - 0.15), r2(bz + 0.20)], surface: bougColor });
          }
          // Built-in Aegean whitewashed stone bench (banki) with cushions under one front window!
          if (!benchPlaced && fLen >= 5.5 && (!doorOp || Math.abs(u - doorU) >= 1.65) && dice.chance('banki', 0.65)) {
            benchPlaced = true;
            const bW = r2(Math.min(1.85, op.width + 0.85));
            trimParts.push({ shape: 'box', size: [bW, 0.44, 0.46], at: [u, r2(vF - 0.225), 0], round: 0.02, surface: wallSurf });
            trimParts.push({ shape: 'box', size: [r2(bW + 0.04), 0.48, 0.05], at: [u, r2(vF - 0.245), 0.46], round: 0.012, surface: smoothTrim });
            trimParts.push({ shape: 'cushion', size: [0.58, 0.36, 0.09], at: [r2(u - 0.36), r2(vF - 0.24), 0.51], surface: awningSurf });
            trimParts.push({ shape: 'cushion', size: [0.58, 0.36, 0.09], at: [r2(u + 0.36), r2(vF - 0.24), 0.51], surface: awningSurf });
          }
        } else if (op.type === 'door') {
          trimParts.push({ shape: 'box', size: [r2(op.width + 0.44), 0.48, 0.14], at: [u, r2(vF - 0.25), 0], round: 0.015, surface: smoothTrim });
          // Smooth arched-feel lintel header
          trimParts.push({ shape: 'box', size: [r2(op.width + 0.36), 0.09, 0.18], at: [u, r2(vF - 0.04), r2(PLINTH + op.height + 0.01)], round: 0.015, surface: smoothTrim });
          const lx = r2(u + (u <= 0 ? 1 : -1) * (op.width / 2 + 0.28));
          if (Math.abs(lx) < fLen / 2 - 0.2) {
            const lz = r2(PLINTH + op.height - 0.02);
            trimParts.push({ shape: 'tube', sharp: true, thick: 0.03, path: [[lx, r2(vF - 0.02), lz], [lx, r2(vF - 0.24), r2(lz + 0.06)]], surface: 'iron' });
            trimParts.push({ shape: 'box', size: [0.13, 0.13, 0.20], at: [lx, r2(vF - 0.24), r2(lz - 0.15)], round: 0.015, surface: '#ffe5aa', glow: true });
          }
          // Street-level Wooden Vine Trellis / Shade Canopy with Bougainvillea OR Striped Awning above front door!
          if (set.pergolas && dice.chance('street-trellis', 0.62)) {
            const trW = r2(Math.min(fLen - 0.9, op.width + 2.0));
            const trU = clamp(u, -halfFL + trW / 2 + 0.2, halfFL - trW / 2 - 0.2);
            const trD = 1.05;
            const trZ = r2(PLINTH + op.height + 0.24);
            // Front carrier beam + 2 diagonal timber brackets (mounted above door so zero door-blocking!)
            trimParts.push({ shape: 'box', size: [trW, 0.10, 0.12], at: [trU, r2(vF - trD), trZ], round: 0.01, surface: pergolaWood });
            [-trW / 2 + 0.16, trW / 2 - 0.16].forEach((du) => {
              trimParts.push({
                shape: 'tube', sharp: true, thick: [0.09, 0.09],
                path: [[r2(trU + du), r2(vF - 0.05), r2(trZ - 0.55)], [r2(trU + du), r2(vF - trD + 0.05), trZ]],
                surface: pergolaWood
              });
            });
            // Overhead shade rafters
            const rfs = Math.max(4, Math.round(trW / 0.42));
            for (let ri = 0; ri < rfs; ri++) {
              const rx = r2(trU - trW / 2 + (trW * ri) / (rfs - 1));
              trimParts.push({ shape: 'box', size: [0.06, r2(trD + 0.08), 0.08], at: [rx, r2(vF - trD / 2 - 0.02), r2(trZ + 0.09)], round: 0.008, surface: pergolaWood });
            }
            // Lush bougainvillea cascading over the street trellis!
            trimParts.push({ shape: 'sphere', size: [0.85, 0.72, 0.48], at: [r2(trU + trW * 0.28), r2(vF - trD * 0.65), r2(trZ + 0.12)], surface: '#456b3a' });
            trimParts.push({ shape: 'sphere', size: [0.46, 0.42, 0.36], at: [r2(trU + trW * 0.36), r2(vF - trD * 0.85), r2(trZ + 0.22)], surface: bougColor });
            trimParts.push({ shape: 'sphere', size: [0.40, 0.36, 0.32], at: [r2(trU + trW * 0.12), r2(vF - trD * 0.80), r2(trZ + 0.24)], surface: bougColor });
          } else {
            trimParts.push({
              shape: 'box', size: [r2(op.width + 1.15), 1.05, 0.05],
              at: [u, r2(vF - 0.54), r2(PLINTH + op.height + 0.28)], rotate: [20, 0, 0], round: 0.01, surface: awningSurf
            });
          }
        }
      }

      // 3. Clustered terracotta amphora pots tucked beside a front corner (clear of door!)
      const cornerU = doorU !== null && doorU > 0 ? r2(-halfFL + 0.45) : r2(halfFL - 0.45);
      if (doorU === null || Math.abs(cornerU - doorU) >= 1.25) {
        trimParts.push({ shape: 'cylinder', size: [0.38, 0.38, 0.44], top: 1.25, at: [cornerU, r2(vF - 0.26), 0], surface: 'ceramic:#b86244' });
        trimParts.push({ shape: 'sphere', size: [0.48, 0.48, 0.44], at: [cornerU, r2(vF - 0.26), 0.38], surface: '#4a703e' });
        trimParts.push({ shape: 'sphere', size: [0.24, 0.24, 0.22], at: [cornerU, r2(vF - 0.36), 0.62], surface: bougColor });
      }

      if (trimParts.length > 0) {
        objects.push({
          id: uid('coast-trim'), type: 'custom', name: 'Ground Street Trellis, Bench & Plinth',
          position: [r2((fx0 + fx1) / 2), fAnchorY], rotation: 0, parts: trimParts
        });
      }
    }

    // Also add subtle stone plinth + window sills along long exposed lower SIDE walls (east/west) so street side views are articulated!
    const f0All = floors[0].walls;
    for (const sw of f0All) {
      if (!sw.exterior || sw.from[0] !== sw.to[0]) continue; // vertical (E/W) exterior walls only
      const sl = wallLen(sw);
      if (sl < 4.5) continue;
      const isEast = sw.to[1] > sw.from[1];
      const wx = sw.from[0];
      const yLo = Math.min(sw.from[1], sw.to[1]);
      const yHi = Math.max(sw.from[1], sw.to[1]);
      const ancX = isEast ? r2(wx + wallT / 2 + 0.06) : r2(wx - wallT / 2 - 0.06);
      const ancY = r2((yLo + yHi) / 2);
      if (ancX < 0.15 || ancX > W - 0.15) continue;
      // Skip if an exterior staircase sits right next to this side wall!
      const nearStairs = objects.some((o) => !o.floor && o.id.includes('ext-stairs') && Math.abs(o.position[0] - ancX) < 1.6);
      if (nearStairs) continue;
      const sp = [
        { shape: 'box', size: [r2(sl - 0.44), 0.05, 0.58], at: [0, 0.038, 0], round: 0.01, surface: stone },
        { shape: 'box', size: [r2(sl - 0.44), 0.09, 0.09], at: [0, 0.02, r2(PLINTH + h0 - 0.05)], round: 0.01, surface: smoothTrim }
      ];
      for (const op of sw.openings) {
        if (op.type !== 'window') continue;
        const u = r2(op.at - sl / 2);
        sp.push({ shape: 'box', size: [r2(op.width + 0.18), 0.12, 0.07], at: [u, 0.005, r2(PLINTH + op.sill - 0.07)], round: 0.01, surface: smoothTrim });
      }
      objects.push({
        id: uid('coast-side-trim'), type: 'custom', name: 'Side Plinth & Sills',
        position: [ancX, ancY], rotation: isEast ? 90 : 270, parts: sp
      });
    }
  }

  // --- MEDITERRANEAN VEGETATION, FRONT POTS & REAR GARDEN LIFE ---
  const backSpace = D - gMaxY;
  let treePos = null;
  if (backSpace >= 3.4 && dice.chance('med-tree', 0.82)) {
    const isCypress = dice.chance('cypress', 0.55);
    const tx = r2(clamp(dice.between('mtx', 1.8, W - 1.8), 1.6, W - 1.6));
    const ty = r2(clamp(gMaxY + backSpace * 0.58, gMaxY + 1.9, D - 1.5));
    treePos = [tx, ty];
    objects.push({
      id: uid('tree-med'), type: isCypress ? 'conifer' : 'tree',
      position: [tx, ty], rotation: r2(dice.between('mtrot', 0, 360)),
      size: isCypress ? [1.55, 1.55, r2(dice.between('cyph', 5.8, 8.2))] : [3.2, 3.2, r2(dice.between('olvh', 4.0, 5.4))]
    });
  }
  if (backSpace >= 2.4 && dice.chance('med-bush', 0.78)) {
    const preferRight = treePos ? treePos[0] < W / 2 : dice.chance('mbside', 0.5);
    const bx = r2(preferRight ? W - 1.3 : 1.3);
    const by = r2(clamp(gMaxY + 1.35, gMaxY + 1.1, D - 0.9));
    if (!treePos || Math.hypot(treePos[0] - bx, treePos[1] - by) >= 2.2) {
      objects.push({
        id: uid('bush-med'), type: 'bush',
        position: [bx, by], rotation: 0,
        size: [1.2, 1.2, 1.1], accent: bougColor
      });
    }
  }
  // Terracotta planter flanking front street edge
  if (gMinY >= 1.55 && dice.chance('front-pot', 0.78)) {
    const f0South = floors[0]?.walls[0];
    const fDoor = f0South?.openings.find((o) => o.type === 'door');
    const doorWorldX = fDoor ? f0South.from[0] + fDoor.at : null;
    const preferRight = doorWorldX !== null ? doorWorldX < (gMinX + gMaxX) / 2 : dice.chance('pot-left', 0.5);
    const pX = preferRight ? r2(clamp(gMaxX - 0.55, 0.65, W - 0.65)) : r2(clamp(gMinX + 0.55, 0.65, W - 0.65));
    const pY = r2(Math.max(0.55, gMinY - 0.95));
    const clearOfDoor = doorWorldX === null || Math.abs(pX - doorWorldX) >= 1.5;
    const safe = clearOfDoor && !objects.some((o) => !o.floor && Math.hypot(o.position[0] - pX, o.position[1] - pY) < 1.5);
    if (safe) {
      objects.push({
        id: uid('pot-front'), type: 'custom', name: 'Terracotta Pot',
        position: [pX, pY], rotation: 0, parts: makePlanterParts(true)
      });
    }
  }

  return {
    version: 1,
    name: 'Coast House',
    scene: {
      time: 'day',
      season: 'summer',
      snowfall: false,
      ground: dice.pick('c-ground', ['gravel:#ddd5c5', 'grass:#9ca66e', 'stone:#d6ccb8']),
      plot: [0, 0, W, D],
      zones
    },
    materials: {},
    floors,
    roofs,
    objects
  };
}
