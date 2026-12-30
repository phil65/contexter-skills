import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A small corn mill. A sweep of 17 m, a stage 3 m up and a cap turning on a curb about 5 m across.
// The post mill has a shorter pair of stocks. Its whole body turns on a trestle enclosed in the roundhouse.
export const meta = {
  about: 'A tower mill, boarded smock or post mill with four lattice sails and a working stage',
  roles: ['windmill', 'landmark'],
  tags: ['early-modern', 'northern-european', 'countryside', 'wood', 'brick'],
} as const
export const room = { wide: [18, 21], deep: 12 }
export const outside = { gardens: 'none' }
export const options = {
  kind: { type: 'string', enum: ['tower', 'smock', 'post', 'island'], default: 'smock', description: 'Masonry tower, timber smock, a box on a post or a white island mill with triangular sails' },
  sail: { type: 'string', enum: ['set', 'reefed', 'bare'], default: 'set', description: 'How much canvas is spread on the spars' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'The stage and the sail bars' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Masonry and trim on a wooden mill, whitewash on a tower',
  },
  roof: { type: 'string', format: 'color', default: '#40443d', description: 'Tar on the cap' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Doors, hub and tips of the stocks' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export default function mill({ wide, deep }: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  const post = set.kind === 'post'
  const island = set.kind === 'island'
  const tower = island || set.kind === 'tower'
  const minimum = island ? 8.6 : post ? 14 : 18
  if (wide < minimum || deep < 11)
    return { at: wide < minimum ? 'plot.wide' : 'plot.deep', refuse: `allow ${minimum} × 11 m for the ${set.kind} mill with its sails` }

  const trim = set.walls === 'mixed' ? dice.pick('wash', ['#fff2d6', '#fff9ec', '#f5ecdf'])
    : set.walls === 'yellow' ? '#e2bd78' : set.walls
  const x = r(wide / 2)
  const y = 5.7
  const boards = `planks:${dice.pick('boards', ['#425d4e', '#5c4334', '#663932', '#384246'])}`
  const wood = `wood:${set.wood}`
  const oak = 'wood:#482d20'
  const brick = `brick:${set.walls === 'mixed' ? dice.pick('brick', ['#884930', '#a96143', '#905140']) : trim}`
  const rise = 3
  const count = island ? 2 : post ? 3 : 4
  const curb = 0.15 + count * rise - 0.25
  const hub = curb + 1.06
  const parts: any[] = []
  const objects: any[] = []
  const around = (count: number) => ({ count, around: 'z', center: [0, y, 0] })
  function polygon(n: number, a: number) {
    return range(n).map(i => {
      const t = (2 * i - 1) * Math.PI / n
      const d = a / Math.cos(Math.PI / n)
      return [r(d * Math.sin(t)), r(-d * Math.cos(t))]
    })
  }
  const floors = range(count).map(k => {
    const n = post ? (k ? 4 : 8) : tower ? 12 : 8
    const radius = post ? (k ? 2.55 : 2) : r((island ? 2.71 : 3.43) - k * 0.4)
    const outline = polygon(n, radius).map(([u, v]) => [r(x + u), r(y + v)])
    const surface = k === 0 && !island ? brick : tower ? `plaster:${trim}` : boards
    const at = r(radius * Math.tan(Math.PI / n))
    const z = 0.15 + k * rise
    const id = `floor-${k}`
    if (k < count - 1) objects.push({ id: `stairs-${k}`, floor: id, type: 'spiralstairs',
      position: [x, y + 0.4], size: [1.85, 1.85, rise], rotation: -45, surface: oak })
    const walls = outline.map((from, i) => {
      const openings = []
      if ((k === 0 && !i) || (!island && k === 1 && i === n / 4))
        openings.push({ id: k ? 'stage-door' : 'front-door', type: 'door', width: 1.1, height: 2.18, sill: 0, at, surface: set.accent })
      else if (i % (n / 4) === 0 && i !== n / 2)
        openings.push({ id: `sash-${k}-${i}`, type: 'window', at, width: 0.74, height: 1.05, panes: 2, sill: 0.91, surface: tower ? oak : trim })
      // A sloping weather skin bridges the steps in the upright walls. Keep each opening clear.
      if (k && !post) {
        const half = (d: number) => r((radius + d) * Math.tan(Math.PI / n))
        const angle = 2 * Math.PI * i / n
        const base = radius + 0.58
        const holes = openings.map(({ width, height, sill }) => {
          const a = width / 2 + 0.045
          const b = Math.max(0.01, sill)
          const h = r((sill + height) * 1.01)
          return [[-a, b], [a, b], [a, h], [-a, h]]
        })
        parts.push({ shape: 'outline', thick: 0.07, surface, ...(holes.length && { holes }),
          outline: [[-half(0.58), 0], [half(0.58), 0], [half(0.18), 3.03], [-half(0.18), 3.03]],
          at: [r(base * Math.sin(angle)), r(y - base * Math.cos(angle)), z],
          rotate: [-7.595, 0, r(360 * i / n)] })
      }
      return { id: `side-${k}-${i}`, from, to: outline[(i + 1) % n], surface, thickness: 0.3, exterior: true, openings }
    })
    if (post && k) {
      if (k > 1) parts.push({ shape: 'outline', flat: true, outline: polygon(n, 2.76), holes: [polygon(n, radius - 0.08)],
        thick: 0.26, at: [0, y, r(z - 0.25)], surface: trim, rest: true })
      const [u, v] = polygon(n, radius + 0.15)[0]!
      parts.push({ shape: 'box', size: [0.13, 0.13, 2.76], at: [u, r(y + v), z], surface: trim, repeat: around(n) })
    }
    return { id, name: ['Meal floor', 'Stone floor', 'Bin floor', 'Dust floor'][k], height: 2.75, walls,
      rooms: [{ id: `mill-${k}`, name: 'Mill', outline, walls: 'plaster', floor: 'planks' }] }
  })

  // Short tower mills on the islands take the wind directly above the ground. A line from the axle
  // holds each spar, and the free corner of its triangular sail is tied to the next spar.
  if (island) {
    const plane = 1.65
    const radius = Math.min(5.94, wide / 2 - 0.12)
    const repeat = { count: 10, around: 'y', center: [0, plane, hub] }
    const turn = dice.whole('angle', 3, 32)
    const at = [0, plane, hub]
    const near = r(radius * 0.84)
    const tip = r(radius * 0.32)
    const cloth = set.sail === 'reefed' ? r(tip * 0.4) : tip
    parts.push(
      { shape: 'outline', flat: true, outline: polygon(12, 2.88), holes: [polygon(12, 2.25)],
        thick: 0.26, at: [0, y, rise - 0.1], surface: 'plaster:' + trim, rest: true },
      { shape: 'cylinder', size: [5.36, 5.36, 0.32], at: [0, y, curb], surface: set.roof },
      { shape: 'cone', size: [5.94, 5.94, 2.34], at: [0, y, curb + 0.31], surface: 'wood:' + set.wood },
      { shape: 'box', size: [0.105, 0.12, radius], at, rotate: [0, turn, 0], surface: oak, repeat },
      { shape: 'tube', path: [[0, -1.31, 0], [0, 0, radius], [r(radius * 0.588), 0, r(radius * 0.809)]],
        at, rotate: [0, turn, 0], thick: 0.024, sharp: true, surface: oak, repeat },
      { shape: 'cylinder', size: [0.29, 0.29, y - 0.3], at: [0, y, hub], rotate: [90, 0, 0], surface: oak },
      { shape: 'cylinder', size: [0.71, 0.71, 0.58], at: [0, plane + 0.31, hub], rotate: [90, 0, 0], surface: set.accent },
    )
    if (set.sail !== 'bare') parts.push(
      { shape: 'outline', outline: [[0, 0.63], [cloth, near], [0, radius - 0.12]], thick: 0.028,
        at: [0, plane + 0.055, hub], rotate: [0, turn, 0], surface: 'fabric:#fff7dd', repeat },
      { shape: 'tube', path: [[cloth, 0.05, near], [r(radius * 0.54), 0, r(radius * 0.743)]],
        at, rotate: [0, turn, 0], thick: 0.024, surface: oak, repeat },
    )
    return house('Cap, rigging and sails')
  }

  if (!post && !tower) {
    const corner = (d: number, z: number) => [r(d * Math.tan(Math.PI / 8)), r(y - d), z]
    parts.push({ shape: 'tube', path: [corner(3.62, 3.15), corner(2.44, curb)], thick: [0.12, 0.12], surface: trim, repeat: around(8) })
  }
  // The joists run out over knees, stopping short of the plane of the sails.
  const stage = post ? 3.75 : 4.55
  const edge = r(stage * Math.tan(Math.PI / 8))
  const foot = post ? 2.15 : 3.58
  const knees = around(tower ? 12 : 8)
  const deck = rise + 0.15
  parts.push(
    { shape: 'outline', flat: true, outline: polygon(8, stage), holes: [polygon(8, post ? 1.9 : 2.85)],
      thick: 0.25, at: [0, y, deck - 0.25], surface: `planks:${set.wood}`, rest: true },
    ...[-1, 1].map(side => ({ shape: 'tube', path: [[side * 0.81, r(y - foot - 0.05), 1.45], [side * 1.3, r(y - stage + 0.23), 2.94]],
      thick: [0.13, 0.15], surface: oak, repeat: knees })),
    ...[-1, 1].map(side => ({ shape: 'box', size: [0.19, 0.16, 0.25], at: [side * 0.81, r(y - foot - 0.08), 1.32],
      surface: oak, repeat: knees, rest: true })),
    ...[-1, 0, 1].map(i => ({ shape: 'box', size: [0.1, 0.1, 1], at: [r(i * (edge - 0.05)), r(y - stage + 0.06), deck], surface: oak, repeat: around(8) })),
    ...[0.52, 0.97].map(h => ({ shape: 'box', size: [2 * edge, 0.095, 0.08], at: [0, r(y - stage + 0.06), r(deck + h)], surface: trim, repeat: around(8) })),
  )
  if (post) {
    parts.push({ shape: 'roof', form: 'gambrel', ridge: 'y', size: [5.9, 6, 2.45], at: [0, y, curb], surface: `planks:${set.roof}` })
  } else {
    parts.push({ shape: 'turned', size: [5.64, 6.32, 2.72], at: [0, y, curb], surface: `planks:${set.roof}`,
      profile: [[1, 0], [1, 0.07], [0.94, 0.08], [0.96, 0.37], [0.85, 0.63], [0.59, 0.85], [0.26, 0.98], [0, 1]] })
  }

  // A spar along the leading edge, three hemlaths crossing the bars, cloth behind them.
  const length = post ? 6.35 : 8.45
  const plane = r(y - stage - 0.56)
  const turn = dice.whole('angle', 22, 52)
  const t = turn * Math.PI / 180
  function sail(u: number, v: number, z: number, w: number, d: number, h: number, surface: string) {
    parts.push({ shape: 'box', surface, size: [w, d, h].map(r), rotate: [0, turn, 0],
      at: [r(u * Math.cos(t) + z * Math.sin(t)), r(plane + v), r(hub + z * Math.cos(t) - u * Math.sin(t))],
      repeat: { count: 4, around: 'y', center: [0, plane, hub] } })
  }
  const root = 1.45
  const breadth = r(length * 0.18)
  sail(0, 0, 0, 0.23, 0.24, length, oak)
  sail(0, 0, length - 0.42, 0.25, 0.26, 0.44, set.accent)
  for (const f of [0.33, 0.66, 1]) sail(breadth * f, 0, root, 0.055, 0.07, length - root, oak)
  const bars = post ? 10 : 14
  for (const i of range(bars + 1)) sail(breadth / 2 - 0.12, -0.06, root + i * (length - root) / bars, breadth + 0.36, 0.06, 0.07, wood)
  const cloth = set.sail === 'set' ? length - root : set.sail === 'reefed' ? length * 0.42 : 0
  if (cloth) sail(breadth / 2, 0.05, length - cloth, breadth, 0.03, cloth, 'fabric:#ebd5a5')
  parts.push(
    { shape: 'cylinder', size: [0.58, 0.58, r(y - plane)], rotate: [90, 0, 0], at: [0, y, hub], surface: oak },
    { shape: 'cylinder', size: [0.94, 0.94, 0.64], rotate: [90, 0, 0], at: [0, plane + 0.3, hub], surface: set.accent },
    { shape: 'cylinder', size: [0.42, 0.42, 0.17], rotate: [90, 0, 0], at: [0, plane - 0.33, hub], surface: 'iron' },
  )
  return house('Stage, cap and sails')

  function house(name: string) {
    objects.push({ id: 'millwork', type: 'custom', name, position: [x, 0], rotation: 0, parts })
    return {
      version: 1, name: { island: 'Island mill', tower: 'Tower mill', smock: 'Smock mill', post: 'Post mill' }[set.kind], materials: {}, objects, floors, roofs: [],
      scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
    } as House
  }
}
