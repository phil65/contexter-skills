import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A village of gnomes on a meadow.
// Toadstools with a thick stem and a wide dotted cap, and between them hollow tree stumps, pumpkins and acorns.
// All rooms are round: their walls have many sides, wide ones where a door or a window is.

export const meta = {
  about: 'A village of gnomes on a meadow: toadstools, hollow stumps, pumpkins and acorns to live in',
  roles: ['cottage'],
  tags: ['fairy-tale', 'forest', 'village', 'playful'],
} as const

const R = (n) => Math.round(n * 1000) / 1000
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const RAD = Math.PI / 180

export const room = { wide: [10, 13], deep: 14.5 }
export const hears = ['use']
export const ground = 'meadow'
// Trees along the ways would hide such low houses.
export const outside = { square: 'well', stalls: 0, lamps: false, avenue: 'none', gardens: 'fence', fields: false }

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'toadstools', 'pumpkins', 'stumps', 'acorns'], default: 'mixed',
    description: 'What the gnomes live in; mixed: mostly toadstools, some of the others',
  },
  storeys: {
    type: 'string', enum: ['mixed', 'one', 'two'], default: 'mixed',
    description: 'Storeys of the toadstools; the others have one',
  },
  dots: {
    type: 'string', enum: ['mixed', 'many', 'none'], default: 'mixed',
    description: 'White dots on the caps; mixed: on the bright ones',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'The stems of the toadstools',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed', 'red', 'autumn', 'colorful'] }, { format: 'color' }], default: 'mixed',
    description: 'The caps; mixed: every second one red',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'All wood: frames, balconies, posts, the cups of the acorns',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Doors and the flowers in the boxes',
  },
} as const

const STEMS = {
  mixed: ['#f3ead6', '#efe2c6', '#f6f0e2', '#ead9b8', '#f0e4d2'],
  white: ['#f7f3e8', '#f4eee0', '#f9f6ee'],
  yellow: ['#ecd596', '#e6ca84', '#f0dca6'],
}
const RED = ['#c4342a', '#b92d2b', '#d0452f']
const AUTUMN = ['#b5672f', '#9a5a34', '#c98a3a', '#7f4a30', '#cf7a32']
const BRIGHT = ['#7d5ba6', '#3f86a8', '#d9739a', '#4f9a76', '#e0a030', '#c4342a']
const CAPS = { mixed: [...RED, ...RED, ...AUTUMN, '#7d5ba6', '#3f86a8', '#d9739a'], red: RED, autumn: AUTUMN, colorful: BRIGHT }
/** A color that is set; nothing for a word, which the dice are for. */
const own = (value) => (value[0] === '#' ? value : '')

// ---------- round things ----------

/** From the middle outwards, for an angle seen from above: 0 is the street, 90 the east. */
const out = (angle, far) => [Math.sin(angle * RAD) * far, -Math.cos(angle * RAD) * far]

const circle = (x, z, r, count = 22) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + 0.5) / count) * 2 * Math.PI
    return [R(x + Math.cos(a) * r), R(z + Math.sin(a) * r)]
  })

/** One storey around a middle: a side as wide as it has to be for each opening and for a bed or a sofa, and short ones between them. */
function roundStorey(id, [x, y], r, thick, surface, holes) {
  const sides = []
  const half = (hole) => Math.asin(Math.min(0.95, hole.side / 2 / r)) / RAD
  // In a narrow house there is no room for all the straight ones.
  const fits = (one) => one.opening || holes.every((hole) => !hole.opening || Math.abs(((one.angle - hole.angle + 540) % 360) - 180) > half(one) + half(hole))
  const sorted = holes.filter(fits).sort((a, b) => a.angle - b.angle)
  sorted.forEach((hole, i) => {
    const next = sorted[i + 1] ?? { ...sorted[0], angle: sorted[0].angle + 360 }
    const [from, to] = [hole.angle + half(hole), next.angle - half(next)]
    sides.push({ from: hole.angle - half(hole), to: from, hole })
    const count = Math.max(1, Math.ceil((to - from) / 23))
    for (let k = 0; k < count; k++)
      sides.push({ from: from + ((to - from) * k) / count, to: from + ((to - from) * (k + 1)) / count })
  })
  const point = (angle) => out(angle, r - thick / 2).map((n, i) => R(n + [x, y][i]))
  const corners = sides.map(({ from }) => point(from))
  const walls = sides.map(({ from, to, hole }, i) => {
    const end = corners[(i + 1) % corners.length]
    const long = Math.sqrt((end[0] - corners[i][0]) ** 2 + (end[1] - corners[i][1]) ** 2)
    const openings = hole?.opening ? [{ ...hole.opening, at: R(long / 2) }] : []
    return { id: `${id}-wall-${i}`, from: corners[i], to: end, thickness: thick, exterior: true, surface, openings }
  })
  return { walls, corners }
}
/** How far the middle of a side is from the middle of the house: its outer face. */
const faceAt = (r, thick, side) => (r - thick / 2) * Math.cos(Math.asin(Math.min(0.95, side / 2 / r))) + thick / 2

/** Something flat in front of a wall: `x` along it, `z` up, from `near` to `far` out of its face. */
const board = ([x, y], angle, face, near, far, outline, surface, holes = undefined) => {
  const [a, b] = out(angle, face + (near + far) / 2)
  return { shape: 'outline', outline, ...(holes && { holes }), thick: R(far - near), at: [R(a + x), R(b + y), 0], rotate: R(angle), surface }
}

/** A point of a piece after it was tilted around x, then y. */
function tilted([x, y, z], [a, b]) {
  const [ca, sa, cb, sb] = [Math.cos(a * RAD), Math.sin(a * RAD), Math.cos(b * RAD), Math.sin(b * RAD)]
  const [y1, z1] = [y * ca - z * sa, y * sa + z * ca]
  return [x * cb + z1 * sb, y1, z1 * cb - x * sb]
}

// The skin of a cap from its edge to its top, as shares of its width and height.
const SKINS = {
  round: [[0.965, 0], [1, 0.05], [0.985, 0.17], [0.93, 0.35], [0.83, 0.54], [0.69, 0.71], [0.52, 0.85], [0.33, 0.94], [0.14, 0.99], [0, 1]],
  bell: [[0.97, 0], [1, 0.035], [0.965, 0.13], [0.86, 0.28], [0.7, 0.44], [0.53, 0.59], [0.37, 0.74], [0.23, 0.87], [0.1, 0.965], [0, 1]],
  bun: [[0.93, 0], [0.99, 0.08], [1, 0.24], [0.965, 0.44], [0.87, 0.65], [0.72, 0.82], [0.52, 0.93], [0.28, 0.985], [0, 1]],
  hat: [[0.975, 0], [1, 0.05], [0.96, 0.15], [0.82, 0.27], [0.66, 0.36], [0.5, 0.48], [0.38, 0.64], [0.27, 0.8], [0.14, 0.93], [0, 1]],
}

/** Where the skin is at a share of its way up: how far out, how high, and how steep. */
function onSkin(skin, share) {
  const at = share * (skin.length - 1)
  const i = Math.min(skin.length - 2, Math.floor(at))
  const [p, q] = [skin[i], skin[i + 1]]
  const t = at - i
  return { far: p[0] + (q[0] - p[0]) * t, high: p[1] + (q[1] - p[1]) * t, along: [q[0] - p[0], q[1] - p[1]] }
}

/**
 * A cap over a stem: the skin, the pale side under it, and dots. `wall`: as far as the stem reaches out, `top`: how high it is.
 * Nothing of it is in the room: under the skin it rises from the edge to over the stem.
 */
function capParts([x, y], { skin, wide, high, wall, top, drop, lean, color, dots, pale }) {
  const r = wide / 2
  const low = top - drop
  const inner = (top + 0.16 - low) / high
  const near = (wall - 0.12) / r
  const parts = [
    { name: 'cap', shape: 'turned', size: [R(wide), R(wide), R(high)], profile: [[R(near), R(inner)], ...skin].map((p) => p.map((n) => R(clamp(n, 0, 1)))), at: [R(x), R(y), R(low)], rotate: [R(lean[0]), R(lean[1]), 0], surface: color },
    { name: 'gills', shape: 'turned', size: [R(wide * 0.95), R(wide * 0.95), R(top + 0.12 - low)], profile: [[R(near / 0.95), 0.9], [0.985, 0], [1, 0.1], [R(near / 0.95), 1]], at: [R(x), R(y), R(low - 0.045)], rotate: [R(lean[0]), R(lean[1]), 0], surface: pale },
  ]
  for (const [i, { share, angle, size }] of dots.entries()) {
    const { far, high: up, along } = onSkin(skin, share)
    const [dx, dy] = out(angle, far * r)
    const length = Math.sqrt((along[0] * r) ** 2 + (along[1] * high) ** 2)
    // Out of the skin: across the way it goes up.
    const [side, rise] = [(along[1] * high) / length, (-along[0] * r) / length]
    const [nx, ny] = out(angle, side)
    const n = tilted([nx, ny, rise], lean)
    const p = tilted([dx, dy, up * high], lean)
    const flat = Math.sqrt(n[0] ** 2 + n[1] ** 2)
    parts.push({ name: `dot-${i}`, shape: 'turned', size: [R(size), R(size), 0.17], profile: [[1, 0], [0.93, 0.62], [0.66, 0.9], [0, 1]], at: [R(x + p[0] - n[0] * 0.08), R(y + p[1] - n[1] * 0.08), R(low + p[2] - n[2] * 0.08)], rotate: [0, R(Math.atan2(flat, n[2]) / RAD), R(Math.atan2(n[1], n[0]) / RAD)], surface: '#f8f3e6' })
  }
  return parts
}

/** Dots all around a cap, large ones low down and small ones near the top, none too near to another. */
function dotsFor(dice, name, count, wide) {
  const rows = [{ share: 0.3, many: 0.45, size: 0.2 }, { share: 0.52, many: 0.33, size: 0.17 }, { share: 0.74, many: 0.22, size: 0.13 }]
  return rows.flatMap(({ share, many, size }, row) => {
    const some = Math.max(3, Math.round(count * many))
    const start = dice.between(`${name}-turn-${row}`, 0, 360)
    return Array.from({ length: some }, (_, i) => ({
      share: share + dice.between(`${name}-up-${row}-${i}`, -0.06, 0.06),
      angle: start + ((i + dice.between(`${name}-aside-${row}-${i}`, -0.22, 0.22)) / some) * 360,
      size: wide * size * dice.between(`${name}-size-${row}-${i}`, 0.5, 0.95),
    }))
  })
}

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const { wide: W, deep: P } = plot
  const isNear = (side) => plot.edges[side] === 'neighbour'
  const isSquare = plot.at === 'square'
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const isInn = !use && plot.id === 'square-1'
  const steep = Math.max(...['left', 'right', 'back'].map((side) => Math.abs(plot.slope[side])))

  const wood = own(set.wood) ? `wood:${set.wood}` : `wood:${dice.pick('wood', ['#8a5f38', '#6f4a2c', '#a0703f', '#7b5433'])}`
  const door = own(set.accent) ? `wood:${set.accent}` : dice.pick('door', ['wood:#3f7a5a', 'wood:#2f6a8a', 'wood:#a8442f', 'wood:#c08a2c', 'wood:#6a4c8a', 'wood:#5a7a34'])
  const flowers = own(set.accent) || dice.pick('flowers', ['#e2577a', '#f0b429', '#c94f7c', '#f3efe2', '#8f6fd0'])
  const stem = STEMS[set.walls] ? dice.pick('stem', STEMS[set.walls]) : set.walls
  const cap = CAPS[set.roof] ? dice.pick('cap', isInn && set.roof === 'mixed' ? RED : CAPS[set.roof]) : set.roof
  const pale = '#f1e4c8'
  const cream = '#f4ecd8'

  const some = ['toadstool', 'toadstool', 'toadstool', 'toadstool', 'toadstool', 'pumpkin', 'stump', 'acorn', 'pumpkin']
  const kind = use ? 'toadstool' : isInn ? 'inn'
    : set.houses === 'mixed' ? (steep > 1.6 && dice.chance('roots', 0.6) ? 'stump' : dice.pick('kind', some))
      : { toadstools: 'toadstool', pumpkins: 'pumpkin', stumps: 'stump', acorns: 'acorn' }[set.houses]

  const floors = []
  const roofs = []
  const objects = []
  const zones = []
  const add = (id, name, parts) => parts.length && objects.push({ id, type: 'custom', name, position: [0, 0], rotation: 0, parts })

  // As wide as there is room for, the middle where the plot is free.
  const most = Math.min(9.6, W - 0.5)
  const cover = use ? Math.min(most, P - 0.5) : kind === 'inn' ? Math.min(10.4, W) : kind === 'toadstool' ? most * dice.between('cover', 0.84, 1) : 7.7
  const spare = W - cover
  const aside = isNear('left') && !isNear('right') ? 0.8 : isNear('right') && !isNear('left') ? 0.2 : dice.between('aside', 0.3, 0.7)
  const middle = [R(cover / 2 + spare * aside), R(cover / 2 + dice.between('front', 0.1, use ? Math.min(0.9, P - cover) : 0.9))]
  const turn = use ? 0 : dice.between('turn', -6, 6)

  // ---------- doors and windows ----------
  const frames = []
  const DOOR = 0.86
  /** Holes of a storey: what is in the wall, and the round frame before it. */
  const doorHole = (id, angle) => ({ angle, side: 2.16, opening: { id, type: 'door', width: 1.68, height: 1.8, sill: 0, surface: door } })
  const windowHole = (id, angle, r, sill) => ({ angle, side: 2 * r + 0.52, opening: { id, type: 'window', width: R(2 * r), height: R(2 * r), sill: R(sill), surface: cream, panes: 2 } })
  /** Straight sides along the axes: only at such walls a room is furnished. */
  const LONG = 2.6
  const straight = (angle, side = LONG) => ({ angle, side })
  /** Of two storeys the east side, for a bed. */
  const BED = 3.15
  function frame(storey, hole, r, thick, level, surface, trim = wood) {
    const { opening, angle, side } = hole
    const face = faceAt(r, thick, side)
    if (opening.type === 'door') {
      const z = level + 0.88
      // The wall goes on around the round door, before the corners of the real one.
      const shown = [[-1.06, level - 0.1], [1.06, level - 0.1], [1.06, level + 1.96], [-1.06, level + 1.96]].map((p) => p.map(R))
      frames.push(board(storey, angle, face, 0.005, 0.09, shown, surface, [circle(0, z, DOOR, 26)]))
      frames.push(board(storey, angle, face, 0.03, 0.2, circle(0, z, DOOR + 0.2, 26), trim, [circle(0, z, DOOR - 0.03, 26)]))
      return
    }
    const half = opening.width / 2
    const z = level + opening.sill + half
    frames.push(board(storey, angle, face, 0.06, 0.17, circle(0, z, half * 1.5), trim, [circle(0, z, half - 0.02)]))
  }
  const storey = (id, at, r, thick, level, high, surface, holes, room, trim = wood) => {
    const { walls, corners } = roundStorey(id, at, r, thick, surface, holes)
    floors.push({ id, name: room.floor, height: R(high), elevation: R(level), walls, rooms: [{ id: room.id, name: room.name, ...(use ? { use } : { from: room.from }), outline: corners, floor: 'planks:#a87c50', walls: 'plaster:#f3e7cd' }] })
    for (const hole of holes) if (hole.opening && !hole.isPlain) frame(at, hole, r, thick, level, surface, trim)
  }
  const LIVING = { id: 'living', name: 'Living room', from: 'living', floor: 'Ground floor' }
  const BEDROOM = { id: 'bedroom', name: 'Bedroom', from: 'bedroom', floor: 'Upper floor' }
  /** Closes a round room: three rectangles that lie within it, for a roof has no other shape. */
  const lid = ([x, y], r, z) => {
    for (const [i, [a, b]] of [[0.68, 0.68], [0.9, 0.4], [0.4, 0.9]].entries())
      roofs.push({ id: `lid-${i}`, type: 'flat', rect: [x - r * a, y - r * b, x + r * a, y + r * b].map(R), eaves: R(z), pitch: 0, thickness: 0.06, overhang: 0, surface: '#cbb893', items: [] })
  }
  /** Crooked, out of the cap and bent. */
  const chimney = ([x, y], angle, far, from, to, bend) => {
    const [a, b] = out(angle, far)
    const [c, d] = out(angle + 70, bend)
    const top = [x + a + c * 1.4, y + b + d * 1.4, to]
    add('chimney', 'crooked chimney', [
      { shape: 'tube', path: [[x + a, y + b, from], [x + a + c * 0.1, y + b + d * 0.1, from + (to - from) * 0.45], [x + a + c, y + b + d, from + (to - from) * 0.72], top].map((p) => p.map(R)), thick: 0.46, top: 0.8, surface: 'stone:#a99c8c' },
      { shape: 'cylinder', size: [0.52, 0.52, 0.09], at: [R(top[0]), R(top[1]), R(to - 0.03)], surface: '#7d7166' },
      { shape: 'cone', size: [0.66, 0.66, 0.36], at: [R(top[0]), R(top[1]), R(to + 0.2)], surface: cap },
      { shape: 'cylinder', size: [0.2, 0.2, 0.2], at: [R(top[0]), R(top[1]), R(to + 0.02)], surface: '#5b5149' },
    ])
  }
  /** A lantern on a bracket beside the door. */
  const lantern = (at, angle, face, z) => {
    const [a, b] = out(angle, face + 0.42)
    const [c, d] = out(angle, face + 0.2)
    const [x, y] = [at[0] + a, at[1] + b]
    add('lantern', 'lantern', [
      { shape: 'box', size: [0.06, 0.5, 0.06], at: [R(at[0] + c), R(at[1] + d), R(z + 0.42)], rotate: R(angle), surface: wood },
      { shape: 'cylinder', size: [0.22, 0.22, 0.28], at: [R(x), R(y), R(z)], surface: '#ffd98a', glow: true },
      { shape: 'cone', size: [0.36, 0.36, 0.2], at: [R(x), R(y), R(z + 0.27)], surface: cap },
    ])
  }

  /** A bulge around the foot, but for the way in. It stays out of the room. */
  const foot = (at, r, surface) => {
    const gap = Math.asin(1.2 / r) / RAD + 6
    const path = Array.from({ length: 11 }, (_, i) => [...out(turn + gap + ((360 - 2 * gap) * i) / 10, r + 0.13).map((n, k) => R(n + at[k])), 0.08])
    add('foot', 'foot of the house', [{ shape: 'tube', path, thick: 0.74, surface }])
  }
  /** Flowers under a window. */
  const flowerBox = (id, at, hole, r, thick, level) => {
    const { opening, angle, side } = hole
    const [x, y] = out(angle, faceAt(r, thick, side) + 0.27).map((n, i) => R(n + at[i]))
    const z = level + opening.sill - 0.42
    add(id, 'flower box', [
      { shape: 'box', size: [R(opening.width + 0.3), 0.26, 0.22], at: [x, y, R(z)], rotate: R(angle), surface: wood },
      { shape: 'cushion', size: [R(opening.width + 0.24), 0.3, 0.26], at: [x, y, R(z + 0.14)], rotate: R(angle), surface: flowers },
    ])
  }

  const plinth = 0.22
  const thick = 0.26

  /** The shutter folds down as a counter. The sign hangs from a branch that still has its leaves. */
  function stall(at, r, hole) {
    const { angle, side } = hole
    const face = faceAt(r, thick, side)
    const [x, y] = out(angle, face).map((n, i) => R(n + at[i]))
    const sign = '#573a27'
    const box = (x, y, z, w, d, h, surface = wood) => ({ shape: 'box', at: [x, y, z], size: [w, d, h], surface })
    const parts = [
      { ...box(0, -0.32, 1, 2.26, 0.72, 0.11), rest: true },
      box(0, -0.08, 2.2, 2.2, 0.19, 0.12),
      { shape: 'tube', path: [[-1.08, 0.06, 2], [-1.12, -0.23, 2.75], [0.42, -0.39, 2.9], [1.32, -0.35, 2.85]], thick: 0.13, top: 0.48, surface: wood },
      { shape: 'tube', path: [[0.73, -0.37, 2.87], [1.02, -0.41, 3.14]], thick: 0.07, surface: wood },
      { shape: 'sphere', at: [1.12, -0.41, 3.07], size: [0.52, 0.22, 0.23], rotate: [0, -32, 0], surface: '#669344' },
      box(0, -0.34, 2.23, 2.04, 0.1, 0.52, sign),
      { shape: 'text', text: use.toUpperCase(), at: [0, -0.4, 2.25], size: [1.94, 0.01, 0.48], font: 'serif', surface: cream },
    ]
    for (const s of [-1, 1]) parts.push(
      box(s, -0.08, 1.1, 0.12, 0.19, 1.14),
      box(0.73 * s, -0.34, 2.72, 0.04, 0.04, 0.2, sign),
      { shape: 'tube', path: [[0.83 * s, 0, 0.51], [0.83 * s, -0.56, 1.03]], thick: 0.1, surface: wood },
    )
    // A pot of flowers at one end and room to serve at the other.
    parts.push(
      { shape: 'cylinder', size: [0.29, 0.29, 0.27], top: 0.82, at: [0.83, -0.39, 1.11], surface: '#b76439' },
      { shape: 'sphere', size: [0.44, 0.36, 0.3], at: [0.83, -0.39, 1.32], surface: '#689042' },
    )
    for (const [x, z] of [[0.69, 1.45], [0.83, 1.55], [0.96, 1.41]])
      parts.push({ shape: 'sphere', size: [0.15, 0.16, 0.16], at: [x, -0.49, z], surface: flowers })
    if (use === 'bakery') for (const x of [-0.8, -0.55, -0.3])
      parts.push({ shape: 'sphere', size: [0.23, 0.44, 0.2], at: [x, -0.36, 1.11], surface: '#d49342' })
    objects.push({ id: 'stall', type: 'custom', name: 'Stall', position: [x, y], rotation: angle, parts })
  }

  function toadstool({ r, storeys, first, upper, wide, skin, high, dotted }) {
    const at = middle
    const ways = [windowHole('window-1', 45, 0.4, 0.85), windowHole('window-2', 313, 0.4, 0.85), straight(90, storeys > 1 ? BED : LONG), windowHole('window-3', 137, 0.36, 0.95), straight(180)]
    const ground = [doorHole('front-door', turn), ...ways, ...(storeys < 2 ? [straight(270)] : [windowHole('window-4', 262, 0.36, 0.95)])]
    if (use) {
      const hatch = { angle: r < 3.2 ? 303 : 315, side: 2.36, isPlain: true, opening: { id: 'hatch', type: 'window', width: 1.9, height: 1.1, sill: 0.88, surface: wood, panes: 1 } }
      const holes = [ground[0], hatch, r < 3.2 ? windowHole('window-1', 55, 0.4, 0.85) : ways[0], straight(90, 3), straight(270, 3), doorHole('yard-door', 180)]
      storey('ground-floor', at, r, thick, plinth, first, `plaster:${stem}`, holes, { id: 'shop', name: 'Shop', floor: 'Ground floor' })
      stall(at, r, hatch)
      lantern(at, 24, r, 1.85)
    } else storey('ground-floor', at, r, thick, plinth, first, `plaster:${stem}`, ground, LIVING)
    let top = plinth + first
    const balcony = storeys > 1 && dice.chance('balcony', isInn ? 1 : 0.55)
    if (storeys > 1) {
      const level = top + 0.25
      const front = balcony
        ? { angle: turn, side: 2.16, isPlain: true, opening: { id: 'balcony-door', type: 'door', width: 1, height: 1.85, sill: 0, surface: door } }
        : { ...windowHole('window-5', turn, 0.45, 0.8), side: 2.16 }
      const holes = [front, windowHole('window-6', 45, 0.36, 1), straight(90, BED), windowHole('window-7', 137, 0.36, 1), straight(180), windowHole('window-8', 262, 0.36, 0.9), windowHole('window-9', 313, 0.36, 0.9)]
      storey('upper-floor', at, r, thick, level, upper, `plaster:${stem}`, holes, BEDROOM)
      top = level + upper
      objects.push({ id: 'stairs', type: 'spiralstairs', floor: 'ground-floor', position: out(222, r - 1.4).map((n, i) => R(n + at[i])), rotation: 45, size: [1.8, 1.8, R(first + 0.25)], surface: wood })
      // The ring that all toadstools of this kind have.
      if (!balcony)
      {
        const size = 2 * r + 0.86
        const near = R((2 * r - 0.1) / size)
        add('frill', 'ring around the stem', [{ shape: 'turned', size: [R(size), R(size), 0.6], profile: [[near, 1], [0.88, 0.72], [0.97, 0.36], [1, 0.04], [0.985, 0], [0.95, 0.22], [0.86, 0.5], [near, 0.7]], at: [at[0], at[1], R(level - 0.36)], surface: pale }])
      }
    }
    lid(at, r, top)
    if (!use && dice.chance('flower-boxes', 0.5)) for (const hole of ground.slice(1, 3)) flowerBox(`flowers-${hole.opening.id}`, at, hole, r, thick, plinth)
    if (!use) foot(at, r, `plaster:${stem}`)
    const lean = [dice.between('lean-x', -4, 4), dice.between('lean-y', -4, 4)]
    const hasEye = !isInn && storeys < 2 && skin !== 'hat' && dice.chance('eye', 0.6)
    // None where the eye is.
    const isFree = ({ angle, share }) => !hasEye || share > 0.62 || Math.abs(((((angle - turn) % 360) + 540) % 360) - 180) > 24
    const dots = dotted ? dotsFor(dice, 'dots', set.dots === 'many' ? 19 : 13, wide).filter(isFree) : []
    const drop = clamp((wide / 2 - r) * 0.36, 0.3, storeys > 1 ? 0.7 : 0.5)
    add('cap', 'cap', capParts(at, { skin: SKINS[skin], wide, high, wall: r, top, drop, lean, color: cap, dots, pale }))
    const low = top - drop
    if (dice.chance('chimney', 0.75)) chimney(at, turn + dice.pick('chimney-side', [115, -115, 150]), wide * 0.22, low + high * 0.5, low + high * 0.94 + 0.7, 0.35)

    // An eye in the cap over the door.
    if (hasEye) {
      // On the skin where it is half as high as the cap: it looks out of it as far as it is wide.
      const share = 0.42
      const { far, high: up } = onSkin(SKINS[skin], share)
      const z = R(low + up * high + 0.1)
      const front = far * wide * 0.5 + 0.34
      const [fx, fy] = out(turn, front).map((n, i) => R(n + at[i]))
      add('eye', 'round window in the cap', [
        { shape: 'cylinder', size: [1.24, 1.24, 1.7], at: [fx, fy, z], rotate: [90, 0, R(turn + 180)], surface: cap },
        board(at, turn, front, -0.05, 0.08, circle(0, z, 0.66), wood, [circle(0, z, 0.42)]),
        board(at, turn, front, -0.04, 0.012, circle(0, z, 0.44), '#3f5059'),
        board(at, turn, front, 0, 0.05, [[-0.03, R(z - 0.43)], [0.03, R(z - 0.43)], [0.03, R(z + 0.43)], [-0.03, R(z + 0.43)]], cream),
        board(at, turn, front, 0, 0.045, [[-0.43, R(z - 0.03)], [0.43, R(z - 0.03)], [0.43, R(z + 0.03)], [-0.43, R(z + 0.03)]], cream),
      ])
    }
    if (balcony) {
      const level = plinth + first + 0.25
      const reach = isInn ? 177 : 62
      const far = r + 0.62
      const arc = (radius, from, to, count) => Array.from({ length: count + 1 }, (_, i) => out(turn + from + ((to - from) * i) / count, radius).map((n, k) => R(n + at[k])))
      const steps = Math.round(reach / 7)
      const parts = [
        { shape: 'outline', flat: true, outline: [...arc(far, -reach, reach, steps), ...arc(r - 0.05, reach, -reach, steps)], thick: 0.14, at: [0, 0, R(level - 0.16)], surface: wood },
        { shape: 'tube', path: arc(far - 0.08, -reach, reach, Math.round(reach / 12)).map((p) => [...p, R(level + 0.92)]), thick: 0.09, surface: wood },
      ]
      const posts = Math.round(reach / 9)
      for (const [x, y] of arc(far - 0.08, -reach, reach, posts)) parts.push({ shape: 'box', size: [0.07, 0.07, 0.94], at: [x, y, R(level - 0.03)], surface: wood })
      const brackets = isInn ? [-128, -64, 0, 64, 128] : [-42, 42]
      for (const a of brackets.filter((one) => one)) {
        const [p, q] = [out(turn + a, r - 0.1), out(turn + a, far - 0.15)]
        parts.push({ shape: 'tube', path: [[p[0] + at[0], p[1] + at[1], level - 1], [q[0] + at[0], q[1] + at[1], level - 0.14]].map((n) => n.map(R)), thick: 0.13, surface: wood })
      }
      add('balcony', 'balcony', parts)
    }
    if (!use && dice.chance('lantern', 0.6)) lantern(at, turn + 33, r + 0.02, plinth + 1.35)
    return low
  }

  if (kind === 'toadstool' || kind === 'inn') {
    const two = !use && (kind === 'inn' || (set.storeys === 'mixed' ? dice.chance('two', isSquare ? 0.55 : 0.3) : set.storeys === 'two'))
    const skin = kind === 'inn' ? 'round' : dice.pick('skin', ['round', 'round', 'bell', 'bun', 'hat'])
    // The tavern needs a clear five by six in the middle, even at the corners.
    const r = use ? Math.min(cover * 0.46, use === 'tavern' ? 4.32 : 3.4)
      : kind === 'inn' ? 3.45 : clamp(cover * dice.between('stout', 0.32, 0.36), two ? 3.05 : 2.8, 3.3)
    const high = cover * { round: 0.36, bell: 0.56, bun: 0.37, hat: 0.6 }[skin] * dice.between('high', 0.9, 1.1)
    const isBright = [...RED, ...BRIGHT].includes(cap) || !!own(set.roof)
    const dotted = set.dots === 'many' || (set.dots === 'mixed' && (kind === 'inn' || (isBright && dice.chance('dotted', 0.9))))
    const low = toadstool({ r, storeys: two ? 2 : 1, first: use ? 3.55 : two ? 2.45 : dice.between('first', 2.5, 2.8), upper: 2.3, wide: cover, skin, high, dotted })
    if (kind === 'inn') {
      // A second one grows out of its cap, with a light in it: one sees the inn from everywhere.
      const z = low + high * 0.93
      const [x, y] = middle
      add('lookout', 'toadstool on the cap', [
        { shape: 'turned', size: [2, 2, 1.7], profile: [[1, 0], [0.84, 0.16], [0.78, 0.5], [0.74, 1]], at: [x, y, R(z)], surface: `plaster:${stem}` },
        ...capParts([x, y], { skin: SKINS.bell, wide: 4, high: 2.5, wall: 0.72, top: z + 1.7, drop: 0.4, lean: [dice.between('top-x', -4, 4), 5], color: cap, dots: set.dots === 'none' ? [] : dotsFor(dice, 'top-dots', 8, 4), pale }),
        board(middle, turn, 0.76, -0.1, 0.1, circle(0, z + 0.95, 0.44), wood, [circle(0, z + 0.95, 0.3)]),
        board(middle, turn, 0.76, -0.05, 0.03, circle(0, z + 0.95, 0.32), '#ffd98a'),
      ])
      const [a, b] = out(turn - 36, r + 0.75)
      const [c, d] = out(turn - 36, r + 0.35)
      const sign = 2.62
      add('sign', 'sign of the inn', [
        { shape: 'box', size: [0.09, 0.95, 0.09], at: [R(x + c), R(y + d), sign], rotate: R(turn - 36), surface: wood },
        { shape: 'outline', outline: circle(0, 0, 0.36), thick: 0.07, at: [R(x + a), R(y + b), sign - 0.42], rotate: R(turn + 54), surface: own(set.accent) || '#e0a030' },
        { shape: 'turned', size: [0.42, 0.14, 0.2], profile: [[0.98, 0], [1, 0.1], [0.7, 0.75], [0, 1]], at: [R(x + a), R(y + b), sign - 0.42], rotate: R(turn + 54), surface: cap },
        { shape: 'box', size: [0.12, 0.12, 0.18], at: [R(x + a), R(y + b), sign - 0.6], rotate: R(turn + 54), surface: cream },
      ])
    }
  }

  // The three others are one storey, as wide as three steps each way.
  const at = middle
  const r = 2.95
  const high = 2.55
  const top = plinth + high
  const holes = [doorHole('front-door', turn), windowHole('window-1', 45, 0.42, 0.85), windowHole('window-2', 313, 0.42, 0.85), straight(90), windowHole('window-3', 135, 0.36, 0.95), straight(180), straight(270)]

  if (kind === 'pumpkin') {
    const skin = own(set.roof) || dice.pick('pumpkin', ['#df7a25', '#d9691f', '#e59433', '#c9b06a', '#e0852a'])
    // Its flesh is thick: what is swollen outside stays out of the room.
    const flesh = 0.6
    const big = 0.3
    const r = 2.95 + big
    const ways = [doorHole('front-door', turn), ...[90, 270].map((angle, i) => ({ ...windowHole(`window-${i + 1}`, angle, 0.42, 0.85), side: LONG })), straight(180)]
    storey('ground-floor', at, r, flesh, plinth, high, skin, ways, LIVING)
    lid(at, r - 0.4, top)
    const tall = dice.between('tall', 4, 4.5)
    // From the ground up: how far out and in a rib reaches, and how wide it is.
    const below = [[-0.15, 2.7, 2.35, 0.9], [0.3, 3.12, 2.3, 1.5], [0.95, 3.42, 2.3, 1.86], [1.75, 3.52, 2.3, 1.98]]
    const over = [[2.28, 2.95, 2.4, 0.7], [2.42, 3.24, 2.35, 1.4]]
    const above = [[top + 0.02, 3.34, 2.35, 1.9], [top + 0.1, 3.3, 0.3, 1.88], [3.4, 2.98, 0.2, 1.7], [tall - 0.42, 2.3, 0.15, 1.3], [tall - 0.1, 1.55, 0.2, 0.82], [tall, 1.1, 0.6, 0.25]]
    const count = 12
    const parts = Array.from({ length: count }, (_, i) => {
      const isOpen = [0, 3, 9].includes(i)
      const beside = { 1: 5, 11: -5 }[i]
      const sections = [...(isOpen ? over : below), ...above].map(([z, o, n, w]) => [R(z), R(beside && z < top ? w * 0.84 : w), R(o - n + (z > top + 0.05 ? big : 0)), 0, R(-(o + n) / 2 - (z > top + 0.05 ? big / 2 : big))])
      return { name: `rib-${i}`, shape: 'body', sharp: true, sections, at: [at[0], at[1], 0], rotate: R(i ? (360 / count) * i + (beside ?? 0) : turn), surface: skin }
    })
    // Under them, where two ribs leave a gap over the door.
    parts.push({ name: 'flesh', shape: 'turned', size: [6.3, 6.3, 0.6], profile: [[0.88, 0.05], [1, 0], [0.99, 0.2], [0.88, 0.7], [0.76, 1], [0.74, 0.9]], at: [at[0], at[1], R(top - 0.03)], surface: skin })
    add('cap', 'pumpkin', parts)
    const h = tall - 0.12
    const [a, b] = out(dice.between('stalk', 0, 360), 0.7)
    add('stalk', 'stalk', [
      { shape: 'tube', path: [[at[0], at[1], h - 0.4], [at[0] + a * 0.1, at[1] + b * 0.1, h + 0.55], [at[0] + a, at[1] + b, h + 1.15]].map((p) => p.map(R)), thick: 0.75, top: 0.55, surface: '#6d7f3a' },
      { shape: 'tube', path: [[at[0] + b * 0.4, at[1] - a * 0.4, h], [at[0] + b * 1.9, at[1] - a * 1.9, h + 0.35], [at[0] + b * 2.6, at[1] - a * 2.6, h - 0.35], [at[0] + b * 3.6, at[1] - a * 3.6, h - 0.6]].map((p) => p.map(R)), thick: 0.11, top: 0.4, surface: '#7f9444' },
      { shape: 'sphere', size: [1.5, 1.2, 0.16], at: [R(at[0] + b * 2), R(at[1] - a * 2), R(h + 0.28)], rotate: [12, 8, 30], surface: '#66803a' },
    ])
    chimney(at, turn + 128, 1.7, 3.4, 5.1, 0.3)
  }

  if (kind === 'stump') {
    const bark = `bark:${own(set.wood) || dice.pick('bark', ['#8d7965', '#7a6450', '#96836b'])}`
    storey('ground-floor', at, r, thick, plinth, high, bark, holes, LIVING)
    lid(at, r, top)
    const rim = dice.between('rim', 0.55, 1.1)
    const size = 2 * r + 0.2
    const parts = [
      // Broken off: the bark stands higher on one side.
      { shape: 'turned', size: [R(size), R(size), R(rim + 0.3)], profile: [[0.9, 0.3], [0.955, 0], [0.985, 0.06], [0.975, 0.5], [1, 0.86], [0.95, 1], [0.87, 0.93], [0.85, 0.72], [0, 0.72]], at: [at[0], at[1], R(top - 0.2)], surface: bark },
      { shape: 'cylinder', size: [R(size * 0.85), R(size * 0.85), 0.05], at: [at[0], at[1], R(top - 0.2 + (rim + 0.3) * 0.72)], surface: '#d9b787' },
      ...[0.62, 0.36, 0.14].map((share, i) => ({ shape: 'cylinder', size: [R(size * share), R(size * share), 0.02 + i * 0.012], at: [at[0], at[1], R(top - 0.17 + (rim + 0.3) * 0.72 + 0.02)], surface: i % 2 ? '#d9b787' : '#c49a66' })),
    ]
    // Roots between the openings.
    for (const [i, a] of [30, 70, 112, 160, 205, 250, 290, 332].entries()) {
      const angle = a + dice.between(`root-${i}`, -3, 3)
      const far = dice.between(`root-far-${i}`, 0.8, 1.35)
      const path = [[r + 0.06, 1.75], [r + 0.2, 0.75], [r + 0.3 + far * 0.6, 0.24], [r + 0.3 + far, -0.05]].map(([d, z], k) => [...out(angle + k * dice.between(`root-bend-${i}`, -3, 3), d).map((n, j) => R(n + at[j])), z])
      parts.push({ shape: 'tube', path, thick: 0.62, top: 0.45, surface: bark })
    }
    add('cap', 'top of the stump', parts)
    const deck = top - 0.17 + (rim + 0.3) * 0.72
    // A young toadstool on top is the attic, with a light in it.
    const [tx, ty] = out(turn + dice.between('young', -40, 40), 0.5).map((n, i) => R(n + at[i]))
    const young = dice.between('young-high', 1.3, 1.9)
    add('young', 'toadstool on the stump', [
      { shape: 'turned', size: [1.7, 1.7, R(young)], profile: [[1, 0], [0.86, 0.12], [0.76, 0.5], [0.72, 1]], at: [tx, ty, R(deck)], surface: `plaster:${stem}` },
      ...capParts([tx, ty], { skin: SKINS[dice.pick('young-skin', ['round', 'bell', 'hat'])], wide: 3.9, high: dice.between('young-cap', 1.5, 2.2), wall: 0.62, top: deck + young, drop: 0.35, lean: [dice.between('lean-x', -6, 6), dice.between('lean-y', -6, 6)], color: cap, dots: set.dots === 'none' ? [] : dotsFor(dice, 'dots', 8, 3.9), pale }),
      board([tx, ty], turn, 0.62, -0.1, 0.1, circle(0, deck + young * 0.55, 0.36), wood, [circle(0, deck + young * 0.55, 0.24)]),
      board([tx, ty], turn, 0.62, -0.05, 0.03, circle(0, deck + young * 0.55, 0.26), '#ffd98a'),
    ])
    chimney(at, turn + 150, 1.9, deck - 0.2, deck + 1.9, 0.3)
    // One twig is still green.
    const twig = dice.pick('twig', [72, -72])
    const tip = [out(twig, r - 0.1), out(twig, r + 0.75), out(twig + 6, r + 1.05)].map((p) => p.map((n, i) => n + at[i]))
    add('twig', 'green twig', [
      { shape: 'tube', path: [[...tip[0], top - 0.35], [...tip[1], top + 0.1], [...tip[2], top + 1]].map((p) => p.map(R)), thick: 0.3, top: 0.4, surface: bark },
      { shape: 'sphere', size: [1.15, 1.05, 0.9], at: [...tip[2].map(R), R(top + 0.75)], surface: '#6f9a45' },
      { shape: 'sphere', size: [0.8, 0.8, 0.65], at: [R(tip[1][0]), R(tip[1][1]), R(top + 0.35)], surface: '#7fa850' },
    ])
  }

  if (kind === 'acorn') {
    const nut = dice.pick('nut', ['#b98444', '#a9743a', '#c2954f', '#9c6b35'])
    const cup = `rooftiles:${own(set.wood) || dice.pick('cup', ['#8a6a45', '#7a5a3a', '#96784f'])}`
    storey('ground-floor', at, r - 0.15, thick, plinth, high, nut, holes, LIVING)
    lid(at, r - 0.15, top)
    const wide = 2 * r + 1.15
    const tall = dice.between('tall', 2.3, 2.9)
    const lean = [dice.between('lean-x', -5, 5), dice.between('lean-y', -5, 5)]
    const near = (r - 0.3) * 2 / wide
    add('cap', 'cup of the acorn', [
      { shape: 'turned', size: [R(wide), R(wide), R(tall)], profile: [[R(near), 0.21], [0.93, 0], [0.985, 0.03], [1, 0.12], [0.985, 0.26], [0.92, 0.47], [0.79, 0.68], [0.6, 0.85], [0.36, 0.95], [0.14, 0.985], [0, 1]], at: [at[0], at[1], R(top - 0.35)], rotate: [R(lean[0]), R(lean[1]), 0], surface: cup },
      { shape: 'tube', path: [[at[0], at[1], top + tall - 0.6], [at[0] + 0.05, at[1], top + tall], [at[0] + 0.55 * (lean[1] > 0 ? 1 : -1), at[1] + 0.1, top + tall + 0.6]].map((p) => p.map(R)), thick: 0.42, top: 0.75, surface: cup },
    ])
    foot(at, r - 0.15, nut)
    chimney(at, turn - 125, 1.9, top + tall * 0.4, top + tall + 0.5, 0.35)
  }
  if (kind !== 'toadstool' && kind !== 'inn' && dice.chance('lantern', 0.6)) lantern(at, turn + 34, r, plinth + 1.35)

  // ---------- around it ----------
  // Young toadstools where the plot has room beside the house.
  const free = [[0.9, P - 1.2], [W - 0.9, P - 1.2], [0.8, 0.9], [W - 0.8, 0.9]].filter(([x, y]) => Math.sqrt((x - middle[0]) ** 2 + (y - middle[1]) ** 2) > cover / 2 + 0.35)
  for (const [i, [x, y]] of free.entries()) {
    if (!dice.chance(`young-${i}`, 0.6)) continue
    const parts = []
    for (const [k, [dx, dy, size]] of [[0, 0, 1], [0.5, 0.35, 0.6], [-0.35, 0.45, 0.45]].entries()) {
      const tall = size * dice.between(`young-tall-${i}-${k}`, 0.7, 1.05)
      parts.push({ shape: 'cylinder', size: [R(size * 0.3), R(size * 0.3), R(tall)], top: 0.7, at: [R(dx), R(dy), 0], surface: cream })
      parts.push({ shape: 'turned', size: [R(size), R(size), R(size * 0.5)], profile: [[0.3, 0.2], ...SKINS.round.filter((_, n) => n % 2 === 0), [0, 1]], at: [R(dx), R(dy), R(tall - size * 0.1)], surface: cap })
    }
    objects.push({ id: `young-${i}`, type: 'custom', name: 'young toadstools', position: [R(clamp(x, 0.9, W - 0.9)), R(clamp(y, 0.7, P - 0.9))], rotation: 0, parts })
  }

  return {
    version: 1,
    name: `Toadstool ${kind} ${plot.id}`,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, R(W), R(P)], zones },
    materials: {},
    floors,
    roofs,
    objects: [{ id: 'frames', type: 'custom', name: 'round frames', position: [0, 0], rotation: 0, parts: frames }, ...objects],
  }
}
