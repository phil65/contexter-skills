import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A passenger building, with a hall up to 10 m wide, 4 m eaves over the offices and 3.4 m clear under the platform canopy.
export const meta = {
  about: 'A railway station with a clock on a great fanlight, booking hall, side offices and covered platform',
  roles: ['station', 'hall', 'landmark'],
  tags: ['victorian', 'brick', 'metal', 'industrial'],
} as const
export const room = { wide: [9, 24], deep: 20 }
export const outside = { gardens: 'none' }
export const options = {
  hall: { type: 'string', enum: ['barrel', 'gable'], default: 'barrel', description: 'Roof of the booking hall' },
  canopy: { type: 'string', enum: ['glass', 'slate'], default: 'glass', description: 'Cover over the platform' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Brickwork',
  },
  roof: { type: 'string', format: 'color', default: '#475661', description: 'Roofing on the hall and offices' },
  metal: { type: 'string', format: 'color', default: '#3b3d40', description: 'Ironwork and clock hands' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Bench in the booking hall' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Clock bezel and platform edge' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export default function station({ wide, deep }: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  if (wide < 9 || deep < 12)
    return { at: wide < 9 ? 'plot.wide' : 'plot.deep', refuse: 'the hall and platform need at least 9 × 12 m' }

  const color = set.walls === 'mixed' ? dice.pick('wash', ['#a65b40', '#98513e', '#8d4737'])
    : set.walls === 'yellow' ? '#e2bd78' : set.walls
  const brick = `brick:${color}`
  const stone = dice.pick('stone', ['#ddcfb3', '#f3dfb9', '#ddd6c9'])
  const iron = `iron:${set.metal}`
  const width = r(wide - 1.6)
  const wings = wide >= 15
  const half = wings ? r(Math.min(5, (width - 6) / 2)) : r(Math.min(4.6, width / 2))
  const x = r(wide / 2)
  const front = 1.4
  const back = r(Math.max(deep - 8, Math.min(deep - 4.65, 12)))
  const length = r(back - front)
  const radius = r(half - 0.94)
  const spring = 3.98
  const eaves = r(spring + radius * 0.63)
  const height = r(spring + radius + 0.72)
  const parts: any[] = []
  const walls: any[] = []
  const rooms: any[] = []
  const roofs: any[] = []
  const box = (u: number, y: number, z: number, w: number, d: number, h: number, surface: string, rest = false) =>
    parts.push({ shape: 'box', size: [w, d, h].map(r), at: [u, y, z].map(r), surface, ...(rest && { rest }) })
  function wall(id: string, from: number[], to: number[], openings: any[]) {
    walls.push({ id, from, to, openings, thickness: 0.36, surface: brick, exterior: true })
  }
  const rect = (w: number, s: number, e: number, n: number) => [[w, s], [e, s], [e, n], [w, n]]
  const hall = rect(r(x - half), front, r(x + half), back)
  rooms.push({ id: 'hall', name: 'Booking hall', outline: hall, walls: 'plaster', floor: 'tiles:#c4b598' })
  for (const i of [0, 2]) {
    const name = i ? 'platform' : 'front'
    wall(name, hall[i]!, hall[i + 1]!, [
      { id: `${name}-door`, type: 'glassdoor', at: half, width: 2.8, sill: 0, height: 2.65, panes: 2, surface: iron },
      ...[-1, 1].map(side => ({ id: `${name}-light-${side + 1}`, type: 'window', at: r(half + side * (half / 2 + 0.39)),
        width: r(half - 2.64), height: 1.76, sill: 0.76, panes: 2, arch: 0.26, surface: iron })),
      { id: `${name}-arch`, type: 'window', at: half, width: 2 * radius, sill: 3.32, height: r(0.51 + radius), arch: radius, panes: 7, surface: iron },
    ])
  }
  roofs.push({ id: 'hall-roof', type: set.hall, ridge: 'y', pitch: set.hall === 'barrel' ? 63 : 33,
    rect: [r(x - half - 0.18), 1.22, r(x + half + 0.18), r(back + 0.18)], overhang: 0.35, eaves, surface: `metal:${set.roof}`, items: [] })

  const windows = (id: string, span: number) => {
    const count = Math.max(1, Math.floor(span / 2.32))
    return range(count).map(i => ({ id: `${id}-${i}`, type: 'window', at: r((i + 0.5) * span / count),
      width: 1.36, sill: 0.78, height: 2.51, arch: 0.43, panes: 2, surface: iron }))
  }
  for (const side of [-1, 1]) {
    const west = side < 0
    const name = west ? 'parcels' : 'waiting'
    const a = r(x + side * half)
    const b = r(x + side * width / 2)
    const span = r(width / 2 - half)
    const s = 2.66
    const start = west ? 3 : 1
    wall(`${name}-wall`, hall[start]!, hall[(start + 1) % 4]!, wings
      ? [{ id: `to-${name}`, type: 'passage', at: r(length / 2 + side * 0.63), width: 2, sill: 0, height: 3.2, arch: 0.55 }]
      : windows(name, length))
    if (wings) {
      const w = Math.min(a, b)
      const e = Math.max(a, b)
      const wing = rect(w, s, e, back)
      rooms.push({ id: name, name: west ? 'Parcels office' : 'Waiting room', outline: wing, walls: brick, floor: 'planks' })
      for (const i of [0, west ? 3 : 1, 2]) {
        const id = `${name}-side-${i}`
        wall(id, wing[i]!, wing[(i + 1) % 4]!, windows(id, i % 2 ? back - s : span))
      }
      roofs.push({ id: `${name}-roof`, type: 'hip', rect: [r(w - 0.18), s - 0.18, r(e + 0.18), r(back + 0.18)],
        eaves: 4, pitch: 27, surface: `rooftiles:${set.roof}`, overhang: 0.39, items: [] })
      for (const z of [0.78, 3.73]) box((w + e) / 2 - x + side * 0.19, s - 0.24, z, span, 0.12, 0.16, stone, true)
      box(b - x - side * 0.85, back - 1.22, 4, 0.76, 0.68, 2.2, brick)
      box(b - x - side * 0.85, back - 1.22, 6.2, 0.91, 0.83, 0.18, stone, true)
    }
    const u = side * (half - 0.35)
    box(u, 1.06, 0, 0.78, 0.32, eaves, brick)
    box(u, 1.02, 0, 0.99, 0.4, 0.78, stone, true)
    box(u, 1.02, spring - 0.2, 0.99, 0.4, 0.24, stone, true)
    box(u, 1.02, eaves - 0.3, 0.99, 0.4, 0.3, stone, true)
  }

  // Fanlight with stone archivolt. Its spokes meet behind the clock.
  const arc = (d: number) => range(21).map(i => [r(d * Math.cos(i * Math.PI / 20)), r(d * Math.sin(i * Math.PI / 20))])
  parts.push({ shape: 'outline', outline: [...arc(radius + 0.38), ...arc(radius).reverse()], at: [0, 1.12, spring], thick: 0.2, surface: stone })
  for (const [u, z] of arc(radius).filter((_, i) => i % 2 === 0))
    parts.push({ shape: 'tube', path: [[0, 1.18, spring], [u, 1.18, r(z + spring)]], thick: [0.08, 0.095], surface: iron })
  const clock = 4.57
  const disk = (d: number, y: number, surface: string) => parts.push({
    shape: 'cylinder', size: [d, d, 0.13], at: [0, y, clock], rotate: [90, 0, 0], surface,
  })
  disk(1.86, 1.2, iron)
  disk(1.73, 1.1, set.accent)
  disk(1.58, 1, '#fff5cb')
  parts.push({ shape: 'box', size: [0.058, 0.04, 0.15], at: [0, 0.86, clock + 0.56], surface: iron, repeat: { count: 12, around: 'y', center: [0, 0, clock] } })
  for (const [angle, size] of [[dice.pick('hour', [-68, -55, -121]), 0.45], [dice.pick('minute', [51, 72, 131]), 0.65]])
    parts.push({ shape: 'box', size: [0.078, 0.07, size], at: [0, 0.82, clock], surface: iron, rotate: [0, angle, 0] })
  disk(0.17, 0.85, 'brass')
  box(0, 1.06, 2.92, 2 * half, 0.32, 0.46, stone, true)
  box(0, 0.88, 2.92, 4.25, 0.09, 0.46, iron)
  parts.push({ shape: 'text', text: dice.pick('place', ['HIGH BRIDGE', 'EAST BANK', 'NORTH QUAY', 'MILL END']),
    font: 'serif', size: [3.65, 0.02, 0.32], at: [0, 0.82, 2.99], surface: '#fff5cb' })

  // Keep the central bay free all the way from the front door to the train.
  const end = r(deep - 0.36)
  const run = end - back - 0.25
  const m = end - run / 2
  box(0, m, 0, width + 0.44, run + 0.1, 0.15, 'paving', true)
  box(0, end - 0.29, 0.15, width + 0.44, 0.15, 0.012, set.accent)
  const bays = 2 * Math.floor(width / 8) + 1
  const stride = (width - 1.6) / bays
  for (const i of range(bays + 1)) {
    const u = (i - bays / 2) * stride
    box(u, m, 0.15, 0.17, 0.17, 3.49, iron)
    box(u, m, 0.15, 0.32, 0.32, 0.56, iron, true)
    for (const sign of [-1, 1])
      parts.push({ shape: 'tube', path: [[r(u), r(m), 2.56], [r(u), r(m + sign * 1.38), 3.62]], thick: [0.1, 0.1], surface: iron })
    box(u, m, 3.57, 0.15, run, 0.18, iron)
  }
  for (const y of [end, m, end - run]) box(0, y, 3.56, width + 0.54, 0.12, 0.23, iron)
  const bars = Math.round(width / 0.91)
  for (const i of range(bars + 1)) box((i / bars - 0.5) * width, m, 3.75, 0.06, run, 0.1, iron)
  box(0, m, 3.79, width + 0.55, run, 0.045, set.canopy === 'glass' ? 'glass:#92bbbe' : `metal:${set.roof}`)
  return {
    version: 1, name: wings ? 'Terminus' : 'Country halt', materials: {}, roofs,
    floors: [{ id: 'ground', name: 'Station', height, rooms, walls }],
    objects: [
      { id: 'ironwork', name: 'Clock, stonework and platform', type: 'custom', parts, position: [x, 0], rotation: 0 },
      { id: 'seat', type: 'bench', floor: 'ground', position: [r(x - half + 0.8), r(front + 1.54)], rotation: 90, size: [1.82, 0.56, 0.85], surface: `wood:${set.wood}` },
    ],
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'gravel', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
