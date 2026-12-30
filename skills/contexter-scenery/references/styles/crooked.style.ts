import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A crooked town out of a fairy tale.
// Tall and narrow houses that lean to one side, each storey a little further out than the one below it,
// under steep bent roofs that end in a point; round windows, oriel turrets with witches' hats, chimneys that wind up.
// The walls of the rooms stand upright and square: what leans is a wedge outside of them.

export const meta = {
  about: 'A crooked town out of a fairy tale: tall houses that lean, bent roofs, turrets with hats of witches',
  roles: ['house', 'townhouse'],
  tags: ['fairy-tale', 'village', 'playful', 'medieval'],
} as const

const R = (n) => Math.round(n * 1000) / 1000
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const RAD = Math.PI / 180

export const hears = ['use']
export const room = { wide: [9.4, 12], deep: 15.5 }
// Without trees along the ways, which would hide the bent roofs.
export const outside = { square: 'fountain', avenue: 'none' }

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'gables', 'hats', 'turrets'], default: 'mixed',
    description: 'A bent gable to the street, a roof like a hat, or one of the two with a turret at the corner',
  },
  storeys: {
    type: 'string', enum: ['mixed', 'two', 'three'], default: 'mixed',
    description: 'Storeys below the roof',
  },
  bend: {
    type: 'integer', minimum: 0, maximum: 10, default: 6,
    description: 'How crooked everything is; 0: upright',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow', 'colorful'] }, { format: 'color' }], default: 'mixed',
    description: 'The plaster between the beams',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed', 'dark', 'bright'] }, { format: 'color' }], default: 'mixed',
    description: 'The shingles of roofs and turrets',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'All wood: beams, frames, brackets',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Doors and shutters',
  },
} as const

const PLASTER = {
  mixed: ['#efe3c8', '#e9d3a4', '#e6c9b0', '#d5d9c0', '#d9cfd9', '#f1e8d6', '#cfd8d6', '#e8c99a'],
  white: ['#f3ecdc', '#efe6d2', '#f5f0e4'],
  yellow: ['#ecd08a', '#e6c274', '#f0da9c'],
  colorful: ['#d98f78', '#8fb3a5', '#b39bc4', '#e2b45f', '#86a7c4', '#c98aa0'],
}
const DARK = ['#474f63', '#514660', '#4b5a52', '#5d4a45', '#3f5866']
const BRIGHT = ['#8a4a7a', '#3f7d86', '#b0533c', '#5b6fae', '#5f8a4a']
const ROOFS = { mixed: [...DARK, '#7a4a3c', '#4f6f78', '#6d4f74'], dark: DARK, bright: BRIGHT }
/** A color that is set; nothing for a word, which the dice are for. */
const own = (value) => (value[0] === '#' ? value : '')

const circle = (x, z, r, count = 20) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + 0.5) / count) * 2 * Math.PI
    return [R(x + Math.cos(a) * r), R(z + Math.sin(a) * r)]
  })
const mix = (a, b, t) => a + (b - a) * t

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const { wide: W, deep: P } = plot
  const isNear = (side) => plot.edges[side] === 'neighbour'
  const isHall = !plot.use && plot.id === 'square-1'
  const bend = set.bend / 5

  // ---------- colors ----------
  const wood = `wood:${own(set.wood) || dice.pick('wood', ['#4a3426', '#3d2c22', '#5a3f2c', '#46382f'])}`
  const plaster = PLASTER[set.walls] ? dice.pick('walls', PLASTER[set.walls]) : set.walls
  const wall = `plaster:${plaster}`
  const tiles = `rooftiles:${ROOFS[set.roof] ? dice.pick('roof', ROOFS[set.roof]) : set.roof}`
  const accent = `wood:${own(set.accent) || dice.pick('accent', ['#8c3b2e', '#2f6660', '#5a4a86', '#b57f2c', '#3f6a3c', '#7a3557'])}`
  const stone = `stone:${dice.pick('stone', ['#9a938a', '#8b8378', '#a59a8a'])}`
  const frame = '#efe6d0'
  const lit = '#ffd98a'

  // ---------- the body ----------
  const kind = isHall ? 'hats' : set.houses === 'mixed' ? dice.pick('kind', ['gables', 'gables', 'hats', 'turrets']) : set.houses
  const hasTurret = isHall || (kind === 'turrets' && (!use || W >= 11.4))
  const isHat = kind === 'hats' || (kind === 'turrets' && dice.chance('hat', 0.5))
  const storeys = isHall ? 3 : set.storeys === 'mixed' ? (dice.chance('three', plot.at === 'square' ? 0.55 : 0.35) ? 3 : 2) : { two: 2, three: 3 }[set.storeys]
  // It leans towards where there is no neighbour.
  const lean = isNear('left') && !isNear('right') ? 1 : isNear('right') && !isNear('left') ? -1 : dice.pick('lean', [-1, 1])
  const turretSide = isNear('right') && !isNear('left') ? -1 : isNear('left') && !isNear('right') ? 1 : -lean
  const T = 0.28
  const steps = Array.from({ length: storeys - 1 }, (_, i) => ({
    aside: lean * (use ? Math.min(bend, 0.42) : bend) * dice.between(`aside-${i}`, 0.24, 0.5) * (i && dice.chance('back', 0.35) ? -1 : 1),
    out: 0.2 + bend * dice.between(`out-${i}`, 0.08, 0.22),
    more: use ? 0.11 : dice.between(`more-${i}`, 0.05, 0.4),
  }))
  // The plot has room for all that hangs over: `reach` is what a roof or a turret needs on either side.
  const reach = [-1, 1].map((side) => (isHall || (hasTurret && side === turretSide) ? 1.45 : 0.6))
  const spread = steps.reduce((sum, { aside, more }) => sum + Math.abs(aside) + more, 0)
  const wide = use ? Math.min(W - reach[0] - reach[1] - spread + 0.48, dice.between('shop-width', 8.2, 9.1)) : clamp(W + 0.5 - reach[0] - reach[1] - spread, 5.7, isHall ? 7.2 : dice.between('wide', 6, 7.1))
  const deep = isHall ? 9.4 : dice.between('deep', 8.3, 9.6)
  const levels = [0.24]
  const highs = Array.from({ length: storeys }, (_, i) => R(i ? dice.between(`high-${i}`, 2.4, 2.65) : dice.between('high-0', 2.5, 2.8)))
  for (let i = 0; i < storeys - 1; i++) levels.push(R(levels[i] + highs[i] + 0.25))
  const boxes = [[0, 0, wide, deep]]
  for (const { aside, out, more } of steps) {
    const [x0, y0, x1, y1] = boxes[boxes.length - 1]
    boxes.push([x0 + aside - more / 2, y0 - out, x1 + aside + more / 2, y1])
  }
  const [least, most] = [Math.min(...boxes.map((b) => b[0])), Math.max(...boxes.map((b) => b[2]))]
  const shift = (W + reach[0] - reach[1]) / 2 - (least + most) / 2
  const front = 0.75 - boxes[storeys - 1][1] + (hasTurret ? 0.55 : 0) + dice.between('front', 0, 0.5)
  for (const box of boxes) box.splice(0, 4, ...[box[0] + shift, box[1] + front, box[2] + shift, box[3] + front].map(R))
  const top = R(levels[storeys - 1] + highs[storeys - 1])
  const roofBox = boxes[storeys - 1]

  /** How far the outside is from the wall at the foot and at the head of a storey: there it meets the next one. */
  const wedges = boxes.map((box, i) => {
    const next = boxes[i + 1]
    const last = boxes[i - 1]
    return {
      left: [last ? Math.max(0, box[0] - last[0]) : 0, next ? Math.max(0, box[0] - next[0]) : 0],
      right: [last ? Math.max(0, last[2] - box[2]) : 0, next ? Math.max(0, next[2] - box[2]) : 0],
    }
  })
  const feet = boxes.map((_, i) => (i ? levels[i] : 0.02))
  const heads = boxes.map((_, i) => (i < storeys - 1 ? levels[i + 1] - 0.25 : top))
  /** The outside of a storey at a height: from the left end to the right one. */
  const edge = (i, z) => {
    const t = (z - feet[i]) / (heads[i] - feet[i])
    return [boxes[i][0] - mix(wedges[i].left[0], wedges[i].left[1], t), boxes[i][2] + mix(wedges[i].right[0], wedges[i].right[1], t)]
  }

  const floors = []
  const objects = []
  const add = (id, name, parts) => parts.length && objects.push({ id, type: 'custom', name, position: [0, 0], rotation: 0, parts })
  /** Something flat that stands along the street, from `y0` to `y1`. */
  const board = (outline, y0, y1, surface, holes = undefined) => ({
    shape: 'outline', outline: outline.map((p) => p.map(R)), ...(holes?.length && { holes: holes.map((h) => h.map((p) => p.map(R))) }),
    thick: R(Math.abs(y1 - y0)), at: [0, R((y0 + y1) / 2), 0], surface,
  })
  /** A board is 5 m thick at most: what goes through the whole house is several of them. */
  const long = (outline, y0, y1, surface, holes = undefined) => {
    const count = Math.ceil((y1 - y0) / 4.9)
    return Array.from({ length: count }, (_, i) => board(outline, mix(y0, y1, i / count), mix(y0, y1, (i + 1) / count), surface, holes))
  }
  /** The same along the side: `u` goes to the back. */
  const sideBoard = (x0, x1, outline, surface, holes = undefined) => ({ ...board(outline, 0, x1 - x0, surface, holes), at: [R((x0 + x1) / 2), 0, 0], rotate: 90 })

  // ---------- storeys ----------
  const NAMES = [['ground-floor', 'Ground floor'], ['upper-floor', 'Upper floor'], ['top-floor', 'Top floor']]
  boxes.forEach(([x0, y0, x1, y1], i) => {
    const h = T / 2
    const c = [x0 + h, y0 + h, x1 - h, y1 - h].map(R)
    const ends = { south: [[c[0], c[1]], [c[2], c[1]]], east: [[c[2], c[1]], [c[2], c[3]]], north: [[c[2], c[3]], [c[0], c[3]]], west: [[c[0], c[3]], [c[0], c[1]]] }
    const [id, name] = NAMES[i]
    const walls = Object.entries(ends).map(([side, [from, to]]) => ({
      id: `${id}-${side}`, from, to, thickness: T, exterior: true, surface: i || dice.chance('stone-foot', 0.35) ? wall : wall, openings: [],
    }))
    floors.push({
      id, name, elevation: levels[i], height: highs[i], walls,
      rooms: [{ id: `${id}-room`, name, outline: [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]], floor: 'planks:#8f6a48', walls: 'plaster:#efe3cc' }],
    })
  })
  const wallOf = (i, side) => floors[i].walls.find(({ id }) => id.endsWith(side))

  // What leans.
  const wedgeParts = []
  boxes.forEach(([x0, y0, x1, y1], i) => {
    const [a, b] = [feet[i], heads[i]]
    const { left, right } = wedges[i]
    if (Math.max(...right) > 0.01) wedgeParts.push(...long([[x1 - 0.05, a], [x1 + right[0] + 0.004, a], [x1 + right[1] + 0.004, b], [x1 - 0.05, b]], y0, y1, wall))
    if (Math.max(...left) > 0.01) wedgeParts.push(...long([[x0 - left[0] - 0.004, a], [x0 + 0.05, a], [x0 + 0.05, b], [x0 - left[1] - 0.004, b]], y0, y1, wall))
  })
  add('wedges', 'leaning walls', wedgeParts)

  // ---------- openings and beams, front and back ----------
  const trims = []
  let count = 0
  /** A window with a crooked or a round frame; `u` along the front. */
  const windowAt = (i, isFront, u, isRound) => {
    const [x0, y0, x1, y1] = boxes[i]
    const id = `window-${++count}`
    const [w, h] = isRound ? [0.92, 0.92] : [0.92, 1.3]
    const sill = isRound ? 1 : 0.85
    const wall = wallOf(i, isFront ? 'south' : 'north')
    wall.openings.push({ id, type: 'window', width: w, height: h, sill, at: R(isFront ? u - x0 - T / 2 : x1 - T / 2 - u), surface: frame, panes: isRound ? 2 : 3 })
    const z = levels[i] + sill
    const [y, y2] = isFront ? [y0 - 0.13, y0 + 0.02] : [y1 - 0.02, y1 + 0.13]
    if (isRound) {
      trims.push(board(circle(u, z + h / 2, 0.68), y, y2, wood, [circle(u, z + h / 2, 0.44)]))
      return
    }
    const off = (name, by) => dice.between(`${id}-${name}`, -by, by) * Math.min(1.4, bend)
    const tilt = off('tilt', 0.07)
    const quad = (m, k) => [[u - w / 2 - m - tilt * k, z - m], [u + w / 2 + m - tilt * k, z - m + off('a', 0.05) * k], [u + w / 2 + m + tilt * k, z + h + m + off('b', 0.07) * k], [u - w / 2 - m + tilt * k, z + h + m]]
    trims.push(board(quad(0.13, 1), y, y2, wood, [quad(-0.03, 0.4)]))
    if (isFront && i < 2) {
      // Shutters that hang a little out of line.
      for (const side of [-1, 1]) {
        const s = off(`shutter-${side}`, 3)
        trims.push({ shape: 'box', size: [0.4, 0.06, R(h + 0.1)], at: [R(u + side * (w / 2 + 0.36)), R(y0 - 0.1), R(z - 0.05)], rotate: [0, R(s), 0], surface: accent })
      }
    }
  }
  /** The beams of a storey are one board with holes: posts that lean with it, and crossed ones between them. */
  const beams = (i, isFront, fields) => {
    const [, y0, , y1] = boxes[i]
    const [a, b] = [i ? feet[i] : levels[0] - 0.02, heads[i]]
    const post = 0.17
    const at = (f, z) => mix(...edge(i, z), f)
    const width = edge(i, a)[1] - edge(i, a)[0]
    const total = fields.reduce((sum, { size }) => sum + size, 0)
    let f = 0
    const holes = []
    const notch = []
    const middles = []
    for (const { size, type } of fields) {
      const [from, to] = [f, f + size / total]
      f = to
      const m = post / 2 / width
      const [p, q] = [from + (from ? m : 2 * m), to - (to < 0.999 ? m : 2 * m)]
      const [z0, z1] = [a + 0.14, b - 0.1]
      const [A, B, C, D] = [[at(p, z0), z0], [at(q, z0), z0], [at(q, z1), z1], [at(p, z1), z1]]
      middles.push({ type, u: at((from + to) / 2, (z0 + z1) / 2) })
      if (type === 'door') {
        notch.push([A[0], a], D, C, [B[0], a])
        continue
      }
      const k = 0.2
      const slope = (C[1] - A[1]) / Math.max(0.3, C[0] - A[0])
      const isNarrow = C[0] - D[0] < 0.62
      if (isNarrow) holes.push([A, B, C, D])
      else if (type === 'up') holes.push([[A[0] + k / 1.6, A[1]], B, [C[0], C[1] - (k / 1.6) * slope]], [[A[0], A[1] + (k / 1.6) * slope], [C[0] - k / 1.6, C[1]], D])
      else if (type === 'down') holes.push([A, [B[0] - k / 1.6, B[1]], [D[0], D[1] - (k / 1.6) * slope]], [[B[0], B[1] + (k / 1.6) * slope], C, [D[0] + k / 1.6, D[1]]])
      else holes.push([A, B, C, D])
    }
    const [l0, r0] = edge(i, a)
    const [l1, r1] = edge(i, b)
    const y = isFront ? [y0 - 0.07, y0 + 0.01] : [y1 - 0.01, y1 + 0.07]
    trims.push(board([[l0 - 0.03, a], ...notch, [r0 + 0.03, a], [r1 + 0.03, b], [l1 - 0.03, b]], y[0], y[1], wood, holes))
    return middles
  }

  const door = { w: 1.1, h: 2.1 }
  boxes.forEach((box, i) => {
    const isRound = dice.chance(`round-${i}`, i ? 0.5 : 0.25)
    const doorLeft = turretSide > 0
    const slim = { size: 0.95 }
    const fields = !i
      ? [{ size: hasTurret ? 1.6 : 2, type: 'door' }, { size: hasTurret ? 1 : 0.8, type: 'up' }, { size: hasTurret ? 1.7 : 2.25, type: 'window' }, { size: hasTurret ? 0.95 : 0.7, type: 'down' }]
      : dice.chance(`two-${i}`, 0.75)
        ? [{ ...slim, type: 'up' }, { size: 1.9, type: 'window' }, { size: 0.6, type: 'open' }, { size: 1.9, type: 'window' }, { ...slim, type: 'down' }]
        : [{ size: 1.4, type: 'down' }, { size: 2.1, type: 'window' }, { size: 1.4, type: 'up' }]
    // The turret takes the outermost part.
    if (i && hasTurret) fields.splice(0, fields.length, { size: 1, type: 'up' }, { size: 2.2, type: 'window' }, { size: 0.9, type: 'down' }, { size: 1.5, type: 'open' })
    if (!doorLeft) fields.reverse()
    for (const { type, u: field } of use && !i ? [] : beams(i, true, fields)) {
      if (type === 'window') windowAt(i, true, field, isRound)
      if (type !== 'door') continue
      const [x0, y0] = box
      const [least, most] = [x0 + T + door.w / 2 + 0.2, box[2] - T - door.w / 2 - 0.2]
      const u = clamp(field, least, most)
      wallOf(0, 'south').openings.push({ id: 'front-door', type: 'door', width: door.w, height: door.h, sill: 0, at: R(u - x0 - T / 2), surface: accent })
      // A pointed arch before it that leans as well.
      const z = levels[0]
      const tip = u + lean * bend * 0.1
      const arch = (m, point) => [[u - door.w / 2 - m, z + 0.01], [u + door.w / 2 + m, z + 0.01], [u + door.w / 2 + m, z + 1.35], [mix(u + door.w / 2 + m, tip, 0.35), z + 1.35 + (point - 1.35) * 0.62], [tip, z + point], [mix(u - door.w / 2 - m, tip, 0.35), z + 1.35 + (point - 1.35) * 0.62], [u - door.w / 2 - m, z + 1.35]]
      const [[l, foot], [r], ...over] = arch(-0.03, 2.08)
      const outside = arch(0.2, 2.42)
      trims.push(board([[l, foot], ...over.reverse(), [r, foot], ...outside.slice(1), outside[0]], y0 - 0.16, y0 + 0.02, wood))
      const lx = u + (u > (box[0] + box[2]) / 2 ? -1 : 1) * 1.02
      add('lantern', 'lantern', [
        { shape: 'box', size: [0.06, 0.4, 0.06], at: [R(lx), R(y0 - 0.2), R(z + 2)], surface: wood },
        { shape: 'cylinder', size: [0.2, 0.2, 0.28], at: [R(lx), R(y0 - 0.34), R(z + 1.66)], surface: lit, glow: true },
        { shape: 'cone', size: [0.34, 0.34, 0.24], at: [R(lx), R(y0 - 0.34), R(z + 1.93)], surface: '#3b3634' },
      ])
    }
    const back = i ? [{ size: 1.2, type: 'up' }, { size: 1.6, type: 'window' }, { size: 0.8, type: 'open' }, { size: 1.6, type: 'window' }, { size: 1.2, type: 'down' }] : [{ size: 1, type: 'down' }, { size: 1.6, type: 'window' }, { size: 1.2, type: 'up' }, { size: 1.6, type: 'window' }, { size: 1, type: 'down' }]
    for (const { type, u } of use && !i ? [] : beams(i, false, back)) if (type === 'window') windowAt(i, false, u, false)
    // The sides nobody stands close to: the same beams, leaning; where the wall is upright the window is a real one.
    for (const [side, amounts, x, sign] of [['west', wedges[i].left, box[0], -1], ['east', wedges[i].right, box[2], 1]]) {
      if (isNear(sign < 0 ? 'left' : 'right')) continue
      const isUpright = Math.max(...amounts) < 0.01
      const [a, b] = [i ? feet[i] : levels[0] - 0.02, heads[i]]
      const tall = b - a
      const tilt = Math.atan2(amounts[1] - amounts[0], heads[i] - feet[i]) / RAD
      const [v0, v1] = [box[1], box[3]]
      /** On the slope of this side: `v` goes to the back, `h` up from its foot. */
      const leaning = (outline, near, far, surface, holes = undefined) => ({
        ...board(outline, 0, far - near, surface, holes),
        at: [R(x + sign * (mix(...amounts, (a - feet[i]) / (heads[i] - feet[i])) + (near + far) / 2)), 0, R(a)],
        rotate: [R(sign * tilt), 0, 90],
      })
      const v = mix(v0, v1, hasTurret ? 0.62 : 0.5)
      const quad = (p, q, h0 = 0.14, h1 = tall - 0.1) => [[p, h0], [q, h0], [q, h1], [p, h1]]
      const crossed = (p, q, isUp) => {
        const [h0, h1, k] = [0.14, tall - 0.1, 0.13]
        const s = ((h1 - h0) / (q - p)) * k
        return isUp ? [[[p + k, h0], [q, h0], [q, h1 - s]], [[p, h0 + s], [q - k, h1], [p, h1]]] : [[[p, h0], [q - k, h0], [p, h1 - s]], [[q, h0 + s], [q, h1], [p + k, h1]]]
      }
      const holes = [...crossed(v0 + 0.2, v0 + 1.5, true), quad(v0 + 1.68, v - 0.95), quad(v - 0.78, v + 0.78), quad(v + 0.95, v1 - 1.68), ...crossed(v1 - 1.5, v1 - 0.2, false)]
      trims.push(leaning(quad(v0, v1, 0, tall), -0.01, 0.07, wood, holes.filter((hole) => hole.length < 4 || hole[1][0] - hole[0][0] > 0.2)))
      const h = levels[i] + 1.46 - a
      trims.push(leaning(circle(v, h, 0.68), -0.02, 0.13, wood, [circle(v, h, 0.44)]))
      if (isUpright) {
        const wall = wallOf(i, side)
        wall.openings.push({ id: `window-${++count}`, type: 'window', width: 0.92, height: 0.92, sill: 1, at: R(sign > 0 ? v - v0 - T / 2 : v1 - T / 2 - v), surface: frame, panes: 2 })
      } else trims.push(leaning(circle(v, h, 0.5), -0.02, 0.03, i === storeys - 1 ? lit : '#46545a'))
    }
    // A beam all around where the next storey begins; brackets under what hangs over.
    if (i === storeys - 1) return
    const next = boxes[i + 1]
    const [l, r] = [Math.min(edge(i, heads[i])[0], next[0] - wedges[i + 1].left[0]), Math.max(edge(i, heads[i])[1], next[2] + wedges[i + 1].right[0])]
    const inner = [Math.max(box[0], next[0]) + 0.2, box[1] + 0.2, Math.min(box[2], next[2]) - 0.2, box[3] - 0.2]
    trims.push({
      shape: 'outline', flat: true, thick: 0.25, at: [0, 0, R(heads[i])], surface: wood,
      outline: [[l - 0.06, next[1] - 0.09], [r + 0.06, next[1] - 0.09], [r + 0.06, next[3] + 0.09], [l - 0.06, next[3] + 0.09]].map((p) => p.map(R)),
      holes: [[[inner[0], inner[1]], [inner[2], inner[1]], [inner[2], inner[3]], [inner[0], inner[3]]].map((p) => p.map(R))],
    })
    const reach = box[1] - next[1]
    for (const f of use && !i ? [0.03, 0.97] : [0.03, 0.5, 0.97]) {
      const x = mix(box[0], box[2], f)
      trims.push(sideBoard(x - 0.09, x + 0.09, [[box[1] - 0.05, heads[i] - 0.75], [box[1] + 0.03, heads[i] - 0.75], [box[1] + 0.03, heads[i] + 0.02], [box[1] - reach, heads[i] + 0.02], [box[1] - reach, heads[i] - 0.13], [box[1] - reach * 0.45, heads[i] - 0.3]], wood))
    }
  })
  add('beams', 'beams and frames', trims)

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
    south.openings.push(entrance('front-door', 0.89, accent),
      { id: 'shop-window', type: 'window', at: R(x), width, height: 1.32, sill: 0.78, surface: wood, panes: 3 },
      entrance('flats-door', span + 1.28, wood))
    north.openings.push(entrance('yard-door', e - w - 1.1, wood),
      { id: 'stock-window', type: 'window', at: 3.75, width: 1.1, height: 1.1, sill: 0.85, surface: wood })

    const parts = []
    const iron = '#302e28'
    const z = ground.elevation
    const box = (u, out, up, a, b, h, surface, rest = false) => parts.push({
      shape: 'box', at: [R(u), R(-out), R(up)], size: [R(a), R(b), R(h)], surface, ...(rest && { rest }),
    })
    box((e - w) / 2, 0.03, 0, e - w + 0.28, 0.16, z, stone)
    box((e - w) / 2, 0.05, z + ground.height - 0.18, e - w + 0.3, 0.2, 0.24, wood)
    for (const u of [0, 1.69, span, e - w]) box(u, 0.06, z, 0.2, 0.2, ground.height, wood)
    // The head bows in the middle, like the lintels upstairs.
    parts.push(board([[left - 0.2, z + 2.16], [x, z + 2.08], [span - 0.12, z + 2.16],
      [span - 0.12, z + 2.36], [x, z + 2.24], [left - 0.2, z + 2.36]], -0.18, 0.02, wood))
    // The bottom shutter folds down onto two brackets, the top one shelters it.
    box(x, 0.36, z + 0.69, width + 0.2, 0.78, 0.09, accent, true)
    parts.push({ shape: 'box', at: [R(x), -0.37, R(z + 2.14)], size: [R(width + 0.24), 0.79, 0.07], rotate: [16, 0, 0], surface: accent })
    for (const side of [-1, 1]) {
      const u = x + side * (width / 2 - 0.16)
      box(u, 0.33, z + 0.57, 0.11, 0.66, 0.12, wood)
      box(u, 0.11, z + 0.24, 0.11, 0.17, 0.36, wood)
      box(u, 0.35, z + 0.677, 0.08, 0.66, 0.02, iron)
    }
    if (use === 'bakery') {
      const loaf = (u, v) => parts.push({ shape: 'sphere', at: [R(u), v, R(z + 0.78)], size: [0.43, 0.25, 0.2], surface: '#c38339' })
      for (const u of [-0.48, 0, 0.48]) loaf(x + u, -0.38)
    }
    // A projecting sign on two iron links.
    box(1.69, 0.72, z + 2.43, 0.07, 1.5, 0.07, iron)
    for (const out of [0.59, 1.19]) box(1.69, out, z + 2.19, 0.036, 0.036, 0.25, iron)
    parts.push({ shape: 'cylinder', size: [1.04, 0.78, 0.09], at: [1.645, -0.89, R(z + 1.93)], rotate: [90, 0, 90], surface: wood })
    for (const side of [-1, 1]) {
      parts.push({ shape: 'cylinder', size: [0.96, 0.7, 0.02], at: [R(1.69 + side * 0.04), -0.89, R(z + 1.93)], rotate: [90, 0, side * 90], surface: '#efcc85' })
      parts.push({ shape: 'text', text: use.toUpperCase(), at: [R(1.69 + side * 0.07), -0.89, R(z + 1.81)], rotate: side * 90, size: [0.88, 0.01, 0.24], surface: '#422613', font: 'serif' })
    }
    if (use === 'tavern') {
      const at = [R(span + 0.14), -0.57, 0]
      parts.push({ shape: 'turned', at, size: [0.76, 0.76, 0.94], profile: [[0.83, 0], [1, 0.46], [1, 0.54], [0.83, 1]], surface: 'wood:#99572d', rest: true })
      for (const up of [0.13, 0.74]) parts.push({ shape: 'cylinder', at: [at[0], at[1], up], size: [0.71, 0.71, 0.07], surface: iron })
    }
    objects.push({ id: 'market', name: 'Market stall', type: 'custom', parts, position: [w, R(s - 0.14)], rotation: 0 })
  }

  // ---------- the roof ----------
  const [x0, y0, x1, y1] = roofBox
  const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2]
  const w = x1 - x0
  // An outer wall without a storey right on it rises up to a roof over it. So the lid ends before each lower wall that stands further out.
  const isBare = (i, side) => i < storeys - 1 && (side ? boxes[i][2] - boxes[i + 1][2] : boxes[i + 1][0] - boxes[i][0]) > 0.12
  const lid = [Math.max(x0, ...boxes.map((b, i) => (isBare(i, 0) ? Math.max(b[0], boxes[i + 1][0] - T) : x0))) + T + 0.03, y0 + T, Math.min(x1, ...boxes.map((b, i) => (isBare(i, 1) ? Math.min(b[2], boxes[i + 1][2] + T) : x1))) - T - 0.03, y1 - T]
  const roofs = [{ id: 'lid', type: 'flat', rect: lid.map(R), eaves: top, pitch: 0, thickness: 0.06, overhang: 0, surface: '#8a7a66', items: [] }]
  const high = w * (isHall ? 1.05 : dice.between('high', isHat ? 0.95 : 0.9, isHat ? 1.2 : 1.12))
  const topLean = lean * bend * dice.between('top-lean', 0.8, 1.5) * dice.pick('top-side', [1, 1, -1])
  /** How wide the roof still is at a share of its height, and how far its middle has moved. */
  const narrow = (t) => Math.pow(1 - t, 1.28)
  const aside = (t) => topLean * Math.pow(t, 2.2)
  const apex = [mx + aside(1), top + high]
  let tipY = y0 - 0.3
  if (isHat) {
    const d = y1 - y0
    // Seen from the side it is longer: there it ends in a short ridge.
    const ridge = isHall ? 0.42 : dice.between('ridge', 0.08, 0.4)
    const backwards = bend * dice.between('backwards', -0.5, 0.5)
    tipY = my + backwards
    const sections = [[0.02, 1, 1.05], [0.13, 1.01, 1.06], ...[0.1, 0.22, 0.36, 0.52, 0.68, 0.84, 1].map((t) => [t * high + 0.1, t, 0])].map(([z, t, isBrim], k) =>
      k < 2
        ? [z, w + (k ? 1.1 : 1), d + (k ? 1.1 : 1), mx, my]
        : [z, Math.max(0.12, (w + 0.8) * narrow(t)), Math.max(0.16, (d + 0.8) * mix(narrow(t), 1, ridge * t)), mx + aside(t), my + backwards * t ** 2],
    )
    add('roof', 'bent roof', [{ shape: 'body', square: 1, sharp: true, sections: sections.map((s) => s.map(R)), at: [0, 0, top], surface: tiles }])
  } else {
    const shares = [0, 0.07, 0.18, 0.32, 0.48, 0.64, 0.8, 0.92, 1]
    const half = w / 2 + 0.5
    const drop = 0.32
    /** One side of it from the eaves to the tip, so much further in: the tip is where both sides meet. */
    const line = (side, by) => {
      const end = 1 - Math.pow(Math.max(0, by / half), 1 / 1.28)
      return [...shares.filter((t) => t < end - 0.02), end].map((t) => [mx + aside(t) + side * Math.max(0, half * narrow(t) - by), top - drop + (high + drop) * t])
    }
    const around = (by) => [...line(-1, by), ...line(1, by).reverse().slice(1)]
    const shell = [...around(-0.001), ...around(0.24).reverse()]
    add('roof', 'bent roof', long(shell, y0 - 0.45, y1 + 0.4, tiles))
    const under = (by) => {
      const points = around(by).filter(([, z]) => z > top + 0.03)
      const [a, b] = [points[0], points[points.length - 1]]
      return [[a[0], top + 0.005], ...points, [b[0], top + 0.005]]
    }
    const gable = []
    const shape = under(0.2)
    const eye = [mx + aside(0.3), top + high * 0.3]
    gable.push(board(shape, y0 + 0.02, y0 + 0.2, wall), board(shape, y1 - 0.2, y1 - 0.02, wall))
    // The beams in it: along its edge, and a round window with light.
    const inside = under(0.42).map(([x, z], k, all) => (k === 0 || k === all.length - 1 ? [mix(x, mx, 0.1), z + 0.2] : [x, Math.max(z, top + 0.24)]))
    gable.push(board(shape, y0 - 0.05, y0 + 0.03, wood, [inside]))
    gable.push(board(shape, y1 - 0.03, y1 + 0.05, wood, [inside]))
    gable.push(board(circle(...eye, 0.62), y0 - 0.12, y0 + 0.03, wood, [circle(...eye, 0.42)]))
    gable.push(board(circle(...eye, 0.44), y0 - 0.03, y0 + 0.03, dice.chance('lit', 0.5) ? lit : '#46545a'))
    // Struts up to it, and a collar over it.
    const sideAt = (t) => [mx + aside(t) - half * narrow(t) + 0.1, mx + aside(t) + half * narrow(t) - 0.1]
    const [c0, c1] = sideAt(0.55)
    const cz = top - drop + (high + drop) * 0.55
    for (const y of [[y0 - 0.06, y0 + 0.03], [y1 - 0.03, y1 + 0.06]]) {
      gable.push(board([[c0, cz - 0.17], [c1, cz - 0.17], [c1 - 0.05, cz], [c0 + 0.05, cz]], ...y, wood))
      for (const s of [-1, 1]) gable.push(board([[eye[0] + s * w * 0.36, top + 0.1], [eye[0] + s * (w * 0.36 - 0.24), top + 0.1], [eye[0] + s * 0.4, eye[1] + 0.35], [eye[0] + s * 0.5, eye[1] + 0.5], [eye[0] + s * w * 0.22, eye[1] - 0.15]], ...y, wood))
    }
    for (const [a, b] of [[0.03, 0.42], [0.42, 0.03]]) gable.push(board([[eye[0] - a, eye[1] - b], [eye[0] + a, eye[1] - b], [eye[0] + a, eye[1] + b], [eye[0] - a, eye[1] + b]], y0 - 0.06, y0 + 0.02, wood))
    add('gables', 'gables', gable)
  }
  // Out of its tip a ball and a spike.
  add('tip', 'tip of the roof', [
    { shape: 'cylinder', size: [0.09, 0.09, 1.1], top: 0.3, at: [R(apex[0]), R(tipY), R(apex[1] - 0.05)], surface: '#3b3634' },
    { shape: 'sphere', size: [0.26, 0.26, 0.26], at: [R(apex[0]), R(tipY), R(apex[1] + 0.25)], surface: '#c79a3c' },
  ])

  // ---------- the turret ----------
  if (hasTurret) {
    const parts = []
    const both = isHall ? [turretSide, -turretSide] : [turretSide]
    for (const side of both) {
      const name = side > 0 ? 'right' : 'left'
      const r = isHall ? 1.05 : dice.between('turret', 0.9, 1.1)
      const isFromGround = !use && !isHall && dice.chance('from-ground', 0.4)
      const [cx, cy] = [side > 0 ? x1 : x0, y0]
      /** Three quarters of a circle: the last one is the room. */
      const pie = (i, r) => {
        const corner = [side > 0 ? boxes[i][2] - 0.12 : boxes[i][0] + 0.12, boxes[i][1] + 0.12]
        const arc = Array.from({ length: 16 }, (_, k) => {
          const a = (90 - side * 270 * (k / 15)) * RAD
          return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
        })
        return [...arc, corner].map((p) => p.map(R))
      }
      const first = isFromGround ? 0 : 1
      for (let i = first; i < storeys; i++) {
        const [a, b] = [i ? levels[i] : 0, i < storeys - 1 ? levels[i + 1] : top]
        parts.push({ shape: 'outline', flat: true, outline: pie(i, r), thick: R(b - a), at: [0, 0, R(a)], surface: wall })
        if (i) parts.push({ shape: 'outline', flat: true, outline: pie(i, r + 0.07), thick: 0.2, at: [0, 0, R(a - 0.22)], surface: wood })
      }
      if (!isFromGround) for (const [k, by] of [0.8, 0.52, 0.25].entries()) parts.push({ shape: 'outline', flat: true, outline: pie(0, r * by), thick: 0.24, at: [0, 0, R(levels[1] - 0.44 - k * 0.22)], surface: k % 2 ? wood : wall })
      const up = isHall ? 1.5 : dice.between('turret-up', 0.5, 1.1)
      parts.push({ shape: 'cylinder', size: [R(2 * r), R(2 * r), R(up)], at: [R(cx), R(cy), R(top)], surface: wall })
      parts.push({ shape: 'cylinder', size: [R(2 * r + 0.14), R(2 * r + 0.14), 0.16], at: [R(cx), R(cy), R(top + up - 0.12)], surface: wood })
      // A witch's hat.
      const tall = r * dice.between(`tall-${name}`, 2.7, 3.6)
      const off = [bend * dice.between(`hat-x-${name}`, -0.5, 0.5), bend * dice.between(`hat-y-${name}`, -0.3, 0.3)]
      const z = top + up
      const brim = 2 * r + 0.75
      parts.push({
        shape: 'body', sharp: true, at: [R(cx), R(cy), R(z)], surface: tiles,
        sections: [[0.02, brim * 0.96], [0.1, brim], ...[0.1, 0.25, 0.45, 0.7, 1].map((t) => [0.1 + tall * t, Math.max(0.06, brim * 0.86 * Math.pow(1 - t, 1.25))])].map(([h, d]) => [R(h), R(d), R(d), R(off[0] * ((h / tall) ** 2)), R(off[1] * ((h / tall) ** 2))]),
      })
      parts.push({ shape: 'sphere', size: [0.2, 0.2, 0.2], at: [R(cx + off[0]), R(cy + off[1]), R(z + tall + 0.05)], surface: '#c79a3c' })
      for (let i = 1; i < storeys; i++)
        for (const angle of [0, side * 62]) {
          const [dx, dy] = [Math.sin(angle * RAD), -Math.cos(angle * RAD)]
          const z = levels[i] + 1.45
          const pane = (from, to, outline, surface, holes = undefined) => ({ ...board(outline, from, to, surface, holes), at: [R(cx + dx * (r + (from + to) / 2)), R(cy + dy * (r + (from + to) / 2)), 0], rotate: R(angle) })
          const arch = (m) => [[-0.24 - m, z - 0.55 - m], [0.24 + m, z - 0.55 - m], [0.24 + m, z + 0.25], [0, z + 0.62 + m * 1.4], [-0.24 - m, z + 0.25]]
          parts.push(pane(-0.1, 0.09, arch(0.12), wood, [arch(0)]), pane(-0.1, 0.03, arch(0.01), i === storeys - 1 ? lit : '#46545a'))
        }
    }
    add('turret', 'turret', parts)
  }
  if (isHall) {
    // The town clock on a gable of its own over the front.
    const z = top + 1.75
    const y = y0 - 0.25
    const shape = (m) => [[mx - 1.35 - m, top + 0.1], [mx + 1.35 + m, top + 0.1], [mx + 1.2 + m, top + 1.3], [mx + 0.7 + m, top + 2.5 + m], [mx + lean * bend * 0.3, top + 4 + m * 2.4], [mx - 0.7 - m, top + 2.5 + m], [mx - 1.2 - m, top + 1.3]]
    add('clock', 'clock gable', [
      board(shape(0), y, y + 2.6, wall),
      board([...shape(0.22).slice(1), shape(0.22)[0], shape(-0.02)[0], ...shape(-0.02).slice(1).reverse()], y - 0.2, y + 2.9, tiles),
      board(circle(mx, z, 0.85, 26), y - 0.12, y + 0.02, wood),
      board(circle(mx, z, 0.72, 26), y - 0.16, y - 0.1, '#f3ead0'),
      { shape: 'box', size: [0.07, 0.03, 0.5], at: [R(mx), R(y - 0.17), R(z)], rotate: 0, surface: '#3b3634' },
      { shape: 'box', size: [0.4, 0.03, 0.07], at: [R(mx + 0.17), R(y - 0.17), R(z - 0.035)], surface: '#3b3634' },
    ])
  }

  // ---------- chimneys ----------
  const chimney = (id, x, y, from, to, winding) => {
    const at = (t, s) => [R(x + s * winding), R(y + s * winding * 0.4), R(mix(from, to, t))]
    const [cx, cy, cz] = at(1, 0.6)
    add(id, 'crooked chimney', [
      { shape: 'tube', path: [at(0, 0), at(0.3, 0.05), at(0.55, 1), at(0.78, 0.9), at(1, 0.6)], thick: 0.62, top: 0.8, surface: stone },
      { shape: 'cylinder', size: [0.72, 0.72, 0.13], at: [cx, cy, R(cz - 0.04)], surface: stone },
      { shape: 'cylinder', size: [0.26, 0.26, 0.4], at: [cx, cy, R(cz + 0.05)], surface: '#8a4f3a' },
    ])
  }
  const smoke = dice.pick('chimney-side', [-1, 1])
  chimney('chimney', mx + smoke * w * 0.24, my + (y1 - y0) * 0.2, top + 0.4, top + high * dice.between('chimney-high', 0.75, 0.95), smoke * 0.55 * bend)
  if (dice.chance('second-chimney', 0.35)) chimney('chimney-2', mx - smoke * w * 0.27, my + (y1 - y0) * 0.02, top + 0.4, top + high * 0.72, -smoke * 0.5 * bend)

  return {
    version: 1,
    name: `Crooked ${kind} ${plot.id}`,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, R(W), R(P)], zones: [] },
    materials: {},
    floors,
    roofs,
    objects,
  }
}
