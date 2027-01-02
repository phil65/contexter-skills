import type { House, HouseObject, Part, Room, Zone } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A music festival with its camp site. Along the ways people camp: tents around a gazebo or a fire, a van with an awning, a
// car with a tent on its roof. Around the square is what they came for, one thing a plot: the stage, a big top, food trucks,
// a bar, a wheel, toilets, the gate. All of it is a storey without walls, with a room for each tent; only the bar is a house.

export const meta = {
  about: 'A music festival with its camp site: tents and vans, a stage, a big top, food trucks, a bar and a wheel',
  roles: ['tent', 'stage', 'market', 'inn'],
  tags: ['camp', 'contemporary', 'festive', 'playful', 'cloth'],
} as const

export const room = { wide: [14, 16], deep: 15 }
export const ground = 'meadow'
export const outside = { square: 'none', stalls: 5, lamps: false, avenue: 'none', gardens: 'none' }

export const options = {
  houses: {
    type: 'string',
    enum: ['mixed', 'tents', 'vans', 'stage', 'bigtop', 'trucks', 'market', 'bar', 'wheel', 'toilets', 'gate'],
    default: 'mixed',
    description: 'Mixed: camps along the ways, and one of the others on each plot at the square',
  },
  colors: {
    type: 'string',
    enum: ['sunset', 'candy', 'forest', 'neon'],
    default: 'sunset',
    description: 'What all colors are taken from that nothing else sets',
  },
  walls: {
    type: 'string',
    anyOf: [{ enum: ['mixed', 'white'] }, { format: 'color' }],
    default: 'mixed',
    description: 'The cloth of the tents',
  },
  roof: {
    type: 'string',
    anyOf: [{ enum: ['mixed', 'white'] }, { format: 'color' }],
    default: 'mixed',
    description: 'Gazebos, awnings, the stripes of the big top, the shell of the stage',
  },
  wood: {
    type: 'string',
    anyOf: [{ enum: ['mixed'] }, { format: 'color' }],
    default: 'mixed',
    description: 'Crates, tables, counters, floors',
  },
  accent: {
    type: 'string',
    anyOf: [{ enum: ['mixed'] }, { format: 'color' }],
    default: 'mixed',
    description: 'The fronts of the tents, borders and flags',
  },
  strings: {
    type: 'string',
    enum: ['both', 'flags', 'lights', 'none'],
    default: 'both',
    description: 'What hangs between the poles; without flags there are none on them either',
  },
  lively: {
    type: 'string',
    enum: ['calm', 'busy', 'packed'],
    default: 'busy',
    description: 'How many tents a camp has, and how much stands around in it',
  },
} as const

type Set = OptionsOf<typeof options>
type P2 = [number, number]
type P3 = [number, number, number]
type Fields = Omit<Part, 'name'>
type Walls = House['floors'][0]['walls']

const CREAM = '#f3ead8'
const BLACK = '#232427'
const INK = '#2b3140'
const STEEL = 'metal:#c3c8cc'
const GLOW = '#ffdb8f'
const SHEET = '#59605f'
const WORN = 'grass:#a39a5e'
const EARTH = 'sand:#c2ab7c'

/** The colors of a whole festival, that go together, and the paint of its cars. */
const PALETTES: Record<string, { cloth: string[]; paint: string[] }> = {
  sunset: { cloth: ['#e2552f', '#f0a81f', '#1f8f8a', '#d8436a', '#2b5c8a', '#f3cf5b'], paint: ['#4f98a3', '#dd6f3a', '#e0b03c', '#7f9f62'] },
  candy: { cloth: ['#ee7fa8', '#6cc5b8', '#f5c458', '#7f9bd8', '#f39a6b', '#a987d0'], paint: ['#8fd0cb', '#f2a3b8', '#f3d27a', '#a6b8e4'] },
  forest: { cloth: ['#6f8a4a', '#c9852f', '#8f4a33', '#d9b45c', '#3f6257', '#a8643a'], paint: ['#7d9367', '#b9733a', '#5d7f86', '#c9a24d'] },
  neon: { cloth: ['#ff3d81', '#00b3c8', '#a8d82f', '#ff8420', '#6f46e0', '#ffd21f'], paint: ['#19b9c9', '#ff6a9e', '#a8d82f', '#ff9a3d'] },
}

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180)
const cos = (degrees: number) => Math.cos((degrees * Math.PI) / 180)
const times = <T>(count: number, make: (i: number) => T): T[] => Array.from({ length: count }, (_, i) => make(i))
const both = <T>(make: (side: number) => T[]): T[] => [-1, 1].flatMap(make)
const p = (name: string, fields: Fields): Part => ({ name, ...fields })
const tube = (name: string, path: P3[], thick: number, surface: string, more: Partial<Fields> = {}) =>
  p(name, { shape: 'tube', path, thick, surface, ...more })
const box = (name: string, size: P3, at: P3, surface: string, more: Partial<Fields> = {}) =>
  p(name, { shape: 'box', size, at, surface, ...more })
const rod = (name: string, wide: number, high: number, at: P3, surface: string, more: Partial<Fields> = {}) =>
  p(name, { shape: 'cylinder', size: [wide, wide, high], at, surface, ...more })
const ball = (name: string, wide: number, at: P3, surface: string, more: Partial<Fields> = {}) =>
  p(name, { shape: 'sphere', size: [wide, wide, wide], at, surface, ...more })
const board = (name: string, outline: P2[], thick: number, at: P3, surface: string, more: Partial<Fields> = {}) =>
  p(name, { shape: 'outline', outline, thick, at, surface, ...more })
const skin = (name: string, sections: number[][], surface: string, more: Partial<Fields> = {}) =>
  p(name, { shape: 'body', sections: sections.map((one) => (one.length === 4 ? [...one, 0] : one)), surface, ...more })
const text = (name: string, said: string, wide: number, high: number, at: P3, surface: string, more: Partial<Fields> = {}) =>
  p(name, { shape: 'text', text: said, size: [wide, 0, high], at, surface, ...more })
/** The same parts at another place, with names of their own. */
const moved = (parts: Part[], name: string, [x, y, z]: P3): Part[] =>
  parts.map((one) => {
    const [a, b, c] = one.at ?? [0, 0, 0]
    return { ...one, name: `${name} ${one.name}`, at: [a + x, b + y, c + z] }
  })
/** A star, or a sun: points on two circles. */
const star = (points: number, inner: number, outer: number): P2[] =>
  times(points * 2, (i) => [cos((i * 180) / points) * (i % 2 ? inner : outer), sin((i * 180) / points) * (i % 2 ? inner : outer)])
/** How bright a color is, from 0 to 1. */
const bright = (color: string) =>
  [1, 3, 5].reduce((sum, at, i) => sum + (parseInt(color.slice(at, at + 2), 16) / 255) * [0.3, 0.59, 0.11][i]!, 0)
/** For letters on a board of this color, and for letters of this color on a light board. */
const on = (color: string) => (bright(color) > 0.56 ? INK : CREAM)
const ink = (color: string) => (bright(color) > 0.56 ? INK : color)
/** Turned so that its front looks from one point to the other. */
const facing = ([x, y]: P2, [a, b]: P2) => (Math.atan2(a - x, y - b) * 180) / Math.PI

/** The plot while it fills: what stands there, the rooms, what is on the ground. */
class Site {
  readonly plot: StylePlot
  readonly dice: Dice
  readonly set: Set
  readonly objects: HouseObject[] = []
  readonly rooms: Room[] = []
  readonly zones: Zone[] = []
  readonly taken: P3[] = []
  readonly cloth: string[]
  readonly paint: string[]
  readonly planks: string
  readonly wood: string
  readonly hasFlags: boolean
  readonly hasLights: boolean
  readonly first: number

  constructor(plot: StylePlot, dice: Dice, set: Set) {
    this.plot = plot
    this.dice = dice
    this.set = set
    const { cloth, paint } = PALETTES[set.colors]!
    this.cloth = cloth
    this.paint = paint
    const wood = set.wood === 'mixed' ? dice.pick('wood', ['#b98d5f', '#a97c50', '#c39a6c']) : set.wood
    this.wood = `wood:${wood}`
    this.planks = `planks:${wood}`
    this.hasFlags = set.strings === 'both' || set.strings === 'flags'
    this.hasLights = set.strings === 'both' || set.strings === 'lights'
    this.first = dice.whole('color', 0, cloth.length - 1)
  }

  /** The colors of the festival one after the other, beginning with another one on each plot. */
  color(i: number): string {
    return this.cloth[(this.first + i) % this.cloth.length]!
  }
  tent(i: number): string {
    const { walls } = this.set
    return walls === 'mixed' ? this.color(i) : walls === 'white' ? '#efe8da' : walls
  }
  roof(i: number): string {
    const { roof } = this.set
    return roof === 'mixed' ? this.color(i) : roof === 'white' ? '#f2eee4' : roof
  }
  accent(i: number): string {
    return this.set.accent === 'mixed' ? this.color(i) : this.set.accent
  }

  add(id: string, name: string, [x, y]: P2, rotation: number, parts: Part[]): void {
    this.objects.push({ id, type: 'custom', name, position: [x, y], rotation, parts })
  }
  /** One of the pieces that come along. Those with the same options and seed are only made once for the whole place. */
  piece(id: string, from: string, [x, y]: P2, rotation: number, options: HouseObject['options']): void {
    this.objects.push({ id, type: 'custom', from, position: [x, y], rotation, options, seed: 1 + (this.objects.length % 2) })
  }
  /** The inside of a tent or a van, `wide` and `deep` around its middle. */
  inside(id: string, name: string, [x, y]: P2, turn: number, [wide, deep]: P2, floor: string, isRound = false): void {
    const [c, s] = [cos(turn), sin(turn)]
    const corners: P2[] = isRound
      ? times(16, (i): P2 => [cos(i * 22.5) / 2, sin(i * 22.5) / 2])
      : [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]
    const outline = corners.map(([a, b]): P2 => [x + a * wide * c - b * deep * s, y + a * wide * s + b * deep * c])
    this.rooms.push({ id, name, outline, floor, walls: CREAM })
  }
  /** Whether a circle is still free on the plot; then it is taken. */
  take([x, y]: P2, r: number): boolean {
    const { wide, deep } = this.plot
    if (x < r || y < r || x > wide - r || y > deep - r) return false
    if (this.taken.some(([a, b, q]) => (a - x) * (a - x) + (b - y) * (b - y) < (r + q) * (r + q))) return false
    this.taken.push([x, y, r])
    return true
  }
  /** Bare earth or straw, not quite round. */
  worn([x, y]: P2, [wide, deep]: P2, surface: string): void {
    const outline = times(18, (i): P2 => {
      const far = this.dice.between(`worn ${i}`, 0.86, 1.06)
      return [x + (cos(i * 20) * wide * far) / 2, y + (sin(i * 20) * deep * far) / 2]
    })
    this.zones.push({ id: 'worn', name: 'Worn ground', outline, surface })
  }
}

// ---------- Between the poles ----------

/** Points of a string that hangs `sag` deep in the middle. */
const hanging = (from: P3, to: P3, sag: number, count: number): P3[] =>
  times(count + 1, (i): P3 => {
    const t = i / count
    const at = (k: number) => from[k]! + (to[k]! - from[k]!) * t
    return [at(0), at(1), at(2) - 4 * sag * t * (1 - t)]
  })

function flags(site: Site, name: string, from: P3, to: P3, sag = 0.5): Part[] {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const long = Math.sqrt(dx * dx + dy * dy)
  const turn = (Math.atan2(dy, dx) * 180) / Math.PI
  const count = Math.max(3, Math.round(long / 0.44))
  const line = hanging(from, to, sag, count)
  return [
    tube(`${name} string`, line, 0.014, '#e9e2d0'),
    ...line.slice(1).map(([x, y, z], i) => {
      const [a, b, c] = line[i]!
      const lean = (Math.atan2(z - c, long / count) * 180) / Math.PI
      const outline: P2[] = [[-0.15, 0], [0.15, 0], [0, -0.33]]
      return board(`${name} flag ${i + 1}`, outline, 0.01, [(x + a) / 2, (y + b) / 2, (z + c) / 2], `fabric:${site.accent(i)}`, { rotate: [0, -lean, turn] })
    }),
  ]
}

function lamps(name: string, from: P3, to: P3, sag = 0.4, every = 0.7): Part[] {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]]
  const count = Math.max(3, Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz) / every))
  const line = hanging(from, to, sag, count)
  return [
    tube(`${name} wire`, line, 0.016, '#34332f'),
    ...line.slice(1, -1).map(([x, y, z], i) => ball(`${name} lamp ${i + 1}`, 0.1, [x, y, z - 0.11], GLOW, { glow: true })),
  ]
}

/** Flags where there are to be some, else lamps; or the other way round. */
const strung = (site: Site, name: string, first: 'flags' | 'lamps', from: P3, to: P3, sag?: number): Part[] => {
  if (site.hasFlags && (first === 'flags' || !site.hasLights)) return flags(site, name, from, to, sag)
  return site.hasLights ? lamps(name, from, to, sag) : []
}

/** A tall narrow flag on a bent rod, as they stand at every way in. */
function feather(site: Site, id: string, at: P2, high: number, color: string): void {
  if (!site.hasFlags) return
  const wide = high * 0.2
  // The rod bends over at the top, and the cloth follows it.
  const bend: P2[] = [[0, 0.6], [0.02, 0.7], [0.1, 0.81], [0.27, 0.905], [0.52, 0.965], [0.8, 0.99], [1, 0.985]]
  const cloth: P2[] = [[0, 0.24], [1.04, 0.29], [1.04, 0.96], ...bend.toReversed()].map(([x, z]): P2 => [x! * wide + 0.01, z! * high])
  const band: P2[] = [[0, 0.44], [1.045, 0.49], [1.045, 0.6], [0, 0.55]].map(([x, z]): P2 => [x! * wide + 0.02, z! * high])
  site.add(id, 'Flag', at, 0, [
    rod('foot', 0.3, 0.05, [0, 0, 0], BLACK),
    tube('rod', [[0, 0, 0], [0, 0, high * 0.4], ...bend.map(([x, z]): P3 => [x * wide, 0, z * high])], 0.035, 'metal:#e4e6e7'),
    board('cloth', cloth, 0.02, [0, 0, 0], `fabric:${color}`),
    board('band', band, 0.032, [0, 0, 0], CREAM),
  ])
}

/** A pole with a flag that blows to the right. */
function pennant(name: string, [x, y]: P2, high: number, wide: number, color: string, hasFlag: boolean): Part[] {
  const wave = (t: number) => 0.07 * wide * Math.sin(t * 6)
  const steps = [0, 0.2, 0.4, 0.6, 0.8, 1]
  const upper = steps.map((t): P2 => [t * wide, wave(t)])
  const lower = steps.toReversed().map((t): P2 => [t * wide * (t === 1 ? 0.86 : 1), wave(t) - wide * 0.5])
  return [
    tube(`${name} pole`, [[x, y, 0], [x, y, high]], 0.07, 'metal:#dfe2e4', { top: 0.6 }),
    ball(`${name} knob`, 0.12, [x, y, high - 0.04], 'brass'),
    ...(hasFlag ? [board(`${name} flag`, [...upper, ...lower], 0.025, [x + 0.03, y, high - 0.1], `fabric:${color}`)] : []),
  ]
}

/** Strings from two poles at the front to a mast with a flag at the back, and one along the front. */
function rigging(site: Site, back: P2, high: number, front = false): void {
  if (!site.hasFlags && !site.hasLights) return
  const poles: P2[] = [[0.5, 0.6], [site.plot.wide - 0.5, 0.6]]
  const low = front ? 3.5 : 2.9
  site.add('strings', 'Strings between poles', [0, 0], 0, [
    ...pennant('mast', back, high + 0.8, 1.5, site.accent(1), site.hasFlags),
    ...poles.flatMap(([x, y], i) => [
      tube(`pole ${i}`, [[x, y, 0], [x, y, low]], 0.06, site.wood),
      ...strung(site, `side ${i}`, front || i === 0 ? 'flags' : 'lamps', [x, y, low - 0.05], [...back, high], 0.7),
    ]),
    ...(front ? strung(site, 'front', 'lamps', [...poles[0]!, low - 0.1], [...poles[1]!, low - 0.1], 0.6) : []),
  ])
}

// ---------- What stands around in a camp ----------

function cooler(site: Site, id: string, at: P2, turn: number, color: string): void {
  site.add(id, 'Cooler', at, turn, [
    box('box', [0.6, 0.38, 0.34], [0, 0, 0.02], color, { round: 0.03 }),
    box('lid', [0.63, 0.41, 0.09], [0, 0, 0.35], CREAM, { round: 0.03 }),
    tube('handle', [[-0.31, -0.02, 0.3], [-0.33, -0.23, 0.28], [0.33, -0.23, 0.28], [0.31, -0.02, 0.3]], 0.022, CREAM, { sharp: true }),
  ])
}

const BOTTLE: P2[] = [[1, 0], [1, 0.55], [0.4, 0.75], [0.36, 1]]
const bottle = (name: string, size: P3, at: P3, surface: string) => p(name, { shape: 'turned', profile: BOTTLE, size, at, surface })

function crate(site: Site, id: string, at: P2, turn: number, color: string, count: number): void {
  const top = (count - 1) * 0.27 + 0.2
  site.add(id, 'Bottle crates', at, turn, [
    ...times(count, (i) => [
      box(`crate ${i}`, [0.4, 0.3, 0.25], [0, 0, i * 0.27], color, { round: 0.02 }),
      box(`grip ${i}`, [0.14, 0.306, 0.05], [0, 0, i * 0.27 + 0.17], BLACK),
      box(`grip side ${i}`, [0.406, 0.12, 0.05], [0, 0, i * 0.27 + 0.17], BLACK),
    ]).flat(),
    ...times(6, (k) => bottle(`bottle ${k}`, [0.07, 0.07, 0.2], [((k % 3) - 1) * 0.12, k < 3 ? -0.07 : 0.07, top], `lacquer:${k % 4 ? '#5b3a1e' : '#3f6b3a'}`)),
  ])
}

function camptable(site: Site, id: string, at: P2, turn: number): void {
  const { dice } = site
  const spots: P2[] = [[-0.42, -0.12], [-0.25, 0.14], [0.28, -0.14], [0.46, 0.1]]
  site.add(id, 'Camping table', at, turn, [
    box('top', [1.2, 0.6, 0.035], [0, 0, 0.65], site.wood, { round: 0.01 }),
    tube('legs', [[-0.5, -0.24, 0], [0.5, -0.24, 0.65]], 0.026, STEEL, { mirror: 'y' }),
    tube('legs 2', [[0.5, -0.21, 0], [-0.5, -0.21, 0.65]], 0.026, STEEL, { mirror: 'y' }),
    ...spots.map(([x, y], i) => rod(`cup ${i}`, 0.075, 0.11, [x + dice.between(`cup ${i}`, -0.07, 0.07), y, 0.685], site.color(i), { top: 1.2 })),
    rod('lantern foot', 0.13, 0.05, [0.02, 0.05, 0.685], BLACK),
    rod('lantern', 0.1, 0.13, [0.02, 0.05, 0.73], GLOW, { glow: true }),
    p('lantern top', { shape: 'cone', size: [0.15, 0.15, 0.07], at: [0.02, 0.05, 0.86], surface: BLACK }),
  ])
}

function speaker(site: Site, id: string, at: P2, turn: number, color: string): void {
  site.add(id, 'Music box', at, turn, [
    box('box', [0.62, 0.24, 0.32], [0, 0, 0], color, { round: 0.04 }),
    rod('ring', 0.24, 0.02, [0.17, -0.115, 0.16], 'chrome', { rotate: [90, 0, 0], mirror: 'x' }),
    rod('cone', 0.2, 0.026, [0.17, -0.115, 0.16], BLACK, { rotate: [90, 0, 0], mirror: 'x' }),
    tube('handle', [[-0.24, 0, 0.3], [-0.2, 0, 0.41], [0.2, 0, 0.41], [0.24, 0, 0.3]], 0.028, BLACK, { sharp: true }),
  ])
}

function firebowl(site: Site, id: string, at: P2): void {
  const round = (a: number, far: number, z: number): P3 => [cos(a) * far, sin(a) * far, z]
  site.add(id, 'Fire bowl', at, 0, [
    skin('bowl', [[0.22, 0.3, 0.3], [0.32, 0.7, 0.7], [0.44, 0.86, 0.86]], 'iron', { hollow: 0.03 }),
    ...times(3, (i) => tube(`leg ${i}`, [round(i * 120, 0.42, 0), round(i * 120, 0.24, 0.3)], 0.03, 'iron')),
    rod('embers', 0.68, 0.03, [0, 0, 0.36], '#c2410f', { glow: true }),
    ...times(5, (i) => tube(`log ${i}`, [round(i * 72, 0.3, 0.4), round(i * 72, -0.03, 0.62)], 0.075, 'bark')),
    skin('flame', [[0.42, 0.2, 0.2], [0.55, 0.26, 0.24, 0.01], [0.75, 0.13, 0.12, -0.03], [0.92, 0.01, 0.01, 0.02]], '#ff9a2e', { glow: true }),
    skin('flame 2', [[0.42, 0.12, 0.12, 0.1, -0.08], [0.55, 0.14, 0.13, 0.11, -0.08], [0.74, 0.01, 0.01, 0.08, -0.07]], '#ffd35a', { glow: true }),
  ])
}

/** A swimming ring with the head of a bird: nobody knows why, but one is in every camp. */
function bird(site: Site, id: string, at: P2, turn: number, color: string): void {
  const paint = `lacquer:${color}`
  site.add(id, 'Inflatable bird', at, turn, [
    tube('ring', times(14, (i): P3 => [cos((i * 360) / 14) * 0.42, sin((i * 360) / 14) * 0.42, 0.17]), 0.33, paint, { closed: true }),
    tube('neck', [[0, -0.46, 0.2], [0, -0.66, 0.55], [0, -0.52, 0.92], [0, -0.62, 1.12]], 0.17, paint, { top: 0.85 }),
    p('head', { shape: 'sphere', size: [0.21, 0.27, 0.22], at: [0, -0.66, 1.03], surface: paint }),
    skin('beak', [[0, 0.11, 0.1], [0.1, 0.09, 0.09], [0.2, 0.02, 0.02, 0, -0.03]], BLACK, { at: [0, -0.76, 1.12], rotate: [115, 0, 0] }),
    skin('tail', [[0, 0.26, 0.16], [0.2, 0.2, 0.12], [0.34, 0.04, 0.04]], paint, { at: [0, 0.45, 0.2], rotate: [-35, 0, 0] }),
    ball('eye', 0.04, [0.095, -0.7, 1.14], CREAM, { mirror: 'x' }),
  ])
}

const SHIRT: P2[] = [[-0.12, 0], [-0.4, -0.16], [-0.33, -0.32], [-0.22, -0.26], [-0.22, -0.68], [0.22, -0.68], [0.22, -0.26], [0.33, -0.32], [0.4, -0.16], [0.12, 0]]
const TOWEL: P2[] = [[-0.28, 0], [-0.28, -0.95], [0.28, -0.95], [0.28, 0]]

function washing(site: Site, id: string, at: P2, turn: number, long: number): void {
  const x = long / 2
  site.add(id, 'Washing line', at, turn, [
    tube('post', [[x, 0, 0], [x, 0, 1.9]], 0.045, site.wood, { mirror: 'x' }),
    tube('stay', [[x, 0, 1.8], [x + 0.35, 0, 0.02]], 0.014, CREAM, { mirror: 'x' }),
    tube('line', hanging([-x, 0, 1.82], [x, 0, 1.82], 0.09, 8), 0.014, CREAM),
    ...times(Math.floor((long - 0.5) / 0.75), (i) => {
      const isShirt = site.dice.chance(`${id} shirt ${i}`, 0.45)
      const surface = `${!isShirt && i % 2 ? 'stripes' : 'fabric'}:${site.color(i * 2 + 1)}`
      return board(`cloth ${i}`, isShirt ? SHIRT : TOWEL, 0.02, [-x + 0.62 + i * 0.75, 0, 1.76], surface)
    }),
  ])
}

/** What a camp puts on a long pole, to find its way home at night. */
function totem(site: Site, id: string, at: P2, i: number): void {
  const high = site.dice.between(`${id} high`, 3.6, 4.4)
  const kind = site.dice.whole(`${id} kind`, 0, 2)
  const sun = (): Part[] => [
    rod('sun', 0.8, 0.08, [0, 0.04, high], '#f7c62f', { rotate: [90, 0, 0] }),
    ball('eye', 0.1, [0.15, -0.045, high + 0.08], BLACK, { mirror: 'x' }),
    tube('smile', [[-0.22, -0.05, high - 0.08], [0, -0.05, high - 0.24], [0.22, -0.05, high - 0.08]], 0.045, BLACK),
    ...times(10, (k) => board(`ray ${k}`, [[-0.1, 0.44], [0.1, 0.44], [0, 0.68]], 0.04, [0, 0, high], site.accent(i), { rotate: [0, k * 36, 0] })),
  ]
  const balloon = (): Part[] => [
    ball('balloon', 0.8, [0, 0, high - 0.1], 'chrome:#dfe6ea'),
    ...times(6, (k) => {
      const [c, s] = [cos(k * 60), sin(k * 60)]
      return tube(`ribbon ${k}`, [[c * 0.12, s * 0.12, high - 0.1], [c * 0.2, s * 0.2, high - 0.7], [c * 0.12 + 0.12, s * 0.12, high - 1.3]], 0.05, site.color(k))
    }),
  ]
  const streamers = (): Part[] =>
    times(4, (k) => {
      const path: P3[] = [[0.02, 0, high - k * 0.16], [0.45, 0.06, high + 0.05 - k * 0.2], [0.95, -0.05, high - 0.08 - k * 0.24], [1.5, 0.05, high - k * 0.3]]
      return p(`streamer ${k}`, { shape: 'tube', path, thick: [0.02, 0.16], top: 0.3, surface: `fabric:${site.color(k)}` })
    })
  const pole = tube('pole', [[0, 0, 0], [0, 0, high]], 0.05, site.wood)
  site.add(id, 'Totem', at, 0, [pole, ...[sun, balloon, streamers][kind]!()])
}

// ---------- Tents ----------

interface Spot {
  id: string
  at: P2
  turn: number
  i: number
}

/** A long tent over three hoops, in two colors one after the other. */
function tunnel(site: Site, { id, at, turn, i }: Spot, isOpen: boolean): void {
  const { dice } = site
  const wide = dice.between(`${id} wide`, 2.1, 2.5)
  const long = dice.between(`${id} long`, 3.7, 4.3)
  const high = wide * 0.66
  const [cloth, second] = [`fabric:${site.tent(i)}`, `fabric:${site.accent(i + 2)}`]
  const [a, b, c] = [long * 0.27, long * 0.6, long * 0.97]
  const y = (s: number) => long / 2 - s
  /** From the back to the front, as shares of its width and height; the lower half of the tube is in the ground. */
  const cover = (name: string, sections: P3[], surface: string, more: Partial<Fields> = {}) =>
    skin(name, sections.map(([s, w, h]) => [s, wide * w, 2 * high * h]), surface, { square: 0.1, at: [0, long / 2, 0], rotate: [90, 0, 0], ...more })
  const hoop = (name: string, s: number) => {
    const path = times(17, (k): P3 => {
      const [across, up] = [cos(k * 11.25), Math.max(0, sin(k * 11.25))]
      const f = Math.pow(Math.pow(Math.abs(across), 2.8) + Math.pow(up, 2.8), -1 / 2.8)
      return [(across * f * wide) / 2, y(s), up * f * high + 0.005]
    })
    return tube(name, path, 0.04, second)
  }
  const front: P3[] = [[b, 1, 1], [(b + c) / 2, 0.975, 0.965], [c, 1, 1]]
  site.add(id, 'Tunnel tent', at, turn, [
    cover('back', [[0, 0.5, 0.34], [a * 0.35, 0.8, 0.72], [a * 0.75, 0.96, 0.95], [a, 1, 1]], cloth),
    cover('middle', [[a, 0.999, 0.999], [(a + b) / 2, 0.97, 0.965], [b, 0.999, 0.999]], second),
    isOpen ? cover('front', front, cloth, { hollow: 0.02 }) : cover('front', [...front, [c + 0.16, 0.92, 0.86]], cloth),
    hoop('hoop 1', a),
    hoop('hoop 2', b),
    hoop('hoop 3', c),
    ...(isOpen
      ? [
          cover('dark', [[b + 0.03, 0.93, 0.93], [b + 0.05, 0.93, 0.93]], BLACK),
          box('mat', [0.6, 1.1, 0.06], [-0.34, y(b) - 0.62, 0.05], '#7fa3b5', { round: 0.02 }),
          p('sleeping bag', { shape: 'cushion', size: [0.56, 0.95, 0.17], at: [-0.34, y(b) - 0.58, 0.1], surface: `fabric:${dice.pick(`${id} bag`, ['#3f5f8a', '#8a3f4a', '#4f6b3f'])}` }),
          box('rucksack', [0.34, 0.24, 0.5], [0.52, y(b) - 0.4, 0.04], `fabric:${site.color(i + 4)}`, { round: 0.08 }),
        ]
      : [
          tube('zip', [[0, y(c) - 0.165, 0.04], [0, y(c) - 0.165, high * 0.72]], 0.02, CREAM),
          box('window', [0.5, 0.02, 0.26], [0.45, y(c) - 0.16, high * 0.42], 'lacquer:#4a5a62', { round: 0.01, mirror: 'x' }),
        ]),
    tube('rope', [[wide * 0.42, y(b), high * 0.72], [wide / 2 + 0.55, y(b), 0.04]], 0.013, CREAM, { mirror: 'x' }),
    tube('rope front', [[wide * 0.42, y(c), high * 0.72], [wide / 2 + 0.5, y(c) - 0.35, 0.04]], 0.013, CREAM, { mirror: 'x' }),
  ])
  site.inside(`${id}-inside`, 'Tunnel tent', at, turn, [wide * 0.94, long * 0.9], SHEET)
}

/** One that jumps open: a wide shell with its whole front open. */
function popup(site: Site, { id, at, turn, i }: Spot): void {
  const [wide, deep, high] = [2.3, 1.7, 1.15]
  const second = `fabric:${site.accent(i + 3)}`
  const mouth = 0.93
  const shell = (name: string, from: number, to: number, share: number, surface: string) =>
    skin(name, times(7, (k) => {
      const t = from + ((to - from) * k) / 6
      const w = Math.pow(1 - Math.pow(1 - Math.min(1, t * 1.25), 2.1), 0.52) * (t > 0.8 ? 1 - (t - 0.8) * 0.35 : 1) * share
      return [t * deep, Math.max(0.05, wide * w), Math.max(0.05, 2 * high * w)]
    }), surface, { square: 0.04, hollow: 0.015, at: [0, deep / 2, 0], rotate: [90, 0, 0] })
  site.add(id, 'Pop-up tent', at, turn, [
    shell('shell', 0.02, 1, 1, `fabric:${site.tent(i)}`),
    shell('band', 0.42, 0.7, 1.012, second),
    tube('rim', times(13, (k): P3 => [(cos(k * 15) * wide * mouth) / 2, -deep / 2, Math.max(0, sin(k * 15)) * high * mouth]), 0.05, second),
    box('sheet', [wide * 0.88, deep * 0.72, 0.04], [0, -deep * 0.13, 0], SHEET),
    box('mat', [1.5, 0.6, 0.06], [0.05, 0.02, 0.03], '#7fa3b5', { round: 0.02, rotate: 4 }),
    p('sleeping bag', { shape: 'cushion', size: [1.3, 0.55, 0.17], at: [0.1, 0.02, 0.08], rotate: 6, surface: `fabric:${site.color(i + 2)}` }),
    p('pillow', { shape: 'cushion', size: [0.32, 0.46, 0.14], at: [-0.62, 0, 0.09], rotate: 12, surface: `fabric:${CREAM}` }),
  ])
  site.inside(`${id}-inside`, 'Pop-up tent', at, turn, [wide * 0.86, deep * 0.86], SHEET, true)
}

function dome(site: Site, { id, at, turn, i }: Spot, size: number, isOpen: boolean): void {
  const wide = Math.round(size * 10) / 10
  const height = Math.round(Math.max(1.15, wide * 0.58) * 20) / 20
  // Include the pegs and the poles in the size of the piece, but only the dome in the room.
  site.piece(id, 'tent', at, turn, {
    width: (Math.round(wide * 1020) + 682) / 1000, height: (Math.round(height * 1000) + 35) / 1000,
    open: isOpen, porch: isOpen || (i < 7 && i % 3 === 0), fabric: site.tent(i), accent: site.accent(i + 2),
  })
  site.inside(`${id}-inside`, 'Dome tent', at, turn, [wide * 0.9, wide * 0.9], SHEET, true)
}

/** A tent of some kind that is no larger than `r` around its middle. */
function tent(site: Site, spot: Spot, r: number): void {
  const { dice } = site
  const isOpen = dice.chance(`${spot.id} open`, 0.55)
  const kind = dice.between(`${spot.id} kind`, 0, 1)
  if (r > 2.2 && kind < 0.45) return tunnel(site, spot, isOpen)
  if (kind > 0.78) return popup(site, spot)
  const most = Math.min(2.9, r * 1.3)
  dome(site, spot, Math.floor(dice.between(`${spot.id} size`, most * 0.86, most + 0.1) / 0.3) * 0.3, isOpen)
}

/** The first `count` of these places, all with their doors to one point. */
function tents(site: Site, to: P2, count: number, spots: [P2, number][]): void {
  for (const [i, [at, r]] of spots.slice(0, count).entries()) {
    site.taken.push([...at, r * 0.95])
    tent(site, { id: `tent-${i + 1}`, at, turn: facing(at, to) + site.dice.between(`tent turn ${i}`, -11, 11), i }, r)
  }
}

/** Small ones of late comers, in the gaps that are left. */
function latecomers(site: Site, to: P2, count: number): void {
  const { dice, plot } = site
  let there = 0
  for (let i = 0; i < 60 && there < count; i++) {
    const at: P2 = [dice.between(`late x ${i}`, 1.5, plot.wide - 1.5), dice.between(`late y ${i}`, 1.5, plot.deep - 1.4)]
    // One still has to get in from the way, and to see the fire.
    const isBefore = at[1] < 4.6 && Math.abs(at[0] - plot.wide / 2) < 3
    if (isBefore || !site.take(at, 1.38)) continue
    there++
    const spot = { id: `late-${there}`, at, turn: facing(at, to) + dice.between(`late turn ${i}`, -25, 25), i: there + 6 }
    dome(site, spot, 1.8, false)
  }
}

// ---------- Camps ----------

const howMany = <T>(site: Site, calm: T, busy: T, packed: T): T => ({ calm, busy, packed })[site.set.lively]

/** Folding chairs around something, at these angles. */
function chairs(site: Site, around: P2, far: number, angles: number[]): void {
  for (const [k, a] of angles.entries()) {
    const at: P2 = [around[0] + cos(a) * far, around[1] + sin(a) * far]
    const turn = facing(at, around) + site.dice.between(`chair turn ${k}`, -14, 14)
    const width = site.dice.chance(`chair wide ${k}`, 0.18) ? 1.325 : 0.825
    site.piece(`chair-${k + 1}`, 'campchair', at, turn, { width, fabric: site.color(k + 1), accent: site.accent(k + 3) })
  }
}

/** Small things wherever there is room for them, as many as it is lively. */
function clutter(site: Site, spots: P2[]): void {
  const { dice } = site
  const share = howMany(site, 0.35, 0.8, 1)
  const first = dice.whole('clutter', 0, 3)
  for (const [i, [x, y]] of spots.entries()) {
    if (!dice.chance(`clutter ${i}`, share)) continue
    const which = (first + i) % 4
    const at: P2 = [x + dice.between(`clutter x ${i}`, -0.2, 0.2), y + dice.between(`clutter y ${i}`, -0.2, 0.2)]
    if (!site.take(at, which === 2 ? 0.75 : 0.4)) continue
    const [id, turn] = [`thing-${i + 1}`, dice.between(`clutter turn ${i}`, -40, 40)]
    if (which === 0) cooler(site, id, at, turn, site.color(i))
    else if (which === 1) crate(site, id, at, turn, site.color(i + 3), 1 + (i % 3))
    else if (which === 2) bird(site, id, at, turn, i % 2 ? '#f28aa8' : site.color(i))
    else speaker(site, id, at, turn, site.color(i + 1))
  }
}

const gazebo = (site: Site, id: string, at: P2, turn: number, i: number, more: HouseObject['options']) =>
  site.piece(id, 'gazebo', at, turn, { fabric: site.roof(i), accent: site.accent(i + 1), lights: site.hasLights, metal: '#b9bec2', ...more })

/** Some tents around a gazebo under which everybody sits. */
function ring(site: Site): void {
  const { dice } = site
  const { wide, deep } = site.plot
  const middle: P2 = [wide / 2, 5.6]
  site.taken.push([middle[0] - 0.6, middle[1], 1.9], [middle[0] + 0.6, middle[1], 1.9], [2.2, 1.6, 0.4])
  site.worn([middle[0], middle[1] - 1.2], [6.5, 6.2], WORN)
  gazebo(site, 'gazebo', middle, 0, 0, { width: dice.pick('gazebo', [3.11, 3.11, 4.11]) })
  camptable(site, 'table', [middle[0], middle[1] + 0.35], dice.between('table turn', -8, 8))
  chairs(site, [middle[0], middle[1] - 0.1], 1.25, howMany(site, [20, 160], [-15, 35, 145, 195], [-15, 35, 145, 195]))
  tents(site, [middle[0], middle[1] - 1], howMany(site, 3, 5, 5), [
    [[2.6, deep - 2.7], 2.4],
    [[wide - 2.6, deep - 2.7], 2.4],
    [[wide / 2, deep - 2.2], 1.9],
    [[1.95, 6.2], 1.85],
    [[wide - 1.95, 6.2], 1.85],
  ])
  rigging(site, [wide / 2 + 1.9, deep - 0.6], 4.6)
  totem(site, 'totem', [2.2, 1.6], 2)
  if (site.set.lively !== 'calm') {
    firebowl(site, 'fire', [wide - 3.4, 2])
    site.taken.push([wide - 3.4, 2, 0.8])
  }
  latecomers(site, middle, howMany(site, 0, 2, 5))
  clutter(site, [[4.2, 2.6], [wide - 5.4, 2.7], [3.2, 3.6], [wide - 1.6, 3.2], [wide / 2 - 2.6, 8.6], [wide / 2 + 2.7, 8.7], [1.2, 3.4]])
}

/** A van with its awning out, and tents for those who had no place in it. */
function vanlife(site: Site): void {
  const { dice } = site
  const { wide, deep } = site.plot
  const at: P2 = [3, 6.4]
  const paint = dice.pick('paint', site.paint)
  const car = dice.chance('car', 0.3)
  if (car) roofcar(site, 'car', at, 0, paint)
  else {
    site.piece('van', 'campervan', at, 0, { roof: dice.pick('van roof', ['raised', 'raised', 'loaded']), paint, accent: site.roof(1) })
    awning(site, 'awning', [at[0] + 1.95, at[1] + 0.25], site.roof(1))
    site.inside('van-inside', 'Van', at, 0, [1.5, 3.8], WORN)
  }
  const sit: P2 = [7.2, 4.6]
  site.taken.push([3, 5, 1.6], [3, 8, 1.6], [5.1, 6.7, 0.9], [...sit, 1.8])
  site.worn([6.8, 5.4], [5.6, 7], WORN)
  // Under the awning, or before the ladder of the car.
  camptable(site, 'table', car ? [4.9, 4.9] : [5, 6.6], 90 + dice.between('table turn', -6, 6))
  firebowl(site, 'fire', sit)
  chairs(site, sit, 1.5, howMany(site, [40, 130], [15, 70, 125, 180], [15, 70, 125, 180]))
  tents(site, sit, howMany(site, 1, 4, 4), [
    [[wide - 2.5, deep - 2.7], 2.4],
    [[6.9, deep - 2.4], 2.1],
    [[wide - 2.1, 7.2], 2],
    [[wide - 1.9, 3.2], 1.7],
  ])
  if (site.set.lively !== 'calm') {
    washing(site, 'washing', [2.7, deep - 2], dice.between('washing turn', -6, 6), 3.4)
    site.taken.push([2.7, deep - 2, 1.6])
  }
  feather(site, 'flag', [0.7, 1.4], dice.between('flag high', 3.6, 4.4), site.accent(3))
  rigging(site, [4.6, deep - 0.6], 4.4)
  latecomers(site, sit, howMany(site, 0, 2, 5))
  clutter(site, [[4.9, 2.2], [6.8, 1.9], [9, 1.7], [1.2, 2.9], [8.7, 8.6], [4.8, 9.4], [5.3, 4.6]])
}

/** At the right side of a van, on two poles. */
function awning(site: Site, id: string, at: P2, color: string): void {
  site.add(id, 'Awning', at, 0, [
    ...times(9, (i) => {
      const [y, surface] = [(i - 4) * 0.3, `fabric:${i % 2 ? CREAM : color}`]
      return [
        box(`strip ${i}`, [2.25, 0.302, 0.025], [0, y, 1.86], surface, { rotate: [0, 6, 0] }),
        box(`valance ${i}`, [0.02, 0.302, 0.17], [1.115, y, 1.6], surface),
      ]
    }).flat(),
    tube('pole', [[1.08, 1.3, 0], [1.08, 1.3, 1.75]], 0.028, STEEL, { mirror: 'y' }),
    tube('rope', [[1.08, 1.3, 1.74], [1.75, 1.7, 0.02]], 0.012, CREAM, { mirror: 'y' }),
  ])
}

/** Many small tents close to each other around a fire. */
function crowd(site: Site): void {
  const { wide, deep } = site.plot
  const middle: P2 = [wide / 2, 6.6]
  site.taken.push([...middle, 2.1], [wide / 2 - 2.3, 1.3, 0.4])
  site.worn([middle[0], 4.6], [6, 8.2], WORN)
  firebowl(site, 'fire', middle)
  chairs(site, middle, 1.6, howMany(site, [30, 150], [10, 60, 125, 172, -40], [10, 60, 125, 172, -40]))
  tents(site, middle, howMany(site, 4, 7, 7), [
    [[2.2, deep - 2.3], 2.05],
    [[wide / 2, deep - 2.5], 2.4],
    [[wide - 2.2, deep - 2.3], 2.05],
    [[2.1, 8], 1.9],
    [[wide - 2.1, 8], 1.9],
    [[2, 3.7], 1.8],
    [[wide - 2, 3.7], 1.8],
  ])
  rigging(site, [wide / 2 + 2.2, deep - 0.6], 4.8)
  totem(site, 'totem', [wide / 2 - 2.3, 1.3], 1)
  latecomers(site, middle, howMany(site, 0, 1, 4))
  clutter(site, [[wide / 2 + 2.2, 1.6], [wide / 2 - 0.8, 2.2], [wide / 2 + 1.1, 3], [wide / 2 - 2.6, 3.4], [wide / 2 + 2.9, 4.4], [wide / 2 - 2.7, 5.2]])
}

/** A car with a tent on its roof and a ladder up to it. */
function roofcar(site: Site, id: string, at: P2, turn: number, paint: string): void {
  // Over the car and as far beyond it, where the ladder is.
  const cloth: P2[] = [[-0.64, 1.68], [1.84, 1.68], [1.7, 2.2], [0.62, 2.82], [-0.5, 2.2]]
  const fly: P2[] = [[-0.62, 2.18], [0.62, 2.86], [1.86, 2.18], [1.9, 2.23], [0.62, 2.93], [-0.66, 2.23]]
  const door: P2[] = [[0.2, 1.74], [1.05, 1.74], [1, 2.25], [0.62, 2.48], [0.26, 2.25]]
  site.add(id, 'Car with a tent on its roof', at, turn, [
    p('car', { shape: 'piece', piece: 'car', size: [1.8, 4.3, 1.5], at: [0, 0, 0], surface: paint }),
    ...[-0.25, 0.75].map((y, i) => tube(`bar ${i}`, [[-0.72, y, 1.53], [0.72, y, 1.53]], 0.06, BLACK)),
    box('tray', [1.35, 2.2, 0.12], [0, 0.3, 1.56], BLACK, { round: 0.03 }),
    box('tray 2', [1.2, 2.2, 0.06], [1.27, 0.3, 1.61], site.wood, { round: 0.02 }),
    board('tent', cloth, 2.1, [0, 0.3, 0], `fabric:${site.tent(1)}`),
    board('fly', fly, 2.3, [0, 0.3, 0], `fabric:${site.accent(3)}`),
    board('door', door, 2.14, [0, 0.3, 0], '#33363a'),
    ...[-0.05, 0.32].map((y, i) => tube(`ladder ${i}`, [[1.62, y, 1.66], [2.15, y, 0]], 0.04, STEEL)),
    ...times(5, (i) => tube(`rung ${i}`, [[2.07 - i * 0.09, -0.05, 0.25 + i * 0.28], [2.07 - i * 0.09, 0.32, 0.25 + i * 0.28]], 0.03, STEEL)),
  ])
  site.inside(`${id}-inside`, 'Car', at, turn, [1.6, 3.6], WORN)
}

// ---------- The square: the stage ----------

/** A square lattice beam from one point to another, along an axis. */
function truss(name: string, from: P3, to: P3, wide: number): Part[] {
  const along = [0, 1, 2].find((i) => from[i] !== to[i])!
  const [u, v] = [0, 1, 2].filter((i) => i !== along) as P2
  const long = to[along]! - from[along]!
  const h = wide / 2
  const point = (t: number, [a, b]: P2): P3 => {
    const at: P3 = [...from]
    at[along] = from[along]! + long * t
    at[u] = from[u]! + a
    at[v] = from[v]! + b
    return at
  }
  const count = Math.max(4, 2 * Math.round(Math.abs(long) / wide / 2.2))
  const corners: P2[] = [[-h, -h], [h, -h], [h, h], [-h, h]]
  return corners.flatMap((corner, i) => {
    const next = corners[(i + 1) % 4]!
    return [
      tube(`${name} rod ${i}`, [point(0, corner), point(1, corner)], 0.055, STEEL),
      tube(`${name} brace ${i}`, times(count + 1, (k) => point(k / count, k % 2 ? corner : next)), 0.026, STEEL, { sharp: true }),
    ]
  })
}

function drums(at: P3, color: string): Part[] {
  const cymbals: P3[] = [[-0.85, -0.02, 1.15], [0.82, -0.05, 1.25], [-0.9, 0.42, 0.95]]
  const paint = `lacquer:${color}`
  return moved([
    rod('kick', 0.62, 0.45, [0, 0.12, 0.33], paint, { rotate: [90, 0, 0] }),
    rod('kick front', 0.56, 0.46, [0, 0.12, 0.33], CREAM, { rotate: [90, 0, 0] }),
    rod('tom', 0.3, 0.24, [0.17, 0.02, 0.72], paint, { rotate: [12, 0, 0], mirror: 'x' }),
    rod('floor tom', 0.42, 0.42, [0.62, 0.3, 0.18], paint),
    rod('snare', 0.36, 0.16, [-0.55, 0.3, 0.52], paint),
    ...cymbals.flatMap(([x, y, z], i) => [
      tube(`stand ${i}`, [[x, y, 0], [x, y, z + 0.02]], 0.022, 'chrome'),
      p(`cymbal ${i}`, { shape: 'sphere', size: [0.5, 0.5, 0.035], at: [x, y, z], rotate: [14, 0, 0], surface: 'gold' }),
    ]),
    rod('stool', 0.32, 0.6, [0, 0.75, 0], BLACK),
  ], 'drums', at)
}

/** Boxes under each other in a bow, as they hang beside a stage. */
const array = (name: string, [x, y, z]: P3): Part[] =>
  times(7, (i) => {
    const t = i / 6
    const [out, lean] = [y - 0.25 * (1 - t) * (1 - t), t * t * 14]
    return [
      box(`${name} ${i}`, [1.05, 0.5, 0.34], [x, out, z - i * 0.35], BLACK, { round: 0.03, rotate: [lean, 0, 0] }),
      box(`${name} front ${i}`, [0.95, 0.52, 0.22], [x, out, z + 0.06 - i * 0.35], '#4b4f55', { rotate: [lean, 0, 0] }),
    ]
  }).flat()

/** An arch from the ground on one side to the other, wider and higher by `more`. */
const bow = (more: number): P2[] =>
  times(25, (i) => {
    const [c, s] = [cos(180 - i * 7.5), Math.max(0, sin(180 - i * 7.5))]
    const f = Math.pow(Math.pow(Math.abs(c), 2.6) + Math.pow(s, 2.6), -1 / 2.6)
    return [c * f * (6 + more), 0.02 + s * f * (7.6 + more)]
  })

function stage(site: Site): void {
  const { dice } = site
  const { wide } = site.plot
  const [x, y] = [wide / 2, 8.8]
  const [half, deep, deck, top] = [5, 3.5, 1.25, 5.5]
  const edge = -deep - 0.4
  const back = deep - 0.35
  const accent = `lacquer:${site.accent(1)}`
  // Bands of the shell, each a little smaller than the one before it.
  const bands = [-deep - 1.5, -deep - 0.1, -deep + 1.5, -deep + 3.1, -deep + 4.7, deep + 0.6]
  const shell = bands.slice(1).map((to, i) => {
    const [from, grown] = [bands[i]!, 0.36 - i * 0.12]
    return board(`shell ${i}`, [...bow(grown + 0.14), ...bow(grown).toReversed()], to - from + 0.02, [0, (from + to) / 2, 0], `fabric:${site.roof(i)}`)
  })
  const disc = (name: string, r: number, out: number, surface: string) =>
    rod(name, r * 2, 0.03, [0, back - out, deck + 2.85], surface, { rotate: [90, 0, 0], glow: true })
  const lights = times(8, (i) => {
    const at = -half + 1 + i * ((2 * half - 2) / 7)
    const color = [site.color(0), GLOW, site.color(3), site.color(2)][i % 4]!
    return [
      rod(`spot ${i}`, 0.3, 0.36, [at, edge, top - 0.62], BLACK, { rotate: [-24, 0, 0], top: 0.8 }),
      rod(`spot glass ${i}`, 0.25, 0.02, [at, edge - 0.005, top - 0.63], color, { rotate: [-24, 0, 0], glow: true }),
      rod(`rear spot ${i}`, 0.28, 0.34, [at * 0.86, 0.6, top - 0.6], BLACK, { rotate: [20, 0, 0], top: 0.8 }),
      rod(`rear glass ${i}`, 0.23, 0.02, [at * 0.86, 0.605, top - 0.61], color, { rotate: [20, 0, 0], glow: true }),
    ]
  }).flat()
  const bass = both((side) =>
    [0, 1].flatMap((i) => [
      box(`bass ${side} ${i}`, [1.25, 0.8, 0.6], [side * (half - 0.75), edge - 0.35, i * 0.61], BLACK, { round: 0.03 }),
      ...both((k) => [rod(`bass cone ${side} ${i} ${k}`, 0.46, 0.02, [side * (half - 0.75) + k * 0.3, edge - 0.745, 0.3 + i * 0.61], '#4b4f55', { rotate: [90, 0, 0] })]),
    ]),
  )
  const instruments = [
    // The band has just left.
    box('riser', [2.6, 2, 0.4], [0, 1.5, deck], '#34353a'),
    box('riser edge', [2.6, 0.03, 0.08], [0, 0.49, deck + 0.3], GLOW, { glow: true }),
    ...drums([0, 1.4, deck + 0.4], site.color(3)),
    ...both((side) => [
      box(`amp ${side}`, [0.8, 0.4, 0.75], [side * 2.6, 1.9, deck], BLACK, { round: 0.03 }),
      box(`amp cloth ${side}`, [0.7, 0.02, 0.5], [side * 2.6, 1.695, deck + 0.08], '#6a5a48'),
      box(`amp head ${side}`, [0.72, 0.34, 0.24], [side * 2.6, 1.9, deck + 0.75], site.color(side + 2), { round: 0.03 }),
    ]),
    ...[0, -2.3, 2.3].flatMap((at, i) => [
      rod(`mic foot ${i}`, 0.3, 0.03, [at, -2.2, deck], BLACK),
      tube(`mic stand ${i}`, [[at, -2.2, deck], [at, -2.2, deck + 1.35], [at, -2.45, deck + 1.5]], 0.025, 'chrome', { sharp: true }),
      ball(`mic ${i}`, 0.08, [at, -2.48, deck + 1.47], BLACK),
    ]),
    ...[-2.8, -0.95, 0.95, 2.8].map((at, i) =>
      board(`wedge ${i}`, [[-0.28, 0], [0.28, 0], [0.28, 0.3], [0.1, 0.38], [-0.28, 0.1]], 0.6, [at, -2.95, deck], BLACK, { rotate: [0, 0, 90] })),
    box('keys', [1.3, 0.36, 0.1], [-3.4, 0.3, deck + 0.9], BLACK, { round: 0.02 }),
    box('white keys', [1.18, 0.16, 0.012], [-3.4, 0.22, deck + 1], CREAM),
    tube('keys stand', [[-3.8, 0.3, deck], [-3, 0.3, deck + 0.9]], 0.035, STEEL),
    tube('keys stand 2', [[-3, 0.34, deck], [-3.8, 0.34, deck + 0.9]], 0.035, STEEL),
  ]
  site.add('stage', 'Main stage', [x, y], 0, [
    box('deck', [2 * half, 2 * deep, 0.12], [0, 0, deck - 0.12], 'planks:#4d4a48'),
    box('skirt', [2 * half - 0.06, 2 * deep - 0.06, deck - 0.12], [0, 0, 0], '#2c2d31'),
    box('edge', [2 * half + 0.02, 0.05, 0.14], [0, -deep - 0.02, deck - 0.13], accent),
    ...times(9, (i) => rod(`foot light ${i}`, 0.12, 0.05, [-half + 0.8 + i * ((2 * half - 1.6) / 8), -deep + 0.01, deck - 0.36], GLOW, { rotate: [90, 0, 0], glow: true })),
    ...shell,
    board('back wall', bow(-0.1), 0.1, [0, deep + 0.45, 0], 'fabric:#26272c'),
    // Seen from behind there is a sun, too, and what the band came with.
    board('back', bow(-0.08), 0.06, [0, deep + 0.53, 0], `fabric:${site.roof(4)}`),
    board('back rays', star(16, 1.5, 2.3), 0.04, [0, deep + 0.57, 4.2], CREAM),
    rod('back sun', 2.6, 0.04, [0, deep + 0.61, 4.2], `fabric:${site.roof(1)}`, { rotate: [90, 0, 0] }),
    ...[-3.4, -2.2, 2.6].map((at, i) => box(`case ${i}`, [1.05, 0.7, 0.75], [at, deep + 1.15, 0.08], BLACK, { round: 0.03 })),
    ...[-3.4, -2.2, 2.6].map((at, i) => box(`case rim ${i}`, [1.07, 0.72, 0.05], [at, deep + 1.15, 0.55], STEEL)),
    box('case 3', [0.9, 0.6, 0.6], [-2.8, deep + 1.15, 0.83], BLACK, { round: 0.03 }),
    tube('rim', bow(0.43).map(([a, b]): P3 => [a, bands[0]!, b]), 0.18, accent),
    ...(site.hasLights ? bow(0.43).slice(1, -1).map(([a, b], i) => ball(`rim lamp ${i}`, 0.2, [a, bands[0]! - 0.12, b - 0.1], GLOW, { glow: true })) : []),
    // What the screen shows: a sun over waves.
    box('screen', [6.6, 0.12, 3.9], [0, back, deck + 0.9], '#14151c'),
    box('picture', [6.4, 0.02, 3.7], [0, back - 0.07, deck + 1], site.color(4), { glow: true }),
    board('rays', star(16, 1.15, 1.75), 0.02, [0, back - 0.09, deck + 2.85], site.color(1), { glow: true }),
    disc('sun', 1.05, 0.08, site.color(0)),
    disc('sun 2', 0.72, 0.095, site.color(5)),
    ...times(4, (i) => {
      const path = times(33, (k): P3 => [-3.1 + k * 0.194, back - 0.14 - i * 0.012, deck + 2.05 - i * 0.28 + 0.1 * sin(k * 45 + i * 90)])
      return p(`wave ${i}`, { shape: 'tube', path, thick: [0.012, 0.3], surface: site.color(i % 2 ? 2 : 3), glow: true })
    }),
    ...truss('front truss', [-half + 0.2, edge, top], [half - 0.2, edge, top], 0.36),
    ...truss('rear truss', [-half + 0.4, 0.6, top], [half - 0.4, 0.6, top], 0.36),
    ...both((side) => truss(`tower ${side}`, [side * (half - 0.2), edge, 0], [side * (half - 0.2), edge, top + 0.2], 0.36)),
    ...lights,
    ...both((side) => array(`speakers ${side}`, [side * (half - 1), edge - 0.5, top - 0.8])),
    ...bass,
    ...instruments,
    ...times(5, (i) => box(`step ${i}`, [0.9, 0.27, 0.22 * (i + 1)], [half + 0.4, 0.7 + i * 0.27, 0], '#5a5b60')),
  ])
  site.add('sign', 'Sign', [x, y + bands[0]! - 0.15], 0, [
    box('frame', [5.4, 0.1, 1.15], [0, 0.03, 7.3], CREAM, { round: 0.04 }),
    box('board', [5.2, 0.14, 0.95], [0, 0, 7.4], `lacquer:${site.accent(3)}`, { round: 0.06 }),
    text('letters', dice.pick('sign', ['SUMMER SOUND', 'OPEN AIR', 'MEADOW FEST', 'SUN & SOUND']), 4.8, 0.7, [0, -0.075, 7.52], on(site.accent(3)), { glow: true }),
  ])
  // Nobody gets nearer than this.
  site.add('barrier', 'Barrier', [x, 1.35], 0, times(6, (i) => {
    const at = (i - 2.5) * 2.05
    return [
      tube(`frame ${i}`, [[at - 0.98, 0, 0.12], [at - 0.98, 0, 1.08], [at + 0.98, 0, 1.08], [at + 0.98, 0, 0.12]], 0.045, STEEL, { sharp: true, closed: true }),
      ...times(7, (k) => tube(`bar ${i} ${k}`, [[at - 0.735 + k * 0.245, 0, 0.14], [at - 0.735 + k * 0.245, 0, 1.06]], 0.02, STEEL)),
      box(`foot ${i}`, [0.06, 0.6, 0.12], [at, 0, 0], STEEL),
    ]
  }).flat())
  site.worn([x, 2.6], [12.6, 5], 'sand:#cbb679')
  site.inside('deck', 'Stage', [x, y], 0, [2 * half, 2 * deep], 'planks:#4d4a48')
}

// ---------- The square: a big top ----------

function bigtop(site: Site): void {
  const { wide, deep } = site.plot
  const at: P2 = [wide / 2, deep / 2 + 0.15]
  const r = Math.min(wide, deep) / 2 - 1.2
  const [main, other] = [`fabric:${site.roof(0)}`, `fabric:${site.accent(2)}`]
  const [eaves, peak, gores] = [2.7, 7.2, 20]
  const out = (turn: number, far: number, z: number): P3 => [sin(turn) * far, -cos(turn) * far, z]
  // Up to a ring that hangs from the masts, with a small roof over it.
  const slope = times(11, (i): P2 => [1 - i * 0.076, eaves + (peak - eaves) * (0.42 * (i / 10) + 0.58 * Math.pow(i / 10, 2.4))])
  const first = (2 * Math.PI * r) / gores
  site.add('big-top', 'Big top', at, 0, [
    rod('wall', 2 * r - 0.1, eaves, [0, 0, 0], `fabric:${CREAM}`),
    p('roof', { shape: 'turned', size: [2 * r, 2 * r, peak - eaves], at: [0, 0, eaves], surface: `fabric:${CREAM}`, profile: slope.map(([a, z]): P2 => [a, (z - eaves) / (peak - eaves)]) }),
    ...times(gores / 2, (i) => {
      const turn = (i + 0.5) * (720 / gores)
      return [
        p(`stripe ${i}`, { shape: 'tube', surface: main, thick: [first, 0.05], top: 0.24, path: slope.map(([far, z]) => out(turn, far * r + 0.015, z + 0.015)) }),
        box(`wall stripe ${i}`, [first, 0.06, eaves - 0.02], out(turn, r - 0.06, 0), main, { rotate: turn }),
      ]
    }).flat(),
    // Points all around the edge.
    ...times(gores, (i) => {
      const half = (Math.PI * (r + 0.06)) / gores
      return board(`point ${i}`, [[-half, 0.06], [half, 0.06], [half, -0.12], [0, -0.42], [-half, -0.12]], 0.04, out((i + 0.5) * 18, r + 0.05, eaves), i % 2 ? other : main, { rotate: [0, 0, (i + 0.5) * 18] })
    }),
    rod('ring', 0.52 * r, 0.75, [0, 0, 7], other),
    p('small roof', { shape: 'turned', size: [0.62 * r, 0.62 * r, 1.7], at: [0, 0, 7.72], surface: main, profile: [[1, 0], [0.6, 0.3], [0.25, 0.68], [0.03, 1]] }),
    ...pennant('middle', [0, 0], 11, 1.7, site.accent(1), site.hasFlags),
    // Four masts stand through the roof.
    ...[45, 135, 225, 315].flatMap((turn, i) => {
      const [mx, my] = out(turn, r * 0.5, 0)
      return [
        ...pennant(`mast ${i}`, [mx, my], 9.4, 1.3, site.accent(i + 2), site.hasFlags),
        tube(`mast rope ${i}`, [[mx, my, 9], [mx * 0.5, my * 0.5, 7.6]], 0.03, CREAM),
        ...(site.hasLights ? lamps(`mast lamps ${i}`, [mx, my, 8.9], out(turn, r, eaves + 0.15), 0.25, 0.8) : []),
      ]
    }),
    ...times(12, (i) => {
      const turn = i * 30 + 15
      return [
        tube(`side pole ${i}`, [out(turn, r + 0.12, 0), out(turn, r + 0.12, eaves + 0.35)], 0.07, site.wood),
        tube(`rope ${i}`, [out(turn, r + 0.12, eaves + 0.25), out(turn, r + 1.05, 0.03)], 0.025, CREAM),
        tube(`peg ${i}`, [out(turn, r + 1.02, 0), out(turn, r + 1.12, 0.2)], 0.05, 'iron'),
      ]
    }).flat(),
    // One goes in between two curtains, under a sign.
    box('way in', [2.4, 0.3, 2.45], [0, -r + 0.12, 0], '#241f22'),
    board('curtain', [[0.02, 2.5], [1.3, 2.5], [1.34, 0.02], [0.78, 0.02], [0.92, 1.1], [0.5, 2]], 0.08, [0, -r - 0.08, 0], other, { mirror: 'x' }),
    box('sign', [2.9, 0.12, 0.62], [0, -r - 0.18, 2.62], `lacquer:${site.accent(2)}`, { round: 0.05 }),
    text('letters', site.dice.pick('show', ['CIRCUS', 'DANCE TENT', 'CABARET']), 2.6, 0.46, [0, -r - 0.241, 2.7], on(site.accent(2))),
    ...(site.hasLights ? times(9, (i) => ball(`sign lamp ${i}`, 0.1, [-1.4 + i * 0.35, -r - 0.2, 3.22], GLOW, { glow: true })) : []),
  ])
  site.inside('ring', 'Big top', at, 0, [2 * r - 0.4, 2 * r - 0.4], 'sand:#cfae78', true)
  site.worn([at[0], 1.4], [4.4, 2.6], EARTH)
  feather(site, 'flag-1', [0.9, 0.9], 4, site.accent(4))
  feather(site, 'flag-2', [wide - 1.7, 0.9], 4, site.accent(1))
}

// ---------- The square: to eat and to drink ----------

const FOODS = {
  tacos: { name: 'TACOS', lines: ['CARNITAS 7', 'VEGGIE 6', 'NACHOS 5'] },
  pizza: { name: 'PIZZA', lines: ['MARGHERITA 8', 'FUNGHI 9', 'SLICE 4'] },
  ice: { name: 'ICE CREAM', lines: ['ONE SCOOP 2', 'SUNDAE 6', 'LEMONADE 3'] },
  coffee: { name: 'COFFEE', lines: ['ESPRESSO 2', 'LATTE 4', 'CAKE 4'] },
}
type Food = keyof typeof FOODS

/** What it sells, large on the roof. */
function onRoof(food: Food): Part[] {
  if (food === 'ice')
    return [
      p('cone', { shape: 'cone', size: [0.62, 0.62, 1.1], at: [0, 0, 1.1], rotate: [180, 0, 0], surface: 'wicker:#d9a45a' }),
      ball('scoop', 0.74, [0, 0, 0.9], '#f4a6bd'),
      ball('scoop 2', 0.64, [0, 0, 1.4], '#f7ecd2'),
      ball('cherry', 0.2, [0, 0, 1.96], 'lacquer:#c4202e'),
    ]
  if (food === 'pizza') {
    const slices: P2[] = [[-0.26, 1.12], [0.28, 1.05], [0.02, 0.7], [0.03, 1.2]]
    return [
      board('dough', [[-0.72, 1.4], [0.72, 1.4], [0, 0]], 0.14, [0, 0, 0], '#f2c45a'),
      tube('crust', [[-0.76, 0, 1.4], [0, 0, 1.52], [0.76, 0, 1.4]], 0.24, '#b9763a'),
      ...slices.map(([x, z], i) => rod(`slice ${i}`, 0.27, 0.18, [x, 0.09, z], '#b8322a', { rotate: [90, 0, 0] })),
    ]
  }
  if (food === 'coffee')
    return [
      rod('cup', 0.78, 1.15, [0, 0, 0], CREAM, { top: 1.3 }),
      rod('sleeve', 0.86, 0.5, [0, 0, 0.32], '#8a5a34', { top: 1.13 }),
      rod('lid', 1.1, 0.16, [0, 0, 1.15], '#3b2a20', { top: 0.88 }),
    ]
  const half = (r: number, high: number, wave = 0) => times(17, (i): P2 => [cos(i * 11.25) * (r + (i % 2) * wave), sin(i * 11.25) * (high + (i % 2) * wave)])
  return [
    board('shell', half(0.95, 0.86), 0.1, [0, -0.2, 0], '#eeb64a'),
    board('shell 2', half(0.95, 0.86), 0.1, [0, 0.2, 0], '#eeb64a'),
    board('salad', half(0.94, 0.88, 0.1), 0.22, [0, 0.02, 0], '#6fa03a'),
    ...times(5, (i) => ball(`tomato ${i}`, 0.26, [cos(30 + i * 30) * 0.86, 0, sin(30 + i * 30) * 0.8 - 0.1], '#cf3a2c')),
  ]
}

function menuboard(lines: string[], wood: string): Part[] {
  const frame: P2[] = [[-0.36, 0], [0.36, 0], [0.36, 1.15], [-0.36, 1.15]]
  const lean = 12
  /** On the board, `up` it from below, a little before it. */
  const spot = (up: number, out: number): P3 => [0, up * sin(lean) - out * cos(lean), up * cos(lean) + out * sin(lean)]
  return [
    board('frame', frame, 0.04, [0, 0, 0], wood, { rotate: [-lean, 0, 0] }),
    board('frame 2', frame, 0.04, [0, 0.48, 0], wood, { rotate: [lean, 0, 0] }),
    box('board', [0.62, 0.02, 0.98], spot(0.1, 0.016), '#2a2f2c', { rotate: [-lean, 0, 0] }),
    ...['MENU', ...lines].map((said, i) => text(`line ${i}`, said, 0.54, i ? 0.13 : 0.2, spot(0.82 - i * 0.2, 0.027), '#f6f1df', { font: 'hand', rotate: [-lean, 0, 0] })),
  ]
}

/** The side with the window is its front, some 5 m long; it drives to the left. */
function truck(site: Site, id: string, at: P2, turn: number, food: Food, i: number): void {
  const paint = site.color(i)
  const [body, cloth] = [`lacquer:${paint}`, site.roof(i + 2)]
  const GLASS = 'lacquer:#33444f'
  const { name, lines } = FOODS[food]
  const wheel = (name: string, x: number) => [
    rod(name, 0.7, 0.24, [x, -0.76, 0.35], '#1d1e20', { rotate: [90, 0, 0], mirror: 'y' }),
    rod(`${name} cap`, 0.36, 0.02, [x, -1, 0.35], CREAM, { rotate: [90, 0, 0], mirror: 'y' }),
  ]
  site.add(id, 'Food truck', at, turn, [
    box('body', [3.9, 1.96, 2.1], [0.5, 0, 0.5], body, { round: 0.14 }),
    box('stripe', [3.94, 2, 0.5], [0.5, 0, 0.52], CREAM, { round: 0.12 }),
    skin('cab', [[0.42, 1.7, 1.86, -2.05], [0.6, 1.8, 1.92, -2.08], [1.15, 1.76, 1.92, -2.06], [1.35, 1.5, 1.86, -1.9], [1.95, 1.1, 1.72, -1.7], [2.08, 0.8, 1.5, -1.6]], body, { square: 0.75 }),
    box('windscreen', [0.05, 1.4, 0.56], [-2.61, 0, 1.36], GLASS, { rotate: [0, 27, 0], round: 0.012 }),
    box('cab window', [0.62, 0.03, 0.46], [-1.88, -0.925, 1.38], GLASS, { rotate: [-6, 0, 0], round: 0.012, mirror: 'y' }),
    p('lamp', { shape: 'sphere', size: [0.1, 0.24, 0.24], at: [-2.96, 0.62, 0.66], surface: 'ceramic:#fff6dc', mirror: 'y' }),
    box('bumper', [0.14, 1.9, 0.16], [-2.94, 0, 0.36], 'chrome', { round: 0.04 }),
    ...wheel('front wheel', -1.85),
    ...wheel('rear wheel', 1.5),
    box('window', [2.6, 0.08, 1], [0.62, -0.965, 1.22], '#2a211c'),
    box('light', [2.4, 0.03, 0.1], [0.62, -1.01, 2.06], GLOW, { glow: true }),
    box('shelf', [2.4, 0.12, 0.04], [0.62, -1.03, 1.72], CREAM),
    ...times(6, (k) => rod(`jar ${k}`, 0.11, 0.17 + (k % 3) * 0.04, [-0.35 + k * 0.38, -1.03, 1.76], site.color(k + 1))),
    box('counter', [2.8, 0.42, 0.05], [0.62, -1.18, 1.16], STEEL, { round: 0.01 }),
    ...times(3, (k) => rod(`cup ${k}`, 0.09, 0.13, [0.1 + k * 0.5, -1.22, 1.21], site.color(k), { top: 1.2 })),
    ...times(9, (k) => {
      const [x, surface] = [-0.7 + k * 0.33, `fabric:${k % 2 ? CREAM : cloth}`]
      return [
        box(`awning ${k}`, [0.33, 1.15, 0.03], [x, -1.52, 2.24], surface, { rotate: [17, 0, 0] }),
        box(`valance ${k}`, [0.33, 0.02, 0.2], [x, -2.065, 1.89], surface),
      ]
    }).flat(),
    tube('stay', [[-0.68, -1, 1.75], [-0.68, -2, 2.05]], 0.025, STEEL),
    tube('stay 2', [[1.92, -1, 1.75], [1.92, -2, 2.05]], 0.025, STEEL),
    box('sign', [2.7, 0.1, 0.56], [0.1, -0.86, 2.58], CREAM, { round: 0.04 }),
    text('letters', name, 2.4, 0.42, [0.1, -0.915, 2.65], ink(paint)),
    text('letters behind', name, 2.6, 0.6, [0.5, 0.985, 1.5], on(paint), { rotate: 180 }),
    ...moved(onRoof(food), 'large', [1.75, 0.2, 2.56]),
    rod('pipe', 0.16, 0.5, [-0.9, 0.5, 2.55], STEEL),
    p('pipe top', { shape: 'cone', size: [0.3, 0.3, 0.14], at: [-0.9, 0.5, 3.07], surface: STEEL }),
  ])
  const [c, s] = [cos(turn), sin(turn)]
  const near = (x: number, y: number): P2 => [at[0] + x * c - y * s, at[1] + x * s + y * c]
  site.add(`${id}-menu`, 'Menu board', near(-1.4, -1.9), turn + 8, menuboard(lines, site.wood))
  site.inside(`${id}-inside`, 'Food truck', near(0.5, 0), turn, [3.6, 1.8], WORN)
}

/** A long table with two benches, as at every festival. */
function beertable(site: Site, id: string, at: P2, turn: number): void {
  const wood = site.set.wood === 'mixed' ? 'wood:#d98a3d' : site.wood
  const LEG = 'metal:#3f5a45'
  site.add(id, 'Table with benches', at, turn, [
    box('top', [2.2, 0.6, 0.04], [0, 0, 0.74], wood, { round: 0.01 }),
    box('bench', [2.2, 0.26, 0.04], [0, 0.62, 0.44], wood, { round: 0.01, mirror: 'y' }),
    tube('leg', [[0.8, 0.24, 0], [0.8, 0.14, 0.74]], 0.035, LEG, { mirror: 'xy' }),
    tube('bench leg', [[0.85, 0.72, 0], [0.85, 0.66, 0.44]], 0.03, LEG, { mirror: 'xy' }),
    tube('bench leg 2', [[0.85, 0.52, 0], [0.85, 0.58, 0.44]], 0.03, LEG, { mirror: 'xy' }),
    rod('cup', 0.08, 0.12, [0.35, -0.12, 0.78], CREAM, { top: 1.2 }),
    rod('cup 2', 0.08, 0.12, [-0.52, 0.1, 0.78], site.color(3), { top: 1.2 }),
  ])
}

function trucks(site: Site): void {
  const { wide, deep } = site.plot
  const foods = Object.keys(FOODS) as Food[]
  const first = site.plot.number > 5 ? 2 : 0
  truck(site, 'truck-1', [3.9, 7.4], 24, foods[first]!, 0)
  truck(site, 'truck-2', [wide - 3.6, 8.6], -20, foods[first + 1]!, 3)
  beertable(site, 'table-1', [2.9, 2], 8)
  beertable(site, 'table-2', [wide / 2 + 0.3, 3.1], -6)
  beertable(site, 'table-3', [wide - 2.6, 1.9], 10)
  site.worn([wide / 2, 3.6], [wide - 1.4, 6.4], EARTH)
  rigging(site, [wide / 2, deep - 1.6], 4.6, true)
}

/** Three stands under pointed roofs. */
function market(site: Site): void {
  const { wide } = site.plot
  const stands: [string, P2, number][] = [['RECORDS', [2.7, 6.2], 26], ['SHIRTS', [wide / 2, 8.6], 0], ['LEMONADE', [wide - 2.7, 6.2], -26]]
  const row = (count: number, k: number, wide: number) => ((k + 0.5) / count - 0.5) * wide
  const goods = [
    () => [
      ...times(8, (k) => box(`record ${k}`, [0.36, 0.02, 0.36], [row(4, k % 4, 3), 1.35, 1 + (k > 3 ? 0.55 : 0)], site.color(k))),
      ...times(4, (k) => [
        box(`crate ${k}`, [0.44, 0.4, 0.22], [row(4, k, 2.7), -0.85, 0.98], site.wood, { round: 0.01 }),
        ...times(3, (n) => box(`cover ${k} ${n}`, [0.34, 0.03, 0.34], [row(4, k, 2.7), -0.97 + n * 0.12, 1.02], site.color(k + n), { rotate: [-10, 0, 0] })),
      ]).flat(),
    ],
    () => [
      ...times(4, (k) => board(`shirt ${k}`, SHIRT, 0.03, [row(4, k, 3.4), 1.35, 2], `fabric:${site.color(k)}`)),
      ...times(5, (k) => box(`pile ${k}`, [0.4, 0.4, 0.1 + (k % 3) * 0.05], [row(5, k, 2.7), -0.85, 0.98], `fabric:${site.color(k + 1)}`, { round: 0.03 })),
    ],
    () => [
      ...times(3, (k) => rod(`slice ${k}`, 0.62, 0.05, [row(3, k, 2.8), 1.35, 1.5], '#f2cf3a', { rotate: [90, 0, 0] })),
      ...times(3, (k) => rod(`slice inside ${k}`, 0.5, 0.06, [row(3, k, 2.8), 1.348, 1.5], '#fbeeb0', { rotate: [90, 0, 0] })),
      ...times(6, (k) => rod(`glass ${k}`, 0.09, 0.15, [row(6, k, 2), -0.8, 0.98], '#f5d95a', { top: 1.2 })),
      p('jug', { shape: 'turned', profile: [[0.7, 0], [1, 0.3], [0.7, 0.8], [0.8, 1]], size: [0.3, 0.3, 0.42], at: [1.2, -0.85, 0.98], surface: 'lacquer:#f2cf3a' }),
    ],
  ]
  for (const [i, [name, at, turn]] of stands.entries()) {
    gazebo(site, `stand-${i + 1}`, at, turn, i * 2, { width: 3.61, eavesHeight: 2.3, walls: 'three' })
    site.add(`counter-${i + 1}`, 'Stand', at, turn, [
      box('counter', [2.9, 0.6, 0.05], [0, -0.85, 0.93], site.wood, { round: 0.01 }),
      box('front', [2.8, 0.05, 0.9], [0, -1.1, 0.02], `fabric:${site.accent(i * 2 + 1)}`),
      box('side', [0.05, 0.5, 0.9], [1.38, -0.85, 0.02], site.wood, { mirror: 'x' }),
      box('name board', [2.1, 0.06, 0.42], [0, -1.62, 2.33], CREAM, { round: 0.02 }),
      text('name', name, 1.9, 0.32, [0, -1.653, 2.38], BLACK),
      ...goods[i]!(),
    ])
    site.inside(`stand-${i + 1}-inside`, 'Stand', at, turn, [3.3, 2.8], WORN)
  }
  beertable(site, 'table-1', [wide / 2 - 1.8, 2.6], 14)
  beertable(site, 'table-2', [wide / 2 + 2.2, 2.3], -10)
  site.worn([wide / 2, 3.6], [wide - 2, 5.8], EARTH)
  rigging(site, [wide / 2 + 2.9, 11.6], 4.8, true)
}

/** A hut with real walls: a long opening in its front, a door at the back, and a roof of striped cloth. */
function bar(site: Site, walls: Walls, roofs: House['roofs']): void {
  const { wide } = site.plot
  const x = wide / 2
  const [w, e, s, n] = [x - 4.4, x + 4.4, 7.2, 10.8]
  const outline: P2[] = [[w, s], [e, s], [e, n], [w, n]]
  const openings: Walls[0]['openings'][] = [
    [2.35, 6.45].map((at, k) => ({ id: `hatch-${k + 1}`, type: 'passage', at, width: 3.7, height: 1.35, sill: 1.05 })),
    [],
    [{ id: 'back-door', type: 'door', at: 1.4, width: 0.9, height: 2.05, sill: 0, surface: site.wood }],
    [],
  ]
  for (const [i, from] of outline.entries())
    walls.push({ id: `wall-${i + 1}`, from, to: outline[(i + 1) % 4]!, thickness: 0.12, exterior: true, surface: `planks:${site.color(2)}`, openings: openings[i]! })
  site.rooms.push({ id: 'behind', name: 'Bar', outline, floor: site.planks, walls: site.planks })
  roofs.push({ id: 'roof', type: 'gable', rect: [w, s, e, n], eaves: 2.7, pitch: 24, ridge: 'x', thickness: 0.08, overhang: 0.45, surface: `fabric:${site.roof(0)}`, items: [] })
  site.add('counter', 'Counter', [x, s], 0, [
    box('top', [8.6, 0.62, 0.07], [0, -0.2, 1.2], site.wood, { round: 0.015 }),
    ...times(5, (i) => box(`bracket ${i}`, [0.07, 0.4, 0.3], [-4 + i * 2, -0.27, 0.9], site.wood)),
    ...both((side) => [
      rod(`tap foot ${side}`, 0.12, 0.42, [side * 2.5, -0.12, 1.27], 'chrome'),
      tube(`tap ${side}`, [[side * 2.5 - 0.3, -0.12, 1.69], [side * 2.5 + 0.3, -0.12, 1.69]], 0.12, 'chrome'),
      ...times(3, (k) => box(`handle ${side} ${k}`, [0.05, 0.05, 0.2], [side * 2.5 - 0.2 + k * 0.2, -0.14, 1.74], site.color(k), { round: 0.02 })),
    ]),
    ...times(7, (i) => rod(`cup ${i}`, 0.085, 0.13, [-3.7 + i * 1.02 + (i % 2) * 0.2, -0.36, 1.27], i % 3 ? '#e9b13f' : CREAM, { top: 1.2 })),
    // On shelves at the back wall.
    ...[1.5, 1.95].flatMap((z, k) => [
      box(`shelf ${k}`, [5.6, 0.25, 0.04], [-1.2, 3.4, z], site.wood),
      ...times(13, (i) => bottle(`bottle ${k} ${i}`, [0.12, 0.12, 0.34], [-3.8 + i * 0.43, 3.4, z + 0.04], `lacquer:${site.color(i * (k + 1))}`)),
    ]),
    box('sign', [3.4, 0.12, 0.85], [0, -0.62, 2.95], `lacquer:${site.accent(3)}`, { round: 0.06 }),
    text('letters', 'BAR', 3, 0.7, [0, -0.685, 3.02], on(site.accent(3)), { glow: true }),
  ])
  // What stands on its floor also says that the bar is furnished, whoever goes into it.
  const kegs = [-3.6, -2.95, 0.2].map((a, i) => rod(`keg ${i}`, 0.42, 0.58, [a, 0, 0], STEEL))
  site.objects.push({ id: 'kegs', type: 'custom', name: 'Kegs', floor: 'ground', position: [x, n - 0.5], rotation: 0, parts: kegs })
  if (site.hasFlags) site.add('bunting', 'String of flags', [0, 0], 0, flags(site, 'eaves', [w - 0.3, s - 0.56, 2.52], [e + 0.3, s - 0.56, 2.52], 0.2))
  const barrels: P2[] = [[wide - 2.1, 3.4], [x - 0.4, 4.2], [x + 2.2, 4.7], [x + 1.2, 1.9], [1.5, 5.2]]
  for (const [i, at] of barrels.slice(0, howMany(site, 3, 4, 5)).entries())
    site.add(`barrel-${i + 1}`, 'Barrel to stand at', at, i * 37, [
      p('barrel', { shape: 'turned', profile: [[0.8, 0], [1, 0.4], [1, 0.6], [0.8, 1]], size: [0.62, 0.62, 0.95], at: [0, 0, 0], surface: site.wood }),
      ...[0.16, 0.7].map((z, k) => rod(`hoop ${k}`, 0.61, 0.05, [0, 0, z], 'iron')),
      rod('top', 0.85, 0.04, [0, 0, 0.95], site.wood),
      rod('cup', 0.085, 0.13, [0.2, 0.1, 0.99], '#e9b13f', { top: 1.2 }),
      rod('cup 2', 0.085, 0.13, [-0.16, -0.16, 0.99], CREAM, { top: 1.2 }),
    ])
  gazebo(site, 'gazebo', [3, 2.9], 0, 3, { eavesHeight: 2.3 })
  beertable(site, 'table-1', [3, 2.9], 0)
  site.worn([x, 4], [wide - 2, 7], EARTH)
  rigging(site, [x + 5.4, 12.4], 4.8, true)
}

// ---------- The square: the wheel, the toilets, the gate ----------

function wheel(site: Site): void {
  const { wide } = site.plot
  const [r, z, gap, count] = [5, 6.85, 0.8, 10]
  const at = (a: number, far: number, y: number): P3 => [cos(a) * far, y, z + sin(a) * far]
  const [cream, first, second, third] = [CREAM, site.accent(0), site.accent(1), site.accent(2)].map((color) => `lacquer:${color}`) as [string, string, string, string]
  const sides = both((side) => {
    const y = side * gap
    return [
      tube(`rim ${side}`, times(40, (i) => at(i * 9, r, y)), 0.13, cream, { closed: true }),
      tube(`inner rim ${side}`, times(40, (i) => at(i * 9, r * 0.62, y)), 0.07, cream, { closed: true }),
      ...times(count, (i) => tube(`spoke ${side} ${i}`, [at(i * 36, 0.3, y), at(i * 36, r, y)], 0.07, i % 2 ? cream : first)),
      // It stands on two large A.
      tube(`leg ${side}`, [[2.9, y * 2.4, 0.3], [0, y * 1.45, z]], 0.24, second, { mirror: 'x' }),
      tube(`beam ${side}`, [[-1.65, y * 1.9, 3.05], [1.65, y * 1.9, 3.05]], 0.14, second),
      ...(site.hasLights ? times(30, (i) => {
        const [a, b, c] = at(i * 12, r + 0.03, y * 1.1)
        return ball(`rim lamp ${side} ${i}`, 0.15, [a, b, c - 0.07], GLOW, { glow: true })
      }) : []),
    ]
  })
  const cabins = times(count, (i) => {
    const [x, , h] = at(i * 36, r, 0)
    const color = site.color(i % 5)
    return [
      tube(`axle ${i}`, [[x, -gap, h], [x, gap, h]], 0.06, STEEL),
      skin(`tub ${i}`, [[h - 1.62, 0.7, 0.8], [h - 1.45, 1.05, 1.1], [h - 1.02, 1.2, 1.24]], `lacquer:${color}`, { square: 0.3, hollow: 0.05, at: [x, 0, 0] }),
      box(`seat ${i}`, [0.98, 1, 0.08], [x, 0, h - 1.32], CREAM),
      tube(`hanger ${i}`, [[x, -0.56, h - 1.05], [x, -0.5, h - 0.24], [x, 0.5, h - 0.24], [x, 0.56, h - 1.05]], 0.04, STEEL, { sharp: true }),
      p(`shade ${i}`, { shape: 'cone', size: [1.35, 1.35, 0.36], at: [x, 0, h - 0.34], surface: `fabric:${color}` }),
    ]
  }).flat()
  const middle: P2 = [wide / 2, 8.4]
  site.add('wheel', 'Big wheel', middle, 0, [
    ...sides,
    rod('hub', 0.7, 2.6, [0, 1.3, z], first, { rotate: [90, 0, 0] }),
    board('star', star(8, 0.45, 1), 0.06, [0, -1.34, z], 'gold'),
    ...cabins,
    box('platform', [7.4, 4.6, 0.3], [0, 0, 0], site.planks),
    box('step', [2.4, 0.5, 0.15], [0, -2.5, 0], site.planks),
    tube('fence', [[1.3, -2.2, 0.3], [1.3, -2.2, 1.25], [3.6, -2.2, 1.25], [3.6, 2.2, 1.25], [3.6, 2.2, 0.3]], 0.05, third, { sharp: true, mirror: 'x' }),
    ...times(4, (i) => tube(`fence post ${i}`, [[1.9 + i * 0.57, -2.2, 0.3], [1.9 + i * 0.57, -2.2, 1.25]], 0.03, third, { mirror: 'x' })),
  ])
  site.inside('platform', 'Big wheel', middle, 0, [7.4, 4.6], site.planks)
  booth(site, 'tickets', 'TICKETS', [2.2, 3], 14, 2)
  site.worn([wide / 2, 3.2], [9, 5], EARTH)
  feather(site, 'flag-1', [wide - 1.8, 2.4], 4.2, site.accent(3))
  feather(site, 'flag-2', [wide - 3, 2], 3.6, site.accent(0))
}

/** A small hut with a pointed roof in which somebody sells tickets. */
function booth(site: Site, id: string, name: string, at: P2, turn: number, i: number): void {
  site.add(id, 'Booth', at, turn, [
    box('hut', [1.5, 1.3, 2.05], [0, 0, 0.08], `wood:${site.color(i)}`, { round: 0.03 }),
    box('foot', [1.6, 1.4, 0.1], [0, 0, 0], site.wood),
    box('window', [1, 0.04, 0.8], [0, -0.645, 1.05], '#2a211c'),
    box('ledge', [1.2, 0.3, 0.05], [0, -0.78, 1], site.wood, { round: 0.01 }),
    skin('roof', [[2.12, 1.9, 1.7], [2.5, 0.95, 0.85], [2.95, 0.05, 0.05]], `fabric:${site.roof(i + 1)}`, { square: 1, sharp: true }),
    box('name board', [1.4, 0.05, 0.3], [0, -0.87, 1.98], CREAM, { round: 0.02 }),
    text('name', name, 1.25, 0.22, [0, -0.898, 2.02], BLACK),
    ball('knob', 0.14, [0, 0, 2.9], 'gold'),
  ])
}

function toilets(site: Site): void {
  const { dice } = site
  const { wide } = site.plot
  const [count, step] = [8, 1.32]
  for (const i of times(count, (k) => k)) {
    const color = `lacquer:${site.accent(i % 2 ? 2 : 0)}`
    const at: P2 = [wide / 2 + (i - (count - 1) / 2) * step, 7.2]
    const door: Part[] =
      i === 5
        ? [
            box('dark', [0.84, 0.02, 1.86], [0, -0.572, 0.16], '#1f2224'),
            box('bowl', [0.46, 0.2, 0.42], [0, -0.55, 0.16], '#dfe4e4', { round: 0.06 }),
            box('door', [0.86, 0.04, 1.88], [0.64, -0.94, 0.15], '#eef2f1', { rotate: -62, round: 0.015 }),
          ]
        : [
            box('door', [0.86, 0.03, 1.88], [0, -0.575, 0.15], '#eef2f1', { round: 0.012 }),
            box('panel', [0.66, 0.02, 0.7], [0, -0.588, 0.28], color, { round: 0.008 }),
            p('person', { shape: 'sphere', size: [0.13, 0.03, 0.13], at: [0, -0.592, 1.6], surface: BLACK }),
            board('person body', [[-0.11, 0], [0.11, 0], [0.07, 0.26], [-0.07, 0.26]], 0.02, [0, -0.592, 1.32], BLACK),
            box('lock', [0.12, 0.03, 0.06], [0.33, -0.592, 1.05], dice.chance(`free ${i}`, 0.6) ? '#3f9a4a' : '#c4302b', { round: 0.01 }),
          ]
    site.add(`toilet-${i + 1}`, 'Portable toilet', at, dice.between(`toilet ${i}`, -1.5, 1.5), [
      box('skid', [1.16, 1.2, 0.1], [0, 0, 0], BLACK, { round: 0.02 }),
      box('cabin', [1.12, 1.14, 2.02], [0, 0, 0.1], color, { round: 0.03 }),
      ...[-0.36, -0.12, 0.12, 0.36].map((y, k) => box(`rib ${k}`, [0.03, 0.07, 1.6], [0.565, y, 0.25], color, { round: 0.01, mirror: 'x' })),
      skin('roof', [[2.08, 1.2, 1.24], [2.16, 1.2, 1.24], [2.3, 0.86, 0.94], [2.33, 0.4, 0.5]], '#eef2f1', { square: 0.8 }),
      rod('pipe', 0.1, 0.55, [0.38, 0.42, 2.1], '#dfe4e4'),
      ...door,
    ])
    site.inside(`toilet-${i + 1}-inside`, 'Portable toilet', at, 0, [1.1, 1.1], BLACK)
  }
  site.add('taps', 'Taps', [wide - 1.3, 4], -70, [
    box('basin', [2.4, 0.5, 0.24], [0, 0, 0.72], STEEL, { round: 0.05 }),
    box('water', [2.26, 0.38, 0.01], [0, 0, 0.955], 'lacquer:#8fb7bf'),
    box('board', [2.4, 0.05, 0.85], [0, 0.26, 0.72], `lacquer:${site.accent(1)}`, { round: 0.02 }),
    ...times(4, (i) => tube(`tap ${i}`, [[-0.9 + i * 0.6, 0.24, 1.25], [-0.9 + i * 0.6, 0.06, 1.27], [-0.9 + i * 0.6, 0.05, 1.16]], 0.035, 'chrome')),
    box('leg', [0.07, 0.4, 0.74], [1.05, 0, 0], site.wood, { mirror: 'x' }),
  ])
  site.add('way', 'Sign', [2.4, 3.2], 10, [
    tube('post', [[0, 0, 0], [0, 0, 3]], 0.08, site.wood),
    board('arrow', [[-0.7, 0], [0.7, 0], [1, 0.27], [0.7, 0.54], [-0.7, 0.54]], 0.05, [0.1, -0.05, 2.2], `lacquer:${CREAM}`),
    text('letters', 'WC', 1.1, 0.42, [0.1, -0.078, 2.26], ink(site.accent(1))),
  ])
  site.worn([wide / 2, 4.4], [wide - 2, 5.4], EARTH)
  rigging(site, [wide / 2, 9.6], 4.6, true)
}

function gate(site: Site): void {
  const { wide } = site.plot
  const x = wide / 2
  const arch = (r: number): P2[] => [[-r, 0], ...times(25, (i): P2 => [cos(180 - i * 7.5) * r, 1.5 + sin(i * 7.5) * (r - 0.1)]), [r, 0]]
  site.add('gate', 'Gate', [x, 5], 0, [
    // A rainbow on two feet, each band around the one before.
    ...times(5, (i) => board(`band ${i}`, [...arch(2.8 + i * 0.3), ...arch(2.5 + i * 0.3).toReversed()], 0.7 - i * 0.05, [0, 0, 0], `lacquer:${site.accent(i)}`)),
    ...both((side) => [
      ...truss(`tower ${side}`, [side * 4.7, 0, 0], [side * 4.7, 0, 5.4], 0.6),
      box(`tower foot ${side}`, [1, 1, 0.5], [side * 4.7, 0, 0], site.planks),
      ...pennant(`tower mast ${side}`, [side * 4.7, 0], 7.4, 1.5, site.accent(side + 2), site.hasFlags),
      box(`tower cloth ${side}`, [0.9, 0.08, 2.8], [side * 4.7, -0.37, 1.6], `fabric:${site.accent(side + 3)}`),
      board(`tower sun ${side}`, star(12, 0.22, 0.36), 0.03, [side * 4.7, -0.42, 3], CREAM),
    ]),
    box('banner', [5.4, 0.1, 1], [0, -0.42, 4.35], CREAM, { round: 0.04 }),
    text('letters', 'WELCOME', 5, 0.8, [0, -0.475, 4.45], ink(site.accent(3))),
    ...(site.hasLights ? arch(4.05).slice(2, -2).map(([a, z], i) => ball(`lamp ${i}`, 0.16, [a, -0.3, z], GLOW, { glow: true })) : []),
  ])
  booth(site, 'booth-1', 'TICKETS', [1.6, 9], 24, 1)
  booth(site, 'booth-2', 'INFO', [wide - 1.6, 9], -24, 3)
  site.inside('booth-1-inside', 'Booth', [1.6, 9], 24, [1.4, 1.2], site.planks)
  site.inside('booth-2-inside', 'Booth', [wide - 1.6, 9], -24, [1.4, 1.2], site.planks)
  site.add('lanes', 'Lanes to queue in', [0, 0], 0, times(4, (i) => times(4, (k) => {
    const [a, y] = [x - 1.8 + i * 1.2, 7 + k * 2]
    return [
      rod(`foot ${i} ${k}`, 0.3, 0.03, [a, y, 0], BLACK),
      rod(`post ${i} ${k}`, 0.06, 0.95, [a, y, 0], 'chrome'),
      ...(k ? [p(`belt ${i} ${k}`, { shape: 'tube', path: hanging([a, y - 2, 0.88], [a, y, 0.88], 0.08, 6), thick: [0.015, 0.06], surface: site.color(i) })] : []),
    ]
  }).flat()).flat())
  site.worn([x, 7.2], [4.8, 14.2], EARTH)
  const near: [number, number, number][] = [[0.7, 1.6, 4.2], [2, 1.1, 3.6], [wide - 1.6, 1.6, 4.2], [wide - 2.9, 1.1, 3.6]]
  for (const [i, [a, b, high]] of near.entries()) feather(site, `flag-${i + 1}`, [a, b], high, site.accent(i * 2 + 1))
}

// ---------- Which one ----------

type Kind = Exclude<Set['houses'], 'mixed'>

/** Around the square by number, for no plot knows another: one stage, and never the same beside each other. */
const SQUARE: Kind[] = ['stage', 'trucks', 'bigtop', 'market', 'bar', 'wheel', 'trucks', 'toilets', 'gate']

const TITLES: Record<Kind, string> = {
  tents: 'Camp',
  vans: 'Camp with a van',
  stage: 'Main stage',
  bigtop: 'Big top',
  trucks: 'Food trucks',
  market: 'Market',
  bar: 'Bar',
  wheel: 'Big wheel',
  toilets: 'Toilets',
  gate: 'Gate',
}

export default function house(plot: StylePlot, dice: Dice, set: Set): House {
  const site = new Site(plot, dice, set)
  const walls: Walls = []
  const roofs: House['roofs'] = []
  // Camps differ from their neighbours and from those across the way.
  const nth = (plot.number + (plot.id.split('-').at(-1)!.startsWith('r') ? 1 : 0)) % 3
  const usual = plot.at === 'square' ? SQUARE[(plot.number + SQUARE.length - 1) % SQUARE.length]! : nth === 2 ? 'vans' : 'tents'
  const kind = set.houses === 'mixed' ? usual : set.houses
  if (kind === 'tents') (nth === 1 ? crowd : ring)(site)
  else if (kind === 'vans') vanlife(site)
  else if (kind === 'bar') bar(site, walls, roofs)
  else ({ stage, bigtop, trucks, market, wheel, toilets, gate })[kind](site)

  const { wide, deep } = plot
  return {
    version: 1,
    name: TITLES[kind],
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: site.zones },
    materials: {},
    floors: [{ id: 'ground', name: 'Ground', height: 2.7, elevation: kind === 'stage' ? 1.25 : 0.03, walls, rooms: site.rooms }],
    roofs,
    objects: site.objects,
  }
}
