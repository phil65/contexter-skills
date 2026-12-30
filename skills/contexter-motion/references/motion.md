# Motion craft and the review pass

Defaults measured from finished motion pieces. A reference the user gave,
or a moment that breaks a rule on purpose, wins.

## Craft

- **Arrive slow, leave clean**: arrivals on long-tailed ease-outs
  (`outExpo`, `outQuart`), landing longer than leaving. An exit is one
  smooth move, never slide, stop, leave. Entrances that are too snappy read
  as glitches; slowing the whole piece by a second often fixes it.
- **Ease by role**: arrivals `outExpo`/`outQuart`; a camera move or a colour
  change both ways (`inOutQuad`); an exit or a zoom through accelerates
  (`inCubic`). The same `outQuad` at 500 ms on everything is the flat default
  that makes motion feel generated. `linear` only for rotation, progress and
  constant speed that is the point.
- **Bounce** (`outBack`, `outElastic`) on position and size only, never on
  opacity or colour; little of it on UI.
- **Exits are 40–50% shorter** than their entrances. **Overlap**: the next
  element starts when the previous is 30–50% done; strictly one after another
  looks robotic, all at once looks cheap. **Stagger**: letters a frame apart
  (33 ms at 30 fps), words 60–120 ms, list items 40–80 ms.
- **Moves**: a fast move takes 0.3–0.6 s; one move is one tween.
- **Motion blur**: `data-motion-blur="on"` on the root smears whatever moves
  fast in 2D along its real path: in the playing player and in the MP4 that
  Chrome, Edge or the desktop app make. `render`, a paused picture and the
  server's MP4 stay sharp, so the piece has to work without it. Turn it on
  for a piece with whips, throws or camera moves, and tween no
  `filter: blur()` for a move yourself (never both on one element).
  `data-motion-blur="off"` on a part keeps it sharp (a word to be read on the
  way); `data-motion-blur-shutter` is its length (240 without it; 120 crisp
  UI, 360 and more a dream). What it can't do:
  - spins and zooms get soft, not streaked;
  - an element with its own `clip-path` or mask gets hard edges: move a
    wrapper around it;
  - a wrapper of half the frame or more (a camera, a scene) is smeared only
    with an opaque ground of its own, else it stays sharp;
  - what a `data-react` or a callback moves stays sharp, unless the root has
    `data-motion-blur-events="on"` too; 3D transforms always do.
- **Cuts**: cut at the fastest frame of a move, with matching direction and
  speed on both sides. A click into a new screen is a match cut on the
  click's rebound; the new screen comes in slightly large and settles.
- **Titles**: a landed title is dead still; the motion moves on to the next
  element. Vary entrances within a piece, not a fade and slide-up for each:
  per word `filter: ["blur(6px)", "blur(0px)"]` with opacity in 130 ms,
  67 ms apart; per word from light grey to ink; the whole line blurring in
  (8 px → 0 in 130–200 ms); per letter for a name, 100 ms apart (never for
  Arabic, Persian or Urdu, whose letters join: split by word); one word of
  the sentence rolling through options like a slot machine, about 100 ms a
  roll.
- **Holds**: a line the viewer must read holds about 0.5 s + 0.3 s a word;
  the last line at least 2 s; a one- or two-word chapter line 0.4 s. Then it
  leaves in 130–250 ms (blur out and fade), or with the scene's move.
- **Size**: titles 4–9% of the frame height, one or two lines; quiet lines
  at 2.5–4% against hero words that fill 60–90% of the width; reading text
  at least 2.6% of the short side (19 px at 720 p). One highlighted word in
  the accent colour.
- **Rhythm**: contrast speeds. A montage cuts every 0.13–0.8 s; a demo holds
  one framing for 7–10 s while the UI acts; shots average 1.8–3 s with
  motion inside them. Hold 0.3–0.75 s before the payoff, which plays at
  normal speed. Content stays inside 90% of the frame, text inside 80%.
- **Continuous motion that works**: the product's UI working, a character
  acting, a slow orbit or drift of a background stage (3–5° a second).
- **Defaults that look generated**: breathing, floating or pulsing loops
  standing in for motion; titles that keep sliding or scaling after they
  land; a slow creeping scale late in a scene; bounce on UI; every scene
  entering the same way; every element fading and sliding up.

| The user says | Change |
| --- | --- |
| "too fast" | Slow every move to 0.7× its speed, nothing else |
| "speed it up" | Speed the content and shorten the beat by as much; later beats move up |
| "the titles move" | Land them, then hold them still until they leave |
| "feels like slides" | Enter the next scene through an object on screen; cut a move mid-flight |

## Transitions with a cause

A few kinds per piece (3–5 in a film), each caused by something on screen.
Hard cuts belong inside a scene (punch-ins); at most a third of the seams
between beats are hard cuts, and two worlds never crossfade into each other.

| Transition | How it is built |
| --- | --- |
| Zoom through a button | the camera tracks to the button with blur (600 ms), then the button scales from ~8% to ~250% of the frame in 350 ms, strong ease-in; its fill becomes the next frame |
| Object becomes the world | a pill or card grows past the frame in 650 ms, ease-in-out, its radius shrinking; what was around it blurs ~15 px and fades in 300 ms; the new content fades in while it still grows |
| Morph | one container widens into the next (icon card → prompt box, ~110 → ~880 px in 200 ms, `outCubic`) with a horizontal blur 12 → 0 |
| Carry across | the result shrinks 1 → 0.6 with blur peaking at 6 px mid-move and lands inside the next app as it builds around it |
| Colour flood | the hero object stays while the whole ground changes colour in ~400 ms, `inOutQuad` |
| Whip | a horizontal or vertical move of 130–300 ms with motion blur; the arriving scene (an opaque ground) lands out of it in ~130 ms |
| Iris from the click | `clip-path: circle()` opens from the clicked point onto the next world in 150 ms |
| Dip cut | the outgoing frame darkens ~40% for 3 frames before a hard cut, so the cut reads as meant |
| Blur swap on one stage | out: opacity → 0 with ~8 px blur in 130–200 ms; in: blur → 0 in 130 ms; the ground never cuts |

A punch-in, a pan or a reframe is `scale` and `x`/`y` on a wrapper inside
the clip (the camera), its states chained on the one timeline; a crop or a
reveal is `clip-path` on an inner wrapper.

## Common faults

| Symptom | Usual cause |
| --- | --- |
| A clip stays blank or never leaves | `display` or `visibility` tweened on the `.clip` itself (the player sets them by the clip's times): tween its opacity, or a child |
| Stutter, or frames that differ between renders | layout measured in a callback, clock time, two tweens on one property of one element |
| Jump at a cut | the outgoing and incoming states differ at the seam: `render` with `look: "cuts"`: the second and third frame of its row |
| Ease looks off at a handoff | the speeds don't match across the seam: mirror the ease (`inCubic` out, `outCubic` in) |

## Review

`check` finds what's broken; this pass finds what's weak. Do it on every
new piece and on any change of timing or layout, before you reply.

1. **Measure**: `render` the file. Its check warns on craft it can measure:
   a line on screen too briefly to read (`line_unread`), more than 3 s with
   nothing changing (`dead_stretch`), text below the floor
   (`text_below_floor`), an empty first frame (`first_frame_empty`, the
   thumbnail), contrast. When the composition has `<audio>` cues (SFX,
   patterns, a song), `render` also attaches a **waveform PNG**
   (with amber visual beat markers) and an **`Audio check`** (`audio_hot`,
   `audio_collision`, `audio_masked`, `audio_silent_gap`, loudness): check that impacts and transitions
   align with the amber beats and no mix is clipping. A warning is a
   question: fix it, or keep it on purpose and say why. Trust the numbers
   over the contact sheet. What is meant that way gets a mark on that one
   element (never on a scene or the root) instead of a worse film:
   `data-hold` (it stands still on purpose while it's on screen, no
   `dead_stretch`), `data-layout-allow-overlap` (this text lies over other
   text), `data-layout-allow-occlusion` (this covers text, or is an SVG line
   drawn over it: a marker, rain; `text_over_line`),
   `data-layout-allow-overflow` (this runs past its box or the frame),
   `data-layout-ignore` (decoration, not looked at).
2. **Look**: the contact sheet shows the moment just after each beat (mark
   the beats with `data-beat`). Describe each frame in one sentence as a
   stranger would; something you'd have to explain is a P0. Do the frames,
   in order, tell what the piece is about with the words covered?
3. **Between the beats**: first `render` with `look: "cuts"`, a row for each
   scene change. Read each row: does the old scene leave, does the new one
   arrive, is a frame empty, does something jump between the second and third
   frame that shouldn't? Then the hero move and the last line as a stretch
   (`at: "4-6"`): even steps are no ease, two equal frames a stop.
   `look: "phone"` for a piece seen on phones: what can't be read there?
4. **Notes**: one line each, `t=4.2s · where · problem → exact change · what
   stays`, ranked:
   - **P0** breaks the read or the contract: unreadable, wrong, broken, a
     generated-looking default in the hero moment.
   - **P1** weakens it: a dead stretch, a soft payoff, a jump at a cut.
   - **P2** polish.
5. **Fix** every P0 and the P1s worth it, text first, then timing, then
   detail; then `render` with `at` only what changed. A second full pass only
   while a P0 is open. Busy? Remove a third of the motion, keep the moves
   that lead the eye. Never score the piece out of 10.
6. **Say** in your reply what you measured and what you only looked at, the
   weakest moment and what you'd change with more time, and warnings you kept
   on purpose.

From HyperFrames' motion and review references (heygen-com/hyperframes,
Apache-2.0), rewritten for anime.js 5 and Contexter's `render`.
