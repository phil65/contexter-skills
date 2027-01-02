<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Keyboards

Write sounding pitches. All six instruments take chords, stacks and single
notes. Use `-` to hold a key. None takes slides, glides or bends. The
ranges below are useful registers. For a solo line, try `gain: 0.4` to
`0.5`. For chords start lower, especially with the pedal down.

- **`piano`** (A0–C8). Start with `model: grand` for a ringing melody,
  `upright` for shorter dance chords or `felt` for a subdued accompaniment.
  Use `?` for a softer, darker hammer stroke and `!` for a bright accent.
  Try gain 0.28–0.38 for arpeggios and 0.2–0.3 for six-note chords.
- **`epiano`** (A1–C7). The default `model: wurli` has reed harmonics that
  come out on accents and a strong tremolo. Try `tine` for a bell attack
  over a sustained tone. Use gain 0.28–0.36 for syncopated seventh chords.
- **`organ`** (C2–C7). Start with `model: drawbar` for jazz, accent a
  chord for percussion and switch `rotary: slow` to `fast` for the chorus.
  Try `rotary: [slow, fast, fast, slow]` over a held chord. The speaker
  takes time to speed up and slow down. Only drawbar takes `rotary`.
  An `include` that changes the model to `pipe` or `combo` drops the
  inherited rotary setting.
  Use `pipe` for chorales with room to breathe or `combo` for a bright
  rock riff. Try gain 0.2–0.3 on sustained chords.
- **`harpsichord`** (F1–F6). Write two interlocking lines or broken
  chords, gain 0.3–0.4. The pluck ignores `!` and `?`. Shape the phrase
  with gaps and note lengths.
- **`clav`** (F1–E6). Use `steps: 4`, short rests and ghost notes for a
  funk riff. Try gain 0.35–0.45.
- **`accordion`** (F3–A6). The default `model: accordion` pairs reeds
  for a beating melody. Try `harmonium` for slow chord swells or
  `melodica` for a single breathy line. Start at gain 0.24–0.32 for chords.

## Pedal a broken chord

On `piano`, `pedal: true` lets notes ring through rests until the bar ends,
the same key is struck again or the next chord or stack starts on that
track. A written hold still lasts its full length. The pedal is off by
default. Pedal and rotary lists start at the track's first bar in each
section and keep the last setting. In this example the third bar lifts
the pedal for a moving bass.

```yaml
bpm: 88
bars: 4
reverb: 0.24
tracks:
  piano:
    model: grand
    pedal: [true, true, false, true]
    pattern: "D3 A3 F4? A4 E4 A3 F4? . | Bb2 F3 D4? A4 F4 D4 C4? . | G2 - D3 G3 A2 - E3 C#4 | D3 A3 D4 F4 A4? . . ."
    gain: 0.32
    pan: -0.12
  melody:
    instrument: piano
    pattern: ". . A4 - D5! - C5 A4 | F4 - A4 C5 D5 - - . | Bb4 - A4 G4 E4 - A4 C#5 | D5! - - - - - . ."
    gain: 0.46
    pan: 0.15
```
