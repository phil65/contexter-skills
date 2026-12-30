import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// Rows of narrow town houses in a big city, two or three on each plot: steps with railings up to a raised door, bay
// windows, heavy cornices, and on some a ladder of iron for the case of fire. Behind them are small gardens.
//
// All houses of a plot are one block of walls with their windows. What makes them different lies before it: a front of
// boxes for each, with the color, the door and the cornice of its own.

export const meta = {
  about: 'Rows of narrow town houses in a big city, with steps up to the door, bay windows and heavy cornices',
  roles: ['townhouse', 'flats'],
  tags: ['victorian', 'american', 'city', 'brick', 'stone'],
} as const

export const room = { wide: [12, 21], deep: 18 }
export const outside = { gardens: 'none', signposts: false }
export const hears = ['use']

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'flat', 'bays', 'tenements'], default: 'mixed',
    description: 'Flat fronts, such with bay windows, or tenements with shops and fire escapes',
  },
  storeys: {
    type: 'string', enum: ['mixed', 'three', 'four', 'five'], default: 'mixed',
    description: 'Mixed: three or four, and more in the middle of the place and in tenements',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'brown', 'brick', 'painted'] }, { format: 'color' }], default: 'mixed',
    description: 'Brown stone, bricks, or fronts in many colors; a color of your own is on what is there',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'The cornices and the frames of doors and bay windows',
  },
  roof: { type: 'string', format: 'color', default: '#8b8780', description: 'Tar and gravel on the roofs' },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Doors, awnings and shop signs',
  },
  stoops: { type: 'boolean', default: true, description: 'Steps up to the doors; without them the houses begin at the pavement' },
  escapes: { type: 'boolean', default: true, description: 'Fire escapes of iron on the tenements' },
  signs: { type: 'boolean', default: true, description: 'Words over the shops' },
} as const

type P2 = [number, number]
type Range = readonly [number, number]
interface Face {
  parts: any[]
  half: number
  /** `along` from its middle, `out` before it, `up` over the ground. */
  box(along: Range, out: Range, up: Range, surface: string): void
  object(id: string, name: string, parts?: any[]): any
}

const PANE = 'lacquer:#3f5059'
const IRON = '#2b2d2f'
const WALL = 0.3
/** What a door and the stairs to the flats take beside a row of shops. */
const FLATS = 2.5
/** What nobody looks at is of cheap bricks. */
const PARTY = 'brick:#a5806c'
const WORDS = ['GROCERY', 'BOOKS', 'LAUNDRY', 'BARBER', 'CAFE', 'FLOWERS', 'BAKERY', 'RECORDS']
/** What a shop writes over its door, where that is another word than what it is. */
const SIGNS: Record<string, string> = { bookshop: 'BOOKS', florist: 'FLOWERS' }
const COLORS = {
  brown: ['#9d7c69', '#ab8b76', '#8a6b5b', '#b3937a', '#94786a', '#a07f74'],
  brick: ['#9a4f3c', '#a8604a', '#86422f', '#b5795c', '#8f5a48'],
  painted: ['#c9d3d0', '#d9c49a', '#a9bccb', '#cf9f8c', '#b7c4a0', '#e6ddcb', '#9fb0a8'],
}
const DOORS = ['#5a2a27', '#24433a', '#22364f', '#3a2f29', '#8c6a2e', '#1f2324']
const TRIMS = ['#3f2f29', '#ded5c2', '#2f4038', '#6a4a3a', '#4a4f55']

const r = (n: number) => Math.round(n * 1000) / 1000
const own = (value: string) => (value[0] === '#' ? value : '')
const range = (count: number) => Array.from({ length: Math.max(0, count) }, (_, i) => i)

/** What one sees between two points of the plan, with the house on the left as one goes from the first to the second. */
function faceOf([ax, ay]: P2, [bx, by]: P2): Face {
  const long = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay))
  const rotation = r((Math.atan2(by - ay, bx - ax) * 180) / Math.PI)
  const parts: any[] = []
  return {
    parts, half: long / 2,
    box: ([u0, u1], [v0, v1], [z0, z1], surface) => {
      if (u1 - u0 < 0.01 || v1 - v0 < 0.004 || z1 - z0 < 0.01) return
      parts.push({ shape: 'box', size: [r(u1 - u0), r(v1 - v0), r(z1 - z0)], at: [r((u0 + u1) / 2), r(-(v0 + v1) / 2), r(z0)], surface })
    },
    object: (id, name, these = parts) => ({ id, type: 'custom', name, position: [r((ax + bx) / 2), r((ay + by) / 2)], rotation, parts: these }),
  }
}

/** With its place told from the corner of the plot: one whose own point lies over a room would count as standing in it. */
function fromCorner(thing: any) {
  const [x, y] = thing.position
  const angle = (thing.rotation * Math.PI) / 180
  const [c, s] = [Math.cos(angle), Math.sin(angle)]
  const [across, along] = [x * c + y * s, y * c - x * s]
  const parts = thing.parts.flatMap(({ mirror, at: [u, v, z] = [0, 0, 0], ...part }: any) => {
    const [us, vs] = [mirror === 'x' || mirror === 'xy' ? [u, -u] : [u], mirror === 'y' || mirror === 'xy' ? [v, -v] : [v]]
    return us.flatMap((a) => vs.map((b) => ({ ...part, at: [r(a + across), r(b + along), z] })))
  })
  return { ...thing, position: [0, 0], parts }
}

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const { wide, deep, central, edges } = plot
  const isStreet = (edge: string) => edge === 'street' || edge === 'square'
  /** Shops are in tenements. Where the place says that there are none, nobody has a front for one. */
  const [west, east] = [isStreet(edges.left) ? 0.35 : 0, wide - (isStreet(edges.right) ? 0.35 : 0)].map(r) as P2
  const fronts = Math.max(1, Math.round((east - west - FLATS) / 6.6))
  const wanted = (plot.use ?? []).slice(0, fronts)
  const shops = wanted.some((use) => use !== 'home') ? wanted : []
  const kind = shops.length ? 'tenements' : set.houses !== 'mixed' ? set.houses
    : dice.pick('kind', plot.use ? ['flat', 'bays'] : central > 0.7 ? ['tenements', 'tenements', 'bays', 'flat'] : ['flat', 'flat', 'bays', 'bays', 'tenements'])
  const isTenement = kind === 'tenements'
  const storeys = set.storeys !== 'mixed' ? { three: 3, four: 4, five: 5 }[set.storeys]
    : dice.whole('storeys', 3, 4) + (isTenement ? 1 : central > 0.8 ? dice.whole('more', 0, 1) : 0)
  const hasStoop = set.stoops && !isTenement
  /** Of the first floor over the ground, and the storeys over that one. */
  const start = hasStoop ? 1.26 : 0.15
  const first = isTenement ? 3.9 : 3.5
  const each = 3.15
  const levels = range(storeys).map((k) => r(start + first + k * each))
  const top = levels.at(-1)!
  const levelOf = (k: number) => (k ? levels[k - 1]! : start)

  // ---- the block: before it are steps, or only the pavement
  const front = hasStoop ? 2.75 : 0.75
  const back = r(Math.min(deep - 0.4, front + dice.between('deep', 11, 12.4)))
  const count = shops.length ? fronts : Math.max(1, Math.round((east - west) / (isTenement ? 7.6 : 6.6)))
  /** Where all are shops, a door of its own at the east end leads up to those who live over them. */
  const aside = shops.length === count && shops.every((use) => use !== 'home') ? FLATS : 0
  const breadth = (east - west - aside) / count
  const split = r(east - aside)

  const objects: any[] = []
  const others: any[] = []
  const shades = set.walls === 'brown' || set.walls === 'brick' || set.walls === 'painted' ? set.walls : undefined
  /** A house of the row, with the colors it has. */
  const units = range(count).map((i) => {
    const pick = (name: string, list: readonly string[]) => dice.pick(`${name}-${i}`, list)
    const stuff = shades ?? pick('stuff', isTenement ? ['brick', 'brick', 'painted'] : kind === 'bays' ? ['painted', 'brown', 'brick'] : ['brown', 'brown', 'brown', 'brick']) as keyof typeof COLORS
    const paint = own(set.walls) || pick('wall', COLORS[stuff])
    return {
      i, from: west + i * breadth, to: west + (i + 1) * breadth + (i === count - 1 ? aside : 0),
      wall: `${stuff === 'brick' ? 'brick' : 'plaster'}:${paint}`,
      stone: stuff === 'brown' ? `plaster:${paint}` : `concrete:${pick('stone', ['#cbbfa9', '#b9ab95', '#a08672'])}`,
      trim: own(set.wood) || pick('trim', TRIMS),
      door: own(set.accent) || pick('door', DOORS),
      /** On which side the door is: neighbours mostly have it on the same. */
      isLeft: dice.chance('door-side', 0.5) !== dice.chance(`door-${i}`, 0.2),
      isTurned: stuff === 'brown',
      use: shops[i] === 'home' ? undefined : shops[i],
      hasShop: plot.use ? !!shops[i] && shops[i] !== 'home' : isTenement,
    }
  })
  type Unit = (typeof units)[number]
  /** The house with that door. */
  const stairsIn = aside ? units.at(-1) : undefined

  /** The middles of its windows along the front, from the left, and which of them is that of the door. */
  const columnsOf = (unit: Unit) => {
    const step = (breadth + (unit === stairsIn ? aside : 0) - 0.7) / 3
    const middles = [-1, 0, 1].map((k) => (unit.from + unit.to) / 2 + k * step)
    return { step, middles, door: isTenement ? 1 : unit.isLeft ? 0 : 2 }
  }
  /** The same on the ground, where that shop ends before the door to the flats. */
  const lowOf = (unit: Unit) => {
    if (unit !== stairsIn) return columnsOf(unit)
    const step = (breadth - 0.7) / 3
    return { step, middles: [-1, 0, 1].map((k) => (unit.from + split) / 2 + k * step), door: 1 }
  }
  const window = { wide: 1.05, sill: 0.62, high: first === 3.5 ? 2.15 : 2.1 }
  const shopWindow = { sill: 0.45, high: 2.35 }

  // ---- walls with their windows and doors
  const [w, s, e, n] = [west + WALL / 2, front + WALL / 2, east - WALL / 2, back - WALL / 2].map(r) as [number, number, number, number]
  const outline: P2[] = [[w, s], [e, s], [e, n], [w, n]]
  const FRAME = '#4a4f50'
  const frontOpenings = (k: number) => units.flatMap((unit) => {
    const { step, middles, door } = k ? columnsOf(unit) : lowOf(unit)
    const flats = { id: 'flats-door', type: 'door', at: r((split + east - WALL) / 2 - w), width: 1.05, height: 2.45, sill: 0, surface: unit.trim }
    return [...middles.flatMap((x, m) => {
      const id = `${k}-${unit.i}-${m}`
      const at = r(x - w)
      if (k === 0 && m === door)
        return [{ id: unit.i ? `door-${unit.i}` : 'front-door', type: 'door', at, width: 1.15, height: 2.45, sill: 0, surface: unit.door }]
      if (k === 0 && unit.hasShop)
        return [{ id: `shop-${id}`, type: 'window', at, width: r(step - 0.45), height: shopWindow.high, sill: shopWindow.sill, surface: '#3a3f41', panes: 2 }]
      return [{ id: `window-${id}`, type: 'window', at, width: window.wide, height: window.high, sill: window.sill, surface: FRAME, panes: 1 }]
    }), ...(k === 0 && unit === stairsIn ? [flats] : [])]
  })
  const backOpenings = (k: number) => units.flatMap((unit) => {
    const rear = (id: string | number, x: number) => ({
      id: `rear-${k}-${unit.i}-${id}`, type: 'window', at: r(e - x), width: 1.2, height: 1.6, sill: 0.8, surface: FRAME, panes: 2,
    })
    if (k || !unit.use) return [-1, 1].map((side) => rear(side, (unit.from + unit.to) / 2 + side * breadth * 0.24))
    // From the room behind a shop one gets out to the yard.
    const middle = unit.from + breadth / 2
    const yard = { id: `yard-door-${unit.i}`, type: 'door', at: r(e - middle - breadth * 0.24), width: 0.95, height: 2.1, sill: 0, surface: '#5b625c' }
    return [rear(-1, middle - breadth * 0.24), yard, ...(unit === stairsIn ? [rear(1, (split + east) / 2)] : [])]
  })
  const sideWindows = range(3).map((i) => (back - front) * (0.2 + 0.3 * i))
  const sideOpenings = (side: 'east' | 'west', k: number) => {
    const edge = side === 'east' ? edges.right : edges.left
    if (edge === 'neighbour') return []
    return sideWindows.map((from, i) => ({
      id: `side-${side}-${k}-${i}`, type: 'window', at: r(side === 'east' ? from - WALL / 2 : back - front - from - WALL / 2),
      width: window.wide, height: window.high, sill: window.sill, surface: FRAME, panes: 1,
    }))
  }
  const [firstUnit, lastUnit] = [units[0]!, units.at(-1)!]
  /** The ground floor from the left: each shop for itself, homes beside each other in one. */
  const spans: { from: number; to: number; use?: string }[] = []
  if (shops.length) {
    for (const unit of units) {
      const last = spans.at(-1)
      if (!unit.use && last && !last.use) last.to = unit.to
      else spans.push({ from: unit.from, to: unit === stairsIn ? split : unit.to, ...(unit.use && { use: unit.use }) })
    }
    if (stairsIn) spans.push({ from: split, to: east })
  }
  const floors = range(storeys).map((k) => {
    const wall = (id: string, i: number, surface: string, openings: any[]) => ({
      id: `${id}-${k}`, from: outline[i]!, to: outline[(i + 1) % 4]!, thickness: WALL, exterior: true, surface, openings,
    })
    return {
      id: `floor-${k}`, name: k ? `Floor ${k}` : 'Ground floor', height: r((k ? each : first) - 0.25), ...(!k && hasStoop && { elevation: start }),
      walls: [
        wall('front', 0, firstUnit.wall, frontOpenings(k)), wall('right', 1, edges.right === 'neighbour' ? PARTY : lastUnit.wall, sideOpenings('east', k)),
        wall('back', 2, PARTY, backOpenings(k)), wall('left', 3, edges.left === 'neighbour' ? PARTY : firstUnit.wall, sideOpenings('west', k)),
        ...(k ? [] : spans.slice(1).map(({ from: x }, i) => ({ id: `party-${i}`, from: [r(x), s], to: [r(x), n], thickness: 0.2, exterior: false, openings: [] }))),
      ],
      rooms: k || !spans.length ? [{ id: `room-${k}`, name: 'Rooms', outline, floor: 'planks', walls: 'plaster' }]
        : spans.map(({ from, to, use }, i) => {
          const [a, b] = [i ? r(from) : w, i < spans.length - 1 ? r(to) : e]
          return { id: `room-0-${i}`, name: use ? 'Shop' : 'Rooms', outline: [[a, s], [b, s], [b, n], [a, n]], floor: 'planks', walls: 'plaster', ...(use && { use }) }
        }),
    }
  })

  // ---- fronts
  for (const unit of units) {
    const face = faceOf([unit.from, front], [unit.to, front])
    const turned: any[] = []
    const { step, middles, door } = columnsOf(unit)
    const at = middles.map((x) => x - (unit.from + unit.to) / 2)
    const bay = kind === 'bays' ? (door === 0 ? (at[1]! + at[2]!) / 2 : (at[0]! + at[1]!) / 2) : undefined
    skin(unit, face, at, door)
    if (bay !== undefined) bayWindow(unit, bay, step + window.wide + 0.5)
    if (unit.hasShop) shopFront(unit, face, turned, lowOf(unit).middles.map((x) => x - (unit.from + unit.to) / 2), step)
    else entrance(unit, face, turned, at[door]!)
    cornice(unit, face)
    if (isTenement && set.escapes && dice.chance(`escape-${unit.i}`, 0.75)) fireEscape(face, at)
    objects.push(face.object(`facade-${unit.i}`, 'Front'))
    if (turned.length) others.push(face.object(`entrance-${unit.i}`, 'Entrance', turned))
    onRoof(unit)
    garden(unit)
  }
  for (const side of ['east', 'west'] as const) sideWall(side)
  objects.push({
    id: 'paving', type: 'custom', name: 'Paving', position: [r(wide / 2), r(back / 2)], rotation: 0,
    parts: [{ shape: 'box', size: [wide, back, 0.8], at: [0, 0, -0.7], surface: 'concrete:#bdb8ad' }],
  })

  /** Bricks or stone between the windows: upright strips, and bands behind them. */
  function skin(unit: Unit, face: Face, at: number[], door: number) {
    const [near, far] = [0.1, 0.16]
    const half = window.wide / 2
    const low = unit.hasShop ? levels[0]! : start
    const edges = [-face.half, ...at.flatMap((x) => [x - half, x + half]), face.half]
    for (let i = 0; i < edges.length; i += 2) face.box([edges[i]!, edges[i + 1]!], [0, far], [low, top], unit.wall)
    for (const k of range(storeys)) {
      if (k === 0 && unit.hasShop) continue
      const [from, to] = [levelOf(k), levels[k]!]
      const head = from + window.sill + window.high
      face.box([-face.half, face.half], [0, near], [head, to + (k < storeys - 1 ? window.sill : 0)], unit.wall)
      if (k === 0) for (const [m, x] of at.entries()) if (m !== door) face.box([x - half, x + half], [0, near], [from, from + window.sill], unit.wall)
      for (const [m, x] of at.entries()) {
        if (k === 0 && m === door) continue
        // A lintel, a sill, and the bar where the sashes meet.
        face.box([x - half - 0.14, x + half + 0.14], [0.05, 0.24], [head, head + 0.24], unit.stone)
        face.box([x - half - 0.1, x + half + 0.1], [0.05, 0.28], [from + window.sill - 0.12, from + window.sill], unit.stone)
        face.box([x - half, x + half], [0.03, 0.1], [from + window.sill + window.high / 2 - 0.03, from + window.sill + window.high / 2 + 0.03], unit.trim)
        if (dice.chance(`blind-${unit.i}-${k}-${m}`, 0.3))
          face.box([x - half, x + half], [0.03, 0.085], [head - window.high * dice.pick(`long-${unit.i}-${k}-${m}`, [0.3, 0.48]), head], '#d3ccb9')
      }
    }
    if (isTenement && !unit.hasShop) face.box([-face.half, face.half], [0, 0.22], [-0.4, start + 0.02], unit.stone)
    // The foot of the house, with the windows of the cellar.
    if (hasStoop) {
      face.box([-face.half, face.half], [0, 0.22], [-0.4, start - 0.1], unit.stone)
      face.box([-face.half, face.half], [0, 0.3], [start - 0.12, start + 0.06], unit.stone)
      for (const [m, x] of at.entries()) {
        if (m === door) continue
        face.box([x - half, x + half], [0.2, 0.26], [0.3, 0.95], PANE)
        for (const k of [-0.2, 0.2]) face.box([x + k - 0.015, x + k + 0.015], [0.25, 0.3], [0.28, 0.97], IRON)
      }
    }
  }

  /** Steps with railings, and a door between pillars under a hood. */
  function entrance(unit: Unit, face: Face, turned: any[], at: number) {
    const [low, high] = [start, start + 2.45]
    const half = 0.6
    face.box([at - 0.92, at - half], [0, 0.4], [low, high + 0.45], unit.trim)
    face.box([at + half, at + 0.92], [0, 0.4], [low, high + 0.45], unit.trim)
    face.box([at - half, at + half], [0, 0.12], [high + 0.02, high + 0.45], PANE)
    face.box([at - half, at + half], [0, 0.16], [high - 0.03, high + 0.05], unit.trim)
    face.box([at - 1.05, at + 1.05], [0, 0.62], [high + 0.45, high + 0.68], unit.stone)
    face.box([at - 0.95, at + 0.95], [0, 0.5], [high + 0.68, high + 0.86], unit.stone)
    if (!hasStoop) return
    const steps = 7
    const [rise, run, broad] = [(start - 0.02) / steps, 0.29, 0.95]
    // The first ones lie at the pavement; the upper end is as deep as the door is wide.
    const reach = (i: number) => 0.62 + (steps - i) * run
    for (const i of range(steps)) face.box([at - broad, at + broad], [0, reach(i + 1) + run], [i ? i * rise : -0.4, (i + 1) * rise], unit.stone)
    const long = steps * run
    const lean = (Math.atan2(start, long) * 180) / Math.PI
    for (const side of [-1, 1]) {
      const x = at + side * (broad - 0.06)
      for (const i of [0, 2, 4, 6]) {
        const out = reach(i + 1) + run / 2
        face.box([x - 0.02, x + 0.02], [out - 0.02, out + 0.02], [(i + 1) * rise, (i + 1) * rise + 0.86], IRON)
      }
      face.box([x - 0.025, x + 0.025], [0.2, 0.66], [start + 0.84, start + 0.9], IRON)
      face.box([x - 0.02, x + 0.02], [0.62, 0.66], [start, start + 0.86], IRON)
      turned.push({
        shape: 'box', size: [0.05, r(Math.sqrt(long * long + start * start)), 0.06],
        at: [r(x), r(-(0.62 + long / 2)), r(start / 2 + 0.86)], rotate: [r(lean), 0, 0], surface: IRON,
      })
    }
    // An iron fence at the pavement.
    const [left, right] = [-face.half + 0.05, face.half - 0.05]
    for (const [from, to] of [[left, at - broad - 0.05], [at + broad + 0.05, right]] as const) {
      if (to - from < 0.3) continue
      const out = front - 0.12
      for (const z of [0.25, 0.86]) face.box([from, to], [out - 0.015, out + 0.015], [z, z + 0.04], IRON)
      const bars = Math.round((to - from) / 0.4)
      for (const i of range(bars + 1)) {
        const x = from + ((to - from) * i) / bars
        face.box([x - 0.014, x + 0.014], [out - 0.014, out + 0.014], [0.08, 1], IRON)
      }
      if (to - from > 1.4 && dice.chance(`bed-${unit.i}`, 0.7)) {
        face.box([from + 0.15, to - 0.15], [out - 0.95, out - 0.2], [0.08, 0.2], 'sand:#7a5f48')
        face.box([from + 0.22, to - 0.22], [out - 0.88, out - 0.27], [0.18, 0.72], `grass:${dice.pick(`green-${unit.i}`, ['#6f9450', '#7fa35c', '#5f8547'])}`)
      }
    }
  }

  /** Three sides of glass from the first floor to the cornice. */
  function bayWindow(unit: Unit, middle: number, broad: number) {
    const x = (unit.from + unit.to) / 2 + middle
    const out = 0.85
    const [low, high] = [start - 0.1, top - 0.15]
    const y = front - 0.1
    const corners: P2[] = [[x - broad / 2, y], [x - broad / 2 + out * 0.8, y - out], [x + broad / 2 - out * 0.8, y - out], [x + broad / 2, y]]
    const surface = unit.isTurned ? unit.wall : unit.trim
    // Its floor and its roof; the three sides are boxes.
    others.push({
      id: `bay-${unit.i}`, type: 'custom', name: 'Bay window', position: [r(x), r(y)], rotation: 0,
      parts: [low, high - 0.1].map((z) => ({ shape: 'outline', flat: true, outline: corners.map(([a, b]) => [r(a - x), r(b - y)]), thick: 0.1, at: [0, 0, r(z)], surface })),
    })
    for (const i of range(3)) {
      const face = faceOf(corners[i]!, corners[i + 1]!)
      const post = i === 1 ? 0.22 : 0.16
      face.box([-face.half, face.half], [-0.12, 0], [low, high], surface)
      face.box([-face.half + post, face.half - post], [0, 0.03], [low + 0.6, high - 0.4], PANE)
      for (const side of [-1, 1]) {
        const at = side * (face.half - post / 2)
        face.box([at - post / 2, at + post / 2], [0, 0.09], [low, high], surface)
      }
      if (i === 1) face.box([-0.05, 0.05], [0, 0.075], [low, high], surface)
      for (const k of range(storeys)) {
        const [from, to] = [k ? levelOf(k) - 0.42 : low, levelOf(k) + window.sill]
        face.box([-face.half, face.half], [0, 0.12], [from, to], surface)
        face.box([-face.half, face.half], [0, 0.2], [to - 0.1, to], surface)
        face.box([-face.half + post, face.half - post], [0, 0.07], [to + 1.02, to + 1.08], surface)
      }
      face.box([-face.half, face.half], [0, 0.12], [levels.at(-1)! - 0.5, high], surface)
      objects.push(face.object(`bay-${unit.i}-${i}`, 'Bay window'))
    }
  }

  /** Two shop windows with the way in between them, and an awning. */
  function shopFront(unit: Unit, face: Face, turned: any[], at: number[], step: number) {
    const low = start + shopWindow.sill + shopWindow.high
    const high = levels[0]!
    const pane = (step - 0.45) / 2
    const stone = unit.trim
    // Beside the door to the flats the shop ends before that.
    const isLast = unit === stairsIn
    const right = isLast ? split - (unit.from + unit.to) / 2 : face.half
    const middle = (right - face.half) / 2
    const flats = (split + east - WALL) / 2 - (unit.from + unit.to) / 2
    const panes = [at[0]!, at[2]!]
    const edges = [-face.half, at[0]! - pane, at[0]! + pane, at[1]! - 0.58, at[1]! + 0.58, at[2]! - pane, at[2]! + pane, ...(isLast ? [flats - 0.53, flats + 0.53] : []), face.half]
    for (let i = 0; i < edges.length; i += 2) face.box([edges[i]!, edges[i + 1]!], [0, 0.2], [-0.4, low + 0.05], stone)
    for (const x of panes) face.box([x - pane, x + pane], [0, 0.14], [-0.4, start + shopWindow.sill], unit.door)
    face.box([at[1]! - 0.58, at[1]! + 0.58], [0, 0.1], [start + 2.47, low + 0.05], PANE)
    if (isLast) face.box([flats - 0.53, flats + 0.53], [0, 0.1], [start + 2.47, low + 0.05], PANE)
    face.box([-face.half, face.half], [0, 0.24], [low, high - 0.12], stone)
    face.box([-face.half, face.half], [0, 0.4], [high - 0.14, high + 0.08], unit.stone)
    if (set.signs && (unit.use || (!plot.use && dice.chance(`sign-${unit.i}`, 0.7)))) {
      const word = unit.use ? (SIGNS[unit.use] ?? unit.use.toUpperCase()) : dice.pick(`word-${unit.i}`, WORDS)
      face.box([-face.half + 0.35, right - 0.35], [0.22, 0.3], [low + 0.1, low + 0.72], unit.door)
      turned.push({ shape: 'text', text: word, size: [r(right + face.half - 1.6), 0.01, 0.4], at: [r(middle), -0.31, r(low + 0.21)], surface: '#f1ead8' })
    }
    if (dice.chance(`awning-${unit.i}`, 0.65)) {
      const long = right + face.half - 0.7
      const cloth = dice.chance(`stripes-${unit.i}`, 0.5) ? `stripes:${unit.door}` : unit.door
      turned.push({ shape: 'box', size: [r(long), 1.1, 0.04], at: [r(middle), -0.68, r(low - 0.32)], rotate: [36, 0, 0], surface: cloth })
      face.box([middle - long / 2, middle + long / 2], [1.1, 1.13], [low - 0.86, low - 0.62], cloth)
    }
  }

  /** On brackets, and as high as each house likes it. */
  function cornice(unit: Unit, face: Face) {
    const more = dice.between(`cornice-${unit.i}`, -0.12, 0.45)
    const [low, high] = [top - 0.32, top + 0.62 + more]
    const color = unit.isTurned ? unit.stone : unit.trim
    const inside: Range = [-face.half + 0.02, face.half - 0.02]
    face.box([-face.half, face.half], [-0.3, 0.2], [low, high], color)
    face.box(inside, [0.15, 0.3], [low, low + 0.14], color)
    face.box(inside, [0.15, 0.62], [high - 0.34, high - 0.12], color)
    face.box(inside, [-0.3, 0.74], [high - 0.13, high], color)
    const brackets = Math.round((2 * face.half) / 1.3)
    for (const i of range(brackets)) {
      const x = inside[0] + ((i + 0.5) * (inside[1] - inside[0])) / brackets
      face.box([x - 0.1, x + 0.1], [0.15, 0.5], [low + 0.12, high - 0.3], color)
    }
  }

  /** Platforms before the windows, and steps from one to the next. */
  function fireEscape(face: Face, at: number[]) {
    const [left, right] = [at[0]! - 0.75, at[1]! + 0.75]
    const out = 1.02
    for (const k of range(storeys - 1)) {
      const level = levels[k]! + 0.12
      face.box([left, right], [0.2, out], [level, level + 0.05], IRON)
      for (const z of [0.45, 0.9]) face.box([left, right], [out - 0.035, out], [level + z, level + z + 0.035], IRON)
      for (const x of [left, (left * 2 + right) / 3, (left + right * 2) / 3, right]) face.box([x - 0.018, x + 0.018], [out - 0.035, out], [level, level + 0.93], IRON)
      for (const x of [left, right]) face.box([x - 0.018, x + 0.018], [0.15, out], [level + 0.9, level + 0.935], IRON)
      if (k === storeys - 2) continue
      // Up to the next one, from the left and from the right in turn.
      const long = right - left - 0.8
      const lean = (Math.atan2(long, each) * 180) / Math.PI * (k % 2 ? -1 : 1)
      const foot = (left + right) / 2 - ((k % 2 ? -1 : 1) * long) / 2
      for (const v of [0.42, 0.86])
        face.parts.push({ shape: 'box', size: [0.05, 0.03, r(Math.sqrt(long * long + each * each))], at: [r(foot), -v, r(level)], rotate: [0, r(lean), 0], surface: IRON })
      for (const i of range(7)) {
        const x = foot + ((k % 2 ? -1 : 1) * long * (i + 1)) / 8
        face.box([x - 0.1, x + 0.1], [0.42, 0.86], [level + (each * (i + 1)) / 8, level + (each * (i + 1)) / 8 + 0.03], IRON)
      }
    }
  }

  /** At a street the side is a front as well, at a yard a plain wall. */
  function sideWall(side: 'east' | 'west') {
    const edge = side === 'east' ? edges.right : edges.left
    if (edge === 'neighbour') return
    const unit = side === 'east' ? lastUnit : firstUnit
    const x = side === 'east' ? east : west
    const face = side === 'east' ? faceOf([x, front], [x, back]) : faceOf([x, back], [x, front])
    const at = sideWindows.map((from) => (side === 'east' ? from - face.half : face.half - from))
    if (side === 'west') at.reverse()
    const half = window.wide / 2
    const ends = [-face.half, ...at.flatMap((x) => [x - half, x + half]), face.half]
    for (let i = 0; i < ends.length; i += 2) face.box([ends[i]!, ends[i + 1]!], [0, 0.16], [start, top], unit.wall)
    face.box([-face.half, face.half], [0, 0.22], [-0.4, start], unit.stone)
    face.box([-face.half, face.half], [0, 0.1], [start, start + window.sill], unit.wall)
    for (const k of range(storeys)) {
      const head = levelOf(k) + window.sill + window.high
      face.box([-face.half, face.half], [0, 0.1], [head, levels[k]! + (k < storeys - 1 ? window.sill : 0)], unit.wall)
      for (const u of at) {
        face.box([u - half - 0.14, u + half + 0.14], [0.05, 0.24], [head, head + 0.24], unit.stone)
        face.box([u - half - 0.1, u + half + 0.1], [0.05, 0.28], [levelOf(k) + window.sill - 0.12, levelOf(k) + window.sill], unit.stone)
        face.box([u - half, u + half], [0.03, 0.1], [head - window.high / 2 - 0.03, head - window.high / 2 + 0.03], unit.trim)
      }
    }
    const color = unit.isTurned ? unit.stone : unit.trim
    face.box([-face.half, face.half], [-0.3, 0.2], [top - 0.32, top + 0.5], color)
    face.box([-face.half, face.half], [-0.3, 0.5], [top + 0.3, top + 0.52], color)
    objects.push(face.object(`side-${side}`, 'Side'))
    // The garden has a wall at the street.
    if (isStreet(edge) && deep - back > 1) {
      const yard = side === 'east' ? faceOf([x, back], [x, deep]) : faceOf([x, deep], [x, back])
      yard.box([-yard.half, yard.half], [-0.25, 0], [-0.4, 2.1], unit.wall)
      yard.box([-yard.half, yard.half], [-0.3, 0.05], [2.1, 2.2], unit.stone)
      objects.push(yard.object(`garden-wall-${side}`, 'Garden wall'))
    }
  }

  /** Chimneys on the wall to the next house, a hatch, a skylight. */
  function onRoof(unit: Unit) {
    const z = top + 0.22
    const face = faceOf([unit.from, front], [unit.to, front])
    const long = back - front
    face.box([face.half - 0.14, face.half + (unit.i === count - 1 ? 0 : 0.14)], [-long + 0.02, -0.3], [top - 0.04, z + 0.42], PARTY)
    if (!unit.i) face.box([-face.half, -face.half + 0.14], [-long + 0.02, -0.3], [top - 0.04, z + 0.42], PARTY)
    const chimney = -long * dice.between(`chimney-${unit.i}`, 0.3, 0.7)
    face.box([face.half - 0.62, face.half - 0.1], [chimney - 0.7, chimney + 0.7], [z, z + 1.35], 'brick:#94604c')
    face.box([face.half - 0.68, face.half - 0.04], [chimney - 0.76, chimney + 0.76], [z + 1.35, z + 1.47], '#8d8880')
    for (const k of [-0.42, 0, 0.42]) face.box([face.half - 0.48, face.half - 0.24], [chimney + k - 0.12, chimney + k + 0.12], [z + 1.47, z + 1.9], '#b0694a')
    const x = -face.half * dice.between(`hatch-${unit.i}`, 0.05, 0.4)
    if (dice.chance(`stairs-${unit.i}`, 0.45)) {
      face.box([x - 1, x + 1], [-long * 0.72 - 1.4, -long * 0.72 + 1.2], [z, z + 2.2], 'brick:#a58673')
      face.box([x - 1.1, x + 1.1], [-long * 0.72 - 1.5, -long * 0.72 + 1.3], [z + 2.2, z + 2.32], '#77736c')
    } else {
      face.box([x - 0.8, x + 0.8], [-long * 0.62 - 1.1, -long * 0.62 + 1.1], [z, z + 0.35], '#8f979b')
      face.box([x - 0.7, x + 0.7], [-long * 0.62 - 1, -long * 0.62 + 1], [z + 0.35, z + 0.41], 'lacquer:#8fa9b3')
    }
    objects.push(face.object(`roof-${unit.i}`, 'On the roof'))
  }

  /** Grass behind the house, with boards to the next one. */
  function garden(unit: Unit) {
    const long = deep - back
    if (long < 1.5) return
    const face = faceOf([unit.from, back], [unit.to, back])
    const wood = dice.pick(`fence-${unit.i}`, ['#8a6f55', '#9a8268', '#75614e'])
    face.box([-face.half, face.half], [-long, 0], [-0.5, 0.07], `grass:${dice.pick(`lawn-${unit.i}`, ['#86a05c', '#7a9653', '#93a866'])}`)
    face.box([-face.half, face.half], [-1.5, 0], [-0.5, 0.12], 'paving')
    if (unit.i) face.box([-face.half - 0.04, -face.half + 0.04], [-long, 0], [0, 1.7], `planks:${wood}`)
    face.box([-face.half, face.half], [-long + 0.02, -long + 0.09], [0, 1.7], `planks:${wood}`)
    objects.push(face.object(`garden-${unit.i}`, 'Garden'))
    if (!dice.chance(`shrub-${unit.i}`, 0.7)) return
    const tall = dice.between(`tall-${unit.i}`, 1.2, 2.6)
    others.push({
      id: `shrub-${unit.i}`, type: 'custom', name: 'Shrub', position: [r(unit.from + breadth * dice.between(`shrub-x-${unit.i}`, 0.25, 0.75)), r(deep - 1.1)], rotation: 0,
      parts: [{ shape: 'turned', size: [1.6, 1.6, r(tall)], profile: [[0.5, 0], [1, 0.35], [0.8, 0.75], [0, 1]], at: [0, 0, 0], surface: `grass:${dice.pick(`leaves-${unit.i}`, ['#5f8547', '#6f9450', '#7d9c55'])}` }],
    })
  }

  const [left, near, right, far] = [west, front, east, back]
  const isOver = ({ position: [x, y] }: any) => x > left && x < right && y > near && y < far
  const all = [...objects, ...others].map((thing) => (isOver(thing) ? fromCorner(thing) : thing))
  return {
    version: 1, name: { flat: 'Row of brownstones', bays: 'Row with bay windows', tenements: 'Tenements' }[kind], materials: {},
    objects: all, floors,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
    roofs: [{ id: 'roof', type: 'flat', rect: [west, front, east, back], eaves: top, overhang: 0, pitch: 0, surface: `gravel:${set.roof}`, items: [] }],
  } as House
}
