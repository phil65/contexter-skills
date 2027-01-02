<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Bowed strings

`violin`, `viola`, `cello` and `contrabass` are one player each: the bow
swells into a note (about 0.1 s; `!` bites at once), brighter the harder it's
played, and held notes get a wide vibrato. `strings` is a section: slower,
wide, for chords and pads. `bowing` sets how they're played.

```yaml
key: Dm
tracks:
  strings:
    chords: "Dm - - - | Bb - - - | F - - - | C - - -"
    reverb: 0.35
    gain: 0.28
  violin:
    pattern: "A5 - - G5 F5~ E5 D5 - | F5 - D5? E5? F5! - - - | A5~ C6 - A5 G5 - F5 - | E5 - - - - - - ."
    reverb: 0.3
    gain: 0.45
  cello:
    pattern: "D3 - A3 - F3~ E3 D3 - | Bb2 - - D3 F3 - - - | F3 - C3 - A2 - - - | C3 - G3 - E3 - - -"
    gain: 0.45
  plucks:
    instrument: strings
    bowing: pizzicato
    pattern: ". A4 . D5 . A4 . F5 | . Bb4 . D5 . Bb4 . F5 | . A4 . C5 . A4 . F5 | . G4 . C5 . G4 . E5"
    gain: 0.4
  basses:
    instrument: contrabass
    bowing: pizzicato
    steps: 1
    pattern: "D2 . A1 . | Bb1 . F1 . | F1 . C2 . | C2 . G1 ."
    gain: 0.5
```

- **Which one**: `violin` (`G3`–`E7`) for the melody on top; `viola`
  (`C3`–`A5`) for the inner voice, darker, a little nasal; `cello`
  (`C2`–`A5`) for warm melodies in the tenor (`A3`–`D4` sings) and bass
  lines; `contrabass` (`E1`–`G3`, written where it sounds) under the cello,
  often an octave below. `strings` for `chords:`, stacks and unison lines
  anywhere from `C2` to `C7` (low notes sound like cellos, high ones like
  violins). For a jazz walking bass use `upright`.
- **`bowing: arco`** (default) bows. **`pizzicato`** plucks: short, soft,
  playful; bass notes on 1 and 3, off-beat chords, a light accompaniment (a
  plucked note rings about a third of a second at least). **`tremolo`**
  repeats fast strokes (about 12 a second, not in time): suspense, storms,
  a crescendo with `gain: {from: 0.15, to: 0.5}`. **`spiccato`** bounces:
  short strokes for driving eighths and sixteenths (film-score ostinatos),
  however long the note is written. For a tremolo in time, write the notes:
  `[D4 D4 D4 D4]`.
- Switch per section: `include: [{violin: {bowing: tremolo}}]`; at once: two
  tracks.
- **Slurs**: `~` slides the finger (0.1 s), a romantic portamento: once or
  twice a phrase on a leap, not on every note (`glide: 0.03` makes them plain
  slurs, but then every note glides).
- Fast lines sound better on `violin` or with `spiccato` than on `strings`,
  whose swell needs a quarter note.
- **Gains**: solo lines 0.4–0.5 (`lead`'s loudness), `strings` 0.2–0.35 per
  chord (every note of it adds), `pizzicato` and `spiccato` 0.4–0.6; `reverb`
  0.25–0.4 for a hall.
