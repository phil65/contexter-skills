<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Configurable synth

Use `bass` for a ready-made bass line with a resonant accent, `lead` for a
melody with vibrato and `pad` for slow backing chords. Choose
`instrument: synth` to set the wave, detune a stack of voices, time the
attack and release or move a filter with the beat.

Pick one `sound`. Written pitches sound where you put them. These are
useful registers and starting gains for a line. For chords try 0.18–0.28.

| `sound` | Range | Gain | Part |
| --- | --- | --- | --- |
| `saw` (default) | C3–C6 | 0.4 | Bright melody or stabs |
| `square` | C3–C6 | 0.35 | Hollow answering line |
| `triangle` | C2–C6 | 0.45 | Rounded bass or quiet melody |
| `sine` | C2–C6 | 0.45 | Pure tone under another part |
| `pulse` | C3–C6 | 0.35 | Held notes with slowly changing pulse width |
| `supersaw` | C3–C6 | 0.35 | Seven saws, 20 cents either way, for a hook |
| `reese` | E1–C3 | 0.45 | Two saws beating against each other, 17 cents either way |
| `fmbell` | C4–C6 | 0.32 | Metallic notes that die away even when held |
| `fmbass` | E1–C3 | 0.45 | Accented, percussive bass riff |
| `chip` | C3–C6 | 0.3 | Narrow pulse for a quick arpeggio |
| `glass` | C4–C6 | 0.32 | Keys with a long, inharmonic ring |
| `stringmachine` | C3–G5 | 0.3 | Slow ensemble chords, five saws up to 9 cents apart from centre |
| `wobble` | E1–C3 | 0.45 | A bass with a filter that opens on the beat |

Each setting below replaces just that part of the sound. Use one value
per track or change it in a section's `include`.

- `unison` is 1–9 oscillators per note. `spread` is the distance from the
  centre to either edge in cents (0–100). The plain waves and FM sounds
  start with one voice and use 10 cents if you add more.
- `attack` (0–4 s) rises to full level. `decay` (0–8 s) falls to
  `sustain` (0–1), the level held until note-off. `release` (0–4 s)
  fades from there to silence. Zero times still get a few milliseconds
  to avoid clicks. Leave rests at the end for a long release.
- `filterEnv` (0–6 octaves) opens the note's lowpass with the same
  envelope. For a pluck try 4, a short attack, `decay: 0.2` and
  `sustain: 0.15`. The track's `cutoff` and `resonance` still apply.
- Only `sound: wobble` takes `rate`. Give the length of one cycle, from
  `"1/32"` upwards. The default `"1/8"` opens twice a beat. Try `"1/4."`
  for a dotted quarter or `"1/8t"` for triplets. The cycle starts at the
  track window's first beat. Even a note fading into the next section
  follows its tempo. Clear an inherited rate with `rate: null` when
  switching sounds in an override.

The default saw starts with `attack: 0.009`, `decay: 0.28`, `sustain: 0.78`,
`release: 0.14` and `filterEnv: 2`. For a single line, `glide` sets the
slide time in seconds, `~` joins notes without another attack and `^2v`
bends up and back. Leave out `glide` for stacks and `chords`. Use `<` and
`>` on held notes or stacks to swell or fade.

```yaml
bpm: 116
bars: 4
tracks:
  hook:
    instrument: synth
    sound: supersaw
    unison: 5
    spread: 14
    attack: 0.01
    decay: 0.3
    sustain: 0.6
    release: 0.4
    filterEnv: 2
    glide: 0.045
    pattern: ". E4~ A4 - C5 B4 A4 . | . E4 G4 A4~ B4^1v - G4 . | . C5~ E5 - D5 C5 A4 . | B4 - G4 E4~ A4 - - ."
    gain: 0.36
    delay: 0.17
  low:
    instrument: synth
    sound: wobble
    rate: "1/8"
    pattern: "A2 - - . A2 - E2 . | G2 - - . G2 - B2 . | F2 - - . F2 - A2 . | G2 - E2 - A2 - - ."
    gain: 0.44
  kick: {pattern: "x . . x . . x .", gain: 0.5}
  hat: {pattern: ". x . x? . x . o", gain: 0.22}
```
