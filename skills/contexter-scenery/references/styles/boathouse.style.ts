import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'A fishing village in Norway: red wooden boat houses and cabins with white trim, on posts and decks at the shore',
  roles: ['house', 'shop', 'inn'],
  tags: ['nordic', 'coast', 'village', 'wood', 'rustic'],
} as const

export const room = { wide: [9.2, 11], deep: 15.6 }
export const ground = 'heath'
export const outside = { gardens: 'open', fields: false, avenue: 'none' }
export const hears = ['use']

export const options = {
  houses: {
    type: 'string', enum: ['mixed', 'cabins', 'boathouses', 'stores'], default: 'mixed',
    description: 'Low cabins behind a deck, boat houses with a wide gate and a boat before it, or tall stores with a hoist',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'red', 'yellow', 'white'] }, { format: 'color' }], default: 'mixed',
    description: 'Paint on the boards. Mixed: nearly all red, now and then ochre or white',
  },
  fish: { type: 'boolean', default: true, description: 'Racks with fish that dries, behind some of the houses' },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Slates',
  },
  wood: {
    type: 'string', format: 'color', default: '#8d7f6e',
    description: 'Posts, decks and racks, gray from the salt',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Doors, the gates of boat houses and the stripe on a boat',
  },
} as const

const signs = {
  cafe: 'CAFE', tavern: 'TAVERN', bakery: 'BAKERY', grocery: 'GROCER', bookshop: 'BOOKS',
  florist: 'FLOWERS', records: 'RECORDS', hardware: 'CHANDLER', lamps: 'LAMPS', barber: 'BARBER',
  laundry: 'LAUNDRY', pharmacy: 'PHARMACY', tailor: 'TAILOR', gallery: 'GALLERY', workshop: 'BOATBUILDER',
}
const paints = {
  red: ['#8f2f24', '#9a3528', '#83291f', '#a13c2c'],
  yellow: ['#c99a45', '#d0a552'],
  white: ['#ebe7dc', '#e2dfd5'],
}
const sides = [-1, 1]
const r = (x: number) => Math.round(x * 1000) / 1000
const own = (s: string) => s.startsWith('#') ? s : ''
const box = (x, y, z, w, d, h, surface, rest = false) => ({
  shape: 'box', at: [x, y, z].map(r), size: [w, d, h].map(r), surface, ...(rest && { rest }),
})
const cut = (y, outline, surface, thick = 0.1) => ({
  shape: 'outline', at: [0, r(y), 0], thick, outline: outline.map(p => p.map(r)), surface,
})

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  const { wide, deep } = plot
  if (wide < 7.4 || deep < 12.4)
    return { at: wide < 7.4 ? 'plot.wide' : 'plot.deep', refuse: 'allow 7.4 × 12.4 m for a deck and a house behind it' }
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const kind = use ? 'shop' : set.houses !== 'mixed' ? set.houses
    : dice.pick('kind', ['cabins', 'cabins', 'boathouses', 'boathouses', 'stores'])
  const gate = kind === 'boathouses'
  const tall = !!use || kind === 'stores'
  const paint = own(set.walls) || dice.pick('paint', paints[set.walls === 'mixed'
    ? dice.pick('hue', ['red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'yellow', 'white']) : set.walls])
  const boards = 'planks:' + paint
  const trim = paints.white.includes(paint) ? '#5d6b70' : '#f1ede2'
  const wood = 'wood:' + set.wood
  const paintwork = own(set.accent) || dice.pick('accent', ['#2f5d50', '#2f4a63', '#e9e4d6', '#d6a43c', '#3b3f40'])
  const accent = 'wood:' + paintwork
  const roof = 'rooftiles:' + (own(set.roof) || dice.pick('slates', ['#4b5056', '#565a5c', '#42474e', '#5d5a57']))

  // From the middle of the street front: x to the right, y into the house.
  const mid = wide / 2
  const width = r(Math.min(wide - (use ? 0.8 : 1.1), use ? 9.6 : tall ? dice.between('width', 6.7, 7.7) : dice.between('width', 6.7, 7.6)))
  const half = width / 2
  const front = 2.9
  const length = r(Math.min(deep - front - 0.8, use ? 10.2 : dice.between('long', 8.7, 9.8)))
  // A boat house lies low, for the boat has to come in.
  const base = gate ? 0.38 : 0.76
  const levels = tall ? [base, base + 2.95] : [base]
  const high = use ? 2.7 : 2.6
  const top = r(tall ? base + 2.95 + 2.75 : base + high + 0.25)
  const pitch = dice.whole('pitch', 38, 44)
  const slope = Math.tan(pitch * Math.PI / 180)
  const ridge = top + half * slope
  const floors = []
  const objects = []
  const parts = []
  function add(id, name, made) {
    objects.push({ id, name, type: 'custom', position: [r(mid), r(front - 0.01)], rotation: 0, parts: made })
  }
  function piece(from, x, y, choice = {}, lift = 0, rotation = 0) {
    objects.push({ id: from, from, type: 'custom', position: [r(mid + x), r(front + y)], rotation,
      ...(lift && { lift: r(lift) }), options: { wood: set.wood, ...choice } })
  }

  // Only a shop with a home above has a second door.
  const hall = use ? 2.55 : 0
  const door = gate ? half - 1.05 : use ? -hall / 2 : 0
  const w = r(mid - half + 0.12), e = r(mid + half - 0.12)
  const s = r(front + 0.12), n = r(front + length - 0.12)
  const split = r(e - hall)
  const rectangle = (a, b) => [[a, s], [b, s], [b, n], [a, n]]

  /** White boards around an opening of the front, x from its middle. */
  function framed(x, z, span, h) {
    for (const side of sides) parts.push(box(x + side * (span / 2 + 0.06), -0.045, z - 0.06, 0.13, 0.07, h + 0.12, trim))
    parts.push(box(x, -0.04, z + h, span + 0.34, 0.1, 0.14, trim), box(x, -0.05, z - 0.13, span + 0.3, 0.14, 0.09, trim, true))
  }

  function floor(k) {
    const z = levels[k]
    const outline = rectangle(w, e)
    const shop = !k && use
    const entry = (id, x, span = 1) => ({ id, type: 'door', at: r(x), width: span, height: 2.08, sill: 0, surface: accent })
    const window = (id, at, span = 0.98, h = 1.18, sill = 0.92) => ({
      id: id + '-' + k, type: 'window', at: r(at), width: r(span), height: h, sill, surface: trim, panes: 2,
    })
    const street = [], rear = []
    const pane = (id, x, ...size) => {
      const made = window(id, mid + x - w, ...size)
      street.push(made)
      framed(x, z + made.sill, made.width, made.height)
    }
    if (!k) {
      street.push(entry('front-door', mid + door - w, use ? 1.2 : 1))
      framed(door, base, use ? 1.2 : 1, 2.08)
    }
    if (shop) {
      street.push(entry('flats-door', e - w - hall / 2))
      framed(half - 0.12 - hall / 2, base, 1, 2.08)
      rear.push(entry('yard-door', e - mid - door))
      const span = width - hall
      for (const side of sides) pane('pane' + side, door + side * span * 0.3, span * 0.24, 1.5, 0.6)
    } else if (!k && gate) pane('pane', -half + 3.6)
    else if (kind === 'stores' && k) for (const side of sides) pane('pane' + side, side * width * 0.32, 0.8, 1)
    else for (const side of sides) pane('pane' + side, side * width * 0.31)
    for (const side of sides) rear.push(window('rear' + side, (e - w) * (0.5 + side * (shop ? 0.36 : 0.26)), 0.9))
    const along = (side) => [0.24, 0.74].map((t, i) => window(side + i, t * (n - s)))
    const walls = [street, along('right'), rear, along('left')].map((openings, i) => ({
      id: 'wall-' + k + '-' + i, from: outline[i], to: outline[(i + 1) % 4], thickness: 0.24, exterior: true,
      surface: boards, openings,
    }))
    const room = (id, shape) => ({ id, outline: shape, name: 'Rooms', floor: 'planks', walls: 'plaster' })
    const rooms = [room('room-' + k, outline)]
    if (shop) {
      walls.push({ id: 'partition', from: [split, s], to: [split, n], thickness: 0.18, exterior: false, openings: [] })
      rooms[0] = { ...room('shop', rectangle(w, split)), name: 'Shop', use }
      rooms.push(room('stairs-room', rectangle(split, e)))
    }
    floors.push({ id: k ? 'upper' : 'ground', name: k ? 'Upper floor' : 'Ground floor', elevation: r(z),
      height: k ? 2.5 : high, walls, rooms })
  }

  function gables() {
    for (const y of [0.06, length - 0.06])
      parts.push(cut(y, [[-half, top - 0.25], [half, top - 0.25], [half, top], [0, ridge], [-half, top]], boards, 0.12))
    const reach = half + 0.34
    const foot = ridge - reach * slope
    for (const y of [-0.36, length + 0.36])
      parts.push(cut(y, [[-reach, foot - 0.05], [0, ridge - 0.07], [reach, foot - 0.05],
        [reach, foot + 0.22], [0, ridge + 0.24], [-reach, foot + 0.22]], trim, 0.06))
    // White boards at the corners.
    for (const x of sides) for (const y of [0, length])
      parts.push(box(x * (half - 0.05), y ? y + 0.04 : -0.04, base, 0.24, 0.07, top - base, trim),
        box(x * (half + 0.035), y ? y - 0.05 : 0.05, base, 0.07, 0.25, top - base, trim))
    if (kind === 'stores') hoist()
    else {
      const z = top + 0.42
      parts.push(box(0, -0.02, z, 0.74, 0.05, 0.86, '#2b3438'), box(0, -0.05, z, 0.05, 0.05, 0.86, trim),
        box(0, -0.05, z + 0.41, 0.74, 0.05, 0.05, trim))
      framed(0, z, 0.74, 0.86)
    }
  }

  /** Two leaves of boards with their braces. */
  function leaves(x, z, span, h) {
    for (const side of sides) {
      const u = x + side * span / 4
      const a = span / 2 - 0.03
      parts.push(box(u, -0.05, z, a, 0.09, h, accent))
      for (const v of [z + 0.14, z + h - 0.27]) parts.push(box(u, -0.11, v, a - 0.06, 0.04, 0.13, trim))
      const [inner, outer] = [x + side * 0.08, x + side * (span / 2 - 0.08)]
      parts.push(cut(-0.11, [[outer, z + 0.27], [outer, z + 0.44], [inner, z + h - 0.27], [inner, z + h - 0.44]], trim, 0.04))
    }
    framed(x, z, span, h)
  }

  /** A store takes in its goods from the boat: a hatch on each floor below a beam with a wheel. */
  function hoist() {
    leaves(0, levels[1] + 0.06, 1.3, 1.9)
    leaves(0, top + 0.3, 1, 1.15)
    const z = ridge - 0.62
    parts.push(box(0, -0.62, z, 0.17, 1.5, 0.19, wood),
      { shape: 'cylinder', size: [0.3, 0.3, 0.09], at: [0.05, -1.2, r(z - 0.2)], rotate: [0, 90, 0], surface: '#33383a' },
      box(0, -1.2, levels[1] + 1.5, 0.03, 0.03, z - levels[1] - 1.6, '#c9b78f'),
      box(0, -1.2, levels[1] + 1.38, 0.09, 0.05, 0.15, '#33383a'))
  }

  const deck = 1.62
  function porch() {
    const edge = half + 0.16
    const count = Math.ceil(2 * edge / 0.24)
    const step = 2 * edge / count
    parts.push({ ...box(-edge + step / 2, -deck / 2, base - 0.07, step - 0.015, deck, 0.06, wood, true),
      repeat: { count, step: [r(step), 0, 0] } })
    for (const y of [-0.12, -deck + 0.14]) parts.push(box(0, y, base - 0.24, 2 * edge, 0.14, 0.17, wood))
    // The posts it stands on, with braces crossed between them.
    const bays = Math.round(2 * edge / 1.9)
    const span = (2 * edge - 0.2) / bays
    for (let i = 0; i <= bays; i++) {
      const x = -edge + 0.1 + i * span
      parts.push({ shape: 'cylinder', size: [0.2, 0.2, r(base - 0.24)], at: [r(x), r(-deck + 0.14), 0], surface: wood })
      const free = Math.abs(x) > 1.05 && Math.abs(x - door) > 0.95 && (!use || Math.abs(x - half + 0.12 + hall / 2) > 0.95)
      if (free) parts.push(box(x, -deck + 0.1, base, 0.09, 0.09, 0.98, wood))
      if (i === bays) break
      for (const [a, b] of [[x, x + span], [x + span, x]])
        parts.push(cut(-deck + 0.06, [[a, 0.03], [a, 0.13], [b, base - 0.25], [b, base - 0.35]], wood, 0.05))
    }
    // Steps to each door, and a rail everywhere else.
    const ways = [[door, use ? 1.9 : 1.5], ...(use ? [[half - 0.12 - hall / 2, 1.4]] : [])]
    for (const [x, span] of ways) for (let i = 0; i < 3; i++)
      parts.push(box(x, -deck - 0.13 - i * 0.28, 0, span, 0.3, base * (3 - i) / 4, wood, true))
    let from = -edge + 0.06
    for (const [x, span] of [...ways, [edge + 1, 2.12]]) {
      const to = x - span / 2
      if (to - from > 0.35) for (const z of [0.46, 0.92])
        parts.push(box((from + to) / 2, -deck + 0.1, base + z, to - from, 0.06, 0.1, wood, z > 0.9))
      from = x + span / 2
    }
    for (const side of sides) for (const z of [0.46, 0.92])
      parts.push(box(side * (edge - 0.06), -deck / 2, base + z, 0.06, deck - 0.2, 0.1, wood, z > 0.9))
  }

  function sign() {
    const z = base + 2.4
    const span = Math.min(width - hall - 0.7, signs[use].length * 0.42 + 0.9)
    parts.push(box(door, -0.12, z, span, 0.1, 0.56, trim),
      { shape: 'text', text: signs[use], font: 'serif', at: [r(door), -0.18, r(z + 0.09)],
        size: [r(span - 0.44), 0.014, 0.38], surface: trim === '#f1ede2' ? '#2d3f4c' : '#f4f1e8' })
  }

  /** Cod dries in the wind from February to May: poles on trestles, and the fish in pairs. */
  function rack(y) {
    const made = []
    const a = Math.min(half - 0.3, 2.6)
    for (const x of sides) for (const side of sides)
      made.push({ shape: 'tube', path: [[r(x * a), r(y + side * 0.85), 0], [r(x * a), r(y - side * 0.12), 2.35]], thick: 0.09, surface: wood })
    for (const [v, z] of [[0, 2.1], [-0.36, 1.35], [0.36, 1.35]]) {
      made.push(box(0, y + v, z, 2 * a + 0.5, 0.07, 0.07, wood))
      const count = Math.floor(2 * a / 0.21)
      for (const side of sides) made.push({ ...box(-a + 0.14, y + v + side * 0.06, z - 0.5, 0.11, 0.045, 0.52, side < 0 ? '#c9bb9c' : '#b7a88a'),
        repeat: { count, step: [0.21, 0, 0] } })
    }
    add('fish-rack', 'Fish on a drying rack', made)
  }

  levels.forEach((_, k) => floor(k))
  gables()
  if (gate) {
    const x = -half + 1.62
    leaves(x, base - 0.16, 2.3, 2.3)
    // The boat lies on skids before its gate; the door beside it has a step.
    add('skids', 'Skids', [-0.65, -1.5, -2.35].map(y => box(x, y, 0, 2.2, 0.16, 0.13, wood, true)))
    parts.push(box(door, -0.5, 0, 1.5, 1, base - 0.02, wood, true), box(door, -1.16, 0, 1.5, 0.32, base / 2, wood, true))
    piece('rowboat', x, -1.56, { long: 2.6, accent: own(paintwork), hull: dice.pick('hull', ['#e9e3d3', '#dfe5e4', '#c8d3cf']) }, 0.13)
  } else porch()
  if (use) {
    sign()
    parts.push(box(door, length + 0.45, 0, 1.4, 0.9, base - 0.02, wood, true), box(door, length + 1.05, 0, 1.4, 0.3, base * 0.66, wood, true),
      box(door, length + 1.35, 0, 1.4, 0.3, base * 0.33, wood, true))
  }
  add('front', 'Boards, trim and deck', parts)
  if (!gate) {
    const x = use ? -half + 0.35 : dice.pick('hand', sides) * (half - 0.42)
    if (use === 'tavern' || dice.chance('barrel', 0.5)) piece('barrel', x, -deck + 0.6, {}, base)
  }
  const behind = deep - front - length
  if (!use && set.fish && behind > 2.9 && dice.chance('fish', 0.55)) rack(length + behind - 1.2)
  else if (!use && behind > 2.2 && dice.chance('nets', 0.6)) piece('netrack', 0, length + 1.3)

  return {
    version: 1, name: use ? 'Shop at the harbour' : gate ? 'Boat house' : tall ? 'Store' : "Fisherman's cabin",
    materials: {}, floors, objects,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
    roofs: [{
      id: 'roof', type: 'gable', rect: [mid - half, front, mid + half, front + length].map(r), ridge: 'y', eaves: top, pitch,
      overhang: 0.34, thickness: 0.16, surface: roof,
      items: [{ id: 'chimney', type: 'chimney', position: [r(mid + 0.9), r(front + length * 0.62)], size: [0.55, 0.55], surface: 'brick:#8a4a3a' }],
    }],
  } as House
}
