<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Guitars

Use `guitar`/`eguitar` when the part is played on a guitar: folk,
singer-songwriter, pop ballads, funk rhythm, rock riffs. A `pluck` or `arp`
is a synth for electronic music, house or synthwave. Use `keys` for a soft
harmonic bed. Only the acoustic takes `tone`. On an electric, shape the
sound with `drive`.

```yaml
tracks:
  acoustic:
    instrument: guitar
    tone: steel                # or nylon (warmer, shorter, classical)
    chords: "G - - - | Em - - - | C - - - | D - - -"
    strum: {pattern: "D . D U . U D U"}   # eighths: D down, U up, . rings
    gain: 0.5
  riff:
    instrument: eguitar
    chords: "E5 - G5 A5 | E5 - D5 C5"
    strum: {spread: 0.005, pattern: "D D D D D D D D"}
    palmMute: [0.7, 0.7, 0.7, 0]   # chug three bars, let the fourth ring
    drive: 0.7                 # the amp; the cabinet comes after it
    gain: 0.4
  picking:
    instrument: guitar
    tone: nylon
    pick: 0.6                  # 0 at the bridge (twangy) .. 1 toward the neck (warm); default 0.3
    steps: 4
    pattern: "A2 E3 A3 C4 E4 C4 A3 E3"   # single notes play as written
```

- **Chords are voiced like on a guitar** (open and barre shapes in standard
  tuning: `Am` is x02210, `F` the barre 133211, `E5` a power chord), so write
  chord symbols or Roman numerals and let the fretboard pick the notes;
  `voiceLeading`/`voices` don't apply (`voicing: piano` for those). A `+`
  stack (`E2+B2+E3`) plays exactly those strings.
- **`strum`**: every chord is strummed down (`0.012` s between strings by
  default; `strum: 0.025` slower, `0` all at once). A pattern
  (`strum: {pattern, spread, steps}`) strikes the held chord again at each
  stroke: `D` down, `U` up (softer), `d`/`u` light, `x` a muted chuck, `.`
  lets it ring. Its grid is its own: `steps: 2` (eighths, default) or `4`
  (sixteenths); one bar of strokes over `chords: "G - - -"` is the usual
  shape. Only the strokes strike: a chord starting on a `.` waits for the
  next stroke, so start the pattern with a stroke unless you want off-beats.
- **Patterns per genre**: folk / pop `"D . D U . U D U"`; ballad
  `"D . . . D . D U"` or `"D . . . . . . ."` with `spread: 0.025`; reggae /
  ska off-beats `". D . D . D . D"` with `palmMute: 0.4`; funk 16ths on a
  clean `eguitar` (`pick: 0.1`, no drive) `{steps: 4, spread: 0.005,
  pattern: "D x U x D u x U D x U x d x U x"}`; rock power chords on
  `eguitar` with `drive` 0.6–0.85, `palmMute` 0.6–0.9 for chugs and 0 for
  ringing accents, `strum` spread 0.004–0.008 and all-down eighths.
- **Playing**: an up-stroke catches the top strings and the low ones ring
  on; picked single notes ring under the next ones until their string plays
  again, a rest `.` or the bar's end (write a `.` to stop a note).
  `humanize` (`0`–`1`, default `0.5`) varies time and level a little, the
  same way every render; `0` for exactly on the grid.
- **`palmMute`** (`0`–`1`) and **`pick`** take a list per bar or a ramp like
  other automation; `x` on an `eguitar` track is the low E (chugs:
  `pattern: "x x x x G2+D3+G3 - x x"` with `palmMute: 0.85`, `steps: 4`).
- **Gains**: `guitar` 0.4–0.6 strummed, 0.5–0.7 picked single notes;
  `eguitar` 0.35–0.5 with drive (drive keeps the level; a second guitar
  panned to the other side, `pan` ±0.25, doubles a riff). Keep a bass and
  a kick under a strummed guitar: on its own a steel one reads about 60%
  mids.
