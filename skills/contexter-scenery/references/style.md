# A building style (`/files/*.style.ts`)

A program in TypeScript or JavaScript that makes **one house for one plot**.
A scenery names it (`style: my.style.ts`) and calls it once for each plot that
gets a house. The houses are those of the skill `contexter-house` (field by
field in its `references/formhouse/format.md`), seen only from outside.

```ts
import type { House } from "formhouse";
import type { Dice, StylePlot } from "formhouse/scenery";

// How large the plots are, in metres: wide 6 to 24, deep 6 to 30
export const room = { wide: [9, 12], deep: 14 };
// Optional: the ground it belongs on, where the scenery names none: meadow, beach, heath, desert or snow
export const ground = "meadow";
// Optional: its water (`"sea"`, `{ river: true }`), and what is around its houses, in the words of a scenery's `outside`
export const outside = { gardens: "hedge" };

export default function house(plot: StylePlot, dice: Dice): House {
  const [x0, x1, y0] = [0.8, plot.wide - 0.8, 1.2];
  const y1 = y0 + dice.between("depth", 7, plot.deep - 3);
  const corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; // counter-clockwise from the front left
  const storeys = dice.whole("storeys", 1, 2);
  const plaster = dice.pick("plaster", ["#efe6d2", "#e6cfa6", "#d9c3b0"]);

  const windows = (key, length) => {
    const count = Math.floor(length / 2.4);
    return Array.from({ length: count }, (_, i) => ({
      id: `${key}-${i}`, type: "window", at: (length * (i + 0.5)) / count,
      width: 1, height: 1.2, sill: 0.9, shutters: "#5f7355",
    }));
  };
  const floors = Array.from({ length: storeys }, (_, f) => ({
    id: `f${f}`, name: `Floor ${f}`, height: 2.7,
    walls: corners.map((from, i) => {
      const to = corners[(i + 1) % 4];
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const openings = f === 0 && i === 0
        ? [{ id: "door", type: "door", at: length / 2, width: 1.1, height: 2.1, sill: 0, surface: "wood" }]
        : windows(`w${f}-${i}`, length);
      return { id: `f${f}-${i}`, from, to, thickness: 0.3, exterior: true, surface: plaster, openings };
    }),
    rooms: [{ id: `r${f}`, name: "Room", outline: corners, floor: "wood", walls: "white" }],
  }));

  return {
    version: 1, name: `House ${plot.number}`,
    scene: { time: "day", season: "summer", snowfall: false, ground: "grass", plot: [0, 0, plot.wide, plot.deep], zones: [] },
    materials: {}, floors, objects: [],
    roofs: [{
      id: "roof", type: "gable", rect: [x0, y0, x1, y1], eaves: 0.15 + storeys * 2.7 + (storeys - 1) * 0.25,
      pitch: dice.between("pitch", 35, 50), overhang: 0.35, surface: "rooftiles", items: [],
    }],
  };
}
```

## The contract

- **The house lies in its plot**: x from 0 to `plot.wide`, y from 0 at the
  street to `plot.deep`, the front to the south (y = 0), ground at z = 0.
  Everything counts: roofs with their overhang, bay windows, stairs, paths,
  benches. Half a metre more is let through, a tree's crown may hang over by 1 m.
- **`plot`**: `wide`, `deep`; `at` (`"square"` or `"way"`), `number`, `id`;
  `edges.front/right/back/left` is `"street"`, `"square"`, `"neighbour"`,
  `"water"` (within 40 m, never in front) or `"open"`; `free.left/right/back` metres to the next plot (up to 20);
  `slope.front/right/back/left` how much higher the hill is there. The plot
  itself is level. `central`: 1 at the square, 0 at the edge of the place, for towers in the middle
  and low houses outside. That is all it hears: never another house.
- **In a city** (`city:` in the scenery) houses stand wall to wall: `free` is 0 at a `"neighbour"`, so
  a house as wide as `plot.wide` leaves no gap. A plot at a corner has the `"street"` at one side as
  well. The front stands at the pavement. Up to 100 houses: few parts for a tower.
- **`export const hears = ["wishes"]`**: then the fourth argument is what somebody wishes for the rooms
  (`bedrooms`, `baths`, `rooms`, `kitchen`; `{}` without any), and the house has to have them
  ([suburb](styles/suburb.style.ts) plans its floors by them).
- **What can't be is refused**, in the place of a house, at the field it is about:
  `return { refuse: "a bungalow has one storey: leave out storeys", at: "options.storeys" }`.
- **Houses without walls** (tents, a market): one storey without `walls`, a room with the
  outline of the cloth, round if you like, and the tent itself as an object of `parts`.
  Several tents on one plot are one storey with several rooms.
- **`dice`**: `between(name, a, b)`, `whole(name, a, b)` (both included),
  `pick(name, list)`, `chance(name, share)`. **A name is one number**: the same
  name on the same plot always gives the same, so in a loop each needs its own
  (`` `window-${floor}-${i}` ``), and a new decision changes none of the others.
  There is no `Math.random` and no clock.
- **Limits**: 16 s for the whole village when you `render`, 3 s and 300 kB a house, 1500 walls,
  openings and parts a house, where one piece of the catalog (a tree, a bench)
  counts 30. **Aim at 250 or fewer**, or a village of 40 gets slow to look at.
- **Options** (below) come as the third argument, if the style has any.
- `import` is for types only. Write `Math.pow`, not `**` with a broken exponent.
- A house that throws, has errors, holds too much or leaves its plot becomes a
  **plain** one; the editor frames it, `render` says which and why. A program
  that can't be read stops the whole village.

## Options

A style can have dials, so that one serves many villages. Export them, and get
all of them as the third argument, with the defaults where the scenery says
nothing:

```ts
import type { Dice, OptionsOf, StylePlot } from "formhouse/scenery";

export const options = {
  floors: { type: "integer", minimum: 1, maximum: 4, default: 2, title: "Floors", description: "Storeys of a house" },
  walls: { type: "string", enum: ["mixed", "brick", "plaster"], default: "mixed" },
  door: { type: "string", format: "color", default: "#5a3a22" },
  porch: { type: "boolean", default: true },
} as const;

export default function house(plot: StylePlot, dice: Dice, { floors, walls }: OptionsOf<typeof options>) {
```

A scenery sets them with `options: { floors: 3 }`, and its editor shows a slider,
a list, a color or a checkbox for each. `number` and `integer` need `minimum` and
`maximum` (`multipleOf` is the step; both ends are multiples of it), a `string`
an `enum` of 2 to 24 texts or `format: "color"`, or both, a word or a color:
`anyOf: [{ enum: ["mixed", "white"] }, { format: "color" }]`. Each needs a `default`; 12 at
most. Take what changes the look of the whole village (storeys, roofs, colors),
and let one value, `mixed`, leave it to the dice. Call colors as others do,
then a look reaches them: `walls`, `roof`, `wood`, `accent`; an option with another
name says which it is (`frames: { …, look: "wood" }`).

## Work like this

1. **Look at one that is there**, whole, before you begin:
   [timber](styles/timber.style.ts) (jettied floors, beams as one custom object),
   [coast](styles/coast.style.ts) (flat steps, terraces, outer stairs),
   [harbour](styles/harbour.style.ts) (shaped gables, hoists),
  [boathouse](styles/boathouse.style.ts) (boards, decks on posts, a gate with a boat before it),
  [log](styles/log.style.ts) (log walls, turf roofs),
  [adobe](styles/adobe.style.ts) (stepped floors, courts, domes),
  [crooked](styles/crooked.style.ts) (walls and roofs that lean),
  [toadstool](styles/toadstool.style.ts) (round houses as custom objects),
  [tents](styles/tents.style.ts) (cloth and poles, no walls),
  [festival](styles/festival.style.ts) (each kind of plot its own thing),
  [suburb](styles/suburb.style.ts) (whole floor plans from wishes),
  [downtown](styles/downtown.style.ts) (towers of few parts, `plot.central`),
  [brownstone](styles/brownstone.style.ts) (rows wall to wall, steps, fire escapes),
  [warehouse](styles/warehouse.style.ts) (docks, saw-tooth roofs),
  [machiya](styles/machiya.style.ts) (lattices, deep eaves, shops open to the street),
  [frontier](styles/frontier.style.ts) (false fronts, one boardwalk along the street),
  [chalet](styles/chalet.style.ts) (balconies, barns), [island](styles/island.style.ts) (vaults, terraces),
  single buildings such as [castle](styles/castle.style.ts), [chapel](styles/chapel.style.ts),
  [domechurch](styles/domechurch.style.ts), [playground](styles/playground.style.ts), [lighthouse](styles/lighthouse.style.ts),
  [windmill](styles/windmill.style.ts), [station](styles/station.style.ts), [greenhouse](styles/greenhouse.style.ts)
  and [pagoda](styles/pagoda.style.ts), or the shorter
   [starter](styles/starter.style.ts) a new file begins with. Copy one if yours
   is near to it: `cp /skills/contexter-scenery/references/styles/timber.style.ts /files/my.style.ts`.
2. **Write down what makes the style**: five or six things one would name in a
   photo of such a street (how the gable stands, how high to how wide, what the
   roof is made of, what sticks out, how the ground floor differs). Then build
   those, before any color.
3. **`render` the style**: three houses at the square and two at a street from
   the front, and a look along that street, with the problems. Free of problems
   is the easy part, and says nothing about how it looks.
4. **Look at the pictures and improve, twice at least.** Is it the style one
   would recognize? Do the five differ? What is flat, empty or floating? The
   second and third round are where a style gets good.
5. **`render` the scenery** that uses it: do the houses make a street together,
   also at the square, from above and on a slope?

## What makes the houses good

- **Vary bodies, not only colors.** Four or five kinds of house that differ in
  height, width, roof and what is built on (a wing, a stair tower, a lean-to, a
  gallery), picked by `dice.pick("body", […])`. Ten colors on one box are one house.
- **Let the plot speak**: no windows towards a near `neighbour`, a side door or a
  garden where it is `open`, a shop or an inn at the `square`, a cellar wall or
  steps where the `slope` falls away.
- **Depth**: what stands 5 to 40 cm before the wall (beams, sills, cornices, a
  bay window, a balcony, a hood over the door) makes shadows; a flat wall with
  windows looks like paper. Collect such pieces in one object
  `{ type: "custom", parts: [...] }` for each house.
- **Proportions first**: storeys of 2.5 to 3 m, doors of 2.1 m, roofs as steep as
  the region has them.
- **One family**: few materials and close colors for the whole style, one accent
  that varies.
- **Parts that repeat are helpers**: a function for a window with its frame, a
  beam, a dormer. That keeps ids apart and the program short.
- **The street side is what one sees.** Spend parts there, hardly any at the back.

## Traps

- Walls run counter-clockwise and share their corners exactly; `at` of an
  opening is its middle, measured from the wall's `from`.
- `eaves` is the height above the ground, storeys and ceilings (0.25 m each)
  included, plus the 0.15 m the first floor lies above it.
- Every id only once in a house, those of openings too.
- A custom object's parts are placed from its `position`, not from the plot.
- Wood, tiles and stone are materials (`wood:#4d3329`, `rooftiles:#874e3a`,
  `brick:#a33`), other colors plain. Pictures under `materials` don't show here.
