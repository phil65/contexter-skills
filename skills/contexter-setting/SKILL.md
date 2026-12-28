---
name: contexter-setting
description: >-
  Write a whole village as a few lines of YAML (/files/*.setting.yaml) in
  Contexter: half-timbered houses around a square and along winding ways, with
  hills and trees, grown from a seed and shown in 3D. Uses the `render` tool to
  look at it. Use when someone wants a village, a small town, a place or a
  backdrop of many houses, or a change to such a file.
---

# Contexter settings (`/files/*.setting.yaml`)

A setting is a place that grows from a few lines: you say how many houses,
which ways, how hilly; the houses, the plots and the trees follow from the
seed by fixed rules. The same text is always the same village. There is
nothing to script, and no house to write by hand.

```yaml
seed: 7
style: fachwerk
ground: { hills: 4 }
village: { houses: 40, ways: [Mühlgasse, Kirchweg] }
trees: 120
plots:
  square-3: { seed: 2 }
  muehlgasse-l3: empty
```

| Field | What it is |
| --- | --- |
| `seed` | a whole number; another one is another village (1 without it) |
| `style` | `fachwerk` (half-timbered), the only one so far; needed |
| `ground.size` | metres a side, 100 to 400 (340 without it) |
| `ground.hills` | how far the highest point is above the square, in metres, 0 to 30 (0 without it) |
| `village.houses` | how many, 0 to 100; needed |
| `village.ways` | the names of 1 to 5 ways that lead out from the square (three without names of their own) |
| `trees` | how many, 0 to 400 (60 without it) |
| `plots` | single plots by id: `{ seed: 2 }` is another house there, `empty` none |

Nothing else is there yet: no rivers, bridges, seasons or time of day, no
house of your own in it, no other style. Say so instead of trying. One house
with rooms and furniture is a `.house.json` (skill `contexter-house`).

## Work like this

1. **Write the few lines.** A field that doesn't exist or too many houses for
   the ways is refused, with the line and what to do.
2. **Look**: `render` it. One sheet shows all of it from above, the square and
   two looks along its ways; the text beside it has every way, which plots
   have a house, the free ones, and where the only inn or barn stands. The
   pictures have plain colors; materials and shadows show in the editor.
3. **Turn the big knobs first.** Not the right place? Try three or four seeds
   before anything else. Then the numbers.
4. **Then single plots**, by the ids `render` told: a house that looks wrong
   gets another `seed`, a gap where a view should be open is `empty` (the
   house that stood there moves to the next free plot).

## Good to know

- Houses fill the square first (nine with one way, one fewer for every
  further way), then the ways from the square outwards. Few houses are a
  hamlet around a square.
- Room for houses at the usual size, square included, is typically 30 with one
  way, 50 with two, 70 with three, 90 with four, 100 with five. That is no
  promise: some seeds have a sixth less. When a number is refused, the message
  says how many houses this place has room for. One or two ways are a long street
  village; three to five make it round.
- Up to 8 m of hills takes hardly any room. At 20 m there is typically two
  thirds as much, at 30 m half or less, and it differs a lot with the seed: ask
  for fewer houses then.
- Ids come from the names: `Mühlgasse` is `muehlgasse`, its plots are
  `muehlgasse-l1`, `-l2` … on the left and `-r1` … on the right, seen from the
  square; those at the square are `square-1` and so on. A new name for a way
  changes its ids, so change them in `plots`, too. A name that would give the
  same id twice, or `square`, is refused.
- Another seed, size or number of ways moves the plots: `plots` then speaks
  about other houses.
- It is a trial: a later version of Contexter may grow another village from
  the same file.
