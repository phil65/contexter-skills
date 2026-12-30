import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A coastal light. About 19 m to the gallery, 6 m across the foot and 4 m across the lantern.
// The tower loses a little of its girth at each course under a floor.
export const meta = {
  about: 'A banded light with a glazed lantern, a gallery on brackets and a cottage for the keeper',
  roles: ['lighthouse', 'landmark'],
  tags: ['coast', 'harbour', 'stone', 'glass'],
} as const
export const room = { wide: [9, 17], deep: 16 }
export const outside = { gardens: 'none' }
export const options = {
  storeys: { type: 'integer', minimum: 4, maximum: 8, default: 6, description: 'Storeys below the lantern' },
  mark: { type: 'string', enum: ['bands', 'belt', 'plain'], default: 'bands', description: 'Daymark painted around the tower' },
  shape: { type: 'string', enum: ['round', 'square'], default: 'round', description: 'Plan of the tower below the gallery' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Limewash on the tower and cottage',
  },
  roof: { type: 'string', format: 'color', default: '#b83427', description: 'Daymark, dome and tiles of the cottage' },
  metal: { type: 'string', format: 'color', default: '#3b3d40', description: 'Gallery, railings and lantern frame' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Cottage window frames' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Paint on the doors' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export default function lighthouse({ wide, deep }: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  const beside = wide >= 14
  if (wide < 9 || deep < (beside ? 9 : 15))
    return { at: wide < 9 ? 'plot.wide' : 'plot.deep', refuse: 'the tower and cottage need 9 × 15 m, or 14 × 9 m side by side' }

  const color = set.walls === 'mixed' ? dice.pick('wash', ['#fff7de', '#fffcf4', '#f2f2eb'])
    : set.walls === 'yellow' ? '#e2bd78' : set.walls
  const white = `plaster:${color}`
  const iron = `iron:${set.metal}`
  const stone = dice.pick('stone', ['stone:#868688', 'stone:#968572', 'stone:#807970'])
  const left = dice.chance('left', 0.5)
  const x = r(left ? 3.65 : wide - 3.65)
  const y = r(beside ? Math.min(7, deep - 3.6) : 11)
  const rise = dice.pick('rise', [3, 3.15, 3.3])
  const top = set.storeys
  const deck = r(0.15 + top * rise)
  const parts: any[] = []
  const objects: any[] = []
  const floors: any[] = []
  const around = (count: number) => ({ count, around: 'z', center: [0, y, 0] })
  function polygon(n: number, radius: number) {
    return range(n).map(i => {
      const a = (2 * i - 1) * Math.PI / n
      const d = radius / Math.cos(Math.PI / n)
      return [r(d * Math.sin(a)), r(-d * Math.cos(a))]
    })
  }
  function course(n: number, radius: number, hole: number, z: number, thick: number, surface: string) {
    parts.push({ shape: 'outline', flat: true, outline: polygon(n, radius), holes: [polygon(n, hole)],
      thick, surface, at: [0, y, r(z)], rest: true })
  }

  for (let k = 0; k <= top; k++) {
    const light = k === top
    const n = light ? 8 : set.shape === 'round' ? 12 : 4
    const id = light ? 'lantern' : `floor-${k}`
    const radius = light ? 2 : r(2.72 - 0.59 * k / (top - 1))
    const outline = polygon(n, radius).map(([u, v]) => [r(x + u), r(y + v)])
    const red = set.mark === 'bands' ? k % 2 === 1 : set.mark === 'belt' && k === Math.floor(top / 2)
    const surface = light ? iron : red ? `plaster:${set.roof}` : white
    const z = r(0.15 + rise * k)
    const thickness = light ? 0.1 : 0.44
    const at = r(radius * Math.tan(Math.PI / n))
    const walls = outline.map((from, i) => {
      const openings = []
      if (i === 0 && (!k || light))
        openings.push({ id: light ? 'gallery-door' : 'front-door', type: light ? 'glassdoor' : 'door', at, width: light ? 0.92 : 0.94, sill: 0, height: 2.26, surface: set.accent })
      else if (light || i % (n / 4) === 0 && i !== n / 2)
        openings.push({ id: `window-${k}-${i}`, type: 'window', at, width: light ? 1.48 : 0.65, sill: light ? 0.55 : 0.92,
          height: light ? 1.88 : 1.32, surface: light ? iron : '#41464a', ...(light ? {} : { arch: 0.24 }) })
      return { id: `wall-${k}-${i}`, from, to: outline[(i + 1) % n], thickness, surface, exterior: true, openings }
    })
    floors.push({ id, name: light ? 'Lantern' : `Level ${k + 1}`, height: light ? 2.55 : r(rise - 0.25), walls,
      rooms: [{ id: `tower-${k}`, name: light ? 'Light room' : 'Tower', outline, floor: 'planks', walls: white }] })
    if (light) break
    objects.push({ id: `stairs-${k}`, type: 'spiralstairs', floor: id, position: [x, r(y + 0.49)], size: [1.84, 1.84, rise], rotation: -45, surface: iron })
    if (k) course(n, radius + 0.38, radius - 0.1, z - 0.25, 0.27, surface)
  }

  // The glass sits on a low iron drum. The rail goes all round the door to the gallery.
  course(12, 3.23, 1.8, deck - 0.27, 0.27, iron)
  parts.push(
    { shape: 'outline', outline: [[2.31, -1.15], [2.31, -0.25], [3.19, -0.25], [2.8, -0.48]], rotate: 105, thick: 0.14,
      at: [0, y, deck], surface: iron, repeat: around(12) },
    { shape: 'box', size: [0.065, 0.065, 1.08], at: [0, r(y - 3.15), deck], surface: iron, repeat: around(24) },
    ...[0.53, 1.05].map(h => ({ shape: 'ring', size: [6.36, 6.36, 0.07], at: [0, y, r(deck + h - 0.035)], surface: iron })),
    { shape: 'turned', size: [4.78, 4.78, 1.78], at: [0, y, r(deck + 2.53)], surface: `metal:${set.roof}`,
      profile: [[1, 0], [1, 0.09], [0.91, 0.13], [0.82, 0.38], [0.6, 0.65], [0.21, 0.86], [0.21, 1]] },
    { shape: 'sphere', size: [0.48, 0.48, 0.48], at: [0, y, r(deck + 4.27)], surface: 'brass' },
    { shape: 'cylinder', size: [0.07, 0.07, 1.18], at: [0, y, r(deck + 4.5)], surface: iron },
    { shape: 'turned', size: [1, 1, 0.84], at: [0.83, y - 0.77, deck], profile: [[1, 0], [0.5, 0.2], [0.38, 0.8], [1, 1]], surface: 'brass' },
    { shape: 'sphere', size: [1.06, 1.06, 1.41], at: [0.83, y - 0.77, r(deck + 0.82)], surface: '#ffcd62', glow: true },
    { shape: 'cylinder', size: [1.01, 1.01, 0.14], at: [0.83, y - 0.77, r(deck + 2.13)], surface: 'brass' },
    { shape: 'ring', size: [1.09, 1.09, 0.04], at: [0.83, y - 0.77, r(deck + 1.36)], surface: 'brass',
      repeat: { count: 3, step: [0, 0, 0.14] } },
  )
  objects.push({ id: 'beacon', name: 'Light and gallery', type: 'custom', position: [x, 0], rotation: 0, parts })

  // On a narrow headland the cottage turns its back to the tower. Leave a path beside it.
  const w = r(Math.min(wide - (beside ? 8.6 : 3.4), 7.6))
  const a = r(left ? wide - 0.7 - w : 0.7)
  const b = r(a + w)
  const outline = [[a, 1], [b, 1], [b, 5.9], [a, 5.9]]
  const ground = floors[0]
  ground.rooms.push({ id: 'cottage', name: 'Keeper’s house', outline, floor: 'planks', walls: white })
  ground.walls.push(...outline.map((from, i) => {
    const span = i % 2 ? 4.9 : w
    const openings: any[] = (i % 2 ? [0.5] : [0.21, 0.79]).map((f, j) => ({
      id: `sash-${i}-${j}`, type: 'window', width: 1, height: 1.45, sill: 0.83, at: r(span * f), panes: 2, surface: `wood:${set.wood}`, shutters: set.metal,
    }))
    if (!i) openings.push({ id: 'keeper-door', type: 'door', at: r(w / 2), width: 1, height: 2.2, sill: 0, surface: set.accent })
    return { id: `cottage-${i}`, from, to: outline[(i + 1) % 4], exterior: true, thickness: 0.32, surface: white, openings }
  }))
  const eaves = r(rise - 0.1)
  objects.push({ id: 'chimney', type: 'custom', position: [a, 0], rotation: 0, parts: [
    { shape: 'box', size: [0.7, 0.57, 2.9], at: [0.7, 3.45, eaves], surface: stone },
    { shape: 'box', size: [0.83, 0.7, 0.18], at: [0.7, 3.45, r(eaves + 2.9)], surface: '#53433c', rest: true },
  ] })
  return {
    version: 1, name: 'Lighthouse', materials: {}, objects, floors,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
    roofs: [{ id: 'cottage-roof', type: 'gable', ridge: 'x', rect: [r(a - 0.16), 0.84, r(b + 0.16), 6.06], eaves, pitch: 36, overhang: 0.35, surface: `rooftiles:${set.roof}`, items: [] }],
  } as House
}
