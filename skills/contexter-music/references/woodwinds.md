<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Woodwinds

`flute`, `clarinet`, `sax` and `oboe` play lines: brighter the harder they're
played, `~` slurs two notes (quick, no new tongue), held notes get a late
vibrato (hardly any on a clarinet).

```yaml
tracks:
  flute:
    pattern: "D5 - F5 A5 G5~ F5 E5 - | C6! - Bb5 A5 G5 - - ."
    reverb: 0.35
    gain: 0.45
  clarinet:
    pattern: "D3 F3 A3 D4 F4~ E4 D4 - | C4 Bb3 A3 G3 E3 - - ."
    gain: 0.45
  oboe:
    pattern: "A4 - - Bb4 A4 G4 F4 - | A4~ D5 - C5 Bb4 - - ."
    reverb: 0.3
    gain: 0.4
  sax:
    pattern: "D4 F4 G4! - . A4 C5! A4 | G4~ F4 D4? - A4^2v - - ."
    gain: 0.45
```

- **`flute`** (`C4`–`C7`): pure and airy, a puff of breath at each attack:
  pastoral melodies, bossa nova, runs; soft below `G4`, it shines above `D5`.
- **`clarinet`** (`D3`–`C6`): hollow and dark in the low register (`D3`–`F4`:
  mystery, klezmer, swing), clearer above; the smoothest leaps.
- **`oboe`** (`Bb3`–`G6`): nasal and plaintive: one lonely melody over
  `strings`; it cuts through, so keep it quieter.
- **`sax`** (an alto, `Db3`–`A5`): bright and reedy, scoops into notes,
  growls on `!`: jazz, soul, pop solos; `^2v` bends and `?` ghost notes suit it.
- Leave rests for breath every bar or two. Two of them in thirds or sixths
  (`flute` over `clarinet`, `pan` ±0.2) make a woodwind choir; stacks and
  `chords:` play too.
- **Gains**: 0.35–0.5 for a line; 0.25–0.35 doubling the violins.
