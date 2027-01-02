import type { House, HouseObject, P2, Part, Zone } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'A playground for children on a quiet suburban green or in a city park, a school sports court or a carousel with horses',
  roles: ['landmark'],
  tags: ['suburb', 'garden', 'city', 'playful', 'festive'],
} as const

export const room = { wide: [12, 20], deep: 17 }
export const outside = { gardens: 'none', stalls: 0, square: 'none' }
export const options = {
  kind: { type: 'string', enum: ['auto', 'playground', 'court', 'football', 'basketball', 'carousel'], default: 'auto',
    description: 'Auto puts a playground on the green, a carousel first at the square and sometimes a court elsewhere' },
  era: { type: 'string', enum: ['modern', 'classic', 'rustic'], default: 'modern',
    description: 'Bright colours on soft tiles, painted steel on sand or natural timber on bark' },
  walls: { type: 'string', anyOf: [{ enum: ['mixed', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Paint on the fence and the posts of the goals or hoops' },
  roof: { type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Stripes of the carousel canopy' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Posts, boards and benches' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Seats, rim, bands on the goals or gilt trim' },
} as const

type Set = OptionsOf<typeof options>
type Piece = (id: string, from: string, x: number, y: number, turn: number, options: HouseObject['options']) => void
const side = (s: number) => s < 0 ? 'left' : 'right'
const level = 0.04
const rect = (w: number, s: number, e: number, n: number): P2[] => [[w, s], [e, s], [e, n], [w, n]]
const palette = {
  modern: ['#0c8999', '#ec5940', '#265eac', '#edb920'],
  classic: ['#326458', '#ad392a', '#395d77', '#e7c888'],
  rustic: ['#74492f', '#527047', '#495244', '#c99557'],
} as const

function posts(set: Set) {
  return set.walls === 'mixed' ? palette[set.era][0] : set.walls === 'yellow' ? '#e5b62a' : set.walls
}

function fence(objects: HouseObject[], w: number, d: number, color: string, accent: string) {
  const edge = (id: string, x: number, y: number, length: number, rotation: number) =>
    objects.push({ id, type: 'fence', position: [x, y], rotation, surface: color, size: [length, 0.09, 0.91] })
  edge('back', w / 2, d - 0.25, w - 0.4, 0)
  const front = w / 2 - 1
  for (const s of [-1, 1]) {
    edge('side-' + side(s), w / 2 + s * (w / 2 - 0.25), d / 2, d - 0.6, 90)
    edge('front-' + side(s), w / 2 + s * (0.8 + front / 2), 0.25, front, 0)
    // The two leaves stand open against the inside of the fence.
    objects.push({ id: 'leaf-' + side(s), type: 'gate', position: [w / 2 + s * 1.13, 0.55],
      rotation: s < 0 ? 150 : 30, surface: accent, size: [0.76, 0.09, 1.06] })
  }
}

function oval(x: number, y: number, a: number, b: number): P2[] {
  return Array.from({ length: 28 }, (_, j): P2 => {
    const t = j * Math.PI / 14
    return [x + Math.cos(t) * a, y + Math.sin(t) * b]
  })
}

// A strip for the benches and the shade tree at the back. Split the rest into rows, with room to pass on all sides.
function play(plot: StylePlot, dice: Dice, set: Set, piece: Piece, objects: HouseObject[], zones: Zone[]) {
  const { wide: w, deep: d } = plot
  const { era, accent, wood } = set
  const colors = palette[era]
  const metal = colors[0]
  const frame = { metal, wood }
  fence(objects, w, d, era === 'rustic' && set.walls === 'mixed' ? 'wood:' + wood : posts(set), accent)
  const crown = Math.min(3.6, w * 0.26, d * 0.26)
  const back = d - crown - 0.4
  objects.push({ id: 'shade', type: 'tree', size: [crown, crown, crown * 1.62], rotation: 0,
    position: [w / 2, back + crown / 2], surface: dice.pick('leaves', ['#698e42', '#5a864f', '#89a34f']) })
  for (const s of [-1, 1]) piece('bench-' + side(s), 'bench', w / 2 + s * w * 0.27, d - 0.92, 0,
    { ...frame, frame: era === 'rustic' ? 'wood' : 'metal', width: w < 10 ? 1.4 : 1.9 })

  const cols = w >= 15 ? 3 : 2
  const rows = back >= 13 ? 3 : 2
  const count = Math.min(7, rows * cols)
  const along = (w - 0.8) / cols
  const depth = (back - 0.65) / rows
  const long = Math.max(along, depth)
  const turn = depth > along ? 90 : 0
  const little = depth < 3.3
  const climbing = { from: 'climbingframe', options: { ...frame, accent: colors[1], bars: little ? 5 : 6 }, turn: 0 }
  const sand = { from: 'sandpit', options: { wood, accent, width: little ? 1.6 : 2.2 }, turn: 0 }
  const rider = { from: 'springrider', options: { metal, accent, paint: colors[3] }, turn: dice.pick('duck', [0, 180]) }
  const wheel = { from: 'roundabout', options: { ...frame, accent }, turn: 0 }
  const slide = { from: 'slide', options: { ...frame, accent: colors[1], era }, turn: turn ? 0 : 90 }
  const beam = { from: 'seesaw', options: { ...frame, accent: colors[1] }, turn }
  const tennis = { from: 'tabletennis', options: { metal, paint: colors[2] }, turn }
  const swings = { from: 'swing', options: { ...frame, accent }, turn }
  const plenty = long >= 5.3
  const pair = dice.chance('pair', 0.5) ? [rider, sand] : [sand, rider]
  const toys: { from: string; options: HouseObject['options']; turn: number }[] = [...pair]
  if (count > 4) {
    const big = plenty && Math.min(along, depth) >= 4 ? swings : tennis
    toys.push(wheel, big)
    if (count === 7) toys.push(big === tennis || dice.chance('climb', 0.7) ? climbing : tennis)
  }
  toys.push(long >= 4.6 || count > 4 ? beam : wheel, plenty || count === 7 ? slide : climbing)
  const flip = dice.chance('side', 0.5)
  let i = 0
  for (let row = 0; row < rows; row++) {
    const n = count === 7 && row !== 1 ? 2 : cols
    const span = (w - 0.8) / n
    for (let col = 0; col < n; col++) {
      const toy = toys[i++]!
      const shift = (key: string, room: number) => dice.between(toy.from + key, -1, 1) * Math.max(0, room - 5) * 0.15
      const x = 0.4 + (flip ? n - col - 0.5 : col + 0.5) * span + shift(' across', span)
      const y = 0.65 + (row + 0.5) * depth + shift(' along', depth)
      piece(toy.from, toy.from, x, y, toy.turn, toy.options)
      if (era === 'modern') {
        const small = toy === rider || toy === sand || toy === wheel
        const a = Math.min(span * 0.44, small ? 1.95 : 3.2)
        const b = Math.min(depth * 0.44, small ? 1.95 : 3.2)
        const outline = oval(x, y, a, b)
        zones.push({ id: toy.from + '-mat', name: 'Safety mat', outline, elevation: level + 0.006,
          surface: 'cork:' + ['#61ae9e', '#e6ab55', '#cd7050'][i % 3] })
      }
    }
  }
  return era === 'modern' ? 'cork:#436e89' : era === 'classic' ? 'sand:#dac392' : 'gravel:#b38962'
}

// Draw in the frame of the game, with the goals along the longer axis of the plot.
function court(plot: StylePlot, dice: Dice, set: Set, piece: Piece, objects: HouseObject[]) {
  const { wide, deep } = plot
  const football = set.kind === 'football' || (set.kind !== 'basketball' && dice.chance('game', 0.5))
  const from = football ? 'goal' : 'hoop'
  const long = Math.max(wide, deep)
  const a = long / 2 - 1.35
  const b = Math.min(Math.min(wide, deep) / 2 - 0.65, a * 0.7, 7.5)
  const r = Math.min(1.6, b * 0.38, a * 0.23)
  const paint = set.era === 'modern' ? '#cf6043' : '#b2845c'
  const line = '#fff6db'
  const rotation = deep > wide ? 90 : 0
  const change = football ? { clearWidth: long < 12 ? 2 : 3 } : { rimHeight: long < 14 ? 2.6 : 3.05 }
  const parts: Part[] = []
  const stripe = (name: string, x: number, y: number, w: number, d: number) =>
    parts.push({ name, shape: 'box', at: [x, y, 0], size: [w, d, 0.012], surface: line })
  stripe('halfway', 0, 0, 0.075, 2 * b)
  parts.push({ name: 'circle', shape: 'ring', size: [2 * r, 2 * r, 0.016], thick: 0.072, at: [0, 0, 0], surface: line })
  const reach = Math.min(a * 0.46, football ? 3.6 : 4.9)
  const half = Math.min(b * 0.72, football ? 3.5 : 2.1)
  for (const s of [-1, 1]) {
    const x = s * (a + (football ? 0.5 : -0.15))
    piece(from + (s < 0 ? '-1' : '-2'), from, wide / 2 + (rotation ? 0 : x), deep / 2 + (rotation ? x : 0),
      rotation - 90 * s, { ...change, accent: set.accent, metal: posts(set) })
    stripe('touch ' + s, 0, s * b, a * 2 + 0.08, 0.08)
    stripe('end ' + s, s * a, 0, 0.08, b * 2)
    const edge = s * (a - reach)
    const middle = s * (a - reach / 2)
    stripe('box ' + s, edge, 0, 0.08, 2 * half)
    for (const side of [-1, 1]) stripe('side ' + s + ' ' + side, middle, side * half, reach, 0.08)
    if (!football) {
      parts.push({ name: 'key ' + s, shape: 'box', size: [reach, 2 * half, 0.007], at: [middle, 0, 0], surface: paint })
      parts.push({ name: 'free throw ' + s, shape: 'ring', size: [2 * r, 2 * r, 0.016], thick: 0.072,
        at: [edge, 0, 0], surface: line })
    }
  }
  objects.push({ id: 'markings', type: 'custom', name: 'Court lines', position: [wide / 2, deep / 2], rotation, parts })
  return football ? 'grass:#659255' : set.era === 'modern' ? 'concrete:#408596' : 'concrete:#737c72'
}

export default function playground(plot: StylePlot, dice: Dice, set: Set) {
  const { wide, deep } = plot
  if (Math.min(wide, deep) < 8)
    return { at: wide < 8 ? 'plot.wide' : 'plot.deep', refuse: 'give the playground at least 8 × 8 m' }
  const objects: HouseObject[] = []
  const zones: Zone[] = []
  const piece: Piece = (id, from, x, y, rotation, options) => {
    objects.push({ id, type: 'custom', from, position: [x, y], rotation, options })
  }
  const auto = plot.at === 'square' && plot.number === 1 ? 'carousel'
    : plot.alone || plot.id.split('-')[0] === 'green' || dice.chance('play', 0.68) ? 'playground' : 'court'
  const kind = set.kind === 'auto' ? auto
    : set.kind === 'football' || set.kind === 'basketball' ? 'court' : set.kind
  const x = wide / 2
  if (kind === 'carousel') {
    const y = Math.max(4.35, Math.min(7.5, deep / 2))
    const r = Math.min(4.8, x - 0.2, deep - y - 0.2)
    zones.push({ id: 'apron', name: 'Apron', outline: oval(x, y, r, r), elevation: level + 0.006, surface: 'paving:#948273' })
    for (const s of [-1, 1]) {
      if (wide >= 11) {
        const seat = x + s * Math.min(x - 0.8, 6)
        piece('bench-' + side(s), 'bench', seat, y, -90 * s, { wood: set.wood, width: 2 })
        piece('lamp-' + side(s), 'streetlamp', seat, y - 3.1, 0, { height: 3.1 })
      }
      if (deep >= 14) objects.push({ id: 'tree-' + side(s), type: 'tree', size: [2.9, 2.9, 5],
        rotation: 0, position: [x + s * (x - 1.9), deep - 1.95] })
    }
    piece('carousel', 'carousel', x, y, 0, { wood: set.wood, accent: set.accent,
      paint: set.roof === 'mixed' ? palette[set.era][dice.pick('stripes', [1, 2])] : set.roof,
      horses: dice.pick('horses', [6, 8]) })
  }
  const surface = kind === 'playground' ? play(plot, dice, set, piece, objects, zones)
    : kind === 'court' ? court(plot, dice, set, piece, objects) : 'paving:#c3b9a2'
  const name = kind === 'playground' ? 'Playground' : kind === 'court' ? 'Sports court' : 'Carousel'
  zones.unshift({ id: 'yard', name, outline: rect(0.18, 0, wide - 0.18, deep - 0.18), surface, elevation: level })
  // Two paved areas give the wallless storey its extent. The equipment stays outside, in the way of a walk.
  const kerb = { id: 'kerb', name: 'Edging', floor: 'concrete:#bbb7ab', walls: 'concrete',
    outline: [[0, 0], [0.18, 0], [0.18, deep - 0.18], [wide - 0.18, deep - 0.18],
      [wide - 0.18, 0], [wide, 0], [wide, deep], [0, deep]] }
  const gate = kind === 'court' && deep > wide ? Math.min(x / 2, x - 2.4) : x
  const entry = { id: 'gate', name: 'Entrance', outline: rect(gate - 0.7, 0, gate + 0.7, 0.68),
    floor: 'paving', walls: 'wood:' + set.wood }
  return {
    version: 1, name, materials: {}, roofs: [], objects,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones },
    floors: [{ id: 'ground', name: 'Ground', elevation: level, height: 2.7, walls: [], rooms: [entry, kerb] }],
  } as House
}
