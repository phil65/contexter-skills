import type { House } from 'formhouse'
import type { Dice, OptionsOf, Refusal, StylePlot, Wishes } from 'formhouse/scenery'

// Homes as most people have them: a house of one's own, one half of two, one in a row, a bungalow.
// Each is planned from the rooms that are wished for: a hall with the front door and the stairs, a band of rooms to the street and one
// to the garden, a strip of hall between them as long as the doors need it. In a village a plot gets both halves or a whole row.

export const meta = {
  about: 'Homes as most people have them: detached, semi-detached, one in a row or a bungalow',
  roles: ['house', 'townhouse'],
  tags: ['contemporary', 'suburb', 'plain'],
} as const

const R = (n) => Math.round(n * 1000) / 1000
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const sum = (list) => list.reduce((a, b) => a + b, 0)
const joined = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`)

export const room = { wide: [16, 20], deep: 24 }
export const ground = 'meadow'
export const outside = { square: 'none', stalls: 0, gardens: 'mixed', signposts: false, fields: false }
export const hears = ['wishes', 'use']

export const options = {
  kind: {
    type: 'string', enum: ['mixed', 'detached', 'semi', 'terraced', 'bungalow'], default: 'mixed',
    description: 'By itself, half of two, in a row, or on one storey; a plot of a village has both halves',
  },
  area: {
    type: 'integer', minimum: 0, maximum: 400, multipleOf: 5, default: 0,
    description: 'Square metres to live on, of all storeys of one home; 0: as much as its rooms need',
  },
  storeys: {
    type: 'integer', minimum: 0, maximum: 3, default: 0,
    description: 'How many there are to live on; 0: what suits its kind and size',
  },
  roofs: {
    type: 'string', enum: ['mixed', 'gable', 'hip', 'flat', 'shed'], default: 'mixed',
    description: 'Mixed: most of them gables',
  },
  garage: {
    type: 'string', enum: ['mixed', 'none', 'garage', 'carport'], default: 'mixed',
    description: 'Beside the house, with a drive',
  },
  solar: {
    type: 'boolean', default: true,
    description: 'Solar panels on some of the roofs',
  },
  walls: {
    type: 'string', anyOf: [{ enum: ['mixed', 'white', 'warm', 'brick'] }, { format: 'color' }], default: 'mixed',
    description: 'White, warm or cool render, or brick',
  },
  roof: {
    type: 'string', anyOf: [{ enum: ['mixed', 'red', 'dark'] }, { format: 'color' }], default: 'mixed',
    description: 'Of the tiles',
  },
  wood: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Carports, canopies and boards between windows',
  },
  accent: {
    type: 'string', anyOf: [{ enum: ['mixed'] }, { format: 'color' }], default: 'mixed',
    description: 'Front doors and garage doors',
  },
} as const

// ---------- what a room needs ----------
/** Square metres: the least and the usual; the least width; its share of what is left over; its name. */
const ROOMS = {
  living: { least: 16, usual: 28, wide: 3.4, grows: 3, name: 'Living room' },
  kitchen: { least: 7, usual: 12, wide: 2.2, grows: 0.8, name: 'Kitchen' },
  dining: { least: 8.5, usual: 13, wide: 2.6, grows: 1, name: 'Dining room' },
  sitting: { least: 9.5, usual: 14, wide: 2.7, grows: 1, name: 'Sitting room' },
  study: { least: 6.5, usual: 10, wide: 2.1, grows: 0.7, name: 'Study' },
  bedroom: { least: 10.5, usual: 15, wide: 2.75, grows: 1.4, name: 'Bedroom' },
  children: { least: 8, usual: 13, wide: 2.3, grows: 1.2, name: "Children's room" },
  guestroom: { least: 8, usual: 12, wide: 2.3, grows: 1, name: 'Guest room' },
  bath: { least: 4.2, usual: 7.5, wide: 1.8, grows: 0.25, name: 'Bathroom' },
  toilet: { least: 1.4, usual: 2.4, wide: 1.15, grows: 0.1, name: 'Guest toilet' },
  storeroom: { least: 1.5, usual: 3.5, wide: 1.15, grows: 0.2, name: 'Storeroom' },
  utility: { least: 3.2, usual: 6, wide: 1.6, grows: 0.25, name: 'Utility room' },
  // One behind the other: the one at the back gets by without a window.
  'toilet+storeroom': { least: 3.2, usual: 4.6, wide: 1.3, grows: 0.25 },
  'study+toilet': { least: 9.5, usual: 13.5, wide: 2.35, grows: 0.7 },
  'guestroom+toilet': { least: 11, usual: 15, wide: 2.5, grows: 0.9 },
  'sitting+toilet': { least: 13, usual: 17, wide: 2.75, grows: 1 },
  'kitchen+toilet': { least: 10, usual: 14, wide: 2.35, grows: 0.8 },
}
const SLEEP = ['bedroom', 'children', 'guestroom']
/** Metres between the axes of the walls: the strip of hall, the cell of the stairs, and what a door takes. */
const STRIP = 1.27
const STAIRS = 2.06
const DOOR = 1.16
/** Outer walls, those between rooms, and those between homes. */
const [T, THIN, PARTY] = [0.36, 0.12, 0.26]
const HIGH = 2.6
const LEVEL = 0.15

const netOf = (wide, deep) => (wide - 0.13) * (deep - 0.24)
/** How wrong a room is: too small, too large, too long. */
function costOf(name, wide, deep) {
  const size = netOf(wide, deep) / ROOMS[name].usual
  const long = Math.max(wide / deep, deep / wide)
  return (size < 1 ? 7 * (1 - size) ** 2 : 1.6 * (size - 1) ** 2) + (long > 1.55 && !name.includes('+') ? (long - 1.55) * 1.3 : 0)
}

/** Where each of these rooms begins, side by side from one place to the other; nothing when they have no room there. */
function sideBySide(names, from, to, deepOf) {
  const span = to - from
  const least = names.map((name, i) => Math.max(ROOMS[name].wide, ROOMS[name].least / (deepOf(i) - 0.24) + 0.13))
  let spare = span - sum(least)
  if (spare < -0.001) return undefined
  const wides = [...least]
  // First each to its usual size, then on.
  const more = names.map((name, i) => Math.max(0, ROOMS[name].usual / (deepOf(i) - 0.24) + 0.13 - least[i]))
  const wanted = sum(more)
  const part = wanted > 0 ? Math.min(1, spare / wanted) : 0
  spare -= part * wanted
  const all = sum(names.map((name) => ROOMS[name].grows))
  const starts = [from]
  for (const [i, name] of names.entries()) starts.push(starts[i] + wides[i] + part * more[i] + (spare * ROOMS[name].grows) / all)
  starts[names.length] = to
  return { starts, least }
}

/** One storey: `core` is the part of the hall that goes from the front to the band at the back. */
function storeyOf({ w, f, b }, [c0, c1], { back, left = [], right = [] }) {
  if (left.length ? c0 < 1 : c0 > 0.01) return undefined
  if (right.length ? w - c1 < 1 : w - c1 > 0.01) return undefined
  const mid = sideBySide(back, 0, w, () => b)
  if (!mid) return undefined
  const { least } = mid
  for (const [longLeft, longRight] of [[false, false], [false, true], [true, false], [true, true]]) {
    if ((longLeft && !left.length) || (longRight && !right.length)) continue
    const last = right.length - 1
    // The toilet behind a room takes 1.5 m of it, and the room has to stay one.
    if (longRight && right[last].endsWith('+toilet') && f - STRIP < 3.7) continue
    // Only the outermost one goes up to the band at the back, beside the end of the strip.
    const deepLeft = (i) => (i === 0 && !longLeft ? f : f - STRIP)
    const deepRight = (i) => (i === last && !longRight ? f : f - STRIP)
    const a = left.length ? sideBySide(left, 0, c0, deepLeft) : { starts: [0] }
    const z = right.length ? sideBySide(right, c1, w, deepRight) : { starts: [w] }
    if (!a || !z) continue
    const h0 = !left.length ? c0 : longLeft ? 0 : a.starts[1]
    const h1 = !right.length ? c1 : longRight ? w : z.starts[last]
    const starts = [...mid.starts]
    const needs = (i) => back[i] !== 'kitchen' && back[i] !== 'dining'
    // Each has to reach the hall with a door.
    for (let i = back.length - 1; i > 0; i--) {
      if (needs(i)) starts[i] = Math.min(starts[i], h1 - DOOR)
      if (i < back.length - 1) starts[i] = Math.min(starts[i], starts[i + 1] - least[i])
    }
    for (let i = 1; i < back.length; i++) {
      if (needs(i - 1)) starts[i] = Math.max(starts[i], h0 + DOOR)
      starts[i] = Math.max(starts[i], starts[i - 1] + least[i - 1])
    }
    const fits = back.every((_, i) => starts[i + 1] - starts[i] > least[i] - 0.01 && (!needs(i) || (starts[i] < h1 - DOOR + 0.01 && starts[i + 1] > h0 + DOOR - 0.01)))
    if (!fits) continue
    const rooms = []
    let cost = (longLeft ? 0.5 : 0) + (longRight ? 0.5 : 0)
    const put = (name, x0, x1, y0, y1) => {
      cost += costOf(name, x1 - x0, y1 - y0)
      const [one, two] = name.split('+')
      if (!two) return rooms.push({ name, x0, x1, y0, y1 })
      const at = two === 'toilet' ? y1 - 1.5 : y0 + Math.min(2, (y1 - y0) * 0.6)
      rooms.push({ name: one, x0, x1, y0, y1: at }, { name: two, x0, x1, y0: at, y1 })
    }
    /** Walls between rooms: across at a depth, or up from the front at a place, from here to there. */
    const across = [[f, 0, w]]
    const up = back.slice(1).map((_, i) => [starts[i + 1], f, f + b])
    for (const [i, name] of left.entries()) {
      put(name, a.starts[i], a.starts[i + 1], 0, deepLeft(i))
      up.push([a.starts[i + 1], 0, deepLeft(i)])
    }
    for (const [i, name] of right.entries()) {
      put(name, z.starts[i], z.starts[i + 1], 0, deepRight(i))
      up.push([z.starts[i], 0, deepRight(i)])
    }
    if (h0 < c0) across.push([f - STRIP, h0, c0])
    if (h1 > c1) across.push([f - STRIP, c1, h1])
    for (const { x0, x1, y0 } of rooms) if (y0 > 0) across.push([y0, x0, x1])
    for (const [i, name] of back.entries()) put(name, starts[i], starts[i + 1], f, f + b)
    // From the kitchen to the table: beside it, or through the wall before it.
    const [cook, eat] = ['kitchen', 'dining'].map((name) => rooms.find((one) => one.name === name))
    if (cook && eat && cook.y0 < f && (cook.y1 < f || Math.min(cook.x1, eat.x1) - Math.max(cook.x0, eat.x0) < DOOR)) cost += 0.8
    if (cook && !eat && cook.y0 >= f) cost -= 0.1
    return { rooms, hall: [h0, h1], core: [c0, c1], across, up, cost }
  }
  return undefined
}

/** All ways worth trying to spread the rooms of a storey with the front door; `one`: there is no other. */
function waysAtGround(list, hasLeft, one) {
  const ways = []
  const day = list.includes('dining') ? ['living', 'dining'] : ['living']
  const beds = list.filter((name) => SLEEP.includes(name))
  const baths = list.filter((name) => name === 'bath')
  const others = list.filter((name) => ['study', 'sitting', 'utility'].includes(name))
  const entry = list.includes('toilet') ? ['toilet+storeroom'] : list.includes('storeroom') ? ['storeroom'] : []
  if (one) {
    // The day on one side, the night on the other.
    const table = day.toReversed()
    for (const cook of [true, false]) {
      // With the kitchen at the back another room lies to the left of the front door.
      const isOther = !cook && others.length > 0
      const left = cook ? ['kitchen'] : isOther ? others.slice(0, 1) : beds.slice(-1)
      if (!left.length) continue
      const spare = isOther ? others.slice(1) : others
      const sleep = cook || isOther ? beds : beds.slice(0, -1)
      for (let n = Math.min(4, sleep.length); n >= 0; n--) {
        const [night, rest] = [sleep.slice(0, n), sleep.slice(n)]
        const first = [...(cook ? [] : ['kitchen']), ...table]
        ways.push({ back: [...first, ...night], left, right: [...entry, ...baths, ...spare, ...rest] })
        if (baths.length > 1 || (n && rest.length)) ways.push({ back: [...first, ...baths.slice(1), ...night], left, right: [...entry, ...baths.slice(0, 1), ...spare, ...rest] })
      }
    }
    return ways
  }
  const rest = [...baths, ...others, ...beds]
  for (const cook of [true, false]) {
    const own = cook ? [...rest, 'kitchen'] : rest
    const table = cook ? day : [...day, 'kitchen']
    for (let k = 0; k <= (hasLeft ? own.length - 1 : 0); k++) {
      const left = hasLeft ? [own[k]] : []
      const right = own.filter((_, i) => !hasLeft || i !== k)
      for (const back of [table, table.toReversed()]) {
        ways.push({ back, left, right: [...entry, ...right] })
        const [only] = right
        if (list.includes('toilet') && !list.includes('storeroom') && right.length === 1 && ROOMS[`${only}+toilet`]) ways.push({ back, left, right: [`${only}+toilet`] })
        if (right.length > 1 && right[0] !== 'kitchen') ways.push({ back: back[0] === 'living' ? [right[0], ...back] : [...back, right[0]], left, right: [...entry, ...right.slice(1)] })
      }
    }
  }
  return ways
}

/** The same further up. */
function waysAbove(list, hasLeft) {
  const ways = []
  const baths = list.filter((name) => name === 'bath')
  const rooms = list.filter((name) => name !== 'bath')
  for (let n = 1; n <= Math.min(4, rooms.length); n++) {
    const back = rooms.slice(0, n)
    const rest = rooms.slice(n)
    const [side, front] = hasLeft ? [rest.slice(0, 1), rest.slice(1)] : [[], rest]
    for (const order of n > 1 ? [back, back.toReversed()] : [back]) {
      if (side.length || !hasLeft) ways.push({ back: order, left: side, right: [...baths, ...front] })
      if (baths.length) {
        if (hasLeft) ways.push({ back: order, left: baths.slice(0, 1), right: [...baths.slice(1), ...rest] })
        ways.push({ back: [order[0], baths[0], ...order.slice(1)], left: side, right: [...baths.slice(1), ...front] })
      }
    }
  }
  return ways
}

/** Whether the kitchen lies there: at the front, at the back, or at the outer wall of a side. */
function cooksAt({ rooms }, { w, f }, where) {
  if (!where) return true
  const cook = rooms.find(({ name }) => name === 'kitchen')
  if (where !== 'side') return where === 'back' === cook.y0 >= f
  const off = (cook.x0 + cook.x1) / 2 - w / 2
  return (cook.x0 < 0.01 && off < -0.4) || (cook.x1 > w - 0.01 && off > 0.4)
}

/** The cheapest of these ways on this ground plan. */
function bestOf(ways, plan, core, state, { turn, taste }, cook) {
  let best
  for (const [i, way] of ways.entries()) {
    // Full storeys take longer.
    state.tries += (way.back.length + way.left.length + way.right.length) / 5
    const made = storeyOf(plan, core, way)
    if (made) made.cost += ((i * 0.618 + turn) % 1) * taste
    if (made && (!best || made.cost < best.cost) && cooksAt(made, plan, cook)) best = made
  }
  return best
}

/** What a plan may cost that is taken without looking further. */
const GOOD = 1.1
/** How deep the two bands may be. */
const DEPTHS = [[4.3, 4.6], [4.6, 5.2], [4, 4.2], [4.9, 5.8], [5.2, 6.2], [3.9, 5.2]]

/** A home with these rooms, some `net` square metres on each storey. */
function homeOf(storeys, net, { least, most, deep, tries, cook, state, tastes }) {
  const end = state.tries + tries
  // What is tried on every plan, without a room to the left of the hall and with one.
  const [below, ...above] = storeys.map((list, i) => [false, true].map((hasLeft) => (i ? waysAbove(list, hasLeft) : waysAtGround(list, hasLeft, storeys.length === 1))))
  let best
  const one = storeys.length === 1
  for (const [f, b] of tastes.depths) {
    // One that is good enough is taken, so what is tried first is what makes one house another than the next.
    if (best && best.cost < GOOD + storeys.length * tastes.taste * 0.33) break
    const d = f + b
    if (d > deep || state.tries > (best ? end : Math.min(MOST_TRIES, end + tries))) continue
    const w = R((net + 0.62 * d - 0.13) / (d - 0.48))
    if (w < least || w > most) continue
    const plan = { w, f, b, d }
    // Slim houses look as good as wide ones, up to a point.
    const shape = 0.5 * Math.max(0, d / w - 1.65, w / d - 1.9)
    for (const c of one ? [3.1, 3.7, 4.4] : tastes.lefts) {
      if (c > w * 0.52) continue
      const wide = one ? 1.75 : STAIRS + clamp(w * 0.19, 1.5, 1.9)
      const lower = bestOf(below[Number(c > 0)], plan, [c, c + wide], state, tastes, cook)
      if (!lower || (best && lower.cost + shape >= best.cost)) continue
      const made = [lower]
      for (const [i, ways] of above.entries()) {
        const upper = bestOf(ways[Number(c > 0)], plan, [c, c + STAIRS - (c ? 0.1 : 0)], state, { ...tastes, turn: tastes.turn + 0.37 * (i + 1) })
        if (!upper) break
        made.push(upper)
      }
      if (made.length < storeys.length) continue
      const cost = shape + sum(made.map((one) => one.cost))
      if (!best || cost < best.cost) best = { ...plan, storeys: made, cost }
    }
  }
  return best
}

// ---------- what somebody wants ----------
const HOUSES = {
  detached: { name: 'Detached house', a: 'a detached house', wide: [7.2, 17] },
  semi: { name: 'Semi-detached house', a: 'a semi-detached house', wide: [5.8, 8.6] },
  terraced: { name: 'Terraced house', a: 'a terraced house', wide: [5.8, 7.6] },
  bungalow: { name: 'Bungalow', a: 'a bungalow', wide: [9, 21] },
}
/** Square metres of hall and stairs on a storey with others, and on one alone. */
const HALL = 11
const HALL_ONE = 13
const GARAGE = 3.5
/** What a plot is deeper than its house at least. */
const AROUND = 3.2
const some = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`
const refusal = (at, refuse) => ({ refuse, at })

/** What this household has beside the rooms every home has. Where one eats without a room for it, the kitchen or the living room is larger. */
function moreOf({ rooms, bedrooms, baths }, dice) {
  if (rooms) return []
  const table = dice.pick('table', ['dining', 'dining', 'kitchen', 'kitchen', 'living'])
  if (table === 'kitchen') Object.assign(ROOMS.kitchen, { usual: 18, least: 11, wide: 2.8 })
  if (table === 'living') Object.assign(ROOMS.living, { usual: 33, least: 20 })
  const has = (name, share) => (dice.chance(`has-${name}`, share) ? [name] : [])
  return [
    table === 'dining' ? 'dining' : 'table', ...has('study', 0.45), ...has('storeroom', 0.4), ...has('utility', 0.35), ...has('sitting', 0.12),
    ...(bedrooms === undefined ? has('guestroom', 0.35) : []), ...(baths === undefined ? has('bath', 0.3) : []),
  ]
}

/** The rooms of a home, storey by storey, or why there can't be one. */
function programmeOf(kind, wishes, dice, area, count, more) {
  const { rooms: wished = [] } = wishes
  const own = wished.filter((name) => SLEEP.includes(name))
  const bySize = area ? [62, 88, 128, 170, 215, 260].filter((size) => area >= size).length + 1 : 0
  const usualBeds = Math.max(own.length, bySize || dice.pick('bedrooms', kind === 'bungalow' ? [2, 2, 3] : kind === 'detached' ? [3, 3, 4] : [2, 3, 3]))
  if (wishes.bedrooms !== undefined && own.length > wishes.bedrooms)
    return refusal('wishes.bedrooms', `${joined(own)} ${own.length === 1 ? 'makes' : 'make'} ${some(own.length, 'bedroom')}, and bedrooms is ${wishes.bedrooms}: say ${own.length} or more, or leave it out`)
  // Fewer where the size is given and nobody has said how many.
  const fewest = wishes.bedrooms ?? Math.max(own.length, 1)
  let first
  // A storey more is there for somebody.
  for (let beds = wishes.bedrooms ?? (area ? usualBeds : Math.max(usualBeds, count > 2 ? 4 : 1)); beds >= fewest; beds--) {
    const made = roomsFor(wishes, own, area, count, beds, more)
    if (!made.refuse) return made
    first ??= made
  }
  return first
}

/** What else there is to a home, beside where one lives, cooks, sleeps and washes. */
const DAY = ['dining', 'study', 'sitting', 'storeroom', 'utility']
const usualOf = (list) => sum(list.map((name) => ROOMS[name].usual))

/** The same for so many bedrooms. */
function roomsFor(wishes, own, area, count, beds, more) {
  const { rooms: wished = [] } = wishes
  const baths = wishes.baths ?? ((beds > 3 && (!area || area > 125)) || more.includes('bath') ? 2 : 1)
  const sleep = own.toSorted((a, b) => SLEEP.indexOf(a) - SLEEP.indexOf(b))
  if (sleep.length < beds && !sleep.includes('bedroom')) sleep.unshift('bedroom')
  const hasGuests = more.includes('guestroom') && beds > 2
  while (sleep.length < beds) sleep.push(sleep.length === (hasGuests ? 2 : 3) && !sleep.includes('guestroom') ? 'guestroom' : 'children')
  const day = ['living', 'kitchen', ...wished.filter((name) => DAY.includes(name)), ...more.filter((name) => DAY.includes(name) && !wished.includes(name))]
  const lists = Array.from({ length: count }, () => [])
  const bathsOf = (n) => Array.from({ length: n }, () => 'bath')
  if (count === 1) {
    lists[0].push(...day, ...sleep, ...bathsOf(baths))
    if (beds > 2 || (area && area > 95) || !baths) lists[0].push('toilet')
  } else {
    lists[0].push(...day.filter((name) => name !== 'study' && name !== 'sitting'), 'toilet')
    const lightest = (from) => {
      let at = from
      for (let i = from; i < count; i++) if (usualOf(lists[i]) + (i ? 2 : 0) < usualOf(lists[at]) + (at ? 2 : 0) - 0.1) at = i
      return at
    }
    // One on each storey where people sleep, then a second one there, and what is left beside the front door.
    const above = count - 1
    for (let i = 0; i < baths; i++) lists[i < above * 2 ? (i % above) + 1 : 0].push('bath')
    // Guests may sleep on the ground floor, the others only when there is no end of them.
    for (const name of sleep) {
      const at = lightest(1)
      const isLow = usualOf(lists[0]) + (name === 'guestroom' && hasGuests ? 2 : 14) < usualOf(lists[at])
      lists[isLow && (name === 'guestroom' || lists[at].length > 5) ? 0 : at].push(name)
    }
    for (const name of ['study', 'sitting']) if (day.includes(name)) lists[lightest(0)].push(name)
    if (lists.some((list, i) => i && !list.some((name) => name !== 'bath')))
      return refusal(
        wishes.bedrooms === undefined ? 'options.storeys' : 'wishes.bedrooms',
        `${some(beds, 'bedroom')} ${beds === 1 ? 'leaves' : 'leave'} a storey of ${count} empty: wish for more bedrooms, or set storeys: ${Math.max(1, Math.min(count - 1, beds))}`,
      )
  }
  const hall = count > 1 ? HALL : HALL_ONE
  const need = (of) => Math.max(...lists.map(of)) + hall
  const least = Math.ceil((need((list) => sum(list.map((name) => ROOMS[name].least)) * 1.06) * count) / 5) * 5
  if (area && area < least) return refusal('options.area', tooSmall({ beds, baths, count, wished }, least, area))
  const net = area ? area / count : need(usualOf)
  // What is left over is for more rooms, not only for larger ones.
  const spare = (i) => net - hall - usualOf(lists[i])
  // Whoever eats in the kitchen or beside the sofa has a larger one instead.
  if (!lists[0].includes('dining') && spare(0) > (more.includes('table') ? 14 : count > 1 ? 5 : 12)) lists[0].push('dining')
  for (const [i, list] of lists.entries())
    for (const [name, size] of i ? [['study', 11], ['bath', 9], ['sitting', 16], ['storeroom', 9]] : [['study', 9], ['utility', 7], ['sitting', 18], ['storeroom', 14]]) {
      const isThere = name === 'bath' ? wishes.baths !== undefined || list.filter((one) => one === name).length > 1 : lists.some((one) => one.includes(name))
      if (spare(i) > size && !isThere) list.push(name)
    }
  return { lists, net, beds, baths, count }
}

function tooSmall({ beds, baths, count, wished }, least, area) {
  const what = [some(beds, 'bedroom'), ...(baths > 1 ? [some(baths, 'bath')] : []), ...wished.filter((name) => name !== 'living' && name !== 'kitchen' && !SLEEP.includes(name)).map((name) => ({ dining: 'a dining room', sitting: 'a sitting room', study: 'a study', storeroom: 'a storeroom' })[name])]
  return `${joined(what)} on ${some(count, 'storey')} ${what.length === 1 && beds === 1 ? 'needs' : 'need'} some ${least} m2, area is ${area}: leave out area, or wish for fewer rooms`
}

/** So many ways to spread rooms are looked at for one house, whatever comes of it. */
const MOST_TRIES = 500

/** A home of this kind within these limits, and else what is in the way. */
function planned(kind, set, wishes, dice, limits) {
  const { area } = set
  // In a village not all are of the same size.
  const size = area && !limits.alone ? dice.between('size', 0.94, 1.06) : 1
  const counts = set.storeys ? [set.storeys] : kind === 'bungalow' ? [1] : kind !== 'detached' ? [2, 3] : wishes.bedrooms < 2 || (area && area < 80) ? [1, 2] : [2, 3]
  let best
  const why = []
  for (const count of counts) {
    // First with all this household would like, then without.
    let made = programmeOf(kind, wishes, dice, area, count, limits.more)
    if (made.refuse && limits.more.length) made = programmeOf(kind, wishes, dice, area, count, [])
    if (made.refuse) {
      why.push(made)
      continue
    }
    // Three storeys only where two are too slim or too wide.
    const extra = count === counts[0] ? 0 : 1
    if (best && best.cost < extra + 1.5) continue
    // A house is as large as its rooms need, give or take a little, unless somebody has said.
    for (const ease of area ? [1, 1.05, 0.95, 1.1] : limits.alone ? [1, 1.08, 0.92, 1.16, 1.32] : [dice.between('ease', 0.94, 1.08), 0.9, 1.16, 1.32]) {
      const home = homeOf(made.lists, made.net * size * ease, limits)
      if (!home) continue
      const cost = home.cost + extra + (ease === 1 ? 0 : 0.3)
      if (!best || cost < best.cost) best = { ...home, ...made, kind, cost }
      if (home.cost < 3) break
    }
  }
  return best ?? (why.length === counts.length ? why[0] : {})
}

// ---------- the house around it ----------
const COLORS = {
  white: ['#f4f1ea', '#f7f5f0', '#efece4'],
  warm: ['#ecd9b0', '#e8c99a', '#e9d3bd', '#e3b98f', '#efe0c4'],
  cool: ['#d5dcdc', '#c9d3cf', '#d9d6cf', '#c5ccd4'],
  brick: ['brick:#a65a45', 'brick:#93503f', 'brick:#b98468'],
}
const TILES = { red: ['#a5523c', '#b05a40', '#964a38'], dark: ['#4d4f54', '#5b524c', '#43474d'] }
const WOODS = ['#a87b50', '#8b6440', '#6f5038', '#b98f63']
const DOORS = ['#5b6b73', '#7a3b35', '#3f5a4c', '#8a6a46', '#9c3f35', '#38424d']
const own = (value) => (value[0] === '#' ? value : '')
/** What each room lies on. */
const FLOORS = { hall: 'tiles:#cfc6b6', kitchen: 'tiles:#d9d3c6', bath: 'tiles:#cfd8d8', toilet: 'tiles:#d6d6cf', utility: 'tiles:#d3d5d2', storeroom: 'tiles:#cdc7bb' }
/** Which file furnishes it. */
const FROM = { living: 'living', sitting: 'living', kitchen: 'kitchen', dining: 'dining', study: 'study', bedroom: 'bedroom', guestroom: 'bedroom', children: 'children', bath: 'bath', utility: 'closet' }
const OPTIONS = { sitting: { corner: 'reading' }, bedroom: { beds: 'double' }, utility: { serves: 'laundry' } }

const box = (x, y, z, w, d, h, surface, more = {}) => ({ shape: 'box', size: [w, d, h].map(R), at: [x, y, z].map(R), surface, ...more })
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => p.map(R))

/** A short parade of shops, or a house with a flat over the shop. The flat and the shops are planned together by growInsides. */
function commercial({ wide, deep, use }, set, dice) {
  const fronts = []
  const room = Math.max(5.5, wide - 1.8)
  let hall = -1
  for (const word of use) {
    if (word === 'home' && hall >= 0) continue
    const width = word === 'home' ? 2.8 : word === 'tavern' ? 5.5 : 4.5
    if (sum(fronts.map((one) => one.width)) + width > room) break
    if (word === 'home') hall = fronts.length
    fronts.push({ word, width })
  }
  const trades = fronts.filter(({ word }) => word !== 'home')
  if (!trades.length) return
  const above = set.kind !== 'bungalow' && set.storeys !== 1 && deep >= 12
  if (hall < 0 && above && trades.length === 1 && room >= 8.5) {
    hall = 1
    fronts.push({ word: 'home', width: 2.8 })
  }
  if (!above && hall >= 0) {
    fronts.splice(hall, 1)
    hall = -1
  }
  const count = hall < 0 ? 1 : set.storeys || 2
  const w = Math.min(room, trades.length === 1 ? (count > 1 ? 10.8 : 8) : 6.4 * trades.length + (hall < 0 ? 0 : 2.8))
  const extra = (w - sum(fronts.map((one) => one.width))) / trades.length
  for (const shop of trades) shop.width += extra
  const d = Math.min(deep - 2.5, dice.between('shop-depth', 9.6, 11))
  const X0 = (wide - w) / 2
  const y0 = Math.min(4.5, (deep - d) / 2)
  return { fronts, w, d, X0, X1: X0 + w, y0, count, units: 1, lot: wide }
}

function residential({ wide: W, deep: P, alone }, dice, set, wishes) {
  // ---------- what can't be ----------
  const cook = wishes.kitchen ?? ''
  const isSide = cook === 'left' || cook === 'right'
  if (set.kind === 'bungalow' && set.storeys > 1) return refusal('options.storeys', 'a bungalow has one storey: leave out storeys, or set kind: detached')
  if ((set.kind === 'semi' || set.kind === 'terraced') && set.storeys === 1)
    return refusal('options.storeys', `${HOUSES[set.kind].a} has two or three storeys: leave out storeys, or set kind: bungalow`)
  if (set.kind === 'terraced' && (set.garage === 'garage' || set.garage === 'carport'))
    return refusal('options.garage', `a terraced house has neighbours on both sides and no room for a ${set.garage}: leave out garage, or set kind: semi`)
  if (set.kind === 'terraced' && isSide)
    return refusal('wishes.kitchen', `a terraced house has windows only at the front and the back: kitchen: front or back, not ${cook}`)

  // ---------- which kind ----------
  const isDriven = set.garage === 'garage' || set.garage === 'carport'
  let kinds = [set.kind]
  if (set.kind === 'mixed') {
    const share = dice.between('kind', 0, 1)
    const all = set.storeys === 1 ? ['bungalow'] : ['detached', ...(W > 18.6 && !isSide && !isDriven ? ['terraced'] : []), 'semi', ...(set.storeys ? [] : ['bungalow'])]
    const first = alone || set.storeys === 1 ? all[0] : share < 0.4 || all.length < 3 ? 'detached' : all[1 + Math.min(all.length - 2, Math.floor(((share - 0.4) / 0.6) * (all.length - 1)))]
    kinds = [first, ...all.filter((kind) => kind !== first)]
  }

  // ---------- a plan that fits ----------
  const sizes = JSON.parse(JSON.stringify(ROOMS))
  let more = moreOf(wishes, dice)
  /** How many homes of it stand here, and how much room each of them has. */
  // What a household would like gets a part of the time, so that enough is left for a home without it.
  const state = { tries: alone ? 200 : 300 }
  // Of plans that are about as good one house has this one, the next that one.
  const first = dice.whole('depth', 0, 3)
  const tastes = {
    depths: [...DEPTHS.slice(first), ...DEPTHS.slice(0, first)],
    lefts: dice.pick('left', [[0, 2.75, 3.3, 4.1], [3.3, 0, 4.1, 2.75], [2.75, 4.1, 0, 3.3]]),
    // One household likes this way of spreading the rooms, the next one that: what the other ways cost more.
    turn: dice.between('turn', 0, 1),
    taste: 1.2,
  }
  const roomFor = (kind, garage, units) => {
    const isRow = kind === 'terraced'
    // Walls that are shared may lie at the edge of the plot of one that stands by itself.
    const edge = kind === 'detached' || kind === 'bungalow' ? 1.4 : alone ? (isRow ? 0 : 0.7) : 1.4
    const cars = garage ? GARAGE * (units > 1 ? 2 : 1) : 0
    const { wide: [least, most] } = HOUSES[kind]
    return { units, edge, cars, limits: { more, least, most: Math.min(most, (W - edge - cars - T) / units), deep: Math.min(13, P - AROUND), tries: alone ? 400 : 160, state, tastes, alone, cook: isSide ? 'side' : cook } }
  }
  let home
  let given
  let why
  let isCovered = false
  // A slim house or a small plot has no room for more than what every home has.
  for (const isLast of more.length ? [false, true] : [true]) {
    if (isLast && more.length) {
      more = []
      state.tries = 0
      Object.assign(ROOMS, sizes)
    }
    for (const [i, kind] of kinds.entries()) {
      const spread = kind === 'terraced' ? 'none' : set.garage === 'mixed' ? dice.pick('garage', ['garage', 'carport', 'none']) : set.garage
      // As many of them as there is room for; one who wants a garage has to hear that it doesn't go there.
      const most = alone || kind === 'detached' || kind === 'bungalow' ? 1 : kind === 'terraced' && W > 18.9 ? 3 : 2
      const tries = (spread === 'none' ? [''] : alone && isDriven ? [spread] : [spread, '']).flatMap((garage) => Array.from({ length: most }, (_, k) => [garage, most - k]))
      for (const [garage, units] of tries) {
        given = roomFor(kind, garage, units)
        const made = planned(kind, set, wishes, dice, given.limits)
        if (!i && made.refuse) why = made
        if (made.refuse) break
        if (!made.storeys) continue
        home = made
        isCovered = garage
        break
      }
      if (home) break
    }
    if (home) break
  }
  if (!home && why) return why
  // Each of these questions gets a little of the time.
  const few = () => ({ more: [], tastes: { ...tastes, taste: 0 }, tries: 80, state: { tries: MOST_TRIES - 220 } })
  const usual = set.kind === 'mixed' ? (set.storeys === 1 ? 'bungalow' : 'detached') : set.kind
  if (!home && state.tries > MOST_TRIES) {
    // The time was up before the simplest was tried: one of them, with nothing beside it that nobody asked for.
    const garage = alone && isDriven ? set.garage : ''
    const simple = roomFor(usual, garage, 1)
    const made = planned(usual, set, wishes, dice, { ...simple.limits, ...few() })
    if (made.storeys) [home, given, isCovered] = [made, simple, garage]
  }
  if (!home) {
    // What would do: a larger plot, a larger house, or a kitchen elsewhere.
    const kind = usual
    const { a, wide } = HOUSES[kind]
    const garage = isDriven && set.garage
    const { limits, edge, cars } = roomFor(kind, garage, 1)
    const ask = (set, more = {}) => planned(kind, set, wishes, dice, { ...limits, most: wide[1], deep: 13, ...few(), ...more }).storeys
    const larger = planned(kind, set, wishes, dice, { ...limits, most: wide[1], deep: 13, ...few() })
    if (larger.storeys) {
      const [needW, needP] = [larger.w + T + edge + cars, larger.d + AROUND].map((n) => Math.ceil(n * 2) / 2)
      const what = `${a}${set.area ? ` of ${set.area} m2` : ' with these rooms'}${garage ? ` and a ${garage}` : ''}`
      if (needW > W) return refusal('plot.wide', `${what} needs a plot some ${needW} m wide, this one has ${W}${garage ? ': a wider one, or garage: none' : larger.count < 3 && kind !== 'bungalow' ? ': a wider one, or more storeys' : ''}`)
      if (needP > P) return refusal('plot.deep', `${what} needs a plot some ${needP} m deep, this one has ${P}`)
    }
    if (cook && ask(set, { cook: '' })) return refusal('wishes.kitchen', `with these rooms the kitchen of ${a} has no place ${isSide ? `on the ${cook}` : `at the ${cook}`}: leave out kitchen, or wish for another side`)
    if (set.area)
      for (const more of [1.12, 1.25, 1.45, 1.7]) {
        const area = Math.ceil((set.area * more) / 5) * 5
        if (ask({ ...set, area })) return refusal('options.area', `${a} with these rooms needs some ${area} m2, area is ${set.area}: leave out area, or wish for fewer rooms`)
      }
    if (set.area && ask({ ...set, area: 0 })) return refusal('options.area', `${set.area} m2 do not go with these rooms in ${a}: leave out area, wish for other rooms, or set another kind`)
    if (kind !== 'bungalow' && set.storeys && set.storeys < 3 && ask({ ...set, storeys: set.storeys + 1 })) return refusal('options.storeys', `${a} has no room for all that is wished on ${some(set.storeys, 'storey')}: set storeys: ${set.storeys + 1}, or wish for fewer rooms`)
    return refusal(wishes.rooms ? 'wishes.rooms' : wishes.bedrooms !== undefined ? 'wishes.bedrooms' : 'options.kind', `${a} has no room for all that is wished: fewer rooms, or another kind`)
  }

  // ---------- where it stands ----------
  const { kind, w, d, f, count } = home
  const { units } = given
  const isShared = kind === 'semi' || kind === 'terraced'
  const cars = isCovered ? GARAGE : 0
  // The side with the drive, seen from the street; a half that stands by itself has its neighbour on the other one.
  const cookRight = home.storeys[0].rooms.find(({ name }) => name === 'kitchen').x0 > 0.01
  const isMirrored = isSide ? cookRight !== (cook === 'right') : dice.chance('mirror', 0.5)
  // The stairs go up at the wall to the neighbours, where no light comes in.
  const stairsAtSide = home.storeys[0].core[0] < 0.01
  const isWest = isSide ? cook === 'left' : isShared && stairsAtSide ? isMirrored : dice.chance('drive', 0.5)
  const long = w * units + T
  const lot = !alone || !isShared ? W : kind === 'terraced' ? long : Math.min(W, long + 0.7 + Math.max(cars, 2.6))
  const spare = lot - long - cars * (units > 1 ? 2 : 1)
  // Detached ones leave more garden on one side.
  const x0 =
    T / 2 +
    (!alone || !isShared
      ? units > 1 || !cars ? spare / 2 + (units > 1 ? cars : 0) : isWest ? cars + spare / 2 : spare / 2
      : kind === 'terraced' ? 0 : isWest ? lot - long : 0)
  const y0 = R(clamp((P - d - T) * 0.38, 1.3, 5.4) + T / 2)
  const [X0, X1] = [x0, x0 + w * units]

  return { home, kind, w, d, f, count, units, isShared, cars, isCovered, isMirrored, stairsAtSide, isWest, lot, X0, X1, y0 }
}

export default function house(plot: StylePlot, dice: Dice, set: OptionsOf<typeof options>, wishes: Wishes): House | Refusal {
  const { deep: P, alone, street } = plot

  const shops = plot.use?.some((word) => word !== 'home') && commercial(plot, set, dice)
  const plan = shops || residential(plot, dice, set, wishes)
  if (plan.refuse) return plan
  const { fronts, home, kind, w, d, f, count, units, isShared, cars, isCovered, isMirrored, stairsAtSide, isWest, lot, X0, X1, y0 } = plan
  const extra = fronts ? 0.55 : 0
  const levels = Array.from({ length: count }, (_, i) => LEVEL + i * (HIGH + 0.25) + (i ? extra : 0))

  // ---------- colors ----------
  const common = street !== undefined && dice.chance('neighbours', 0.84)
  const mode = common ? (street < 0.3 ? 'country' : street < 0.8 ? 'classic' : 'modern') : dice.pick('look', ['classic', 'classic', 'modern', 'country'])
  const wallKind = set.walls === 'mixed' ? dice.pick('walls', mode === 'modern' ? ['white', 'white', 'cool'] : ['white', 'warm', 'warm', 'cool', 'brick']) : set.walls
  const outer = own(set.walls) ? `plaster:${set.walls}` : dice.pick('tone', COLORS[wallKind]).replace(/^#/, 'plaster:#')
  const roofColor = common ? (street < 0.54 ? 'red' : 'dark') : dice.pick('roof', mode === 'modern' ? ['dark'] : ['red', 'red', 'dark'])
  const tiles = own(set.roof) || dice.pick('tiles', TILES[set.roof === 'mixed' ? roofColor : set.roof])
  const wood = own(set.wood) || dice.pick('wood', WOODS)
  const accent = own(set.accent) || dice.pick('accent', DOORS)
  const frame = mode === 'modern' ? '#43484c' : '#f3f1ec'
  const shutters = mode === 'country' && count < 3 ? (own(set.accent) || dice.pick('shutters', ['#5f7a66', '#6d4a3a', '#5b7285'])) : ''

  // ---------- storeys ----------
  const names = count === 1 ? ['Ground floor'] : count === 2 ? ['Ground floor', 'Upper floor'] : ['Ground floor', 'First floor', 'Second floor']
  const floors = levels.map((_, i) => ({ id: ['ground-floor', count > 2 ? 'first-floor' : 'upper-floor', 'second-floor'][i], name: names[i], height: HIGH + (i ? 0 : extra), walls: [], rooms: [] }))
  const objects = []
  const zones = []
  const sides = units === 1 ? [''] : units === 2 ? ['left-', 'right-'] : ['left-', 'middle-', 'right-']
  const add = (id, name, parts, at, more = {}) => objects.push({ id, type: 'custom', name, position: at.map(R), rotation: 0, parts, ...more })

  /** Painted fascia, low boards under the glass and a folding shade over the tables. */
  function shopFront(id, word, x, front, width, color, plain, shade) {
    const span = width - 2.05
    const parts = [
      box(0, -0.09, 2.46, width - 0.22, 0.18, 0.72, plain ? '#f5f2e7' : color),
      { shape: 'text', text: word.toUpperCase(), at: [0, -0.19, 2.49], size: [R(Math.min(width - 1, word.length * 0.62)), 0.01, 0.66], surface: plain ? color : '#fff3d8' },
      box(-0.625, -0.08, 0.12, span + 0.1, 0.16, plain ? 0.85 : 0.33, color),
    ]
    if (shade && front > 1.4) {
      const stripes = Math.round(span / 0.8) * 2 + 1
      const stripe = (span + 0.24) / stripes
      for (let j = 0; j < stripes; j++) {
        const cloth = j % 2 ? '#fff1cf' : color
        const at = -0.625 + (j - (stripes - 1) / 2) * stripe
        parts.push(box(at, -0.74, 2.29, stripe, 1.24, 0.05, cloth, { rotate: [16, 0, 0] }),
          box(at, -1.33, 1.96, stripe, 0.04, 0.18, cloth))
      }
      const tables = Math.floor(span / 2)
      if (front > 3) for (let j = 0; j < tables; j++) objects.push({
        id: `${id}-table-${j}`, type: 'gardentable', position: [R(x - 0.625 + (j - (tables - 1) / 2) * 2), R(front - 1.95)],
        size: [1.4, 2, 0.88], rotation: 0, surface: `wood:${wood}`,
      })
    }
    add(`${id}-front`, 'Shop front', parts, [x, front])
  }

  for (const [i, floor] of floors.entries()) {
    const wall = (id, from, to, thickness, exterior) => {
      const made = { id: `${floor.id}-${id}`, from: from.map(R), to: to.map(R), thickness, exterior, ...(exterior && { surface: outer }), openings: [] }
      floor.walls.push(made)
      return made
    }
    const south = wall('front', [X0, y0], [X1, y0], T, true)
    const back = y0 + d
    const north = wall('back', [fronts ? X1 : X0, back], [fronts ? X0 : X1, back], T, true)
    const [west, east] = [X0, X1].map((x, k) => wall(k ? 'right' : 'left', [x, y0], [x, y0 + d], T, true))
    if (fronts) {
      const room = (id, name, a, b, use = '') => floor.rooms.push({
        id, name, outline: rect(X0 + a, y0, X0 + b, y0 + d), floor: use ? FLOORS.hall : 'parquet:#bd9468', walls: '#f3efe6', ...(use && { use }),
      })
      const light = (face, at, width, sill = 0.85, panes = 2) => face.openings.push({
        id: `${face.id}-window-${face.openings.length}`, type: 'window', at: R(at), width: R(width), height: R(2.25 - sill), sill, surface: frame, panes,
      })
      if (i) {
        room(`flat-${i}`, 'Rooms', 0, w)
        for (const face of [south, north]) {
          const bays = Math.round(w / 3.2)
          for (let k = 0; k < bays; k++) light(face, (k + 0.5) * w / bays, 1.45)
        }
        for (const face of [west, east]) for (const at of [2, d - 2]) light(face, at, 1.2)
        continue
      }
      const front = y0 - T / 2
      zones.push({ id: 'terrace', name: 'Terrace', outline: rect(X0 - T / 2, 0, X1 + T / 2, front), surface: 'paving:#c4bbab' })
      let a = 0
      for (const [k, { word, width }] of fronts.entries()) {
        const b = a + width
        const mid = (a + b) / 2
        if (k) wall(`party-${k}`, [X0 + a, y0], [X0 + a, y0 + d], PARTY, false)
        const door = (face, id, at, surface) => face.openings.push({ id, type: 'door', at: R(at), width: 1.05, height: 2.15, sill: 0, surface })
        if (word === 'home') {
          room('passage', 'Passage', a, b)
          door(south, 'flats-door', mid, accent)
          add('canopy', 'canopy', [box(0, -0.5, 2.48, 1.8, 1, 0.12, `planks:${wood}`)], [X0 + mid, front])
        } else {
          const id = `shop-${k}`
          room(id, 'Shop', a, b, word)
          door(south, `${id}-door`, b - 1, accent)
          // The back wall runs from right to left.
          door(north, `${id}-yard`, w - a - 1, frame)
          light(north, w - mid - 0.6, 1.3, 1.05)
          const plain = word === 'pharmacy' || word === 'laundry' || word === 'workshop'
          const shade = word === 'cafe' || word === 'bakery' || word === 'tavern'
          const span = width - 2.05
          const center = mid - 0.625
          const color = plain ? '#31635e' : dice.pick(`paint-${k}`, ['#315a50', '#973f37', '#30536a', '#844032'])
          light(south, center, span, plain ? 0.9 : 0.36, Math.ceil(span / 1.6))
          if (!k || k === fronts.length - 1) light(k ? east : west, 1.85, 2.5, plain ? 0.9 : 0.36)
          shopFront(id, word, X0 + mid, front, width, color, plain, shade)
        }
        a = b
      }
      continue
    }

    for (let k = 1; k < units; k++) wall(`party-${k}`, [X0 + k * w, y0], [X0 + k * w, y0 + d], PARTY, false)

    for (const [k, side] of sides.entries()) {
      // The stairs of two halves are at the wall between them.
      const isFlipped = units === 1 ? isMirrored : (k % 2 === 0) === stairsAtSide
      const from = X0 + k * w
      const X = (x) => (isFlipped ? from + w - x : from + x)
      const { rooms, hall: [h0, h1], core: [c0, c1], across, up } = home.storeys[i]
      const inner = []
      for (const [y, a, b] of across) {
        const [p, q] = isFlipped ? [X(b), X(a)] : [X(a), X(b)]
        inner.push({ y, a, b, made: wall(`${side}inner-${inner.length + 1}`, [p, y0 + y], [q, y0 + y], THIN, false) })
      }
      for (const [x, a, b] of up) inner.push({ x, a, b, made: wall(`${side}inner-${inner.length + 1}`, [X(x), y0 + a], [X(x), y0 + b], THIN, false) })
      /** A door or a way through in a wall across at `y`, or in one at `x`, around this place of the plan. */
      const through = (id, { x, y }, at, width, type = 'door') => {
        const found = inner.find((one) => (x === undefined ? one.y === y : one.x === x) && one.a < at && one.b > at)
        const { made } = found
        const place = x === undefined ? Math.abs(X(at) - made.from[0]) : y0 + at - made.from[1]
        const long = x === undefined ? made.to[0] - made.from[0] : made.to[1] - made.from[1]
        made.openings.push({ id: `${side}${id}`, type, at: R(place), width, height: type === 'passage' ? 2.15 : 2.05, sill: 0, ...(type === 'door' && { surface: '#f1eee6', hinge: place < long / 2 ? 'right' : 'left' }) })
      }

      // The hall: from the front door to the band at the back, with the strip before the rooms there.
      const corners = [[c0, 0], [c1, 0], ...(h1 > c1 ? [[c1, f - STRIP], [h1, f - STRIP]] : []), [h1, f], [h0, f], ...(h0 < c0 ? [[h0, f - STRIP], [c0, f - STRIP]] : [])]
      const outlineOf = (list) => (isFlipped ? list.toReversed() : list).map(([x, y]) => [R(X(x)), R(y0 + y)])
      floor.rooms.push({ id: `${side}${i ? (i > 1 ? 'landing-2' : 'landing') : 'hall'}`, name: i ? 'Landing' : 'Hall', outline: outlineOf(corners), floor: i ? 'parquet:#b98e63' : FLOORS.hall, walls: '#f3efe6' })

      // ---------- rooms ----------
      const seen = {}
      const free = [k === 0 && !(isShared && alone && (kind === 'terraced' || !isWest)), k === units - 1 && !(isShared && alone && (kind === 'terraced' || isWest))]
      const cooks = rooms.find(({ name }) => name === 'kitchen')
      const eats = rooms.find(({ name }) => name === 'dining')
      for (const one of rooms) {
        const { name, x0: a, x1: b, y0: s, y1: n } = one
        const before = home.storeys.slice(0, i).reduce((m, { rooms: other }) => m + other.filter((two) => two.name === name).length, 0)
        seen[name] = (seen[name] ?? before) + 1
        const number = seen[name] > 1 ? `-${seen[name]}` : ''
        const id = `${name}${number}`
        const size = netOf(b - a, n - s)
        const options = name === 'living' ? { corner: eats ? 'reading' : 'dining' } : name === 'kitchen' ? { seats: eats ? 0 : 4 } : OPTIONS[name]
        floor.rooms.push({
          id: `${side}${id}`, name: `${ROOMS[name].name}${number.replace('-', ' ')}`, outline: outlineOf([[a, s], [b, s], [b, n], [a, n]]),
          floor: FLOORS[name] ?? 'parquet:#bd9468', walls: '#f3efe6', ...(FROM[name] && { from: FROM[name], ...(options && Object.keys(options).length && { options }) }),
        })

        // Its door: to the strip or beside it, for those at the back to where the hall touches them.
        if (s >= f) {
          const [p, q] = [Math.max(a, h0), Math.min(b, h1)]
          if (q - p > DOOR - 0.02) through(`${id}-door`, { y: f }, q - p < 1.5 ? (p + q) / 2 : p === a ? p + 0.66 : q === b ? q - 0.66 : (p + q) / 2, 0.88)
        } else if (n <= f - STRIP + 0.01 && n > s && (name !== 'toilet' || s > 0) && rooms.every((two) => two.y0 !== n || two.x0 !== a)) {
          through(`${id}-door`, { y: f - STRIP }, a >= c1 ? a + 0.68 : b - 0.68, 0.88)
        } else {
          const x = a >= c1 ? a : b
          const isAtHall = i === 0 && (x === c0 || x === c1)
          const low = Math.max(s, isAtHall ? 0.2 : f - STRIP)
          through(`${id}-door`, { x }, n - low < 1.5 ? (n + low) / 2 : n - 0.66, name === 'toilet' ? 0.8 : 0.88)
        }

        // ---------- light ----------
        const isBack = s >= f
        const face = isBack ? north : south
        if (isBack || s === 0) {
          const hole = (id, x, width, sill, type = 'window', more = {}) =>
            face.openings.push({ id: `${side}${id}`, type, at: R(X(x) - X0), width: R(width), height: R(2.25 - sill), sill, surface: frame, ...more })
          const net = b - a - 0.5
          const mid = (a + b) / 2 + (a < 0.01 ? 0.1 : 0) - (b > w - 0.01 ? 0.1 : 0)
          const small = name === 'toilet' || name === 'storeroom' || name === 'utility'
          if (small) hole(`${id}-window`, mid, 0.6, 1.35)
          else if (name === 'bath') hole(`${id}-window`, mid, Math.min(net, 0.95), 1.15)
          else if (isBack && i === 0 && (name === 'living' || name === 'dining')) {
            const isTwo = net > (name === 'living' ? 4.6 : 4.1)
            const wide = clamp(isTwo ? net / 2 - 0.2 : net - 0.3, 1.5, name === 'living' ? 2.7 : 1.9)
            if (isTwo) {
              hole(`${id}-garden-door`, mid - net / 4, wide, 0, 'glassdoor', { panes: Math.round(wide / 0.9) })
              hole(`${id}-window`, mid + net / 4 + 0.1, 1.5, 0.85, 'window', { panes: 2, ...(shutters && { shutters }) })
            } else hole(`${id}-garden-door`, mid, wide, 0, 'glassdoor', { panes: Math.round(wide / 0.9) })
          } else {
            const wide = clamp(net * 0.5, 1, 1.75)
            const sill = name === 'kitchen' ? 1.05 : 0.85
            const add = { panes: wide > 1.2 ? 2 : 1, ...(shutters && net > wide * 2 && { shutters }) }
            if (net > 3.9) for (const s of [-1, 1]) hole(`${id}-window${s > 0 ? '-2' : ''}`, mid + (s * net) / 4, 1.2, sill, 'window', { ...add, panes: 2 })
            else hole(`${id}-window`, mid, wide, sill, 'window', add)
          }
          // Those at a corner get some from the side as well.
          for (const [at, face, isFree, there] of [[isFlipped ? b : a, west, free[0], 'left'], [isFlipped ? a : b, east, free[1], 'right']]) {
            if (!isFree || small || (at > 0.01 && at < w - 0.01) || (cars && i === 0 && (s + n) / 2 < 7.6 && (units > 1 || (face === west) === isWest))) continue
            if (name === 'bath' || dice.chance(`side-${side}${i}-${id}`, 0.6)) face.openings.push({ id: `${side}${id}-${there}-window`, type: 'window', at: R((s + n) / 2 + (isBack ? 0.3 : 0)), width: name === 'bath' ? 0.7 : 1, height: 1.3, sill: 0.95, surface: frame, panes: 1 })
          }
        }

        // ---------- what no file furnishes ----------
        const lower = (type, x, y, rotation, size, more = {}) =>
          objects.push({ id: `${side}${id}-${type}`, type, floor: floor.id, position: [X(x), y0 + y].map(R), rotation: isFlipped ? (360 - rotation) % 360 : rotation, size, ...more })
        const far = a >= c1 ? 1 : -1
        const wallAt = far > 0 ? b - (b > w - 0.01 ? T / 2 : THIN / 2) : a + (a < 0.01 ? T / 2 : THIN / 2)
        if (name === 'toilet') {
          lower('toilet', wallAt - far * 0.34, s === 0 ? T / 2 + 0.42 : (s + n) / 2 , far > 0 ? 270 : 90, [0.38, 0.65, 0.8])
          lower('basin', s === 0 ? wallAt - far * 0.42 : (a + b) / 2, s === 0 ? n - 0.24 : s + 0.24, s === 0 ? 0 : 180, [0.5, 0.36, 0.85])
        }
        if (name === 'storeroom' && size > 1) {
          const width = Math.min(n - s - (s === 0 ? 0.4 : 0.25), 1.6)
          lower('shelf', wallAt - far * 0.18, s + (s === 0 ? T / 2 : THIN / 2) + width / 2 + 0.03, far > 0 ? 270 : 90, [R(width), 0.32, 1.9])
        }
      }
      // From the table to the sofa and to the stove.
      const beside = (one, two) => one && two && one.y0 >= f && two.y0 >= f && (one.x1 === two.x0 || two.x1 === one.x0)
      const lives = rooms.find(({ name }) => name === 'living')
      const mid = f + home.b / 2
      if (beside(lives, eats)) through('living-dining', { x: Math.max(lives.x0, eats.x0) }, mid, 1.8, 'passage')
      if (beside(cooks, eats)) through('kitchen-dining', { x: Math.max(cooks.x0, eats.x0) }, mid, 1.1, 'passage')
      else if (beside(cooks, lives) && !eats) through('kitchen-living', { x: Math.max(cooks.x0, lives.x0) }, mid, 1.1, 'passage')
      const table = eats ?? lives
      if (cooks && cooks.y0 < f && cooks.y1 >= f - 0.01 && table) {
        const [p, q] = [Math.max(cooks.x0, table.x0), Math.min(cooks.x1, table.x1)]
        if (q - p > 1.6) through('kitchen-dining', { y: f }, (p + q) / 2, 1.1, 'passage')
      }

      // ---------- the front door and the stairs ----------
      if (i === 0) {
        const at = count > 1 ? (c0 + (c0 ? STAIRS - 0.1 : STAIRS) + c1) / 2 : (c0 + c1) / 2
        south.openings.push({ id: `${side}front-door`, type: 'door', at: R(X(at) - X0), width: 1, height: 2.15, sill: 0, surface: accent, hinge: isFlipped ? 'left' : 'right' })
        const depth = 1.1
        const canopy = mode === 'modern' ? '#5a5f63' : `planks:${wood}`
        add(`${side}canopy`, 'canopy', [box(0, 0, 2.62, 1.9, depth, 0.1, canopy), ...(mode === 'modern' ? [] : [-0.8, 0.8].map((x) => box(x, depth / 2 - 0.05, 2.1, 0.07, 0.07, 0.72, `wood:${wood}`, { rotate: [42, 0, 0] })))], [X(at), y0 - T / 2 - depth / 2 - 0.02])
        const width = 1.3
        zones.push({ id: `${side}path`, name: 'Path', outline: rect(X(at) - width / 2, 0, X(at) + width / 2, y0 - T / 2), surface: 'paving:#bdb6aa' })
        const [low, high] = [eats && eats.y0 >= f ? Math.min(eats.x0, lives.x0) : lives.x0, eats && eats.y0 >= f ? Math.max(eats.x1, lives.x1) : lives.x1]
        const [p, q] = [X(low + 0.2), X(high - 0.2)].toSorted((a, b) => a - b)
        const terrace = [p, y0 + d + T / 2, q, Math.min(P - 0.5, y0 + d + T / 2 + 3)]
        zones.push({ id: `${side}terrace`, name: 'Terrace', outline: rect(...terrace), surface: mode === 'country' || mode === 'modern' ? `planks:${wood}` : 'paving:#c4bbab' })
        if (terrace[3] - terrace[1] > 2.4 && (alone || dice.chance(`${side}table`, 0.2))) objects.push({ id: `${side}garden-table`, type: 'gardentable', position: [R(p + (q - p) * 0.72), R(terrace[1] + 1.65)], rotation: 0 })
      }
      if (i < count - 1) {
        const deep = 2.2
        const x = c0 + (c0 ? THIN / 2 : T / 2) + 0.92
        objects.push({ id: `${side}stairs${i ? '-2' : ''}`, type: 'windingstairs', name: 'Stairs', floor: floor.id, position: [R(X(x)), R(y0 + T / 2 + 0.03 + deep / 2)], rotation: 180, size: [1.8, deep, HIGH + 0.25], ...(!isFlipped && { turn: -180 }) })
      }
      // Light for the stairs, where nothing goes up in front of it.
      if (i === count - 1 && count > 1) south.openings.push({ id: `${side}stairs-window`, type: 'window', at: R(X(c0 + (c0 ? STAIRS / 2 - 0.05 : STAIRS / 2 + 0.08)) - X0), width: 0.8, height: 1.3, sill: 0.95, surface: frame, panes: 1 })
    }
  }

  // ---------- roofs ----------
  const top = levels[count - 1] + floors[count - 1].height + 0.06
  const body = [X0 - T / 2, y0 - T / 2, X1 + T / 2, y0 + d + T / 2].map(R)
  const [wide, deep] = [body[2] - body[0], body[3] - body[1]]
  const shape = set.roofs === 'mixed' ? dice.pick('roofs', mode === 'modern' ? ['flat', 'flat', 'shed', 'gable'] : isShared ? ['gable', 'gable', 'gable', 'hip'] : ['gable', 'gable', 'gable', 'hip']) : set.roofs
  const along = isShared || wide > deep + 1 ? 'x' : dice.pick('ridge', ['x', 'y'])
  const items = []
  const roof = { id: 'roof', type: shape, rect: body, eaves: R(top), surface: `rooftiles:${tiles}`, items }
  const half = (shape === 'hip' ? Math.min(wide, deep) : along === 'x' ? deep : wide) / 2
  if (shape === 'flat') Object.assign(roof, { pitch: 0, overhang: 0.25, thickness: 0.35, surface: '#6b6e70' })
  else if (shape === 'shed') Object.assign(roof, { pitch: 9, fall: dice.pick('fall', ['north', 'south']), overhang: 0.45, thickness: 0.22, surface: '#5d6164' })
  else Object.assign(roof, { pitch: shape === 'hip' ? (count === 1 ? 26 : 30) : count === 1 ? 30 : count === 3 ? 32 : dice.pick('pitch', [36, 40, 44]), overhang: isShared && alone ? 0.3 : 0.5, thickness: 0.24, ...(shape === 'gable' && { ridge: along }) })
  const [cx, cy] = [(body[0] + body[2]) / 2, (body[1] + body[3]) / 2]
  if (shape === 'gable' || shape === 'hip') {
    for (const [k, side] of sides.entries()) {
      const x = units > 1 ? X0 + (k + 0.5) * w : cx + (along === 'x' ? wide * dice.pick('chimney', [-0.2, 0.2]) : 0.9)
      items.push({ id: `${side}chimney`, type: 'chimney', position: [R(x), R(along === 'x' ? cy + 0.9 : cy + deep * 0.15)], size: [0.6, 0.6], surface: wallKind === 'brick' ? 'brick:#a5604c' : '#a9a49a' })
    }
  }
  // Somebody lives under the roof, or at least it has some light.
  const peak = half * Math.tan((roof.pitch * Math.PI) / 180)
  if (shape === 'gable' && peak > 2.4)
    for (const k of [0, 1]) {
      const isTaken = along === 'x' && ((isShared && alone && (kind === 'terraced' || (k === 0) !== isWest)) || (isCovered === 'garage' && (units > 1 || (k === 0) === isWest)))
      const [x, y] = along === 'x' ? [k ? body[2] : body[0], cy] : [cx, k ? body[3] : body[1]]
      const at = top + 0.45
      const pane = peak > 3 ? 1.1 : 0.8
      const parts = [box(0, -0.05, 0.05, pane + 0.14, 0.06, 1.14, frame), box(0, -0.07, 0.12, pane, 0.06, 1, '#5f7078'), box(0, -0.08, 0.12, 0.06, 0.07, 1, frame), box(0, -0.1, 0, pane + 0.3, 0.16, 0.05, '#d9d4c8')]
      if (!isTaken) add(`gable-window-${k + 1}`, 'window in the gable', parts, [x, y], { lift: R(at - 0.05), rotation: along === 'x' ? (k ? 90 : 270) : k ? 180 : 0 })
    }
  if (set.solar && shape !== 'flat' && dice.chance('solar', 0.45)) {
    const slope = shape === 'shed' ? deep / 2 : half
    const span = along === 'x' || shape !== 'gable' ? wide : deep
    const size = [Math.min(shape === 'hip' ? span * 0.35 : span * 0.62, 7.5), Math.min(slope * (shape === 'hip' ? 0.36 : 0.6), 3.6)]
    const position = shape === 'shed' ? [cx, cy] : along === 'x' || shape === 'hip' ? [cx, body[1] + slope * (shape === 'hip' ? 0.38 : 0.48)] : [body[0] + slope * 0.48, cy]
    if (size[0] > 1.6) items.push({ id: 'solar', type: 'solar', position: position.map(R), size: size.map(R) })
  }
  const roofs = [roof]

  // ---------- garages and carports ----------
  if (cars)
    for (const west of units > 1 ? [true, false] : [isWest]) {
      const name = units > 1 ? (west ? 'left-' : 'right-') : ''
      const wide = 3.1
      const g0 = west ? body[0] - wide - 0.03 : body[2] + 0.03
      const [s, long] = [y0 + 0.9, 5.9]
      zones.push({ id: `${name}drive`, name: 'Drive', outline: rect(g0 + 0.15, 0, g0 + wide - 0.15, isCovered === 'garage' ? s : s + long), surface: 'paving:#a9a59c' })
      const mid = g0 + wide / 2
      if (isCovered === 'garage') {
        const [a, b, t] = [g0 + 0.1, g0 + wide - 0.1, 0.2]
        const made = [[[a, s], [b, s]], [[b, s], [b, s + long]], [[a, s + long], [b, s + long]], [[a, s], [a, s + long]]].map(([from, to], k) => ({ id: `${name}garage-${['front', 'right', 'back', 'left'][k]}`, from: from.map(R), to: to.map(R), thickness: t, exterior: true, surface: outer, openings: [] }))
        made[0].openings.push({ id: `${name}garage-door`, type: 'garage', at: R((b - a) / 2), width: 2.5, height: 2.1, sill: 0, surface: accent })
        floors[0].walls.push(...made)
        floors[0].rooms.push({ id: `${name}garage`, name: 'Garage', outline: rect(a, s, b, s + long), floor: 'concrete', walls: '#e4e1da' })
        roofs.push({ id: `${name}garage-roof`, type: 'flat', rect: [a - t / 2, s - t / 2, b + t / 2, s + long + t / 2].map(R), eaves: R(LEVEL + 2.4), pitch: 0, overhang: 0.08, thickness: 0.25, surface: '#7b7d7d', items: [] })
      } else {
        const posts = [-1, 1].flatMap((x) => [-1, 1].map((y) => box(x * (wide / 2 - 0.12), y * (long / 2 - 0.3), 0, 0.12, 0.12, 2.3, `wood:${wood}`)))
        add(`${name}carport`, 'carport', [...posts, box(0, 0, 2.3, wide, long, 0.2, `planks:${wood}`), box(0, 0, 2.5, wide - 0.1, long - 0.1, 0.05, '#6f7272')], [mid, s + long / 2])
      }
      if ((isCovered !== 'garage' || s > 4.8) && dice.chance(`${name}car`, alone || street !== undefined ? 0.6 : 0.2)) objects.push({ id: `${name}car`, type: 'car', position: [R(mid), R(isCovered === 'garage' ? s - 2.5 : s + long / 2)], rotation: 0, surface: dice.pick(`${name}car-color`, ['#a03a35', '#38556b', '#d8d8d4', '#4a4d50', '#6d7f5e']) })
    }

  return {
    version: 1,
    name: fronts ? 'Shop' : units > 1 ? (units > 2 ? 'Terraced houses' : kind === 'terraced' ? 'Terraced houses' : 'Semi-detached houses') : HOUSES[kind].name,
    scene: { time: 'day', season: 'summer', snowfall: false, ground: 'grass', plot: [0, 0, R(lot), R(P)], zones },
    materials: {},
    floors,
    roofs,
    objects,
  }
}
