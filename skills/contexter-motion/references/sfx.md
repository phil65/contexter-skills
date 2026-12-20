# Procedural SFX (`<audio data-sfx>`)

Contexter synthesizes sound effects deterministically at 48 kHz mono directly
from `<audio data-sfx="…">` elements inside the composition root — no audio
files, no network requests, byte-identical between the editor's live player
and exported MP4s.

## Syntax

```html
<div id="root" data-composition-id="main" data-no-timeline
     data-duration="6" data-width="1280" data-height="720">
  <div id="intro" class="clip" data-start="0" data-duration="2.5">…</div>
  <div id="cards" class="clip" data-start="intro" data-duration="3.5">…</div>

  <!-- Sound cues (id is optional; data-start uses the same grammar as clips) -->
  <audio data-sfx="bed"    data-start="0"            data-gain="0.25"></audio>
  <audio data-sfx="whoosh" data-start="intro - 0.2"  data-duration="0.5" data-gain="0.5"></audio>
  <audio data-sfx="boom"   data-start="intro"        data-gain="0.7"></audio>
  <audio data-sfx="pop"    data-start="intro + 0.3"  data-pitch="C5"     data-gain="0.45"></audio>
  <audio data-sfx="pop"    data-start="intro + 0.5"  data-pitch="E5"     data-gain="0.45"></audio>
  <audio data-sfx="chime"  data-start="intro + 0.7"  data-pitch="G5"     data-gain="0.5"></audio>
</div>
```

## Attributes

| Attribute | Required | Meaning |
| --- | --- | --- |
| `data-sfx` | yes | Preset name (table below) |
| `data-start` | yes | Start time: seconds (`0.4`), clip id (`intro`), or `id ± s` (`intro - 0.2`, spaces around `-`). Like clips, a clip id means that clip's **end**. |
| `data-duration` | no | Seconds (`> 0`). Omit for the preset's default (`bed` fills until the end of the composition). |
| `data-gain` | no | Linear volume `0`–`2` (default `1`). The full mix auto-normalizes down only if peak exceeds `0.9`, so quiet beds stay quiet and stacked impacts never clip. |
| `data-pitch` | no | Base frequency in Hz (`20`–`20000`) or scientific note (`C5`, `E5`, `F#4`, `Bb3`; `A4` = 440 Hz). |
| `data-reverse` | no | Boolean attribute (`data-reverse`): plays the cue backwards (great on `whoosh` for a pull-in before an impact). |
| `data-timeline-label` | no | Custom label on the editor's SFX timeline lane (defaults to the preset name). |
| `id` | no | Optional; allows other elements to reference this cue. Do **not** set `src`. |

## Presets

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

## Rules of thumb

- **Less is more**: sound should punctuate the key beats, not fire on every element. A 6 s piece usually wants 3–6 cues; a 15 s piece 8–15 cues.
- **Lead cuts slightly**: start a `whoosh` `0.15`–`0.25 s` *before* a transition or landing, and put `hit` or `boom` right on the landing frame.
- **Keep gains modest**: `bed` at `0.2`–`0.35`, UI `pop`/`tick`/`typing` at `0.35`–`0.55`, `whoosh` at `0.45`–`0.65`, hero `boom`/`hit` at `0.65`–`0.85`.
- **Musical staggers**: when 3–4 items stagger in (`+0.15 s` apart), step `pop`, `pluck`, or `chime` up a triad (`C5`, `E5`, `G5`, `C6`) instead of repeating the same pitch.
- **Respect the mood**: technical/editorial pieces want restrained `tick`, `whoosh`, and low `bed`; playful UI demos suit `pop` and `click`; skip `boom` on delicate explainers.
