import type { House } from 'formhouse'
import type { Dice, OptionsOf, StylePlot } from 'formhouse/scenery'

export const meta = {
  about: 'A white Greek island church with a blue dome, a barrel vault and bronze bells in an arched wall beside the nave',
  roles: ['church', 'landmark'],
  tags: ['mediterranean', 'coast', 'village', 'stone'],
} as const

export const room = { wide: [13, 17], deep: 16 }
export const outside = { gardens: 'none' }
export const options = {
  bells: { type: 'integer', minimum: 1, maximum: 3, default: 3, description: 'Bells in the wall, the third in a second tier' },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'yellow'] }, { format: 'color' }], default: 'mixed',
    description: 'Limewash on nave, drum and bell wall',
  },
  roof: { type: 'string', format: 'color', default: '#125bb9', description: 'Blue of the dome and the eaves below it' },
  wood: { type: 'string', format: 'color', default: '#b38a5e', description: 'Pews and the yokes of the bells' },
  paint: { type: 'string', format: 'color', default: '#164e91', look: 'accent', description: 'Paint on doors and windows' },
} as const

const r = (x: number) => Math.round(x * 1000) / 1000
const box = (x, y, z, w, d, h, surface, rest = false) => ({
  shape: 'box', at: [x, y, z].map(r), size: [w, d, h].map(r), surface, ...(rest && { rest }),
})
const arc = (x, z, radius) => Array.from({ length: 13 }, (_, i) =>
  [r(x + radius * Math.cos(i * Math.PI / 12)), r(z + radius * Math.sin(i * Math.PI / 12))])

export default function church({ wide, deep }: StylePlot, dice: Dice, set: OptionsOf<typeof options>) {
  if (wide < 12 || deep < 11)
    return { at: wide < 12 ? 'plot.wide' : 'plot.deep', refuse: 'allow 12 × 11 m for the church and bell wall' }
  const wash = set.walls === 'mixed' ? dice.pick('wash', ['#fffefa', '#fffcf2', '#f8fbff'])
    : set.walls === 'white' ? '#ffffff' : set.walls === 'yellow' ? '#fae4aa' : set.walls
  const wall = 'plaster:' + wash
  const trim = 'wood:' + set.paint
  const timber = 'wood:' + set.wood
  const gold = 'metal:#d19a43'
  const front = 1.65
  const back = r(Math.min(deep - 0.6, 14))
  const span = r(Math.min(8.7, wide - 4.7))
  const x = r(wide / 2 + 1.8)
  const half = span / 2 - 0.21
  const outline = [[x - half, front], [x + half, front], [x + half, back], [x - half, back]].map(p => p.map(r))
  const walls = outline.map((from, i) => ({
    id: 'nave-' + i, from, to: outline[(i + 1) % 4], surface: wall, exterior: true, thickness: 0.42, openings: [],
  }))
  walls[0].openings.push({ id: 'front-door', type: 'door', at: r(half), width: 1.72, height: 2.95, arch: 0.86, sill: 0, surface: trim })
  for (let i = 0; i < 4; i++) {
    const places = i % 2 ? [0.19, 0.5, 0.81] : i ? [0.5] : [0.17, 0.83]
    for (const t of places) walls[i].openings.push({
      id: 'light-' + i + '-' + Math.round(100 * t), type: 'window', at: r(t * (i % 2 ? back - front : 2 * half)),
      width: 0.68, height: 1.86, arch: 0.34, sill: 1.58, surface: trim,
    })
  }
  const objects = []
  function cross(u, v, z, surface) {
    return [box(u, v, z, 0.14, 0.14, 1.16, surface), box(u, v, z + 0.69, 0.78, 0.15, 0.14, surface)]
  }

  // The vault runs through the drum. Eight narrow lights follow its circumference.
  const y = r((front + back) / 2)
  const radius = r(span * 0.327)
  const top = 7.95
  const drum = (d, z, high, surface) => ({ ...box(0, y, z, d, d, high, surface, true), shape: 'cylinder' })
  const cupola = [
    { ...box(0, y, 4.81, span - 0.22, back - front + 0.48, 1.83, wall), shape: 'roof', form: 'barrel', ridge: 'y' },
    drum(radius * 2, 4.82, top - 4.82, wall),
    drum(radius * 2 + 0.25, top - 0.31, 0.19, wall),
    drum(radius * 2 + 0.34, top - 0.12, 0.15, set.roof),
    { shape: 'outline', outline: [[-0.24, 6.46], [0.24, 6.46], ...arc(0, 7.21, 0.24)],
      at: [0, r(y - radius), 0], thick: 0.08, surface: '#163251', repeat: { count: 8, around: 'z', center: [0, y, 0] } },
    { ...box(0, y, top, radius * 2 + 0.18, radius * 2 + 0.18, radius, set.roof), shape: 'sphere', half: true },
    ...cross(0, y, top + radius - 0.03, gold),
  ]
  const surround = [
    { shape: 'outline', outline: [...arc(0, 2.24, 1.28), ...arc(0, 2.24, 0.97).reverse()],
      at: [0, 1.245, 0], thick: 0.39, surface: wall },
    ...[-1, 1].map(s => box(s * 1.125, 1.245, 0, 0.31, 0.39, 2.24, wall)),
    ...cross(0, 1.29, 3.34, trim),
  ]
  for (const v of [front - 0.1, back + 0.1]) surround.push(box(0, v, 4.6, span + 0.19, 0.47, 0.27, wall, true))
  for (const u of [-1, 1]) surround.push(box(u * span / 2, y, 4.6, 0.2, back - front + 0.36, 0.26, wall, true))

  // A passage under the bells. Each tier is a single wall with openings right through it.
  const centre = r(-span / 2 - 1.82)
  const bells = [
    { shape: 'outline', thick: 0.75, at: [centre, front, 0], surface: wall,
      outline: [[-1.82, 0], [-1.03, 0], ...arc(0, 2.68, 1.03).reverse(), [1.03, 0], [1.82, 0], [1.82, 4.67], [-1.82, 4.67]] },
    box(centre, front, 4.61, 3.86, 0.95, 0.23, wall, true),
  ]
  function tier(z, count) {
    const places = count === 2 ? [-0.8, 0.8] : [0]
    const edge = count === 2 ? 1.8 : 1
    const holes = places.map(u => [[u - 0.61, 0.12], [u + 0.61, 0.12], ...arc(u, 1.31, 0.61)])
    const crest = count === 2 ? [[edge, 2.2], [-edge, 2.2]] : arc(0, 1.31, 1)
    bells.push({ shape: 'outline', outline: [[-edge, 0], [edge, 0], ...crest], holes,
      at: [centre, front, z], thick: 0.57, surface: wall })
    for (const u of places) {
      const a = centre + u
      bells.push(box(a, front, z + 1.15, 1.3, 0.18, 0.16, timber, true),
        { ...box(a, front, z + 0.44, 0.81, 0.81, 0.72, 'metal:#926337'), shape: 'turned',
          profile: [[1, 0], [1, 0.08], [0.78, 0.23], [0.65, 0.54], [0.6, 0.77], [0.41, 0.91], [0.18, 0.94], [0.18, 1]] },
        { ...box(a, front, z + 0.31, 0.18, 0.18, 0.21, '#42291c'), shape: 'sphere' })
    }
    if (count === 2) bells.push(box(centre, front, z + 2.15, 3.84, 0.81, 0.19, wall, true))
  }
  tier(4.84, Math.min(2, set.bells))
  if (set.bells === 3) tier(7.18, 1)
  objects.push({ id: 'bell-wall', name: 'Bell wall, portal and dome', type: 'custom', position: [x, 0], rotation: 0,
    parts: [...cupola, ...surround, ...bells, ...cross(centre, front, set.bells === 3 ? 9.47 : 7.14, wall)] })

  for (const side of [-1, 1]) for (let i = 0; i < 3; i++)
    objects.push({ id: 'pew-' + (side < 0 ? 'left-' : 'right-') + i, type: 'bench', floor: 'ground',
      position: [r(x + side * 1.91), r(y + (i - 1) * 1.33)], rotation: 180, size: [2.16, 0.56, 0.89], surface: timber })
  return {
    version: 1, name: 'Island church', materials: {}, objects,
    floors: [{ id: 'ground', name: 'Church', height: 4.45, walls,
      rooms: [{ id: 'nave', name: 'Nave', outline, walls: wall, floor: 'tiles:#e3ddcf' }] }],
    roofs: [{ id: 'roof', type: 'flat', rect: [x - span / 2, front - 0.21, x + span / 2, back + 0.21].map(r),
      eaves: 4.6, thickness: 0.22, pitch: 0, overhang: 0, surface: wall, items: [] }],
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'sand', plot: [0, 0, wide, deep], zones: [] },
  } as House
}
