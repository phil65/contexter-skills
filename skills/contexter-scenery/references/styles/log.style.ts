import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A village of the far north.
// Houses of round logs that cross at the corners, under steep roofs of turf, boards or shingles that reach out over porches and galleries,
// with carved boards along the gables that cross at the top, and small storehouses on posts behind them.
// At the square stands a tall hall with one roof over the other.

export const meta = {
  about: 'A village of the far north: houses of round logs under steep roofs of turf, and a tall hall',
  roles: ['house', 'hall'],
  tags: ['medieval', 'nordic', 'village', 'forest', 'wood', 'rustic'],
} as const

const R = (n) => Math.round(n * 1000) / 1000
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const RAD = Math.PI / 180

export const hears = ['use']
export const room = { wide: [10.5, 14], deep: 18.5 }
export const ground = 'snow'
export const outside = { square: 'well', gardens: 'fence', fields: false }

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'cabins', 'longhouses', 'lofts'], default: 'mixed',
    description: 'Cabins with the gable over a porch, long ones along the street, or two storeys with a gallery',
  },
  stores: {
    type: 'boolean', default: true,
    description: 'Small storehouses on posts behind some of the houses',
  },
  carving: {
    type: 'string', enum: ['plain', 'mixed', 'rich'], default: 'mixed',
    description: 'How much is carved: the boards of the gables, frames, railings',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'dark', 'yellow', 'red'] }, { format: 'color' }], default: 'mixed',
    description: 'The logs; yellow: fresh ones, red: painted',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed', 'turf', 'boards', 'shingles'] }, { format: 'color' }], default: 'mixed',
    description: 'What is on the roofs; of a color: shingles',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'What is carved or stands before the walls: gable boards, posts, railings',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Doors and the frames of the windows',
  },
} as const

const LOGS = {
  mixed: ['#9a6b43', '#8a5d3a', '#a97a4e', '#7a5236', '#b0834f', '#8f6a4a'],
  dark: ['#5f4330', '#6b4a33', '#553c2c'],
  yellow: ['#c99a58', '#d0a566', '#c4914c'],
  red: ['#8f3b2c', '#9c4430', '#84352a'],
}
const TURF = ['#7f9650', '#8a9a55', '#74894a']
const BOARDS = ['#7d6a57', '#6f5d4c', '#86725c']
const SHINGLES = ['#5d5148', '#6b574a', '#4f4a48', '#74594a']
/** A color that is set; nothing for a word, which the dice are for. */
const own = (value) => (value[0] === '#' ? value : '')

/** How high one log is. */
const LOG = 0.32
const box = (u, v, z, w, d, h, surface) => ({ shape: 'box', size: [w, d, h].map(R), at: [u, v, z].map(R), surface })
/** Something flat that stands in front of a side: from `v0` to `v1`, less is further out. */
const board = (outline, v0, v1, surface, holes = undefined) => ({
  shape: 'outline', outline: outline.map((p) => p.map(R)), ...(holes?.length && { holes: holes.map((h) => h.map((p) => p.map(R))) }),
  thick: R(v1 - v0), at: [0, R((v0 + v1) / 2), 0], surface,
})
/** Heights at which the outside of a row of logs bends, and how far out it is there: 0 to 1. */
const logLine = (z0, z1, phase, bends = [0, 0.16, 0.5, 0.84]) => {
  const line = []
  const out = (z) => {
    const f = (((z - phase) / LOG) % 1 + 1) % 1
    return Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2))
  }
  line.push([out(z0), z0])
  for (let k = Math.floor((z0 - phase) / LOG); k * LOG + phase < z1; k++)
    for (const f of bends) {
      const z = phase + (k + f) * LOG
      if (z > z0 + 0.012 && z < z1 - 0.012) line.push([out(z), z])
    }
  line.push([out(z1), z1])
  return line
}
/** Logs along a side, from `u0` to `u1`: what is flat lies in the wall. */
const logs = (u0, u1, z0, z1, phase, surface) => {
  const outline = [[0.05, z0], ...logLine(z0, z1, phase).map(([out, z]) => [-0.02 - out * 0.13, z]), [0.05, z1]].reverse()
  return { shape: 'outline', outline: outline.map((p) => p.map(R)), thick: R(u1 - u0), at: [R((u0 + u1) / 2), 0, 0], rotate: 90, surface }
}
/** The ends of the logs of a side that stick out over a corner. */
const ends = (u0, u1, z0, z1, phase, surface) => {
  const line = logLine(z0, z1, phase, [0, 0.22, 0.78]).map(([out, z]) => [0.03 + out * 0.12, z])
  const outline = [...line.map(([v, z]) => [0.02 + v, z]), ...line.reverse().map(([v, z]) => [0.02 - v, z])]
  return { shape: 'outline', outline: outline.map((p) => p.map(R)), thick: R(u1 - u0), at: [R((u0 + u1) / 2), 0, 0], rotate: 90, surface }
}

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const { wide: W, deep: P } = plot
  const isNear = (side) => plot.edges[side] === 'neighbour'
  const isHall = !plot.use && plot.id === 'square-1'

  // ---------- colors ----------
  const log = `wood:${LOGS[set.walls] ? dice.pick('walls', LOGS[set.walls]) : set.walls}`
  const carved = `wood:${own(set.wood) || dice.pick('wood', ['#5a3d28', '#6e4a2e', '#4d3526', '#7d5836'])}`
  const paint = own(set.accent) || dice.pick('accent', ['#a33a2a', '#2f5f7a', '#3f6b45', '#c08a34', '#efe6d2'])
  const door = `wood:${own(set.accent) || (paint === '#efe6d2' ? '#a33a2a' : paint)}`
  const frame = `wood:${paint}`
  const covering = isHall && set.roof === 'mixed' ? 'shingles' : own(set.roof) ? 'color' : set.roof === 'mixed' ? dice.pick('roof', ['turf', 'turf', 'boards', 'shingles']) : set.roof
  const roofing = covering === 'color' ? `rooftiles:${set.roof}` : covering === 'turf' ? `grass:${dice.pick('turf', TURF)}` : covering === 'boards' ? `planks:${dice.pick('boards', BOARDS)}` : `rooftiles:${dice.pick('shingles', SHINGLES)}`
  const gableWood = `planks:${dice.pick('gable', ['#8a6442', '#7a573a', '#9a7350'])}`
  const stone = `stone:${dice.pick('stone', ['#9b958c', '#8d887f', '#a59d90'])}`
  const isRich = isHall || set.carving === 'rich' || (set.carving === 'mixed' && dice.chance('rich', 0.55))

  const kind = use ? 'store' : isHall ? 'hall' : set.houses === 'mixed' ? dice.pick('kind', ['cabin', 'cabin', 'longhouse', 'loft', 'loft']) : { cabins: 'cabin', longhouses: 'longhouse', lofts: 'loft' }[set.houses]
  const free = isNear('left') && !isNear('right') ? 1 : isNear('right') && !isNear('left') ? -1 : dice.pick('free', [-1, 1])
  const T = 0.3

  const floors = []
  const roofs = []
  const objects = []
  const add = (id, name, parts, position = [0, 0], rotation = 0) => parts.length && objects.push({ id, type: 'custom', name, position: position.map(R), rotation, parts })
  let count = 0

  // ---------- walls of logs ----------
  /** A side seen from outside: `u` goes to the right from its middle, `v` into the house. */
  const sideOf = ([x0, y0, x1, y1], side) =>
    ({
      south: { at: [(x0 + x1) / 2, y0], turn: 0, long: x1 - x0 },
      east: { at: [x1, (y0 + y1) / 2], turn: 90, long: y1 - y0 },
      north: { at: [(x0 + x1) / 2, y1], turn: 180, long: x1 - x0 },
      west: { at: [x0, (y0 + y1) / 2], turn: 270, long: y1 - y0 },
    })[side]
  const SIDES = ['south', 'east', 'north', 'west']
  const PLOT = { east: 'right', west: 'left' }

  /** One storey. `holes`: windows and doors of each side, by where they are from its middle. */
  function storey(id, name, rect, level, high, holes, { isCrossed = true } = {}) {
    const h = T / 2
    const [a, b, c, d] = [rect[0] + h, rect[1] + h, rect[2] - h, rect[3] - h].map(R)
    const corners = [[a, b], [c, b], [c, d], [a, d]]
    const walls = corners.map((from, i) => ({ id: `${id}-${SIDES[i]}`, from, to: corners[(i + 1) % 4], thickness: T, exterior: true, surface: log, openings: [] }))
    floors.push({ id, name, elevation: R(level), height: R(high), walls, rooms: [{ id: `${id}-room`, name, outline: corners, floor: 'planks:#b08a5e', walls: 'planks:#cfa874' }] })
    const [z0, z1] = [level - 0.04, level + high]
    SIDES.forEach((side, i) => {
      const { at, turn, long } = sideOf(rect, side)
      const phase = level + (i % 2 ? LOG / 2 : 0)
      const parts = []
      const open = (holes[side] ?? []).filter(({ type }) => type === 'door' || !PLOT[side] || !isNear(PLOT[side])).toSorted((p, q) => p.u - q.u)
      let from = -long / 2
      for (const { type, u, w, tall, sill = 0, id: named } of open) {
        walls[i].openings.push({ id: named ?? `${type}-${++count}`, type, width: w, height: tall, sill, at: R(u + long / 2 - h), surface: type === 'door' ? door : frame, ...(type === 'window' && { panes: 2 }) })
        const [l, r] = [u - w / 2, u + w / 2]
        const [low, top] = [level + sill, level + sill + tall]
        if (l - from > 0.05) parts.push(logs(from, l, z0, z1, phase, log))
        if (type === 'window') parts.push(logs(l, r, z0, low, phase, log))
        parts.push(logs(l, r, top, z1, phase, log))
        from = r
        // The frame, with a carved head.
        const m = 0.13
        const crown = isRich ? [[r + m + 0.07, top + m], [r + m + 0.07, top + m + 0.08], [u + w * 0.22, top + m + 0.13], [u, top + m + 0.3], [u - w * 0.22, top + m + 0.13], [l - m - 0.07, top + m + 0.08], [l - m - 0.07, top + m]] : [[r + m, top + m], [l - m, top + m]]
        if (type === 'window') parts.push(board([[l - m, low - m], [r + m, low - m], ...crown], -0.22, 0.02, frame, [[[l + 0.02, low + 0.02], [r - 0.02, low + 0.02], [r - 0.02, top - 0.02], [l + 0.02, top - 0.02]]]))
        else parts.push(board([[l - m, level], [l + 0.02, level], [l + 0.02, top - 0.02], [r - 0.02, top - 0.02], [r - 0.02, level], [r + m, level], ...crown], -0.22, 0.02, frame))
      }
      if (long / 2 - from > 0.05) {
        // A side without windows is longer than a board may be thick.
        const n = Math.ceil((long / 2 - from) / 4.9)
        for (let k = 0; k < n; k++) parts.push(logs(from + ((long / 2 - from) * k) / n, from + ((long / 2 - from) * (k + 1)) / n, z0, z1, phase, log))
      }
      if (isCrossed) for (const s of [-1, 1]) parts.push(ends(s > 0 ? long / 2 : -long / 2 - 0.34, s > 0 ? long / 2 + 0.34 : -long / 2, z0, z1, phase, log))
      add(`${id}-${side}-logs`, `logs of the ${side} side`, parts, at, turn)
    })
  }
  const window = (u, more = {}) => ({ type: 'window', u, w: 0.95, tall: 1.05, sill: 0.95, ...more })
  const entry = (u, more = {}) => ({ type: 'door', id: 'front-door', u, w: 1.05, tall: 2.05, ...more })

  // ---------- roofs with carved gables ----------
  /**
   * A gable roof. `along`: 'y' with the gable to the street. Before each gable two boards that cross over the ridge.
   * `front`: how far before the end of the roof's rectangle the wall under it stands; there the gable is closed with boards.
   */
  function gable(id, rect, eaves, pitch, along, { overhang = 0.65, thickness = 0.26, items = [], horn = 0.75, closed = [true, true], lit = false } = {}) {
    roofs.push({ id, type: 'gable', rect: rect.map(R), eaves: R(eaves), pitch: R(pitch), ridge: along, overhang, thickness, surface: roofing, items })
    const [x0, y0, x1, y1] = rect
    const half = (along === 'y' ? x1 - x0 : y1 - y0) / 2
    const t = Math.tan(pitch * RAD)
    const [c, s] = [Math.cos(pitch * RAD), Math.sin(pitch * RAD)]
    const thick = thickness / c
    const ridge = eaves + half * t
    /** A point of a gable board: `far` up along the slope from its foot, `off` across it. */
    const foot = [-half - overhang - 0.03, eaves - overhang * t + thick * 0.55]
    const long = (half + overhang) / c
    const at = (far, off) => [foot[0] + far * c - off * s, foot[1] + far * s + off * c]
    const waves = isRich ? Math.max(5, Math.round(long / 0.42)) : 0
    const lower = Array.from({ length: waves }, (_, i) => [[(i + 0.12) / waves, -0.17], [(i + 0.5) / waves, -0.27], [(i + 0.88) / waves, -0.17]].map(([f, off]) => at(f * long, off))).flat()
    const plank = [at(-0.12, 0.17), at(-0.12, -0.17), ...lower, at(long + horn * 0.45, -0.15), at(long + horn * 0.85, -0.06), at(long + horn * 1.12, 0.2), at(long + horn * 0.8, 0.2), at(long + horn * 0.4, 0.17)]
    const ends = along === 'y' ? [{ at: [(x0 + x1) / 2, y0], turn: 0 }, { at: [(x0 + x1) / 2, y1], turn: 180 }] : [{ at: [x1, (y0 + y1) / 2], turn: 90 }, { at: [x0, (y0 + y1) / 2], turn: 270 }]
    ends.forEach(({ at: middle, turn }, i) => {
      const v = -overhang
      const parts = [board(plank, v - 0.07, v - 0.005, carved), board(plank.map(([u, z]) => [-u, z]), v - 0.14, v - 0.075, carved)]
      if (isRich) parts.push(board([[-0.16, ridge + 0.1], [0.16, ridge + 0.1], [0.19, ridge - 0.45], [0, ridge - 0.85], [-0.19, ridge - 0.45]], v - 0.19, v - 0.145, frame))
      if (closed[i]) {
        const low = eaves + 0.02
        const w = half - 0.02
        parts.push(board([[-w, low], [w, low], [0, ridge - 0.02]], -0.1, 0.06, gableWood))
        parts.push(box(0, -0.12, low - 0.12, 2 * half + 0.3, 0.2, 0.2, carved))
        // A small window up there.
        if (half > 2) {
          const z = eaves + (ridge - eaves) * 0.3
          parts.push(board([[-0.45, z - 0.45], [0.45, z - 0.45], [0.45, z + 0.4], [0, z + 0.75], [-0.45, z + 0.4]], -0.17, -0.02, frame, [[[-0.32, z - 0.32], [0.32, z - 0.32], [0.32, z + 0.33], [0, z + 0.57], [-0.32, z + 0.33]]]))
          parts.push(board([[-0.36, z - 0.36], [0.36, z - 0.36], [0.36, z + 0.35], [0, z + 0.62], [-0.36, z + 0.35]], -0.12, -0.02, lit ? '#ffd98a' : '#4a565c'))
          parts.push(box(0, -0.13, z - 0.34, 0.05, 0.05, 0.86, frame))
        }
      }
      add(`${id}-gable-${i}`, 'carved gable', parts, middle, turn)
    })
    return ridge
  }
  const chimney = (x, y) => ({ id: 'chimney', type: 'chimney', position: [R(x), R(y)], size: [0.75, 0.75], surface: stone })

  // ---------- before the house ----------
  /** Posts, wider at foot and head, along a line at `y`. */
  const posts = (us, v, z0, z1) =>
    us.flatMap((u) => [
      { shape: 'turned', size: [0.26, 0.26, R(z1 - z0)], profile: isRich ? [[0.9, 0], [1, 0.08], [0.62, 0.14], [0.95, 0.4], [0.62, 0.66], [0.62, 0.8], [1, 0.88], [0.9, 1]] : [[0.75, 0], [0.75, 1]], at: [R(u), R(v), R(z0)], surface: carved },
    ])
  /** A railing between two points of a line: one board with holes. */
  const railing = (u0, u1, v, z) => {
    const n = Math.max(1, Math.round((u1 - u0) / 0.3))
    const step = (u1 - u0 - 0.08) / n
    const holes = Array.from({ length: n }, (_, i) => {
      const [a, b] = [u0 + 0.08 + i * step, u0 + (i + 1) * step]
      const m = (a + b) / 2
      return isRich ? [[a, z + 0.16], [m, z + 0.1], [b, z + 0.16], [b - 0.05, z + 0.47], [b, z + 0.78], [m, z + 0.84], [a, z + 0.78], [a + 0.05, z + 0.47]] : [[a, z + 0.12], [b, z + 0.12], [b, z + 0.8], [a, z + 0.8]]
    })
    return board([[u0, z], [u1, z], [u1, z + 0.93], [u0, z + 0.93]], v - 0.035, v + 0.035, carved, holes)
  }
  /** Brackets between posts and beam. */
  const brace = (us, v, z) =>
    us.slice(1).map((u, i) => {
      const [a, b] = [us[i] + 0.1, u - 0.1]
      const m = Math.min(0.75, (b - a) / 2)
      return board([[a, z], [a, z - 0.6], [a + 0.1, z - 0.6], [a + m * 0.35, z - 0.25], [a + m, z - 0.1], [b - m, z - 0.1], [b - m * 0.35, z - 0.25], [b - 0.1, z - 0.6], [b, z - 0.6], [b, z]], v - 0.04, v + 0.04, carved)
    })
  /** Wood piled up at a wall. */
  const pile = (id, position, rotation, n) => {
    const parts = [box(0, 0, 0, n * 0.24 + 0.1, 0.5, 0.1, carved)]
    const ring = '#d8b27a'
    for (let row = 0; row < 3; row++) parts.push({ ...logs(-0.25, 0.25, 0.1, 0.34, 0.1, ring), outline: Array.from({ length: n - row }, (_, i) => i).flatMap((i) => [180, 135, 90, 45].map((a) => [R((i - (n - row) / 2 + 0.5) * 0.24 + Math.cos(a * RAD) * 0.12), R(0.22 + row * 0.21 + Math.sin(a * RAD) * 0.12)])).concat(Array.from({ length: n - row }, (_, i) => n - row - 1 - i).flatMap((i) => [-45, -90, -135].map((a) => [R((i - (n - row) / 2 + 0.5) * 0.24 + Math.cos(a * RAD) * 0.12), R(0.22 + row * 0.21 + Math.sin(a * RAD) * 0.12)]))), thick: 0.5, at: [0, 0, 0], rotate: 0 })
    add(id, 'pile of wood', parts, position, rotation)
  }

  // ---------- a storehouse on posts ----------
  /** Its upper part is wider than the lower one, and mice can't get up the flat stones on its feet. */
  const store = (x, y, turn) => {
    const [w, d] = [2.4, 2.5]
    const wider = 0.35
    const parts = []
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      parts.push({ shape: 'cylinder', size: [0.34, 0.34, 0.75], top: 0.75, at: [R(u * (w / 2 - 0.25)), R(v * (d / 2 - 0.25)), 0], surface: carved })
      parts.push({ shape: 'cylinder', size: [0.72, 0.72, 0.12], at: [R(u * (w / 2 - 0.25)), R(v * (d / 2 - 0.25)), 0.75], surface: stone })
    }
    const [z0, z1, z2] = [0.87, 2.45, 4]
    parts.push(box(0, 0, z0, w + 0.1, d + 0.1, 0.18, carved))
    const layer = (w, d, a, b) => {
      parts.push(box(0, 0, a, w - 0.1, d - 0.1, b - a, log))
      for (const [turn, long, off] of [[0, w, d / 2], [90, d, w / 2], [180, w, d / 2], [270, d, w / 2]]) {
        const phase = a + (turn % 180 ? LOG / 2 : 0)
        const one = logs(-long / 2 - 0.2, long / 2 + 0.2, a, b, phase, log)
        parts.push({ ...one, at: [R(Math.sin(turn * RAD) * off), R(-Math.cos(turn * RAD) * off), 0], rotate: turn + 90 })
      }
    }
    layer(w, d, z0 + 0.18, z1)
    parts.push(box(0, 0, z1, w + 2 * wider + 0.15, d + 2 * wider + 0.15, 0.18, carved))
    layer(w + 2 * wider, d + 2 * wider, z1 + 0.18, z2)
    parts.push(board([[-0.45, z0 + 0.2], [0.45, z0 + 0.2], [0.45, z0 + 1.55], [-0.45, z0 + 1.55]], -d / 2 - 0.2, -d / 2 - 0.05, door))
    parts.push(box(0, -d / 2 - 0.55, 0.02, 1, 0.5, 0.45, stone))
    add('store', 'storehouse on posts', parts, [x, y], turn)
    const [a, b] = turn % 180 ? [d / 2 + wider, w / 2 + wider] : [w / 2 + wider, d / 2 + wider]
    gable('store-roof', [x - a, y - b, x + a, y + b], z2 - 0.02, 42, turn % 180 ? 'x' : 'y', { overhang: 0.45, thickness: 0.2, horn: 0.45 })
  }

  const level = 0.42
  const mid = W / 2
  const deck = (x, y, w, d) => add('porch-floor', 'floor of the porch', [box(0, 0, 0, w, d, level - 0.06, 'planks:#8b7052')], [x, y])
  const stepAt = (x, y) => add('step', 'step', [box(0, 0, 0, 1.5, 0.4, level * 0.48, stone)], [x, y])

  if (use) {
    const wide = Math.min(W - 2, dice.between('wide', 8, 10.2))
    const y = 2.78
    const deep = dice.between('deep', 8.6, 10)
    const rect = [mid - wide / 2, y, mid + wide / 2, y + deep]
    const pane = wide * 0.285
    storey('ground-floor', 'Store', rect, level, 3, {
      south: [entry(0), ...[-1, 1].map((s) => window(s * pane, { w: R(pane), tall: 1.74, sill: 0.56 }))],
      north: [window(-pane), entry(0, { id: 'yard-door' }), window(pane)],
      east: [window(-2), window(2)], west: [window(-2), window(2)],
    })
    floors[0].rooms[0].use = use
    gable('roof', rect, level + 3, 29, 'y', { overhang: 0.38, horn: 0.2, items: [chimney(mid, y + 6)] })
    deck(mid, y - 1, wide, 2)
    stepAt(mid, y - 2.2)
    // The false front stands on the posts of the boardwalk, stepped up in the middle.
    const half = wide / 2
    const at = [-half + 0.16, -1, 1, half - 0.16]
    const boards = 'planks:' + paint
    const ink = paint === '#efe6d2' ? carved : '#fff1c9'
    add('storefront', 'Boardwalk and false front', [
      ...posts(at, 0, level - 0.06, 3.08), ...brace(at, 0, 3.08),
      box(0, 0.88, 3.08, wide, 2.12, 0.15, carved),
      box(0, 0, 3.2, wide, 0.18, 1.52, boards),
      box(0, 0, 4.7, wide * 0.62, 0.18, 0.54, boards),
      box(0, -0.08, 3.26, wide, 0.19, 0.1, ink),
      box(0, -0.06, 4.62, wide + 0.2, 0.34, 0.15, carved),
      box(0, -0.06, 5.18, wide * 0.62 + 0.2, 0.34, 0.15, carved),
      { shape: 'text', text: use.toUpperCase(), font: 'serif', at: [0, -0.11, 3.54], size: [R(wide - 1.3), 0.01, 0.87], surface: ink },
      ...[-1, 1].map((s) => box(s * (half - 0.16), -0.07, 3.1, 0.17, 0.18, 1.54, carved)),
    ], [mid, y - 1.84])
  }

  // ---------- a cabin: its gable reaches out over the porch ----------
  if (kind === 'cabin') {
    const wide = Math.min(W - 2.2, dice.between('wide', 8, 9.4))
    const deep = dice.between('deep', 9, 10)
    const porch = dice.between('porch', 1.7, 2.1)
    const y0 = 0.95 + porch
    const G = [mid - wide / 2, y0, mid + wide / 2, y0 + deep]
    const high = 2.75
    const doorAt = dice.pick('door', [-1, 1]) * wide * 0.2
    storey('ground-floor', 'Ground floor', G, level, high, {
      south: [entry(doorAt), window(-doorAt * 1.15, { w: 1.25 })],
      north: [window(-wide * 0.25), window(wide * 0.25)],
      east: [window(-deep * 0.24), window(deep * 0.24)],
      west: [window(-deep * 0.24), window(deep * 0.24)],
    })
    const eaves = level + high
    const pitch = dice.between('pitch', 38, 47)
    gable('roof', [G[0], y0 - porch, G[2], G[3]], eaves, pitch, 'y', { items: [chimney(mid + free * wide * 0.2, y0 + deep * 0.62)], lit: dice.chance('lit', 0.5) })
    deck(mid, y0 - porch / 2 - 0.05, wide + 0.1, porch)
    stepAt(mid + doorAt, y0 - porch - 0.25)
    const us = [-wide / 2 + 0.15, doorAt - 0.85, doorAt + 0.85, wide / 2 - 0.15].filter((u, i, all) => !i || i === 3 || Math.abs(u) < wide / 2 - 0.7)
    const parts = [...posts(us, 0.14, level - 0.08, eaves - 0.12), ...brace(us, 0.14, eaves - 0.1)]
    us.slice(1).forEach((u, i) => {
      if (!(us[i] < doorAt && u > doorAt)) parts.push(railing(us[i] + 0.12, u - 0.12, 0.14, level + 0.02))
    })
    for (const s of [-1, 1]) parts.push({ ...railing(0.25, porch - 0.2, 0, level + 0.02), at: [R(s * (wide / 2 - 0.15)), 0, 0], rotate: 90 })
    add('porch', 'porch', parts, [mid, y0 - porch])
  }

  // ---------- a long house along the street: the roof comes down over the porch ----------
  if (kind === 'longhouse') {
    const wide = Math.min(W - 1.9, dice.between('wide', 9.4, 11.6))
    const deep = dice.between('deep', 7, 7.8)
    const porch = 1.75
    const y0 = 1.05 + porch
    const G = [mid - wide / 2, y0, mid + wide / 2, y0 + deep]
    const high = 2.6
    const doorAt = dice.between('door', -0.1, 0.1) * wide
    storey('ground-floor', 'Ground floor', G, level, high, {
      south: [window(doorAt - wide * 0.3), entry(doorAt), window(doorAt + wide * 0.3)],
      north: [window(-wide * 0.3), window(0), window(wide * 0.3)],
      east: [window(-deep * 0.22), window(deep * 0.22)],
      west: [window(-deep * 0.22), window(deep * 0.22)],
    })
    const eaves = level + high
    gable('roof', [G[0], y0 - porch, G[2], G[3]], eaves, dice.between('pitch', 34, 42), 'x', { overhang: 0.55, items: [chimney(mid + free * wide * 0.26, y0 + deep * 0.5)], closed: [true, true], lit: dice.chance('lit', 0.5) })
    deck(mid, y0 - porch / 2 - 0.05, wide + 0.1, porch)
    stepAt(mid + doorAt, y0 - porch - 0.25)
    const us = [-wide / 2 + 0.15, doorAt - wide * 0.17, doorAt + wide * 0.17, wide / 2 - 0.15]
    const parts = [box(0, 0.14, eaves - 0.2, wide + 0.3, 0.2, 0.2, carved), ...posts(us, 0.14, level - 0.08, eaves - 0.18), ...brace(us, 0.14, eaves - 0.18), railing(us[0] + 0.12, us[1] - 0.12, 0.14, level + 0.02), railing(us[2] + 0.12, us[3] - 0.12, 0.14, level + 0.02)]
    for (const s of [-1, 1]) parts.push({ ...railing(0.25, porch - 0.2, 0, level + 0.02), at: [R(s * (wide / 2 - 0.15)), 0, 0], rotate: 90 })
    add('porch', 'porch', parts, [mid, y0 - porch])
  }

  // ---------- two storeys with a gallery ----------
  if (kind === 'loft') {
    const wide = Math.min(W - 2.4, dice.between('wide', 7.9, 9))
    const deep = dice.between('deep', 8.4, 9.4)
    const porch = 1.6
    const y0 = 1.05 + porch
    const wider = 0.3
    const G = [mid - wide / 2 + wider, y0, mid + wide / 2 - wider, y0 + deep]
    const U = [mid - wide / 2, y0, mid + wide / 2, y0 + deep]
    const [high, tall] = [2.6, 2.5]
    const up = level + high + 0.25
    const doorAt = -free * wide * 0.2
    const across = [window(-deep * 0.24), window(deep * 0.24)]
    storey('ground-floor', 'Ground floor', G, level, high, { south: [entry(doorAt), window(-doorAt * 1.1, { w: 1.2 })], north: [window(-wide * 0.24), window(wide * 0.24)], east: across, west: across })
    storey('upper-floor', 'Upper floor', U, up, tall, { south: [window(-wide * 0.27), { type: 'door', u: 0, w: 0.95, tall: 2 }, window(wide * 0.27)], north: [window(-wide * 0.24), window(wide * 0.24)], east: across, west: across })
    const eaves = up + tall
    gable('roof', [U[0], y0 - porch, U[2], U[3]], eaves, dice.between('pitch', 42, 50), 'y', { items: [chimney(mid + free * wide * 0.2, y0 + deep * 0.6)], lit: dice.chance('lit', 0.5) })
    add('between', 'beams between the storeys', [box(0, -deep / 2 - 0.06, 0, wide + 0.3, 0.22, 0.25, carved), box(0, deep / 2 + 0.06, 0, wide + 0.3, 0.22, 0.25, carved), box(-wide / 2 - 0.02, 0, 0, 0.3, deep, 0.25, carved), box(wide / 2 + 0.02, 0, 0, 0.3, deep, 0.25, carved)].map((p) => ({ ...p, at: [p.at[0], p.at[1], R(up - 0.27)] })), [mid, y0 + deep / 2])
    deck(mid, y0 - porch / 2 - 0.05, wide + 0.1, porch)
    stepAt(mid + doorAt, y0 - porch - 0.25)
    const us = [-wide / 2 + 0.15, -wide / 6, wide / 6, wide / 2 - 0.15]
    const lower = [us[0], doorAt - 0.95, doorAt + 0.95, us[3]].filter((u, i) => !i || i === 3 || Math.abs(u) < wide / 2 - 0.7)
    const parts = [
      box(0, porch / 2 - 0.08, up - 0.24, wide + 0.1, porch - 0.1, 0.2, 'planks:#8b7052'),
      ...posts(lower, 0.14, level - 0.08, up - 0.24), ...brace(lower, 0.14, up - 0.24),
      ...posts(us, 0.14, up - 0.05, eaves - 0.12), ...brace(us, 0.14, eaves - 0.1),
      ...us.slice(1).map((u, i) => railing(us[i] + 0.12, u - 0.12, 0.14, up)),
    ]
    for (const s of [-1, 1]) parts.push({ ...railing(0.25, porch - 0.2, 0, up), at: [R(s * (wide / 2 - 0.15)), 0, 0], rotate: 90 })
    add('porch', 'porch and gallery', parts, [mid, y0 - porch])
  }

  // ---------- the hall ----------
  if (kind === 'hall') {
    const wide = Math.min(W - 1.6, 11)
    const deep = 10.4
    const y0 = 2.75
    const G = [mid - wide / 2, y0, mid + wide / 2, y0 + deep]
    const aisle = 1.55
    const U = [G[0] + aisle, G[1] + aisle, G[2] - aisle, G[3] - aisle]
    const high = 3
    const tall = 3.1
    const up = level + high + 0.25
    const across = [-0.3, 0, 0.3].map((f) => window(f * deep, { tall: 1.25 }))
    storey('ground-floor', 'Ground floor', G, level, high, { south: [window(-wide * 0.32, { tall: 1.25 }), entry(0, { w: 1.5, tall: 2.35 }), window(wide * 0.32, { tall: 1.25 })], north: [window(-wide * 0.3, { tall: 1.25 }), window(wide * 0.3, { tall: 1.25 })], east: across, west: across })
    const [w2, d2] = [U[2] - U[0], U[3] - U[1]]
    const over = [-0.28, 0.28].map((f) => window(f * d2, { w: 0.8, sill: 1.65, tall: 1 }))
    storey('upper-floor', 'Upper floor', U, up, tall, { south: [-0.3, 0, 0.3].map((f) => window(f * w2, { w: 0.8, sill: 1.65, tall: 1 })), north: [-0.28, 0.28].map((f) => window(f * w2, { w: 0.8, sill: 1.65, tall: 1 })), east: over, west: over })
    // The lowest roofs, around it.
    const low = level + high
    const lean = (id, rect, fall) => roofs.push({ id, type: 'shed', fall, rect: rect.map(R), eaves: R(low), pitch: 38, overhang: 0.5, thickness: 0.22, surface: roofing, items: [] })
    lean('aisle-front', [G[0], G[1], G[2], U[1]], 'south')
    lean('aisle-back', [G[0], U[3], G[2], G[3]], 'north')
    lean('aisle-left', [G[0], U[1], U[0], U[3]], 'west')
    lean('aisle-right', [U[2], U[1], G[2], U[3]], 'east')
    const eaves = up + tall
    const ridge = gable('roof', U, eaves, 55, 'y', { overhang: 0.6, horn: 1.25, lit: true })
    // A tower that rides on the ridge, with two roofs of its own.
    const [cx, cy] = [mid, (U[1] + U[3]) / 2]
    const tier = (id, half, from, to, pitch) => {
      add(`${id}-walls`, 'tower on the ridge', [box(0, 0, from, 2 * half, 2 * half, to - from, gableWood), ...[0, 90, 180, 270].map((turn) => ({ ...board([[-half * 0.55, to - 0.75], [half * 0.55, to - 0.75], [half * 0.55, to - 0.3], [0, to - 0.12], [-half * 0.55, to - 0.3]], -0.03, 0.03, '#ffd98a'), at: [R(Math.sin(turn * RAD) * half), R(-Math.cos(turn * RAD) * half), 0], rotate: turn }))], [cx, cy])
      roofs.push({ id, type: 'hip', rect: [cx - half, cy - half, cx + half, cy + half].map(R), eaves: R(to), pitch, overhang: 0.42, thickness: 0.18, surface: roofing, items: [] })
    }
    tier('tower-roof', 1.15, ridge - 1.4, ridge + 1.1, 50)
    tier('spire', 0.62, ridge + 1.5, ridge + 2.75, 57)
    const tip = ridge + 2.75 + 0.62 * Math.tan(57 * RAD)
    add('vane', 'weather vane', [{ shape: 'cylinder', size: [0.07, 0.07, 1.5], at: [0, 0, R(tip)], surface: 'iron' }, board([[0.04, tip + 0.95], [0.75, tip + 1], [0.55, tip + 1.15], [0.75, tip + 1.35], [0.04, tip + 1.35]], -0.015, 0.015, '#c79a3c')], [cx, cy])
    // A porch of its own before the door.
    const pw = 1.55
    gable('porch-roof', [mid - pw, y0 - 1.75, mid + pw, y0], 2.95, 50, 'y', { overhang: 0.4, thickness: 0.2, closed: [true, false], horn: 0.6 })
    add('porch-floor', 'floor of the porch', [box(0, 0, 0, 3.3, 1.8, level - 0.06, 'planks:#8b7052')], [mid, y0 - 0.95])
    stepAt(mid, y0 - 2.05)
    const us = [-pw + 0.12, pw - 0.12]
    add('porch', 'porch', [...posts(us, 0.12, level - 0.08, 2.9), ...brace(us, 0.12, 2.9), box(-pw + 0.12, 0.9, 2.78, 0.2, 1.7, 0.18, carved), box(pw - 0.12, 0.9, 2.78, 0.2, 1.7, 0.18, carved)], [mid, y0 - 1.75])
  }

  // ---------- in the yard ----------
  const back = Math.max(...floors[0].walls.flatMap(({ from, to }) => [from[1], to[1]])) + 0.2
  const spare = P - back
  if (!isHall && set.stores && spare > 5.2 && dice.chance('store', 0.55)) store(free > 0 ? W - 2.3 : 2.3, P - 2, 0)
  if (!isHall && dice.chance('pile', 0.7)) {
    const x = free > 0 ? floors[0].walls[1].from[0] + T / 2 : floors[0].walls[3].from[0] - T / 2
    pile('pile', [x + free * 0.5, (floors[0].walls[1].from[1] + back) / 2], 90, 8)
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
    name: `Log ${kind} ${plot.id}`,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, R(W), R(P)], zones: [] },
    materials: {},
    floors,
    roofs,
    objects,
  }
}
