import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

// A timber pagoda. About 12 m across the lowest eaves, 4 m between roofs and a finial about a quarter of the total height.
export const meta = {
  about: 'A three or five storey timber pagoda with upturned eaves on stepped brackets and a nine-ring finial',
  roles: ['pagoda', 'landmark'],
  tags: ['japanese', 'wood', 'medieval', 'garden'],
} as const
export const room = { wide: [11, 16], deep: 16 }
export const outside = { gardens: 'none' }
export const options = {
  tiers: { type: 'string', enum: ['three', 'five'], default: 'five', description: 'Number of roofs' },
  eaves: { type: 'string', enum: ['low', 'swept'], default: 'swept', description: 'Rise of the corners above the middle of the eaves' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Plaster between posts',
  },
  paint: { type: 'string', format: 'color', default: '#a63322', description: 'Lacquer on posts and brackets' },
  roof: { type: 'string', format: 'color', default: '#384353', description: 'Glazed tiles and ridge caps' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Stairs and brackets' },
  accent: { type: 'string', format: 'color', default: '#cf8a3c', description: 'Gilded trim and rings of the finial' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

export default function pagoda({ wide, deep }: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  if (Math.min(wide, deep) < 11)
    return { at: wide < 11 ? 'plot.wide' : 'plot.deep', refuse: 'the projecting eaves need at least 11 × 11 m' }

  const color = set.walls === 'mixed' ? dice.pick('wash', ['#fff2d6', '#f1e2c9', '#f5eede'])
    : set.walls === 'yellow' ? '#e2bd78' : set.walls
  const x = r(wide / 2)
  const y = r(deep / 2)
  const tiers = set.tiers === 'three' ? 3 : 5
  const spread = Math.min(6.6, Math.min(wide, deep) / 2 - 0.26)
  const rise = dice.pick('rise', [3.95, 4.1, 4.25])
  const sweep = set.eaves === 'swept' ? 0.73 : 0.32
  const paint = `lacquer:${set.paint}`
  const tiles = `rooftiles:${set.roof}`
  const gold = `metal:${set.accent}`
  const plaster = `plaster:${color}`
  const oak = dice.pick('oak', ['wood:#513429', 'wood:#643b24', 'wood:#422f29'])
  const parts: any[] = []
  const objects: any[] = []
  const sides = { count: 4, around: 'z', center: [0, y, 0] }
  function beam(u: number, d: number, z: number, w: number, depth: number, h: number, surface: string, rest = false) {
    parts.push({ shape: 'box', at: [u, y - d, z].map(r), size: [w, depth, h].map(r), surface, repeat: sides, ...(rest && { rest }) })
  }

  // Draw one slope from its inner edge to the lip. The corner rises most in the last third.
  function roof(a: number, width: number, z: number, last: boolean) {
    const sections = [0, 0.5, 0.8, 1]
    const edge = (f: number) => [r(width * f), r(y - width), r(z - 0.94 + sweep * f * f * f * f)]
    for (const sign of [-1, 1]) {
      const line = sections.map(f => edge(f * sign))
      for (const j of range(line.length - 1)) {
        const points = [line[j], line[j + 1], ...sections.slice(j, j + 2).map(f => [r(a * f * sign), r(y - a), z])]
        parts.push({ shape: 'hull', points: [...points, ...points.map(([u, v, h]) => [u, v, r(h - 0.17)])], surface: tiles, repeat: sides })
      }
      for (const [down, surface] of [[0.13, paint], [0.24, gold]] as const) {
        parts.push({ shape: 'tube', path: line.map(([u, v, h]) => [u, v, r(h - down)]),
          thick: [0.16, down === 0.13 ? 0.19 : 0.07], sharp: true, surface, repeat: sides })
      }
    }
    const corner = edge(1)
    const hip = [[r(a), r(y - a), z + 0.02], [corner[0], corner[1], r(corner[2] + 0.04)]]
    if (last) hip.unshift([0, y, r(z + 2.45)])
    parts.push({ shape: 'tube', path: hip, thick: [0.21, 0.22], sharp: true, surface: tiles, repeat: sides })
    parts.push({ shape: 'sphere', size: [0.26, 0.26, 0.29], at: corner, surface: gold, repeat: sides })
    if (last) parts.push({ shape: 'roof', form: 'tent', size: [2 * a, 2 * a, 2.48], at: [0, y, r(z - 0.06)], surface: tiles })
  }

  const floors = range(tiers).map(k => {
    const a = r(3.42 - 0.27 * k)
    const z = r(0.15 + rise * k)
    const id = `floor-${k}`
    const outline = [[-a, -a], [a, -a], [a, a], [-a, a]].map(([u, v]) => [r(x + u), r(y + v)])
    const walls = outline.map((from, i) => {
      const openings = []
      if (!k && !i) openings.push({ id: 'front-door', type: 'door', at: a, width: 1.53, height: 2.38, sill: 0, surface: `wood:${set.wood}` })
      else if (i !== 2) openings.push({ id: `screen-${k}-${i}`, type: 'window', at: a, width: r(a * 0.51), height: 1.32,
        sill: 0.91, surface: oak, panes: 5 })
      return { id: `wall-${k}-${i}`, from, to: outline[(i + 1) % 4], surface: plaster, thickness: 0.22, exterior: true, openings }
    })
    const last = k === tiers - 1
    if (!last) objects.push({ id: `stairs-${k}`, floor: id, type: 'spiralstairs', rotation: 0,
      position: [x, r(y + 0.52)], size: [2, 2, rise], surface: `wood:${set.wood}` })
    const top = r(z + rise - 0.25)
    const width = r(spread - 0.37 * k)
    if (k) beam(0, a + 0.23, z, 2 * a + 0.55, 0.24, 0.31, paint, true)
    else for (const sign of [-1, 1]) beam(sign * (a + 1.07) / 2, a + 0.23, z, a - 0.53, 0.24, 0.31, paint, true)
    beam(0, a + 0.22, z + 2.36, 2 * a + 0.59, 0.22, 0.23, paint)
    for (const f of [-1, -1 / 3, 1 / 3, 1]) {
      const u = a * f
      beam(u, a + 0.22, z, 0.24, 0.22, 2.65, paint)
      beam(u, a + 0.23, z + 2.22, 0.34, 0.24, 0.14, gold)
      beam(u, a + 0.4, z + 2.59, 0.47, 0.58, 0.19, `wood:${set.wood}`)
      beam(u, a + 0.54, z + 2.78, 0.8, 0.85, 0.22, paint)
      beam(u, a + 0.37, z + 3, 0.38, 0.48, rise - 3.48, oak)
    }
    beam(0, a + 0.45, top - 0.47, 2 * a + 1.04, 0.38, 0.23, paint)
    const inner = r(a + 0.12)
    roof(inner, width, top, last)
    if (!last) {
      // The next storey sits inside this roof. Leave the full stairwell open.
      beam(0, a - 0.15, top, 2 * a + 0.23, 0.55, 0.25, paint, true)
    }
    return { id, name: `Tier ${k + 1}`, height: r(rise - 0.25), walls,
      rooms: [{ id: `level-${k}`, name: 'Sanctuary', outline, floor: 'planks', walls: plaster }] }
  })

  const summit = r(0.15 + tiers * rise - 0.25 + 2.34)
  const spire = tiers === 5 ? 7.7 : 5.3
  parts.push(
    { shape: 'turned', at: [0, y, summit], size: [1.32, 1.32, spire], surface: gold,
      profile: [[1, 0], [1, 0.05], [0.36, 0.12], [0.18, 0.18], [0.12, 0.82], [0.36, 0.88], [0.11, 0.94], [0, 1]] },
  )
  for (const i of range(9)) {
    const d = r(1.63 - 0.102 * i)
    parts.push({ shape: 'cylinder', size: [d, d, 0.13], top: 0.69, at: [0, y, r(summit + spire * (0.18 + i * 0.065))], surface: gold })
  }
  objects.push({ id: 'joinery', type: 'custom', name: 'Eaves and brackets', position: [x, 0], rotation: 0, parts })
  return {
    version: 1, name: 'Pagoda', materials: {}, objects, floors, roofs: [],
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
