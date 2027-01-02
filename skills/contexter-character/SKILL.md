---
name: contexter-character
description: >-
  Write somebody as a few lines of YAML (/files/*.character.yaml) in Contexter:
  body in metres, face, skin, hair, clothes and how they move, grown into a 3D
  character who walks, sits, feels and speaks in a film (.anim.html); write
  programs for custom garments (/files/*.wear.ts) that fit any natural body
  (capes, tunics, aprons, pleated dresses); or write the program
  (/files/*.figure.ts) that draws a whole cast in a style of its own: blocks,
  sticks, beads. Uses the `render` tool to look at them from four sides. Use
  when someone wants a character, a person, a figure, a custom garment, the cast
  of a film or a style for one, or a change to such a file.
---

# Contexter characters (`/files/*.character.yaml`)

A character is a small text file. Everything in it is optional: `{}` is the
average character in plain clothes, `seed: 7` alone is somebody else. The same text
is always the same character, so write what matters and let the rest follow.

```yaml
name: Anna
body: { build: woman, height: 1.68, waist: 0.74 }
face: { nose: { width: -0.5 }, jaw: { width: 0.8 }, eyes: { color: "#5b7f95" } }
skin: { color: "#d9a07e" }
hair: { style: bob, color: "#5a3825", part: left }
wear:
  - { kind: shirt, sleeves: 0.35, color: "#c8553d" }
  - { kind: trousers, color: "#2f3e55" }
  - { kind: shoes, color: "#e8e4da" }
manner: calm
```

- **Body in metres.** The measures you give are met, the others follow from
  them and from `build` (`person`, `woman`, `man`).
- **Face in deviations**, -3 to 3: 0 is the average, 2 is striking.
- **Colors are `"#rrggbb"` in quotes**: without them YAML reads a `#` as a comment.
- **`wear` goes from the inside out**: shirt, sweater, jacket; trousers or
  skirt; shoes, boots or sandals; and custom garments drawn by a program
  (`{ kind: custom, from: cape.wear.ts, color: "#7a2e35", values: { length: 0.75 } }`, below).
- **`style: { head: 1.4, eyes: 1.5 }`** leaves real proportions, on a natural body.
- **`look: puppet`** makes a simple round figure of the same lines: large head, small
  body, plain colors. Right for cartoon-like films and for many small figures (each
  about 0.5 MB of a film's files, a natural character 0.6 to 0.9). Its height is met;
  other measures only make it stouter or slimmer, and a warning names what doesn't show.
  A child is a puppet with a small height, from 1 m up: a natural character is an adult.
- **`look: blocks.figure.ts`** has them drawn by a program in a file: a style of
  its own for a whole cast (below).
- Who somebody is stands here. What they do and feel is said in the film.

**Every field, what it may be and what is left out:
[references/character.md](references/character.md).** Read it before you write more
than the lines above. It also lists what is not there yet (children, beards,
glasses, hats, patterns): leave those out and say so. It is the guide of the
library that grows them, which says "person" for a character.

## Write, look, correct

1. Write the file. It is checked on every write: an error says what to write
   instead, with its line.
2. `render` it: one sheet with the character as they stand from the front, their
   left side and the back, and the face; the measures as they came out, in
   words (a puppet's are its own, not those of the text); warnings where a body can hardly be as asked (a chest of 1.6 m on
   1.5 m of height), each with a number to try.
3. Compare the picture with what was asked for: build, hair, colors, clothes.
   Change one thing at a time. The user sees the same character beside the text,
   turning.

A cast: one file each, names that say who (`anna.character.yaml`,
`old-fisherman.character.yaml`). Characters who belong together differ in height,
build, hair and colors: copies with another `seed` look alike.

## A style of its own: `*.figure.ts`

A figure style is a short TypeScript program that draws characters as something else:
blocks, sticks, beads on a string. Write one when a film needs people in a look that
neither a natural body nor a puppet has, and several of them; for one character with a
large head or odd colors the fields above do. Each character then names it:

```yaml
look: blocks.figure.ts                                        # beside this file; or ../styles/blocks.figure.ts, /files/styles/blocks.figure.ts
look: { from: blocks.figure.ts, values: { trim: false } }     # with what the program lets a character set
```

All other fields stay as they are, and they walk, sit, feel and speak like the
others. **Read [references/figures.md](references/figures.md) first** (what the program
gets and gives back, a whole small one, what to look for), then write, `render` the
`.figure.ts` (what is wrong with whom, and sheets of 16 test people) and correct what you
see, at least three times. It is a design of its own, never a copy of the characters
of an existing game, toy, show or film.

## Garments of their own: `*.wear.ts`

A garment program is a short TypeScript file that builds a custom garment (cape,
tunic, apron, kimono, pleated dress) as plain `Piece[]` data so it fits every natural
body without touching vertices. Each character then names it in `wear`:

```yaml
wear:
  - { kind: shirt, color: "#e9e5dc" }
  - { kind: trousers, color: "#2f3e55" }
  - { kind: custom, from: cape.wear.ts, color: "#7a2e35", values: { length: 0.75 } }
```

Paths follow the same rules as figure programs (beside the character, relative, or from
`/files/`). **Read [references/garments.md](references/garments.md) first** (the
coordinates, `Piece` types, a full example, limits), then write and `render` the
`.wear.ts` (what is wrong on any of the 6 test bodies or option ends, plus two sheets:
from three sides and walking/sitting) and refine what you see. Custom garments apply to
natural bodies; puppets and figure styles ignore them with a warning.

## In a film

A character does nothing by themselves: a film's stage shows them
(`/skills/contexter-motion/references/stage.md`, "Characters").

```html
<div id="world" class="clip" data-stage data-start="0" data-duration="8" data-track-index="0"
     data-use="anna: anna.character.yaml">
<script type="module">
  stage.light("day");
  stage.floor({ color: "#7c8f62" });
  const anna = stage.character("anna", { at: [-2, 0, 0], facing: 90 });
  const there = anna.go({ at: 0.5, to: [1, 0, 0] });
  anna.gesture("wave", { at: there });
  stage.shots([{ at: 0, from: [0, 1.4, 5], look: [0, 0.9, 0], lens: 35 }]);
</script>
</div>
```

They walk, turn, look, sit, feel, gesture, point, reach and move the mouth to a
text, beside the animals. `manner` (calm, lively, tired, proud) is how they do
all of it.
