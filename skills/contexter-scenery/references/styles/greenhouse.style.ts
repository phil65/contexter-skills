import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// Single-span houses have eaves at 2.5 m, a 30 degree roof and glazing bars about 60 cm apart.
// To clear the crown of a palm, raise the eaves and carry the bars round to a ventilator.
export const meta = {
  about: 'A garden glasshouse or a domed palm house with iron ribs, glazed doors and a lantern vent',
  roles: ['greenhouse', 'landmark'],
  tags: ['victorian', 'garden', 'metal', 'glass'],
} as const
export const room = { wide: [11, 19], deep: 20 }
export const outside = { gardens: 'none' }
export const options = {
  kind: { type: 'string', enum: ['auto', 'garden', 'palm'], default: 'auto', description: 'A pitched roof or a dome, automatically a dome from 11 × 11 m' },
  metal: { type: 'string', format: 'color', default: '#3b3d40', description: 'Cast iron posts, glazing bars and finials' },
  roof: { type: 'string', format: 'color', default: '#afd9d8', description: 'Tint of the roof glass' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Brick plinth below the glass',
  },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Frames of the glazed doors' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Gilding at the ridge' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export default function greenhouse({ wide, deep }: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  const palm = set.kind === 'palm' || (set.kind === 'auto' && Math.min(wide, deep) >= 11)
  if (palm && Math.min(wide, deep) < 11)
    return { at: wide < 11 ? 'plot.wide' : 'plot.deep', refuse: 'the palm house needs 11 × 11 m, or set kind to garden' }
  if (deep < 7) return { at: 'plot.deep', refuse: 'give the garden glasshouse at least 7 m of depth' }

  const color = set.walls === 'mixed' ? dice.pick('wash', ['#a26549', '#af7355', '#955f42'])
    : set.walls === 'yellow' ? '#e2bd78' : set.walls
  const iron = `iron:${set.metal}`
  const glass = `glass:${set.roof}`
  const foot = `brick:${color}`
  const green = dice.pick('green', ['#487639', '#376445', '#718b3b'])
  const x = r(wide / 2)
  const a = palm ? r(Math.min(wide, deep) / 2 - 0.9) : r(Math.min(wide / 2 - 0.58, 4))
  const b = palm ? a : r(deep / 2 - 0.78)
  const y = r(b + 0.78)
  const eaves = palm ? r(2.4 + a * 0.52) : 2.55
  const n = palm ? 12 : 4
  const parts: any[] = []
  const objects: any[] = []
  const outline = range(n).map(i => {
    const t = (2 * i - 1) * Math.PI / n
    return [r(x + a * Math.sin(t) / Math.cos(Math.PI / n)), r(y - b * Math.cos(t) / Math.cos(Math.PI / n))]
  })

  const walls = outline.map((from, i) => {
    const half = r((i % 2 ? b : a) * Math.tan(Math.PI / n))
    const openings = []
    const door = i === 0 || i === n / 2
    const span = door ? half - 0.69 : 2 * half
    if (door) openings.push({ id: i ? 'back-door' : 'front-door', type: 'glassdoor', at: half, width: 1.26,
      height: 2.22, panes: 2, sill: 0, surface: `wood:${set.wood}` })
    if (door && palm) openings.push({ id: `fan-${i}`, type: 'window', at: half, width: 1.26, height: r(eaves - 2.7), sill: 2.4, panes: 2, surface: iron })
    const bays = Math.ceil(span / 3.6)
    const w = span / bays
    for (const start of door ? [0, half + 0.69] : [0]) {
      for (const j of range(bays)) {
        const width = r(w - 0.17)
        if (width < 0.35) continue
        openings.push({ id: `glass-${i}-${openings.length}`, type: 'window', width, height: r(eaves - 0.88),
          sill: 0.62, at: r(start + (j + 0.5) * w), panes: Math.max(1, Math.round(width / 0.63)), surface: iron })
      }
    }
    const turn = 2 * Math.PI * i / n
    const d = (i % 2 ? a : b) + 0.1
    const heights = palm ? [0.7, 2.48, r(eaves - 0.1)] : [0.7, eaves - 0.1]
    for (const z of heights) {
      if (door && z < 2.4) continue
      parts.push({ shape: 'box', size: [r(2 * half + 0.2), 0.09, 0.12], surface: iron, rest: true,
        at: [r(d * Math.sin(turn)), r(y - d * Math.cos(turn)), z], rotate: r(360 * i / n) })
    }
    return { id: `wall-${i}`, from, to: outline[(i + 1) % n], thickness: 0.12, exterior: true, surface: foot, openings }
  })

  function palmHouse() {
    const radius = r(a / Math.cos(Math.PI / n) + 0.09)
    const h = r(a * 0.85)
    const z = r(eaves + 0.17)
    const top = r(z + h)
    const around = (count: number) => ({ count, around: 'z', center: [0, y, 0] })
    parts.push(
      { shape: 'cylinder', size: [radius * 2, radius * 2, 0.18], at: [0, y, eaves], surface: iron,
        cut: [{ shape: 'cylinder', size: [2 * a - 0.18, 2 * a - 0.18, 0.26], at: [0, y, eaves - 0.04] }] },
      { shape: 'sphere', half: true, hollow: 0.025, size: [2 * radius, 2 * radius, h], at: [0, y, z], surface: glass },
      { shape: 'tube', path: range(11).map(i => {
        const t = i * Math.PI / 21
        return [r(radius * Math.cos(t)), y, r(z + h * Math.sin(t))]
      }), sharp: true, thick: [0.084, 0.115], surface: iron, repeat: around(36) },
    )
    for (const i of range(7)) {
      const t = (i + 1) * Math.PI / 18
      const d = r(2 * radius * Math.cos(t))
      parts.push({ shape: 'ring', thick: 0.068, size: [d, d, 0.074], at: [0, y, r(z + h * Math.sin(t) - 0.037)], surface: iron })
    }
    // A louvred cap over the hot air outlet.
    parts.push(
      { shape: 'cylinder', size: [2, 2, 1.19], at: [0, y, top - 0.18], surface: glass },
      { shape: 'box', size: [0.11, 0.1, 1.21], at: [1, y, top - 0.18], surface: iron, repeat: around(12) },
      { shape: 'cylinder', size: [2.28, 2.28, 0.09], at: [0, y, top - 0.16], surface: iron, repeat: { count: 4, step: [0, 0, 0.32] } },
      { shape: 'cone', size: [2.76, 2.76, 0.88], at: [0, y, top + 0.98], surface: iron },
      { shape: 'turned', size: [0.42, 0.42, 1.07], at: [0, y, top + 1.72], surface: set.accent,
        profile: [[0.38, 0], [1, 0.29], [0.42, 0.49], [0, 1]] },
    )
    // Low beds follow the drum. Leave an aisle between both doors.
    for (const i of range(12)) {
      if (i % 6 === 0) continue
      const angle = i * Math.PI / 6
      const spread = r((a - 1.32) * 0.46)
      const bed: any[] = [
        { shape: 'box', size: [spread, 0.82, 0.52], surface: foot, rest: true },
        { shape: 'box', size: [spread + 0.1, 0.92, 0.08], at: [0, 0, 0.52], surface: 'stone', rest: true },
      ]
      for (const side of [-1, 1]) {
        const u = side * spread / 4
        const h = r(dice.between(`fern-${i}-${side}`, 0.53, 1.32))
        bed.push({ shape: 'hull', points: [[u, 0, 0.59], [u - 0.19, 0.26, 0.79], [u + 0.19, 0.26, 0.79],
          [u, 0.41, 0.6 + h], [u, 0.31, 0.96]], surface: side < 0 ? green : '#689242',
          repeat: { count: 6, around: 'z', center: [u, 0, 0] } })
      }
      objects.push({ id: `bed-${i}`, name: 'Ferns', type: 'custom', floor: 'ground', parts: bed, rotation: 30 * i,
        position: [r(x + (a - 0.79) * Math.sin(angle)), r(y - (a - 0.79) * Math.cos(angle))] })
    }
    const height = r(eaves - 1.85)
    for (const side of [-1, 1]) {
      const tree: any[] = [
        { shape: 'cylinder', size: [1.32, 1.32, 0.8], top: 1.18, surface: 'ceramic:#ac6942', rest: true },
        { shape: 'cylinder', size: [0.42, 0.42, height - 0.8], at: [0, 0, 0.8], top: 0.64, surface: 'bark' },
      ]
      for (const k of [0, 1]) tree.push({
        shape: 'tube', thick: [0.54, 0.08], widths: [0.1, 0.63, 1, 0.7, 0.02], surface: k ? green : '#325930',
        path: [[0, 0, height], [0, 0.46, height + 0.4], [0, 0.95, height + 0.55 + k * 0.4],
          [0, 1.41, height + 0.36 + k * 0.62], [0, 1.83, height - 0.53 + k * 1.2]], rotate: 24 * k, repeat: { count: 8, around: 'z' },
      })
      objects.push({ id: side < 0 ? 'west-palm' : 'east-palm', type: 'custom', floor: 'ground',
        name: 'Palm', size: [Math.min(3.66, r(a * 0.62)), Math.min(3.66, r(a * 0.62)), r(height + 1.2)], position: [r(x + side * a * 0.41), y], rotation: 0, parts: tree })
    }
  }

  function garden() {
    const z = r(eaves + 0.1)
    const rise = r(a * Math.tan(Math.PI / 6))
    const ridge = r(z + rise)
    const bays = Math.round(2 * b / 0.74)
    const bars = Math.round(a / 0.63)
    const along = { count: bays + 1, step: [0, r(2 * b / bays), 0] }
    for (const side of [-1, 1]) {
      const end = r(y + side * b)
      const u = r(side * a)
      parts.push(
        { shape: 'outline', outline: [[-a, 0], [a, 0], [0, rise]], at: [0, end, z], thick: 0.03, surface: glass },
        { shape: 'box', size: [2 * a + 0.25, 0.16, 0.12], at: [0, end, eaves], surface: iron },
        { shape: 'box', size: [0.17, 2 * b + 0.2, 0.12], at: [u, y, eaves], surface: iron },
        { shape: 'box', size: [r(a / Math.cos(Math.PI / 6)), 2 * b, 0.025], rotate: [0, side * 30, 0],
          at: [u / 2, y, z + rise / 2], surface: glass },
        { shape: 'tube', path: [[u, y - b, z + 0.06], [0, y - b, ridge + 0.06]], thick: [0.063, 0.08], surface: iron, repeat: along },
        { shape: 'turned', size: [0.29, 0.29, 0.63], profile: [[1, 0], [0.3, 0.24], [0.65, 0.47], [0, 1]],
          at: [0, end, ridge + 0.12], surface: set.accent },
      )
      for (let i = 1; i < bars * 2; i++) {
        const f = i / bars - 1
        parts.push({ shape: 'box', size: [0.054, 0.09, r(rise * (1 - Math.abs(f)))], at: [r(a * f), end, z], surface: iron })
      }
      for (const f of [0.33, 0.66]) parts.push({ shape: 'box', size: [0.065, 2 * b, 0.08],
        at: [r(f * u), y, r(z + (1 - f) * rise)], surface: iron })
      const rows = Math.min(7, Math.floor(b))
      for (const i of range(rows)) objects.push({ id: `pot-${side + 1}-${i}`, type: 'plant', floor: 'ground',
        position: [r(x + side * (a - 0.85)), r(y - b + (i + 0.5) * 2 * b / rows)], rotation: 0,
        surface: green, size: [0.68, 0.68, r(dice.between(`plant-${i}`, 0.86, 1.65))] })
    }
    parts.push({ shape: 'box', size: [0.2, 2 * b + 0.24, 0.17], at: [0, y, ridge], surface: iron })
  }
  if (palm) palmHouse()
  else garden()
  objects.push({ id: 'glazing', type: 'custom', name: 'Iron and glass', position: [x, 0], rotation: 0, parts })
  return {
    version: 1, name: palm ? 'Palm house' : 'Garden glasshouse', materials: {}, objects, roofs: [],
    floors: [{ id: 'ground', name: 'Ground floor', height: r(eaves - 0.15), walls,
      rooms: [{ id: 'garden', name: 'Winter garden', outline, walls: foot, floor: 'tiles:#b8ac90' }] }],
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
