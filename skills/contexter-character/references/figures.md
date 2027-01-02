# People drawn by a program

A figure program draws people its own way: as blocks, as stick figures, as pegs. A person's text names it,
`look: blocks.figure.ts`, and the same text then gives a person of that kind, who walks, sits, speaks and feels like any
other. It is one TypeScript file that returns a **draft**, a figure as plain data: forms, no vertices. formfolk checks the
draft, lays the 64 joints, draws the forms, makes the face move and works out the measures. All of this is experimental.

**It is judged by how it looks**: clearly one kind and no other, good proportions, people that can be told apart, a face that
reads from a few metres, and nothing that breaks when they walk and sit. It is a design of its own: never a copy of the
characters of an existing game, toy, show or film, and never the likeness of a real person.

## The file

- It is called `<name>.figure.ts`: small letters, the name of the kind.
- `export default function figure(person, dice, set)` returns the `Draft`. It is called once for each person.
- `export const options = { … } as const` is optional: up to 12 dials of the kind, each with a default. `set` has each as it is
  set, or its default. Everything has to hold at both ends of every option.
- It runs in a sandbox: no `import` or `require` when it runs, no network, files, clock, timers or `Math.random`, and about two
  seconds for a person. `import type { Draft, … } from 'formfolk'` is fine: types are left out before it runs, and with them the
  file can be checked like any other. Helpers (`lerp`, `clamp`, a blend of two colors) are written in the file itself.
- Nothing is kept from one call to the next, and what it returns is plain data: no functions, no classes, no `NaN`.
- `dice` is the only chance: `dice.between('brow', -0.02, 0.02)`. The same name for the same person is always the same number,
  so every decision needs a name of its own. What the text says counts; dice only move what it leaves open
  (`person.given`), and a little is enough.
- What the kind can not show, it leaves out: a stick figure has no waist. What it can show, it should: height, build, skin,
  hair by style and color, each garment by kind, color, sleeves and length.

## A whole small program

`pegs.figure.ts`:

```ts
import type { Draft, FigureDice, Form, HeardPerson, OptionsOf } from 'formfolk'

export const options = {
  belly: { type: 'number', minimum: 0.7, maximum: 1.4, default: 1, description: 'How wide the peg is.' },
  feet: { type: 'boolean', default: true, description: 'Small feet; without them it stands on two sticks.' },
} as const

/** Turned wooden pegs: a round head, a trunk like a bell, limbs as sticks. */
export default function figure(person: HeardPerson, dice: FigureDice, set: OptionsOf<typeof options>): Draft {
  const { height, skin, wear } = person
  // The outermost top is the one that shows.
  const top = wear.findLast((one) => one.kind === 'shirt' || one.kind === 'sweater' || one.kind === 'jacket')
  const skirt = wear.find((one) => one.kind === 'skirt')
  const trousers = wear.find((one) => one.kind === 'trousers')
  const shoes = wear.find((one) => one.kind === 'shoes' || one.kind === 'boots' || one.kind === 'sandals')
  const hip = 0.36 * height
  const shoulder = 0.72 * height
  // Small differences from the measures and from the dice, which the text would have overruled.
  const wide = 0.2 * height * set.belly * (person.body.waist / (0.5 * person.height)) ** 0.7
  const eyes = person.given.includes('face.eyes.apart') ? 0 : dice.between('eyes', -0.03, 0.03)
  const cloth: Form[] = []
  if (skirt)
    cloth.push({
      kind: 'cloth',
      from: hip + 0.05 * height,
      to: hip * (1 - 0.8 * skirt.length),
      out: [
        [0, 0.06 + 0.1 * skirt.flare],
        [hip + 0.05 * height, 0.008],
      ],
      color: skirt.color,
    })
  // A tail: its back hangs over the seat of who sits.
  if (top)
    cloth.push({ kind: 'cloth', from: shoulder, to: hip - 0.03 * height, out: 0.016, on: 'tail', color: top.color })
  const limb = (joint: 'arm' | 'leg', color: string): Form => ({
    ...{ kind: 'line', thick: 0.035 * height, both: true, color },
    points:
      joint === 'arm'
        ? [{ base: 'left_arm' }, { base: 'left_elbow' }, { base: 'left_hand' }]
        : [{ base: 'left_leg' }, { base: 'left_knee' }, { base: 'left_foot' }],
  })
  return {
    ...{ id: 'pegs-1', height, sole: shoes?.soleHeight ?? 0 },
    bones: { hip, shoulder, shoulderWidth: wide + 0.05 * height, hipWidth: 0.5 * wide, arm: 0.27 * height },
    head: { wide: 0.25 * height, tall: 0.27 * height, deep: 0.24 * height, color: skin.color },
    face: {
      eyes: { at: [0.36 + eyes, 0.05], size: [0.13, 0.2], color: '#1c1c1c', light: '#ffffff' },
      brows: { at: [0.36 + eyes, 0.38], size: [0.26, 0.05], color: person.face.brows.color },
      mouth: { y: -0.4, wide: 0.45, lips: 0.02, color: person.face.mouth.color, inside: '#3d1219', tongue: '#d4676a' },
    },
    trunk: {
      wide: [
        [hip, wide],
        [shoulder, 0.7 * wide],
      ],
      color: trousers?.color ?? skin.color,
    },
    parts: [
      { name: 'skin', material: 'skin', forms: [limb('arm', top && top.sleeves > 0.7 ? top.color : skin.color)] },
      {
        ...{ name: 'legs', material: 'cloth' },
        forms: [
          limb('leg', trousers?.color ?? skin.color),
          ...(set.feet
            ? [
                {
                  kind: 'ball',
                  base: 'left_foot',
                  at: [0, -0.02 * height, 0.02 * height],
                  size: [0.05 * height, 0.05 * height, 0.11 * height],
                  both: true,
                  color: shoes?.color ?? skin.color,
                } as const,
              ]
            : []),
        ],
      },
      { name: 'clothes', material: 'cloth', forms: cloth },
      {
        ...{ name: 'hair', material: 'hair' },
        forms:
          person.hair.style === 'bald'
            ? []
            : [
                {
                  kind: 'cap',
                  line: {
                    eased: [
                      [0, 0.5],
                      [90, 0],
                      [180, person.hair.style === 'long' ? -0.9 : -0.5],
                    ],
                  },
                  thick: 0.05 + 0.08 * person.hair.volume,
                  color: person.hair.color,
                },
              ],
      },
    ],
  }
}
```

## What it gets

The types of `person`, `dice`, the options and the function, all of them exported by `formfolk`:

```ts
/** A person as a program hears them: every field is there, with the usual value where the text says nothing. */
export interface HeardPerson {
  /** '' for somebody without one. */
  name: string
  /** 0 for somebody without one. Dice know it already. */
  seed: number
  build: 'person' | 'woman' | 'man'
  /** Metres, barefoot: 1 (a child) to 2.4. */
  height: number
  /**
   * Metres, girths all around: `body.waist / person.height` says who is stout. What the text leaves out is that of an
   * average body of this build and height, stouter or slimmer when another girth of theirs is.
   */
  body: Record<MeasureName, number>
  /** Numbers from -3 to 3: 0 is the average, 1 clearly more than usual, 2 striking. */
  face: {
    shape: { width: number; length: number; depth: number }
    /** `chin`: how far it stands out; `height`: from mouth to chin. */
    jaw: { width: number; chin: number; height: number }
    cheeks: { width: number; full: number }
    nose: { length: number; width: number; depth: number }
    mouth: { width: number; full: number; color: Color }
    /** `tilt` above 0: the outer corners are higher. `color`: the iris. */
    eyes: { size: number; apart: number; tilt: number; color: Color }
    brows: { height: number; thick: number; color: Color }
    ears: { size: number }
  }
  /** Factors on what your kind has: head 1.3 is a head larger by 0.3. `plain`: 0 to 1, a face with less in it. */
  style: { head: number; eyes: number; hands: number; feet: number; plain: number }
  /** `blush`: 0 to 1, how red the cheeks are. */
  skin: { color: Color; blush: number }
  /** `length` and `volume` from 0 to 1. A bald head has a style, `bald`, and the rest means nothing. */
  hair: Required<Hair>
  /** From the inside out; `[]` is nothing at all. At most one of each kind, one on the legs, one on the feet. */
  wear: HeardGarment[]
  manner: Walk
  /**
   * The fields that the text itself says: `['name', 'body.height', 'face.nose.width', 'wear', 'wear[0].kind']`. All others
   * are filled in, and dice may move those a little.
   */
  given: string[]
}
/** `fit`: 0 tight, 1 loose. */
export type HeardGarment = HeardTop | HeardBottom | HeardDress | HeardShoes | HeardCustom
/** One type for each kind: after `one.kind === 'boots'` it is known. */
type EachKind<G extends { kind: string }> = { [K in G['kind']]: Required<G> & { kind: K } }[G['kind']]
/**
 * A shirt, sweater, jacket or coat. `sleeves`: 0 at the shoulder, 0.5 the elbow, 1 the wrist. `length`: 0 at the ribs, 0.5 the
 * hip, 1 the middle of the thigh (coat: 0 hip, 0.5 knee, 1 ankle). `neck`: crew, v, scoop, square, boat, collar or roll. `open`: a jacket or coat worn open.
 */
export type HeardTop = EachKind<Top>
/** Trousers or a skirt. `length`: 0 at the hip, 0.5 the knee, 1 the ankle. `flare`: 0 to 1, wider downwards. `pleats`: 0 to 1. */
export type HeardBottom = EachKind<Bottom>
/** A dress: bodice and skirt. `belt`: `#rrggbb`, or `''` when none. */
export type HeardDress = Required<Omit<Dress, 'belt'>> & { belt: Color }
/** Shoes, boots or sandals. `soleHeight`: metres. `shaft`: of boots, 0 ends at the ankle, 1 at the knee; 0 for others. */
export type HeardShoes = EachKind<Shoes>
/** A custom `.wear.ts` garment entry. */
export interface HeardCustom {
  kind: 'custom'
  from: WearFile
  color: Color
  fit: number
  values: LookValues
}

/** Chance by name: the same name for the same person is always the same number, so each decision needs one of its own. */
export interface FigureDice {
  between(name: string, from: number, to: number): number
  /** A whole number, both included. */
  whole(name: string, from: number, to: number): number
  pick<T>(name: string, list: readonly T[]): T
  /** True for this share of all people, from 0 to 1. */
  chance(name: string, share: number): boolean
}

/** One thing that can be set, as a small part of JSON Schema. It always has a default. */
export type FigureOption = { title?: string; description?: string } & (
  | { type: 'number' | 'integer'; minimum: number; maximum: number; multipleOf?: number; default: number }
  | { type: 'boolean'; default: boolean }
  /** One of some words. */
  | { type: 'string'; enum: readonly string[]; default: string }
  /** `#rrggbb` */
  | { type: 'string'; format: 'color'; default: string }
  /** One of some words, or any color. */
  | { type: 'string'; anyOf: readonly [{ enum: readonly string[] }, { format: 'color' }]; default: string }
)
/** What a program exports as `options`: up to 12, each by its name. */
export type FigureOptions = Readonly<Record<string, FigureOption>>
/** What the third argument of a program is, with its options written `as const`: `OptionsOf<typeof options>`. */
export type OptionsOf<Own extends FigureOptions> = {
  [Name in keyof Own]: Own[Name] extends { type: 'boolean' }
    ? boolean
    : Own[Name] extends { type: 'number' | 'integer' }
      ? number
      : Own[Name] extends { enum: readonly (infer Word)[] }
        ? Word
        : Own[Name] extends { anyOf: readonly [{ enum: readonly (infer Word)[] }, unknown] }
          ? Word | Color
          : Color
}

/** What a file exports as its default: `export default function figure(person, dice, set)`. */
export type FigureFunction<Own extends FigureOptions = FigureOptions> = (
  person: HeardPerson,
  dice: FigureDice,
  set: OptionsOf<Own>,
) => Draft

export interface Hair {
  /** Left out: a short crop. */
  style?: 'bald' | 'buzz' | 'crop' | 'side' | 'bob' | 'long' | 'bun' | 'ponytail' | 'curls'
  /** 0 to 1, of what the style allows. */
  length?: number
  /** 0 to 1. */
  volume?: number
  part?: 'left' | 'middle' | 'right'
  color?: Color
}

export type Neck = 'crew' | 'v' | 'scoop' | 'square' | 'boat' | 'collar' | 'roll'
export type BuiltInGarment = Top | Bottom | Dress | Shoes
export type Garment = BuiltInGarment | CustomGarment
interface Cloth {
  color?: Color
  /** 0 tight, 1 loose; default 0.3. */
  fit?: number
}
export interface Top extends Cloth {
  kind: 'shirt' | 'sweater' | 'jacket' | 'coat'
  /** 0 at the shoulder, 0.5 the elbow, 1 the wrist. */
  sleeves?: number
  /** 0 at the ribs, 0.5 the hip, 1 the middle of the thigh (coat: 0 hip, 0.5 knee, 1 ankle). */
  length?: number
  neck?: Neck
  /** Jackets and coats only. */
  open?: boolean
}
export interface Bottom extends Cloth {
  kind: 'trousers' | 'skirt'
  /** 0 at the hip, 0.5 the knee, 1 the ankle. */
  length?: number
  /** 0 to 1. */
  flare?: number
  /** Skirts only: 0 smooth, 1 deep crisp pleats. */
  pleats?: number
}
export interface Dress extends Cloth {
  kind: 'dress'
  /** 0 at the shoulder, 0.5 the elbow, 1 the wrist. */
  sleeves?: number
  /** 0 at the hip, 0.5 the knee, 1 the ankle. */
  length?: number
  neck?: Neck
  /** 0 to 1. */
  flare?: number
  /** 0 smooth, 1 deep crisp pleats. */
  pleats?: number
  /** Optional waist belt color. */
  belt?: Color
}
export interface Shoes {
  kind: 'shoes' | 'boots' | 'sandals'
  color?: Color
  soleColor?: Color
  /** Metres; default 0.025. */
  soleHeight?: number
  /** Boots: 0 the ankle, 1 the knee. */
  shaft?: number
}
export interface CustomGarment extends Cloth {
  kind: 'custom'
  /** The garment program file, e.g. `cape.wear.ts` (`docs/wear.md`). */
  from: WearFile
  /** Options of the garment program by their names. */
  values?: LookValues
}
```

`Color` is a text `#rrggbb`, `Walk` is calm, lively, tired or proud. `Hair` and the garments are shown as a person's text has them:
here nothing is left out.

Anna, as a program hears her:

```ts
const person = {
  name: "Anna",
  seed: 0,
  build: "woman",
  height: 1.68,
  body: {
    height: 1.68,
    chest: 0.9973,
    underbust: 0.9142,
    waist: 0.74,
    hip: 1.0748,
    neck: 0.3864,
    shoulders: 0.4201,
    upperArm: 0.2826,
    thigh: 0.5818,
    arm: 0.5006,
    inseam: 0.756,
  },
  face: {
    shape: { width: 0, length: 0, depth: 0 },
    jaw: { width: 0.8, chin: 0, height: 0 },
    cheeks: { width: 0, full: 0 },
    nose: { length: 0, width: -0.5, depth: 0 },
    mouth: { width: 0, full: 0, color: "#8a373c" },
    eyes: { size: 0, apart: 0, tilt: 0, color: "#5b7f95" },
    brows: { height: 0, thick: 0, color: "#5a3825" },
    ears: { size: 0 },
  },
  style: { head: 1, eyes: 1, hands: 1, feet: 1, plain: 0 },
  skin: { color: "#d9a07e", blush: 0.3 },
  hair: { style: "bob", length: 0.5, volume: 0.5, part: "left", color: "#5a3825" },
  wear: [
    { fit: 0.3, open: false, color: "#c8553d", sleeves: 0.35, length: 0.5, neck: "crew", kind: "shirt" },
    { fit: 0.3, color: "#2f3e55", length: 1, flare: 0, pleats: 0, kind: "trousers" },
    { shaft: 0, color: "#e8e4da", soleColor: "#e8e4da", soleHeight: 0.025, kind: "shoes" },
  ],
  manner: "calm",
  given: [
    "name",
    "body.build",
    "body.height",
    "body.waist",
    "face.nose.width",
    "face.jaw.width",
    "face.eyes.color",
    "skin.color",
    "hair.style",
    "hair.color",
    "hair.part",
    "wear",
    "wear[0].kind",
    "wear[0].sleeves",
    "wear[0].color",
    "wear[1].kind",
    "wear[1].color",
    "wear[2].kind",
    "wear[2].color",
  ],
}
```

## What it gives

All types of a draft, with every form and every field. Whatever is not in here is an error.

```ts
export interface Draft {
  /** Which look made it, with a number that goes up when it changes: `puppet-1`. It becomes `Figure.model`. */
  id: string
  /** Floor to crown, barefoot. */
  height: number
  /** What it stands on: drawn below 0, down to `-sole`; the finished figure is that much higher. */
  sole?: number
  bones?: BonesDraft
  head: HeadDraft
  face?: FaceDraft
  /** The body from the shoulders to the crotch, where cloth and flat pieces lie on it. A figure may be without. */
  trunk?: TrunkDraft
  /** The first one is the body's own: the head, the nose and the trunk are drawn into it. */
  parts: PartDraft[]
  /** Measures that the look knows better than what is worked out from the forms. */
  measures?: Partial<Record<MeasureName | 'seat', number>>
}

/** The proportions the 64 joints are laid by. What is left out is that of a grown person as tall. */
export interface BonesDraft {
  /** Height of the hip joints, and how far they are apart. */
  hip?: number
  hipWidth?: number
  /** Height of the top of the trunk: the neck begins there, the arms a little below. How far the arms' joints are apart. */
  shoulder?: number
  shoulderWidth?: number
  /** From the shoulder's joint to the wrist. */
  arm?: number
  /** From the wrist to where the fingers begin. */
  hand?: number
  /** Height of the ankles. */
  ankle?: number
  /** From the ankle to the joint of the toes. An actor rolls the foot 0.4 of it behind the ankle and 1.45 before it. */
  foot?: number
  /** Joints that are somewhere else than these put them. The left one of a pair moves the right one too. */
  places?: Partial<Record<JointName, Vec3>>
}

/** An egg, or a box with round edges. The face lies on its front, hair on all of it. */
export interface HeadDraft {
  kind?: 'egg' | 'box'
  /** Height of its middle. Left out: its crown is at the figure's height. */
  middle?: number
  wide: number
  tall: number
  deep: number
  /** An egg's: how much fuller it is below the middle than above, from -0.1 to 0.2. */
  cheeks?: number
  /** A box's: the radius of its edges. */
  round?: number
  color: Color
}

/** A bell that closes at both ends. */
export interface TrunkDraft {
  /** Height of its upper end, that of the shoulders; and of its lower one, the crotch. */
  top?: number
  bottom?: number
  /** How wide it is at a height. */
  wide: Curve
  /** Its depth as a share of its width. */
  deep?: number
  /** Over how many metres it closes at the top and at the bottom. */
  round?: readonly [top: number, bottom: number]
  /** 0.05 an oval, 0.4 almost a rectangle: for a trunk that is a block. */
  square?: number
  /** Left out: it is not drawn, and only there for cloth and flat pieces to lie on. */
  color?: Color
}

/** Where things are in the face: x and y from the middle of the head, 1 is the crown, -1 the chin. Sizes are in the same. */
export type FacePoint = readonly [x: number, y: number]

/** What there is in the face and how large. How it moves for the face shapes of an actor is not said: it just does. */
export interface FaceDraft {
  eyes?: {
    /** The left one; the right one mirrors it. */
    at: FacePoint
    size: readonly [wide: number, tall: number]
    /** How much higher its outer corner is, as a slope. */
    tilt?: number
    /** Of the pupil: alone it is a dot that slides over the face. */
    color?: Color
    /** An eyeball that the pupil slides over, and its edge. */
    white?: Color
    rim?: Color
    /** A ring of colour around the pupil; needs `white`. */
    iris?: Color
    /** Lids that come over it, and the line at the upper one. Without lids the eye itself gets flat when it closes. */
    lids?: Color
    lash?: Color
    /** A small light in the pupil. Left out: `white`, and none in a dot. */
    light?: Color
    /** Rectangles instead of round pieces. */
    square?: boolean
  }
  /** `square`: a bar instead of a bow. */
  brows?: {
    at: FacePoint
    size: readonly [wide: number, thick: number]
    tilt?: number
    color: Color
    square?: boolean
  }
  /** `y`: its middle. It gets wider and deeper to its tip. */
  nose?: { y: number; wide: number; long: number; deep: number; color: Color }
  mouth?: {
    y: number
    wide: number
    /** How thick each lip is; a line is a mouth with thin lips. */
    lips: number
    color: Color
    /** What shows when it opens; without a colour there are no teeth or no tongue. */
    inside?: Color
    teeth?: Color
    tongue?: Color
    /** With corners instead of bows. */
    square?: boolean
  }
}

export interface PartDraft {
  /** skin, hair, or what is worn: a stage finds a part by its name. */
  name: string
  material: MaterialKind
  /** 0 a mirror, 1 chalk. Left out: that of the material. */
  roughness?: number
  forms: Form[]
}

/** A number, or one that changes from point to point; between them it goes straight, or slow at each end. */
export type Curve = number | CurvePoints | { eased: CurvePoints }
export type CurvePoints = readonly (readonly [at: number, value: number])[]

/** One joint, or several with their shares. */
export type Joints = JointName | Partial<Record<JointName, number>>
/**
 * What a form hangs on. `trunk`: hips and spine by height. `cloth`: the trunk, and below the hips free cloth over the legs,
 * on which one sits. `tail`: the same, but only its front goes with the legs, its sides and back hang from the hips: a coat.
 * `stops`: places along an axis, each with what it hangs on, and between them it goes over from one to the other.
 */
export type On =
  | Joints
  | 'trunk'
  | 'cloth'
  | 'tail'
  | { axis: 'x' | 'y' | 'z'; stops: readonly (readonly [number, Joints])[] }

/**
 * What a form is measured from. A joint: then x, y and z are from there, and on an arm or a hand they are those of an
 * arm that hangs straight down. A place between two joints, `share` of the way from the first to the second, with the axes
 * of the first. A place on the head: `turn` degrees to the left of its front, `high` from -1 to 1, `over` metres off the
 * surface.
 */
export type Base =
  | JointName
  | { between: readonly [JointName, JointName]; share: number }
  | { turn: number; high: number; over?: number }

/** What a face shape does to a form: slides it, scales and turns it about its middle. */
export interface Move {
  by?: Vec3
  size?: Vec3
  turn?: Vec3
}

interface Common {
  color: Color
  /** Left out: the floor under the middle of the figure. */
  base?: Base
  /**
   * Left out: the joint of its base, the head for what is on the head, else the trunk. Between two joints: the first where
   * the second hangs on it (a forearm), else both by their share.
   */
  on?: On
  /** The same again on the other side: x, left and right are swapped. */
  both?: boolean
  moves?: Partial<Record<ShapeName, Move>>
}

/** A skin over outlines, one after the other: a shoe, a mitten, a tail. */
export interface RingsForm extends Common {
  kind: 'rings'
  /** `tip`: 0 the outline lies level, 90 it stands up and looks to the front. */
  rings: readonly { at: Vec3; wide: number; deep: number; tip?: number }[]
  /** 0 an ellipse, 0.1 one with fuller corners. */
  square?: number
  /** How many corners an outline has. */
  sides?: number
}

export interface BallForm extends Common {
  kind: 'ball'
  at?: Vec3
  size: Vec3
  /** Degrees about x, then y, then z. */
  turn?: Vec3
  sides?: number
}

export interface BoxForm extends Common {
  kind: 'box'
  at?: Vec3
  size: Vec3
  /** How wide and how deep it is at its upper end; `size` is then that of its lower one. */
  top?: readonly [wide: number, deep: number]
  turn?: Vec3
  /** The radius of its edges. */
  round?: number
  /** Into how many strips a round edge is cut: 1 a bevel. Fewer are fewer vertices. Left out: 8. */
  steps?: 1 | 2 | 4 | 8
}

/** A place of a line: metres from the base of the line, or from one of its own, with what it hangs on. */
export type LinePoint = Vec3 | { at?: Vec3; base?: Base; on?: On }

/** A line through free points with round ends: a limb of a stick figure, a lock, a strap, a tail. */
export interface LineForm extends Common {
  kind: 'line'
  /** Each follows what it hangs on, so the line bends with the body. */
  points: readonly LinePoint[]
  /** Its diameter, from 0 at the first point to 1 at the last, all stretches counted alike. */
  thick: Curve
  /** With a corner at each point. Left out: a curve through them. */
  straight?: boolean
  sides?: number
}

/** A limb or a sleeve: round, from joint to joint, bending where they do. */
export interface TubeForm extends Omit<Common, 'base' | 'on'> {
  kind: 'tube'
  joints: readonly JointName[]
  /** Its diameter, from 0 at the first joint to 1 at the last, all bones counted alike. */
  thick: Curve
  /** Where it begins and ends on that way. One that begins at 0 has a round end there. */
  from?: number
  to?: number
  /** A round end at the last joint too. */
  round?: boolean
  sides?: number
}

/** A sheet around the trunk, hanging straight down below the hips: a shirt, a skirt. */
export interface ClothForm extends Omit<Common, 'base' | 'both'> {
  kind: 'cloth'
  /** Heights of its upper and its lower edge. */
  from: number
  to: number
  /** How far off the trunk it is at a height. */
  out: Curve
  /** Open in front, that many degrees wide at the hem. It then hangs as a `tail` unless `on` says otherwise. */
  gap?: number
  /** It closes with the trunk instead, as the seat of trousers does. */
  closed?: boolean
}

/** A flat piece laid on the front of the trunk or on the face: a collar, a button, a cheek. */
export interface FlatForm extends Omit<Common, 'base'> {
  kind: 'flat'
  /** `trunk`: metres, y over the floor. `face`: as in `FaceDraft`. */
  lies: 'trunk' | 'face'
  /** Four corners, one after the other around it, as seen from the front; two in the same place make a triangle. */
  corners?: readonly (readonly [number, number])[]
  /** Or a round piece. */
  at?: readonly [number, number]
  size?: readonly [number, number]
  /** How far off the trunk the cloth is that it lies on. */
  out?: Curve
  /** How thick it is over that. */
  over?: number
}

/** Hair as a cap over the head, or a hat: cut along a line, thick or thin. */
export interface CapForm extends Omit<Common, 'base' | 'both'> {
  kind: 'cap'
  /** How low it comes by degrees to the left of the front: 1 the crown, -1 the chin. From 0 on it holds for both sides. */
  line: Curve
  /** Halves of the head's height; or rows from low to high, each a height with how thick it is there, by degrees. */
  thick: number | readonly (readonly [high: number, thick: Curve])[]
  /** Below this height it hangs straight down instead of following the head. */
  hangs?: number
}

export type Form = RingsForm | BallForm | BoxForm | LineForm | TubeForm | ClothForm | FlatForm | CapForm
export type FormKind = Form['kind']
```

`Vec3` is `[x, y, z]`. The names of joints (`JointName`), face shapes (`ShapeName`), materials and measures are below.

### Places and axes

- Everything is in metres and stands barefoot on the floor: x to the person's left, y up, z to the front. **Sizes go from edge
  to edge**, never from the middle. `height` is the crown, hair may be higher. Shoes have their soles below 0, down to `-sole`.
- The arms point 45° down and to the side in this pose. A form with `base: 'left_arm'` (or elbow, hand, finger) is
  written as on an arm that hangs straight down: `[0, -0.1, 0]` is 10 cm further along it, z is still the front. With any other
  joint for a base, and with none, the axes are those of the room.
- `hips` lies `0.015 × height` above the hip joints `left_leg` and `right_leg`, in the middle, not at the waist. The spine goes up
  from there to `neck` at the top of the trunk; `head` is inside the head, a little above the chin.
- `bones.places` moves one joint. Joints further out do **not** follow: they stay where the lengths put them, so give the
  elbow and the hand places too when the arm begins elsewhere.
- **In the face** x and y have the same unit, half of the head's height, from the middle of the head: y 1 is the crown and -1
  the chin, x is 1 at the same distance to the person's left. On a head of 0.3 × 0.36 m the edge is at x = 0.83.
- **A place on the head**, `base: { turn, high }`: `turn` 0 is the front, 90 the left ear, 180 the back, -90 the right ear;
  `high` 1 the crown, 0 the middle, -1 the chin. `over` lifts it off the surface. The axes there are those of the room.
- A `cap` has the same degrees and heights in its `line`. Below -1 it goes on down past the chin, for long hair: then
  give `hangs` (about 0), from where on it hangs straight down. Its rows of `thick` go down as far as the line does.
- `gap` is how far an open jacket is open at its hem, in degrees around the trunk; its upper edge is open 0.55 of that.
- In `HeardShoes`, `shaft` is a share of the shin: a boot goes up to `ankle + shaft × (knee - ankle)`.

### What bends and what hangs

- A form with one joint in `on` is stiff and goes with that joint. `tube` and `line` bend where their joints do.
- `on: 'cloth'` is free cloth below the hips: a skirt. It swings over the legs and lies down on the lap of who sits. `on: 'tail'`
  hangs from the hips behind and at the sides and only its front goes with the legs: a coat, open or not. `cloth` does
  this by itself; boxes and rings do with `on`. Cloth bends at the hips and at the knee only, so what reaches over the
  knee needs an edge there: two boxes that meet at the height of the knee, or rows of rings.
- `cloth` and `flat` with `lies: 'trunk'` need a `trunk`. A kind without one gives it without a `color`: it is not drawn.
- `both: true` draws a form again on the other side, with left and right swapped in every name: joints, `on`, and
  the shapes in `moves`. So a cheek on the left with `both` moves for `cheek_raiser_l` alone, and its mirror for
  `cheek_raiser_r`. Name both sides only for a form that goes over the middle, without `both`.
- The face moves by itself: eyes, lids, brows and mouth of `face` answer all shapes an actor uses. `moves` is for what you put
  there besides: a cheek, a beard, a tooth.

## Names

**Joints** (64): `hips`, `spine_1`, `spine_2`, `spine_3`, `neck`, `head`, `left_eye` / `right_eye`, `left_shoulder` / `right_shoulder`, `left_arm` / `right_arm`, `left_elbow` / `right_elbow`, `left_hand` / `right_hand`, `left_leg` / `right_leg`, `left_knee` / `right_knee`, `left_foot` / `right_foot`, `left_toe_base` / `right_toe_base`; and on each hand `left_hand_<finger>_<n>` with the fingers thumb, index, middle, ring, pinky and n from 1 at the palm to 4 at the tip. `left_arm` is the joint of the shoulder that the upper arm turns in, `left_shoulder` the
collarbone; `left_leg` is the hip joint, `left_foot` the ankle, `left_toe_base` where the toes bend. Fingers move also when a
hand is a mitten: hang it on `left_hand`, and its tip on `left_hand_middle_1` if it should close.

**Face shapes** for `moves`, those an actor uses (46, `_l` and `_r` counted alone): brow_lowerer_l/_r, cheek_raiser_l/_r, chin_raiser_b, eyes_closed_l/_r, eyes_look_down_l/_r, eyes_look_left_l/_r, eyes_look_right_l/_r, eyes_look_up_l/_r, inner_brow_raiser_l/_r, jaw_drop, lid_tightener_l/_r, lip_corner_depressor_l/_r, lip_corner_puller_l/_r, lip_funneler_lb, lip_funneler_lt, lip_funneler_rb, lip_funneler_rt, lip_pressor_l/_r, lip_pucker_l/_r, lip_stretcher_l/_r, lips_toward, lower_lip_depressor_l/_r, mouth_left, nose_wrinkler_l/_r, outer_brow_raiser_l/_r, upper_lid_raiser_l/_r, upper_lip_raiser_l/_r. `jaw_drop` opens the
mouth, `lip_corner_puller` smiles, `eyes_closed` blinks.

**Materials**: `skin` (matt), `eye` (shines a little), `tooth` (shines a little), `cloth` (dull, drawn from both sides), `hair` (dull, drawn from both sides), `leather` (between skin and cloth: shoes). `roughness` of a part goes from 0, a
mirror, to 1, chalk.

**Measures** are worked out from the bones, the trunk and what is drawn. Give one in `measures` only where that is wrong. An
actor reads these:

| Measure | For |
| --- | --- |
| `eyeHeight` | where they look from; it follows from the eyes, a program can not set it |
| `inseam` | the length and the speed of steps |
| `thigh` | where a hand lies on the lap: as far over the bone as a thigh this thick is |
| `seat` | from the hip joints down to the seat under them: a wrong one sits in the chair or over it |

The others are told to whoever asks how large a figure is: `height`, `chest`, `underbust`, `waist`, `hip`, `neck`, `shoulders`, `upperArm`, `arm`.

## What it costs

At most 50,000 vertices a figure, counted before it is built, and at most 100,000 places in `moves`, a vertex counted
once for each shape. Below 15,000 is good: a film has several people. The head, the face and the trunk take up to 2,700.
`both` doubles a form.

| Form | Vertices |
| --- | --- |
| a box with sharp edges | 24 |
| a ball (14 `sides`) | 142 |
| a curved line through 3 points (10 `sides`) | 172 |
| a straight one from point to point | 122 |
| a limb over 3 joints (16 `sides`) | 306 |
| a skin over 6 rings (20 `sides`) | 162 |
| a sheet of cloth | 632 |
| a flat piece with corners | 119 |
| a round one | 73 |
| a cap of hair | 1743 |
| a box with round edges, `steps: 1` (a bevel) | 24 |
| a box with round edges, `steps: 2` | 56 |
| a box with round edges, `steps: 4` | 152 |
| a box with round edges, `steps: 8` (or left out) | 488 |

Edges of 2 cm on a box that is seen from three metres need no more than `steps: 2`; keep 4 and 8 for the head.

## How to work

Write, try it out until nothing is wrong, make pictures, **look at them**, and improve what you see. The first version is never
the good one: at least three rounds of pictures.

`render` on the file does both: it tries the program out and gives three sheets of pictures (everybody; faces and moods; a walk and a seat). The ends of the options get as many people as there is time for; `render` with `options` draws everybody with those set. The trial draws 16 people at the usual options and again with every option at each of its ends, lets each walk, speak
and sit, and says what is wrong: the place in the draft, `parts[2].forms[0].thick`, and what to write. They are:

- Anna: a woman of average height in a red shirt, with a brown bob and blue-grey eyes.
- Bruno: a tall, heavy man with a buzz cut, in a loose green sweater and boots.
- Carla: a tall, dark-skinned woman who walks proudly, hair in a bun, a white shirt in a long skirt, high boots.
- Gus: a stocky cartoon man, bald, with a plain round face, big hands and feet, in an orange jacket.
- Lotte: a puppet, not a natural body: a small, round gardener with a ponytail, in a green jacket and red boots.
- Mei: a small, slim woman with long black hair, in a yellow shirt, a skirt and sandals; she walks lively.
- Pip: a cartoon hero with a big head, very large eyes and red curls, in a blue roll-neck sweater.
- stranger: A stranger: only a seed. Body and face follow from it; another number is another person.
- Walter: an older-looking, tired man: thin grey hair with a side part, pale skin, a long open jacket over a shirt.
- Nobody: Says nothing: all is as usual.
- Tall: A man of 2.05 m in boots.
- Child: A child of 1.1 m in a skirt and sandals.
- Bare: Bald and without any clothes: draw something decent.
- Skirt: A stout woman in a short wide skirt: it has to lie on her lap when she sits.
- Coat: An open coat over a long skirt, and long hair: all that hangs, on somebody who sits.
- Curls: Full curls and five garments: the most vertices a kind comes to.

What to look for in pictures:

- **Everybody side by side**, from the front, the side and behind: who is who, who is taller, who is stout? Does the head sit on
  the body? Are hands and feet of a sensible size? Is Bare decent, and the child a child?
- **Faces** from the front and half from the side: does nothing float over the head or sink into it, is hair off the eyes?
- **Moods**: calm, smile, laugh, angry, sad, surprised, asleep. Can they be told apart from a few metres?
- **A walk** from the side: feet on the floor and not in it, no knee through a skirt, no hole at hip, knee and elbow.
- **Sitting** in a skirt, in an open coat, with long hair: the skirt lies on the lap, the coat hangs behind, the hands lie on the
  thighs, nobody sits in the chair or over it, no hair goes through the shoulders.
- **Every option** at its ends.
