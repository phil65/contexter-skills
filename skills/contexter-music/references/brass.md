<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Brass

On `trumpet`, `trombone` and `horn`, louder notes are brighter.
Accents (`!`) bite with a short "blat",
ghost notes (`?`) are soft and round, each note scoops up into its pitch,
and held notes get a late vibrato. Write lines in `pattern` with `!` on the
punches and `?` on the pickups; chords and stacks play as a section.
`brass` is the synth: 80s stabs and pads.

```yaml
tracks:
  trumpet:
    pattern: "G4 A4 Bb4~ C5 D5! - C5 Bb4 | A4 - G4? A4 Bb4! - - ."
    reverb: 0.3
    gain: 0.45
  muted:
    instrument: trumpet
    brassMute: harmon          # or cup; open is the default
    pattern: "D5 - - C5 A4 - - - | . . G4 A4 C5 - - ."
    gain: 0.5
  trombone:
    pattern: "F2~ Bb2 - D3~ F3 - - . | Eb3~ D3 C3~ Bb2! - - - ."
    gain: 0.5
  horn:
    pattern: "C4 - E4 G4 - - F4 E4 | D4 - - - G3 - - -"
    reverb: 0.45
    gain: 0.45
  stabs:
    instrument: brass
    steps: 4
    pattern: ". . Bb3+D4+F4! . . . Bb3+D4+F4 . . Bb3+Eb4+G4! - . . . . ."
    gain: 0.4
```

- **`trumpet`**: bright and forward: jazz and soul solos and fills, mariachi,
  ska and funk horn lines, fanfares (range about `E3`–`C6`). **`trombone`**:
  lower and darker (`E2`–`F4`); its `~` is the slide (0.12 s), so slides
  between notes are its signature (tailgate jazz, ska, big-band). **`horn`**:
  round and dark (`B1`–`F5`), a soft attack, little vibrato: film scores,
  warm pads of sustained notes and chords, heroic octave leaps (`C4~ C5`).
- **`brassMute`**: `harmon` is thin, nasal and buzzy: Miles Davis' ballads, cool
  jazz, a quiet melody over brushes. `cup` is soft, dark and muffled:
  big-band backgrounds behind a soloist, a gentle second voice under an
  open lead. `open` (default) for everything loud. Not on `brass`; `mute`
  stays `true`/`false` (it silences a track), `mute: harmon` is an error.
- **A horn section**: `trumpet` and a `trombone` an octave or a sixth below
  playing the same rhythm (`!` on the same hits), `pan` ±0.2; stacks
  (`D5+F5`) for a quick two-trumpet voicing.
- **Doits and falls**: `^2` on a long note lifts it up (a doit), `^1v`
  up and back; a fall is a `~` into a lower note (`C5~ G4` on the last
  beat).
- **`brass`** (the synth): 80s pop and synthwave stabs (stacked chords on
  the off-beats with `!`), Van Halen-style `chords:` pads, `steps: 4`;
  `cutoff` closes it further, `reverb` 0.2–0.4. It doesn't slide, bend or
  take `brassMute`.
- **Gains**: 0.4–0.5 for a lead line (they play at `lead`'s loudness),
  0.3–0.4 under vocals or a guitar, `brass` stabs 0.35–0.45.
