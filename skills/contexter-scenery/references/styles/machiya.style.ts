import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'Japanese town houses with wooden lattices, shop curtains and paper lanterns under deep tiled eaves',
  roles: ['townhouse', 'shop', 'inn', 'warehouse', 'farm'],
  tags: ['japanese', 'early-modern', 'city', 'village', 'wood', 'paper'],
} as const

export const hears = ['use']
export const room = { wide: [6.4, 10.6], deep: 16 }
export const outside = {
  gardens: 'none',
  lamps: false,
  signposts: false,
  cars: 0,
  signals: false,
  pavements: false,
  square: 'none',
  avenue: 'none',
  stalls: 0,
}

export const options = {
  houses: {
    type: 'string',
    enum: ['mixed', 'home', 'shop', 'inn', 'storehouse', 'farm'],
    default: 'mixed',
    description: 'Town houses with shops, inns and plastered storehouses, thatched farmhouses on the outskirts',
  },
  storeys: {
    type: 'string', enum: ['mixed', 'one', 'two'], default: 'mixed',
    description: 'One is low under the eaves, two are usual in a main street',
  },
  detail: {
    type: 'string',
    enum: ['mixed', 'plain', 'rich'],
    default: 'mixed',
    description: 'Lattices, galleries and lanterns',
  },
  walls: {
    type: 'string',
    anyOf: [{ enum: ['mixed', 'white'] }, { format: 'color' }],
    default: 'mixed',
    description: 'Plaster',
  },
  roof: {
    type: 'string',
    anyOf: [{ enum: ['mixed'] }, { format: 'color' }],
    default: 'mixed',
    description: 'Tiles or thatch',
  },
  wood: {
    type: 'string',
    anyOf: [{ enum: ['mixed'] }, { format: 'color' }],
    default: 'mixed',
    description: 'Posts, boards and latticework',
  },
  accent: {
    type: 'string',
    anyOf: [{ enum: ['mixed'] }, { format: 'color' }],
    default: 'mixed',
    description: 'The cloth in the doorway',
  },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const color = (value: string, usual: string) => (value === 'mixed' ? usual : value)
const names = { home: 'Machiya', shop: 'Shop', inn: 'Inn', storehouse: 'Kura', farm: 'Farmhouse' }

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House {
  const { wide, deep, edges, central } = plot
  const square = plot.at === 'square'
  const river = [edges.left, edges.right, edges.back].includes('water')
  const use = plot.use?.[0] === 'home' ? undefined : plot.use?.[0]
  const kind = plot.use ? (use ? 'shop' : 'home')
    : set.houses !== 'mixed'
      ? set.houses
      : square && plot.number === 1
        ? 'inn'
        : !plot.alone && central < 0.38 && Math.min(plot.free.left, plot.free.right) > 1 && dice.chance('farm', 0.6)
          ? 'farm'
          : dice.pick(
              'trade',
              square || central > 0.7
                ? ['inn', 'shop', 'shop', 'shop', 'home', 'storehouse']
                : river
                  ? ['home', 'inn', 'storehouse']
                  : ['home', 'home', 'home', 'shop', 'storehouse'],
            )
  const farm = kind === 'farm'
  const kura = kind === 'storehouse'
  const inn = kind === 'inn'
  const shop = inn || kind === 'shop'
  const rich = set.detail === 'mixed' ? inn || dice.chance('rich', 0.45) : set.detail === 'rich'
  const gallery = inn || (!kura && !farm && rich && dice.chance('gallery', 0.52))
  // A narrow tavern needs the whole frontage, including the space for the stairs.
  const least = use === 'tavern' ? 5 : use === 'gallery' ? 3.5 : 3
  const two = (!use || wide >= least + 3) && (set.storeys === 'mixed' ? inn || kura || (!farm && dice.chance('upstairs', 0.86)) : set.storeys === 'two')
  const timber = color(set.wood, dice.pick('cedar', ['#482f25', '#6c422c', '#51312a', '#71422f', '#48342d']))
  const wood = `wood:${timber}`
  const boards = `planks:${timber}`
  const plaster = `plaster:${
    set.walls === 'white'
      ? '#fff9e9'
      : color(set.walls, kura ? '#fffaf1' : dice.pick('lime', ['#f5e8ce', '#dad0ba', '#e3d3b1', '#fff6e3', '#ccae87']))
  }`
  const tile = color(set.roof, dice.pick('tiles', ['#545459', '#61636b', '#4b4d51', '#54555a']))
  const cloth = color(set.accent, dice.pick('dye', ['#25395a', '#96382c', '#34493f', '#ede1c5', '#865830']))
  const stone = 'stone:#817d75'
  // Leave a path past the hanging sign from the shop to the stairs.
  const front = use ? 1.68 : 1.12
  const back = r(Math.min(deep - 0.9, front + (farm ? 8 : inn ? 11.6 : dice.between('length', 8.7, 11))))
  const middle = r((front + back) / 2)
  const half = wide / 2
  const long = back - front
  const first = r(farm ? 3.55 : inn ? 3.16 : dice.between('storey', 2.86, 3.04))
  const upper = r(inn ? 2.83 : gallery ? 2.55 : dice.between('loft', 2.18, 2.44))
  const top = r(first + (two ? upper : 0))
  const pitch = farm ? dice.whole('thatch', 46, 51) : dice.whole('pitch', 18, 24)
  const slope = r(Math.tan((pitch * Math.PI) / 180))
  // The common overhang is limited by the nearest party wall. Extend the slopes along the street face separately.
  const over = Math.min(farm ? 0.47 : 0.34, plot.free.left / 2, plot.free.right / 2)
  const reach = 0.45 + over
  const eaves = r(top - 0.45 * slope)
  const thick = farm ? 0.45 : 0.17
  const surface = farm ? 'grass:' + color(set.roof, '#a78a56') : 'rooftiles:' + tile
  const roof = {
    id: 'roof',
    type: 'gable',
    ridge: 'x',
    rect: [0, r(front - 0.45), wide, r(back + 0.45)],
    eaves,
    overhang: over,
    pitch,
    thickness: thick,
    surface,
    items: [],
  }
  // Keep the plain timberwork together. The scenery builder can then drop hidden faces.
  const objects: any[] = []
  function group(id: string, name: string, x: number, y: number, rotation = 0) {
    const parts: any[] = []
    objects.push({ id, name, type: 'custom', parts, position: [r(x), r(y)], rotation })
    function box(x: number, y: number, z: number, w: number, d: number, h: number, surface = wood) {
      parts.push({ shape: 'box', at: [r(x), r(y), r(z)], size: [r(w), r(d), r(h)], surface })
    }
    return { parts, box }
  }

  const aside = use && two ? 2.5 : 0
  const split = r(wide - 0.12 - aside)
  const side = aside ? -1 : dice.chance('door on right', 0.5) ? 1 : -1
  const door = kura || inn ? 0 : side * (half - 1.08)
  const span = inn ? half - 1.58 : wide - aside - 2.6
  const balcony = gallery && rich
  const open = (edge: string, free: number) => !kura && (edge !== 'neighbour' || free > 2.5)
  const windows = kura ? [] : inn ? [-wide / 4 - 0.48, wide / 4 + 0.48] : [-side * 0.95 - aside / 2]
  const sill = shop ? 0.35 : 0.57
  const { box, parts } = group('front', 'Timberwork', half, front)
  const bar = (x: number, z: number, w: number, h: number, out: number, surface = wood) =>
    box(x, -out / 2, z, w, out, h, surface)
  const lattice = (x: number, w: number, z: number, h: number, gap: number, surface = wood) => {
    const n = Math.round(w / gap)
    for (const i of range(n + 1)) bar(x + w * (i / n - 0.5), z, i % 4 ? 0.045 : 0.08, h, 0.135, surface)
    for (const up of [0, h * 0.39, h]) bar(x, z + up - 0.035, w + 0.14, 0.07, 0.16, surface)
  }
  const count = kura ? 2 : gallery ? Math.round(wide / 1.95) : dice.whole('vents', 2, 3)
  const bay = (wide - 0.44) / count
  const bays = range(count).map((i) => (i - (count - 1) / 2) * bay)
  const slit = kura ? 0.86 : gallery ? bay - 0.19 : Math.min(rich ? 1.74 : 1.3, bay - 0.58)
  const low = gallery ? 0.45 : 0.82
  const high = gallery ? 1.54 : kura ? 0.85 : 0.65
  const yard = deep - back
  const gardenDoor = !kura && yard >= 2.2
  const flankAt = [0.23, 0.5, 0.77]
  const flankWidth = (edge: string) => Math.min(long * 0.2, edge === 'water' ? 1.9 : 1.25)
  const outline = [
    [0.12, front + 0.12],
    [r(wide - 0.12), front + 0.12],
    [r(wide - 0.12), r(back - 0.12)],
    [0.12, r(back - 0.12)],
  ]
  function storey(k: number) {
    const window = (id: string, x: number, width: number, sill: number, height: number) => ({
      id: id + '-' + k,
      type: 'window',
      at: r(x - 0.12),
      width: r(width),
      sill,
      height,
      panes: 2,
      surface: timber,
    })
    const wall = (i: number, openings: any[]) => ({
      id: 'wall-' + k + '-' + i,
      from: outline[i],
      to: outline[(i + 1) % 4],
      thickness: 0.24,
      exterior: true,
      surface: kura || k ? plaster : boards,
      openings,
    })
    const flank = (edge: string, name: 'left' | 'right') =>
      !open(edge, plot.free[name])
        ? []
        : flankAt.map((t, i) => window(name + i, t * long, flankWidth(edge), 0.73, 1.08))
    // The rear wall runs from right to left. The door opens onto the clear end of the veranda.
    const rear = [-1, 1].map((s, i) => {
      const x = half + (s * wide) / 4
      if (kura) return window('rear-' + i, x, 0.86, 1.05, 0.7)
      if (!k && gardenDoor && s === side)
        return {
          id: 'garden-door',
          type: 'glassdoor',
          at: r(x - 0.12),
          width: 1.6,
          sill: 0,
          height: 1.96,
          surface: timber,
        }
      return window('garden-' + i, x, wide / 2 - 0.7, 0.42, 1.42)
    })
    const hall = !k && aside > 0
    const east = hall ? split : r(wide - 0.12)
    const rectangle = (a: number, b: number) => [[a, outline[0]![1]], [b, outline[0]![1]], [b, outline[2]![1]], [a, outline[2]![1]]]
    const finish = { floor: 'planks:#b89162', walls: plaster }
    return {
      id: k ? 'upper' : 'ground',
      name: k ? 'Upstairs' : 'Ground floor',
      height: r((k ? upper : first) - 0.25),
      walls: [
        wall(
          0,
          k
            ? bays.map((x, i) => window('upper-' + i, x + half, slit, low, high))
            : [
                {
                  id: 'front-door',
                  type: 'door',
                  at: r(half + door - 0.12),
                  width: kura ? 1.8 : 1.3,
                  height: 2.15,
                  sill: 0,
                  surface: wood,
                },
                ...(hall ? [{ id: 'flats-door', type: 'door', at: r(split + 1.13), width: 1, height: 2.15, sill: 0, surface: boards }] : []),
                ...windows.map((x, i) => window('shop-' + i, half + x, span, sill, r(2.15 - sill))),
              ],
        ),
        wall(1, flank(edges.right, 'right')),
        wall(2, hall ? [
          { id: 'garden-door', type: 'glassdoor', at: r(aside + 1.26), width: 1.5, sill: 0, height: 1.96, surface: timber },
          window('garden', wide - (east - 2) / 2, east - 2.7, 0.42, 1.42),
          window('landing', 1.37, 1, 0.8, 1),
        ] : rear),
        wall(3, flank(edges.left, 'left')),
        ...(hall ? [{ id: 'partition', from: [split, outline[0]![1]], to: [split, outline[2]![1]], thickness: 0.16, exterior: false, openings: [] }] : []),
      ],
      rooms: !k && use ? [
        { id: 'shop', name: 'Shop', outline: rectangle(0.12, east), ...finish, use },
        ...(hall ? [{ id: 'passage', name: 'Passage', outline: rectangle(split, r(wide - 0.12)), ...finish }] : []),
      ] : [{ id: 'room-' + k, name: 'Rooms', outline, ...finish }],
    }
  }

  function shopfront() {
    box(0, -front / 2 - 0.17, -0.5, wide, front + 0.34, 0.59, 'paving:#a69b88')
    bar(0, 2.31, wide, 0.22, 0.2)
    for (const x of [-half + 0.09, half - 0.09]) bar(x, 0, 0.17, top, 0.17)
    if (aside) {
      bar(split - half, 0, 0.17, 2.4, 0.19)
      for (const s of [-1, 1]) bar(split - half + 1.25 + s * 0.59, 0, 0.12, 2.4, 0.17)
    }
    for (const x of windows) {
      lattice(x, span, sill + 0.15, 2.15 - sill, use ? 0.235 : rich ? 0.125 : 0.18)
      bar(x, 0.12, span + 0.12, sill, 0.19, boards)
      if (shop) {
        // Only part of the window has a paper screen. The shopkeeper can see into the street.
        const screen = group('paper-' + (x < 0 ? 'left' : 'right'), 'Paper screen', half + x, front)
        const w = span * dice.between('paper', 0.24, 0.46)
        const u = ((x > 0 ? 1 : -1) * (span - w)) / 2
        screen.parts.push({
          shape: 'box',
          at: [r(u), -0.027, 0.53],
          size: [r(w), 0.012, 1.72],
          surface: '#ffc981',
          glow: true,
        })
        for (const z of [0.83, 1.55, 1.91]) box(x + u, -0.09, z, w, 0.04, 0.028)
      }
      if (inn || (rich && !farm)) {
        box(x, -0.51, 0.44, span, 0.49, 0.1)
        for (const s of [-1, 1]) box(x + s * (span / 2 - 0.29), -0.5, 0.09, 0.12, 0.38, 0.35)
        if (shop) {
          box(x, -0.51, 0.54, span - 0.13, 0.47, 0.035, 'fabric:' + cloth)
          if (use) parts.at(-1).rest = true
        }
      }
    }
    for (const s of [-1, 1]) bar(door + s * (kura ? 1 : 0.74), 0, 0.15, 2.4, 0.19)
    if (kura) {
      for (const s of [-1, 1]) bar((s * (half + 1.08)) / 2, 0, half - 1.08, 0.88, 0.1, stone)
    }
  }

  function upstairs() {
    for (const x of bays) {
      lattice(x, slit, first + low + 0.15, high, gallery ? 0.22 : 0.16, gallery || kura ? wood : plaster)
      if (kura) {
        for (const s of [-1, 1]) bar(x + s * 0.61, first + 0.9, 0.35, 0.99, 0.18, boards)
        bar(x, first + 1.89, 1.7, 0.12, 0.32, tile)
      }
    }
    if (gallery) bar(0, first + 0.1, wide, 0.48, 0.12, boards)
    if (balcony) {
      box(0, -0.41, first + 0.14, wide, 0.82, 0.13)
      box(0, -0.74, first + 0.95, wide, 0.1, 0.09)
      const rails = Math.floor(wide / 0.24)
      for (const i of range(rails + 1)) box((wide - 0.2) * (i / rails - 0.5), -0.74, first + 0.27, 0.046, 0.05, 0.68)
      for (const s of [-1, 1]) box(s * (half - 0.1), -0.4, first + 0.95, 0.1, 0.8, 0.09)
    }
  }

  function eavesAndRidge() {
    box(0, -reach + 0.04, top - reach * slope - 0.12, wide + 2 * over, 0.13, 0.17)
    if (two || !farm) {
      const canopy = group('canopy', 'Lower eaves', half, front)
      canopy.parts.push({
        shape: 'box',
        size: [wide, 1.09, 0.13],
        at: [0, -0.76, r(first - 0.185)],
        rotate: [19, 0, 0],
        surface,
      })
      canopy.box(0, -1.23, first - 0.43, wide, 0.13, 0.17)
      canopy.box(0, -1.28, first - 0.31, wide, 0.14, 0.09, tile)
      bar(0, first - 0.12, wide, 0.22, 0.266)
      const rafters = Math.ceil(wide / (rich ? 0.52 : 1.02))
      for (const i of range(rafters + 1)) box((wide - 0.3) * (i / rafters - 0.5), -0.56, first - 0.53, 0.11, 1.12, 0.14)
    }
    const ridge = top + (slope * long) / 2 + thick * Math.sqrt(1 + slope * slope)
    box(0, middle - front, ridge - 0.11, wide + 2 * over, 0.38, 0.25, farm ? boards : tile)
    box(0, middle - front, ridge + 0.13, wide + 2 * over, 0.22, 0.1, farm ? wood : tile)
    for (const s of [-1, 1]) box(s * (half + over - 0.14), middle - front, ridge, 0.27, 0.42, 0.36, farm ? wood : tile)
  }

  // A corner or the bank of a river has another face. No windows into a party wall.
  function gable(edge: 'left' | 'right') {
    if (plot.free[edge] < 0.4) return
    const right = edge === 'right'
    const side = group('gable-' + edge, 'Gable', right ? wide : 0, middle, right ? 90 : 270)
    side.box(0, -0.055, -0.33, long, 0.11, kura ? 1.21 : 0.65, stone)
    if (kura) {
      side.box(0, -0.07, 0.88, long, 0.14, 0.08, tile)
      side.box(0, -0.08, top - 0.14, long, 0.16, 0.14)
      return
    }
    for (const z of two ? [first, top] : [top]) side.box(0, -0.07, z - 0.16, long, 0.14, 0.18)
    for (const x of [-0.49, -0.365, -0.135, 0.135, 0.365, 0.49]) side.box(long * x, -0.06, 0.29, 0.13, 0.12, top - 0.29)
    for (const t of [-0.27, 0, 0.27]) side.box(t * long, -0.05, top, 0.14, 0.1, (0.5 - Math.abs(t)) * slope * long)
    if (!open(edges[edge], plot.free[edge])) return
    const width = flankWidth(edges[edge])
    for (const t of flankAt) {
      const x = long * (t - 0.5)
      for (const z of two ? [0, first] : [0]) {
        side.box(x, -0.1, z + 1.97, width + 0.29, 0.2, 0.1)
        side.box(x, -0.07, z + 1.34, width, 0.14, 0.045)
        if (!z || edges[edge] === 'water')
          for (const i of [-2, -1, 1, 2]) side.box(x + (width * i) / 6, -0.08, z + 0.88, 0.042, 0.16, 1.08)
      }
    }
  }

  function noren() {
    bar(door, 2.34, 1.93, 0.055, 0.32)
    const cream = cloth === '#ede1c5' ? '#40302b' : '#f1dcb7'
    // The middle leaves are tucked up, leaving a clear way under the noren.
    for (const s of [-1, 1]) {
      const x = door + s * 0.68
      box(x, -0.28, 1.44, 0.43, 0.027, 0.92, 'fabric:' + cloth)
      box(x, -0.299, 1.54, 0.43, 0.01, 0.035, cream)
      box(x, -0.299, 1.61, 0.43, 0.01, 0.017, cream)
      box(door + s * 0.23, -0.28, use ? 1.86 : 2.07, 0.43, 0.027, use ? 0.5 : 0.29, 'fabric:' + cloth)
    }
    const crest = group('crest', 'Dyed roundel', half + door + side * 0.68, front - 0.3)
    for (const d of [0.31, 0.245, 0.12])
      crest.parts.push({
        shape: 'cylinder',
        size: [d, d, 0.012],
        at: [0, r((d - 0.31) / 7), 1.99],
        rotate: [90, 0, 0],
        surface: d === 0.245 ? cloth : cream,
      })
  }

  function lanterns() {
    const shade = shop && dice.chance('red paper', 0.72) ? '#ff743c' : '#ffcb79'
    const lamps = group('lanterns', 'Paper lanterns', half, front)
    for (const s of inn ? [-1, 1] : [-side]) {
      const x = door + (inn ? 1.36 : 1.17) * s
      if (use) {
        // A little painted board hangs from the bottom ring of the lantern.
        lamps.box(x, -0.76, 1.19, 1.48, 0.06, 0.38, '#f2d8a4')
        lamps.parts.at(-1).rest = true
        lamps.parts.push({ shape: 'text', text: use.toUpperCase(), at: [r(x), -0.8, 1.25], size: [1.32, 0.01, 0.26], surface: '#392422', font: 'serif' })
      }
      box(x, -0.45, 2.42, 0.065, 0.9, 0.07)
      lamps.box(x, -0.76, 2.21, 0.035, 0.035, 0.22)
      lamps.parts.push({
        shape: 'turned',
        at: [r(x), -0.76, 1.6],
        size: [0.42, 0.42, 0.64],
        profile: [
          [0.46, 0],
          [0.88, 0.1],
          [1, 0.32],
          [1, 0.68],
          [0.88, 0.9],
          [0.46, 1],
        ],
        surface: shade,
        glow: true,
      })
      for (const z of [1.78, 2.04])
        lamps.parts.push({ shape: 'cylinder', at: [r(x), -0.76, z], size: [0.425, 0.425, 0.021], surface: '#69281d' })
      for (const z of [1.56, 2.22])
        lamps.parts.push({ shape: 'cylinder', at: [r(x), -0.76, z], size: [0.24, 0.24, 0.06], surface: 'iron' })
    }
  }

  // The veranda looks over a small, enclosed garden. Leave the view to the river open.
  function courtyard() {
    const garden = group('garden', 'Courtyard garden', half, back)
    garden.box(0, yard / 2, -0.4, wide, yard, 0.44, 'gravel:#c7bc9d')
    garden.box(0, 0.52, 0.05, wide, 1.04, 0.1, boards)
    garden.box(0, 0.16, 2.12, wide, 0.32, 0.15)
    for (const s of [-1, 1]) {
      garden.box(s * (half - 0.16), 0.82, 0.14, 0.14, 0.14, 2.04)
      if (edges[s < 0 ? 'left' : 'right'] !== 'water')
        garden.box(s * (half - 0.07), yard / 2, 0, 0.1, yard, 1.62, boards)
    }
    garden.box(0, 0.82, 2.18, wide, 0.16, 0.14)
    garden.box(0, 0.54, 2.31, wide, 1.08, 0.1, boards)
    if (edges.back !== 'water') garden.box(0, yard - 0.1, 0, wide, 0.14, 1.65, boards)
    const x = side * (half - 1.65)
    const tree = group('pine', 'Garden pine', half + x, back + yard * 0.61)
    tree.box(0, 0, 0.04, 0.15, 0.16, 2.48, 'bark')
    const green = dice.pick('green', ['#466143', '#6b753f', '#4b634d'])
    for (const [u, z, w] of [
      [-0.58, 1.12, 1.55],
      [0.48, 1.67, 1.43],
      [-0.08, 2.27, 1.45],
    ])
      tree.parts.push({ shape: 'sphere', at: [u, 0, z], size: [w, 1.25, 0.62], surface: green })
    const rock = 'concrete:#79736b'
    const steps = Math.max(2, Math.floor(yard - 0.5))
    for (const i of range(steps)) {
      const along = 1.26 + (i * (yard - 1.65)) / steps
      tree.parts.push({
        shape: 'outline',
        flat: true,
        thick: 0.065,
        surface: rock,
        outline: [
          [-0.27, 0.04],
          [-0.13, -0.17],
          [0.12, -0.19],
          [0.27, -0.08],
          [0.19, 0.15],
          [-0.11, 0.2],
        ],
        at: [r(-x - ((side * wide) / 4) * (1 - i / steps) + 0.21 * (i % 2)), r(along - yard * 0.61), 0.04],
      })
    }
    if (rich && yard > 2.8) {
      const lamp = group('toro', 'Stone lantern', half - x, back + yard * 0.69)
      lamp.box(0, 0, 0.04, 0.45, 0.45, 0.13, rock)
      lamp.box(0, 0, 0.17, 0.18, 0.18, 0.44, rock)
      lamp.box(0, 0, 0.61, 0.47, 0.47, 0.08, rock)
      lamp.parts.push({ shape: 'box', size: [0.28, 0.28, 0.28], at: [0, 0, 0.69], surface: '#ffcb79', glow: true })
      for (const a of [-0.15, 0.15]) for (const b of [-0.15, 0.15]) lamp.box(a, b, 0.69, 0.045, 0.045, 0.28, rock)
      lamp.parts.push({ shape: 'box', size: [0.68, 0.68, 0.17], at: [0, 0, 0.97], top: 0.24, surface: rock })
      lamp.parts.push({ shape: 'sphere', size: [0.16, 0.16, 0.17], at: [0, 0, 1.13], surface: rock })
    }
  }

  const floors = range(two ? 2 : 1).map(storey)
  shopfront()
  if (two) upstairs()
  eavesAndRidge()
  gable('left')
  gable('right')
  if (shop) noren()
  if (!kura && !farm && (rich || shop)) lanterns()
  if (gardenDoor) courtyard()

  return {
    version: 1,
    name: names[kind],
    materials: {},
    floors,
    roofs: [roof],
    objects,
    scene: { time: 'evening', season: 'autumn', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
