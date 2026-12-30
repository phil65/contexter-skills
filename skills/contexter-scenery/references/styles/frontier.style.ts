import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'A Western gold rush town in America around 1880, with painted false fronts, a saloon and wooden boardwalks in the desert',
  roles: ['house', 'shop', 'inn'],
  tags: ['american', 'victorian', 'desert', 'wood', 'rustic'],
} as const

export const room = { wide: [8.6, 11.4], deep: 16 }
export const ground = 'desert'
export const outside = 'none'
export const hears = ['use']

export const options = {
  condition: {
    type: 'string', enum: ['kept', 'weathered', 'abandoned'], default: 'weathered',
    description: 'Fresh paint, sun-bleached timber, or a ghost town with boarded windows and gaps in the walk',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'yellow', 'bare'] }, { format: 'color' }], default: 'mixed',
    description: 'Sawn boards on the walls and false fronts',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: '#b38a5e',
    description: 'Posts, boardwalk and hitching rails',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: '#cf8a3c',
    description: 'Paint on the doors and stripes around the sign',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Shingles behind the false fronts',
  },
} as const

const signs = {
  cafe: 'COFFEE', tavern: 'SALOON', bakery: 'BAKERY', grocery: 'GENERAL STORE', bookshop: 'BOOKS',
  florist: 'FLOWERS', records: 'RECORDS', hardware: 'HARDWARE', lamps: 'LAMPS', barber: 'BARBER',
  laundry: 'LAUNDRY', pharmacy: 'DRUGS', tailor: 'TAILOR', gallery: 'GALLERY', workshop: 'BLACKSMITH',
}
const colors = {
  kept: ['#9e4131', '#407069', '#d2a054', '#e3c696', '#58768a'],
  weathered: ['#945444', '#65817b', '#c39861', '#b58359', '#997053', '#aa9475'],
  abandoned: ['#897766', '#947b65', '#a29980', '#766960', '#877264'],
}
const r = (x: number) => Math.round(x * 1000) / 1000
const own = (s: string) => s.startsWith('#') ? s : ''
const box = (x, y, z, w, d, h, surface, rest = false) => ({
  shape: 'box', at: [x, y, z].map(r), size: [w, d, h].map(r), surface, ...(rest && { rest }),
})
const cut = (y, outline, surface) => ({
  shape: 'outline', at: [0, r(y), 0], thick: 0.1, outline: outline.map(p => p.map(r)), surface,
})

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const { wide, central } = plot
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  // Where no trades were asked for, only the fronts tell of them.
  const hotel = !plot.use && plot.id === 'square-1'
  const busy = Math.max(0, Math.min(1, central * 1.4 - 0.24))
  const store = !!use || hotel || (!plot.use && dice.chance('front', busy))
  const oldSigns = ['BANK', 'ASSAY OFFICE', 'SALOON', 'FEED', 'HOTEL', 'SHERIFF', 'DRY GOODS']
  const title = use ? signs[use] : hotel ? 'HOTEL' : dice.pick('sign', oldSigns)
  const saloon = store && title === 'SALOON'
  const width = r(store ? Math.min(11, wide - 0.8) : Math.min(wide - 1, dice.between('width', 7.4, 8.3)))
  const tall = store && (title === 'HOTEL' || (width >= 8.3 && dice.chance('up', saloon ? 0.86 : 0.38)))
  const balcony = tall && (title === 'HOTEL' || saloon || dice.chance('balcony', 0.65))
  const gone = set.condition === 'abandoned'
  const timber = own(set.wood) || dice.pick('posts', gone ? ['#786854', '#706256'] : ['#865735', '#95683e', '#72472d'])
  const wood = 'wood:' + timber
  const paint = own(set.walls) || (set.walls === 'yellow' ? '#d3a349'
    : set.walls === 'bare' ? timber : dice.pick('boards', colors[set.condition]))
  const boards = 'planks:' + paint
  const trim = gone ? '#b1a28a' : dice.pick('trim', ['#f1deb2', '#f7e6c6', '#462e23'])
  const light = dice.chance('light', 0.34)
  const ink = light ? (gone ? '#615347' : '#42271c') : gone ? '#c1af90' : '#fff1c8'
  const dark = dice.pick('signboard', gone ? ['#716354', '#665a51'] : ['#642b22', '#273c3c', '#362820', '#293641'])
  const accent = 'wood:' + (own(set.accent) || dark)
  const panel = light ? (gone ? '#aa987a' : '#edd4a1') : 'wood:' + dark
  const roof = 'rooftiles:' + (own(set.roof) || dice.pick('shingles', ['#715748', '#665950', '#75665a']))

  const mid = wide / 2
  const half = width / 2
  const front = store ? 3 : 3.8
  const back = r(front + (store ? 10.6 : 9.6))
  const top = tall ? 6.35 : 3.35
  const parts = []
  const objects = []
  function add(id, name, parts) {
    objects.push({ id, name, type: 'custom', position: [r(mid), r(front - 0.01)], rotation: 0, parts })
  }
  // Coordinates on the front are measured from the middle. Only a shop with a home above needs a second door.
  const hall = use && tall ? 2.55 : 0
  const door = -hall / 2
  const w = r(mid - half + 0.12), e = r(mid + half - 0.12)
  const s = r(front + 0.12), n = r(back - 0.12)
  const split = r(e - hall)
  const rectangle = (a, b) => [[a, s], [b, s], [b, n], [a, n]]

  function floor(k) {
    const outline = rectangle(w, e)
    const span = k ? width : width - hall
    const centre = k ? 0 : door
    const shop = store && !k
    const level = k ? 3.35 : 0.2
    const pane = shop ? r(span * 0.25) : 1.15
    const sill = shop ? 0.54 : 0.81
    const h = shop ? 1.73 : 1.42
    const entry = (id, x, width = 1.05) => ({
      id, type: 'door', at: r(x), width, height: 2.25, sill: 0, surface: accent,
    })
    const window = (id, x, width = 1.12, height = 1.4, base = 0.83) => ({
      id: id + '-' + k, type: 'window', at: r(x), width, height, sill: base, surface: trim, panes: 2,
    })
    const wall = (i, openings) => ({
      id: 'wall-' + k + '-' + i, from: outline[i], to: outline[(i + 1) % 4], thickness: 0.24, exterior: true,
      surface: boards, openings,
    })
    const middle = mid + centre - w
    const street = k && !balcony ? [window('middle', middle)] : [
      { ...entry(k ? 'balcony-door' : 'front-door', middle, shop && saloon ? 1.45 : 1.1), ...(shop && saloon && { open: true }) },
    ]
    if (!k && hall) street.push(entry('flats-door', e - w - hall / 2))
    const rear = []
    if (!k && use) rear.push(entry('yard-door', e - mid - centre))
    for (const side of [-1, 1]) {
      const x = centre + side * span * 0.285
      street.push(window('pane' + side, mid + x - w, pane, h, sill))
      rear.push(window('rear' + side, e - mid - x))
      parts.push(box(x, -0.07, level + sill - 0.1, pane + 0.3, 0.19, 0.1, trim, true),
        box(x, -0.06, level + sill + h, pane + 0.3, 0.15, 0.13, trim))
      if (gone) boarded(x, level + sill, pane, h, side)
    }
    const sideWindows = side => [0.24, 0.73].map((t, i) => window(side + i, t * (n - s)))
    const walls = [wall(0, street), wall(1, sideWindows('right')), wall(2, rear), wall(3, sideWindows('left'))]
    const room = (id, outline) => ({ id, outline, name: 'Rooms', floor: 'planks', walls: 'plaster' })
    const rooms = [room('room-' + k, outline)]
    if (!k && use) {
      rooms[0] = { ...room('shop', rectangle(w, split)), name: 'Shop', use }
      if (hall) {
        walls.push({ id: 'partition', from: [split, s], to: [split, n], thickness: 0.18, exterior: false, openings: [] })
        rooms.push(room('stairs-room', rectangle(split, e)))
      }
    }
    return { id: k ? 'upper' : 'ground', name: k ? 'Upper floor' : 'Ground floor', elevation: level, height: k ? 2.75 : 2.9, walls, rooms }
  }

  function boarded(x, z, span, h, side) {
    for (const i of [0, 1]) {
      const lean = dice.between('lean' + x + z + i, -0.2, 0.2)
      const a = x - span / 2 - 0.12, b = x + span / 2 + 0.12
      const base = z + h * (0.25 + 0.39 * i)
      parts.push(cut(-0.15, [[a, base], [b, base + lean], [b, base + lean + 0.2], [a, base + 0.2]], wood))
    }
    if (side < 0) parts.push({ ...box(x - span / 2 - 0.32, -0.09, z - 0.19, 0.36, 0.08, h, accent), rotate: [0, 9, 0] })
  }

  const floors = tall ? [floor(0), floor(1)] : [floor(0)]
  const pitch = store ? 15 : 30
  const rise = r(half * Math.tan(pitch * Math.PI / 180))
  for (const y of [0.06, back - front - 0.04])
    parts.push(cut(y, [[-half, top - 0.25], [half, top - 0.25], [0, top + rise]], boards))
  for (const side of [-1, 1])
    parts.push(box(side * (half - 0.09), -0.04, 0, 0.18, 0.13, top, trim))

  function falseFront() {
    const shape = title === 'HOTEL' ? 'steps' : dice.pick('outline', ['steps', 'peak', 'flat'])
    const z = top + 1.32
    const cap = (width, height) => parts.push(box(0, -0.14, height, width + 0.16, 0.39, 0.13, trim, true))
    parts.push(box(0, -0.09, top - 0.29, width, 0.22, 1.65, boards))
    cap(width, z)
    for (const height of [top - 0.06, top + 1.13])
      parts.push(box(0, -0.255, height, width - 0.67, 0.018, 0.035, own(set.accent) || ink))
    if (shape === 'steps') {
      for (const i of [0, 1]) {
        const span = width * (0.71 - 0.26 * i)
        parts.push(box(0, -0.09, z + 0.13 + i * 0.36, span, 0.21, 0.28, boards))
        cap(span, z + 0.36 + i * 0.36)
      }
    } else if (shape === 'peak') {
      const a = half * 0.84
      parts.push(cut(-0.1, [[-a, z + 0.1], [a, z + 0.1], [0, z + 0.89]], boards),
        cut(-0.18, [[-a, z + 0.1], [0, z + 0.89], [a, z + 0.1], [a, z + 0.24], [0, z + 1.03], [-a, z + 0.24]], trim))
    }
    parts.push(box(0, -0.21, top - 0.09, width - 0.58, 0.08, 1.29, panel),
      { shape: 'text', text: title, font: 'serif', at: [0, -0.27, r(top + 0.04)], size: [r(width - (title.length < 9 ? 2.45 : 1.13)), 0.015, 1.01], surface: ink })
    for (const side of [-1, 1]) {
      if (title.length < 9) {
        const x = side * (half - 0.88)
        const y = top + 0.54
        parts.push(cut(-0.23, [[x - 0.24, y], [x, y - 0.32], [x + 0.24, y], [x, y + 0.32]], ink))
      }
      parts.push(box(side * (half - 0.18), -0.2, top - 0.29, 0.2, 0.19, 1.68, trim))
    }
  }

  function porch() {
    const edge = store ? wide / 2 : 1.77
    const depth = store ? 2.1 : 1.56
    const count = Math.ceil(edge * 2 / 0.29)
    const step = edge * 2 / count
    // The gap is between posts, on the side away from the door to the flats.
    const missing = gone ? dice.whole('gap', 2, Math.floor(count / 6)) : -1
    for (let i = 0; i < count; i++) if (i !== missing)
      parts.push(box(-edge + step * (i + 0.5), -depth / 2, 0.1, step - 0.012, depth, 0.1, wood, true))
    for (const y of [-0.12, -depth + 0.12]) parts.push(box(0, y, 0, 2 * edge, 0.18, 0.1, wood))
    const high = balcony ? 3.35 : store ? 2.96 : 2.82
    const posts = store ? [-edge + 0.17, door - 1.05, door + 1.05, edge - 0.17] : [-1.52, 1.52]
    for (const x of posts) {
      parts.push(box(x, 0.16 - depth, 0.2, 0.16, 0.16, high - 0.4, wood),
        box(x, 0.16 - depth, 0.2, 0.23, 0.23, 0.42, trim))
      for (const side of [-1, 1]) if (Math.abs(x + side * 0.55) < edge)
        parts.push(cut(0.16 - depth, [[x, high - 0.93], [x, high - 0.74], [x + side * 0.49, high - 0.3], [x + side * 0.68, high - 0.3]], wood))
    }
    parts.push(box(0, 0.16 - depth, high - 0.32, 2 * edge, 0.19, 0.18, wood),
      box(0, -depth / 2 - 0.055, high - 0.16, 2 * edge, depth + 0.11, 0.16, balcony ? boards : wood, true),
      box(0, -depth - 0.1, high - 0.18, 2 * edge, 0.1, 0.2, trim))
    if (balcony) {
      const rail = edge - 0.17
      for (const side of [-1, 1]) {
        for (const z of [high + 0.12, high + 0.94]) parts.push(box(side * rail, -1, z, 0.12, 1.9, 0.09, trim, true))
        for (let i = 1; i < 9; i++) parts.push(box(side * rail, -0.22 * i, high, 0.07, 0.07, 1, wood))
      }
      for (const z of [high + 0.12, high + 0.94]) parts.push(box(0, -1.94, z, 2 * rail, 0.12, 0.09, trim, true))
      const n = Math.round(2 * rail / 0.24)
      for (let i = 0; i <= n; i++) parts.push(box(rail * (2 * i / n - 1), -1.94, high, 0.07, 0.07, 1, wood))
    }
  }

  // The storm door stands open inside. Leave a way between the two leaves even at rest.
  function batwings() {
    const leaves = []
    for (const side of [-1, 1]) {
      const x = r(door + 0.74 * side)
      const joint = { name: side < 0 ? 'left door' : 'right door', at: [x, -0.12, 0], turn: side * 36 }
      const rotate = side * 68
      const leaf = cut(-0.12, [[0, 0.76], [-side * 0.69, 0.85], [-side * 0.69, 1.9], [-side * 0.36, 1.86], [0, 1.58]], wood)
      leaves.push({ ...leaf, at: [x, -0.12, 0], rotate, joint })
      for (const z of [0.96, 1.49]) {
        leaves.push({ ...box(x - side * 0.07, -0.46, z, 0.64, 0.06, 0.09, accent), rotate, joint })
        leaves.push(box(x, -0.07, z, 0.09, 0.14, 0.09, '#342923'))
      }
    }
    add('batwings', 'Swinging saloon doors', leaves)
  }

  function barberPole() {
    const x = door + 1.05
    for (const z of [1.32, 2.34]) parts.push(box(x, -2.13, z, 0.22, 0.43, 0.1, accent))
    parts.push({ shape: 'cylinder', size: [0.17, 0.17, 0.92], at: [x, -2.24, 1.42], surface: '#fff3d4' })
    for (let i = 0; i < 5; i++)
      parts.push({ ...box(x, -2.24, 1.51 + i * 0.175, 0.18, 0.18, 0.075, '#b43c28'), shape: 'cylinder', rotate: [0, -25, 0] })
  }

  porch()
  if (store) falseFront()
  if (saloon) batwings()
  if (use === 'barber') barberPole()
  add('porch', 'Street front and porch', parts)
  function piece(from, x, options = {}) {
    objects.push({ id: from, from, type: 'custom', options: { wood: timber, ...options }, position: [r(mid + x), 0.43], rotation: 0 })
  }
  if (store) {
    if (saloon || dice.chance('rail', 0.53)) piece('hitchingrail', hall ? 1.03 : 2.04)
    if (saloon || dice.chance('water', 0.22)) piece('trough', -wide / 2 + 1.12, { full: !gone })
    else if (dice.chance('barrel', 0.6)) piece('barrel', -wide / 2 + 0.68)
  }
  return {
    version: 1, name: store ? title : 'Board house', materials: {}, floors, objects,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'sand', plot: [0, 0, wide, plot.deep], zones: [] },
    roofs: [{
      id: 'roof', type: 'gable', rect: [mid - half, front, mid + half, back].map(r), ridge: 'y', eaves: top, pitch,
      overhang: store ? 0.24 : 0.4, thickness: 0.14, surface: roof,
      items: [{ id: 'chimney', type: 'chimney', position: [r(mid + 1), r(back - 2)], size: [0.45, 0.45], surface: 'brick:#864d39' }],
    }],
  } as House
}
