<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Plucked strings and winds

Write sounding pitches, including for sax and piccolo. The ranges below are
suggestions. Gains are starting points for a line in a small group. For
chords, try half that gain.

## Plucked strings

| Instrument | Range | Gain | Part |
| --- | --- | --- | --- |
| `harp` | C2–G7 | 0.3 | Broken chords and glissandi. The strings ring across rests. |
| `ukulele` | C4–A5 | 0.38 | Short high chords on the offbeats. Try `G4+C4+E4+A4`. |
| `mandolin` | G3–E6 | 0.4 | Doubled strings. Write `A4` for one pick or `A4 - - -` for tremolo. |
| `banjo` | D3–D5 | 0.35 | Quick rolls. Alternate the melody with a high G4. |
| `sitar` | C3–G5 | 0.35 | Bridge buzz over ringing strings. Try a long pull `D3^3v` or slide `D3~ F3`. |
| `koto` | D3–G5 | 0.35 | Plectrum attacks and bends like `A4^1v`. Slides ring on at the target. |
| `oud` | C2–D5 | 0.4 | Paired strings for low runs and short slides. |
| `guitar` with `tone: twelve` | E2–E5 | 0.32 | Doubled steel courses. Try the usual [guitar strums](guitars.md). |
| `ebass` with `style: slap` | E1–G3 | 0.42 | Percussive octaves with ghost notes between accents. |
| `ebass` with `style: fretless` | E1–G3 | 0.5 | Hold for the upper harmonics to rise. Slide with `A1~ C2`. |

For the first seven instruments, use stacks or `chords`. They have no
`strum` or guitar fingerings. Split a step with brackets to rake across
strings or sweep a harp scale. On `sitar`, `koto` and `oud`, single notes
take slides, bends and `glide`.

## Winds

Use `<` and `>` for swells and fades, `!` for a harder attack and `?` for
a ghost. Single notes take `~`, bends and `glide`. Leave gaps for breath.

| Instrument | Range | Gain | Part |
| --- | --- | --- | --- |
| `tuba` | D1–F3 | 0.5 | Low brass bass lines. Give each attack time. |
| `flugelhorn` | E3–C6 | 0.45 | Rounded brass melody over keys. |
| `sax` with `model: soprano` | Ab3–E6 | 0.35 | High solo or the top of a section. |
| `sax` with `model: alto` (default) | Db3–A5 | 0.4 | Midrange lead. Use `!` for a growl on any sax. |
| `sax` with `model: tenor` | Ab2–E5 | 0.45 | Lower answers and sustained solos. |
| `sax` with `model: baritone` | C2–A4 | 0.45 | Low riffs and bass doubling. |
| `piccolo` | D5–G7 | 0.25 | High flourishes or an octave above flute. |
| `bassoon` | Bb1–E5 | 0.42 | Low counterpoint and detached notes. |
| `recorder` | C4–D6 | 0.4 | Clear, quick dance tunes. |
| `panflute` | G3–G6 | 0.45 | Airy, separated phrases. |
| `shakuhachi` | D4–A6 | 0.45 | Slow breath attacks, wide vibrato and slides. |
| `harmonica` | C4–C6 | 0.4 | Bent notes and pairs of thirds. |
| `bagpipe` | G4–A5 | 0.34 | Play in A. The whole track shares one A2 and A3 drone pair. |
| `didgeridoo` | A1–G2 | 0.4 | Hold a drone and vary it with swells and accents. |

For a bagpipe loop, leave a rest of at least 40 ms if you want the drones
at exactly 110 and 220 Hz. Over a continuous loop the tuning adjusts
slightly to keep the air steady through the join.

## Example

The harp plays eight notes in its first half beat. The panflute enters
above the ringing strings. The recorder answers in the second bar.

```yaml
bpm: 92
bars: 4
reverb: 0.32
tracks:
  harp:
    gain: 0.26
    pan: -0.2
    pattern: "[D3 A3 D4 E4 F4 A4 C5 D5] . A4 . F4 . D4 . | Bb2 F3 D4 F4 Bb4 . A4 . | C3 G3 [C4 E4 G4 C5] . G4 . E4 . | D3 A3 F4 A4 D5 - . ."
  panflute:
    gain: 0.44
    pattern: ". . D5< - F5 E5 D5 - | A4 - - - . . . . | G4 C5 E5 - D5 C5 G4 - | A4~ D5> - - - - . ."
  recorder:
    gain: 0.29
    pan: 0.24
    pattern: ". . . . . . . . | . . . . F4 G4 [A4 C5] Bb4 | C5 - G4 - . . . . | F4 - A4 - D4 - . ."
```
