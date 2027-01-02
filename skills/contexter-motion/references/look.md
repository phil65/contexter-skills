# The look and the spec

Left alone, the same brief comes out with the same look run after run, and
banning that look only moves it to the next default. Outside input breaks
it, in this order: the workspace's brand, a reference the user gave, the
subject's own world. Settle it before the first scene, as numbers in the
spec's LOOK line (below).

## Where the look comes from

- **The workspace's brand**: `find /files -name '*.brand.yml'` (the README's
  `brand:` names the default of several; the `contexter-brand` skill has the
  format). Its colours by role and its fonts are strict: quote hex values,
  families and weights exactly, never round or invent them: a web font in it
  works by its name. Its logos are
  SVG files: name them (`data-src`). Type sizes, spacing, border weight and
  decoration are yours to scale for video: a 1 px border or a 6% shadow from
  a web page vanishes on screen.
- **A reference** (an image or a film's frames the user attached) gives its
  grammar, never its content: shot lengths, how titles enter and leave, the
  transitions, the palette's roles, the type's scale and weight. Write the
  grammar down, marking what you measured apart from what you guessed.
- **The subject itself**: its era, its materials, where it would be shown.

## Faces

Any Google font works by its name (the contract, "Fonts"); a brand's too.
Without a brand, choose for the subject: what would be painted on its shop
window, printed on its packet, engraved on its instrument? Inter, Poppins,
Montserrat and Space Grotesk are where generated design lands: take one only
for a reason you can write into the spec.

- **One face with character, one that is quiet.** The first for the few words
  that carry the film, large; the second for everything read. A third (a
  hand, a mono) only for one job, such as a price or a label.
- **Two or three weights**, far apart: 400 beside 800, not beside 500. Each is
  a file, and there is room for eight.
- Fine strokes (Bodoni, Didone, thin weights) vanish below 60 px in the MP4:
  only for large words.
- Numbers that count need figures of one width: `font-variant-numeric:
  tabular-nums`, or a mono; look at them in a frame.

Pairs to start from, the loud one first; change them for the subject:

| Mood | Faces |
| --- | --- |
| Warm, food, handmade | Fraunces 900, Bricolage Grotesque; Caveat Brush for one line |
| Editorial, culture | Instrument Serif (with its italic), Instrument Sans |
| Loud, sport, a poster | Anton or Big Shoulders 900, Barlow |
| Technical, measured | Chakra Petch 600, IBM Plex Mono |
| Elegant, fashion | Bodoni Moda, Jost 300 |
| Playful, for children | Baloo 2 800, Nunito |
| Night, cinema, retro | Limelight or Monoton, Josefin Sans |
| Old, craft, history | IM Fell English, Alegreya Sans |
| New, digital, odd | Syne 800 or Unbounded, DM Mono |

## The spec

Adjectives are where the default look lives. Given "premium, modern, clean",
every gap fills with the same defaults: a dark void, a glow, small type
floating in the middle, everything fading in. Every adjective turned into a
number is a decision taken back from them.

For a film (`story.md`), write the spec before any scene, as one comment at
the top of the file's `<head>`: a director's brief to yourself, a number
wherever an adjective would stand. Build from it, check against it, change
it when a review changes the film. It stays with the file, so a later
change, in another chat, keeps the look. (No `--` inside: it would end the
comment.)

```html
<!-- SPEC
GOAL:    what the viewer feels or does at the end, one sentence
TIME:    seconds at fps; the pulse in ms when cuts follow one
LOOK:    ground (hex, texture and its amount), ink, one accent and where it may appear;
         display face + weight + size in px + tracking, body the same;
         the medium (paper and ink, product UI, blueprint, cut paper) with its numbers;
         depth: shadow offset, blur and opacity
OBJECTS: every thing the story needs the viewer to recognise (a mirror, a clock, a phone),
         with the material and details that make it read without a label
MOTION:  eases by role (enter, move, exit, camera), durations and staggers in ms
SHOTS:   one line per shot: from and to in seconds, the one hero move, what the viewer
         reads and for how long, how it hands off to the next shot
BANNED:  the defaults below that this film is at risk of, plus what it must not become
-->
```

The spec serves the story, never the other way round: a look that turns the
story's things into abstract shapes has failed, however striking the frame.

| The word | Becomes |
| --- | --- |
| premium | a material with numbers: satin paper with 2% grain, a product on a seamless sweep with a contact shadow at 55% |
| modern | a camera and a type system: a one-second push on one ease, a display face at 9% of the frame height with -2% tracking |
| clean | a grid and a ration: 12 columns, margins at 5% of the width, the accent on one word per shot |
| dynamic | cuts on a pulse, a layout change every 4 pulses, one hero move per shot |
| playful | overshoot (`outBack`) on position and scale, never on opacity or colour, poses exaggerated 10–30% |
| cinematic | a framing and a light: a slow push from 1.0 to 1.08, shadows from one side, a 6% vignette |

## Composition numbers

- The hero of a shot fills at least 40% of the frame's height or width. A
  small object in the middle of an empty frame is never a shot: push in,
  crop, or give it a world.
- One hero move per shot. Secondary moves travel 50–70% as far and start
  100–200 ms after it; everything else holds still.
- In a story film every shot moves the story: something happens that causes
  the next shot. Lines read as cause and effect ("so…", "which means…"), not
  slogans.
- An information card (a data beat, a vertical explainer card) is different:
  its information is on screen within about 2.5 s, then it holds, so any
  paused frame reads as a finished poster.
- Something new every 2–4 s across the film.
- Too many words: cut words, never shrink type below the floor (2.6% of the
  short side).

## Banned by default

Where generated video lands when nothing else is decided. Each is banned
unless the brand's own material or the user's reference uses it, and then
only as they use it:

- a black or dark navy void as the ground, with small elements floating in
  its middle;
- glow, bloom, neon, lens flares, glowing orbs and rings; floating particles
  as decoration;
- purple or blue gradients, mesh gradients, glass cards;
- a cream or off-white paper ground with a serif display, italic accent
  words, numbered "01 / 02" labels, small monospace caps labels, pill-shaped
  chips and buttons;
- everything centred; everything fading in at once; every element fading and
  sliding up;
- text that moves while it is read; titles that keep drifting after they
  land;
- corner labels, frame borders, corner brackets, HUD readouts as decoration;
- three cards in a row, KPI grids, a title over a dimmed screenshot;
- the logo docked in a corner.

After the first `render`, name every default it used anyway, from this list
or not, add each to the spec's BANNED line, and fix them.

## A look built from a medium

A look holds together when it is the rules of one medium, not a palette. A
risograph look, for example, is five parts and nothing else:

- **paper**: one flat colour with a fibre noise, no gradients;
- **ink A**: every word that must be read and every structural line;
- **ink B**: one fluorescent accent, one focus per frame (the number, the
  bar, the stamp);
- **overprint**: where the inks overlap a third colour appears, and the B
  plate sits 3 px off register;
- **halftone**: every gradient is dots.

Motion comes from the same medium: the frame is printed, plate by plate, not
faded in. Write any look this way: its parts, what each may carry, and how
the medium itself moves (paper is cut and lifted, ink is printed, glass
refracts, clay is pressed). Textures are CSS or inline SVG (a gradient of
dots, an `feTurbulence` grain with a fixed `seed`), not pictures from
outside.

## Re-brandable, and what video does to it

- Palette and faces are string options in `data-options` (format `color`
  for ground, ink and accent, `font` for the display face), used as
  `var(--id)` everywhere, so the look changes in one place.
- Full-screen linear gradients on dark grounds band in the MP4 (H.264): use
  a radial gradient, a solid fill, or a solid with a local light.
- An accent at 5% opacity disappears in compression: 15–25% for atmosphere,
  full saturation for the focal element.

From HyperFrames' look and spec references (heygen-com/hyperframes,
Apache-2.0), rewritten for Contexter's one-file animations and brands.
