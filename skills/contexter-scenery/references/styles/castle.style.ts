import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A border tower house. A full barmkin is about 18 m across, its wall a metre thick and 5.5 m high.
export const meta = {
  about: 'A stone keep with a flag above its battlements, a walled yard and towers guarding the gate',
  roles: ['castle', 'tower', 'landmark'],
  tags: ['medieval', 'northern-european', 'stone'],
} as const
export const room = { wide: [9, 24], deep: 24 }
export const outside = { gardens: 'none' }
export const options = {
  keep: { type: 'string', enum: ['square', 'round'], default: 'square', description: 'Plan of the great tower' },
  storeys: { type: 'integer', minimum: 3, maximum: 5, default: 4, description: 'Floors in the keep' },
  crowns: { type: 'string', enum: ['battlements', 'spires', 'mixed'], default: 'mixed', description: 'Open parapets or steep roofs over the towers' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Local stone',
  },
  roof: { type: 'string', format: 'color', default: '#394756', description: 'Slate on spires and lead on flat roofs' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Keep door and flagstaff' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Colour of the pennant and gate shields' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export default function castle({ wide, deep, slope }: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  if (wide < 9 || deep < 9) return { at: wide < 9 ? 'plot.wide' : 'plot.deep', refuse: 'the keep needs at least 9 × 9 m' }

  const color = set.walls === 'mixed' ? dice.pick('wash', ['#baab90', '#aa9e88', '#c8bcaa'])
    : set.walls === 'yellow' ? '#e2bd78' : set.walls
  const yard = wide >= 15 && deep >= 17
  const ring = yard && wide >= 20 && deep >= 20
  const stone = `stone:${color}`
  const coping = dice.pick('coping', ['stone:#dbc9a7', 'stone:#cfbc9f', 'stone:#d7cebb'])
  const oak = `wood:${set.wood}`
  const slate = `rooftiles:${set.roof}`
  const parts: any[] = []
  const objects: any[] = []
  const floors = range(set.storeys).map(k => ({
    id: `floor-${k}`, name: k ? `Level ${k + 1}` : 'Ground floor', height: k ? 3.25 : 4.5, walls: [] as any[], rooms: [] as any[],
  }))
  const level = (k: number) => k ? r(4.9 + (k - 1) * 3.5) : 0.15
  const box = (x: number, y: number, z: number, w: number, d: number, h: number, surface: string, rotate = 0) =>
    parts.push({ shape: 'box', size: [w, d, h].map(r), at: [x, y, z].map(r), surface, rotate, rest: true })

  function tower(name: string, x: number, y: number, radius: number, door: number) {
    const great = name === 'keep'
    const n = great ? (set.keep === 'square' ? 4 : 8) : 8
    const storeys = great ? set.storeys : 2
    const thickness = great ? 1.05 : 0.54
    const outer = radius + thickness / 2
    const half = r(radius * Math.tan(Math.PI / n))
    const outline = range(n).map(i => {
      const t = (2 * i - 1) * Math.PI / n
      const d = radius / Math.cos(Math.PI / n)
      return [r(x + d * Math.sin(t)), r(y - d * Math.cos(t))]
    })
    for (const k of range(storeys)) {
      const floor = floors[k]!
      const id = `${name}-${k}`
      floor.rooms.push({ id, name: great ? 'Keep' : 'Guard room', outline, walls: stone, floor: k ? 'planks' : 'paving' })
      if (k + 1 < storeys) objects.push({ id: `stairs-${id}`, type: 'spiralstairs', floor: floor.id, rotation: great ? 0 : door * 45 - 90, turn: 315,
        position: [x, great ? r(y + 1.1) : y], size: great ? [2.4, 2.4, k ? 3.5 : 4.75] : [1.84, 1.84, 4.75], surface: coping })
      for (const [i, from] of outline.entries()) {
        const openings = []
        if (!k && i === door)
          openings.push({ id: great ? 'front-door' : `door-${name}`, type: 'door', at: half, width: great ? 1.32 : 0.94, height: great ? 2.9 : 2.3, arch: 0.42, sill: 0, surface: oak })
        else if ((great && !(i === n / 2 && k < storeys - 1) && i % (n / 4) === 0) || !great && k && i % 2 === 0) {
          const hall = great && k >= storeys - 2
          for (const off of n === 4 ? [-1.52, 1.52] : [0]) {
            openings.push({ id: `light-${id}-${i}-${openings.length}`, type: 'window', at: r(half + off),
              width: hall ? 0.84 : 0.28, height: hall ? 1.84 : 1.24, arch: hall ? 0.56 : 0.12, sill: k ? 1.01 : 1.84, surface: oak, panes: hall ? 2 : 1 })
          }
        }
        floor.walls.push({ id: `wall-${id}-${i}`, from, to: outline[(i + 1) % n], exterior: true, thickness, surface: stone, openings })
      }
    }

    // Corbels carry the projecting parapet. One merlon straddles each corner.
    const z = level(storeys) - 0.25
    const edge = outer + 0.23
    const span = 2 * edge * Math.tan(Math.PI / n)
    const teeth = Math.max(2, Math.round(span / 1.42))
    const round = { count: n, around: 'z', center: [x, y, 0] }
    const row = { count: teeth, step: [r(span / teeth), 0, 0] }
    const spire = set.crowns === 'spires' || set.crowns === 'mixed' && !great && (!ring || y < deep / 2)
    const lid = range(n).map(i => {
      const t = (2 * i - 1) * Math.PI / n
      return [r(edge * Math.sin(t) / Math.cos(Math.PI / n)), r(-edge * Math.cos(t) / Math.cos(Math.PI / n))]
    })
    parts.push({ shape: 'outline', flat: true, outline: lid, thick: 0.32, surface: spire ? coping : `metal:${set.roof}`, at: [x, y, r(z)], rest: true })
    const step = span / teeth
    parts.push(
      { shape: 'box', size: [0.34, 0.22, 0.32], at: [r(x - span / 2 + step / 2), r(y - outer - 0.11), r(z - 0.32)], surface: coping, repeat: [row, round] },
      { shape: 'box', size: [r(span), 0.54, 0.58], at: [x, r(y - edge + 0.27), r(z + 0.32)], surface: stone, repeat: round, rest: true },
    )
    if (!spire || great) parts.push({ shape: 'box', size: [r(step * 0.57), 0.54, 0.82],
      at: [r(x - span / 2 + step * 0.28), r(y - edge + 0.27), r(z + 0.9)], surface: stone, repeat: [row, round], rest: true })
    const peak = spire ? edge * 1.72 : 0
    if (spire) {
      const w = r(2 * (edge + (great ? -0.5 : 0.35)))
      parts.push({ shape: n === 4 ? 'roof' : 'cone', ...(n === 4 && { form: 'tent' }),
        size: [w, w, r(peak)], at: [x, y, r(z + 0.9)], surface: slate })
    }
    if (great) {
      const flag = z + 0.86 + peak
      box(x, y, z + 0.32, 0.12, 0.12, peak + 4.2, oak)
      parts.push({ shape: 'outline', thick: 0.04, outline: [[0, 0], [2.39, 0.14], [1.65, 0.66], [2.6, 1.26], [0, 1.22]],
        at: [x, y, r(flag + 2.16)], surface: set.accent, rotate: dice.whole('wind', -24, 24) })
    }
  }

  // The plot itself is level. Favour the high side for the keep, leaving a court before its door.
  const shift = (difference: number, room: number) => Math.min(room, Math.max(-room, difference))
  const radius = yard ? 3.3 : Math.min(3.55, Math.min(wide, deep) / 2 - 1.25)
  const margin = yard ? (ring ? 9.7 : 6.6) : radius + 1.2
  const x = r(wide / 2 + shift(slope.right - slope.left, wide / 2 - margin))
  const y = r(yard ? deep - 6.8 + shift(slope.back - slope.front, 0.55) : deep / 2 + shift(slope.back - slope.front, deep / 2 - margin))
  tower('keep', x, y, radius, 0)

  function curtain(id: string, x: number, y: number, length: number, angle: number, gate = false) {
    const vertical = angle === 90
    const point = (u: number) => [r(x + (vertical ? 0 : u)), r(y + (vertical ? u : 0))]
    const openings = gate ? [{ id: 'gate', type: 'passage', width: 2.8, height: 3.95, arch: 1.4, sill: 0, at: r(length / 2) }] : []
    floors[0]!.walls.push({ id, from: point(0), to: point(length), thickness: 1, exterior: true, surface: stone, openings })
    const count = Math.max(2, Math.round(length / 1.48))
    const step = length / count
    const [a, b] = point(length / 2)
    box(a, b, 4.65, length + 0.06, 1.14, 0.33, coping, angle)
    for (const i of range(count)) {
      const [u, v] = point((i + 0.5) * step)
      box(u, v, 4.98, step * 0.58, 0.8, 0.91, stone, angle)
    }
    if (gate) {
      // A projecting gatehouse, with the grid of the portcullis raised under the arch.
      for (const sign of [-1, 1]) {
        box(a + sign * 1.68, b - 1, 0, 0.57, 1, 2.7, coping)
        box(a + sign * 1.68, b - 1.55, 1.23, 0.41, 0.12, 0.78, set.accent)
      }
      const arch = range(13).map(i => [r(1.4 * Math.cos(i * Math.PI / 12)), r(2.7 + 1.4 * Math.sin(i * Math.PI / 12))])
      parts.push({ shape: 'outline', outline: [[1.97, 2.7], ...arch, [-1.97, 2.7], [-1.97, 5], [1.97, 5]],
        thick: 1, at: [a, b - 1, 0], surface: coping })
      for (const i of range(7)) box(a + (i - 3) * 0.34, b - 0.8, 3.17, 0.09, 0.1, 1, 'iron')
      box(a, b - 0.8, 3.4, 2.6, 0.1, 0.11, 'iron')
      box(a, b - 1.05, 5, 4.18, 1.2, 0.44, stone)
      for (const i of [-1, 0, 1]) box(a + i * 1.6, b - 1.05, 5.44, 0.86, 0.88, 0.86, stone)
    }
  }

  if (yard) {
    const end = r(deep - (ring ? 2.85 : 1.12))
    for (const right of [false, true]) {
      const side = right ? 'east' : 'west'
      const u = right ? r(wide - 2.85) : 2.85
      tower(`${side}-guard`, u, 2.85, 2.04, right ? 5 : 3)
      if (ring) tower(`${side}-watch`, u, end, 2.04, right ? 7 : 1)
      curtain(side, u, 4.89, end - 4.89 - (ring ? 2.04 : 0), 90)
    }
    curtain('gatehouse', 4.89, 2.85, wide - 9.78, 0, true)
    const inset = ring ? 4.89 : 2.85
    curtain('rear', inset, end, wide - 2 * inset, 0)
  }
  objects.push({ id: 'parapets', name: 'Battlements', type: 'custom', parts, position: [0, 0], rotation: 0 })
  return {
    version: 1, name: yard ? 'Castle' : 'Tower house', materials: {}, objects, floors, roofs: [],
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
