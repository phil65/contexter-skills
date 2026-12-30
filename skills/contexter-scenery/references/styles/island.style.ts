import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'White villages of the Cyclades on Greek islands above the Aegean, with blue shutters, flat roofs, outside stairs and bougainvillea',
  roles: ['house', 'townhouse', 'shop', 'inn'],
  tags: ['mediterranean', 'coast', 'village', 'stone'],
} as const

export const room = { wide: [8.6, 11.4], deep: 13.6 }
export const ground = 'beach'
export const outside = { gardens: 'open', fields: false, signposts: false, avenue: 'none', stalls: 0 }
export const hears = ['use']

export const options = {
  paint: {
    type: 'string', anyOf: [{ enum: ['blue', 'green', 'mixed'] }, { format: 'color' }], default: 'blue', look: 'accent',
    description: 'Paint on doors, shutters, railings and café chairs',
  },
  flowers: {
    type: 'string', enum: ['none', 'scattered', 'lush'], default: 'scattered',
    description: 'How much bougainvillea climbs the walls and trails over the pergolas',
  },
  roofs: {
    type: 'string', enum: ['flat', 'mixed', 'vaulted'], default: 'mixed',
    description: 'Flat roofs throughout, an occasional barrel vault, or a vault on every house',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Limewash, usually white with a little variation from house to house',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Wash on the roof and vault, otherwise the same as the walls',
  },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Timber under the cane and on the tables' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const box = (x, y, z, w, d, h, surface, more = {}) => ({
  shape: 'box', at: [x, y, z].map(r), size: [w, d, h].map(r), surface, ...more,
})
const ledge = { rest: true, round: 0.065 }
const blue = ['#155faa', '#124793', '#236fbd', '#1665a0']
const green = ['#30837d', '#2c6667', '#467b61']
const paints = { blue, green, mixed: [...blue, ...green, '#944439', '#64a2b9'] }
const signs = {
  cafe: 'CAFE', tavern: 'TAVERN', grocery: 'GROCER', bakery: 'BAKERY', florist: 'FLOWERS', bookshop: 'BOOKS',
  records: 'RECORDS', lamps: 'LAMPS', hardware: 'HARDWARE', pharmacy: 'PHARMACY', gallery: 'GALLERY',
  barber: 'BARBER', tailor: 'TAILOR', laundry: 'LAUNDRY', workshop: 'WORKSHOP',
}

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  const { wide, deep, slope } = plot
  if (wide < 8.6 || deep < 12)
    return { at: wide < 8.6 ? 'plot.wide' : 'plot.deep', refuse: 'allow 8.6 × 12 m for the steps or the tables and a house behind them' }
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const dining = use === 'cafe' || use === 'tavern'
  const wash = set.walls === 'mixed' ? dice.pick('wash', ['#fffdf7', '#f4f4ef', '#fffefa', '#f7fbff'])
    : set.walls === 'white' ? '#ffffff' : set.walls === 'yellow' ? '#f6dfaa' : set.walls
  const wall = 'plaster:' + wash
  const roof = set.roof === 'mixed' ? wall : set.roof
  const paint = set.paint.startsWith('#') ? set.paint : dice.pick('paint', paints[set.paint])
  const joinery = 'wood:' + paint
  const wood = 'wood:' + set.wood
  const lush = set.flowers === 'lush'
  const flowers = lush || (set.flowers === 'scattered' && dice.chance('flowers', 0.64))
  const bloom = dice.pick('bloom', ['#d61b76', '#ba1363', '#d03a5b', '#a82587'])
  const vault = set.roofs === 'vaulted' || (set.roofs === 'mixed' && dice.chance('vault', 0.23))

  // From the middle of the street front, x to the right, y into the house. The high cube backs into the hill.
  const mid = wide / 2
  const hand = Math.abs(slope.left - slope.right) > 0.3 ? (slope.left > slope.right ? 1 : -1) : dice.pick('hand', [-1, 1])
  const half = r(Math.min(wide, 11.4) / 2 - (plot.row ? 0.04 : 0.23))
  const tall = !use && (plot.alone || plot.at === 'square' || dice.chance('upstairs', 0.77))
  const steps = tall && dice.chance('stairs', 0.8)
  const front = dining ? 3.1 : use ? 1.95 : steps ? 1.45 : 0.93
  const length = r(Math.min(deep - front - 0.55, use ? 9.9 : dice.between('depth', 9.1, 10.7)))
  const up = use ? 3.54 : r(dice.between('rise', 3.07, 3.35))
  const point = (x, y) => [r(mid + x), r(front + y)]
  const floors = [], roofs = [], objects = []
  function add(id, name, parts) {
    objects.push({ id, name, type: 'custom', position: point(0, 0), rotation: 0, parts })
  }
  function piece(id, from, x, y, options = {}, rotation = 0) {
    objects.push({ id, from, type: 'custom', position: point(x, y), rotation, options })
  }

  // The roof of the lower room stops at the walls upstairs, leaving the stairwell clear.
  function slab(id, l, f, a, b, z) {
    roofs.push({ id, type: 'flat', rect: [...point(l, f), ...point(a, b)], eaves: r(z - 0.23),
      pitch: 0, thickness: 0.23, overhang: 0, surface: roof, items: [] })
  }
  function cube(id, name, left, right, y, z, top, door, trade = undefined) {
    const w = left + 0.17, e = right - 0.17, s = y + 0.17, n = length - 0.17
    const outline = [point(w, s), point(e, s), point(e, n), point(w, n)]
    const walls = outline.map((from, i) => ({ id: id + '-' + i, from, to: outline[(i + 1) % 4],
      surface: wall, thickness: 0.34, exterior: true, openings: [] }))
    const entry = (id, at, width, arch) => ({
      type: 'door', id, at: r(at), width, height: arch ? 2.26 : 2.05, sill: 0, surface: joinery, ...(arch && { arch }),
    })
    const window = (i, at, display = false) => walls[i].openings.push({
      type: 'window', id: id + '-pane-' + i + '-' + walls[i].openings.length, at: r(at), surface: joinery,
      panes: 2, ...(display ? { width: 1.86, height: 1.68, arch: 0.44, sill: 0.66 }
        : { width: 0.72, height: 0.93, sill: 1.01, shutters: joinery }),
    })
    walls[0].openings.push(entry(id === 'ground' ? 'front-door' : 'terrace-door', door - w,
      trade ? (trade === 'gallery' ? 1.02 : 1.35) : 1, trade ? 0.5 : dice.chance(id + '-arch', 0.5) ? 0.32 : 0))
    if (trade) walls[2].openings.push(entry('yard-door', e, 1, 0))
    for (const sign of [-1, 1]) {
      const x = (w + e) / 2 + sign * (e - w) * 0.31
      if (trade || ((!steps || id !== 'ground') && Math.abs(door - x) > 1.48)) window(0, x - w, !!trade)
      window(2, e - x)
    }
    for (const i of [1, 3]) {
      const side = i === 1 ? 'right' : 'left'
      if (plot.free[side] < 0.8 && (i === 1 ? right === half : left === -half)) continue
      for (const t of [0.24, 0.76]) window(i, (n - s) * t)
    }
    floors.push({ id, name, elevation: z, height: r(top - z - 0.23), walls, rooms: [
      { id: id + '-room', name, outline, walls: 'plaster', floor: 'tiles:#d0c8b7', ...(trade && { use: trade }) },
    ] })
  }

  function pergola(x, y, z, width, depth) {
    const beams = []
    const h = z + (z ? 2.46 : 2.61)
    for (const side of [-1, 1]) {
      const u = x + side * (width / 2 - 0.15)
      beams.push(box(u, y - depth + 0.14, z, 0.12, 0.12, h - z, wood, { round: 0.015 }),
        box(u, y - depth / 2, h, 0.14, depth, 0.14, wood, { rest: true }))
    }
    for (const v of [y - 0.08, y - depth + 0.14])
      beams.push(box(x, v, h - 0.15, width, 0.16, 0.15, wood, { rest: true }))
    const count = Math.ceil(width / 0.81)
    beams.push(box(x - width / 2 + 0.1, y - depth / 2 - 0.055, h, 0.085, depth + 0.11, 0.14, wood,
      { repeat: { count: count + 1, step: [r((width - 0.2) / count), 0, 0] }, rest: true }),
      box(x, y - depth + 0.04, h + 0.14, width, 0.09, 0.043, '#d6b479',
        { repeat: { count: Math.ceil(depth / 0.12), step: [0, 0.12, 0] }, rest: true }))
    return beams
  }

  const run = 4.18
  const start = hand * (half - 0.08)
  const gap = start - hand * (run + 0.6)
  function stair() {
    const n = Math.round(up / 0.19)
    const x = i => r(start - hand * run * i / n)
    const end = r(gap - hand * 0.6)
    const line = [[x(0), 0]]
    for (let i = 0; i < n; i++) {
      const z = r(up * (i + 1) / n)
      line.push([x(i), z], [i === n - 1 ? end : x(i + 1), z])
    }
    line.push([end, 0])
    const parts = [{ shape: 'outline', outline: line, thick: 1.04, at: [0, -0.52, 0], surface: wall, rest: true }]
    const path = [[x(0), -0.96, 0.94], [x(n), -0.96, r(up + 0.85)], [end, -0.96, r(up + 0.85)], [end, 0, r(up + 0.85)]]
    parts.push({ shape: 'tube', path, thick: 0.065, surface: joinery, sharp: true })
    for (let i = 0; i < n; i += 3)
      parts.push(box(x(i + 0.5), -0.96, up * (i + 1) / n, 0.055, 0.055, 0.85, joinery))
    for (const y of [-0.96, -0.05]) parts.push(box(end, y, up, 0.065, 0.065, 0.85, joinery))
    add('outside-stairs', 'Steps to the terrace', parts)
  }

  const inset = tall ? r(dice.between('terrace', 2.42, 3.36)) : 0
  const strip = tall ? r(dice.between('side', 1.05, 2.2)) : 0
  const left = -half + (hand < 0 ? strip : 0)
  const right = half - (hand > 0 ? strip : 0)
  const top = tall ? r(up + dice.between('upper', 2.81, 3.12)) : up
  const door = steps ? -hand * (half - 1.6) : 0
  cube('ground', 'Ground floor', -half, half, 0, 0.17, up, door, use)
  if (tall) {
    cube('upper', 'Upper floor', left, right, inset, up, top, -hand * 0.64)
    slab('terrace', -half, 0, half, inset, up)
    slab('side', hand > 0 ? right : -half, inset, hand > 0 ? half : left, length, up)
    const rim = []
    for (const side of [-1, 1]) {
      const d = hand === side ? length : inset
      rim.push(box(side * (half - 0.11), d / 2, up - 0.23, 0.25, d, 0.93, wall, ledge))
      const end = gap + side * 0.59
      if (steps) rim.push(box((end + side * half) / 2, 0.1, up - 0.23, half - side * end, 0.26, 0.93, wall, ledge))
    }
    if (!steps) rim.push(box(0, 0.1, up - 0.23, 2 * half, 0.26, 0.93, wall, ledge))
    rim.push(box(hand * (half - strip / 2), length - 0.11, up - 0.23, strip, 0.25, 0.93, wall, ledge))
    add('parapet', 'Terrace wall', rim)
    if (steps) stair()
    if (dice.chance('shade', 0.68)) add('pergola', 'Cane shade', pergola(-hand * 0.65, inset, up, 5.34, inset - 0.42))
  }
  slab('roof', left, inset, right, length, top)
  const width = right - left, depth = length - inset
  const cx = (left + right) / 2, cy = inset + depth / 2
  const edge = []
  for (const side of [-1, 1]) {
    edge.push(box(cx, cy + side * (depth / 2 - 0.1), top - 0.23, width + 0.07, 0.27, 0.54, wall, ledge),
      box(cx + side * (width / 2 - 0.1), cy, top - 0.23, 0.27, depth, 0.54, wall, ledge))
  }
  if (vault) edge.push(
    { ...box(cx - hand * 0.7, cy, top, width - 2, depth - 0.08, 1.39, roof), shape: 'roof', ridge: 'y', form: 'barrel' },
  )
  add('coping', vault ? 'Barrel vault and rim' : 'Rounded limewash', edge)
  const chimney = dice.between('chimney', 1.06, 1.54)
  add('chimney', 'Round flue with a rain cap', [
    { shape: 'turned', at: [r(cx + hand * (width / 2 - 0.69)), r(length - 1.23), top], size: [0.61, 0.61, r(chimney)],
      profile: [[1, 0], [1, 0.17], [0.74, 0.25], [0.6, 0.74], [0.8, 0.79], [0.8, 0.83], [0.57, 0.83], [0.57, 0.94], [0.84, 0.94], [0.84, 1], [0, 1]], surface: wall },
  ])
  function shop() {
    const x = half * 0.53
    const front = []
    const title = signs[use]
    const y = dining ? -2.78 : -0.07
    front.push(box(0, y, 2.54, 3.12, 0.13, 0.58, '#fff8e4', ledge),
      { shape: 'text', text: title, font: 'serif', at: [0, y - 0.08, 2.64], size: [2.83, 0.016, 0.37], surface: '#12467a' })
    for (const z of [2.57, 3.055]) front.push(box(0, y - 0.07, z, 2.94, 0.02, 0.026, paint))
    if (dining) {
      front.push(...pergola(0, 0, 0, 2 * half - 0.32, 2.7))
      if (flowers) front.push(...vine(0.55 - half, -2.61, 2.85, 1))
      for (const side of [-1, 1]) piece(side < 0 ? 'left-table' : 'right-table', 'tavernset', side * x, -1.42,
        { paint, wood: set.wood, round: use === 'cafe' }, side * dice.whole('turn' + side, 4, 17))
    } else {
      const goods = { bakery: 'bread', bookshop: 'books', records: 'records', hardware: 'hardware', lamps: 'lamps' }[use]
      const stand = { grocery: 'crates', florist: 'flowersteps', gallery: 'artwall', tailor: 'clothrack', workshop: 'netrack' }[use]
      if (goods) piece('wares', 'display', x, -0.54, { goods, levels: 1, wood: set.wood })
      if (stand) piece('wares', stand, x, -0.58, { wood: set.wood, ...(use === 'workshop' && { wide: 2 }) })
      if (use === 'pharmacy') {
        for (const w of [0.2, 0.78]) front.push(box(1.33, -0.12, 1.26 + w / 2, w, 0.21, 0.98 - w, '#19855a'))
      }
      if (use === 'barber') {
        front.push({ ...box(1.29, -0.17, 1.24, 0.2, 0.2, 1.14, '#fff4df'), shape: 'cylinder' })
        for (let i = 0; i < 5; i++) front.push({
          ...box(1.29, -0.17, 1.33 + i * 0.21, 0.215, 0.215, 0.087, '#b63235'), shape: 'cylinder', rotate: [0, 18, 0],
        })
        for (const z of [1.18, 2.38]) front.push(box(1.29, -0.14, z, 0.24, 0.31, 0.065, joinery, { rest: true }))
      }
      if (use === 'laundry') {
        piece('bench', 'bench', x, -0.6)
        for (const i of [-1, 0, 1]) front.push(box(x + i * 0.51, -0.17, 1.54, 0.43, 0.054, 0.9,
          i ? 'fabric:#fff6e8' : 'fabric:' + paint))
        front.push(box(x, -0.16, 2.42, 2.06, 0.36, 0.053, wood, { rest: true }))
      }
      // A sloping blind over the stock, clear of the lettering on the wall.
      if (stand || goods) {
        for (let i = -4; i <= 4; i++) front.push({
          ...box(x + i * 0.29, -0.63, 2.38, 0.29, 1.35, 0.065, i % 2 ? '#f8edcd' : paint), rotate: [15, 0, 0],
        })
      }
    }
    add(dining ? 'pergola' : 'shopfront', title, front)
  }

  // From a clay pot, up the wall or the front post, then over the door.
  function vine(x, y, z, direction) {
    const parts = [{ shape: 'turned', at: [x, y, 0].map(r), size: [0.61, 0.61, 0.62], surface: '#c26840',
      profile: [[0.59, 0], [0.92, 0.83], [1, 0.84], [1, 1], [0.86, 1], [0.82, 0.9], [0, 0.9]] }]
    const leaf = dice.pick('green', ['#466831', '#496e39', '#54763b'])
    function clump(x, y, z, size, color) {
      const points = [[0, 0, -0.75], [0.13, 0, 0.81]]
      for (let i = 0; i < 7; i++) {
        const a = i * 2 * Math.PI / 7
        points.push([Math.cos(a), Math.sin(a) * 0.78, i % 2 ? 0.32 : -0.25])
      }
      parts.push({ shape: 'hull', at: [x, y, z].map(r), surface: color,
        points: points.map(p => p.map(n => r(n * size))) })
    }
    const reach = steps ? Math.abs(gap - x) - 1.24 : half - (use ? 2.45 : 1.1)
    const length = Math.min(lush ? 3.28 : 1.86, reach)
    const at = (u, h) => [r(x + direction * u), y, r(h)]
    parts.push({ shape: 'tube', path: [at(0, 0.54), at(0.13, 1.23), at(-0.02, z - 0.48), at(0.37, z), at(length, z)],
      thick: 0.083, top: 0.26, surface: 'wood:#784631' })
    const spray = (u, h, i) => {
      const a = x + direction * u + dice.between('off' + i, -0.09, 0.09)
      const b = h + dice.between('drop' + i, -0.09, 0.12)
      const size = dice.between('spray' + i, 0.26, 0.46)
      clump(a, y, b, size, leaf)
      for (let j = 0; j < (lush ? 5 : 3); j++) {
        const angle = dice.between('petals' + i + '-' + j, 0, Math.PI * 2)
        clump(a + 0.78 * size * Math.cos(angle), y - size * 0.53, b + 0.55 * size * Math.sin(angle),
          size * (j ? 0.39 : 0.65), j % 3 ? bloom : '#ee548b')
      }
    }
    for (let i = 0; i < 5; i++) spray(0, z - i * 0.39, i)
    const n = Math.ceil(length / 0.35)
    for (let i = 1; i <= n; i++) {
      const u = i * length / n
      spray(u, z, i + 5)
      if (lush && i % 3 === 1) spray(u, z + (i % 2 ? 0.28 : -0.31), i + 20)
    }
    return parts
  }

  if (use) shop()
  const side = use ? -1 : -hand
  const pot = side * (half - 0.52)
  if (flowers && !dining) add('bougainvillea', 'Bougainvillea', vine(pot, -0.43, up - 0.25, -side))
  else piece('pot', 'pithos', pot, -0.37, { high: 0.76 })
  if (!steps && !use && (plot.edges.back === 'water' || dice.chance('nets', 0.16)))
    piece('nets', 'netrack', hand * 2.22, -0.45, { wood: set.wood, wide: 2.1 })
  else if (!steps && !dining) piece('jar', 'pithos', -pot, -0.42, { high: 0.81, lid: true, wood: set.wood })
  return {
    version: 1, name: use ? signs[use] : 'Island house', materials: {}, floors, roofs, objects,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'sand', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
