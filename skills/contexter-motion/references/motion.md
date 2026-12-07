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
- **Titles**: a landed title is dead still; the motion moves on to the next
  element. Vary entrances within a piece, not a fade and slide-up for each:
  per word `filter: ["blur(6px)", "blur(0px)"]` with opacity in 130 ms,
  67 ms apart; per word from light grey to ink; the whole line blurring in
  (8 px → 0 in 130–200 ms); per letter for a name, 100 ms apart.
- **Holds**: a line the viewer must read holds about 0.5 s + 0.3 s a word;
  the last line at least 2 s; a one- or two-word chapter line 0.4 s. Then it
  leaves in 130–250 ms (blur out and fade), or with the scene's move.
- **Size**: titles 4–9% of the frame height, one or two lines; reading text
  at least 2.6% of the short side (19 px at 720 p). One highlighted word in
  the accent colour.
- **Rhythm**: contrast speeds; hold 0.3–0.75 s before the payoff. Content
  stays inside 90% of the frame, text inside 80%.
- **Transitions with a cause**: a few kinds per piece, each caused by
  something on screen: an object that grows into the next scene, a colour
  flood behind a held subject, a whip (130–300 ms smear, the arrival lands
  blurred and sharpens), a blur swap on one stage. Not a crossfade between
  every scene.
- **Defaults that look generated**: breathing, floating or pulsing loops
  standing in for motion; titles that keep sliding or scaling after they
  land; a slow creeping scale late in a scene; bounce on UI; every scene
  entering the same way; every element fading and sliding up.

| The user says | Change |
| --- | --- |
| "too fast" | Slow every move to 0.7× its speed, nothing else |
| "speed it up" | Speed the content and shorten the beat by as much; later beats move up |
| "the titles move" | Land them, then hold them still until they leave |
| "feels like slides" | Enter the next scene through an object on screen |

## Review

`check` finds what's broken; this pass finds what's weak. Do it on every
new piece and on any change of timing or layout, before you reply.

1. **Measure**: `render` the file. Its check warns on craft it can measure:
   a line on screen too briefly to read (`line_unread`), more than 3 s with
   nothing changing (`dead_stretch`), text below the floor
   (`text_below_floor`), an empty first frame (`first_frame_empty`, the
   thumbnail), contrast. A warning is a question: fix it, or keep it on
   purpose and say why. Trust the numbers over the contact sheet.
2. **Look**: the contact sheet shows the moment just after each beat (mark
   the beats with `data-beat`). Describe each frame in one sentence as a
   stranger would; something you'd have to explain is a P0. Do the frames,
   in order, tell what the piece is about with the words covered?
3. **Between the beats**: `render` with `at` around the hero move, each
   scene change (just before and after it: a jump shows as two different
   states) and the last line.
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
