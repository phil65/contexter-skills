import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A town of clay in the desert.
// Cubes with thick walls that go up in steps, flat roofs one lives on, with a soft wall around them and stairs or a ladder up to them,
// beam ends that stick out, small deep windows, bright doors, white or blue domes, sails for shade, and towers that catch the wind.

export const meta = {
  about: 'A town of clay in the desert: cubes that go up in steps, flat roofs one lives on, domes and wind towers',
  roles: ['house', 'tower'],
  tags: ['arabic', 'desert', 'clay', 'village'],
} as const

const R = (n) => Math.round(n * 1000) / 1000
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const RAD = Math.PI / 180

export const hears = ['use']
export const room = { wide: [11, 14.5], deep: 17 }
export const ground = 'desert'
// An oasis.
export const water = 'lake'
export const outside = { square: 'well', gardens: 'open', avenue: 'palm', fields: false }

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'steps', 'courts', 'domes', 'towers'], default: 'mixed',
    description: 'Cubes that go up in steps, a house behind a yard, one under domes, or one with a tall tower',
  },
  domes: {
    type: 'string', enum: ['none', 'mixed', 'many'], default: 'mixed',
    description: 'Domes on the roofs',
  },
  sails: {
    type: 'boolean', default: true,
    description: 'Cloth for shade over yards and roofs, in the color of the doors',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow', 'red'] }, { format: 'color' }], default: 'mixed',
    description: 'The clay of the walls; mixed: every house a little different',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed', 'clay', 'blue'] }, { format: 'color' }], default: 'mixed',
    description: 'The domes and the tops of the towers; mixed: white, clay or blue',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Beam ends, ladders and poles',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Doors and sails',
  },
} as const

const CLAY = {
  mixed: ['#d8ad7c', '#cd9a6b', '#dfbb8d', '#c78d62', '#e5c8a0', '#d2a47a', '#d9b48f'],
  white: ['#f1e8d6', '#ece1cb', '#f4ede0'],
  yellow: ['#e3bd73', '#dcb062', '#e9c984'],
  red: ['#bd7450', '#b06848', '#c98260'],
}
const DOMES = { mixed: ['#f2ead9', '#f2ead9', '#e3c49a', '#3f8fa3', '#3a77a8'], clay: ['#dcb384', '#cf9f6f', '#c58d62'], blue: ['#3f8fa3', '#3a77a8', '#4aa39a'] }
/** A color that is set; nothing for a word, which the dice are for. */
const own = (value) => (value[0] === '#' ? value : '')

/** Halves of a pair that mirror each other become one part. */
const pair = (part) => ({ ...part, mirror: 'x' })
const box = (u, v, z, w, d, h, surface, more = {}) => ({ shape: 'box', size: [w, d, h].map(R), at: [u, v, z].map(R), surface, ...more })
/** Something flat that stands in front of a side: from `v0` to `v1`, less is further out. */
const board = (outline, v0, v1, surface, holes = undefined) => ({
  shape: 'outline', outline: outline.map((p) => p.map(R)), ...(holes?.length && { holes: holes.map((h) => h.map((p) => p.map(R))) }),
  thick: R(v1 - v0), at: [0, R((v0 + v1) / 2), 0], surface,
})
/** An opening with a round head. */
const arch = (u, z, w, h, m = 0, count = 8) => [
  [u - w / 2 - m, z - m], [u + w / 2 + m, z - m],
  ...Array.from({ length: count + 1 }, (_, i) => {
    const a = (i / count) * Math.PI
    return [u + Math.cos(a) * (w / 2 + m), z + h - w / 2 + Math.sin(a) * (w / 2 + m)]
  }),
]

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const { wide: W, deep: P } = plot
  const isNear = (side) => plot.edges[side] === 'neighbour'
  const isSquare = plot.at === 'square'
  const isFort = !plot.use && plot.id === 'square-1'

  // ---------- colors ----------
  const clay = CLAY[set.walls] ? dice.pick('walls', CLAY[set.walls]) : set.walls
  const wall = `plaster:${clay}`
  const wood = `wood:${own(set.wood) || dice.pick('wood', ['#7a5232', '#6a4529', '#8b6340'])}`
  const bright = own(set.accent) || dice.pick('accent', ['#2f8f96', '#2b6fa3', '#b4472f', '#d08a2a', '#3d7f58', '#8a3f5e'])
  const door = `wood:${bright}`
  const dome = DOMES[set.roof] ? dice.pick('roof', DOMES[set.roof]) : set.roof
  const pale = `plaster:${dice.pick('pale', ['#f3e8d2', '#eee0c4', '#f3e8d2', '#e9d3ae'])}`
  const cloth = own(set.accent) || dice.pick('cloth', ['#c9573a', '#e0a23c', '#2f8f96', '#efe2c6', '#b8485c'])
  const pot = '#b5683f'
  const dark = '#40332a'

  const kind = use ? 'domes' : isFort ? 'fort' : set.houses === 'mixed' ? dice.pick('kind', ['steps', 'steps', 'courts', 'domes', 'towers', ...(isSquare ? ['steps'] : [])]) : { steps: 'steps', courts: 'courts', domes: 'domes', towers: 'towers' }[set.houses]
  const hasArches = isFort || kind === 'domes' || dice.chance('arches', 0.35)
  const T = 0.42
  /** Where there is more room: outside stairs, the lower part and the sail go there. */
  const free = isNear('left') && !isNear('right') ? 1 : isNear('right') && !isNear('left') ? -1 : dice.pick('free', [-1, 1])

  const floors = []
  const roofs = []
  const objects = []
  const add = (id, name, parts, position = [0, 0], rotation = 0) => parts.length && objects.push({ id, type: 'custom', name, position: position.map(R), rotation, parts })
  let count = 0

  // ---------- cubes ----------
  /** A side of a cube seen from outside: `u` goes to the right from its middle, `v` into the house. */
  const sideOf = ([x0, y0, x1, y1], side) =>
    ({
      south: { at: [(x0 + x1) / 2, y0], turn: 0, long: x1 - x0 },
      east: { at: [x1, (y0 + y1) / 2], turn: 90, long: y1 - y0 },
      north: { at: [(x0 + x1) / 2, y1], turn: 180, long: x1 - x0 },
      west: { at: [x0, (y0 + y1) / 2], turn: 270, long: y1 - y0 },
    })[side]
  const SIDES = ['south', 'east', 'north', 'west']
  const LEFT = { south: null, east: 'right', north: null, west: 'left' }
  const isOpen = (side) => !LEFT[side] || !isNear(LEFT[side])

  /** One storey: its walls and what is on them. */
  function cube(id, name, rect, level, high) {
    const h = T / 2
    const [a, b, c, d] = [rect[0] + h, rect[1] + h, rect[2] - h, rect[3] - h].map(R)
    const corners = [[a, b], [c, b], [c, d], [a, d]]
    const walls = corners.map((from, i) => ({ id: `${id}-${SIDES[i]}`, from, to: corners[(i + 1) % 4], thickness: T, exterior: true, surface: wall, openings: [] }))
    floors.push({ id, name, elevation: R(level), height: R(high), walls, rooms: [{ id: `${id}-room`, name, outline: corners, floor: 'tiles:#c99a72', walls: 'plaster:#f1e4cd' }] })
    const parts = { south: [], east: [], north: [], west: [] }
    const put = (side, u, opening) => {
      const { long } = sideOf(rect, side)
      walls[SIDES.indexOf(side)].openings.push({ id: `${opening.type}-${++count}`, at: R(u + long / 2 - h), ...opening })
    }
    return {
      rect, level, high, parts,
      window(side, u, { w = 0.72, tall = 0.95, sill = 1, isPlain = false } = {}) {
        if (!isOpen(side)) return
        const isRound = hasArches
        put(side, u, { type: 'window', width: w, height: tall, sill, surface: wood, panes: 2 })
        const z = level + sill
        if (isRound) parts[side].push(board(arch(u, z, w, tall, 0.13), -0.07, 0.02, pale, [arch(u, z, w - 0.04, tall - 0.02)]))
        else if (!isPlain) parts[side].push(box(u, -0.06, z + tall, w + 0.36, 0.26, 0.16, wood))
      },
      door(side, u, { id = undefined, w = 1.05, tall = 2.1 } = {}) {
        put(side, u, { ...(id && { id }), type: 'door', width: w, height: tall, sill: 0, surface: door })
        parts[side].push(board([[u - w / 2 - 0.24, level], [u - w / 2 + 0.03, level], ...arch(u, level, w - 0.06, tall - 0.02).slice(2).reverse(), [u + w / 2 - 0.03, level], [u + w / 2 + 0.24, level], [u + w / 2 + 0.24, level + tall + 0.24], [u - w / 2 - 0.24, level + tall + 0.24]], -0.09, 0.02, pale))
      },
      /** Ends of the beams of the roof. */
      beams(side, z, howMany = undefined, reach = 0.36) {
        const { long } = sideOf(rect, side)
        const n = Math.floor((howMany ?? Math.round(long / 1.15)) / 2)
        for (let i = 0; i < n; i++) parts[side].push(pair({ shape: 'cylinder', size: [0.16, 0.16, R(reach + 0.1)], at: [R(((i + 0.5) / n) * (long / 2 - 0.35)), R(-reach), R(z)], rotate: [-90, 0, 0], surface: wood }))
      },
      done() {
        for (const side of SIDES) {
          const { at, turn } = sideOf(rect, side)
          add(`${id}-${side}-trim`, `trim of the ${side} side`, parts[side], at, turn)
        }
      },
    }
  }

  const soft = dice.between('soft', 0.12, 0.4)
  const isPointed = isFort || dice.chance('pointed', 0.3)
  /**
   * A flat roof with a wall around it, softly higher at its corners. `sides`: where there is one.
   * `gaps`: from where to where along a side it is open, for stairs.
   */
  function terrace(id, rect, z, { sides = SIDES, up = 0.55, gaps = {} } = {}) {
    roofs.push({ id, type: 'flat', rect: rect.map(R), eaves: R(z), pitch: 0, thickness: 0.24, overhang: 0, surface: `plaster:${clay}`, items: [] })
    const top = z + 0.24
    for (const side of sides) {
      const { at, turn, long } = sideOf(rect, side)
      const isLong = side === 'south' || side === 'north'
      // Those at the sides end where the front and the back one begin.
      const cut = (end) => (isLong ? -0.03 : sides.includes(end) ? 0.31 : 0)
      const [l, r] = side === 'east' ? [cut('south'), cut('north')] : side === 'west' ? [cut('north'), cut('south')] : [cut(), cut()]
      const [a, b] = [-long / 2 + l, long / 2 - r]
      const [low, high] = [top + up, top + up + soft]
      const gap = gaps[side]
      const line = !isLong ? [[b, low], [a, low]]
        : isPointed ? [[b, high + 0.15], [b - 0.3, high + 0.15], [b - 0.3, high - 0.08], [b - 0.62, high - 0.08], [b - 0.62, low], [a + 0.62, low], [a + 0.62, high - 0.08], [a + 0.3, high - 0.08], [a + 0.3, high + 0.15], [a, high + 0.15]]
          : [[b, high], [b - 0.3, high - 0.02], [b - 0.75, low + soft * 0.35], [b - 1.3, low], [a + 1.3, low], [a + 0.75, low + soft * 0.35], [a + 0.3, high - 0.02], [a, high]]
      if (gap) {
        const at = line.findIndex(([u]) => u < gap[1])
        const last = line.findLastIndex(([u]) => u > gap[0])
        line.splice(at, last - at + 1, [gap[1], low], [gap[1], top + 0.02], [gap[0], top + 0.02], [gap[0], low])
      }
      add(`${id}-${side}`, 'wall around the roof', [board([[a, z - 0.02], [b, z - 0.02], ...line], -0.03, 0.28, wall)], at, turn)
    }
  }

  const domeTall = dice.between('dome-tall', 0.52, 0.72)
  /** A dome on a low drum. */
  const domeAt = (id, [x, y], r, z, { drum = 0.3, tall = domeTall } = {}) =>
    add(id, 'dome', [
      { shape: 'cylinder', size: [R(2 * r + 0.24), R(2 * r + 0.24), R(drum)], at: [0, 0, 0], surface: wall },
      { shape: 'turned', size: [R(2 * r), R(2 * r), R(r * 2 * tall)], profile: [[1, 0], [0.995, 0.12], [0.95, 0.3], [0.85, 0.5], [0.7, 0.68], [0.5, 0.83], [0.28, 0.93], [0.1, 0.985], [0, 1]], at: [0, 0, R(drum)], surface: dome },
      { shape: 'turned', size: [0.22, 0.22, 0.7], profile: [[0.4, 0], [1, 0.2], [0.4, 0.42], [0.6, 0.56], [0.16, 0.72], [0, 1]], at: [0, 0, R(drum + r * 2 * tall - 0.03)], surface: '#c79a3c' },
    ].map((part) => ({ ...part, at: [part.at[0], part.at[1], R(part.at[2] + z)] })), [x, y])

  /** A tower with slots at its top through which the wind goes down into the house. */
  const windTower = (id, [x, y], z, tall, wide = 1.5) => {
    const slots = [-1, 0, 1].map((i) => [[i * 0.38 - 0.12, z + tall - 1.35], [i * 0.38 + 0.12, z + tall - 1.35], [i * 0.38 + 0.12, z + tall - 0.3], [i * 0.38 - 0.12, z + tall - 0.3]].map(([u, h]) => [u * (wide / 1.5), h]))
    const face = [[-wide / 2, z], [wide / 2, z], [wide / 2, z + tall], [-wide / 2, z + tall]]
    const sideways = (part, turn) => {
      const v = part.at[1]
      return { ...part, at: [R(-Math.sin(turn * RAD) * v), R(Math.cos(turn * RAD) * v), 0], rotate: turn }
    }
    const thick = 0.14
    add(id, 'wind tower', [
      box(0, 0, z, wide - 0.2, wide - 0.2, tall, dark),
      ...[0, 180].map((turn) => sideways(board(face, -wide / 2, -wide / 2 + thick, wall, slots), turn)),
      ...[90, 270].map((turn) => sideways(board(face.map(([u, h]) => [u * (1 - (2 * thick) / wide), h]), -wide / 2, -wide / 2 + thick, wall, slots), turn)),
      box(0, 0, z + tall, wide + 0.2, wide + 0.2, 0.16, dome),
      { shape: 'cylinder', size: [0.11, 0.11, R(wide + 0.9)], at: [R(-wide / 2 - 0.45), 0.35, R(z + tall - 1.6)], rotate: [0, 90, 0], surface: wood },
      { shape: 'cylinder', size: [0.11, 0.11, R(wide + 0.9)], at: [R(-wide / 2 - 0.45), -0.35, R(z + tall - 1.6)], rotate: [0, 90, 0], surface: wood },
    ], [x, y])
  }

  /** Solid stairs along a side, up to a height. `x`: where they begin, `to`: the way they go. */
  const stairs = (id, [x, y], turn, to, high) => {
    const n = Math.round(high / 0.2)
    const step = 0.27
    const line = [[0, 0]]
    for (let i = 0; i < n; i++) line.push([i * step * to, (high * (i + 1)) / n], [(i + 1) * step * to, (high * (i + 1)) / n])
    line.push([(n * step + 0.65) * to, high], [(n * step + 0.65) * to, 0])
    add(id, 'stairs to the roof', [board(line, -0.5, 0.5, wall)], [x, y], turn)
    return n * step + 0.65
  }
  /** A ladder that leans at a wall. */
  const ladder = (id, at, turn, high) => {
    const long = high + 0.95
    const holes = Array.from({ length: Math.floor(long / 0.33) }, (_, i) => [[-0.17, i * 0.33 + 0.1], [0.17, i * 0.33 + 0.1], [0.17, i * 0.33 + 0.36], [-0.17, i * 0.33 + 0.36]])
    const last = holes.length * 0.33 + 0.1
    add(id, 'ladder', [{ ...board([[-0.24, 0], [0.24, 0], [0.24, last + 0.1], [-0.24, last + 0.1]], -0.03, 0.03, wood, holes), at: [0, -0.85, 0], rotate: [-15, 0, 0] }], at, turn)
  }
  /** Cloth between four points, sagging at its edges; poles where it has nothing else to hang on. */
  const sail = (id, [x, y], [w, d], [z0, z1], poles, ground) => {
    const tilt = Math.atan2(z1 - z0, d) / RAD
    const long = Math.sqrt(d * d + (z1 - z0) ** 2)
    const edge = (p, q, by) => [p, [(p[0] * 3 + q[0]) / 4 + by[0] * 0.75, (p[1] * 3 + q[1]) / 4 + by[1] * 0.75], [(p[0] + q[0]) / 2 + by[0], (p[1] + q[1]) / 2 + by[1]], [(p[0] + q[0] * 3) / 4 + by[0] * 0.75, (p[1] + q[1] * 3) / 4 + by[1] * 0.75]]
    const [a, b, c, e] = [[-w / 2, 0], [w / 2, 0], [w / 2, long], [-w / 2, long]]
    const s = 0.32
    const outline = [...edge(a, b, [0, s]), ...edge(b, c, [-s, 0]), ...edge(c, e, [0, -s]), ...edge(e, a, [s, 0])].map((p) => p.map(R))
    add(id, 'sail for shade', [
      { shape: 'outline', flat: true, outline, thick: 0.03, at: [0, R(-d / 2), R(z0)], rotate: [R(tilt), 0, 0], surface: `fabric:${cloth}` },
      ...poles.map(([u, v]) => {
        const z = v < 0 ? z0 : z1
        return { shape: 'cylinder', size: [0.1, 0.1, R(z + 0.12 - ground)], at: [R(u * (w / 2 + 0.03)), R(v * (d / 2 + 0.03)), R(ground)], surface: wood }
      }),
    ], [x, y])
  }
  const jar = (x, y, z, size) => ({ shape: 'turned', size: [R(size * 0.72), R(size * 0.72), R(size)], profile: [[0.5, 0], [0.92, 0.3], [1, 0.52], [0.72, 0.8], [0.48, 0.88], [0.62, 1], [0.44, 0.98]], at: [R(x), R(y), R(z)], surface: pot })

  const level = 0.18
  const mid = W / 2
  const domesOf = (share) => set.domes === 'many' || (set.domes === 'mixed' && dice.chance('dome', share))
  const y0 = 1.65 + dice.between('front', 0, 0.35)

  // ---------- cubes in steps ----------
  if (kind === 'steps') {
    const wide = Math.min(W - 1.2, dice.between('wide', 8.6, 10.6))
    const deep = dice.between('deep', 8.4, 9.8)
    const shift = (W - wide) * 0.5
    const G = [shift, y0, shift + wide, y0 + deep]
    const high = 2.7
    const low = cube('ground-floor', 'Ground floor', G, level, high)
    const up = level + high + 0.25
    // The upper one takes the back, or one side.
    const isBack = dice.chance('back', 0.5)
    const part = dice.between('part', 0.52, 0.64)
    const U = isBack ? [G[0], G[1] + deep * (1 - part), G[2], G[3]] : free > 0 ? [G[0], G[1], G[0] + wide * part, G[3]] : [G[2] - wide * part, G[1], G[2], G[3]]
    const F = isBack ? [G[0], G[1], G[2], U[1]] : free > 0 ? [U[2], G[1], G[2], G[3]] : [G[0], G[1], U[0], G[3]]
    const tall = 2.55
    const high2 = cube('upper-floor', 'Upper floor', U, up, tall)
    const flat = level + high + 0.01
    // Stairs along the front up to the terrace, the door beside them.
    const rise = flat + 0.24
    const hasStairs = dice.chance('stairs', 0.7)
    const n = Math.round(rise / 0.2)
    const run = n * 0.27 + 0.65
    const begin = free > 0 ? (isBack ? G[2] - 0.2 : G[2] + 0.1) : isBack ? G[0] + 0.2 : G[0] - 0.1
    const to = -free
    const gapAt = begin + to * (run - 0.45) - (F[0] + F[2]) / 2
    const reaches = begin + to * (run - 0.95) > F[0] + 0.15 && begin + to * (run - 0.95) < F[2] - 0.15 && begin + to * run > F[0] + 0.1 && begin + to * run < F[2] - 0.1
    const doorAt = hasStairs && reaches ? -free * (wide / 2 - 1.3) : dice.between('door', -0.18, 0.18) * wide
    low.door('south', doorAt, { id: 'front-door' })
    if (hasStairs && reaches) stairs('outside-stairs', [begin, G[1] - 0.52], 0, to, rise)
    else {
      ladder('ladder', [(F[0] + F[2]) / 2 + (isBack ? free * wide * 0.32 : 0), G[1]], 0, rise + 0.3)
      for (const s of [-1, 1]) if (Math.abs(s * wide * 0.32 - doorAt) > 1.5 && s !== free) low.window('south', s * wide * 0.32)
    }
    for (const s of [-0.26, 0.24]) low.window('north', s * wide, { isPlain: true })
    for (const side of ['east', 'west']) for (const s of [-0.24, 0.24]) low.window(side, s * deep)
    const sides = isBack ? ['south', 'east', 'west'] : free > 0 ? ['south', 'east', 'north'] : ['south', 'west', 'north']
    terrace('terrace', F, flat, { sides, ...(hasStairs && reaches && { gaps: { south: [gapAt - 0.45, gapAt + 0.45] } }) })
    terrace('top', U, up + tall)
    low.beams('south', level + high - 0.32)
    const inner = isBack ? 'south' : free > 0 ? 'east' : 'west'
    const span = isBack ? wide : deep
    const exit = isBack ? -free * span * 0.2 : (free > 0 ? -1 : 1) * span * 0.12
    high2.door(inner, exit, { w: 0.95, tall: 2 })
    // Always open: it looks out over its own terrace.
    if (isOpen(inner)) high2.window(inner, exit + (exit > 0 ? -1 : 1) * span * 0.4, { sill: 0.95 })
    high2.beams(inner, up + tall - 0.32)
    if (isBack) for (const s of [-0.25, 0.25]) high2.window('north', s * wide, { isPlain: true })
    else for (const s of [-0.22, 0.22]) (high2.window('south', s * wide * part), high2.window('north', s * wide * part, { isPlain: true }))
    for (const side of ['east', 'west']) if (side !== inner) high2.window(side, 0)
    low.done()
    high2.done()
    const top = up + tall + 0.24
    const center = [(U[0] + U[2]) / 2, (U[1] + U[3]) / 2]
    if (domesOf(0.35)) domeAt('dome', center, Math.min(U[2] - U[0], U[3] - U[1]) * 0.31, top)
    else if (dice.chance('wind', 0.4)) windTower('wind-tower', [center[0] + (free * (U[2] - U[0])) / -4, center[1] + (U[3] - U[1]) * 0.2], top - 0.02, dice.between('wind-tall', 2.8, 3.6))
    else {
      // The way out onto the roof is a small cube of its own.
      const [x, y] = [center[0] - free * (U[2] - U[0]) * 0.22, center[1] + (U[3] - U[1]) * 0.18]
      add('hut', 'way out onto the roof', [box(0, 0, 0, 2, 2.2, 2.05, wall), box(0, 0, 2.05, 2.24, 2.44, 0.16, pale), board(arch(0, 0.02, 0.8, 1.75), -1.13, -1.05, door)].map((p) => ({ ...p, at: [p.at[0], p.at[1], R(p.at[2] + top - 0.02)] })), [x, y])
    }
    if (set.sails && dice.chance('sail', 0.65)) {
      const [w, d] = [Math.min(F[2] - F[0] - 0.9, 3.6), Math.min(F[3] - F[1] - 0.9, 3)]
      sail('sail', [(F[0] + F[2]) / 2 + (isBack ? free * 0.8 : 0), isBack ? F[3] - d / 2 - 0.05 : F[1] + d / 2 + 0.6], [w, d], [rise + 2, rise + 2.35], isBack ? [[-1, -1], [1, -1]] : [[-1, -1], [1, -1], [1, 1], [-1, 1]], rise - 0.02)
    }
    add('jars', 'jars', [jar(0, 0, 0, 0.85), jar(0.62, 0.12, 0, 0.55)].map((p) => ({ ...p, at: [p.at[0], p.at[1], 0.02] })), [G[0] + wide / 2 + doorAt - free * -1.05, G[1] - 0.45])
  }

  // ---------- a house behind a yard ----------
  if (kind === 'courts') {
    const wide = Math.min(W - 1, dice.between('wide', 9, 11))
    const x0 = (W - wide) / 2
    const yard = dice.between('yard', 3.4, 4.2)
    const front = 0.55
    const deep = Math.min(P - front - yard - 0.6, dice.between('deep', 7.4, 8.4))
    const G = [x0, front + yard, x0 + wide, front + yard + deep]
    const high = 2.85
    const low = cube('ground-floor', 'Ground floor', G, level, high)
    low.door('south', 0, { id: 'front-door' })
    for (const s of [-0.32, 0.32]) low.window('south', s * wide)
    for (const s of [-0.28, 0.02, 0.3]) low.window('north', s * wide, { isPlain: true })
    for (const side of ['east', 'west']) for (const s of [-0.22, 0.22]) low.window(side, s * deep)
    low.beams('south', level + high - 0.32)
    const flat = level + high + 0.01
    const hasUpper = dice.chance('upper', 0.6)
    if (hasUpper) {
      const part = dice.between('part', 0.42, 0.55)
      const U = free > 0 ? [G[0], G[1], G[0] + wide * part, G[3]] : [G[2] - wide * part, G[1], G[2], G[3]]
      const F = free > 0 ? [U[2], G[1], G[2], G[3]] : [G[0], G[1], U[0], G[3]]
      const up = level + high + 0.25
      const upper = cube('upper-floor', 'Upper floor', U, up, 2.5)
      const inner = free > 0 ? 'east' : 'west'
      upper.door(inner, (free > 0 ? -1 : 1) * deep * 0.1, { w: 0.95, tall: 2 })
      for (const s of [-0.22, 0.22]) (upper.window('south', s * wide * part), upper.window('north', s * wide * part, { isPlain: true }))
      upper.window(inner === 'east' ? 'west' : 'east', 0)
      upper.beams('south', up + 2.5 - 0.32)
      upper.done()
      terrace('terrace', F, flat, { sides: free > 0 ? ['south', 'east', 'north'] : ['south', 'west', 'north'] })
      terrace('top', U, up + 2.5)
      if (domesOf(0.5)) domeAt('dome', [(U[0] + U[2]) / 2, (U[1] + U[3]) / 2], Math.min(U[2] - U[0], deep) * 0.32, up + 2.5 + 0.24)
    } else {
      terrace('terrace', G, flat)
      if (domesOf(0.7)) domeAt('dome', [mid - free * wide * 0.22, G[1] + deep / 2], 1.75, flat + 0.24)
      if (dice.chance('wind', 0.6)) windTower('wind-tower', [mid + free * wide * 0.3, G[1] + deep * 0.7], flat + 0.22, 3)
    }
    low.done()
    // The wall of the yard with an arch as a gate.
    const h = 2.05
    const gate = dice.between('gate', -0.2, 0.2) * wide
    const half = wide / 2
    const over = [[half, h + 0.25], [half - 0.5, h + 0.2], [half - 1, h], [gate + 1.35, h], [gate + 1, h + 0.75], [gate - 1, h + 0.75], [gate - 1.35, h], [-half + 1, h], [-half + 0.5, h + 0.2], [-half, h + 0.25]]
    const hole = arch(gate, 0.02, 1.35, 2.25)
    add('yard-wall', 'wall of the yard', [
      board([[-half, 0], [gate - 0.675, 0], ...hole.slice(2).reverse(), [gate + 0.675, 0], [half, 0], ...over], 0, 0.34, wall),
      board([[gate - 0.85, 0], [gate - 0.675, 0], ...hole.slice(2).reverse(), [gate + 0.675, 0], ...arch(gate, 0.02, 1.35, 2.25, 0.18).slice(1)], -0.05, 0.02, pale),
    ], [mid, front])
    for (const s of [-1, 1]) add(`yard-side-${s > 0 ? 'right' : 'left'}`, 'wall of the yard', [box(0, 0, 0, 0.34, yard - 0.32, h, wall)], [mid + s * (half - 0.17), front + 0.33 + (yard - 0.32) / 2])
    if (set.sails) sail('sail', [mid + free * wide * 0.24, G[1] - yard * 0.36 - 0.1], [wide * 0.42, yard * 0.72], [2.35, 2.75], [[-1, -1], [1, -1]], 0)
    add('jars', 'jars', [jar(0, 0, 0.02, 0.95), jar(0.68, 0.18, 0.02, 0.6)], [mid - free * (half - 0.95), G[1] - 0.55])
    add('bench', 'bench of clay', [box(0, 0, 0, 2.2, 0.55, 0.45, wall), box(0, 0, 0.45, 2.1, 0.5, 0.09, `fabric:${cloth}`)], [mid + free * wide * 0.3, G[1] - 0.3])
  }

  // ---------- under domes ----------
  if (kind === 'domes') {
    const wide = Math.min(W - 1.2, dice.between('wide', 9, 10.8))
    const deep = dice.between('deep', 7.8, 9)
    const x0 = (W - wide) / 2
    const G = [x0, y0, x0 + wide, y0 + deep]
    const high = 2.95
    const low = cube('ground-floor', 'Ground floor', G, level, high)
    const doorAt = free * wide * -0.24
    const bay = wide / 3
    if (use) {
      floors[0].rooms[0].use = use
      low.door('south', 0, { id: 'front-door', w: 1.32 })
      low.door('north', 0, { id: 'yard-door' })
      for (const sign of [-1, 1]) {
        low.window('south', sign * bay, { w: 1.84, tall: 1.94, sill: 0.53 })
        low.window('north', sign * bay)
      }
    } else {
      low.door('south', doorAt, { id: 'front-door' })
      low.window('south', doorAt + free * wide * 0.27)
      low.window('south', doorAt + free * wide * 0.5)
      for (const s of [-0.3, 0, 0.3]) low.window('north', s * wide)
    }
    for (const side of ['east', 'west']) for (const s of [-0.22, 0.22]) low.window(side, s * deep)
    const flat = level + high + 0.01
    terrace('top', G, flat, { up: 0.3 })
    low.done()
    const z = flat + 0.22
    if (set.domes !== 'none') {
      const r = clamp(Math.min(wide * 0.27, deep * 0.32), 2, 2.8)
      domeAt('dome', [mid - free * (wide / 2 - r - 0.75), y0 + deep / 2], r, z, { drum: 0.7 })
      const s = Math.min(1.35, (wide - 2 * r - 1.9) / 2)
      domeAt('dome-2', [mid + free * (wide / 2 - s - 0.6), y0 + deep * 0.28], s, z)
      if (set.domes === 'many' || dice.chance('third', 0.6)) domeAt('dome-3', [mid + free * (wide / 2 - s - 0.6), y0 + deep * 0.73], s, z)
    } else windTower('wind-tower', [mid + free * wide * 0.28, y0 + deep * 0.65], z, 3.4)
    if (use) {
      // Three bays of the souk. The middle arch opens straight onto the door.
      const arcade = []
      for (const i of [-1, 0, 1]) {
        const [left, right, ...curve] = arch(i * bay, 0, bay - 0.46, 2.64)
        arcade.push(left, ...curve.reverse(), right)
      }
      const roof = [[-wide / 2, 0], ...arcade, [wide / 2, 0], [wide / 2, 3.18], [-wide / 2, 3.18]]
      add('arcade', 'Arcade', [
        board(roof, -1.65, -1.28, wall),
        box(0, -0.8, 2.86, wide, 1.6, 0.23, wall),
        box(0, -0.84, 3.16, wide + 0.16, 1.84, 0.12, pale),
        box(0, -1.69, 2.68, bay, 0.12, 0.48, door, { rest: true }),
        { shape: 'text', text: use.toUpperCase(), at: [0, -1.76, 2.75], size: [R(bay - 0.24), 0.01, 0.34], surface: '#fff2d6' },
        ...[-1, 1].flatMap((i) => [jar(i * bay * 0.6, -0.91, 0, 0.84), jar(i * bay * 0.8, -0.85, 0, 0.54)]),
      ], [mid, y0])
    } else {
      // A porch with arches along a part of the front, with a roof of cloth or poles.
      const span = wide * 0.5
      const at = mid + free * (wide / 2 - span / 2 - 0.1)
      const h = 2.45
      const holes = [-1, 1].map((s) => arch(s * span * 0.235, 0.05, span * 0.4, 1.95))
      add('porch', 'porch', [
        board([[-span / 2, 0], ...holes.flatMap((one) => [one[0], ...one.slice(2).reverse(), one[1]].map(([u, v], i, all) => [u, i === 0 || i === all.length - 1 ? 0 : v])), [span / 2, 0], [span / 2, h], [-span / 2, h]], -1.35, -1.05, wall),
        box(0, -0.6, h - 0.02, span + 0.1, 1.5, 0.16, pale),
      ], [at, y0])
      add('jars', 'jars', [jar(0, 0, 0.02, 0.9)], [mid + doorAt - free * 1.05, y0 - 0.5])
    }
  }

  // ---------- a tall tower beside a low house, and the fort at the square ----------
  if (kind === 'towers' || kind === 'fort') {
    const wide = isFort ? Math.min(W - 1.5, 12) : Math.min(W - 1.2, dice.between('wide', 9, 10.6))
    const deep = isFort ? 9.6 : dice.between('deep', 8, 9.2)
    const x0 = (W - wide) / 2
    const G = [x0, y0, x0 + wide, y0 + deep]
    const high = isFort ? 3.1 : 2.75
    const low = cube('ground-floor', 'Ground floor', G, level, high)
    const flat = level + high + 0.01
    const up = level + high + 0.25
    const wideT = isFort ? wide * 0.56 : clamp(wide * 0.5, 4.7, 5.4)
    const U = isFort ? [mid - wideT / 2, y0 + 1.4, mid + wideT / 2, G[3]] : free > 0 ? [G[0], y0, G[0] + wideT, y0 + deep] : [G[2] - wideT, y0, G[2], y0 + deep]
    const tall = isFort ? 3 : 2.5
    const upper = cube('upper-floor', 'Upper floor', U, up, tall)
    if (isFort) {
      // Terraces around three sides of the hall, a gate as high as the house, and round towers at the corners.
      low.door('south', 0, { id: 'front-door', w: 1.5, tall: 2.35 })
      for (const s of [-0.24, 0.24]) low.window('south', s * wide, { w: 0.6, tall: 1.2 })
      for (const s of [-0.3, 0, 0.3]) low.window('north', s * wide)
      for (const side of ['east', 'west']) for (const s of [-0.24, 0.24]) low.window(side, s * deep)
      upper.door('south', 0, { w: 1.1, tall: 2.1 })
      for (const s of [-0.32, 0.32]) (upper.window('south', s * wideT), upper.window('north', s * wideT))
      for (const side of ['east', 'west']) for (const s of [-0.25, 0.25]) upper.window(side, s * (deep - 1.4))
      upper.beams('south', up + tall - 0.32)
      terrace('terrace-front', [G[0], G[1], G[2], U[1]], flat, { sides: ['south'] })
      terrace('terrace-left', [G[0], U[1], U[0], G[3]], flat, { sides: ['west', 'north'] })
      terrace('terrace-right', [U[2], U[1], G[2], G[3]], flat, { sides: ['east', 'north'] })
      terrace('top', U, up + tall)
      const top = up + tall + 0.24
      if (set.domes === 'none') windTower('wind-tower', [mid, (U[1] + U[3]) / 2], top, 4.4, 2)
      else {
        add('drum', 'drum of the dome', [{ shape: 'cylinder', size: [5.1, 5.1, 1.1], at: [0, 0, R(top - 0.02)], surface: wall }, { shape: 'cylinder', size: [5.3, 5.3, 0.16], at: [0, 0, R(top + 1)], surface: pale }], [mid, (U[1] + U[3]) / 2])
        domeAt('dome', [mid, (U[1] + U[3]) / 2], 2.4, top + 1.1, { drum: 0.12, tall: 0.72 })
      }
      const z = flat + 1.55
      for (const s of [-1, 1]) {
        const [x, y] = [mid + s * (wide / 2 - 0.25), G[1] + 0.25]
        // Stands out from the corner: what would be in the room is left out.
        const pie = Array.from({ length: 17 }, (_, k) => (90 - s * 270 * (k / 16)) * RAD).map((a) => [Math.cos(a) * 1.15, Math.sin(a) * 1.15])
        add(`tower-${s > 0 ? 'right' : 'left'}`, 'round tower', [
          { shape: 'outline', flat: true, outline: [...pie, [-s * 0.1, 0.1]].map((p) => p.map(R)), thick: R(flat), at: [0, 0, 0], surface: wall },
          { shape: 'turned', size: [2.3, 2.3, R(z - flat)], profile: [[1, 0], [1, 0.55], [1.0, 0.7], [0.99, 1], [0.8, 1], [0.8, 0.8], [0, 0.8]], at: [0, 0, R(flat)], surface: wall },
          { shape: 'cylinder', size: [2.5, 2.5, 0.18], at: [0, 0, R(z)], surface: pale },
          { shape: 'turned', size: [2.1, 2.1, 1.5], profile: [[1, 0], [0.97, 0.25], [0.84, 0.52], [0.6, 0.77], [0.3, 0.93], [0, 1]], at: [0, 0, R(z + 0.18)], surface: dome },
          { shape: 'turned', size: [0.2, 0.2, 0.6], profile: [[0.4, 0], [1, 0.2], [0.4, 0.42], [0.16, 0.72], [0, 1]], at: [0, 0, R(z + 1.64)], surface: '#c79a3c' },
          { ...board(arch(0, z - 1.35, 0.42, 0.95), -1.17, -1.1, dark), rotate: 0 },
        ], [x, y])
      }
      // The gate.
      const g = 1.75
      const h = level + high + 1.7
      const inner = arch(0, level, 2.3, 3.05)
      add('gate', 'gate', [
        board([[-g, 0], [-1.15, 0], ...inner.slice(2).reverse(), [1.15, 0], [g, 0], [g, h], [g - 0.35, h], [g - 0.35, h - 0.3], [0.7, h - 0.3], [0.7, h + 0.1], [-0.7, h + 0.1], [-0.7, h - 0.3], [-g + 0.35, h - 0.3], [-g + 0.35, h], [-g, h]], -0.7, -0.02, wall),
        board([[-1.33, 0], [-1.15, 0], ...inner.slice(2).reverse(), [1.15, 0], ...arch(0, level, 2.3, 3.05, 0.18).slice(1).map(([u, v], i) => [u, i ? v : 0])], -0.76, -0.68, dome),
      ], [mid, y0])
    } else {
      const top = up + tall + 0.25
      const third = cube('top-floor', 'Top floor', U, top, 2.45)
      const doorAt = free * wide * 0.24
      low.door('south', doorAt, { id: 'front-door' })
      low.window('south', -free * wide * 0.25, { w: 0.55 })
      for (const s of [-0.26, 0.26]) low.window('north', s * wide, { isPlain: true })
      for (const side of ['east', 'west']) for (const s of [-0.22, 0.22]) low.window(side, s * deep)
      const inner = free > 0 ? 'east' : 'west'
      upper.door(inner, (free > 0 ? -1 : 1) * deep * 0.14, { w: 0.95, tall: 2 })
      for (const one of [upper, third]) {
        for (const s of [-0.2, 0.2]) one.window('south', s * wideT, { w: 0.55, tall: 1.05 })
        one.window('north', 0, { isPlain: true })
        one.window(inner === 'east' ? 'west' : 'east', 0)
      }
      if (isOpen(inner)) third.window(inner, 0)
      third.beams('south', top + 2.45 - 0.32)
      third.beams(inner, top + 2.45 - 0.32)
      low.beams('south', level + high - 0.32)
      terrace('terrace', free > 0 ? [U[2], G[1], G[2], G[3]] : [G[0], G[1], U[0], G[3]], flat, { sides: free > 0 ? ['south', 'east', 'north'] : ['south', 'west', 'north'] })
      terrace('top', U, top + 2.45, { up: 0.7 })
      third.done()
      // A band of small triangles around the head of the tower, on the front.
      const n = 7
      add('pattern', 'pattern of clay', [board([[-wideT / 2 + 0.3, top - 0.02], [wideT / 2 - 0.3, top - 0.02], [wideT / 2 - 0.3, top + 0.12], ...Array.from({ length: 2 * n - 1 }, (_, i) => [(wideT / 2 - 0.3) * (1 - (i + 1) / n), top + (i % 2 ? 0.12 : 0.42)]), [-wideT / 2 + 0.3, top + 0.12]], -0.06, 0.02, pale)], [(U[0] + U[2]) / 2, y0])
      if (domesOf(0.4)) domeAt('dome', [(U[0] + U[2]) / 2, (U[1] + U[3]) / 2], wideT * 0.33, top + 2.45 + 0.24)
      if (set.sails && dice.chance('sail', 0.6)) {
        const F = free > 0 ? [U[2], G[1], G[2], G[3]] : [G[0], G[1], U[0], G[3]]
        sail('sail', [(F[0] + F[2]) / 2, F[1] + 2.4], [F[2] - F[0] - 0.9, 3.2], [flat + 2.1, flat + 2.6], [[-1, -1], [1, -1], [1, 1], [-1, 1]], flat + 0.22)
      }
      add('jars', 'jars', [jar(0, 0, 0.02, 0.9), jar(0.64, 0.1, 0.02, 0.58)], [mid + doorAt - free * 1.5, y0 - 0.5])
    }
    low.done()
    upper.done()
  }

  // What belongs to the outside has its position before the house, also what is up on it: one that lies over a room counts as in that room.
  const isIn = ([x, y]) => floors.some(({ rooms: [{ outline }] }) => x > outline[0][0] - 0.05 && x < outline[2][0] + 0.05 && y > outline[0][1] - 0.05 && y < outline[2][1] + 0.05)
  for (const one of objects) {
    const [dx, dy] = [Math.sin(one.rotation * RAD), -Math.cos(one.rotation * RAD)]
    let far = 0
    while (isIn([one.position[0] + dx * far, one.position[1] + dy * far])) far += 0.25
    if (!far) continue
    one.position = [one.position[0] + dx * far, one.position[1] + dy * far].map(R)
    one.parts = one.parts.map((part) => ({ ...part, at: [part.at[0], R(part.at[1] + far), part.at[2]] }))
  }

  return {
    version: 1,
    name: `Adobe ${kind} ${plot.id}`,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, R(W), R(P)], zones: [] },
    materials: {},
    floors,
    roofs,
    objects,
  }
}
