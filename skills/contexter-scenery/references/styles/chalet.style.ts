import type { House } from 'formhouse'
import type { Dice, OptionsOf, Refusal, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'A ski village high in the Alps, with mountain farmhouses, dark timber chalets and flowered balconies under wide gables',
  roles: ['house', 'farm', 'shop', 'inn'],
  tags: ['central-european', 'village', 'countryside', 'wood', 'stone', 'rustic', 'cosy'],
} as const

export const room = { wide: [12.6, 16], deep: 20 }
export const outside = { square: 'fountain', gardens: 'open', stalls: 0 }
export const hears = ['use']

export const options = {
  age: {
    type: 'string', enum: ['mixed', 'fresh', 'weathered', 'blackened'], default: 'mixed',
    description: 'How dark the sun has burnt the timber above the plaster',
  },
  flowers: {
    type: 'string', enum: ['none', 'some', 'full'], default: 'some',
    description: 'Geraniums on the balcony, from bare rails in winter to boxes along its whole length',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Lime plaster on the ground floor',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Shingles under the stones',
  },
  wood: {
    type: 'string', format: 'color', default: '#b38a5e',
    description: 'Freshly cut timber of the beams and railings, before it darkens',
  },
  accent: {
    type: 'string', format: 'color', default: '#cf8a3c',
    description: 'Doors and paint on the carved woodwork',
  },
} as const

const r = x => Math.round(x * 1000) / 1000
const sides = [-1, 1]
const box = (x, y, z, w, d, h, surface, rest = false) => ({
  shape: 'box', at: [x, y, z].map(r), size: [w, d, h].map(r), surface, ...(rest && { rest }),
})
const board = (x, y, z, outline, thick, surface, rotate = 0) => ({
  shape: 'outline', at: [x, y, z].map(r), outline: outline.map(p => p.map(r)), thick: r(thick), surface, rotate,
})
const darken = (wood, f) => '#' + [1, 3, 5].map(i =>
  Math.round(parseInt(wood.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')

// The outlines use the same ten squares across for a cup, a tankard, a loaf of bread and the other trades.
const trades = {
  cafe: ['#623c29', [[-5, 3], [3, 3], [5, 2], [5, 0], [2, -1], [1, -3], [4, -3], [3, -4], [-5, -4], [-3, -3]]],
  tavern: ['#783327', [[-4, -5], [2, -5], [2, -2], [5, -1], [5, 3], [2, 3], [2, 5], [-4, 5]]],
  bakery: ['#89462c', [[-5, -2], [-5, 1], [-3, 3], [-2, 1], [-2, 3], [0, 4], [1, 1], [1, 4], [4, 3], [5, 0], [4, -2]]],
  grocery: ['#365b33', [[0, 3], [3, 5], [2, 3], [5, 2], [4, -2], [2, -5], [0, -4], [-2, -5], [-5, 0], [-4, 3]]],
  bookshop: ['#50342c', [[-5, -3], [-5, 4], [0, 2], [5, 4], [5, -3], [0, -5]]],
  florist: ['#7a3250', [[0, 5], [2, 2], [5, 2], [3, -1], [4, -4], [0, -3], [-4, -4], [-3, -1], [-5, 2], [-2, 2]]],
  records: ['#353045', [[-5, 0], [-4, 3], [0, 5], [4, 3], [5, 0], [4, -3], [0, -5], [-4, -3]]],
  hardware: ['#3e4242', [[-5, 2], [-4, 5], [4, 5], [4, 2], [1, 2], [1, -5], [-1, -5], [-1, 2]]],
  lamps: ['#29455d', [[-5, 0], [-3, 5], [3, 5], [5, 0], [1, 0], [1, -3], [3, -5], [-3, -5], [-1, -3], [-1, 0]]],
  barber: ['#802d2c', [[-4, 5], [4, 5], [2, 3], [2, -3], [4, -5], [-4, -5], [-2, -3], [-2, 3]]],
  laundry: ['#285777', [[-5, 1], [-2, 5], [0, 3], [2, 5], [5, 1], [3, 0], [3, -4], [-3, -4], [-3, 0]]],
  pharmacy: ['#195239', [[-5, 2], [-2, 2], [-2, 5], [2, 5], [2, 2], [5, 2], [5, -2], [2, -2], [2, -5], [-2, -5], [-2, -2], [-5, -2]]],
  tailor: ['#563453', [[-4, -5], [-2, 0], [-4, 3], [-2, 5], [0, 3], [2, 5], [4, 3], [2, 0], [4, -5]]],
  gallery: ['#383339', [[-5, -4], [-2, 3], [0, 0], [2, 5], [5, -4]]],
  workshop: ['#3a4141', [[-5, 4], [5, 4], [3, 1], [1, 0], [2, -2], [4, -4], [-4, -4], [-2, 0], [-4, 0]]],
}

export default function chalet(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House | Refusal {
  const { wide, deep } = plot
  if (wide < 10.6 || deep < 14) return {
    refuse: 'Allow at least 10.6 × 14 m for a chalet with its eaves', at: wide < 10.6 ? 'plot.wide' : 'plot.deep',
  }
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const guest = use === 'tavern' || (plot.at === 'square' && dice.chance('guest', 0.6))
  const farm = !use && !guest && deep >= 18 && plot.at === 'way' && dice.chance('farm', 0.68 - plot.central * 0.45)
  // A narrow gallery has long walls for prints and little blank wall beside the doors.
  const frontage = use === 'gallery' ? 8.4 : use || guest || farm ? 11.6 : dice.between('width', 7.8, 10.1)
  const width = r(Math.min(wide - 2.4, frontage))
  const half = width / 2
  const mid = wide / 2
  const front = 2.5
  const depth = r(Math.min(deep - front - 1.3, use ? 12.4 : guest ? 11.5 : dice.between('depth', 8, 9.5)))
  const length = farm ? deep - front - 1.4 : depth
  const top = guest ? 8.95 : 6.15
  const pitch = dice.whole('pitch', 19, 26)
  const slope = Math.tan(pitch * Math.PI / 180)
  const age = set.age === 'mixed' ? dice.pick('age', ['weathered', 'weathered', 'blackened', 'fresh']) : set.age
  const tint = darken(set.wood, { fresh: 0.85, weathered: 0.56, blackened: 0.34 }[age])
  const wood = 'wood:' + tint
  const boards = 'planks:' + tint
  const trim = 'wood:' + set.wood
  const diamonds = dice.chance('diamonds', 0.6)
  const accent = 'wood:' + set.accent
  const shutters = 'wood:' + dice.pick('shutters', ['#325543', '#96382c', '#44645d', '#733329', '#5a6e45'])
  const plaster = 'plaster:' + (set.walls === 'mixed' ? dice.pick('lime', ['#fff8df', '#f1eadb', '#ede1c5'])
    : set.walls === 'yellow' ? '#efce8c' : set.walls === 'white' ? '#fffdf8' : set.walls)
  const shingles = 'rooftiles:' + (set.roof === 'mixed' ? dice.pick('shingles', ['#78665a', '#69554b', '#726e67']) : set.roof)
  const objects = []
  const roofs = []
  // The origin of the woodwork is at the middle of the front, just outside the house.
  function add(id, name, parts, x = mid, y = front) {
    objects.push({ id, name, type: 'custom', position: [r(x), r(y)], rotation: 0, parts })
  }
  function piece(from, x, y, rotation, options = {}) {
    objects.push({ id: from, from, type: 'custom', position: [r(x), r(y)], rotation, options: { wood: tint, ...options } })
  }

  const hall = use ? 2.55 : 0
  const door = -hall / 2
  const span = width - hall
  const w = r(mid - half + 0.12), e = r(mid + half - 0.12)
  const s = front + 0.12, n = r(front + depth - 0.12)
  const rect = (a, b) => [[a, s], [b, s], [b, n], [a, n]]
  const levels = guest ? [0.2, 3.35, 6.15] : [0.2, 3.35]

  function floor(k, elevation) {
    const shop = !k && use
    const outline = rect(w, e)
    const entry = (id, x) => ({ id, type: 'door', at: r(x), width: 1.06, height: 2.12, sill: 0, surface: accent })
    const window = (id, at, display = false) => ({
      id: id + '-' + k, type: 'window', at: r(at), width: display ? r(span * 0.245) : 1.05,
      sill: display ? 0.56 : 0.87, height: display ? 1.6 : 1.23, surface: '#fff2d6', panes: 2,
      ...(!display && { shutters }),
    })
    const street = [entry(k ? 'balcony-door-' + k : 'front-door', mid - w + (shop ? door : 0))]
    const rear = []
    if (shop) {
      street.push(entry('flats-door', e - w - hall / 2))
      rear.push(entry('yard-door', e - mid - door))
    }
    for (const sign of sides) {
      const x = shop ? door + sign * span * 0.29 : sign * width * 0.292
      street.push(window('pane' + sign, mid + x - w, !!shop))
      if (!farm) rear.push(window('back' + sign, e - mid - x))
    }
    const along = side => [0.23, 0.78].map((f, i) => window(side + i, f * (n - s)))
    const walls = [street, along('east'), rear, along('west')].map((openings, i) => ({
      id: 'wall-' + k + '-' + i, from: outline[i], to: outline[(i + 1) % 4], thickness: 0.24,
      exterior: true, surface: k ? boards : plaster, openings,
    }))
    const room = (id, outline) => ({ id, name: 'Rooms', outline, walls: 'plaster', floor: 'planks' })
    const rooms = [room('room-' + k, outline)]
    if (shop) {
      const split = r(e - hall)
      walls.push({ id: 'partition', from: [split, s], to: [split, n], thickness: 0.18, exterior: false, openings: [] })
      rooms[0] = { ...room('shop', rect(w, split)), name: 'Shop', use }
      rooms.push(room('stairs-room', rect(split, e)))
    }
    return { id: k ? 'upper-' + k : 'ground', name: k ? 'Upper floor' : 'Ground floor',
      elevation, height: k ? 2.55 : 2.9, walls, rooms }
  }

  function balcony(k) {
    const z = levels[k]
    const edge = half - 0.18
    const parts = [box(0, -0.69, z - 0.18, width, 1.38, 0.18, boards, true),
      box(0, -1.32, z + 0.94, width, 0.15, 0.09, trim, true)]
    for (const side of sides) {
      parts.push(box(side * edge, -0.77, z, 0.09, 1.1, 0.94, boards),
        box(side * edge, -0.77, z + 0.94, 0.15, 1.1, 0.09, trim, true),
        box(side * half, depth / 2, z - 0.25, 0.19, depth, 0.25, wood))
    }
    if (!diamonds) parts.push(box(0, -1.375, z + 0.12, width, 0.05, 0.065, accent))
    const bays = width > 10 ? 5 : 3
    const step = edge * 2 / bays
    for (let i = 0; i <= bays; i++) {
      const x = -edge + i * step
      parts.push(box(x, -1.32, z, 0.15, 0.15, 0.94, wood),
        box(x, -0.73, z - 0.37, 0.16, 1.46, 0.19, wood))
      if (i === bays) break
      const a = step / 2
      const holes = []
      const count = Math.floor(step / 0.3)
      for (let j = 0; j < count; j++) {
        const u = r((j + 0.5) * (step - 0.16) / count - a + 0.08)
        holes.push(diamonds ? [[u, 0.14], [u + 0.08, 0.37], [u, 0.64], [u - 0.08, 0.37]]
          : [[u - 0.06, 0.16], [u + 0.06, 0.16], [u + 0.09, 0.69], [u, 0.76], [u - 0.09, 0.69]])
      }
      parts.push({ ...board(x + a, -1.32, z + 0.07, [[-a, 0], [a, 0], [a, 0.87], [-a, 0.87]], 0.07, wood), holes })
      if (set.flowers === 'full' || (set.flowers === 'some' && i % 2 === 0)) flowerBox(parts, x + a, z, step - 0.24, i)
    }
    if (k === 1 && use) parts.push(...shopFront())
    add('gallery-' + k, 'Carved balcony', parts)
  }

  function flowerBox(parts, x, z, wide, bay) {
    parts.push(box(x, -1.51, z + 0.63, wide, 0.31, 0.23, trim, true),
      box(x, -1.54, z + 0.86, wide, 0.35, 0.13, '#405622'))
    const n = Math.round(wide / 0.24)
    for (let i = 0; i < n; i++) {
      const u = x + wide * ((i + 0.5) / n - 0.5)
      const key = z + '-' + bay + '-' + i
      const high = dice.between('head' + key, 0.73, 1.09)
      const color = dice.pick('bloom' + key, ['#cc1531', '#ed3124', '#fff4da', '#de3546'])
      const cluster = (y, height, surface) => ({
        shape: 'hull', surface, at: [u, y, z + height].map(r),
        points: [[-0.17, 0, 0], [0.14, 0, 0.09], [0.07, -0.13, 0], [0, 0.18, 0],
          [-0.08, -0.06, 0.13], [0, 0, -0.15], [-0.09, -0.09, -0.07]],
      })
      parts.push(cluster(-1.68, high, '#476628'), cluster(-1.79, high + 0.05, color))
    }
  }

  function gable() {
    const reach = half + 1.14
    const ridge = top + half * slope
    const foot = ridge - reach * slope
    const parts = []
    for (const y of [0.06, length - 0.06]) {
      parts.push(board(0, y, top, [[-half, -0.25], [half, -0.25], [0, half * slope]], 0.12, boards),
        box(0, y, top - 0.24, width + 0.32, 0.34, 0.24, wood))
    }
    for (const y of [-1.96, length + 1.19]) {
      parts.push(board(0, y, 0, [[-reach, foot - 0.14], [0, ridge - 0.14], [reach, foot - 0.14],
        [reach, foot + 0.18], [0, ridge + 0.18], [-reach, foot + 0.18]], 0.1, wood))
    }
    for (const f of [-1, -0.5, 0, 0.5, 1]) {
      const x = f * (half - 0.11)
      const high = ridge - Math.abs(x) * slope
      parts.push(box(x, -0.97, high - 0.22, 0.21, 1.96, 0.25, wood),
        board(x, 0, high - 0.22, [[0, 0], [-1.81, 0], [-1.72, -0.15], [-1.37, -0.16], [-1.28, -0.29],
          [-0.91, -0.3], [-0.45, -0.6], [-0.34, -0.89], [-0.18, -0.92], [-0.13, -1.16], [0, -1.22]], 0.16, trim, 90))
    }
    if (dice.chance('stones', 0.42)) ballast(parts, ridge)
    for (const sign of sides) {
      parts.push(board(0, -0.91, 0, [[0, ridge], [sign * reach, foot], [sign * reach, foot - 0.055], [0, ridge - 0.055]], 1.98, wood))
      const x = sign * 0.59
      parts.push(box(x, -0.05, top + 0.07, 0.57, 0.11, 0.63, trim),
        box(x, -0.113, top + 0.13, 0.44, 0.02, 0.51, '#263033'),
        box(x, -0.14, top + 0.13, 0.045, 0.04, 0.51, trim))
      for (const f of [0, 0.39, 0.61, 1])
        parts.push(board(sign * half, 0.16 + f * (depth - 0.32), top - 0.08, [[0, 0], [sign, -slope],
          [sign, -slope - 0.16], [sign * 0.62, -slope - 0.18], [sign * 0.19, -0.76], [0, -0.91]], 0.16, wood))
    }
    parts.push(box(0, -0.14, top, 2, 0.24, 0.08, trim, true))
    // The ends of the squared beams alternate at the corners.
    for (const z of levels.slice(1)) for (const side of sides) for (const end of farm ? [0] : [0, depth]) {
      const x = side * (half - 0.12)
      const count = 5
      parts.push({ ...box(x, end, z + 0.13, 0.2, 0.43, 0.21, trim), repeat: { count, step: [0, 0, 0.45] } },
        { ...box(side * half, end ? end - 0.12 : 0.12, z + 0.34, 0.4, 0.21, 0.24, wood),
          repeat: { count, step: [0, 0, 0.45] } })
    }
    add('gable', 'Gable and carved brackets', parts)
    roofs.push({ id: 'roof', type: 'gable', ridge: 'y', eaves: top, pitch, overhang: 1.14, thickness: 0.18,
      rect: [mid - half, front - 0.77, mid + half, front + length].map(r), surface: shingles,
      items: [{ id: 'chimney', type: 'chimney', position: [r(mid + 1.35), r(front + depth * 0.64)],
        size: [0.72, 0.64], surface: plaster }] })
  }

  // Painted guild marks flank the lettering, where they can be seen from along the street.
  function shopFront() {
    const [paint, mark] = trades[use]
    const panel = 'wood:' + paint
    const gold = '#ffdfa0'
    const a = span * 0.41
    const parts = [box(door, -1.45, 2.39, 2 * a, 0.14, 0.78, panel),
      { shape: 'text', text: use.toUpperCase(), font: 'serif', surface: '#fff1cb',
        at: [door, -1.54, 2.43], size: [r(Math.min(a * 2 - 1.6, use.length * 0.45)), 0.012, 0.66] }]
    for (const z of [2.42, 3.105]) parts.push(box(door, -1.53, z, 2 * a, 0.018, 0.022, gold))
    for (const side of sides) {
      parts.push(board(door + side * (a - 0.39), -1.54, 2.765,
        mark.map(([x, y]) => [x * 0.045, y * 0.045]), 0.025, gold))
      const x = door + side * span * 0.29
      parts.push(box(x, -0.12, 0.65, span * 0.245 + 0.3, 0.26, 0.11, panel, true))
      for (const sign of sides) parts.push(box(x + sign * (span * 0.1225 + 0.06), -0.05, 0.76, 0.12, 0.1, 1.6, panel))
    }
    if (use === 'tavern') piece('barrel', mid - half + 0.63, front - 0.65, 0)
    return parts
  }

  function ballast(parts, ridge) {
    const raise = 0.18 / Math.cos(pitch * Math.PI / 180)
    for (const side of sides) for (const f of [0.46, 0.89]) {
      const x = side * half * f
      const high = ridge - Math.abs(x) * slope + raise
      parts.push({ ...box(x, length / 2 - 0.3, high - 0.01, 0.15, length + 1.85, 0.09, wood), rotate: [0, side * pitch, 0] })
      const count = Math.ceil(length / 2.3)
      for (let i = 0; i <= count; i++) {
        const key = side + '/' + f + '/' + i
        const y = i * (length + 0.95) / count - 0.8 + dice.between('stone' + key, -0.21, 0.21)
        const h = dice.between('high' + key, 0.13, 0.2)
        parts.push({ shape: 'hull', at: [x, y, high + 0.07].map(r), rotate: [0, side * pitch, 0],
          surface: dice.pick('rock' + key, ['#a69b88', '#878483', '#afa899']),
          points: [[-0.18, -0.21, 0], [0.23, -0.17, 0], [0.14, 0.27, 0], [-0.23, 0.12, 0],
            [-0.16, -0.11, 0.09], [0.12, -0.09, h], [0.04, 0.2, 0.12]] })
      }
    }
  }

  // The byre shares the ridge. Smaller farms keep hay clear of the damp on broad capstones.
  function barn(attached) {
    const d = attached ? length - depth : 3.5
    const a = attached ? half : 2.35
    const eaves = attached ? top : 3.45
    const base = attached ? 0.15 : 0.9
    const x = attached ? mid : mid - half + 2.5
    const y = attached ? front + depth : deep - d - 0.7
    const wall = attached ? eaves - 0.25 : eaves
    const parts = [box(0, d / 2, base, 2 * a, d, wall - base, boards)]
    if (attached) parts.push(box(0, d / 2, 0, 2 * a, d, base, 'stone'))
    else {
      for (const i of sides) for (const j of sides) {
        const u = i * (a - 0.51), v = d / 2 + j * (d / 2 - 0.5)
        parts.push({ ...box(u, v, 0, 0.51, 0.51, 0.73, 'stone'), top: 0.71 },
          box(u, v, 0.73, 0.83, 0.83, 0.17, 'stone'))
      }
      for (const v of [0.09, d - 0.09]) parts.push(board(0, v, eaves, [[-a, 0], [a, 0], [0, a * slope]], 0.18, boards))
      roofs.push({ id: 'hay-roof', type: 'gable', ridge: 'y', rect: [x - a, y, x + a, y + d].map(r),
        eaves, pitch, overhang: 0.61, thickness: 0.16, surface: shingles, items: [] })
    }
    for (const side of sides) {
      for (let i = 0; i < 6; i++)
        parts.push(box(side * a, (i + 0.5) * d / 6, base, 0.13, 0.12, wall - base, wood))
      if (attached) parts.push(box(side * a, (d - 0.23) / 2, wall, 0.19, d - 0.23, 0.25, wood))
      for (const z of [base + 0.24, eaves - 0.66])
        parts.push(box(side * a, d / 2, z, 0.16, d, 0.14, wood))
    }
    const face = attached ? d : 0
    const out = attached ? 1 : -1
    const leaf = attached ? 1.53 : 0.85
    const h = attached ? 3.25 : 1.92
    for (const side of sides) {
      parts.push(box(side * leaf / 2, face + out * 0.05, base, leaf - 0.026, 0.1, h, trim),
        board(0, face + out * 0.135, base, [[0, 0.18], [side * leaf, h - 0.36], [side * leaf, h - 0.15], [0, 0.39]], 0.07, wood))
      for (const z of [base + 0.16, base + h - 0.26])
        parts.push(box(side * leaf / 2, face + out * 0.135, z, leaf - 0.026, 0.07, 0.13, wood))
    }
    add('barn', attached ? 'Byre and hayloft' : 'Hay barn', parts, x, y)
  }

  const floors = levels.map((z, k) => floor(k, z))
  gable()
  if (farm || (!use && !guest && deep - front - depth >= 6.5 && dice.chance('hay', 0.56))) barn(farm)
  for (let k = 1; k < levels.length; k++) balcony(k)
  if (!use && dice.chance('sledge', 0.52)) piece('sledge', mid - half + 1.45, front - 0.46, 90, { wood: set.wood, accent: set.accent })
  piece('firewood', mid + half + 0.39, front + depth / 2, 90)
  return {
    version: 1, name: guest ? 'Guest house' : farm ? 'Farmhouse' : 'Chalet', materials: {}, floors, roofs, objects,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
