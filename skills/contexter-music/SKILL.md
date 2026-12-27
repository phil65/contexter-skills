---
name: contexter-music
description: Write and edit music compositions (*.music.yaml) in Contexter — declarative YAML tracks using MusicTheoryJS chord progressions, voice leading, Euclidean rhythms, bracketed subdivisions, ghost notes, a drum kit with toms and cymbals, electric and upright bass, strummed acoustic and electric guitars, trumpet, trombone and horn with brass mutes, synth brass, bowed strings (violin, viola, cello, contrabass, a section; arco, pizzicato, tremolo, spiccato), flute, clarinet, sax and oboe, slides, glides, bends and hammer-ons, noise risers, automation ramps, highpass and lowpass filters, sidechain ducking and drive, synthesized deterministically to stereo WAV and MIDI; render checks loudness and a bar range.
---

# Music compositions (`*.music.yaml`)

A music file is YAML at `/files/<name>.music.yaml`. Contexter parses it with
exact source spans (so active notes and chords highlight live in the editor
during playback), expands chords and Euclidean rhythms via `MusicTheoryJS` and
synthesizes deterministic 48 kHz stereo audio in-process. The user can
download WAV and MIDI (the MIDI file has the notes, tempo and each track's
gain as velocity; no effects, automation or guitar sound).

## Structure

```yaml
title: Example          # a plain name of what the song is for
bpm: 112               # 30..300 (default 120)
key: Am                # Optional: "C", "Am", "F#m", "Bb major", "D minor" (needed for Roman numerals)
beatsPerBar: 4         # 1..12 (default 4)
bars: 4                # 1..64 (default 4; max 300 s total)
swing: 0.12            # 0..0.5 (off-beat eighths, or 16ths at steps >= 3, slightly late)
reverb: 0.25           # 0..1, every track's reverb send (default 0.2)
delay: 0.12            # 0..1, every track's tempo-synced ping-pong delay send (default 0)
delayTime: "3/16"      # the delay's time as a note value: "1/8", "1/4." (dotted), "1/8t" (triplet); default "3/16"
delayFeedback: 0.36    # 0..0.9 (more: more repeats)

tracks:
  pad:
    instrument: pad
    chords: "i - - - | VI - - - | III - - - | VII - - -"
    voiceLeading: true   # smooth minimal-motion voicings (default true)
    voices: 4            # 2..6 (default 4)
    gain: 0.36           # 0..2 (default 0.6)
    pan: -0.15           # -1 (left) .. +1 (right)
    reverb: 0.45

  bass:
    instrument: bass
    steps: 1
    pattern: "A2 - . A2 | F2 - . F2 | C3 - . C3 | G2 - . G2"
    gain: 0.56

  kick:
    instrument: kick
    euclidean: [16, 5]   # [steps, pulses] or [steps, pulses, rotation]
    gain: 0.68

  snare:
    instrument: snare
    pattern: ". . x . | . . x ."
    gain: 0.45

  hat:
    instrument: hat
    pattern: "x [x x] x o | x . x [x o]"
    gain: 0.3

  keys:
    instrument: keys
    pattern: "A4 [C5 E5] . G5 | E5 . [D5 C5] ."
    gain: 0.46
    pan: 0.22
    delay: 0.28
```

## Instruments

- **Percussion**: `kick` (808-style), `snare`, `hat` (`x` closed / `o` open),
  `clap` (flammed), `crash` (long wash), `ride` (`x` ping / `o` bell), `tom`
  (pitched by its note), `rim` (cross-stick), `shaker`
- **Bass**: `bass` (resonant analog bass), `sub` (sine sub-bass), `ebass`
  (electric bass, fingered or picked), `upright` (double bass); the last two
  are plucked strings (below)
- **Harmony & Melody**: `keys` (Rhodes-like electric piano), `pad` (detuned
  stereo pad, slow attack), `lead` (saw with vibrato), `pluck` (plucked
  synth), `arp` (short arpeggiator synth)
- **Guitars** (plucked strings, below): `guitar` (acoustic, `tone: steel`
  or `nylon`), `eguitar` (electric, through an amp's `drive` and a cabinet)
- **Brass** (below): `trumpet`, `trombone`, `horn` (French horn), each
  with `brassMute: open`, `harmon` or `cup`; `brass` (80s synth-brass section)
- **Bowed strings** (below): `violin`, `viola`, `cello`, `contrabass`, and
  `strings` (a section), each with `bowing: arco`, `pizzicato`, `tremolo` or
  `spiccato`
- **Woodwinds** (below): `flute`, `clarinet`, `sax` (alto), `oboe`
- **Effects**: `noise` (white or pink noise for each note's length: risers
  and impacts, below)

Track options: `instrument` (optional if track name matches an instrument),
`gain` (`0`–`2`), `pan` (`-1`–`1`), `octave` (`-3`–`3`), `cutoff` (`100`–`20000`
Hz lowpass filter), `resonance` (`0`–`1`, the filter's peak at the cutoff;
needs `cutoff`), `highpass` (`20`–`20000` Hz: takes out what's below; any
instrument), `drive` (`0`–`1`, saturation: grit and density), `reverb`
(`0`–`1`), `delay` (`0`–`1`), `sidechain` (below), `swing` (`0`–`0.5`),
`steps` (`1`–`8` steps per beat; defaults: `1` for `chords`, `4` for
`euclidean`, `2` for `pattern`), `fromBar` / `toBar` (1-based inclusive bar
range for track entry/exit), `mute` (`true` silences the track), `solo`;
`note` (pitch of a
`euclidean` track). Guitar tracks only: `tone`, `pick`, `palmMute`, `strum`,
`voicing`, `humanize` (below; `pick`, `palmMute` and `humanize` also on
`ebass` and `upright`); `ebass` only: `style`; `noise` only: `color`;
`trumpet`, `trombone`, `horn` only: `brassMute` (below); `violin`, `viola`,
`cello`, `contrabass`, `strings` only: `bowing` (below); `glide` (below) on
`bass`, `sub`, `lead`, `pluck`, `arp`, the brass (not `brass`), the bowed
strings and the woodwinds. On other instruments they're errors.
Unknown keys are ignored without a word (`gian: 0.3` does nothing): spell
them as here.

Limits: 32 tracks, 256 steps per pattern, 64 bars and 300 s per song, 10,000
notes (every strummed string counts; past it the write is refused with "Too
many notes … at track X": fewer bars, steps or voices).

## Drums, basses and noise

```yaml
tracks:
  crash:
    pattern: "X . . . . . . . | . . . . . . . ."   # bar 1 of the drop
    gain: 0.3
  ride:
    pattern: "x x o x x x o x"   # x the ping, o the bell
    gain: 0.25
  toms:
    instrument: tom
    steps: 4
    pattern: ". . . . . . . . D3 D3 B2 B2 G2 G2 E2 E2"   # a fill down the toms
    gain: 0.55
  snare:
    steps: 4
    pattern: ". . x? . x . . x? . x? . . x . x? ."   # ghosts between backbeats
    gain: 0.5
  bass:
    instrument: ebass
    steps: 4
    pattern: "E1 . E2? E1 . . G1 A1 . A1? . B1 . D2 . E2?"
    gain: 0.6
  riser:
    instrument: noise
    pattern: "x - - - - - - - | - - - - - - - -"   # one note, two bars
    highpass: {from: 200, to: 9000, curve: exponential}
    gain: {from: 0.05, to: 0.4, curve: exponential}
```

- **Ghost notes**: a trailing `?` plays a step at about a third of its
  level (`x?`, `o?`, `C3?`, `Am?`), the way `!` accents one. Ghost snares
  between the backbeats make funk and R&B grooves; ghost hats and shaker
  off-beats (`"x x? x x?"`) make a pulse breathe; on a bass or a guitar a
  ghost is also darker. Not both marks on one step (`X?`, `X!` are errors).
- **Cymbals**: a `crash` on the first beat of a drop, a new section or
  after a fill (once, not every bar; gain 0.25–0.35); a `ride` instead of
  hats for a jazzier or a bigger rock chorus (eighths, `o` for the bell on
  the off-beats).
- **Toms** for fills: a note per hit sets the pitch (`x` is A2), high to low
  (`D3 B2 G2 E2`) at the end of a phrase, often into a crash.
- **`rim` and `shaker`** for bossa, folk, Latin and quiet verses: a
  cross-stick instead of the snare (`rim` 0.35–0.45), a sixteenth shaker
  (`shaker` 0.25–0.35) instead of hats.
- **`ebass`** for live-band styles (funk, rock, pop, soul) where `bass` is
  the synth's: `style: finger` (default, round) or `pick` (brighter, for
  rock), `palmMute` for a muted thump, a little `drive` (0.2–0.4) for grit.
  Single notes in `pattern` (no `chords:`), written where they sound: a
  four-string bass's open E is `E1`, its range `E1`–`G3`. A note stops when
  the next starts. **`upright`** for jazz walking lines, bossa and folk
  (shorter notes, more body).
- **`noise`**: risers into a drop (white, a `highpass` sweeping up and
  `gain` rising over the build) and impacts on the drop (`color: pink`, a
  short note, a low `cutoff`, lots of `reverb`).
- **`highpass`** on everything that isn't bass: 150–300 Hz on pads, keys and
  guitars takes the low mud out so the kick and the bass come through
  (`highpass: 200`); sweep it up (`{from: 150, to: 600}`) to thin a pad out
  before a drop.

## Slides, glides, bends and hammer-ons

Notes whose pitch moves, on single notes in `pattern:` (never chords or
stacks, never drums, `keys`, `pad`, `brass` (the synth) or `noise`):

- **`~` after a note slides into the next one** (`C3~ D#3`): legato, no new
  attack, the pitch gliding over 0.06 s (a `trombone`'s slide 0.12 s, a
  bowed string's portamento 0.1 s, a woodwind's slur 0.03 s; or the
  track's `glide`). On `bass`, `sub`, `lead`, `pluck`, `arp`, `trumpet`,
  `trombone`, `horn` (a lip slur, the trombone's slide), the bowed strings,
  the woodwinds and the plucked strings (`guitar`, `eguitar`, `ebass`,
  `upright`: a slide on the fretboard). A `~` on its own is still a
  hold; on a pattern's last note it slides into the first when it loops;
  before a rest it does nothing (a warning).
- **`glide: 0.08`** (seconds, `0`–`1`; `bass`, `sub`, `lead`, `pluck`,
  `arp`, `trumpet`, `trombone`, `horn`, the bowed strings and the
  woodwinds): every note glides in from the one before (portamento), the
  envelope starting over. One note at a time: no `chords:` or stacks.
- **`^2` bends** a note up 2 semitones (`0.5`–`4`, `^1.5` a step and a half)
  over its first third, then holds; **`^2v`** comes back down at its end.
  On the plucked strings and everything that glides; write the bent note long (`E4^2 - - -`).
- **`h` is a hammer-on or pull-off** (`E4 G4h`, `G4 E4h`): the string rings
  on at the new pitch without a new pick, a little quieter. `guitar`,
  `eguitar`, `ebass` and `upright` only.
- Marks combine with `!` and `?` in any order (`A2~!`, `G4!h`). They go on
  notes only: `C^7` stays a major-seventh chord.

When to use what:

- **Acid (TB-303)**: `bass` sixteenths, `~` on a few notes so they slide
  into the next (often up an octave or down a fifth), `!` accents (they
  squelch: a resonant sweep), a `cutoff` sweep with high `resonance`
  (0.6–0.85) and some `drive`.
- **808 slides (trap, drill, UK garage)**: `sub` with long notes and a `~`
  into the next pitch, `glide: 0.1`–`0.2` for a slower swoop, and `drive`
  0.7–0.9: a bare sine has no harmonics, so its slide hides under the drums;
  driven, its harmonics carry the slide (a little more `gain` keeps it as
  loud).
- **Guitar solos**: `eguitar` with `drive`, `^2` (a whole step) and `^1`
  bends on held notes, `^2v` to release, `h` for fast legato runs
  (`C5 D5h`, `E5 D5h C5`), a little `reverb` and `delay`.
- **Bass lines**: `ebass` with `~` into the next note (a slide up to the
  octave) and `h` grace notes (`G1 A1h`).
- **Leads**: `lead` with `glide: 0.05`–`0.12` for a smooth synth line; a
  `^2v` on the last long note.

```yaml
tracks:
  acid:
    instrument: bass
    steps: 4
    pattern: "A1 A2~ C3 A1 . A2! G2~ A2 | A1 C2~ D#2 A1! . A2~ G2 E2~"
    cutoff: {from: 380, to: 3200, curve: exponential}
    resonance: 0.75
    drive: 0.35
    gain: 0.55
  808:
    instrument: sub
    steps: 4
    glide: 0.12
    pattern: "F1 - - - - - F1~ C2 - - - . G#1 - - -"
    drive: 0.85
    gain: 0.65
  solo:
    instrument: eguitar
    steps: 4
    pattern: "A4 C5 D5^2 - - - C5 A4 C5 D5h E5 . D5 C5h A4 . | A4^2v - - - - - - - - - - - - - - ."
    drive: 0.6
    gain: 0.42
  lead:
    glide: 0.09
    pattern: "D5 - F5 A5 - G5 F5 E5 | D5 - - C5 D5 - A4^2v -"
    gain: 0.4
```

## Guitars

Use `guitar`/`eguitar` when the part is played on a guitar: folk,
singer-songwriter, pop ballads, funk rhythm, rock riffs. A `pluck` or `arp`
is a synth (electronic, house, synthwave); `keys` a soft harmonic bed.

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
  the automation below; `x` on an `eguitar` track is the low E (chugs:
  `pattern: "x x x x G2+D3+G3 - x x"` with `palmMute: 0.85`, `steps: 4`).
- **Gains**: `guitar` 0.4–0.6 strummed, 0.5–0.7 picked single notes;
  `eguitar` 0.35–0.5 with drive (drive keeps the level; a second guitar
  panned to the other side, `pan` ±0.25, doubles a riff). Keep a bass and
  a kick under a strummed guitar: on its own a steel one reads about 60%
  mids.

## Brass

`trumpet`, `trombone` and `horn` sound like the real instruments, not a
synth: louder notes are brighter, accents (`!`) bite with a short "blat",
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

## Bowed strings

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

## Woodwinds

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

## Automation, sidechain and drive

`gain`, `pan`, `cutoff`, `highpass`, `resonance`, `drive`, `reverb` and
`delay` can move over the track's window (its `fromBar`..`toBar`, or the
section it's in):

- **A list**, one value per bar, the last one held: `gain: [0.2, 0.3, 0.45, 0.6]`.
- **A ramp** from the window's start over `bars` (default: the whole
  window), then held: `cutoff: {from: 300, to: 8000, bars: 8, curve: exponential}`.
  Use `exponential` for cutoff sweeps and fades (it sounds even), `linear`
  (default) for pan and sends.

```yaml
key: Am
sections:
  build:                       # 8 bars of tension
    bars: 8
    tracks:
      pad:
        chords: "i - - - | VI - - -"
        cutoff: {from: 300, to: 6000, curve: exponential}
        resonance: 0.5
        reverb: {from: 0.3, to: 0.7}
      hat:
        pattern: "x x x x x x x x"
        gain: [0.1, 0.12, 0.15, 0.18, 0.22, 0.26, 0.3, 0.35]
  drop:
    bars: 8
    tracks:
      kick:
        pattern: "x . x . x . x ."
        gain: 0.7
      pad:
        chords: "i - - - | VI - - -"
        cutoff: 9000
        sidechain: {source: kick, amount: 0.6, release: 0.18}
      bass:
        pattern: "A2 A2 . A2 | F2 F2 . F2"
        drive: 0.35
        sidechain: kick
```

- **Build-ups**: ramp a pad's or lead's `cutoff` up (exponential, with some
  `resonance`), raise hats' `gain` bar by bar, open the `reverb` send; then
  cut back to a dry, full drop.
- **Drops**: `sidechain` the pads and the bass from the kick (`amount`
  0.4–0.7, `release` 0.1–0.25 s): they duck on each kick and swell back, the
  pumping of dance music, and the kick cuts through. `sidechain: kick` is
  `amount: 0.5, release: 0.15`. The duck follows the kick's notes, not its
  sound: a kick with `gain: 0` ducks without being heard.
- **Drive** thickens a bass or a lead (0.2–0.5) without raising its peak
  much; with a `cutoff` after it, it stays warm instead of harsh.
- `delayTime` sets the echo's rhythm for the whole song (`"1/8"` busy,
  `"3/16"` the dotted default, `"1/4"` spacious), `delayFeedback` how long
  it repeats.

## Song structure (`fromBar`/`toBar` or `sections:` + `arrangement:`)

- **Track entry/exit** on a single-section file: set `fromBar` and/or `toBar`
  (1-based inclusive, e.g. `fromBar: 3` so drums enter on Bar 3).
- **Multi-section arrangements**: define named blocks under `sections:` (each
  with `bars` (default 4) and `tracks:` — and optional `include: [hat, bass]`
  referencing reusable definitions from top-level `tracks:`) and order or
  repeat them with `arrangement: [intro, drop, outro]` (without it: the order
  written). A section can set its own `key`, `swing`, `reverb` and `delay`.
- **One track, varied per section**: define it once under top-level
  `tracks:` and include it with overrides instead of copying it:
  `- bass: {cutoff: {from: 200, to: 4800}}`. The override's keys replace the
  track's, the rest is the track's own; a `pattern`/`chords`/`euclidean`
  override replaces its notes, `null` removes a key, and switching
  `instrument` drops the guitar keys it doesn't take. A track written inline under a section's
  `tracks:` inherits nothing.

```yaml
bpm: 112
key: Am
tracks:
  hat:
    pattern: "x [x x] x o"
    gain: 0.3
  bass:
    pattern: "A2 . A2 . | F2 . G2 ."
    gain: 0.55
sections:
  intro:
    bars: 2
    tracks:
      pad:
        chords: "i - - - | VI - - -"
        gain: 0.32
  build:
    bars: 4
    include:
      - hat: {gain: [0.15, 0.2, 0.25, 0.3]}
      - bass: {cutoff: {from: 200, to: 4800, curve: exponential}}
  drop:
    bars: 4
    include: [hat, bass]
    tracks:
      pad:
        chords: "i - - - | VI - - - | III - - - | VII - - -"
        gain: 0.38
      kick:
        euclidean: [16, 5]
arrangement: [intro, build, drop, intro]
```

## Using in animations (`.anim.html`)

An animation plays a song with `<audio data-src="theme.music.yaml"
data-start="0" data-gain="0.7"></audio>` (mono there; looped when the cue's
`data-duration` is longer than the song). The tag's attributes: the
`contexter-motion` skill (`references/sfx.md`). A song with an error stops
the animation's `render`, so render the song first.

## Three ways to author a track (pick one per track)

1. **`chords:`** — chord progressions powered by `MusicTheoryJS`:
   - Roman numerals in `key` (`i`, `iv7`, `V9`, `V7sus4`, `iim7b5`, `V7/V`,
     `Imaj7`; figured-bass suffixes like `I6` or `V65` mean inversions) or
     chord symbols (`Am7`, `Fmaj7`, `Cmaj7`, `G7`). Degrees follow the key's
     scale: in a minor key write `VI` and `VII` (F and G in A minor); `bVI`
     and `bVII` lower the scale degree and are for major keys (Ab and Bb in C;
     in A minor `bVII` lowers G to Gb/F#).
   - Supports `.` rest, `-` sustain, `|` barlines, `[...]` subdivisions,
     trailing `!` accent and `?` ghost.
   - `voiceLeading: true` (default) uses `voiceProgression` to avoid jarring
     octave jumps and parallel fifths.
2. **`pattern:`** — step sequencer with bracketed subdivisions:
   - `.` / `_` rest; `-` / `~` tie/sustain previous note (after a rest it
     stays a rest); `|` barline.
   - `x` / `X` hit / accented hit; `o` / `O` open hit (open hi-hat on `hat`,
     the bell on `ride`).
   - Notes (`C4`, `F#3`, `Bb2`), explicit stacks (`A3+C4+E4`), or named
     chords (`Am7`, `Cmaj7`). Trailing `!` accents the step, trailing `?`
     makes it a ghost note (`x?`, `C3?`); on single notes `~` slides into
     the next, `^2` bends, `h` hammers on (above). A token that reads as a
     pitch is one: in a pattern `G7` is the note G7, write `Gdom7` for the
     chord (or put progressions in `chords:`, where `G7` is the chord).
   - `[a b]` or `[a b c]` splits one step evenly into sub-steps (e.g.
     `[C5 E5]` or `[x x]`).
3. **`euclidean: [steps, pulses, rotation?]`** — Bjorklund Euclidean rhythms
   (e.g. `[8, 3]` tresillo, `[16, 5]` bossa clave, `[16, 7, 1]` rotated
   groove). Optional `note: "A2"` sets pitch on melodic instruments.

A pattern loops at its own length (see Time, below): make it a whole number
of bars unless you want a polyrhythm.

## Time, loops and live changes

- **Length of a pattern**: tokens × `1/steps` beats. Make it a whole number of
  bars: in 4/4 that's 4 chords per bar at the `chords` default (`steps: 1`), 8
  tokens per bar for a `pattern` (`steps: 2`), 16 at `steps: 4`. `|` is only
  for reading; it neither pads nor cuts, so `"x x x | x x x"` is a 6-step loop,
  not two bars. A pattern restarts at its track's `fromBar` and at every
  section start.
- **The user may be listening while you edit.** The player keeps playing; each
  write comes in on the next bar line at the same bar (a setting the user can
  turn off), a second or two after you write it, and the user may be looping
  one section. Make changes that work on a bar line: change whole bars, keep
  pattern lengths, add or drop a track or a section rather than rewriting
  everything in one write. A sequence of small writes plays like a live set.
  Your proposals play before the user accepts them.
- **A track used in several sections** takes each section's own `gain`,
  `pan`, `cutoff`, `highpass`, `resonance`, `drive`, sends and `sidechain`
  (each a number or a curve over that section), and its own `mute`/`solo`
  (for that section only). A section without `cutoff` is open when another
  has one.
- **`render` is the whole song from the start** (a mix check and the first
  50 s as audio), not the moment the user is hearing; `render` with
  `bars: "17-24"` checks and plays just those bars (everything before them
  still rings into them).

## Mixing & checking your work

- Keep gains balanced so the master peak stays under 0.9: `pad` 0.25–0.4,
  `hat`/`clap`/`shaker`/`ride` 0.25–0.4, `crash` 0.25–0.35,
  `snare`/`keys`/`arp`/`rim` 0.4–0.55, `tom` 0.5–0.6,
  `bass`/`sub`/`ebass`/`upright` 0.5–0.65, `strings` 0.2–0.35,
  a brass, woodwind or solo string line 0.35–0.5, `kick` 0.6–0.75, `noise` 0.2–0.4.
- Pan complementary parts slightly opposite (`pad: -0.15`, `keys: 0.22`,
  `hat: -0.1`, `arp: 0.25`), keeping `kick`, `snare`, `bass`, and `sub`
  centered (`pan: 0`).
- **Always call `render` after changes**: it synthesizes the full mix
  in-process (zero render-machine cost), returns a waveform + track-lanes PNG
  and `Mix check` (peak/RMS dBFS, loudness in LUFS, the low/mid/high balance,
  `audio_hot`, `audio_silent_gap`), and — when your model supports audio
  input — attaches an ephemeral 24 kHz WAV clip of the first 50 s so you can
  hear balance, groove, and voicings directly (the mix check covers the
  whole song).
- **After changing a part of a long song, render that part**: `bars:
  "33-40"` gives the check, a picture zoomed to those bars and the audio of
  just them, so you hear the build or the drop you edited instead of the
  intro.
- **Loudness**: a full mix of these instruments reads about -16 to -13 LUFS
  (the starter song -15). Louder gains past that mostly trip `audio_hot`: the
  whole song is pulled down to a 0.9 peak and gets little louder. Compare
  sections with `bars`: a drop should read louder than the breakdown before
  it; an intro may be well below. Below about -20 LUFS a whole song is quiet:
  raise the gains.
- **Balance** (energy below 250 Hz / to 4 kHz / above): the starter song
  reads about 69% / 30% / 1% (bass and kick carry most of the energy, hats a
  percent or two). Compare before and after a change rather than chase a
  number: a low share near 85% or more means the low end swamps the rest,
  a high share of 0% a dull top (no hats, or cutoffs too low).
