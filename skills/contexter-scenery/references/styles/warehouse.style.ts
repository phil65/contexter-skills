import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// The old industry of a big city, of bricks: lofts with large windows of many panes and shops below, depots with loading
// docks under roofs of sheet metal, and low factories with saw-tooth roofs and a chimney. On the roofs stand water tanks,
// on the walls are faded painted signs.
//
// Behind each front lies the glass, one window a bay. Piers, bands and thin bars before it make many panes of it.

export const meta = {
  about: 'The old industry of a big city, of bricks: lofts with shops below, depots with loading docks, factories',
  roles: ['warehouse', 'factory', 'shop', 'flats'],
  tags: ['victorian', 'american', 'city', 'industrial', 'brick'],
} as const

export const hears = ['use']
export const room = { wide: [16, 24], deep: 18 }
export const outside = { gardens: 'none', signposts: false }

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'lofts', 'depots', 'factories'], default: 'mixed',
    description: 'Lofts with shops, depots with loading docks, or low factories with a chimney',
  },
  storeys: { type: 'integer', minimum: 2, maximum: 7, default: 5, description: 'About how many; factories have two or three at most' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'red', 'yellow', 'painted'] }, { format: 'color' }], default: 'mixed',
    description: 'The bricks, or paint over them; a color of your own is on both',
  },
  roof: { type: 'string', format: 'color', default: '#7f7a72', description: 'Tar and gravel on the roofs, and sheet metal over the docks' },
  wood: { type: 'string', format: 'color', default: '#8a6a4c', description: 'Water tanks and crates' },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Roller doors, window bars and shop fronts',
  },
  signs: { type: 'boolean', default: true, description: 'Old words painted on the bricks' },
  tanks: { type: 'boolean', default: true, description: 'Water tanks on the roofs' },
  escapes: { type: 'boolean', default: true, description: 'Fire escapes of iron on the lofts' },
} as const

type P2 = [number, number]
type Range = readonly [number, number]
type Name = 'south' | 'east' | 'north' | 'west'
interface Face {
  parts: any[]
  half: number
  /** `along` from its middle, `out` before it, `up` over the ground. */
  box(along: Range, out: Range, up: Range, surface: string): void
  /** The same from end to end, and around a free corner. */
  strip(out: Range, up: Range, surface: string): void
  object(id: string, name: string, parts?: any[]): any
}

const NAMES: Name[] = ['south', 'east', 'north', 'west']
const PANE = 'lacquer:#3f5059'
const IRON = '#2b2d2f'
const WALL = 0.36
const BRICKS = {
  red: ['#9a4f3a', '#a65b43', '#8a4433', '#94553f'],
  yellow: ['#c2a077', '#b8946a', '#ccad86'],
  painted: ['#d8d2c4', '#8f9a94', '#b9b3a6', '#6f7f86'],
}
const WORDS = ['COLD STORAGE', 'DRY GOODS', 'PRINTING WORKS', 'TEA & SPICES', 'IRON WORKS', 'PAPER & TWINE', 'FURNITURE', 'COFFEE ROASTERS', 'ROPE & SAIL', 'GLASS & MIRRORS', 'BOOTS & SHOES', 'CANDY', 'PIANO FACTORY', 'SEEDS & GRAIN']
const SHOPS = ['GALLERY', 'HARDWARE', 'CAFE', 'LAMPS', 'PIANOS', 'TOOLS']

const r = (n: number) => Math.round(n * 1000) / 1000
const own = (value: string) => (value[0] === '#' ? value : '')
const range = (count: number) => Array.from({ length: Math.max(0, count) }, (_, i) => i)

/** What one sees between two points of the plan, with the house on the left as one goes from the first to the second. `free`: ends that boxes go around. */
function faceOf([ax, ay]: P2, [bx, by]: P2, free = [false, false]): Face {
  const long = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay))
  const rotation = r((Math.atan2(by - ay, bx - ax) * 180) / Math.PI)
  const parts: any[] = []
  const half = long / 2
  const box: Face['box'] = ([u0, u1], [v0, v1], [z0, z1], surface) => {
    if (u1 - u0 < 0.01 || v1 - v0 < 0.004 || z1 - z0 < 0.01) return
    parts.push({ shape: 'box', size: [r(u1 - u0), r(v1 - v0), r(z1 - z0)], at: [r((u0 + u1) / 2), r(-(v0 + v1) / 2), r(z0)], surface })
  }
  return {
    parts, half, box,
    strip: (out, up, surface) => box([-half - (free[0] ? out[1] : 0), half + (free[1] ? out[1] : 0)], out, up, surface),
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
  const { wide, deep } = plot
  const edges = { south: 'street', east: plot.edges.right, north: plot.edges.back, west: plot.edges.left }
  const isOpen = (name: Name) => edges[name] !== 'neighbour'
  const isStreet = (name: Name) => edges[name] === 'street' || edges[name] === 'square'

  const trades = plot.use?.some((one) => one !== 'home')
  const kind = plot.use ? 'lofts' : set.houses === 'mixed' ? dice.pick('kind', ['lofts', 'lofts', 'lofts', 'depots', 'depots', 'factories']) : set.houses
  const isDepot = kind === 'depots'
  const isFactory = kind === 'factories'
  const more = dice.whole('storeys', -1, 1)
  const storeys = isFactory ? Math.max(2, Math.min(3, set.storeys - 2 + more)) : Math.max(2, Math.min(7, set.storeys + more - (isDepot ? 1 : 0)))
  const start = isDepot ? 1.1 : 0.15
  const first = isDepot ? 4.2 : 4.5
  const each = 3.8
  const levels = range(storeys).map((k) => r(start + first + k * each))
  const top = levels.at(-1)!
  const levelOf = (k: number) => (k ? levels[k - 1]! : start)

  // ---- colors
  const stuff = set.walls === 'red' || set.walls === 'yellow' || set.walls === 'painted' ? set.walls : dice.pick('stuff', ['red', 'red', 'red', 'yellow', 'painted'])
  const wall = `brick:${own(set.walls) || dice.pick('wall', BRICKS[stuff as keyof typeof BRICKS])}`
  const party = `brick:${dice.pick('party', ['#a0705c', '#94705e', '#a88672'])}`
  const stone = `concrete:${dice.pick('stone', ['#cfc4ae', '#b9ae9a', '#a59c8c'])}`
  const accent = own(set.accent) || dice.pick('accent', ['#3f5a4c', '#5a3a33', '#3c4f63', '#77736a', '#8a4a34', '#2f3437'])
  const sheet = `metal:${set.roof}`
  const tar = `gravel:${set.roof}`

  // ---- the block
  const front = isDepot ? 2 : 0.75
  const yard = trades ? 2 : isOpen('north') ? 0.4 : dice.between('yard', 0, 2)
  const [x0, y0, x1, y1] = [isOpen('west') ? 0.35 : 0, front, wide - (isOpen('east') ? 0.35 : 0), deep - yard].map(r) as [number, number, number, number]
  const corners: P2[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  const outline = corners.map(([x, y], i): P2 => [r(x + (i === 0 || i === 3 ? 1 : -1) * (WALL / 2)), r(y + (i < 2 ? 1 : -1) * (WALL / 2))])
  const free = { south: [isOpen('west'), isOpen('east')], north: [isOpen('east'), isOpen('west')], east: [false, false], west: [false, false] }
  const faces = Object.fromEntries(NAMES.map((name, i) => [name, faceOf(corners[i]!, corners[(i + 1) % 4]!, free[name])])) as Record<Name, Face>
  const objects: any[] = []
  const others: any[] = []

  /** Of a window, over its floor. */
  const pane = { sill: 0.95, high: 2.25 }
  const pier = isFactory ? 0.7 : 0.8
  const baysOf = ({ half }: Face) => {
    const count = Math.max(2, Math.round((2 * half) / 4))
    const broad = (2 * half) / count
    return { broad, middles: range(count).map((i) => -half + (i + 0.5) * broad) }
  }
  const south = baysOf(faces.south)
  const entrance = dice.pick('entrance', [0, south.middles.length - 1])
  /** What is in a bay of the ground floor. */
  const groundOf = (name: Name, i: number) =>
    !isStreet(name) ? 'window'
      : name === 'south' && i === entrance ? 'door'
      : isDepot ? (name === 'south' ? 'gate' : 'window')
      : isFactory ? (name === 'south' && i === south.middles.length - 1 - entrance ? 'gate' : 'window')
      : plot.use ? 'window'
      : name === 'south' && dice.chance(`gate-${i}`, 0.18) ? 'gate' : 'shop'
  const gate = { wide: 2.7, high: isDepot ? 2.75 : 3 }
  const shop = { sill: 0.4, high: 2.75 }

  const openings = (name: Name, k: number) => {
    if (!isOpen(name) && name !== 'north') return []
    const face = faces[name]
    const { broad, middles } = baysOf(face)
    return middles.flatMap((at, i): any[] => {
      const place = { at: r(at + face.half - WALL / 2) }
      const what = k ? 'window' : groundOf(name, i)
      if (what === 'door') return [{ id: 'front-door', type: 'door', ...place, width: 1.3, height: 2.4, sill: 0, surface: accent }]
      if (what === 'gate') return [{ id: `gate-${name}-${i}`, type: 'garage', ...place, width: gate.wide, height: gate.high, sill: 0, surface: `metal:${accent}` }]
      if (what === 'shop') return [{ id: `shop-${name}-${i}`, type: 'window', ...place, width: r(broad - pier - 0.1), height: shop.high, sill: shop.sill, surface: IRON, panes: 3 }]
      return [{ id: `window-${k}-${name}-${i}`, type: 'window', ...place, width: r(broad - pier + 0.02), height: r(pane.high + 0.04), sill: r(pane.sill - 0.02), surface: '#4c5557', panes: 2 }]
    })
  }
  const floors = range(storeys).map((k) => ({
    id: `floor-${k}`, name: k ? `Floor ${k}` : 'Ground floor', height: r((k ? each : first) - 0.25), ...(!k && isDepot && { elevation: start }),
    walls: NAMES.map((name, i) => ({
      id: `wall-${k}-${name}`, from: outline[i]!, to: outline[(i + 1) % 4]!, thickness: WALL, exterior: true, surface: isOpen(name) ? wall : party, openings: openings(name, k),
    })),
    rooms: [{ id: `room-${k}`, name: 'Hall', outline, floor: k ? 'planks:#a98a66' : 'concrete', walls: wall }],
  }))

  if (trades) streetFloor(plot.use!)

  function streetFloor(wanted: readonly string[]) {
    const [[w, s], , [e, n]] = outline
    const face = faces.south
    face.strip([0, 0.43], [4.3, levels[0]!], stone)
    // Keep the first home entrance for the lobby. Fit the trades in street order.
    const lobby = 2.7
    const least = (use: string) => use === 'tavern' ? 5.3 : use === 'gallery' ? 3.8 : 3.4
    const row: string[] = []
    let spare = e - w - lobby
    for (const use of wanted) {
      if (use === 'home' && row.at(-1) === 'home') continue
      const take = use === 'home' && !row.includes('home') ? 0 : least(use)
      if (take > spare) break
      row.push(use)
      spare -= take
    }
    if (!row.includes('home')) row.push('home')
    const ground = floors[0]!
    const [south, , north] = ground.walls
    south!.openings = []
    north!.openings = []
    const door = (id: string, at: number, surface: string) => ({ id, type: 'door', at: r(at), width: 1.2, height: 2.5, sill: 0, surface })
    const centre = (w + e) / 2
    let x = w
    ground.rooms = row.map((word, i) => {
      const isLobby = i === row.indexOf('home')
      const use = word === 'home' ? undefined : word
      const a = x
      const b = i === row.length - 1 ? e : r(a + (isLobby ? lobby : least(word) + spare / (row.length - 1)))
      x = b
      if (i) ground.walls.push({ id: 'party-' + i, from: [a, s], to: [a, n], thickness: 0.18, exterior: false, openings: [] })
      const shade = isLobby ? IRON : own(set.accent) || dice.pick('shop-' + i, ['#384e44', '#5a3a33', '#3c4f63', '#873e30'])
      const entry = isLobby ? (a + b) / 2 : a + 1.06
      south!.openings.push(door(isLobby ? 'flats-door' : i ? 'door-' + i : 'front-door', entry - w, shade))
      if (!isLobby) {
        north!.openings.push(door('yard-door-' + i, e - b + 1.1, shade))
        const panes = Math.max(1, Math.round((b - a - 2) / 3.8))
        const pitch = (b - a - 2) / panes
        for (const j of range(panes)) {
          const at = a + 1.92 + pitch * (j + 0.5)
          south!.openings.push({ id: 'pane-' + i + '-' + j, type: 'window', at: r(at - w), width: r(pitch - 0.42),
            height: shop.high, sill: shop.sill, surface: IRON, panes: 3 })
          // Steel glazing bars divide the old loading bays.
          const u = at - centre
          face.box([u - pitch / 2 + 0.21, u + pitch / 2 - 0.21], [0, 0.13], [2.62, 2.7], IRON)
          face.box([u - pitch / 2, u + pitch / 2], [0, 0.23], [0, start + shop.sill], stone)
          face.box([u + pitch / 2 - 0.21, u + pitch / 2 + 0.21], [0, 0.28], [0, 3.4], wall)
        }
      }
      const [l, h] = [a - centre, b - centre]
      face.box([l - 0.24, l + 0.28], [0, 0.36], [0, 4.3], wall)
      if (i === row.length - 1) face.box([h - 0.24, h + 0.24], [0, 0.36], [0, 4.3], wall)
      face.box([l + 0.2, l + (isLobby ? lobby - 0.2 : 1.9)], [0, 0.26], [2.66, 3.4], stone)
      face.box([l + 0.18, h - 0.18], [0, 0.31], [3.3, 4.32], shade)
      if (use && set.signs) face.parts.push({ shape: 'text', text: use.toUpperCase(), font: 'serif',
        at: [r((l + h) / 2), -0.33, 3.5], size: [r(h - l - 0.94), 0.01, 0.6], surface: '#f5e5c4' })
      if (isLobby) face.box([l, h], [0, 1.05], [2.84, 3.04], IRON)
      return { id: 'unit-' + i, name: use ? 'Shop' : isLobby ? 'Lobby' : 'Rooms', ...(use && { use }),
        outline: [[a, s], [b, s], [b, n], [a, n]], floor: 'concrete', walls: 'plaster' }
    })
  }

  for (const name of NAMES) {
    const face = faces[name]
    const isFront = isOpen(name) || name === 'north'
    if (isFront) skin(face, name)
    if (name === 'south' && isDepot) dock(face)
    if (name === 'south' && kind === 'lofts' && set.escapes && dice.chance('escape', 0.6)) fireEscape(face)
    if (isFront) parapet(face, name)
    else {
      face.box([-face.half, face.half], [-0.3, 0.02], [top - 0.05, top + 0.8], party)
      face.box([-face.half, face.half], [-0.34, 0.04], [top + 0.8, top + 0.92], stone)
      oldSign(face, name)
    }
    objects.push(face.object(`facade-${name}`, 'Front'))
  }
  onRoof()
  objects.push({
    id: 'paving', type: 'custom', name: 'Paving', position: [r(wide / 2), r(deep / 2)], rotation: 0,
    parts: [{ shape: 'box', size: [wide, deep, 0.8], at: [0, 0, -0.7], surface: 'concrete:#b7b2a7' }],
  })

  /** Piers and bands of bricks, and the bars of the windows behind them. */
  function skin(face: Face, name: Name) {
    const { broad, middles } = baysOf(face)
    const isBack = name === 'north' && !isOpen(name)
    const [flat, thick] = [0.14, isBack ? 0.2 : 0.34]
    const low = levels[0]!
    const at = (i: number) => -face.half + i * broad
    const hasGround = !isStreet(name) && !(trades && name === 'north')
    const foot = hasGround ? -0.4 : low
    for (const i of range(middles.length + 1)) {
      const [left, right] = [i ? at(i) - pier / 2 : -face.half - (free[name][0] ? thick : 0), i < middles.length ? at(i) + pier / 2 : face.half + (free[name][1] ? thick : 0)]
      face.box([left, right], [0, thick], [foot, top], wall)
    }
    for (const k of range(storeys)) {
      if (k === 0 && !hasGround) {
        face.strip([0, flat], [low - 0.02, low + pane.sill], wall)
        continue
      }
      const [from, to] = [levelOf(k), levels[k]!]
      if (k === 0) face.strip([0, flat], [-0.4, from + pane.sill], wall)
      const head = from + pane.sill + pane.high
      face.strip([0, flat], [head, to + (k < storeys - 1 ? pane.sill : 0)], wall)
      // A sill and a lintel, all along behind the piers.
      face.strip([flat, flat + 0.08], [from + pane.sill - 0.12, from + pane.sill], stone)
      if (!isBack) face.strip([flat, flat + 0.05], [head, head + 0.26], stuff === 'painted' ? wall : 'brick:#7f4234')
      for (const z of [0.72, 1.5]) face.box([-face.half, face.half], [0.03, 0.095], [from + pane.sill + z - 0.025, from + pane.sill + z + 0.025], accent)
    }
    // Upright bars, through all storeys behind the bands.
    const bars = isBack ? 3 : 5
    for (const middle of middles)
      for (const i of range(bars - 1)) {
        const x = middle + ((i + 1) / bars - 0.5) * (broad - pier)
        face.box([x - 0.025, x + 0.025], [0.03, 0.1], [hasGround ? start + pane.sill : low + pane.sill, top - 0.3], accent)
      }
    // Somebody has painted a pane, or opened one.
    for (const i of range(Math.round(middles.length * storeys * 0.5))) {
      const id = `pane-${name}-${i}`
      const [m, k, c, row] = [dice.whole(`${id}-m`, 0, middles.length - 1), dice.whole(`${id}-k`, 1, storeys - 1), dice.whole(`${id}-c`, 0, bars - 1), i % 3]
      const span = (broad - pier) / bars
      const x = middles[m]! + ((c + 0.5) / bars - 0.5) * (broad - pier)
      const z = levelOf(k) + pane.sill + row * 0.75
      face.box([x - span / 2, x + span / 2], [0.03, 0.078 + i * 0.0006], [z, z + 0.72], dice.pick(`${id}-color`, ['#8fa3a6', '#a9b3ac', '#75878d', '#c0bda9']))
    }
    if (isStreet(name) && !(trades && (name === 'north' || name === 'south'))) groundFloor(face, name)
  }

  function groundFloor(face: Face, name: Name) {
    const { broad, middles } = baysOf(face)
    const [low, thick] = [levels[0]!, 0.4]
    const turned: any[] = []
    const isPlain = kind !== 'lofts'
    const stuffHere = isPlain ? wall : stone
    for (const i of range(middles.length + 1)) {
      const x = -face.half + i * broad
      const [left, right] = [i ? x - pier / 2 - 0.05 : -face.half - (free[name][0] ? thick : 0), i < middles.length ? x + pier / 2 + 0.05 : face.half + (free[name][1] ? thick : 0)]
      face.box([left, right], [0, thick], [-0.4, low], stuffHere)
      face.box([left - (i ? 0.04 : 0), right + (i < middles.length ? 0.04 : 0)], [0, thick + 0.05], [-0.4, start + 0.5], stone)
    }
    face.strip([0, 0.44], [low - 0.3, low + 0.02], stone)
    for (const [i, x] of middles.entries()) {
      const what = groundOf(name, i)
      const half = broad / 2 - pier / 2 - 0.05
      const head = start + (what === 'gate' ? gate.high : what === 'door' ? 2.4 : what === 'shop' ? shop.sill + shop.high : pane.sill + pane.high)
      face.box([x - half, x + half], [0, 0.2], [head, low - 0.28], what === 'shop' ? accent : wall)
      if (what === 'gate' || what === 'door') {
        const open = what === 'gate' ? gate.wide / 2 : 0.65
        for (const [from, to] of [[x - half, x - open], [x + open, x + half]] as const) face.box([from, to], [0, 0.2], [-0.4, head], wall)
        if (what === 'gate') {
          face.box([x - open, x + open], [0.05, 0.1], [start, head], accent)
          for (const n of range(Math.floor(gate.high / 0.3))) face.box([x - open, x + open], [0.09, 0.135], [start + 0.1 + n * 0.3, start + 0.16 + n * 0.3], accent)
        } else {
          face.box([x - 0.95, x + 0.95], [0.15, 0.3], [head, head + 0.2], stone)
          face.box([x - open, x + open], [0.18, 0.24], [head + 0.24, head + 0.9], PANE)
        }
      } else if (what === 'shop') face.box([x - half, x + half], [0, 0.16], [-0.4, start + shop.sill], accent)
      else {
        face.box([x - half, x + half], [0, 0.18], [-0.4, start + pane.sill], wall)
        for (const n of range(4)) face.box([x + ((n + 1) / 5 - 0.5) * 2 * half - 0.025, x + ((n + 1) / 5 - 0.5) * 2 * half + 0.025], [0.03, 0.1], [start + pane.sill, head], accent)
        for (const z of [0.72, 1.5]) face.box([x - half, x + half], [0.03, 0.095], [start + pane.sill + z - 0.025, start + pane.sill + z + 0.025], accent)
      }
      if (!plot.use && what === 'shop' && set.signs && dice.chance(`shop-${name}-${i}`, 0.5))
        turned.push({ shape: 'text', text: dice.pick(`shop-word-${name}-${i}`, SHOPS), size: [r(2 * half - 0.5), 0.01, 0.42], at: [r(x), -0.21, r(head + 0.2)], surface: '#e9e2cf' })
    }
    // Under the roof stands what the house was once for.
    if (!plot.use && name === 'south' && set.signs && storeys > 2 && dice.chance('name', 0.75)) {
      const z = levels[storeys - 2]! + pane.sill - 1.32
      face.box([-face.half + pier / 2 + 0.1, face.half - pier / 2 - 0.1], [0.3, 0.38], [z, z + 1.05], dice.pick('board', ['#33302d', '#40332c', '#e0d8c6', '#33302d']))
      const isDark = dice.pick('board', ['#33302d', '#40332c', '#e0d8c6', '#33302d']) !== '#e0d8c6'
      turned.push({ shape: 'text', text: dice.pick('word', WORDS), size: [r(2 * face.half - 2.4), 0.01, 0.86], at: [0, -0.39, r(z + 0.1)], surface: isDark ? '#d9cfb6' : '#4a3a30', font: 'serif' })
    }
    if (turned.length) others.push(face.object(`signs-${name}`, 'Signs', turned))
  }

  /** A platform as high as the bed of a truck, a roof over it that hangs on rods, and steps at the door. */
  function dock(face: Face) {
    const { broad, middles } = south
    const isLeft = entrance === 0
    const edge = middles[entrance]! + (isLeft ? 1 : -1) * (broad / 2 - 0.1)
    const [from, to] = isLeft ? [edge, face.half] : [-face.half, edge]
    face.box([from, to], [0, 1.75], [-0.4, start], 'concrete:#9c978c')
    face.box([from, to], [1.7, 1.8], [start - 0.22, start - 0.02], IRON)
    for (const i of range(Math.round((to - from) / 1.3))) face.box([from + 0.4 + i * 1.3, from + 0.65 + i * 1.3], [1.78, 1.9], [start - 0.75, start - 0.3], '#26282a')
    const steps = 5
    const x = middles[entrance]!
    for (const i of range(steps)) face.box([x - 0.85, x + 0.85], [0, 0.55 + (steps - i) * 0.27], [i ? (i * start) / steps : -0.4, ((i + 1) * start) / steps - 0.01], 'concrete:#a8a398')
    // The roof over the platform, a little lower at its edge.
    const z = start + gate.high + 0.42
    const [left, right] = [from + 0.1, to - 0.1]
    const rods = range(Math.round((right - left) / 3) + 1).map((i) => left + 0.3 + (i * (right - left - 0.6)) / Math.round((right - left) / 3))
    others.push(face.object('dock-roof', 'Roof over the dock', [
      { shape: 'box', size: [r(right - left), 2, 0.09], at: [r((left + right) / 2), -1.1, r(z)], rotate: [5, 0, 0], surface: sheet },
      ...rods.map((u) => ({ shape: 'box', size: [0.04, 0.04, 2.25], at: [r(u), -1.9, r(z + 0.05)], rotate: [-54, 0, 0], surface: IRON })),
    ]))
    face.box([left, right], [2.06, 2.12], [z - 0.24, z + 0.02], accent)
    // Crates wait there.
    for (const i of range(dice.whole('crates', 0, 3))) {
      const u = from + 0.7 + dice.between(`crate-${i}`, 0, Math.max(0.1, to - from - 1.4))
      const isFree = middles.every((m, k) => k === entrance || Math.abs(u - m) > gate.wide / 2 + 0.45)
      if (isFree) face.box([u - 0.4, u + 0.4], [0.45, 1.2], [start, start + dice.between(`crate-high-${i}`, 0.55, 1)], `planks:${set.wood}`)
    }
  }

  function parapet(face: Face, name: Name) {
    const isPlain = !isStreet(name)
    face.strip([-0.32, 0.36], [top - 0.02, top + 0.85], isPlain && !isOpen(name) ? party : wall)
    face.strip([-0.36, isPlain ? 0.4 : 0.5], [top + 0.85, top + 1], stone)
    if (isPlain) return
    // Bricks that stand out like teeth, under the edge.
    face.strip([0.3, 0.44], [top + 0.55, top + 0.86], wall)
    const teeth = Math.round((2 * face.half) / 0.8)
    for (const i of range(teeth)) {
      const x = -face.half + ((i + 0.5) * 2 * face.half) / teeth
      face.box([x - 0.16, x + 0.16], [0.3, 0.43], [top + 0.2, top + 0.56], wall)
    }
  }

  /** On a wall one sees over the roofs next door, as far as they are lower. */
  function oldSign(face: Face, name: Name) {
    if (plot.use || !set.signs || storeys < 5 || !dice.chance(`old-${name}`, 0.7)) return
    const long = 2 * face.half - 3
    const z = top - 2.9
    face.box([-long / 2, long / 2], [0, 0.03], [z, z + 2.5], dice.pick(`old-board-${name}`, ['#5b4a42', '#4b5250', '#6b5546']))
    others.push(face.object(`old-sign-${name}`, 'Old sign', [
      { shape: 'text', text: dice.pick(`old-word-${name}`, WORDS), size: [r(long - 0.8), 0.01, 1.7], at: [0, -0.04, r(z + 0.4)], surface: '#cfc4aa', font: 'serif' },
    ]))
  }

  /** Platforms before one bay, and steps from one to the next. */
  function fireEscape(face: Face) {
    const { broad, middles } = south
    const at = middles[Math.floor(middles.length / 2)]!
    const [left, right] = [at - broad / 2 + 0.1, at + broad / 2 - 0.1]
    const [near, out] = [0.34, 1.16]
    for (const k of range(storeys - 1)) {
      const level = levels[k]! + 0.3
      face.box([left, right], [near, out], [level, level + 0.05], IRON)
      for (const z of [0.45, 0.9]) face.box([left, right], [out - 0.035, out], [level + z, level + z + 0.035], IRON)
      for (const x of range(5).map((i) => left + (i * (right - left)) / 4)) face.box([x - 0.018, x + 0.018], [out - 0.035, out], [level, level + 0.93], IRON)
      for (const x of [left, right]) face.box([x - 0.018, x + 0.018], [near, out], [level + 0.9, level + 0.935], IRON)
      if (k === storeys - 2) continue
      const long = right - left - 0.9
      const side = k % 2 ? -1 : 1
      const lean = ((Math.atan2(long, each) * 180) / Math.PI) * side
      const foot = (left + right) / 2 - (side * long) / 2
      for (const v of [0.52, 1])
        face.parts.push({ shape: 'box', size: [0.05, 0.03, r(Math.sqrt(long * long + each * each))], at: [r(foot), -v, r(level)], rotate: [0, r(lean), 0], surface: IRON })
      for (const i of range(9)) {
        const [x, z] = [foot + (side * long * (i + 1)) / 10, level + (each * (i + 1)) / 10]
        face.box([x - 0.1, x + 0.1], [0.52, 1], [z, z + 0.03], IRON)
      }
    }
  }

  function tank(x: number, y: number, z: number) {
    const [broad, legs] = [dice.between('tank', 2.6, 3.3), dice.between('legs', 2.2, 3.4)]
    const at = r(broad * 0.33)
    return {
      id: 'tank', type: 'custom', name: 'Water tank', position: [r(x), r(y)], rotation: 0, lift: r(z),
      parts: [
        { shape: 'box', size: [0.18, 0.18, r(legs)], at: [at, at, 0], mirror: 'xy', surface: IRON },
        { shape: 'box', size: [r(broad * 0.8), 0.1, 0.1], at: [0, at, r(legs * 0.45)], mirror: 'y', surface: IRON },
        { shape: 'box', size: [0.1, r(broad * 0.8), 0.1], at: [at, 0, r(legs * 0.45)], mirror: 'x', surface: IRON },
        { shape: 'box', size: [r(broad * 0.95), r(broad * 0.95), 0.14], at: [0, 0, r(legs)], surface: IRON },
        { shape: 'cylinder', size: [r(broad), r(broad), 3.1], at: [0, 0, r(legs + 0.14)], top: 0.94, surface: `planks:${set.wood}` },
        { shape: 'cylinder', size: [r(broad + 0.05), r(broad + 0.05), 0.07], at: [0, 0, r(legs + 0.8)], surface: IRON },
        { shape: 'cylinder', size: [r(broad), r(broad), 0.07], at: [0, 0, r(legs + 2)], surface: IRON },
        { shape: 'cone', size: [r(broad * 1.08), r(broad * 1.08), 1.1], at: [0, 0, r(legs + 3.24)], surface: 'metal:#6f6a63' },
      ],
    }
  }

  function onRoof() {
    const z = top + 0.25
    const [w, d] = [x1 - x0, y1 - y0]
    const at = (x: number, y: number): P2 => [r(x0 + x * w), r(y0 + y * d)]
    if (isFactory) return sawTeeth(z, w, d)
    const boxes: any[] = []
    const block = (x: number, y: number, size: [number, number, number], surface: string, up = 0) =>
      boxes.push({ shape: 'box', size: size.map(r), at: [r((x - 0.5) * w), r((y - 0.5) * d), r(up)], surface })
    const isLeft = dice.chance('lift-side', 0.5)
    const side = (x: number) => (isLeft ? x : 1 - x)
    // The head of the lift, a long skylight, a few fans.
    block(side(0.2), 0.7, [4, 4.4, 3.4], wall)
    block(side(0.2), 0.7, [4.2, 4.6, 0.18], tar, 3.4)
    block(side(0.66), 0.62, [1.9, d * 0.42, 0.5], '#8f8a80')
    block(side(0.66), 0.62, [1.6, d * 0.42 - 0.3, 0.75], 'lacquer:#8fa9b3')
    for (const i of range(3)) if (dice.chance(`fan-${i}`, 0.7)) block(side(0.86), 0.25 + i * 0.24, [0.9, 0.9, 0.9], '#a3a8a8')
    objects.push({ id: 'machines', type: 'custom', name: 'On the roof', position: at(0.5, 0.5), rotation: 0, lift: r(z), parts: boxes })
    if (set.tanks && dice.chance('has-tank', 0.8)) {
      const [x, y] = at(side(0.3), 0.24)
      others.push(tank(x, y, z))
    }
  }

  /** One slope after the other, each with glass in its upright side; behind them a chimney. */
  function sawTeeth(z: number, w: number, d: number) {
    const [long, high] = [w - 1, 1.9]
    const room = d - 4.6
    const count = Math.max(2, Math.round(room / 3.2))
    const run = room / count
    const slope = Math.sqrt(run * run + high * high)
    const lean = r((Math.atan2(high, run) * 180) / Math.PI)
    const parts: any[] = range(count).flatMap((i) => {
      const y = -d / 2 + 0.7 + i * run
      return [
        { shape: 'box', size: [r(long), r(slope + 0.1), 0.12], at: [0, r(y + run / 2), r(high / 2)], rotate: [lean, 0, 0], surface: tar },
        { shape: 'box', size: [r(long - 0.5), 0.06, r(high - 0.35)], at: [0, r(y + run - 0.02), 0.2], surface: PANE },
        ...range(6).map((k) => ({ shape: 'box', size: [0.07, 0.1, r(high - 0.2)], at: [r((k / 5 - 0.5) * (long - 0.4)), r(y + run), 0.08], surface: accent })),
        ...[-1, 1].map((side) => ({
          shape: 'outline', thick: 0.2, rotate: 90, at: [r(side * (long / 2 - 0.12)), r(y), 0], outline: [[0, 0], [r(run), 0], [r(run), r(high)]], surface: wall,
        })),
      ]
    })
    others.push({ id: 'saw-teeth', type: 'custom', name: 'Saw-tooth roof', position: [r((x0 + x1) / 2), r((y0 + y1) / 2)], rotation: 0, lift: r(z), parts })
    const tall = top + dice.between('chimney', 9, 15)
    others.push({
      id: 'chimney', type: 'custom', name: 'Chimney', position: [r(x0 + w * dice.pick('chimney-side', [0.18, 0.82])), r(y1 - 1.9)], rotation: 0,
      parts: [
        { shape: 'box', size: [2.7, 2.7, r(top + 1.8)], at: [0, 0, 0.2], surface: wall },
        { shape: 'cylinder', size: [2.3, 2.3, r(tall - top - 1.8)], at: [0, 0, r(top + 2)], top: 0.68, surface: wall },
        { shape: 'cylinder', size: [1.85, 1.85, 0.5], at: [0, 0, r(tall - 0.3)], surface: stone },
        { shape: 'cylinder', size: [1.4, 1.4, 0.03], at: [0, 0, r(tall + 0.2)], surface: '#1f1d1c' },
      ],
    })
  }

  const [left, near, right, far] = [x0, y0, x1, y1]
  const isOver = ({ position: [x, y] }: any) => x > left && x < right && y > near && y < far
  const all = [...objects, ...others].map((thing) => (isOver(thing) ? fromCorner(thing) : thing))
  return {
    version: 1, name: { lofts: 'Brick loft', depots: 'Depot with a loading dock', factories: 'Factory' }[kind], materials: {}, objects: all, floors,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
    roofs: [{ id: 'roof', type: 'flat', rect: [x0, y0, x1, y1], eaves: top, overhang: 0, pitch: 0, surface: tar, items: [] }],
  } as House
}
