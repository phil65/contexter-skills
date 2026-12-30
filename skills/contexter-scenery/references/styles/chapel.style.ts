import type { House } from 'formhouse'
import type { Dice, OptionsOf, Refusal, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'A white Alpine village chapel with arched windows and an onion dome on a slender clock tower',
  roles: ['church', 'landmark', 'tower'],
  tags: ['central-european', 'village', 'countryside', 'stone', 'metal'],
} as const
export const room = { wide: [9, 15], deep: 16 }
export const outside = { gardens: 'none' }

export const options = {
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Limewash on the nave and bell tower',
  },
  roof: { type: 'string', format: 'color', default: '#773f34', description: 'Tiles over the nave' },
  metal: { type: 'string', format: 'color', default: '#3b3d40', description: 'Sheet metal on the onion dome' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Pews and altar table' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Paint on the door and clock surround' },
} as const

const r = x => Math.round(x * 1000) / 1000
const range = n => Array.from({ length: n }, (_, i) => i)
const sides = [-1, 1]

export default function chapel({ wide, deep }: StylePlot, dice: Dice, set: OptionsOf<typeof options>): House | Refusal {
  if (wide < 9 || deep < 10)
    return { at: wide < 9 ? 'plot.wide' : 'plot.deep', refuse: 'The nave and porch need at least 9 × 10 m' }
  const plaster = 'plaster:' + (set.walls === 'mixed' ? dice.pick('wash', ['#fff8e6', '#fffdf5', '#f8ebcc'])
    : set.walls === 'white' ? '#ffffff' : set.walls === 'yellow' ? '#f4d78f' : set.walls)
  const trim = 'plaster:#dcbb86'
  const wood = 'wood:' + set.wood
  const paint = 'wood:' + set.accent
  const dark = '#312921'
  const metal = 'metal:' + set.metal
  const mid = r(wide / 2)
  const half = Math.min(4.15, mid - 1.1)
  const front = 2.5
  const back = r(Math.min(deep - 1, 16))
  const length = back - front
  const pitch = 40
  const eaves = 5.85
  const rise = (half + 0.18) * Math.tan(pitch * Math.PI / 180)
  const corners = [[mid - half, front], [mid + half, front], [mid + half, back], [mid - half, back]].map(p => p.map(r))
  const bays = Math.max(2, Math.floor(length / 3))
  const span = length / bays
  const lights = name => range(bays).map(i => ({
    id: name + '-' + i, type: 'window', at: r((i + 0.5) * span), width: 1.28, sill: 1.53, height: 3.08,
    arch: 0.64, panes: 2, surface: dark,
  }))
  const entry = [
    { id: 'front-door', type: 'door', at: half, width: 1.65, sill: 0, height: 2.87, arch: 0.64, surface: paint },
    { id: 'rose', type: 'window', at: half, width: 1.46, height: 1.46, sill: 3.68, round: 0.73, surface: dark },
  ]
  const rear = sides.map(side => ({
    id: 'choir' + side, type: 'window', at: r(half + side * 1.96), width: 1, sill: 1.68, height: 2.83, arch: 0.5, surface: dark,
  }))
  const walls = [entry, lights('east'), rear, lights('west')].map((openings, i) => ({
    id: 'nave-' + i, from: corners[i], to: corners[(i + 1) % 4], openings, thickness: 0.36, surface: plaster, exterior: true,
  }))
  const parts = []
  const box = (x, y, z, w, d, h, surface, rest = false) => parts.push({
    shape: 'box', at: [x, y, z].map(r), size: [w, d, h].map(r), surface, ...(rest && { rest }),
  })
  for (const y of [front, back])
    parts.push({ shape: 'outline', at: [0, y, eaves], thick: 0.36, surface: plaster,
      outline: [[-half - 0.18, 0], [half + 0.18, 0], [0, r(rise)]] })
  for (const side of sides) {
    const x = side * (half + 0.29)
    for (const i of range(bays + 1)) {
      box(x, front + i * span, 0, 0.22, 0.42, 5.62, trim)
      box(x + side * 0.06, front + i * span, 0, 0.34, 0.56, 0.69, 'stone', true)
    }
    box(x + side * 0.05, (front + back) / 2, 5.39, 0.32, length + 0.54, 0.23, trim)
    box(side * (half - 0.15), front - 0.26, 0, 0.6, 0.16, eaves, trim)
    box(side * 1.38, 0.96, 0, 0.31, 0.31, 2.78, trim)
    box(side * 1.38, 0.96, 0, 0.41, 0.41, 0.52, 'stone', true)
    box(side * 1.38, 1.56, 2.78, 0.34, 1.52, 0.2, wood)
  }
  box(0, 2.22, 5.46, half * 2 + 0.7, 0.2, 0.19, trim)
  parts.push({ shape: 'ring', at: [0, 2.23, 3.74], size: [1.74, 0.17, 1.74], surface: trim })

  // A ridge turret with louvres above each clock face. Its base disappears into the roof.
  const y = front + 1.76
  const clock = r(eaves + rise + 1.3)
  const shoulder = clock + 4.12
  const tier = (z, w, h, surface) => box(0, y, z, w, w, h, surface)
  tier(eaves, 3.12, shoulder - eaves, plaster)
  tier(clock - 1.27, 3.36, 0.19, trim)
  tier(clock + 1.07, 3.29, 0.13, trim)
  tier(shoulder - 0.24, 3.44, 0.24, trim)
  tier(shoulder, 3.64, 0.16, metal)
  for (const a of sides) for (const b of sides)
    box(a * 1.46, y + b * 1.46, clock - 1.14, 0.27, 0.27, 5.04, trim)
  const repeat = { count: 4, around: 'z', center: [0, y, 0] }
  function face(shape, u, v, z, surface) {
    parts.push({ ...shape, surface, at: [u, y - 1.56 - v, z].map(r), repeat })
  }
  const arch = range(11).map(i => [r(0.61 * Math.cos(i * Math.PI / 10)), r(1.38 + 0.61 * Math.sin(i * Math.PI / 10))])
  face({ shape: 'outline', outline: [[-0.61, 0], [0.61, 0], ...arch], thick: 0.08 }, 0, 0, clock + 1.52, dark)
  for (const i of range(7))
    face({ shape: 'box', size: [1.15, 0.13, 0.09] }, 0, 0.06, clock + 1.59 + i * 0.2, wood)
  for (const [d, v, color] of [[1.94, 0, paint], [1.72, 0.07, dark], [1.57, 0.14, '#fff3ce']])
    face({ shape: 'cylinder', size: [d, d, 0.08], rotate: [90, 0, 0] }, 0, v, clock, color)
  for (const turn of range(12)) {
    const a = turn * Math.PI / 6
    face({ shape: 'box', rotate: [0, turn * 30, 0], size: [0.05, 0.04, 0.13] },
      0.57 * Math.sin(a), 0.23, clock + 0.57 * Math.cos(a), dark)
  }
  for (const [angle, size] of [[-60, 0.45], [53, 0.64]])
    face({ shape: 'box', rotate: [0, angle, 0], size: [0.08, 0.06, size] }, 0, 0.25, clock, dark)
  parts.push({ shape: 'turned', at: [0, y, r(shoulder + 0.16)], size: [4.1, 4.1, 5.6], surface: metal,
    profile: [[0.86, 0], [0.69, 0.05], [0.65, 0.1], [0.82, 0.16], [0.96, 0.24], [1, 0.31], [0.95, 0.4],
      [0.81, 0.47], [0.47, 0.57], [0.25, 0.66], [0.12, 0.75], [0.05, 1]] },
    { shape: 'sphere', at: [0, y, r(shoulder + 5.68)], size: [0.51, 0.51, 0.51], surface: 'brass' })
  box(0, y, shoulder + 6, 0.11, 0.11, 1.63, 'brass')
  box(0, y, shoulder + 6.99, 1.04, 0.11, 0.12, 'brass')

  const objects = [{ id: 'tower', name: 'Bell tower and porch', type: 'custom', parts, position: [mid, 0], rotation: 0 }]
  for (const side of sides) for (let i = 0; i < Math.floor((length - 4.4) / 1.1); i++) {
    objects.push({ id: 'pew' + side + '-' + i, type: 'bench', floor: 'ground', surface: wood, rotation: 180,
      position: [r(mid + side * half / 2), r(front + 2.22 + 1.1 * i)], size: [r(half - 1.62), 0.53, 0.91] })
  }
  objects.push({ id: 'altar', type: 'table', floor: 'ground', position: [mid, r(back - 1.44)],
    size: [2.28, 0.85, 0.95], surface: wood, rotation: 0 })
  const roof = (id, rect, z, pitch) => ({ id, type: 'gable', ridge: 'y', eaves: z, pitch, rect: rect.map(r),
    overhang: 0.38, thickness: 0.16, surface: 'rooftiles:' + set.roof, items: [] })
  return {
    version: 1, name: 'Mountain chapel', materials: {}, objects,
    floors: [{ id: 'ground', name: 'Chapel', elevation: 0.2, height: 5.65, walls,
      rooms: [{ id: 'nave', name: 'Nave', outline: corners, floor: 'tiles:#c8bfb1', walls: plaster }] }],
    roofs: [roof('nave-roof', [mid - half - 0.18, front - 0.18, mid + half + 0.18, back + 0.18], eaves, pitch),
      roof('porch', [mid - 1.55, 0.81, mid + 1.55, 1.94], 2.98, 21)],
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
