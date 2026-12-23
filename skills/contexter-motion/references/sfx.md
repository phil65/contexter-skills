# Procedural SFX, Patterns & Audio Inspection (`<audio>`)

Contexter synthesizes sound effects, step patterns and `.music.yaml` songs
deterministically at 48 kHz stereo from `<audio>` tags inside the composition
root — no audio files, no network requests, the same in the editor's
player, `render`'s audio check and exported MP4s. At most 200 cues; one
`<audio>` is one kind (`data-sfx`, `data-pattern` or `data-src`), never with
`src`.

## Single SFX & Repeats (`<audio data-sfx>`)

```html
<div id="root" data-composition-id="main" data-no-timeline data-bpm="120"
     data-duration="6" data-width="1280" data-height="720">
  <div id="intro" class="clip" data-start="0" data-duration="2.5">…</div>
  <div id="cards" class="clip" data-start="intro" data-duration="3.5">…</div>

  <!-- Single cues (id is optional; data-start uses the same grammar as clips) -->
  <audio data-sfx="bed"    data-start="0"           data-gain="0.25"></audio>
  <audio data-sfx="whoosh" data-start="intro - 0.2" data-duration="0.5" data-gain="0.5"></audio>
  <audio data-sfx="boom"   data-start="intro"       data-gain="0.7"></audio>
  <audio data-sfx="tick"   data-start="0.5"         data-repeat="6" data-every="0.25" data-gain="0.35"></audio>
  <audio data-sfx="chime"  data-start="intro + 0.7" data-pitch="G5" data-gain="0.5"></audio>
</div>
```

### Attributes (`data-sfx`)

| Attribute | Required | Meaning |
| --- | --- | --- |
| `data-sfx` | yes | Preset name (the two tables below) |
| `data-start` | yes | Start time: seconds (`0.4`), clip id (`intro`), or `id ± s` (`intro - 0.2`, spaces around `-`). Like clips, a clip id means that clip's **end**. |
| `data-duration` | no | Seconds (`> 0`). Omit for the preset's default (`bed`, `wind` and `rain` fill until the end of the composition). |
| `data-gain` | no | Linear volume `0`–`2` (default `1`). The full mix auto-normalizes down only if peak exceeds `0.9`, so quiet beds stay quiet and stacked impacts never clip. |
| `data-pitch` | no | Base frequency in Hz (`20`–`20000`) or scientific note (`C5`, `E5`, `F#4`, `Bb3`; `A4` = 440 Hz). |
| `data-material` | no | What it's made of. Only on `rustle`, `steps`, `impact`; the values are in the natural sounds' table. |
| `data-density` | no | How much of it: above `0` (sparse) to `1` (as dense as it gets), default `0.5`. Only on `rustle`, `crackle`, `rain`. |
| `data-rate` | no | How often per minute (`5`–`300`). Only on `breath` (breaths) and `heartbeat` (beats). |
| `data-reverse` | no | Boolean attribute (`data-reverse`; `="false"` or `="0"` is off): plays the cue backwards (great on `whoosh` for a pull-in before an impact). |
| `data-repeat` | no | Repeat count (`1`–`128`). Requires `data-every`. |
| `data-every` | with repeat | Seconds (`> 0`) between repeated triggers. |
| `data-timeline-label` | no | Custom label on the editor's SFX timeline lane (all three kinds of cue). |
| `id` | no | Optional; allows other elements to reference this cue. Do **not** set `src`. |

### SFX Presets

| Preset | Character | Default length | Default pitch | Best used for |
| --- | --- | --- | --- | --- |
| `boom` | Sub-bass pitch drop + transient click, soft-clipped | `1.6 s` | `58 Hz` | Hero title landings, major section reveals |
| `hit` | Bright high-passed snap over a low thump | `0.35 s` | `70 Hz` | Hard cuts, big numbers snapping in, stamps |
| `whoosh` | Sweeping low-pass noise swell (`data-reverse` pulls in) | `0.6 s` | `2200 Hz` max cut | Slide transitions, cards flying in/out |
| `rise` | 3-octave upward sweep + rising bright noise | `1.2 s` | `120 Hz` | Build-up leading right into a cut or reveal |
| `tick` | Crisp 30 ms click | `0.03 s` | — | Animated counters, progress ticks, steppers |
| `pop` | Short upward pitch blip | `0.14 s` | `320 Hz` | UI cards, pills, badges, tooltips appearing |
| `click` | Soft mechanical UI click | `0.04 s` | `1400 Hz` | Simulated mouse clicks in UI walkthroughs |
| `typing` | Lightly jittered ticks over `data-duration` | `1.0 s` | — | Code typing, prompt/terminal reveals |
| `pluck` | Decaying tone + octave | `0.9 s` | `880 Hz` | Highlighting a data point, subtle musical accent |
| `chime` | Warm bell-like harmonic tone (1×, 2×, 3×) | `1.2 s` | `E5` (`659 Hz`) | Completions, checkmarks, CTA / closing lockup |
| `bed` | Quiet breathing fifth drone with auto fade-in/out | until end | `55 Hz` (`A1`) | Subtle ambience under 8–30 s explainers |

### Natural sounds (foley, nature)

For a film with a world in it: someone walks, a branch gives way, it rains.
Same attributes as above. Every cue and every repeat comes out a little
different, so a walk doesn't sound like a machine.

| Preset | Character | Default length | `data-pitch` moves | Own attributes | Best used for |
| --- | --- | --- | --- | --- | --- |
| `steps` | **One** footstep, heel and toe | `0.45 s` | the ground's tone (`100 Hz`) | `data-material`: `wood` (default), `stone`, `leaves`, `grass`, `snow` | A walk: `data-repeat` + `data-every` (`0.55` walking, `0.3` running) |
| `impact` | A blow on a body: `metal` rings about 1 s, `wood` knocks, `stone` clacks, `soft` thuds | `1.6 s` | the body's lowest tone (`wood` `260`, `metal` `410`, `stone` `930`, `soft` `72 Hz`) | `data-material`: `wood` (default), `metal`, `stone`, `soft` | Things that land, fall, are knocked on; `soft` for a body on the ground |
| `rustle` | Brushing through foliage, or cloth moving | `0.9 s` | — | `data-material`: `leaves` (default), `cloth`; `data-density` | Bushes, a bird taking off, sleeves and sheets |
| `crackle` | Many tiny brittle cracks, in clumps | `1.0 s` | — | `data-density` | Fire (longer, `0.3`–`0.6`), dry leaves or bark breaking (short, `0.8`–`1`) |
| `creak` | Wood under load, a slow groan of slips | `1.1 s` | the board (`320 Hz`; `180` a heavy beam, `700` a hinge) | — | A branch, a door, floorboards, a ship |
| `wind` | Air with slow gusts, fades in and out | until end | the whole band (`420 Hz`; `250` a dull storm, `800` a thin whistle) | — | A bed outdoors |
| `rain` | Hiss with single drops, fades in and out | until end | — | `data-density`: `0.1` drizzle, `0.5` rain, `1` downpour | A bed; put it under everything |
| `breath` | In (bright) and out (warm), at `data-rate` | `3 s` | the mouth (`700 Hz`; higher for a small animal) | `data-rate`: `20` (default) calm, `100`–`150` panting | A close character, tension, after a run |
| `heartbeat` | Lub-dub, at `data-rate` | `3 s` | the thump (`58 Hz`) | `data-rate`: `70` (default) calm, `120`+ fear | Suspense, a silence before something happens |
| `chirp` | A bird's phrase (whistles, trill, run…), another one every 2–3 s in a long cue | `1.0 s` | the bird's register (`3600 Hz`; `2000` a big bird, `5500` a tiny one) | — | Daylight, calm; stop it when danger comes |

```html
<!-- A walk through the woods, then something falls -->
<audio data-sfx="wind"      data-start="0"   data-gain="0.5"></audio>
<audio data-sfx="chirp"     data-start="0.8" data-duration="6" data-gain="0.2"></audio>
<audio data-sfx="steps"     data-start="1"   data-material="leaves" data-repeat="9" data-every="0.55" data-gain="0.6"></audio>
<audio data-sfx="creak"     data-start="6"   data-gain="0.4"></audio>
<audio data-sfx="impact"    data-start="7.1" data-material="soft" data-gain="0.8"></audio>
<audio data-sfx="heartbeat" data-start="7.6" data-duration="4" data-rate="120" data-gain="0.6"></audio>
```

`crackle`, `rustle` and `chirp` sit high and cut through at a low gain;
`heartbeat` and `impact` in `soft` sit low, and small speakers play little of
them: don't let the story hang on them alone.

## Musical & Drum Patterns (`<audio data-pattern>`)

Instead of writing dozens of `<audio data-sfx>` tags for a groove, bassline,
or chord progression, declare a step pattern at a BPM. Set `data-bpm="120"`
on `#root` so every pattern inherits the same tempo (or set `data-bpm` on
each `<audio>`).

```html
<!-- At 120 BPM with data-steps="2" (eighth notes), 8 steps = 1 bar = 2.0 s.
     With data-duration="8", each 1-bar or 2-bar pattern loops cleanly for 8 s. -->
<audio data-pattern="x . . . x . . ."                   data-instrument="kick"  data-start="0" data-duration="8" data-gain="0.55"></audio>
<audio data-pattern=". . x . . . x ."                   data-instrument="snare" data-start="0" data-duration="8" data-gain="0.4"></audio>
<audio data-pattern="x . x o x . x ."                   data-instrument="hat"   data-start="0" data-duration="8" data-gain="0.3"></audio>
<audio data-pattern="A2 - . . F2 - . . | C3 - . . G2 - . ." data-instrument="bass" data-start="0" data-duration="8" data-gain="0.45"></audio>
<audio data-pattern="A3+C4+E4 - - - | F3+A3+C4 - - -"   data-instrument="pad"   data-start="0" data-duration="8" data-gain="0.3"></audio>
<audio data-pattern="A4 C5 E5 A5" data-steps="4"        data-instrument="keys"  data-start="intro" data-gain="0.5"></audio>
```

### Pattern syntax & attributes

- **`data-instrument`** (required): one of 6 curated, warm-by-default instruments:
  - `kick` (808-style punchy kick), `snare` (crisp snare), `hat` (closed `x` / open `o` hi-hat)
  - `bass` (low-passed sub/triangle bass), `keys` (warm electric piano), `pad` (slow detuned chord pad)
- **`data-pattern`** (required): space-separated steps (up to 128; `|` barlines are ignored for readability):
  - `.` or `_`: rest
  - `-` or `~`: sustain/tie the previous note for one more step (great for `bass` and `pad`)
  - `x` / `X`: hit / accented hit (`1.25×`) using the instrument's default pitch
  - `o` / `O`: open hit (open hi-hat on `hat`)
  - Notes & chords: `C4`, `F#3`, `Bb2`, `A3+C4+E4` (up to 6 notes per chord), optional trailing `!` for accent (`E5!`)
  - Not here (only in `.music.yaml`): chord names (`Am7`), `[a b]` subdivisions
- **`data-bpm`**: `30`–`300` (inherits `#root`'s `data-bpm`, else `120`).
- **`data-steps`**: steps per beat (`1` = quarter, `2` = eighth [default], `3` = triplet, `4` = sixteenth).
- **`data-duration`**: omit to play the pattern **once** (ideal for short arpeggios/stingers); set a longer duration to **loop** the pattern cleanly for that span.
- **`data-start="cta"`** starts at the **end** of clip `cta`, as for clips: a stinger on a clip's arrival takes the clip before it, or seconds.

## Workspace music tracks (`<audio data-src="*.music.yaml">`)

For richer multi-track soundtracks with chord progressions, voice leading,
Euclidean rhythms, stereo reverb/delay, and song sections (`intro` → `drop` →
`outro`), keep the music in its own `.music.yaml` file (see the
`contexter-music` skill) and reference it inside the composition root — just
like `<svg data-src="logo.svg">`:

```html
<audio data-src="theme.music.yaml" data-start="0" data-duration="8" data-gain="0.7"></audio>
```

- `data-src` names a `.music.yaml` file relative to the animation's folder or
  under `/files/` (no URLs); at most 8 songs per animation.
- `data-start` as for clips; the song always plays from its first bar.
  Without `data-duration` it plays its own length (cut at the composition's
  end); a longer `data-duration` loops it, a shorter one cuts it. A loop
  restarts hard and a cut gets only a 12 ms de-click, so make the cue a
  whole number of the song's bars, or fade the song in its own file (an
  `outro` section whose tracks ramp `gain: {from: 0.5, to: 0}`).
- `data-gain` `0`–`2` (default 1); the song keeps its stereo.
- A cut on the beat: a bar of the song is `beatsPerBar × 60 / bpm` s (2 s at
  120 BPM in 4/4); `#root`'s `data-bpm` is for patterns only.
- The song is read when the animation loads: a missing file or one with an
  error is a problem on the `<audio>` tag and `render` refuses the
  animation (the write check doesn't see it). Write and `render` the song
  first.

## Space and shape: pan, rooms, fades, filters, variation

Every cue (`data-sfx`, `data-pattern`, `data-src`) can be placed and shaped:

```html
<div id="root" data-composition-id="main" data-no-timeline data-duration="12"
     data-width="1280" data-height="720" data-room="outdoor" data-reverb="0.2">
  <!-- Footsteps on the left, coming closer, each a little different -->
  <audio data-sfx="steps" data-material="leaves" data-start="1" data-repeat="10" data-every="0.4" data-vary="0.6"
         data-pan="-0.6" data-fade-in="0.8" data-gain="0.5"></audio>
  <!-- A door slam in the next room: muffled, in a small room -->
  <audio data-sfx="impact" data-material="wood" data-start="6" data-cutoff="900" data-room="small" data-reverb="0.5"
         data-pan="0.7" data-gain="0.6"></audio>
  <!-- The song closes as the camera goes inside, then fades -->
  <audio data-src="theme.music.yaml" data-start="0" data-cutoff="12000 600" data-fade-out="2"
         data-gain="0.6"></audio>
</div>
```

| Attribute | Values | Meaning |
| --- | --- | --- |
| `data-pan` | `-1`–`1` | Left to right (`0` centre). A song's pan is a balance. |
| `data-reverb` | `0`–`1` | How much goes to the room's reverb. On the root: the default for every cue. |
| `data-room` | `small`, `room` (default), `hall`, `outdoor` | The reverb's space: a closet or wooden hollow (~0.25 s), a room (~0.55 s), a hall or church (~1.5 s), outside (echoes off trees and walls, little tail). On the root: the default. |
| `data-fade-in`, `data-fade-out` | seconds | Fades over the cue's whole span (all its repeats, a song's whole cue). |
| `data-cutoff` | Hz, or two Hz | A lowpass: muffled, far away, behind a wall, underwater. Two values sweep over the cue (`"8000 400"`: closing; `"400 8000"`: opening up). |
| `data-highpass` | Hz, or two Hz | Takes the lows out: thin, a phone or radio, a small speaker (`"300"`). |
| `data-vary` | `0`–`1` | `data-sfx` only: each hit a little early or late (repeats), louder or softer and higher or lower. `0.4`–`0.7` for footsteps, knocks, drips; `0` (default) for ticks on a beat. |

- **Pan by where things are on screen**: a sound from the left half `-0.3`–`-0.7`, never every cue hard left or right.
- **One room per scene** on the root (`data-room`, `data-reverb="0.15"`–`0.3`), a cue's own room for the odd one out (a voice in a closet). Keep `boom`/`bed` and songs drier (`data-reverb="0"`–`0.1`): reverb muddies lows.
- **Inside vs. outside**: muffle what's outside with `data-cutoff="600"`–`1200`; a sweep (`"8000 600"`) for going in, the reverse for coming out.

## Inspecting audio with `render`

Whenever a composition has `<audio>` cues (SFX, patterns, songs), `render`
(without `at`) synthesizes the full mix in-process and returns:

1. **A waveform PNG** right after the contact sheet: amplitude envelope + RMS
   core, amber dashed vertical lines for every visual `data-beat`, shaded
   silent gaps, and labeled cue bars underneath — use it to check that
   `whoosh`/`boom` cues actually align with visual beats.
2. **`Audio check`** in the text output:
   - Pre-limiter peak dBFS and overall RMS dBFS
   - `audio_hot` warning if stacked cues pushed past the 0.9 ceiling (lower `data-gain`)
   - `audio_collision` warning when 4+ single impacts fire within 0.1 s
   - `audio_silent_gap` warning for long dead stretches (`≥ 2.5 s`)
3. **Direct audio auditioning (when supported)**: on models that accept
   native audio input, `render` also attaches the synthesized 24 kHz WAV
   clip ephemerally during the turn so you can judge balance, pitch, and
   timing by ear (not saved to chat history); not for compositions over
   about 50 s.

## Rules of thumb

- **Less is more**: punctuate key beats instead of firing on every element.
- **Lead cuts slightly**: start a `whoosh` `0.15`–`0.25 s` *before* a transition or beat, and land `hit`/`boom` right on it.
- **Natural sounds in layers**: one bed (`wind` or `rain`, `0.3`–`0.6`), the foley of what's on screen on top (`0.4`–`0.8`), far things quietly (`chirp` `0.15`–`0.3`). Place each step, blow or rustle on the frame where it's seen.
- **Keep gains modest**: `bed`/`pad` at `0.2`–`0.35`, `hat`/`snare`/UI `pop`/`tick` at `0.3`–`0.5`, `kick`/`bass`/`whoosh` at `0.45`–`0.65`, hero `boom`/`hit` at `0.65`–`0.85`.
- **Sync cuts to BPM**: at `120 BPM`, 1 beat = `0.5 s` and 1 bar = `2.0 s` — placing clip `data-start` on `0`, `2`, `4`, `6` locks visual cuts directly onto the groove.
- **Musical staggers**: for 3–4 staggered reveals, use a short `keys` pattern (`C5 E5 G5 C6`) or step `pop`/`chime` pitches up a triad.
- **Repeats that are things, not UI**: steps, knocks and drips with `data-vary`; ticks and beats without.
- **Auditioning hears mono**: `render`'s clip averages both channels; its text lists each cue's pan and room (`boom at 2.7 s (pan -0.5, hall 0.3)`), so check placement there, not by ear.
- **A pan holds for the whole cue**: for something crossing the screen, use several cues (a few steps each) with pans stepping from one side to the other.
