# A room that furnishes itself (`/files/*.room.ts`)

A program that furnishes a room of a house so that it fits its doors, windows and
size. A house names it at the room: `"from": "cosy.room.ts"`.

**There may be nothing to write**: `"from": "living"` and other kinds need no file
([rooms.md](formhouse/rooms.md)), and their `options`, a `seed` and a `look` make many
different rooms of one kind. For a kind of room there is none of, or one that is always
arranged in your way, copy the program of the nearest one and change that:

```bash
house room living > /files/rooms/my-living.room.ts
```

```ts
import type { Dice, OptionsOf, Place, Where } from "formhouse/room";

export const options = {
  seats: { type: "integer", minimum: 2, maximum: 4, default: 3 },
  fabric: { type: "string", format: "color", default: "#7a8f6a" },
} as const;

export default function (where: Where, dice: Dice, set: OptionsOf<typeof options>) {
  const [zone] = where.zones;
  const sofa = (place: Place) =>
    thing("sofa", { from: "sofa", options: { width: 0.7 * set.seats }, place: { ...place, clear: 0.9 } });
  return {
    arrangements: zone.walls.map(({ place }) => [sofa(place)]),
    things: [
      thing("table", { from: "coffeetable", place: { next_to: "sofa", side: "front", distance: 0.4 } }),
      thing("rug", { from: "rug", extra: true, place: { beneath: "table" } }),
      dice.chance("plant", 0.5) && thing("plant", { from: "plant", extra: true, place: zone.corners }),
    ],
    look: { values: { fabric: set.fabric } },
  };
}
```

- **`thing(name, {…})`** names something and says where it stands; give back what it
  returns. `from` with `options` and `seed` is a piece, a kind ([pieces.md](formhouse/pieces.md))
  or a `.prop.ts` file; or a `type` of [things.md](formhouse/things.md) with `size`, `surface`.
  `extra: true`: without room for it nobody hears of it. Names say what it is for
  (`chair-left`), so changes by hand find it with every seed.
- **`place`** in words, or a list of them, the first where nothing is in the way:
  `against: "north"` (`along` 0 to 1, `distance`), `next_to: "sofa"` with `side` and `distance`,
  `opposite: "sofa"` at the wall it looks at, `around: "table"` the next free seat, `beneath: "table"` a
  rug, `on: "dresser"`, `center: true`, `within: zone.rect`; with `facing`, `turn` (degrees),
  `aside`, `clear` (metres kept free before it).
- **`where`**: `name`, `high`, `area`, `doors`, `windows`, `things` that stand there already, and
  `zones`, the parts of the room with space for one group each, the largest first. A zone has
  `rect`, `size`, `corners` (places) and `walls`, the freest first: `side`, `place`, `free` and `low`
  (the longest stretch without a door or window; under windows counts for `low`).
- **It gives back** `arrangements` (up to 24, the best first: the first one in which everything finds room
  is taken), `things` (they come after it in each), `look` (colors that go together; a look of the house
  or the room is stronger), `walls` and `floor` (surfaces).
- `options` and `dice` are as in [props.md](props.md). A number for a piece's option has to fit its
  steps: `dice.whole("height", 6, 15) / 10`, not `dice.between(…)`.

Doors stay free, nothing covers a window, and one can still walk from every door to all that is large:
the program has to think of none of that.

**Check** with `render`: a room of usual size from above and from two corners, what stands in it, what
there was no room for; `options` and `seed` as with a prop. Look at three seeds, then at it in a small
and a large room of a house.
