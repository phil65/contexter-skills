import type { House, HouseObject, Part, Zone } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A camp on a meadow: round pavilions, yurts, marquees with two masts, ridge tents with a second roof over them and
// tipis. Each is a house of one storey with one room and no walls: the cloth around that is one object made of parts.

export const meta = {
  about: 'A camp on a meadow: round pavilions, yurts, marquees, ridge tents and tipis',
  roles: ['tent'],
  tags: ['camp', 'countryside', 'cloth', 'festive'],
} as const

export const room = { wide: [9.5, 13], deep: 14.5 }
export const ground = 'meadow'
// Nobody fences in a camp, and its light comes from its own lanterns.
export const outside = { square: 'well', lamps: false, avenue: 'none', gardens: 'open', fields: false }

export const options = {
  houses: {
    type: 'string',
    enum: ['mixed', 'pavilions', 'yurts', 'marquees', 'ridges', 'tipis'],
    default: 'mixed',
    description: 'Round ones with a mast or of felt, large ones with two masts, ones with a ridge, tall cones',
  },
  walls: {
    type: 'string',
    anyOf: [{ enum: ['mixed', 'canvas', 'earth', 'colorful', 'striped'] }, { format: 'color' }],
    default: 'mixed',
    description: 'The cloth of the sides, and all of a tipi',
  },
  roof: {
    type: 'string',
    anyOf: [{ enum: ['mixed', 'canvas', 'earth', 'colorful', 'striped'] }, { format: 'color' }],
    default: 'mixed',
    description: 'The cloth above; mixed: often striped',
  },
  wood: {
    type: 'string',
    anyOf: [{ enum: ['mixed'] }, { format: 'color' }],
    default: 'mixed',
    description: 'Masts, poles, floors, crates',
  },
  accent: {
    type: 'string',
    anyOf: [{ enum: ['mixed'] }, { format: 'color' }],
    default: 'mixed',
    description: 'Borders, bands, curtains, doors and flags',
  },
  flags: { type: 'boolean', default: true, description: 'Flags on the masts' },
  camp: {
    type: 'boolean',
    default: true,
    description: 'Campfires, crates, lanterns and small tents beside the large ones',
  },
} as const

type Opts = OptionsOf<typeof options>
type TentKind = 'pavilion' | 'yurt' | 'marquee' | 'aframe' | 'tipi'
const KINDS = { pavilions: 'pavilion', yurts: 'yurt', marquees: 'marquee', ridges: 'aframe', tipis: 'tipi' } as const

function R(n: number): number {
  return Math.round(n * 1000) / 1000
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v))
}

function isColor(s: string): boolean {
  return s.startsWith('#')
}

function pickPalette(dice: Dice, opts: Opts, kind: TentKind, isSquare: boolean) {
  const canvasCols = ['#ebe2cf', '#e5d9c3', '#f0e8d8', '#dfd2ba', '#e8ddc9']
  const earthCols = ['#c8b392', '#b89f7d', '#9d8d6f', '#a99270', '#8e8468']
  const vividCols = ['#b84637', '#36657d', '#4c7556', '#c68b38', '#7d4558', '#2f5768']
  const accentCols = ['#a8392c', '#2d5f73', '#49704d', '#c4842d', '#7b3d4c', '#3b6e68', '#b35432']
  const woodCols = ['#6b4c35', '#7a583d', '#5b412d', '#856244', '#523a28']

  let wallHex: string
  let wallMat = 'fabric'
  if (isColor(opts.walls)) {
    wallHex = opts.walls
  } else if (opts.walls === 'canvas') {
    wallHex = dice.pick('wall-c', canvasCols)
  } else if (opts.walls === 'earth') {
    wallHex = dice.pick('wall-e', earthCols)
  } else if (opts.walls === 'colorful') {
    wallHex = dice.pick('wall-v', vividCols)
  } else if (opts.walls === 'striped') {
    wallHex = dice.pick('wall-s', vividCols)
    wallMat = 'stripes'
  } else {
    // mixed: natural canvas mostly, with earth tones for safari/aframe and festive stripes at square
    if (kind === 'aframe') {
      wallHex = dice.pick('wall-af', ['#c7b99a', '#b4a889', '#dcd2bc', '#9f997b', '#cbb896'])
    } else if (kind === 'yurt') {
      wallHex = dice.pick('wall-yu', ['#efe7d7', '#e6dcc9', '#f2ece0', '#dfd3be'])
    } else if (kind === 'tipi') {
      wallHex = dice.pick('wall-tp', ['#e7dbc4', '#dfd0b4', '#ede2cd', '#d4c2a3'])
    } else if (isSquare && dice.chance('wall-sq-stripe', 0.45)) {
      wallHex = dice.pick('wall-sq-c', vividCols)
      wallMat = 'stripes'
    } else {
      wallHex = dice.pick('wall-mx', canvasCols)
    }
  }

  let roofHex: string
  let roofMat = 'fabric'
  if (isColor(opts.roof)) {
    roofHex = opts.roof
  } else if (opts.roof === 'canvas') {
    roofHex = dice.pick('roof-c', canvasCols)
  } else if (opts.roof === 'earth') {
    roofHex = dice.pick('roof-e', earthCols)
  } else if (opts.roof === 'colorful') {
    roofHex = dice.pick('roof-v', vividCols)
  } else if (opts.roof === 'striped') {
    roofHex = dice.pick('roof-s', vividCols)
    roofMat = 'stripes'
  } else {
    if (kind === 'pavilion') {
      if (isSquare || dice.chance('pav-stripe', 0.65)) {
        roofHex = dice.pick('roof-pav-s', vividCols)
        roofMat = 'stripes'
      } else {
        roofHex = dice.pick('roof-pav-c', vividCols)
      }
    } else if (kind === 'marquee') {
      if (dice.chance('marq-stripe', 0.5)) {
        roofHex = dice.pick('roof-mq-s', vividCols)
        roofMat = 'stripes'
      } else {
        roofHex = dice.pick('roof-mq-c', ['#e5d9c3', '#b84637', '#36657d', '#4c7556', '#c68b38'])
      }
    } else if (kind === 'aframe') {
      roofHex = dice.pick('roof-af', ['#6e7b58', '#8d7956', '#5c6d63', '#9b6442', '#7d7252'])
    } else if (kind === 'yurt') {
      roofHex = dice.pick('roof-yu', ['#e8decb', '#dfd4bf', '#efe7d6'])
    } else {
      roofHex = wallHex
    }
  }

  const accentHex = isColor(opts.accent) ? opts.accent : dice.pick('accent', accentCols)
  const woodHex = isColor(opts.wood) ? opts.wood : dice.pick('wood', woodCols)

  return {
    wall: `${wallMat}:${wallHex}`,
    roof: `${roofMat}:${roofHex}`,
    accent: `fabric:${accentHex}`,
    accentPaint: accentHex,
    wood: `wood:${woodHex}`,
    planks: `planks:${woodHex}`,
    bark: `bark:${woodHex}`,
    rope: 'fabric:#c9b896',
    leather: 'leather:#633f26',
    interior: '#231d19',
    brass: 'brass:#c8a44d',
    iron: 'iron:#3b3a38',
    stone: 'stone:#8c877c',
    lanternGlow: '#ffd27d',
  }
}

type Palette = ReturnType<typeof pickPalette>

/** A tent: its parts, the ground it covers, and the outline of the one room in it with the height of its floor. */
interface Built {
  parts: Part[]
  footprint: [number, number][]
  inside: [number, number][]
  floor: number
  cx: number
  cy: number
  radius: number
}

function circlePoints(cx: number, cy: number, r: number, n = 14): [number, number][] {
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    pts.push([R(cx + Math.cos(a) * r), R(cy + Math.sin(a) * r)])
  }
  return pts
}

function rectPoints(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  return [
    [R(x0), R(y0)],
    [R(x1), R(y0)],
    [R(x1), R(y1)],
    [R(x0), R(y1)],
  ]
}

// Add a mast tip, brass finial, and wind-swept swallowtail pennant at (mx, my, zStart)
function addFinialAndPennant(
  parts: Part[],
  id: string,
  mx: number,
  my: number,
  zStart: number,
  mastStickout: number,
  pal: Palette,
  withPennant: boolean,
  flagLen = 0.85,
  flagH = 0.32,
) {
  parts.push({
    name: `${id}-mast`,
    shape: 'cylinder',
    size: [0.09, 0.09, R(mastStickout)],
    at: [R(mx), R(my), R(zStart - 0.15)],
    surface: pal.wood,
  })
  const topZ = zStart - 0.15 + mastStickout
  parts.push({
    name: `${id}-finial`,
    shape: 'sphere',
    size: [0.17, 0.17, 0.17],
    at: [R(mx), R(my), R(topZ - 0.04)],
    surface: pal.brass,
  })
  if (withPennant) {
    // Wind blows roughly east (+x)
    const fz = topZ - 0.08
    parts.push({
      name: `${id}-flag`,
      shape: 'outline',
      outline: [
        [0, 0],
        [R(flagLen), R(-flagH * 0.12)],
        [R(flagLen * 0.72), R(-flagH * 0.48)],
        [R(flagLen * 0.96), R(-flagH * 0.88)],
        [0, R(-flagH)],
      ],
      thick: 0.025,
      at: [R(mx + 0.03), R(my), R(fz)],
      surface: pal.accent,
    })
  }
}

// Add a pair of mirrored guy ropes + tilted wooden stakes (mirror: 'x')
function addGuyRopePair(
  parts: Part[],
  id: string,
  fromX: number,
  fromY: number,
  fromZ: number,
  toX: number,
  toY: number,
  pal: Palette,
  mirror: 'x' | 'xy' = 'x',
) {
  const midX = (fromX + toX) * 0.5
  const midY = (fromY + toY) * 0.5
  const midZ = (fromZ + 0.16) * 0.46 // gentle catenary sag
  parts.push({
    name: `${id}-rope`,
    shape: 'tube',
    path: [
      [R(fromX), R(fromY), R(fromZ)],
      [R(midX), R(midY), R(midZ)],
      [R(toX), R(toY), 0.16],
    ],
    thick: 0.036,
    mirror,
    surface: pal.rope,
  })
  // Angled wooden stake driven outward away from tent
  const dx = toX - fromX
  const dy = toY - fromY
  const len = Math.hypot(dx, dy) || 1
  const ox = (dx / len) * 0.09
  const oy = (dy / len) * 0.09
  parts.push({
    name: `${id}-stake`,
    shape: 'tube',
    path: [
      [R(toX - ox * 0.4), R(toY - oy * 0.4), 0],
      [R(toX + ox), R(toY + oy), 0.3],
    ],
    thick: 0.065,
    sharp: true,
    mirror,
    surface: pal.wood,
  })
}

// Add a warm hanging lantern at (lx, ly, lz)
function addLantern(parts: Part[], id: string, lx: number, ly: number, lz: number, pal: Palette) {
  parts.push({
    name: `${id}-cap`,
    shape: 'cone',
    size: [0.22, 0.22, 0.11],
    at: [R(lx), R(ly), R(lz + 0.16)],
    surface: pal.iron,
  })
  parts.push({
    name: `${id}-glow`,
    shape: 'cylinder',
    size: [0.15, 0.15, 0.17],
    at: [R(lx), R(ly), R(lz)],
    surface: pal.lanternGlow,
    glow: true,
  })
  parts.push({
    name: `${id}-base`,
    shape: 'cylinder',
    size: [0.19, 0.19, 0.04],
    at: [R(lx), R(ly), R(lz - 0.03)],
    surface: pal.iron,
  })
}

// ---------- 1. PAVILION (Medieval / Festival Round Bell Tent) ----------
function buildPavilion(plot: StylePlot, dice: Dice, pal: Palette, opts: Opts, baseZ: number, isSquare: boolean): Built {
  const maxR = Math.min((plot.wide - 2.6) / 2, (plot.deep - 4.4) / 2)
  const rad = clamp(isSquare ? dice.between('pav-r-sq', 3.1, 3.85) : dice.between('pav-r', 2.55, 3.35), 2.2, maxR)
  const wallH = dice.between('pav-wh', 1.95, 2.35)
  const roofH = dice.between('pav-rh', 2.35, 3.25)
  const cx = plot.wide / 2
  const cy = clamp(rad + 2.35, rad + 1.9, plot.deep - rad - 1.35)
  const parts: Part[] = []

  // Optional low timber deck on sloped plots or square
  if (baseZ > 0.05) {
    parts.push({
      name: 'deck',
      shape: 'cylinder',
      size: [R(rad * 2 + 0.55), R(rad * 2 + 0.55), R(baseZ)],
      at: [0, 0, 0],
      surface: pal.planks,
    })
  }

  // Lower vertical canvas wall
  parts.push({
    name: 'wall',
    shape: 'cylinder',
    size: [R(rad * 2), R(rad * 2), R(wallH)],
    at: [0, 0, R(baseZ)],
    surface: pal.wall,
  })

  // Lower hem skirt ring (ground mud-flap)
  parts.push({
    name: 'mud-skirt',
    shape: 'cylinder',
    size: [R(rad * 2 + 0.06), R(rad * 2 + 0.06), 0.2],
    at: [0, 0, R(baseZ)],
    surface: pal.leather,
  })

  // Contrasting valance band around eaves
  parts.push({
    name: 'valance',
    shape: 'cylinder',
    size: [R(rad * 2 + 0.16), R(rad * 2 + 0.16), 0.28],
    at: [0, 0, R(baseZ + wallH - 0.16)],
    surface: pal.accent,
  })

  // Points that hang from the border, all around: a quarter of them, four times
  const points = 5
  for (let i = 0; i < points; i++) {
    const a = ((i + 0.5) / points) * 90
    const r = rad + 0.09
    const half = (r * Math.PI) / points / 4
    parts.push({
      name: `point-${i}`,
      shape: 'outline',
      outline: [
        [-half, 0],
        [half, 0],
        [half * 0.55, -0.14],
        [0, -0.22],
        [-half * 0.55, -0.14],
      ].map(([x, z]) => [R(x), R(z)] as [number, number]),
      thick: 0.03,
      at: [R(Math.sin((a * Math.PI) / 180) * r), R(Math.cos((a * Math.PI) / 180) * r), R(baseZ + wallH - 0.15)],
      rotate: [0, 0, R(-a)],
      mirror: 'xy',
      surface: pal.accent,
    })
  }

  // Swooping concave conical canopy roof
  const canopyR = rad + 0.22
  const canopyZ0 = baseZ + wallH - 0.04
  parts.push({
    name: 'canopy',
    shape: 'turned',
    size: [R(canopyR * 2), R(canopyR * 2), R(roofH)],
    at: [0, 0, R(canopyZ0)],
    profile: [
      [1.0, 0.0],
      [0.76, 0.16],
      [0.53, 0.38],
      [0.33, 0.62],
      [0.15, 0.84],
      [0.04, 1.0],
    ],
    surface: pal.roof,
  })

  // Radial canvas seam ribs along the concave canopy (4 mirrored xy = 8 crisp gores!)
  for (let i = 0; i < 2; i++) {
    const a = ((22.5 + i * 45) * Math.PI) / 180
    const sx = Math.sin(a)
    const sy = Math.cos(a)
    parts.push({
      name: `roof-rib-${i}`,
      shape: 'tube',
      path: [
        [R(sx * canopyR), R(sy * canopyR), R(canopyZ0 + 0.02)],
        [R(sx * canopyR * 0.53), R(sy * canopyR * 0.53), R(canopyZ0 + roofH * 0.38)],
        [R(sx * canopyR * 0.16), R(sy * canopyR * 0.16), R(canopyZ0 + roofH * 0.84)],
        [R(sx * 0.05), R(sy * 0.05), R(canopyZ0 + roofH)],
      ],
      thick: 0.045,
      mirror: 'xy',
      surface: pal.accent,
    })
  }

  // Central mast + brass finial + wind-blown pennant
  addFinialAndPennant(parts, 'top', 0, 0, canopyZ0 + roofH - 0.04, 0.85, pal, opts.flags, 0.95, 0.34)

  // Dark shadowed doorway facing south (-y)
  const doorW = 1.28
  const doorH = wallH - 0.18
  parts.push({
    name: 'door-shadow',
    shape: 'box',
    size: [doorW, 0.34, R(doorH)],
    at: [0, R(-rad + 0.14), R(baseZ)],
    surface: pal.interior,
  })

  // Parted draped entrance curtains (mirrored left/right)
  parts.push({
    name: 'door-flap',
    shape: 'outline',
    outline: [
      [0.05, R(doorH)],
      [0.74, R(doorH)],
      [0.94, 0.0],
      [0.52, 0.0],
      [0.58, R(doorH * 0.45)],
    ],
    thick: 0.07,
    at: [0, R(-rad - 0.04), R(baseZ)],
    mirror: 'x',
    surface: pal.accent,
  })

  // Entrance tie-back straps
  parts.push({
    name: 'tie-strap',
    shape: 'box',
    size: [0.34, 0.09, 0.07],
    at: [0.68, R(-rad - 0.05), R(baseZ + doorH * 0.46)],
    mirror: 'x',
    surface: pal.leather,
  })

  // Front entry awning canopy supported by 2 porch poles (always at square, often on ways)
  const hasAwning = isSquare || dice.chance('pav-awning', 0.6)
  if (hasAwning) {
    const awD = 1.25
    const awW = 2.1
    const frontY = -rad - awD
    const backZ = baseZ + wallH - 0.04
    const frontZ = backZ - 0.28
    const slopeLen = Math.hypot(awD + 0.22, backZ - frontZ)
    const slopeDeg = (Math.atan2(backZ - frontZ, awD + 0.22) * 180) / Math.PI
    // Sloped awning cloth (positive X rotation tilts +y UP and -y DOWN — sloping toward street!)
    parts.push({
      name: 'awning-cloth',
      shape: 'box',
      size: [awW, R(slopeLen), 0.06],
      at: [0, R(-rad - awD * 0.46), R((backZ + frontZ) / 2 - 0.02)],
      rotate: [R(slopeDeg), 0, 0],
      surface: pal.roof,
    })
    // Wooden front crossbar beam under awning eave
    parts.push({
      name: 'awning-bar',
      shape: 'box',
      size: [awW - 0.04, 0.08, 0.08],
      at: [0, R(frontY + 0.08), R(frontZ - 0.06)],
      surface: pal.wood,
    })
    // Front valance trim hanging cleanly from the front eave
    parts.push({
      name: 'awning-valance',
      shape: 'box',
      size: [awW + 0.04, 0.05, 0.24],
      at: [0, R(frontY + 0.02), R(frontZ - 0.22)],
      surface: pal.accent,
    })
    // Two wooden porch poles + finials right at awning corners
    parts.push({
      name: 'porch-pole',
      shape: 'cylinder',
      size: [0.085, 0.085, R(frontZ + 0.08)],
      at: [R(awW * 0.45), R(frontY + 0.08), 0],
      mirror: 'x',
      surface: pal.wood,
    })
    parts.push({
      name: 'porch-finial',
      shape: 'sphere',
      size: [0.13, 0.13, 0.13],
      at: [R(awW * 0.45), R(frontY + 0.08), R(frontZ + 0.06)],
      mirror: 'x',
      surface: pal.brass,
    })
    addLantern(parts, 'entry-lantern', 0, frontY + 0.24, frontZ - 0.34, pal)
  }

  // Radial guy ropes + wooden stakes (3 mirrored pairs = 6 ropes outside the entrance)
  const ropeSpan = rad + 0.95
  const angles = [48, 96, 148] // degrees from south; mirrored across x gives 6 ropes
  for (let i = 0; i < angles.length; i++) {
    const a = (angles[i] * Math.PI) / 180
    const sx = Math.sin(a)
    const sy = -Math.cos(a)
    addGuyRopePair(
      parts,
      `guy-${i}`,
      sx * (rad + 0.06),
      sy * (rad + 0.06),
      baseZ + wallH - 0.06,
      sx * ropeSpan,
      sy * ropeSpan,
      pal,
      'x',
    )
  }

  return {
    parts,
    footprint: circlePoints(cx, cy, rad + 0.65, 14),
    inside: circlePoints(cx, cy, rad),
    floor: baseZ,
    cx,
    cy,
    radius: rad,
  }
}

// ---------- 2. YURT (Nomadic Felt Ger) ----------
function buildYurt(plot: StylePlot, dice: Dice, pal: Palette, opts: Opts, baseZ: number, isSquare: boolean): Built {
  const maxR = Math.min((plot.wide - 2.0) / 2, (plot.deep - 3.6) / 2)
  const rad = clamp(isSquare ? dice.between('yurt-r-sq', 3.1, 3.7) : dice.between('yurt-r', 2.55, 3.35), 2.2, maxR)
  const deckH = Math.max(baseZ, 0.18)
  const wallH = dice.between('yurt-wh', 1.65, 1.92)
  const roofH = dice.between('yurt-rh', 1.25, 1.62)
  const cx = plot.wide / 2
  const cy = clamp(rad + 2.15, rad + 1.6, plot.deep - rad - 1.25)
  const parts: Part[] = []

  // Circular wooden platform deck
  parts.push({
    name: 'deck',
    shape: 'cylinder',
    size: [R(rad * 2 + 0.65), R(rad * 2 + 0.65), R(deckH)],
    at: [0, 0, 0],
    surface: pal.planks,
  })

  // Wooden front entry step
  parts.push({
    name: 'entry-step',
    shape: 'box',
    size: [1.35, 0.55, R(Math.max(0.12, deckH * 0.6))],
    at: [0, R(-rad - 0.45), 0],
    round: 0.02,
    surface: pal.wood,
  })

  // Main cylindrical felt wall
  parts.push({
    name: 'felt-wall',
    shape: 'cylinder',
    size: [R(rad * 2), R(rad * 2), R(wallH)],
    at: [0, 0, R(deckH)],
    surface: pal.wall,
  })

  // Darker protective lower skirt
  parts.push({
    name: 'base-skirt',
    shape: 'cylinder',
    size: [R(rad * 2 + 0.04), R(rad * 2 + 0.04), 0.34],
    at: [0, 0, R(deckH)],
    surface: pal.leather,
  })

  // Two signature woven belly tension bands around the yurt circumference
  parts.push({
    name: 'belly-band-low',
    shape: 'cylinder',
    size: [R(rad * 2 + 0.06), R(rad * 2 + 0.06), 0.1],
    at: [0, 0, R(deckH + wallH * 0.42)],
    surface: pal.accent,
  })
  parts.push({
    name: 'belly-band-high',
    shape: 'cylinder',
    size: [R(rad * 2 + 0.07), R(rad * 2 + 0.07), 0.12],
    at: [0, 0, R(deckH + wallH - 0.14)],
    surface: pal.accent,
  })

  // Slightly convex domed conical felt roof
  parts.push({
    name: 'felt-roof',
    shape: 'turned',
    size: [R(rad * 2 + 0.24), R(rad * 2 + 0.24), R(roofH)],
    at: [0, 0, R(deckH + wallH - 0.04)],
    profile: [
      [1.0, 0.0],
      [0.88, 0.2],
      [0.69, 0.48],
      [0.46, 0.74],
      [0.24, 0.94],
      [0.2, 1.0],
    ],
    surface: pal.roof,
  })

  // Wooden crown ring (toono) + raised weather cap + skylight gap
  const crownZ = deckH + wallH + roofH - 0.08
  const crownD = rad * 0.48
  parts.push({
    name: 'crown-ring',
    shape: 'cylinder',
    size: [R(crownD), R(crownD), 0.18],
    at: [0, 0, R(crownZ)],
    surface: pal.wood,
  })
  parts.push({
    name: 'crown-glass',
    shape: 'cylinder',
    size: [R(crownD * 0.86), R(crownD * 0.86), 0.14],
    at: [0, 0, R(crownZ + 0.15)],
    surface: pal.lanternGlow,
    glow: true,
  })
  parts.push({
    name: 'crown-cap',
    shape: 'turned',
    size: [R(crownD * 1.18), R(crownD * 1.18), 0.34],
    at: [0, 0, R(crownZ + 0.24)],
    profile: [
      [1.0, 0.0],
      [0.72, 0.45],
      [0.32, 0.85],
      [0.05, 1.0],
    ],
    surface: pal.accent,
  })
  if (opts.flags) {
    parts.push({
      name: 'crown-finial',
      shape: 'sphere',
      size: [0.16, 0.16, 0.16],
      at: [0, 0, R(crownZ + 0.56)],
      surface: pal.brass,
    })
  }

  // Carved wooden doorway facing south (-y)
  const doorH = Math.min(1.58, wallH - 0.14)
  parts.push({
    name: 'door-frame',
    shape: 'box',
    size: [1.22, 0.24, R(doorH + 0.14)],
    at: [0, R(-rad - 0.02), R(deckH)],
    round: 0.02,
    surface: pal.wood,
  })
  parts.push({
    name: 'door-leaf',
    shape: 'box',
    size: [0.94, 0.12, R(doorH - 0.02)],
    at: [0, R(-rad - 0.09), R(deckH + 0.04)],
    round: 0.015,
    surface: pal.accentPaint,
  })
  // Decorative lintel eave over doorway
  parts.push({
    name: 'door-lintel',
    shape: 'box',
    size: [1.42, 0.44, 0.11],
    at: [0, R(-rad - 0.12), R(deckH + doorH + 0.12)],
    round: 0.02,
    surface: pal.wood,
  })
  // Brass ring knockers
  parts.push({
    name: 'door-handle',
    shape: 'sphere',
    size: [0.09, 0.09, 0.09],
    at: [0.22, R(-rad - 0.16), R(deckH + doorH * 0.48)],
    surface: pal.brass,
  })

  // Small round side window porthole (mirrored left & right)
  parts.push({
    name: 'side-porthole-frame',
    shape: 'cylinder',
    size: [0.58, 0.58, 0.14],
    at: [R(rad - 0.02), 0, R(deckH + wallH * 0.54)],
    rotate: [0, 90, 0],
    mirror: 'x',
    surface: pal.wood,
  })
  parts.push({
    name: 'side-porthole-pane',
    shape: 'cylinder',
    size: [0.42, 0.42, 0.16],
    at: [R(rad - 0.01), 0, R(deckH + wallH * 0.54)],
    rotate: [0, 90, 0],
    mirror: 'x',
    surface: pal.interior,
  })

  // Traditional hearth stovepipe rising near the crown with rain cap
  parts.push({
    name: 'stovepipe',
    shape: 'cylinder',
    size: [0.13, 0.13, 1.05],
    at: [R(crownD * 0.34), R(crownD * 0.25), R(crownZ - 0.1)],
    surface: pal.iron,
  })
  parts.push({
    name: 'stovepipe-cap',
    shape: 'cone',
    size: [0.24, 0.24, 0.12],
    at: [R(crownD * 0.34), R(crownD * 0.25), R(crownZ + 0.94)],
    surface: pal.iron,
  })

  // Painted threshold rug on the entry step
  parts.push({
    name: 'door-panel',
    shape: 'box',
    size: [0.64, 0.04, R(doorH * 0.62)],
    at: [0, R(-rad - 0.15), R(deckH + doorH * 0.2)],
    round: 0.01,
    surface: pal.wood,
  })

  return {
    parts,
    footprint: circlePoints(cx, cy, rad + 0.75, 14),
    inside: circlePoints(cx, cy, rad),
    floor: deckH,
    cx,
    cy,
    radius: rad,
  }
}

// ---------- 3. MARQUEE (Grand Twin-Mast Command / Market Tent) ----------
function buildMarquee(plot: StylePlot, dice: Dice, pal: Palette, opts: Opts, baseZ: number, isSquare: boolean): Built {
  const tw = clamp(isSquare ? dice.between('mq-w-sq', 5.8, 7.2) : dice.between('mq-w', 4.6, 6.2), 4.2, plot.wide - 2.6)
  const td = clamp(isSquare ? dice.between('mq-d-sq', 5.2, 6.5) : dice.between('mq-d', 4.4, 5.8), 4.0, plot.deep - 4.4)
  const wallH = dice.between('mq-wh', 2.0, 2.35)
  const roofH = dice.between('mq-rh', 1.85, 2.45)
  const deckH = Math.max(baseZ, 0.12)
  const cx = plot.wide / 2
  const cy = clamp(td / 2 + 2.45, td / 2 + 2.0, plot.deep - td / 2 - 1.35)
  const parts: Part[] = []

  // Wooden plank deck
  parts.push({
    name: 'deck',
    shape: 'box',
    size: [R(tw + 0.55), R(td + 0.55), R(deckH)],
    at: [0, 0, 0],
    round: 0.02,
    surface: pal.planks,
  })

  // Canvas walls (slight inward batter so it reads as taut fabric rather than masonry)
  parts.push({
    name: 'walls',
    shape: 'body',
    sections: [
      [0, R(tw), R(td)],
      [R(wallH), R(tw - 0.14), R(td - 0.14)],
    ],
    square: 0.94,
    sharp: true,
    at: [0, 0, R(deckH)],
    surface: pal.wall,
  })

  // Contrasting eave valance strips around all four sides
  parts.push({
    name: 'valance-fb',
    shape: 'box',
    size: [R(tw + 0.18), 0.06, 0.28],
    at: [0, R(-td / 2 - 0.02), R(deckH + wallH - 0.22)],
    mirror: 'y',
    surface: pal.accent,
  })
  parts.push({
    name: 'valance-lr',
    shape: 'box',
    size: [0.06, R(td + 0.18), 0.28],
    at: [R(tw / 2 + 0.02), 0, R(deckH + wallH - 0.22)],
    mirror: 'x',
    surface: pal.accent,
  })

  // Dramatic swooping hipped main roof body with concave fabric tension
  parts.push({
    name: 'roof-main',
    shape: 'body',
    sections: [
      [0, R(tw + 0.36), R(td + 0.36)],
      [R(roofH * 0.35), R(tw * 0.78), R(td * 0.58)],
      [R(roofH * 0.72), R(tw * 0.56), R(td * 0.24)],
      [R(roofH * 0.96), R(tw * 0.46), 0.14],
    ],
    square: 0.88,
    at: [0, 0, R(deckH + wallH - 0.06)],
    surface: pal.roof,
  })

  // Twin pointed mast peaks nested cleanly into the ridge (no overhanging saucer lip!)
  const mastX = tw * 0.21
  const peakBaseZ = deckH + wallH + roofH * 0.36
  const peakH = roofH * 0.86
  const peakD = Math.min(tw * 0.44, td * 0.46)
  parts.push({
    name: 'twin-peak',
    shape: 'turned',
    size: [R(peakD), R(peakD), R(peakH)],
    at: [R(mastX), 0, R(peakBaseZ)],
    mirror: 'x',
    profile: [
      [0.88, 0.0],
      [0.62, 0.26],
      [0.36, 0.58],
      [0.16, 0.84],
      [0.04, 1.0],
    ],
    surface: pal.roof,
  })

  // Two tall wooden masts + finials + pennants (not mirrored so flags blow in the same wind direction!)
  addFinialAndPennant(parts, 'mast-l', -mastX, 0, peakBaseZ + peakH - 0.05, 0.78, pal, opts.flags, 0.82, 0.3)
  addFinialAndPennant(parts, 'mast-r', mastX, 0, peakBaseZ + peakH - 0.05, 0.78, pal, opts.flags, 0.82, 0.3)

  // Decorative side canvas windows with rolled-up blinds (mirrored xy -> 4 windows along the sides!)
  if (td > 4.2) {
    parts.push({
      name: 'side-win-dark',
      shape: 'box',
      size: [0.08, 0.92, 0.82],
      at: [R(tw / 2 - 0.02), R(td * 0.22), R(deckH + wallH * 0.38)],
      mirror: 'xy',
      surface: pal.interior,
    })
    parts.push({
      name: 'side-win-roll',
      shape: 'cylinder',
      size: [0.16, 0.16, 1.02],
      at: [R(tw / 2 + 0.03), R(td * 0.22 + 0.51), R(deckH + wallH * 0.38 + 0.82)],
      rotate: [90, 0, 0],
      mirror: 'xy',
      surface: pal.accent,
    })
  }

  // Wide welcoming front entrance on south face
  const doorW = Math.min(2.1, tw * 0.42)
  const doorH = wallH - 0.18
  parts.push({
    name: 'entry-shadow',
    shape: 'box',
    size: [R(doorW), 0.32, R(doorH)],
    at: [0, R(-td / 2 + 0.08), R(deckH)],
    surface: pal.interior,
  })
  parts.push({
    name: 'entry-curtain',
    shape: 'outline',
    outline: [
      [R(doorW * 0.1), R(doorH)],
      [R(doorW * 0.54), R(doorH)],
      [R(doorW * 0.64), 0],
      [R(doorW * 0.38), 0],
      [R(doorW * 0.44), R(doorH * 0.48)],
    ],
    thick: 0.07,
    at: [0, R(-td / 2 - 0.07), R(deckH)],
    mirror: 'x',
    surface: pal.accent,
  })

  // A step with a rug over it before the doorway
  parts.push({
    name: 'entry-rug',
    shape: 'box',
    size: [R(doorW + 0.2), 0.7, R(deckH + 0.02)],
    at: [0, R(-td / 2 - 0.55), 0],
    surface: pal.accent,
  })

  // Extended front veranda awning + wooden crossbar + two poles + glowing lantern
  const awD = 1.35
  const awW = Math.min(tw * 0.68, doorW + 1.4)
  const frontY = -td / 2 - awD
  const backZ = deckH + wallH - 0.04
  const frontZ = backZ - 0.38
  const slopeLen = Math.hypot(awD + 0.18, backZ - frontZ)
  const slopeDeg = (Math.atan2(backZ - frontZ, awD + 0.18) * 180) / Math.PI
  parts.push({
    name: 'awning-roof',
    shape: 'box',
    size: [R(awW), R(slopeLen), 0.06],
    at: [0, R(-td / 2 - awD * 0.48), R((backZ + frontZ) / 2 - 0.02)],
    rotate: [R(slopeDeg), 0, 0],
    surface: pal.roof,
  })
  parts.push({
    name: 'awning-bar',
    shape: 'box',
    size: [R(awW - 0.04), 0.08, 0.08],
    at: [0, R(frontY + 0.08), R(frontZ - 0.06)],
    surface: pal.wood,
  })
  parts.push({
    name: 'awning-trim',
    shape: 'box',
    size: [R(awW + 0.04), 0.05, 0.24],
    at: [0, R(frontY + 0.02), R(frontZ - 0.22)],
    surface: pal.accent,
  })
  parts.push({
    name: 'awning-pole',
    shape: 'cylinder',
    size: [0.085, 0.085, R(frontZ + 0.08)],
    at: [R(awW * 0.45), R(frontY + 0.08), 0],
    mirror: 'x',
    surface: pal.wood,
  })
  parts.push({
    name: 'awning-finial',
    shape: 'sphere',
    size: [0.13, 0.13, 0.13],
    at: [R(awW * 0.45), R(frontY + 0.08), R(frontZ + 0.06)],
    mirror: 'x',
    surface: pal.brass,
  })
  addLantern(parts, 'marquee-lantern', 0, frontY + 0.24, frontZ - 0.34, pal)

  // Corner & side guy ropes (xy mirror = 4 corners + 4 mid-sides = 8 ropes from just 2 calls!)
  addGuyRopePair(
    parts,
    'guy-corner',
    tw / 2 + 0.02,
    td / 2 + 0.02,
    deckH + wallH - 0.05,
    tw / 2 + 0.95,
    td / 2 + 0.85,
    pal,
    'xy',
  )
  addGuyRopePair(parts, 'guy-side', tw / 2 + 0.02, 0, deckH + wallH - 0.05, tw / 2 + 0.98, 0, pal, 'x')

  return {
    parts,
    footprint: rectPoints(cx - tw / 2 - 0.5, cy - td / 2 - 1.4, cx + tw / 2 + 0.5, cy + td / 2 + 0.5),
    cx,
    cy,
    inside: rectPoints(cx - tw / 2, cy - td / 2, cx + tw / 2, cy + td / 2),
    floor: deckH,
    radius: Math.max(tw, td) / 2,
  }
}

// ---------- 4. A-FRAME / SAFARI WALL-RIDGE TENT ----------
function buildAFrame(plot: StylePlot, dice: Dice, pal: Palette, opts: Opts, baseZ: number, isSquare: boolean): Built {
  const tw = clamp(isSquare ? dice.between('af-w-sq', 4.2, 5.2) : dice.between('af-w', 3.4, 4.6), 3.2, plot.wide - 3.0)
  const td = clamp(isSquare ? dice.between('af-d-sq', 5.2, 6.4) : dice.between('af-d', 4.5, 6.0), 4.2, plot.deep - 4.4)
  const kneeH = dice.between('af-kh', 0.78, 1.18)
  const roofH = dice.between('af-rh', 1.95, 2.55)
  const ridgeZ = kneeH + roofH
  const deckH = Math.max(baseZ, 0.14)
  const cx = plot.wide / 2 - (plot.wide > 11.2 && opts.camp ? 0.85 : 0)
  const cy = clamp(td / 2 + 2.4, td / 2 + 1.9, plot.deep - td / 2 - 1.25)
  const parts: Part[] = []

  // Raised timber duckboard platform extending forward as a camp veranda
  const porchExt = 1.25
  parts.push({
    name: 'deck',
    shape: 'box',
    size: [R(tw + 0.7), R(td + porchExt + 0.4), R(deckH)],
    at: [0, R(-porchExt / 2), 0],
    round: 0.02,
    surface: pal.planks,
  })

  // Main safari wall-tent body (low vertical knee walls + taut A-frame gable roof)
  parts.push({
    name: 'tent-body',
    shape: 'body',
    sections: [
      [0, R(tw), R(td)],
      [R(kneeH), R(tw), R(td)],
      [R(kneeH + roofH * 0.48), R(tw * 0.49), R(td)],
      [R(ridgeZ), 0.16, R(td)],
    ],
    square: 0.98,
    sharp: true,
    at: [0, 0, R(deckH)],
    surface: pal.wall,
  })

  // Hovering safari double-layer flysheet (wider & extends forward over the front veranda!)
  const flyW = tw + 0.86
  const flyD = td + porchExt + 0.35
  const flyY = -porchExt * 0.45
  const flyLift = 0.2
  // Two crisp sloped flysheet planes mirrored across x (looks authentically open underneath at the porch!)
  const halfSpan = flyW / 2
  const dropZ = roofH + 0.18
  const slopeLen = Math.hypot(halfSpan, dropZ)
  const slopeDeg = (Math.atan2(dropZ, halfSpan) * 180) / Math.PI
  parts.push({
    name: 'flysheet-panel',
    shape: 'box',
    size: [R(slopeLen + 0.06), R(flyD), 0.055],
    at: [R(halfSpan * 0.5), R(flyY), R(deckH + ridgeZ + flyLift - dropZ * 0.5)],
    rotate: [0, R(slopeDeg), 0],
    mirror: 'x',
    surface: pal.roof,
  })

  // Exposed wooden ridgepole sticking out front & back under the flysheet apex
  parts.push({
    name: 'ridge-pole',
    shape: 'tube',
    path: [
      [0, R(-td / 2 - porchExt - 0.15), R(deckH + ridgeZ + flyLift - 0.06)],
      [0, R(td / 2 + 0.35), R(deckH + ridgeZ + flyLift - 0.06)],
    ],
    thick: 0.09,
    sharp: true,
    surface: pal.wood,
  })

  // Front & rear vertical king poles supporting the ridgepole
  parts.push({
    name: 'front-king-pole',
    shape: 'cylinder',
    size: [0.09, 0.09, R(deckH + ridgeZ + flyLift + 0.25)],
    at: [0, R(-td / 2 - porchExt + 0.05), 0],
    surface: pal.wood,
  })
  parts.push({
    name: 'back-king-pole',
    shape: 'cylinder',
    size: [0.09, 0.09, R(deckH + ridgeZ + flyLift + 0.15)],
    at: [0, R(td / 2 + 0.2), 0],
    surface: pal.wood,
  })

  // Front veranda corner eaves poles (mirrored x)
  const eaveZ = deckH + ridgeZ + flyLift - dropZ
  parts.push({
    name: 'porch-eave-pole',
    shape: 'cylinder',
    size: [0.075, 0.075, R(Math.max(1.0, eaveZ + 0.15))],
    at: [R(halfSpan - 0.08), R(-td / 2 - porchExt + 0.08), 0],
    mirror: 'x',
    surface: pal.wood,
  })

  // Pennant on front king pole if enabled
  if (opts.flags) {
    addFinialAndPennant(
      parts,
      'ridge-top',
      0,
      -td / 2 - porchExt + 0.05,
      deckH + ridgeZ + flyLift + 0.22,
      0.32,
      pal,
      true,
      0.68,
      0.24,
    )
  }

  // Dark trapezoidal tent doorway + rolled-back canvas flaps
  const doorH = Math.min(ridgeZ - 0.45, 2.05)
  parts.push({
    name: 'entry-dark',
    shape: 'outline',
    outline: [
      [-0.68, 0],
      [0.68, 0],
      [0.36, R(doorH)],
      [-0.36, R(doorH)],
    ],
    thick: 0.12,
    at: [0, R(-td / 2 - 0.02), R(deckH)],
    surface: pal.interior,
  })
  // Rolled-up side entrance flaps (cylinders tied along the sloped door edges)
  parts.push({
    name: 'rolled-flap',
    shape: 'tube',
    path: [
      [0.74, R(-td / 2 - 0.08), R(deckH + 0.05)],
      [0.42, R(-td / 2 - 0.08), R(deckH + doorH)],
    ],
    thick: 0.14,
    sharp: true,
    mirror: 'x',
    surface: pal.accent,
  })

  // Side expedition windows with rolled-up canvas shades along knee walls (mirrored xy -> 4 windows!)
  if (kneeH >= 0.8) {
    const winH = Math.min(0.54, kneeH - 0.24)
    const winZ = deckH + 0.14
    parts.push({
      name: 'side-window-mesh',
      shape: 'box',
      size: [0.06, 0.84, R(winH)],
      at: [R(tw / 2 - 0.01), R(td * 0.22), R(winZ)],
      mirror: 'xy',
      surface: pal.interior,
    })
    parts.push({
      name: 'side-window-roll',
      shape: 'cylinder',
      size: [0.13, 0.13, 0.92],
      at: [R(tw / 2 + 0.04), R(td * 0.22 + 0.46), R(winZ + winH)],
      rotate: [90, 0, 0],
      mirror: 'xy',
      surface: pal.accent,
    })
  }

  // Hanging lantern from the front veranda ridgepole
  addLantern(parts, 'safari-lantern', 0, -td / 2 - porchExt * 0.55, deckH + ridgeZ - 0.42, pal)

  // Side guy ropes anchoring the flysheet eaves (mirrored xy + mid-x)
  addGuyRopePair(
    parts,
    'fly-guy-end',
    halfSpan,
    td / 2 - 0.1,
    Math.max(0.85, eaveZ),
    halfSpan + 0.85,
    td / 2 + 0.25,
    pal,
    'xy',
  )
  addGuyRopePair(parts, 'fly-guy-mid', halfSpan, 0, Math.max(0.85, eaveZ), halfSpan + 0.88, 0, pal, 'x')

  return {
    parts,
    footprint: rectPoints(cx - tw / 2 - 0.7, cy - td / 2 - porchExt - 0.4, cx + tw / 2 + 0.7, cy + td / 2 + 0.4),
    cx,
    cy,
    inside: rectPoints(cx - tw / 2, cy - td / 2, cx + tw / 2, cy + td / 2),
    floor: deckH,
    radius: Math.max(tw, td) / 2,
  }
}

// ---------- 5. TIPI (Tall Conical Lodge with Crossed Lodgepoles) ----------
function buildTipi(plot: StylePlot, dice: Dice, pal: Palette, opts: Opts, baseZ: number, isSquare: boolean): Built {
  const maxR = Math.min((plot.wide - 2.4) / 2, (plot.deep - 3.6) / 2)
  const rad = clamp(isSquare ? dice.between('tipi-r-sq', 2.75, 3.35) : dice.between('tipi-r', 2.25, 2.95), 2.0, maxR)
  const h = dice.between('tipi-h', 4.45, 5.75)
  const cx = plot.wide / 2 - (plot.wide > 10.8 && opts.camp ? 0.9 : 0)
  const cy = clamp(rad + 2.35, rad + 1.8, plot.deep - rad - 1.35)
  const parts: Part[] = []

  if (baseZ > 0.08) {
    parts.push({
      name: 'base-pad',
      shape: 'cylinder',
      size: [R(rad * 2 + 0.5), R(rad * 2 + 0.5), R(baseZ)],
      at: [0, 0, 0],
      surface: pal.planks,
    })
  }

  // Main tall conical lodge canvas (open slightly at smoke-hole crown)
  parts.push({
    name: 'tipi-cone',
    shape: 'turned',
    size: [R(rad * 2), R(rad * 2), R(h)],
    at: [0, 0, R(baseZ)],
    profile: [
      [1.0, 0.0],
      [0.82, 0.19],
      [0.62, 0.42],
      [0.42, 0.65],
      [0.23, 0.87],
      [0.12, 1.0],
    ],
    surface: pal.wall,
  })

  /** How wide the cone is at a share of its height. */
  const cone = [
    [1, 0],
    [0.82, 0.19],
    [0.62, 0.42],
    [0.42, 0.65],
    [0.23, 0.87],
    [0.12, 1],
  ]
  const coneAt = (up: number) => {
    const i = Math.max(
      1,
      cone.findIndex(([, z]) => z >= up),
    )
    const [[w0, z0], [w1, z1]] = [cone[i - 1], cone[i]]
    return w0 + ((up - z0) / (z1 - z0)) * (w1 - w0)
  }

  // Painted decorative lower waist band (hugging the cone, +0.035 proud)
  parts.push({
    name: 'waist-band',
    shape: 'turned',
    size: [R(rad * 2 + 0.08), R(rad * 2 + 0.08), R(h * 0.24)],
    at: [0, 0, R(baseZ + h * 0.03)],
    profile: [
      [0.98, 0.0],
      [0.77, 1.0],
    ],
    surface: pal.accent,
  })

  // Upper decorative crown band below the smoke flaps
  parts.push({
    name: 'crown-band',
    shape: 'turned',
    size: [R(rad * 2 + 0.08), R(rad * 2 + 0.08), R(h * 0.09)],
    at: [0, 0, R(baseZ + h * 0.74)],
    profile: [
      [0.34, 0.0],
      [0.26, 1.0],
    ],
    surface: pal.accent,
  })

  // 8 Crossed wooden lodgepoles emerging from the crown (4 mirrored across x!)
  const poleAngles = [24, 68, 114, 158]
  const neckZ = baseZ + h * 0.9
  const topZ = baseZ + h + 1.3
  for (let i = 0; i < poleAngles.length; i++) {
    const a = (poleAngles[i] * Math.PI) / 180
    const bx = Math.sin(a) * rad * 0.96
    const by = -Math.cos(a) * rad * 0.96
    // Cross through neck near center and flare back out opposite side above crown
    const tx = -Math.sin(a) * (0.55 + (i % 2) * 0.16)
    const ty = Math.cos(a) * (0.55 + (i % 2) * 0.16)
    parts.push({
      name: `lodgepole-${i}`,
      shape: 'tube',
      path: [
        [R(bx), R(by), R(baseZ)],
        [R(bx * 0.08), R(by * 0.08), R(neckZ)],
        [R(tx), R(ty), R(topZ + (i % 2) * 0.22)],
      ],
      thick: 0.08,
      sharp: true,
      mirror: 'x',
      surface: pal.bark,
    })
  }

  // Exact cone slope angle so doorway and smoke flaps lean INWARD along the canvas
  const coneDeg = (Math.atan2(rad * 0.88, h) * 180) / Math.PI

  // The two ears of the smoke hole, spread from the seam in front, each held open by a pole
  const earZ = baseZ + h * 0.7
  parts.push({
    name: 'ear',
    shape: 'outline',
    outline: [
      [0.02, 0],
      [0.3, 0.02],
      [0.78, R(h * 0.17)],
      [0.66, R(h * 0.25)],
      [0.1, R(h * 0.27)],
    ],
    thick: 0.035,
    at: [0, R(-rad * 0.37 - 0.05), R(earZ)],
    rotate: [R(-coneDeg * 0.86), 0, 0],
    mirror: 'x',
    surface: pal.wall,
  })
  parts.push({
    name: 'ear-pole',
    shape: 'tube',
    path: [
      [R(rad * 0.86), R(-rad * 0.86), R(baseZ)],
      [0.74, R(-rad * 0.37 - 0.07 + h * 0.2 * Math.sin((coneDeg * 0.86 * Math.PI) / 180)), R(earZ + h * 0.21)],
    ],
    thick: 0.05,
    sharp: true,
    mirror: 'x',
    surface: pal.wood,
  })
  // The seam in front, laced with pins
  for (let i = 0; i < 4; i++) {
    const up = 0.36 + i * 0.085
    parts.push({
      name: `pin-${i}`,
      shape: 'tube',
      path: [
        [-0.17, R(-rad * coneAt(up) - 0.03), R(baseZ + h * up)],
        [0.17, R(-rad * coneAt(up) - 0.03), R(baseZ + h * up)],
      ],
      thick: 0.035,
      surface: pal.wood,
    })
  }

  // Oval/arched dark doorway facing south — proud of the waist band and tilted INWARD (-coneDeg)
  parts.push({
    name: 'tipi-door-shadow',
    shape: 'outline',
    outline: [
      [-0.46, 0.0],
      [0.46, 0.0],
      [0.4, 0.88],
      [0.23, 1.38],
      [0.0, 1.52],
      [-0.23, 1.38],
      [-0.4, 0.88],
    ],
    thick: 0.08,
    at: [0, R(-rad - 0.025), R(baseZ)],
    rotate: [R(-coneDeg), 0, 0],
    surface: pal.interior,
  })
  parts.push({
    name: 'tipi-door-flap',
    shape: 'outline',
    outline: [
      [0.32, 0.02],
      [0.72, 0.0],
      [0.62, 1.28],
      [0.22, 1.42],
    ],
    thick: 0.05,
    at: [0, R(-rad - 0.075), R(baseZ)],
    rotate: [R(-coneDeg), 0, 0],
    surface: pal.leather,
  })

  // Optional small pennant ribbon on highest pole
  if (opts.flags) {
    parts.push({
      name: 'tipi-ribbon',
      shape: 'outline',
      outline: [
        [0, 0],
        [0.62, -0.06],
        [0.48, -0.15],
        [0.6, -0.24],
        [0, -0.22],
      ],
      thick: 0.02,
      at: [0.46, 0.15, R(topZ + 0.12)],
      surface: pal.accent,
    })
  }

  return {
    parts,
    footprint: circlePoints(cx, cy, rad + 0.55, 14),
    inside: circlePoints(cx, cy, rad),
    floor: baseZ,
    cx,
    cy,
    radius: rad,
  }
}

// ---------- CAMP LIFE PROPS (Lightweight custom parts) ----------
function makeCampfireObject(id: string, x: number, y: number, side: number, pal: Palette): HouseObject {
  const parts: Part[] = []
  // Stone ring (6 stones mirrored across x = 10-stone circle, cheap!)
  const r = 0.52
  const ringAngles = [0, 38, 76, 114, 152, 180]
  for (let i = 0; i < ringAngles.length; i++) {
    const a = (ringAngles[i] * Math.PI) / 180
    const mirror = i === 0 || i === ringAngles.length - 1 ? undefined : ('x' as const)
    parts.push({
      name: `stone-${i}`,
      shape: 'cushion',
      size: [0.28, 0.24, 0.19],
      at: [R(Math.sin(a) * r), R(-Math.cos(a) * r), 0],
      mirror,
      surface: pal.stone,
    })
  }
  // Glowing ember bed + crossed firewood logs
  parts.push({
    name: 'embers',
    shape: 'cylinder',
    size: [0.68, 0.68, 0.09],
    at: [0, 0, 0.01],
    surface: '#ff7b29',
    glow: true,
  })
  parts.push({
    name: 'flame-core',
    shape: 'cone',
    size: [0.28, 0.28, 0.42],
    at: [0, 0, 0.08],
    surface: '#ffc44d',
    glow: true,
  })
  parts.push({
    name: 'fire-log-a',
    shape: 'tube',
    path: [
      [-0.36, -0.18, 0.07],
      [0.36, 0.18, 0.24],
    ],
    thick: 0.11,
    sharp: true,
    surface: pal.bark,
  })
  parts.push({
    name: 'fire-log-b',
    shape: 'tube',
    path: [
      [0.34, -0.22, 0.07],
      [-0.34, 0.22, 0.24],
    ],
    thick: 0.11,
    sharp: true,
    surface: pal.bark,
  })
  // Sitting log bench nearby facing the fire
  parts.push({
    name: 'seat-log',
    shape: 'cylinder',
    size: [0.32, 0.32, 1.2],
    at: [-0.6, 0.92, 0.16],
    rotate: [0, 90, 0],
    surface: pal.bark,
  })

  return {
    id,
    type: 'custom',
    name: 'Campfire & log seat',
    position: [R(x), R(y)],
    // The log is on the far side, seen from the way
    rotation: side * 24,
    parts,
  }
}

function makeCratesAndLanternObject(id: string, x: number, y: number, pal: Palette): HouseObject {
  const parts: Part[] = [
    // Stacked wooden supply crates
    {
      name: 'crate-big',
      shape: 'box',
      size: [0.76, 0.56, 0.52],
      at: [0, 0, 0],
      round: 0.02,
      surface: pal.planks,
    },
    {
      name: 'crate-small',
      shape: 'box',
      size: [0.46, 0.44, 0.36],
      at: [-0.08, 0.02, 0.52],
      rotate: [0, 0, 14],
      round: 0.02,
      surface: pal.wood,
    },
    // Wooden water barrel
    {
      name: 'barrel',
      shape: 'turned',
      size: [0.54, 0.54, 0.78],
      at: [0.68, -0.06, 0],
      profile: [
        [0.82, 0.0],
        [1.0, 0.45],
        [1.0, 0.55],
        [0.82, 1.0],
      ],
      surface: pal.wood,
    },
    {
      name: 'barrel-hoop',
      shape: 'cylinder',
      size: [0.55, 0.55, 0.05],
      at: [0.68, -0.06, 0.22],
      surface: pal.iron,
    },
    // Tall timber lantern post with cross-arm
    {
      name: 'lamp-post',
      shape: 'cylinder',
      size: [0.09, 0.09, 2.25],
      at: [-0.62, -0.1, 0],
      surface: pal.wood,
    },
    {
      name: 'lamp-arm',
      shape: 'box',
      size: [0.46, 0.07, 0.07],
      at: [-0.42, -0.1, 2.12],
      surface: pal.wood,
    },
  ]
  addLantern(parts, 'post-lamp', -0.22, -0.1, 1.82, pal)

  return {
    id,
    type: 'custom',
    name: 'Camp crates & lantern post',
    position: [R(x), R(y)],
    rotation: 0,
    parts,
  }
}

function makePupTentObject(id: string, x: number, y: number, rot: number, pal: Palette): HouseObject {
  const pw = 1.85
  const pd = 2.35
  const ph = 1.45
  const parts: Part[] = [
    {
      name: 'pup-body',
      shape: 'body',
      sections: [
        [0, pw, pd],
        [R(ph * 0.48), R(pw * 0.52), pd],
        [ph, 0.1, pd],
      ],
      square: 0.98,
      sharp: true,
      at: [0, 0, 0],
      surface: pal.roof,
    },
    {
      name: 'pup-entry',
      shape: 'outline',
      outline: [
        [-0.58, 0],
        [0.58, 0],
        [0, 1.15],
      ],
      thick: 0.08,
      at: [0, R(-pd / 2 - 0.01), 0],
      surface: pal.interior,
    },
    {
      name: 'pup-pole',
      shape: 'cylinder',
      size: [0.055, 0.055, R(ph + 0.14)],
      at: [0, R(-pd / 2 - 0.06), 0],
      mirror: 'y',
      surface: pal.wood,
    },
  ]
  return {
    id,
    type: 'custom',
    name: 'Companion pup tent',
    position: [R(x), R(y)],
    rotation: rot,
    parts,
  }
}

// ---------- MAIN STYLE ENTRY POINT ----------
export default function house(plot: StylePlot, dice: Dice, opts: Opts): House {
  const W = plot.wide
  const D = plot.deep
  const isSquare = plot.at === 'square'

  // Pick tent archetype based on option, plot location, and dice
  const allKinds: TentKind[] = ['pavilion', 'marquee', 'yurt', 'aframe', 'tipi']
  let kind: TentKind
  if (opts.houses !== 'mixed') {
    kind = KINDS[opts.houses]
  } else if (isSquare) {
    // Stratify around the square so neighbouring tents show all 5 distinct silhouettes
    kind = allKinds[(plot.number - 1) % allKinds.length]
  } else {
    kind = dice.pick('kind-way', ['pavilion', 'yurt', 'marquee', 'aframe', 'tipi', 'aframe', 'yurt', 'tipi'])
  }

  const pal = pickPalette(dice, opts, kind, isSquare)

  // Raise a neat timber platform when the plot sits on a hillside slope
  const maxSlope = Math.max(
    Math.abs(plot.slope.front),
    Math.abs(plot.slope.back),
    Math.abs(plot.slope.left),
    Math.abs(plot.slope.right),
  )
  const baseZ = maxSlope > 0.35 ? clamp(maxSlope * 0.25, 0.14, 0.38) : isSquare ? 0.12 : 0

  let built: Built
  if (kind === 'pavilion') {
    built = buildPavilion(plot, dice, pal, opts, baseZ, isSquare)
  } else if (kind === 'yurt') {
    built = buildYurt(plot, dice, pal, opts, baseZ, isSquare)
  } else if (kind === 'marquee') {
    built = buildMarquee(plot, dice, pal, opts, baseZ, isSquare)
  } else if (kind === 'aframe') {
    built = buildAFrame(plot, dice, pal, opts, baseZ, isSquare)
  } else {
    built = buildTipi(plot, dice, pal, opts, baseZ, isSquare)
  }

  const jitterRot = isSquare ? 0 : R(dice.between('rot', -6, 6))

  const [turnX, turnY] = [Math.cos((jitterRot * Math.PI) / 180), Math.sin((jitterRot * Math.PI) / 180)]
  const inside = built.inside.map(([x, y]): [number, number] => {
    const [dx, dy] = [x - built.cx, y - built.cy]
    return [R(built.cx + dx * turnX - dy * turnY), R(built.cy + dx * turnY + dy * turnX)]
  })

  const objects: HouseObject[] = [
    {
      id: 'main-tent',
      type: 'custom',
      name: `${kind[0].toUpperCase()}${kind.slice(1)} tent`,
      position: [R(built.cx), R(built.cy)],
      rotation: jitterRot,
      parts: built.parts,
    },
  ]

  // Ground zones: packed-earth tent pad + narrow footpath to street
  const zones: Zone[] = [
    {
      id: 'tent-pad',
      name: 'Packed earth pad',
      outline: built.footprint,
      surface: 'sand:#b29d7c',
    },
    {
      id: 'entry-path',
      name: 'Camp footpath',
      outline: rectPoints(built.cx - 0.85, 0.15, built.cx + 0.85, Math.max(0.8, built.cy - built.radius * 0.65)),
      surface: 'gravel:#aba08b',
    },
  ]

  // Camp life props placed safely inside the plot with clearance from the main tent
  if (opts.camp) {
    const rightSpace = W - (built.cx + built.radius)
    const leftSpace = built.cx - built.radius
    const frontSpace = built.cy - built.radius

    // Companion pup tent on wide plots for tipi or a-frame camps
    if ((kind === 'tipi' || kind === 'aframe') && rightSpace > 2.45) {
      const px = Math.min(W - 1.55, built.cx + built.radius + 1.15)
      const py = clamp(built.cy + 0.35, 2.2, D - 2.0)
      objects.push(makePupTentObject('pup-tent', px, py, R(dice.between('pup-rot', -18, 12)), pal))
    }

    let isFire = false
    // A fire in a corner in front, clear of the path, the ropes and the deck, on the side with more room
    if (kind === 'tipi' || kind === 'yurt' || dice.chance('has-fire', 0.55)) {
      const side = rightSpace >= leftSpace ? 1 : -1
      const fx = side > 0 ? W - 1.35 : 1.35
      const fy = 1.6
      const [w, s, e, n] = [
        Math.min(...built.footprint.map(([x]) => x)),
        Math.min(...built.footprint.map(([, y]) => y)),
        Math.max(...built.footprint.map(([x]) => x)),
        Math.max(...built.footprint.map(([, y]) => y)),
      ]
      const isRound = kind === 'tipi' || kind === 'yurt' || kind === 'pavilion'
      const isClear = isRound
        ? Math.hypot(fx - built.cx, fy - built.cy) > built.radius + 1.6
        : fx > e + 0.8 || fx < w - 0.8 || fy < s - 0.8 || fy > n + 0.8
      isFire = isClear && Math.abs(fx - built.cx) > 1.9
      if (isFire) objects.push(makeCampfireObject('campfire', fx, fy, side, pal))
    }

    // Crates, a barrel and a lantern on a post: on the other side where there is a fire
    const cxProp =
      rightSpace > 1.85 && !isFire && kind !== 'tipi' && kind !== 'aframe'
        ? Math.min(W - 1.25, built.cx + built.radius + 0.75)
        : leftSpace > 1.85
          ? Math.max(1.25, built.cx - built.radius - 0.75)
          : 0
    if (cxProp > 0) {
      const cyProp = clamp(built.cy - built.radius * 0.55, 1.35, D - 1.5)
      objects.push(makeCratesAndLanternObject('camp-supplies', cxProp, cyProp, pal))
    }
  }

  const titles: Record<TentKind, string[]> = {
    pavilion: ['Royal Pavilion', 'Tournament Tent', 'Silk Bell Tent', 'Banner Pavilion'],
    yurt: ['Steppe Yurt', 'Felt Ger', 'Hearth Yurt', 'Nomad Ger'],
    marquee: ['Command Marquee', 'Grand Canopy', 'Guild Marquee', 'Merchant Pavilion'],
    aframe: ['Expedition Tent', 'Safari Lodge', 'Surveyor Camp', 'Ridge Tent'],
    tipi: ['Cedar Tipi', 'Lodgepole Tipi', 'Hearth Lodge', 'River Tipi'],
  }

  return {
    version: 1,
    name: `${dice.pick('title', titles[kind])}`,
    scene: {
      time: 'day',
      season: 'summer',
      snowfall: false,
      ground: 'grass',
      plot: [0, 0, W, D],
      zones,
    },
    materials: {},
    floors: [
      {
        id: 'ground',
        name: 'Ground',
        height: 2,
        elevation: R(built.floor + 0.02),
        walls: [],
        rooms: [{ id: 'tent', name: 'Tent', outline: inside, floor: pal.planks, walls: pal.wall }],
      },
    ],
    roofs: [],
    objects,
  }
}
