# Garments drawn by a program

A garment program (`<name>.wear.ts`) builds a custom garment as plain `Piece[]` data — capes, kimonos, aprons,
pleated dresses, tunics, armour — so the same garment fits every body without touching vertices. A person's text names
it in `wear`:

```yaml
wear:
  - { kind: shirt, color: "#e9e5dc" }
  - { kind: trousers, color: "#2f3e55" }
  - { kind: custom, from: cape.wear.ts, color: "#7a2e35", values: { length: 0.75 } }
  - { kind: boots }
```

formfolk never runs code from a file itself: the host runs `<name>.wear.ts` in its sandbox and hands the resulting
`Piece[]` to `buildFigure(person, model, { wear })` or runs `await runWearProgram(program, person, model)`.

## The file

- Named `<name>.wear.ts`: small letters, e.g. `cape.wear.ts`.
- `export default function wear(body, dice, set)` returns `Piece[]`. Called once per body.
- `export const options = { … } as const` is optional: up to 12 dials of the garment, each with a default. `set` has
  each option over its default. Everything must hold at both ends of every option.
- Runs in a sandbox: no runtime `import` or `require`, no network, files, clock or `Math.random`.
  `import type { HeardBody, OptionsOf, Piece, WearDice } from 'formfolk'` is fine (types are erased before running).
  Write small helpers (`clamp`, `shade`, `lerp`) inside the file itself.
- Pure and deterministic: return plain JSON-serialisable `Piece[]` (no functions, classes or `NaN`). Use `dice` for
  any variation.

## A whole small program

`cape.wear.ts`:

```ts
import type { HeardBody, OptionsOf, Piece, Ring, WearDice } from 'formfolk'

export const options = {
  length: {
    type: 'number',
    minimum: 0.25,
    maximum: 0.88,
    default: 0.7,
    description: '0.25 hip, 0.5 knee, 0.88 low calf.',
  },
  flare: {
    type: 'number',
    minimum: 0,
    maximum: 1,
    default: 0.5,
    description: 'How wide the cape sweeps below the hips.',
  },
  clasp: { type: 'boolean', default: true, description: 'A front neck clasp.' },
} as const

function hexRgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
}

function darken(hex: string, amount: number): string {
  const [r, g, b] = hexRgb(hex).map((c) => Math.max(0, Math.round(c * (1 - amount)))) as [number, number, number]
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

const clamp = (v: unknown, lo: number, hi: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback

/** A draped shoulder cape with an open front, collar band, optional clasp, and flowing tail. */
export default function wear(body: HeardBody, _dice: WearDice, set: OptionsOf<typeof options>): Piece[] {
  const length = clamp(set.length, options.length.minimum, options.length.maximum, options.length.default)
  const flare = clamp(set.flare, options.flare.minimum, options.flare.maximum, options.flare.default)
  const clasp = typeof set.clasp === 'boolean' ? set.clasp : options.clasp.default
  const color = body.given.includes('color') ? body.garment.color : '#6e2b33'
  const out = 0.011 + 0.004 * body.garment.fit
  const split = 0.72
  const hem =
    length <= 0.5
      ? body.levels.hips + (body.levels.knee - body.levels.hips) * (length * 2)
      : body.levels.knee + (body.levels.ankle - body.levels.knee) * ((length - 0.5) * 2)

  const rings: Ring[] = []
  const count = Math.max(2, Math.ceil((hem - split) / 0.08))
  const torsoMetres = body.heights.neck - body.heights.crotch
  for (let i = 1; i <= count; i++) {
    const share = i / count
    const level = split + (hem - split) * share
    const drop = (level - split) * torsoMetres
    rings.push({
      level,
      out: out + 0.014,
      spread: (0.06 + 0.14 * flare) * drop,
    })
  }

  const neck = { wide: 1.42, forward: 0.35, back: 0.68, front: 0.68 }
  const falls = { share: 1 }

  const pieces: Piece[] = [
    {
      type: 'cut',
      color,
      from: [
        { limb: 'torso', level: [0, split], around: [0.11, 0.89] },
        { limb: 'neck', around: [0.06, 0.94] },
        { limb: 'arm', along: [0, 0.15] },
      ],
      neck,
      out,
      ease: [
        { in: { limb: 'torso', level: [0.08, split] }, out: 0.035 + 0.02 * flare },
        { in: { limb: 'arm', along: [0.02, 0.15] }, out: 0.028 },
      ],
      smooth: 18,
      rim: 0.006,
      hang: rings,
      tail: true,
      falls,
    },
    {
      type: 'cut',
      color: darken(color, 0.18),
      from: [
        { limb: 'torso', around: [0.04, 0.96] },
        { limb: 'neck', around: [0.04, 0.96] },
      ],
      neck: { wide: 0.5, forward: 0.1, back: 0.72, front: 0.52, band: 0.42 },
      out: out + 0.003,
      smooth: 6,
      rim: 0.004,
      falls,
    },
  ]

  if (clasp) {
    pieces.push({
      type: 'solid',
      color: '#c9a13a',
      shape: { disc: 0.015 },
      at: { limb: 'torso', along: 0.04, around: 0 },
      out: 0.004,
      falls,
    })
  }

  return pieces
}
```

## What it gets

The types of `body`, `dice`, options and the function, all exported by `formfolk`:

```ts
/** A body as a garment program hears it: measures, vertical levels, heights and garment fields, with no vertices. */
export interface HeardBody {
  /** '' for somebody without one. */
  name: string
  /** 0 for somebody without one. Dice know it already. */
  seed: number
  build: Build
  /** Metres, barefoot. */
  height: number
  /** All 11 body measures in metres: height, chest, underbust, waist, hip, neck, shoulders, upperArm, thigh, arm, inseam. */
  body: Record<MeasureName, number>
  /** Key vertical levels on the torso scale (`Region.level` / `Ring.level`: 0 base of neck, 1 crotch). */
  levels: {
    waist: number
    hips: number
    crotch: number
    thigh: number
    knee: number
    calf: number
    ankle: number
    floor: number
  }
  /** Heights of key landmarks in metres over the bare soles (`Region.height`). */
  heights: {
    neck: number
    shoulder: number
    waist: number
    hips: number
    crotch: number
    knee: number
    ankle: number
  }
  /** Factors on natural proportions. */
  style: { head: number; eyes: number; hands: number; feet: number; plain: number }
  /** Garment entry fields from `person.wear`, with defaults filled in. */
  garment: {
    color: Color
    /** 0 tight, 1 loose. */
    fit: number
  }
  /** Which fields the garment entry itself set (`['color', 'fit', 'values.length']`). */
  given: string[]
}

/** Named dice handed to a garment program: the same name for the same person always gives the same number. */
export type WearDice = FigureDice
/** One option a garment program may export in `export const options = { … } as const`. */
export type WearOption = FigureOption
/** Up to 12 options exported by a garment program. */
export type WearOptions = FigureOptions

/** What a `.wear.ts` file exports as its default: `export default function wear(body, dice, set)`. */
export type WearFunction<Own extends WearOptions = WearOptions> = (
  body: HeardBody,
  dice: WearDice,
  set: OptionsOf<Own>,
) => Piece[]
```

- `body.levels` gives vertical positions directly on the torso scale (`Region.level` and `Ring.level`): `0` is the
  base of the neck, `waist` is `0.6`, `hips` is `0.86`, `crotch` is `1`, and `thigh`, `knee`, `calf`, `ankle`,
  `floor` scale automatically to the person's legs.
- `body.heights` gives the same landmarks in metres over bare soles (for `Region.height`).
- `body.garment` gives the entry's `color` and `fit`; `body.given` lists what the person's text explicitly set.

## What it gives

A garment program returns `Piece[]` (at least 1, at most 64 pieces). Each piece is a `cut`, `sole` or `solid`:

```ts
export type Side = 'left' | 'right'

/**
 * A place on a body, in the coordinates of a limb, so the same region fits every body. Every bound it names must hold.
 * A bound at the end of its scale (`along` from 0 or to 1) is no cut: the garment ends where the limb does.
 */
export interface Region {
  limb: 'torso' | 'neck' | 'arm' | 'hand' | 'leg' | 'foot'
  /** Left out: both sides. */
  side?: Side
  /** From, to down the limb, 0 to 1: arm and leg have their middle joint at 0.5 (`BodyFacts.along`). */
  along?: [number, number]
  /** From, to on the torso's scale for any limb, by height: 0 the base of the neck, 1 the crotch, 2.2 the floor. */
  level?: [number, number]
  /** From, to around the limb, 0 the front and 0.25 the person's left. `[0.9, 0.1]` is the front. */
  around?: [number, number]
  /** From, to in metres over the bare sole. */
  height?: [number, number]
}

/** What every piece says of itself. Pieces are built in their order, and each lies over the ones before it. */
interface Stuff {
  color: Color
  /** Default `cloth`. */
  material?: MaterialKind
  /** It hangs from the trunk instead of following it. Left out: it follows the skin. */
  falls?: Falls
}

/** How cloth falls from chest, belly and shoulder blades. */
export interface Falls {
  /** 0 it clings to the trunk, 1 it falls freely from what stands out furthest. */
  share: number
  /** The level (as `Region.level`) at which it is gathered to the body again: where a shirt is tucked in. */
  until?: number
}

/**
 * How a garment is cut around the neck. Lengths are shares of the neck's own: its radius for `wide`, its length
 * (base to the head's joint) for the heights.
 */
export interface Neckline {
  /** A round hole: 1 is as wide as the neck itself, 1.45 a round neck at its base. Lower at the throat than at the nape. */
  wide?: number
  /** How far in front of the neck's middle the hole's is, in radii of the neck: then it is higher at the nape. */
  forward?: number
  /** Horizontal stretch of the round hole (> 1 for a wide boat neckline). Default 1. */
  aspect?: number
  /** Vertical drop factor in front (> 0 elongates the cutout downward for a scoop neckline). Default 0. */
  drop?: number
  /** A line above which nothing is, for what goes up the neck: its height over the neck's base at the nape and at the throat. */
  back?: number
  front?: number
  /** A notch down the front: how far below the neck's base its tip is. */
  v?: number
  /** A square front cutout: half-width in neck radii (`wide`) and depth below the neck's base in neck lengths (`deep`). */
  square?: { wide: number; deep: number }
  /** Only so much from the hole and its notch is kept (without a hole: below the line): a collar. */
  band?: number
}

/** Pleats, gathers or ruffles around a ring of free cloth. */
export interface Pleats {
  /** Number of pleats around the full circumference (e.g. 12 to 24). */
  count: number
  /** How far each pleat crest stands out from the base ring, in metres. */
  depth: number
  /** 0 soft sinusoidal gathers/ruffles, 1 crisp accordion folds. Default 0.5. */
  sharp?: number
}

/** A ring of free cloth: its `level` (as `Region.level`) and how far from the body it hangs, in metres. */
export interface Ring {
  level: number
  out: number
  /** Optional smooth outward flare relative to the starting hip edge, in metres. */
  spread?: number
  /** Optional radial wave (pleats, gathers, or ruffles) around this ring. */
  pleats?: Pleats
}

/** Skin, cut out along its bounds and pushed out. */
export interface Cut extends Stuff {
  type: 'cut'
  /** The skin of any of these. */
  from: Region[]
  neck?: Neckline
  /** Metres over the skin; over a garment under it, it lies a little further out. */
  out: number
  /**
   * More room: nothing at the start of a region's `along`, `level` or `height` (one of them), `out` metres more at its end
   * and beyond; without any, all of the limb gets it. `around` limits which side does.
   */
  ease?: { in: Region; out: number }[]
  /** How often the cloth is smoothed: it then spans hollows instead of clinging. */
  smooth?: number
  /** Metres that its edges are turned in, towards the skin. */
  rim?: number
  /** `all`: it hides the skin and the garments under it; regions: only there; left out: nothing. */
  covers?: 'all' | Region[]
  /** Free cloth that falls from its lowest edge (the largest `level` it is cut at), ring by ring. */
  hang?: Ring[]
  /** The free cloth is a tail: only its front goes forward with the legs, the rest hangs. Without, one sits on it. */
  tail?: boolean
}

/** What a shoe stands on, under one foot. The person stands `height` higher. */
export interface Sole extends Stuff {
  type: 'sole'
  side: Side
  /** Metres of sole under the bare foot. */
  height: number
  /** Metres over the bare sole up to which the foot is inside it. */
  welt: number
  /** Metres over the skin, as the shoe's own `out`. */
  out: number
  /** Metres that it stands out around the shoe. */
  edge: number
  /** The shoe over it is closed: the skin of the foot under the welt is hidden too. */
  closed?: boolean
}

/** A small thing on the cloth: a button. It sits where a point of a limb is and moves with the skin there. */
export interface Solid extends Stuff {
  type: 'solid'
  shape: { disc: number } | { box: [number, number, number] }
  /** Where: a limb, how far down it and around it. */
  at: { limb: Region['limb']; side?: Side; along: number; around: number }
  /** Metres: thickness of a disc (>= 0.001), or minimum height over the skin for a box. */
  out: number
}

export type Piece = Cut | Sole | Solid
```

### Coordinates and tips

- **Limbs**: `torso`, `neck`, `arm`, `hand`, `leg`, `foot`. Omit `side` for both sides, or set `"left"` / `"right"`.
- **`along`** goes `0` to `1` down a limb (arm: shoulder 0, elbow 0.5, wrist 1; leg: hip 0, knee 0.5, ankle 1).
- **`around`** goes `0` to `1` around a limb: `0` is front center, `0.25` left, `0.5` back, `0.75` right. A wrap
  range like `[0.9, 0.1]` selects the front strip; `[0.12, 0.88]` selects the back and sides (leaving the front open).
- **`falls`**: `{ share: 1 }` lets a torso cut hang smoothly from bust, belly and shoulder blades; set `until: body.levels.waist` to gather it back in at the waist.
- **`hang`**: free-cloth rings hanging below the cut's lowest `level`. Set `tail: true` for coats and capes so the
  back hangs behind a seated person; omit `tail` (or `false`) for skirts and dresses so the person sits on it.
- **`pleats`**: on any `Ring`, `{ count, depth, sharp? }` adds radial pleats or gathers (`sharp: 0` soft ruffles,
  `sharp: 1` crisp accordion folds). Ramp `depth` up from the top ring to the hem so pleats emerge smoothly.
- **Materials**: `skin`, `eye`, `tooth`, `cloth`, `hair`, `leather` (default `cloth`).

### Limits

| Limit | Maximum |
| --- | --- |
| Pieces per garment | 64 |
| Regions in `from` / `covers` | 16 |
| `ease` entries per cut | 16 |
| `hang` rings per cut | 48 |
| `pleats.count` per ring | 48 |
| Vertices per built garment | 40,000 |

## How to work

Write the file, check it with `render` (which runs the trial and returns sheets of the test bodies from three sides plus a walk and a seat; pass `options` to try values), **look at the pictures**, and refine.

The trial tests the garment on 6 bodies at the usual options and at both ends of every option, and checks
`stand`, `stride`, `sit`, `squat` and `arms-up` poses for non-finite vertices and floor penetration:

- Anna: Average woman in shirt, trousers and shoes.
- Bruno: Tall broad man in sweater, trousers and boots.
- Heavy: Stout woman with full bust and hips.
- Slim: Tall slim woman in shoes only.
- Short: Short person in shoes only.
- Average: Average person barefoot with no other clothes.

What to check in pictures:

- **Front, three-quarter, side, back** across average, tall, slim and heavy builds: clean neckline, no skin poking
  through, balanced proportions.
- **Poses** (`stand`, `stride`, `sit`, `squat`): free cloth clears the knees in a stride, tails hang behind when
  seated, hems stay above the floor in a squat.
- **Both ends of every option**: nothing clips or collapses at the minimum or maximum.
