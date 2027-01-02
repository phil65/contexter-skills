# Blocks

Finished pieces to copy and change. Each file is a whole small animation
(`render` it to see it); the part to reuse stands between `<!-- BLOCK name`
and `<!-- /BLOCK -->`: its CSS, one clip, a script with its own timeline, its
sounds. They fit 16:9, 9:16 and 1:1 unless the line says otherwise. They
fill the frame to its edges: a clip for a social app needs more room at the
top and bottom in 9:16.

| Transitions | From one scene to the next |
| --- | --- |
| `whip-pan-cut` | Camera whips aside, smeared, and lands elsewhere: other place, same moment |
| `cut-the-curve` | Something moves out fast and comes in as something else: time passes |
| `zoom-through-transition` | Into a detail of the picture (a window, a screen), which is the next scene |
| `directional-wipe` | The next scene pushes the last one off, up or sideways: a list, a series |
| `before-after-wipe` | A line passes over the same picture in two states |
| `hw-scribble-transition` | A felt pen scrawls the picture full, the scrawl opens: drafts, second thoughts |
| `transitions-mechanical` | An iris or slats shut and open: a joke, a new chapter |
| `type-match-cut` | One stroke of a word becomes a line of the next picture |
| `halftone-dissolve` | Printed dots grow from a thing on screen; once a film |

| Text | |
| --- | --- |
| `kinetic-type-swap` | Hook: one word of a line rolls through options, the last floods the frame |
| `headline-slam` | Three or four words hit the frame one by one, as large as fits: a demand |
| `line-swap` | A calm line gives way to the next, word by word: two or three thoughts |
| `marker-highlight` | Highlighter, circle, underline, strike on words of a text; light grounds |
| `strikethrough-replace` | The old price or word is struck out, the new one drops in, larger |
| `split-flap-board` | Station board flaps to its rows: times, places, a schedule |
| `scramble-reveal` | Letters rattle and settle into a line: a code, a name, a find |
| `stitched-text-draw` | A word is sewn on cloth, stitch by stitch: handmade, short words, A to Z and umlauts |

| Numbers | |
| --- | --- |
| `number-wheel` | One number rolls up like a milometer, as wide as the frame |
| `conic-progress-ring` | One share in percent: a ring closes round its number |
| `star-rating-fill` | A rating out of five fills the stars |
| `bar-chart-race` | Ranking over time, bars overtake each other; 16:9 only |
| `chart-story` | Bars, then a line over them that says what came of it: cause and effect |
| `decline-chart` | A curve falls and the light goes with it: a loss |
| `tile-map` | Countries (or districts) as hexagons, coloured by a value: a map without a map |

| Product | |
| --- | --- |
| `cursor-zoom-follow` | Cursor clicks through a real interface, camera follows; 16:9 only |
| `cursor-drag-drop` | A card is dragged from one list to another |
| `cursor-text-select` | A phrase in a text is selected and set in bold: writing, editing |
| `multiplayer-cursors` | Several named cursors put one picture together |
| `device-frame-stage` | A phone rises and turns to the viewer, one screen plays |
| `sticky-mock-swap` | One device stays, its screens change with the line beside it: three steps |
| `code-diff` | Lines of code go, fewer come, what is left grows |
| `code-terminal-run` | A command is typed, its output fills in line by line |
| `notification-pileup` | Messages pile up faster and faster, then all are gone and one word stays |

| Devices in 3D | A camera travels around what plays on a screen: a stage each, at most 3 in a file |
| --- | --- |
| `laptop-close-up` | A laptop opens, the camera goes to a button on it, it is pressed |
| `phone-orbit` | Around a phone from its back to its front, then along what happens on it |
| `laptop-to-phone` | Sent on the laptop, it arrives on the phone beside it |

| Explaining | |
| --- | --- |
| `flowchart` | Decision tree: the camera follows the way taken, then shows the whole; best in 16:9 |
| `constellation-hub` | One thing in the middle, what it is connected to around it, by distance |
| `exploded-stack` | Layers come apart, each with its name, and close again |

| Closing and naming | |
| --- | --- |
| `lt-mask-reveal` | Lower third: who that is, over any picture |
| `cta-lockup` | Last card: two huge words, a stamp, the place |

**As a new animation**: `cp /skills/contexter-motion/blocks/NAME.anim.html /files/film.anim.html`.

**Into another one**: put a line `<!-- HERE -->` into its root, where the
block goes (a transition: right after its two scenes; what lies over both
comes later), then:

```sh
sed -n '/<!-- BLOCK/,/<!-- \/BLOCK/p' /skills/contexter-motion/blocks/NAME.anim.html > /tmp/block.html
sed -i -e '/<!-- HERE -->/r /tmp/block.html' -e '/<!-- HERE -->/d' /files/film.anim.html
```

Then change with `edit_file`:

- **When**: `data-start` (seconds or `title - 0.5`; its motion and sounds
  follow) and a free `data-track-index`. Make the root long enough. Its
  sounds count from the clip's end: with another `data-duration`, change
  the numbers in their `data-start` by as much.
- **What**: texts and numbers in the markup and at the top of the script
  (`yours`). Copy the options read by the marked part into the film's one
  `data-options` object, including any named by `data-say="x"`. Give them
  `at` with the clip id. Rename clashes in the declaration and its reads.
- **Colours**: `ground`, `ink`, `accent` and what else its CSS names, from
  the film's options, or on the clip: `style="--accent: #0a7"`. Take the
  brand's (`references/look.md`), not the ones that came with it.
- **Transitions**: `data-from="#one" data-to="#two"` name the clips of the
  two scenes. The second starts with the transition, the first ends with it.
- **Twice in one file**: give the copy's clip another id, also in the
  `data-start` of its sounds. Nothing else has one.
- Keep its notice (the first lines): the licence asks for it.
