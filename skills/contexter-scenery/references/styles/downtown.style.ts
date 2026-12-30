import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// The middle of a big city: glass towers, stepped towers of the twenties with piers and a crown, offices and flats of the
// sixties, and older houses with a heavy cornice. They are high in the middle of the place and low at its edge.
//
// Few large boxes instead of many small ones: behind each front lies the glass of its storeys, one window a bay. Before it
// piers go up through all storeys, and bands go across from one end to the other. What is left open between them are the windows.

export const meta = {
  about: 'The middle of a big city: towers of glass and of the twenties, offices, flats, older houses',
  roles: ['office', 'flats', 'tower'],
  tags: ['city', 'american', 'contemporary', 'art-deco', 'glass', 'stone'],
} as const

export const hears = ['use']
export const room = { wide: [14, 22], deep: 18 }
export const outside = { gardens: 'none', signposts: false }

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'glass', 'deco', 'office', 'flats', 'cornice'], default: 'mixed',
    description: 'Glass towers, stepped ones with a crown, offices, flats, or old ones with a cornice',
  },
  storeys: {
    type: 'integer', minimum: 4, maximum: 16, default: 15,
    description: 'Storeys in the middle of the place, some more or less; at its edge there are 4 to 6',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'stone', 'brick'] }, { format: 'color' }], default: 'mixed',
    description: 'Piers and walls; a color of your own is on the stone and the bricks that are there',
  },
  glass: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'The tint of the glass towers',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Tar and gravel on the roofs, and the metal of the crowns',
  },
  wood: { type: 'string', format: 'color', default: '#8a6a4c', description: 'The water tanks on the roofs' },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Awnings, shop signs and doors',
  },
  signs: { type: 'boolean', default: true, description: 'Words over the shops' },
  tanks: { type: 'boolean', default: true, description: 'Water tanks on the older roofs' },
} as const

type Name = 'south' | 'east' | 'north' | 'west'
type Rect = [number, number, number, number]
type Box = (from: number, to: number, near: number, far: number, low: number, high: number, surface: string) => void
interface Side {
  name: Name
  /** From its middle to each end. */
  half: number
  /** `from`, `to` along it from its middle, `near`, `far` out of it, `low`, `high` above the ground. */
  box: Box
  /** The same from end to end; it goes around a free corner. */
  strip(near: number, far: number, low: number, high: number, surface: string): void
  /** How far the ends reach out for something so thick, to close a free corner. */
  ends(far: number): [number, number]
  parts: any[]
  object(id: string, name: string): any
}

const SIDES: Name[] = ['south', 'east', 'north', 'west']
/** What the panes of all houses in a place are made of. */
const PANE = 'lacquer:#3f5059'
const DARK = '#2f3336'
/** No part is longer, and none lies higher over the foot of its thing. */
const LONGEST = 45
/** At a corner nothing reaches further than this: a side at a street has less room before it than the front. */
const CORNER = 0.75

const r = (n: number) => Math.round(n * 1000) / 1000
const own = (value: string) => (value[0] === '#' ? value : '')
const range = (count: number) => Array.from({ length: Math.max(0, count) }, (_, i) => i)
/** No thing stands higher; from there on its parts are moved up. */
const HIGHEST = 58
/** Puts a thing so high up. */
function raised(thing: any, z: number) {
  const lift = Math.min(z, HIGHEST)
  for (const part of thing.parts) part.at = [part.at[0], part.at[1], r(part.at[2] + z - lift)]
  return { ...thing, lift: r(lift) }
}
const inset = ([w, s, e, n]: Rect, by: number): Rect => [w + by, s + by, e - by, n - by]

/** A side of a block, to put boxes on. `lift`: from how high up. `free`: whether nothing is beside its left and its right end. */
function sideOf([w, s, e, n]: Rect, name: Name, lift = 0, free = [true, true]): Side {
  const [at, rotation, long] = {
    south: [[(w + e) / 2, s], 0, e - w],
    east: [[e, (s + n) / 2], 90, n - s],
    north: [[(w + e) / 2, n], 180, e - w],
    west: [[w, (s + n) / 2], 270, n - s],
  }[name] as [[number, number], number, number]
  const parts: any[] = []
  const half = long / 2
  const box: Box = (from, to, near, far, low, high, surface) => {
    if (to - from < 0.01 || far - near < 0.004 || high - low < 0.01) return
    const pieces = Math.ceil((high - low) / LONGEST)
    const tall = (high - low) / pieces
    for (const i of range(pieces))
      parts.push({
        shape: 'box', size: [r(to - from), r(far - near), r(tall)],
        at: [r((from + to) / 2), r(-(near + far) / 2), r(low - lift + i * tall)], surface,
      })
  }
  // Two sides share a corner: that of the south and the north has it.
  const goesAround = name === 'south' || name === 'north'
  const ends = (far: number): [number, number] =>
    [-half - (goesAround && free[0] ? Math.min(far, CORNER) : 0), half + (goesAround && free[1] ? Math.min(far, CORNER) : 0)]
  return {
    name, half, parts, box, ends,
    strip: (near, far, low, high, surface) => box(...ends(far), near, far, low, high, surface),
    object: (id, title) => ({
      id, type: 'custom', name: title, position: at.map(r), rotation, lift: r(lift), parts,
    }),
  }
}

/** How a front is divided. */
interface Skin {
  /** About how wide a bay is, and how many windows are side by side in it. */
  bay: number
  panes: number
  /** Over the floor. */
  sill: number
  high: number
  pier: { wide: number; out: number; surface: string }
  band: { out: number; surface: string }
  frame: string
  /** Thin posts between the windows of a bay, over the bands or behind them. */
  post?: { wide: number; out: number; surface: string }
  /** A thin line at the lower and the upper edge of each band. */
  line?: { high: number; out: number; surface: string }
}

/** Where the floors of so many storeys are; the last one is the roof. */
const levelsOf = (low: number, storeys: number, high: number) => range(storeys + 1).map((i) => r(low + i * high))

/** The middles of the bays of a side, and how wide each is. */
function baysOf(half: number, skin: Skin) {
  const count = Math.max(1, Math.round((2 * half) / skin.bay))
  const wide = (2 * half) / count
  return { wide, middles: range(count).map((i) => -half + (i + 0.5) * wide) }
}

/** Piers, bands and posts before the glass of some storeys. `glass`: with panes of its own, where there are no windows. */
function clad(side: Side, skin: Skin, levels: number[], { over = 0, glass = '' } = {}) {
  const [low, top] = [levels[0]!, levels.at(-1)!]
  const { pier, band, post, line } = skin
  const { wide, middles } = baysOf(side.half, skin)
  if (glass) side.box(-side.half, side.half, 0, 0.04, low, top, glass)
  for (const [i, level] of levels.entries()) {
    const from = i ? levels[i - 1]! + skin.sill + skin.high : low
    const to = i < levels.length - 1 ? level + skin.sill : top
    if (to - from < 0.05) continue
    side.strip(0, band.out, from, to, band.surface)
    if (line) {
      if (i) side.strip(band.out, band.out + line.out, from, from + line.high, line.surface)
      if (i < levels.length - 1) side.strip(band.out, band.out + line.out, to - line.high, to, line.surface)
    }
  }
  for (const i of range(middles.length + 1)) {
    const at = -side.half + i * wide
    const [left, right] = side.ends(pier.out)
    side.box(i ? at - pier.wide / 2 : left, i < middles.length ? at + pier.wide / 2 : right, 0, pier.out, low, top + over, pier.surface)
  }
  if (post)
    for (const middle of middles)
      for (const k of range(skin.panes - 1)) {
        const at = middle - wide / 2 + ((k + 1) * wide) / skin.panes
        side.box(at - post.wide / 2, at + post.wide / 2, 0.03, post.out, low, top, post.surface)
      }
}

const WORDS = ['DELI', 'BOOKS', 'COFFEE', 'FLOWERS', 'DINER', 'PHARMACY', 'BAKERY', 'TAILOR']
const NAMES = { glass: 'Glass tower', deco: 'Stepped tower', office: 'Office block', flats: 'Block of flats', cornice: 'Old commercial building' }
const KINDS = {
  high: ['glass', 'deco', 'deco', 'office', 'glass', 'flats'],
  middle: ['glass', 'office', 'flats', 'cornice', 'cornice', 'deco'],
  low: ['cornice', 'cornice', 'cornice', 'flats', 'office'],
} as const
const BRICKS = {
  usual: ['#9a5540', '#b07a58', '#8a4a3a', '#c39a72', '#a8684f'],
  flats: ['#b9876a', '#d8cdbb', '#a4614a', '#c7a98a'],
}
const STONES = { usual: ['#d9ccb2', '#cbbb9d', '#e2d8c4', '#c4b7a4'], office: ['#cfcac0', '#b7b1a6', '#ddd8cc', '#a9a8a4'] }
/** How often a house is of bricks. */
const OF_BRICK = { glass: 0, deco: 0.35, office: 0, flats: 0.8, cornice: 0.75 }

/** Metres: the ground floor, each one over it, and how high a roof may be. */
const HIGH = { first: 4.4, each: { glass: 3.45, deco: 3.35, office: 3.35, flats: 3.05, cornice: 3.35 }, most: 58 }
const FLOOR = 0.15
const WALL = 0.3
/** So far the front stands back, for steps, awnings and cornices, and a side at a street. */
const BACK = { front: 0.6, side: 0.3 }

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
  const { wide, deep, central } = plot
  const edges = { south: 'street', east: plot.edges.right, north: plot.edges.back, west: plot.edges.left }
  const isOpen = (name: Name) => edges[name] !== 'neighbour'
  const isStreet = (name: Name) => edges[name] === 'street' || edges[name] === 'square'

  // ---- how high it is, and what
  const inner = Math.pow(central, 1.5)
  const wanted = 4.8 + (set.storeys - 4.8) * inner + dice.between('more', -1.4, 1.8) * (0.5 + inner)
  const said = Math.max(4, Math.min(16, Math.round(wanted)))
  const size = said > 8 ? 'high' : said > 6 ? 'middle' : 'low'
  const trades = plot.use?.some((one) => one !== 'home')
  const kind = set.houses === 'mixed' ? dice.pick('kind', KINDS[size]) : set.houses
  const each = HIGH.each[kind]
  /** Their upper ones are parts, for no wall may be that high. */
  const isTall = kind === 'deco' && said > 11
  const storeys = isTall ? said + dice.whole('taller', 0, 5) : Math.min(said, 1 + Math.floor((HIGH.most - FLOOR - HIGH.first) / each))
  /** Of a stepped tower the upper ones are narrower. */
  const steps = kind !== 'deco' ? 0 : said > 8 ? 2 : 1
  const count = steps ? Math.max(3, Math.round(said * (steps > 1 ? 0.62 : 0.75))) : storeys
  const levels = levelsOf(FLOOR + HIGH.first, count - 1, each)
  const top = levels.at(-1)!

  // ---- colors
  const isBrick = set.walls === 'brick' || (set.walls !== 'stone' && dice.chance('brick', OF_BRICK[kind]))
  const shades = isBrick ? BRICKS[kind === 'flats' ? 'flats' : 'usual'] : STONES[kind === 'office' ? 'office' : 'usual']
  const wall = `${isBrick ? 'brick' : 'plaster'}:${own(set.walls) || dice.pick('wall', shades)}`
  const trim = `plaster:${dice.pick('trim', ['#e4dcca', '#d6ccb8', '#cfc8ba'])}`
  const party = `brick:${dice.pick('party', ['#a08a78', '#94705e', '#b0a090'])}`
  const accent = own(set.accent) || dice.pick('accent', ['#8f2f2a', '#2f5d4a', '#2c4a6b', '#b5762c', '#5a3550', '#34383c'])
  const tar = `gravel:${own(set.roof) || dice.pick('tar', ['#8d8a84', '#77736c', '#a39c90', '#6b6a69'])}`
  const metal = `metal:${own(set.roof) || dice.pick('crown', ['#6f9c8c', '#c9b27a', '#8d9aa0', '#7fa595'])}`
  const tint = own(set.glass) || dice.pick('tint', ['#5f8797', '#6d8f8a', '#57748f', '#7d8f96', '#8a7a62', '#4c6a7c'])
  const steel = dice.pick('steel', ['#c9ced1', '#3a3f43', '#8f979b'])

  // ---- how its fronts are divided
  const skins: Record<typeof kind, Skin> = {
    glass: {
      bay: 3.7, panes: 3, sill: 0.35, high: 2.3, frame: '#59666d',
      pier: { wide: 0.14, out: 0.22, surface: steel }, band: { out: 0.09, surface: `lacquer:${tint}` },
      post: { wide: 0.07, out: 0.17, surface: steel },
    },
    deco: {
      bay: 3.1, panes: 2, sill: 0.7, high: 1.85, frame: '#4a4640',
      pier: { wide: 0.85, out: 0.42, surface: wall },
      band: { out: 0.1, surface: dice.pick('spandrel', ['#6f675a', '#7f7462', '#5c5f5c', '#8c7a5e']) },
      post: { wide: 0.32, out: 0.24, surface: wall },
    },
    office: {
      bay: 3.6, panes: 3, sill: 0.95, high: 1.65, frame: '#4c5357',
      pier: { wide: 0.5, out: 0.34, surface: wall }, band: { out: dice.pick('ribbon', [0.2, 0.45]), surface: wall },
      post: { wide: 0.08, out: 0.13, surface: '#8b9195' },
    },
    flats: {
      bay: 3.8, panes: 2, sill: 0.85, high: 1.5, frame: '#5b5f60',
      pier: { wide: 1.35, out: 0.22, surface: wall }, band: { out: 0.16, surface: wall },
      post: { wide: 0.09, out: 0.1, surface: '#e6e2d8' },
    },
    cornice: {
      bay: 3, panes: 2, sill: 0.75, high: 1.95, frame: '#3d413f',
      pier: { wide: 0.95, out: 0.26, surface: wall }, band: { out: 0.18, surface: wall },
      post: { wide: 0.34, out: 0.22, surface: wall }, line: { high: 0.16, out: 0.12, surface: trim },
    },
  }
  const skin = skins[kind]

  // ---- the block
  const yard = trades ? 1.8 : isOpen('north') ? BACK.side : dice.between('yard', 0, 2.4)
  const rect = [isOpen('west') ? BACK.side : 0, BACK.front, wide - (isOpen('east') ? BACK.side : 0), deep - yard].map(r) as Rect
  const free = {
    south: [isOpen('west'), isOpen('east')], north: [isOpen('east'), isOpen('west')], east: [true, true], west: [true, true],
  }
  const foot = top > 40 ? 20 : 0
  const sides = Object.fromEntries(SIDES.map((name) => [name, sideOf(rect, name, foot, free[name])])) as Record<Name, Side>
  const objects: any[] = []
  /** What isn't made of upright boxes. */
  const others: any[] = []
  const entrance = Math.floor(baysOf(sides.south.half, skin).middles.length / 2)
  const isPlain = kind === 'glass' || kind === 'office'
  /** Of the shop windows, over the floor. */
  const shop = { sill: 0.35, high: HIGH.first - 1.3 }

  const [w, s, e, n] = inset(rect, WALL / 2).map(r) as Rect
  const outline: [number, number][] = [[w, s], [e, s], [e, n], [w, n]]
  const openings = (name: Name, k: number) => {
    // At the back all have windows: a yard is there.
    if (!isOpen(name) && name !== 'north') return []
    if (k === 0 && !isStreet(name)) return []
    const { half } = sides[name]
    const { wide: bay, middles } = baysOf(half, skin)
    return middles.map((at, i) => {
      const place = { at: r(at + half - WALL / 2) }
      const broad = (gap: number) => r(Math.min(bay - gap, 2 * (half - Math.abs(at)) - 2 * WALL - 0.1))
      if (k > 0)
        return {
          id: `window-${k}-${name}-${i}`, type: 'window', ...place, width: broad(Math.max(0.42, Math.min(0.7, skin.pier.wide * 0.6))),
          height: r(skin.high + 0.06), sill: r(skin.sill - 0.03), surface: skin.frame, panes: skin.panes,
        }
      if (name === 'south' && i === entrance)
        return { id: 'front-door', type: 'door', ...place, width: 1.7, height: 2.5, sill: 0, surface: isPlain ? '#4b5358' : accent }
      return {
        id: `shop-${name}-${i}`, type: 'window', ...place, width: broad(0.5), height: r(shop.high - shop.sill), sill: shop.sill,
        surface: '#3c4246', panes: 3,
      }
    })
  }
  const floors = range(count).map((k) => ({
    id: `floor-${k}`, name: k ? `Floor ${k}` : 'Ground floor', height: r((k ? each : HIGH.first) - 0.25),
    walls: SIDES.map((name, i) => ({
      id: `wall-${k}-${name}`, from: outline[i]!, to: outline[(i + 1) % 4]!, thickness: WALL, exterior: true,
      surface: !isOpen(name) ? party : kind === 'glass' ? skin.frame : wall, openings: openings(name, k),
    })),
    rooms: [{ id: `room-${k}`, name: k ? 'Rooms' : 'Lobby', outline, floor: k ? 'planks' : 'marble', walls: 'plaster' }],
  }))

  if (trades) streetFloor(plot.use!)

  function streetFloor(wanted: readonly string[]) {
    const side = sides.south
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
      const shade = isLobby ? DARK : own(set.accent) || dice.pick('shop-' + i, ['#8f2f2a', '#2f5d4a', '#2c4a6b', '#5a3550', '#34383c'])
      const entry = isLobby ? (a + b) / 2 : a + 1.06
      south!.openings.push(door(isLobby ? 'flats-door' : i ? 'door-' + i : 'front-door', entry - w, shade))
      if (!isLobby) {
        north!.openings.push(door('yard-door-' + i, e - b + 1.1, shade))
        const panes = Math.max(1, Math.round((b - a - 2) / 4.5))
        const pitch = (b - a - 2) / panes
        for (const j of range(panes)) {
          const at = a + 1.92 + pitch * (j + 0.5)
          south!.openings.push({ id: 'pane-' + i + '-' + j, type: 'window', at: r(at - w), width: r(pitch - 0.32),
            height: r(shop.high - shop.sill), sill: shop.sill, surface: skin.frame, panes: 2 })
          const u = at - centre
          side.box(u - pitch / 2, u + pitch / 2, 0, 0.2, 0, FLOOR + shop.sill, shade)
          side.box(u + pitch / 2 - 0.07, u + pitch / 2 + 0.07, 0, 0.2, 0, FLOOR + shop.high, steel)
        }
      }
      const [l, h] = [a - centre, b - centre]
      const low = FLOOR + shop.high
      side.box(l - 0.19, l + 0.24, 0, 0.34, 0, levels[0]!, trim)
      if (i === row.length - 1) side.box(h - 0.19, h + 0.19, 0, 0.34, 0, levels[0]!, trim)
      side.box(l + 0.24, isLobby ? h - 0.24 : l + 1.86, 0, 0.16, 2.66, low, PANE)
      side.box(l + 0.22, h - 0.22, 0.21, 0.36, low, low + 0.91, shade)
      side.box(l + 0.12, h - 0.12, 0, isLobby ? 1.06 : 0.46, low - 0.14, low, isLobby ? steel : shade)
      if (use && set.signs) side.parts.push({ shape: 'text', text: use.toUpperCase(),
        at: [r((l + h) / 2), -0.37, r(low + 0.18 - foot)], size: [r(h - l - 0.9), 0.01, 0.55], surface: '#fff3da', glow: true })
      return { id: 'unit-' + i, name: use ? 'Shop' : isLobby ? 'Lobby' : 'Rooms', ...(use && { use }),
        outline: [[a, s], [b, s], [b, n], [a, n]], floor: 'marble', walls: 'plaster' }
    })
  }

  for (const name of SIDES) {
    const side = sides[name]
    if (isOpen(name) || name === 'north') {
      clad(side, skin, levels, { over: kind === 'deco' ? 0.75 : 0 })
      blinds(side)
    } else if (count > 6) shaft(side)
    if (trades && (name === 'south' || name === 'north')) side.strip(0, 0.24, FLOOR + shop.high, levels[0]!, wall)
    else if (isStreet(name)) groundFloor(side)
    else if (isOpen(name) || name === 'north') side.strip(0, 0.14, -0.4, levels[0]!, wall)
    if (kind === 'flats' && (name === 'south' || (name === 'north' && isOpen(name)))) balconies(side)
    if (kind === 'cornice') cornice(side)
    // A wall around the roof.
    side.strip(-0.3, isOpen(name) || name === 'north' ? skin.band.out + 0.02 : 0.04, top - 0.05, top + 1, kind === 'glass' ? steel : wall)
    objects.push(side.object(`front-${name}`, 'Front'))
  }
  if (kind === 'glass' && storeys > 10 && dice.chance('braced', 0.4)) braces()
  if (steps) crown()
  else onRoof()
  // Paving up to the house, and a yard behind it.
  objects.push({
    id: 'yard', type: 'custom', name: 'Paving', position: [r(wide / 2), r(deep / 2)], rotation: 0,
    parts: [{ shape: 'box', size: [wide, deep, 0.8], at: [0, 0, -0.7], surface: 'concrete:#c4c0b6' }],
  })

  /** Here and there somebody has let down a blind. */
  function blinds(side: Side) {
    const { wide: bay, middles } = baysOf(side.half, skin)
    const pane = bay / skin.panes
    const taken = new Set<string>()
    for (const i of range(Math.round(count * middles.length * skin.panes * 0.09))) {
      const id = `blind-${side.name}-${i}`
      const [k, m, p] = [dice.whole(`${id}-k`, 0, count - 2), dice.whole(`${id}-m`, 0, middles.length - 1), dice.whole(`${id}-p`, 0, skin.panes - 1)]
      if (taken.has(`${k} ${m} ${p}`)) continue
      taken.add(`${k} ${m} ${p}`)
      const at = middles[m]! - bay / 2 + (p + 0.5) * pane
      const head = levels[k]! + skin.sill + skin.high
      const long = skin.high * dice.pick(id, [0.35, 0.5, 0.75, 1])
      side.box(at - pane / 2 + 0.03, at + pane / 2 - 0.03, 0.03, 0.085, head - long, head, dice.pick(`${id}-color`, ['#b9b8ae', '#9fabae', '#87989f', '#cbc6b6']))
    }
  }

  /** Over the roofs next door one sees this side as well. */
  function shaft(side: Side) {
    const [low, high] = [levels[4]!, top - 0.6]
    for (const at of [-0.5, 0.5].map((k) => k * side.half)) {
      side.box(at - 0.9, at + 0.9, 0, 0.03, low, high, PANE)
      for (const level of levels.slice(4, -1)) side.box(at - 0.95, at + 0.95, 0, 0.08, level + 2.4, Math.min(high, level + 0.9 + each), party)
    }
  }

  /** Shop windows between piers, a sign over them, awnings, and the way in. */
  function groundFloor(side: Side) {
    const { wide: bay, middles } = baysOf(side.half, skin)
    const stone = kind === 'glass' ? steel : kind === 'office' ? wall : trim
    const [low, high] = [FLOOR + shop.high, levels[0]!]
    const half = isPlain ? 0.28 : 0.42
    const reach = side.name === 'south' ? 1.05 : 0.75
    for (const i of range(middles.length + 1)) {
      const at = -side.half + i * bay
      for (const [out, more, from, to, surface] of [[0.3, 0, 0, low + 0.02, stone], [0.35, 0.05, -0.4, 0.5, isPlain ? DARK : 'concrete:#8f887c']] as const) {
        const [left, right] = side.ends(out)
        side.box(i ? at - half - more : left, i < middles.length ? at + half + more : right, 0, out, from, to, surface)
      }
    }
    side.strip(0, 0.28, low, high - 0.3, stone)
    side.strip(0, 0.42, high - 0.3, high + 0.05, stone)
    const turned: any[] = []
    for (const [i, at] of middles.entries()) {
      const id = `${side.name}-${i}`
      if (side.name === 'south' && i === entrance) {
        const span = bay / 2 - half
        // Walls beside the door, a pane over it and a canopy.
        for (const [from, to] of [[at - span, at - 0.93], [at + 0.93, at + span]] as const) side.box(from, to, 0, 0.14, 0, 2.8, stone)
        side.box(at - span, at + span, 0, 0.1, 2.78, low, PANE)
        side.box(at - span - 0.1, at + span + 0.1, 0, reach, 2.98, 3.14, isPlain ? DARK : accent)
        side.box(at - span - 0.14, at + span + 0.14, reach - 0.04, reach + 0.03, 2.92, 3.22, isPlain ? steel : '#c9a24f')
        continue
      }
      side.box(at - bay / 2 + half, at + bay / 2 - half, 0, 0.2, 0, FLOOR + shop.sill, isPlain ? DARK : accent)
      if (!plot.use && set.signs && dice.chance(`sign-${id}`, 0.55)) {
        side.box(at - bay / 2 + half, at + bay / 2 - half, 0.28, 0.35, low + 0.14, low + 0.78, accent)
        turned.push({ shape: 'text', text: dice.pick(`word-${id}`, WORDS), size: [r(bay - 2 * half - 0.3), 0.01, 0.42], at: [r(at), -0.36, r(low + 0.25 - foot)], surface: '#f1ead8' })
      }
      if (!isPlain && dice.chance(`awning-${id}`, 0.65)) {
        const cloth = dice.chance('stripes', 0.4) ? `stripes:${accent}` : accent
        const long = bay - 2 * half - 0.1
        turned.push({ shape: 'box', size: [r(long), r((reach - 0.25) / 0.82), 0.04], at: [r(at), r(-(reach + 0.25) / 2), r(low - 0.32 - foot)], rotate: [35, 0, 0], surface: cloth })
        side.box(at - long / 2, at + long / 2, reach - 0.05, reach - 0.01, low - 0.8, low - 0.56, cloth)
      }
    }
    if (turned.length) others.push({ ...side.object(`shops-${side.name}`, 'Shops'), parts: turned })
  }

  /** One before every other bay. */
  function balconies(side: Side) {
    const { wide: bay, middles } = baysOf(side.half, skin)
    const reach = side.name === 'south' ? 1.05 : 0.75
    const rail = dice.pick('rail', ['#d9d6cc', '#5e6a70', '#8d9aa0', accent])
    for (const [i, at] of middles.entries()) {
      if (i % 2 !== dice.whole('balconies', 0, 1)) continue
      for (const level of levels.slice(0, -1)) {
        side.box(at - bay / 2 + 0.3, at + bay / 2 - 0.3, 0, reach, level - 0.1, level + 0.06, 'concrete:#cdc8bc')
        side.box(at - bay / 2 + 0.3, at + bay / 2 - 0.3, reach - 0.06, reach, level + 0.14, level + 1, rail)
        for (const k of [-1, 1]) side.box(at + k * (bay / 2 - 0.33) - 0.03, at + k * (bay / 2 - 0.33) + 0.03, 0.2, reach, level + 0.14, level + 1, rail)
      }
    }
  }

  /** A heavy one with brackets, and a lighter one over the shops. */
  function cornice(side: Side) {
    if (!isStreet(side.name)) return
    const far = side.name === 'south' ? 1 : 0.75
    side.strip(0, 0.34, top - 0.75, top - 0.35, trim)
    side.strip(0, far - 0.15, top + 0.05, top + 0.3, trim)
    side.strip(0, far, top + 0.3, top + 0.62, trim)
    const brackets = Math.round((2 * side.half) / 0.95)
    for (const i of range(brackets)) {
      const at = -side.half + ((i + 0.5) * 2 * side.half) / brackets
      side.box(at - 0.13, at + 0.13, 0.05, far - 0.25, top - 0.42, top + 0.06, trim)
    }
  }

  /** Steel from corner to corner, over the glass. */
  function braces() {
    for (const name of SIDES) {
      if (!isOpen(name)) continue
      const { half, object } = sides[name]
      const [low, high] = [levels[0]!, top]
      const fields = Math.max(1, Math.round((high - low) / (2 * half)))
      const tall = (high - low) / fields
      const long = Math.sqrt(4 * half * half + tall * tall)
      const lean = Math.round((Math.atan2(2 * half, tall) * 18000) / Math.PI) / 100
      others.push({
        ...object(`braces-${name}`, 'Braces'),
        parts: range(fields).flatMap((i) =>
          [-1, 1].map((k) => ({
            // It turns about the middle of its lower end.
            shape: 'box', size: [0.45, 0.12, r(long)], at: [r(-k * half), k > 0 ? -0.27 : -0.3, r(low + i * tall - foot)], rotate: [0, k * lean, 0], surface: steel,
          }))),
      })
    }
  }

  /** The upper storeys, each time a little narrower, and what is on top of them. */
  function crown() {
    let [low, own] = [top, rect]
    const rest = Math.max(1, storeys - count)
    for (const i of range(steps)) {
      const storeysHere = i < steps - 1 ? Math.ceil(rest / 2) + 1 : Math.max(2, Math.floor(rest / 2) + 1)
      // On a small plot it only gets narrower as long as there is something left.
      const room = Math.min(own[2] - own[0], own[3] - own[1]) - 6
      own = inset(own, r(Math.max(0, Math.min(dice.between(`step-${i}`, 1.3, 2.1), room / 2))))
      const here = levelsOf(low, storeysHere, each)
      const high = here.at(-1)!
      objects.push(core(`tier-${i}`, own, low, high + 0.05, wall))
      for (const name of SIDES) {
        const side = sideOf(own, name, Math.min(low, HIGHEST))
        clad(side, skin, here, { over: 0.75, glass: PANE })
        objects.push(side.object(`tier-${i}-${name}`, 'Upper storeys'))
      }
      low = high
    }
    const [cx, cy] = [(own[0] + own[2]) / 2, (own[1] + own[3]) / 2]
    const small = Math.min(own[2] - own[0], own[3] - own[1])
    const parts: any[] = []
    if (steps > 1 && dice.chance('spire', 0.65)) {
      // Boxes on each other, a pointed roof and a needle.
      let [z, broad] = [0, small * 0.72]
      for (const _ of range(2)) {
        parts.push({ shape: 'box', size: [r(broad), r(broad), 1.6], at: [0, 0, r(z)], surface: wall })
        z += 1.6
        broad *= 0.8
      }
      const tall = small * dice.between('point', 0.9, 1.5)
      parts.push(
        { shape: 'box', size: [r(broad), r(broad), r(tall)], at: [0, 0, r(z)], top: 0.12, surface: metal },
        { shape: 'cylinder', size: [0.3, 0.3, 5], at: [0, 0, r(z + tall - 0.4)], top: 0.2, surface: metal },
      )
    } else {
      parts.push(
        { shape: 'box', size: [r(small * 0.62), r(small * 0.5), 2.6], at: [0, 0, 0], surface: wall },
        { shape: 'box', size: [r(small * 0.68), r(small * 0.56), 0.3], at: [0, 0, 2.6], surface: metal },
      )
      if (set.tanks) others.push(tank(own[0] + 1.8, own[1] + 1.8, low + 0.05))
    }
    others.push(raised({ id: 'crown', type: 'custom', name: 'Crown', position: [r(cx), r(cy)], rotation: 0, parts }, low + 0.05))
  }

  /** A plain block, as large as this. */
  function core(id: string, [x0, y0, x1, y1]: Rect, low: number, high: number, surface: string) {
    const parts = [
      { shape: 'box', size: [r(x1 - x0), r(y1 - y0), r(high - low)], at: [0, 0, 0], surface },
      { shape: 'box', size: [r(x1 - x0 - 0.1), r(y1 - y0 - 0.1), 0.05], at: [0, 0, r(high - low)], surface: tar },
    ]
    return raised({ id, type: 'custom', name: 'Block', position: [r((x0 + x1) / 2), r((y0 + y1) / 2)], rotation: 0, parts }, low)
  }

  function tank(x: number, y: number, z: number) {
    const [broad, legs] = [dice.between('tank', 2.3, 3), 2.2]
    const at = broad * 0.33
    return raised({
      id: 'tank', type: 'custom', name: 'Water tank', position: [r(x), r(y)], rotation: 0,
      parts: [
        { shape: 'box', size: [0.16, 0.16, legs], at: [r(at), r(at), 0], mirror: 'xy', surface: DARK },
        { shape: 'box', size: [r(broad * 0.8), 0.1, 0.1], at: [0, r(at), 1], mirror: 'y', surface: DARK },
        { shape: 'box', size: [r(broad * 0.95), r(broad * 0.95), 0.14], at: [0, 0, legs], surface: DARK },
        { shape: 'cylinder', size: [r(broad), r(broad), 2.8], at: [0, 0, legs + 0.14], top: 0.94, surface: `planks:${set.wood}` },
        { shape: 'cylinder', size: [r(broad + 0.05), r(broad + 0.05), 0.07], at: [0, 0, legs + 0.8], surface: DARK },
        { shape: 'cylinder', size: [r(broad), r(broad), 0.07], at: [0, 0, legs + 1.9], surface: DARK },
        { shape: 'cone', size: [r(broad * 1.08), r(broad * 1.08), 1], at: [0, 0, legs + 2.94], surface: 'metal:#6f6a63' },
      ],
    }, z)
  }

  /** Machines, the head of the stairs, a tank, an antenna. */
  function onRoof() {
    const z = top + 0.25
    const [x0, y0, x1, y1] = inset(rect, 1.6)
    const [w, d] = [x1 - x0, y1 - y0]
    const at = (x: number, y: number) => [r(x0 + x * w), r(y0 + y * d)]
    const boxes: any[] = []
    const block = (x: number, y: number, size: [number, number, number], surface: string, up = 0) => {
      const [px, py] = at(x, y)
      boxes.push({ shape: 'box', size: size.map(r), at: [r(px! - x0 - w / 2), r(py! - y0 - d / 2), r(up)], surface })
    }
    if (kind === 'glass') {
      // A screen of blades around the machines.
      const [sw, sd] = [w * 0.78, d * 0.66]
      block(0.5, 0.5, [sw, sd, 3], '#50585d')
      for (const i of range(5)) block(0.5, 0.5, [sw + 0.12, sd + 0.12, 0.14], steel, 0.35 + i * 0.58)
      if (storeys > 11) {
        const tall = dice.between('mast', 9, 16)
        others.push(raised({
          id: 'antenna', type: 'custom', name: 'Antenna', position: at(0.5, 0.5), rotation: 0,
          parts: [
            { shape: 'cylinder', size: [0.42, 0.42, r(tall)], at: [0, 0, 0], top: 0.3, surface: '#d8d8d4' },
            { shape: 'cylinder', size: [0.4, 0.4, r(tall * 0.16)], at: [0, 0, r(tall * 0.34)], top: 0.9, surface: '#b3402f' },
            { shape: 'cylinder', size: [0.3, 0.3, r(tall * 0.16)], at: [0, 0, r(tall * 0.68)], top: 0.9, surface: '#b3402f' },
          ],
        }, z + 3))
      }
    } else {
      const left = dice.chance('stairs', 0.5)
      block(left ? 0.24 : 0.76, 0.62, [3.4, 4.2, 2.9], isBrick ? wall : party)
      block(left ? 0.24 : 0.76, 0.62, [3.6, 4.4, 0.16], tar, 2.9)
      block(left ? 0.7 : 0.3, 0.8, [2.4, 1.6, 1.3], '#a7adb0')
      block(left ? 0.72 : 0.28, 0.42, [1.3, 1.3, 1], '#8f979b')
      if (kind === 'office') block(left ? 0.62 : 0.38, 0.2, [4, 1.8, 1.7], '#b9bdbd')
      else if (set.tanks && dice.chance('has-tank', 0.8)) {
        const [x, y] = at(left ? 0.74 : 0.26, 0.2)
        others.push(tank(x!, y!, z))
      }
    }
    objects.push(raised({ id: 'machines', type: 'custom', name: 'On the roof', position: [r(x0 + w / 2), r(y0 + d / 2)], rotation: 0, parts: boxes }, z))
  }

  const [left, near, right, far] = rect
  const isOver = ({ position: [x, y] }: any) => x > left && x < right && y > near && y < far
  const all = [...objects, ...others].map((thing) => (isOver(thing) ? fromCorner(thing) : thing))
  return {
    version: 1, name: NAMES[kind], materials: {}, objects: all, floors,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
    roofs: [{ id: 'roof', type: 'flat', rect, eaves: top, overhang: 0, pitch: 0, surface: tar, items: [] }],
  } as House
}
