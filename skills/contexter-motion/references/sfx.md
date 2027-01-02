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
| `data-sfx` | yes | Preset name (the tables below) |
| `data-from` | no | One shot per landing of a figure or per `stage.hit` in a 3D stage, e.g. `street#anna`. Replaces `data-start`, `data-repeat` and `data-every`. No beds, patterns or songs. A `data-react` cannot follow this cue or any cue that ducks for it. See [stage.md](stage.md). |
| `data-start` | unless `data-from` | Start time: seconds (`0.4`), clip id (`intro`), or `id ± s` (`intro - 0.2`, spaces around `-`). Like clips, a clip id means that clip's **end**. |
| `data-duration` | no | Seconds (`> 0`). Omit for the preset's default (`bed`, `wind`, `rain` and the places fill until the end of the composition). |
| `data-gain` | no | Linear volume `0`–`2` (default `1`). The full mix auto-normalizes down only if peak exceeds `0.9`, so quiet beds stay quiet and stacked impacts never clip. |
| `data-pitch` | no | Base frequency in Hz (`20`–`20000`) or scientific note (`C5`, `E5`, `F#4`, `Bb3`; `A4` = 440 Hz). Not on presets with `—` in the tables' pitch column: they have no tone to move. |
| `data-kind` | no | Which sound in a family, e.g. `engine` with `motorbike`. Only on the families below. |
| `data-speed` | no | Only on `engine`. One speed or a path from idle (`0`) to full (`1`). |
| `data-material` | no | What it's made of, or what the rain falls on. Only on `rustle`, `steps`, `impact`, `rain`; the values are in the natural sounds' table. |
| `data-object` | no | Only on `impact`: a named thing instead of a material (`bottle`, `coin`, `door` …). See "Things". |
| `data-action` | no | Only on `impact`: what happens to it (`strike`, `bounce`, `roll`, `scrape`, `break`, `rattle`, `settle`). See "Things". |
| `data-ring` | no | How long the struck body rings: `0.25`–`4` times as long as usual (`1`). `0.5` is damped, `2` loose and bare. Only on `impact` (not `soft`) and on `rain` with a `data-material` other than `ground`. |
| `data-density` | no | How much of it: above `0` (sparse) to `1` (as dense as it gets), default `0.5`. On `rustle`, `crackle`, `rain`, `city`, `crowd`, `cafe`, `stream`, `fire`, `night`, `splash`, `bubbles` and `people` with `applause` or `cheer`. |
| `data-rate` | no | How often per minute (`5`–`300`). Only on `breath` (breaths), `heartbeat` (beats), `ocean` (waves) and `night` (a cricket's chirps). |
| `data-layers` | no | The parts of a bed, each `0` (off) to `2` (twice as loud), default `1`: `"horns:0 traffic:1.5"`. Only on the beds, `wind` and `rain`; their layers are in the table below. |
| `data-reverse` | no | Boolean attribute (`data-reverse`; `="false"` or `="0"` is off): plays the cue backwards (great on `whoosh` for a pull-in before an impact). |
| `data-repeat` | no | Repeat count (`1`–`128`). Requires `data-every`. |
| `data-every` | with repeat | Seconds (`> 0`) between repeated triggers. |
| `data-timeline-label` | no | Custom label on the editor's SFX timeline lane (all three kinds of cue). |
| `id` | no | Optional; allows other elements to reference this cue. Do **not** set `src`. |

Keep `data-sfx` within 2,000 seconds of synthesized sound per cue and
4,000 across the film. Count every repeat that starts before the end,
even if it overlaps another. Each person in `applause` and `cheer` counts
separately (2 to 20 people by density, 11 by default). For a longer crowd
scene, lower `data-density`.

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

### Sound families

Choose a family with `data-sfx` and a sound with `data-kind`. Omit the
kind for the first row. Seconds are the default for one hit. Distance
halves the level with each doubling beyond the last column.

Only `engine` takes `data-speed`. It defaults to `0.5`. Give up to 256
numbers to change speed in straight ramps, equally spaced over each
repeat. Use `data-distance` for motion past the camera. It adds Doppler
independently of the motor's speed.

Of these families only `explosion` takes `data-pitch`. Its pressure wave
starts from a base of 60 Hz. Try 35 for a larger blast or 120 for a smaller one.
For a `trailer` swell before a cut, start one duration early. Its reversed
reverb ends at the cut. Leave `data-reverb` at zero to keep it there.

```html
<audio data-sfx="ui" data-kind="toggle-on" data-start="0"></audio>
<audio data-sfx="scifi" data-kind="power-up" data-start="0.1"></audio>
<audio data-sfx="engine" data-kind="electric" data-start="1.5" data-speed="0.1 0.8 0.3"
       data-pan="-1 1" data-distance="50 3 50"></audio>
<audio data-sfx="trailer" data-kind="swell" data-start="4" data-reverb="0"></audio>
<audio data-sfx="explosion" data-kind="blast" data-pitch="45" data-start="6"></audio>
```

#### `engine`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `car` | 4 | 10 m |
| `truck` | 5 | 20 m |
| `motorbike` | 3 | 15 m |
| `electric` | 4 | 5 m |
| `helicopter` | 6 | 60 m |
| `propeller` | 5 | 40 m |
| `drill` | 1.5 | 5 m |
| `chainsaw` | 3 | 15 m |
| `train` | 6 | 40 m |

#### `explosion`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `blast` | 2 | 60 m |
| `distant` | 4 | 100 m |
| `fireball` | 3 | 60 m |
| `cannon` | 1.6 | 80 m |
| `underwater` | 2.5 | 30 m |
| `debris` | 2 | 10 m |

#### `ui`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `notify` | 0.55 | 2 m |
| `success` | 0.8 | 2 m |
| `error` | 0.42 | 2 m |
| `toggle-on` | 0.12 | 2 m |
| `toggle-off` | 0.14 | 2 m |
| `swipe` | 0.26 | 2 m |
| `shutter` | 0.23 | 2 m |
| `lock` | 0.28 | 2 m |
| `beep` | 0.16 | 2 m |
| `vibrate` | 0.45 | 2 m |

#### `scifi`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `laser` | 0.32 | 10 m |
| `power-up` | 1.6 | 5 m |
| `power-down` | 1.4 | 5 m |
| `teleport` | 1.2 | 10 m |
| `scanner` | 1 | 5 m |
| `shield` | 1.5 | 10 m |
| `glitch` | 0.36 | 2 m |
| `spark` | 0.25 | 5 m |

#### `trailer`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `braam` | 3 | 40 m |
| `riser` | 4 | 20 m |
| `drop` | 2 | 40 m |
| `swell` | 2 | 20 m |
| `pulse` | 0.8 | 20 m |

### Calls, people and actions

Use one `animal` cue for a call (two hoots for `owl`), one `tool` cue
for a gesture (`clock` ticks and tocks once), one `combat` cue per move.
For repeated blows use `data-repeat`, `data-every` and a little
`data-vary`. For `people`, only `applause` and `cheer` take
`data-density`, from a few hands or voices near zero to a full group at 1.

```html
<audio data-sfx="animal" data-kind="horse" data-start="0" data-pan="-0.6"></audio>
<audio data-sfx="tool" data-kind="hammer" data-start="1.5" data-repeat="3" data-every="0.5" data-vary="0.25"></audio>
<audio data-sfx="combat" data-kind="sword-draw" data-start="3"></audio>
<audio data-sfx="people" data-kind="cheer" data-density="0.75" data-start="4"></audio>
```

#### `animal`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `dog` | 0.38 | 10 m |
| `cat` | 1.05 | 3 m |
| `owl` | 1.6 | 25 m |
| `crow` | 0.65 | 20 m |
| `frog` | 0.72 | 5 m |
| `cicada` | 2 | 8 m |
| `bee` | 2 | 1 m |
| `horse` | 1.65 | 20 m |
| `cow` | 2 | 25 m |
| `sheep` | 1.2 | 12 m |
| `wolf` | 3.2 | 60 m |
| `rooster` | 1.95 | 30 m |

#### `people`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `applause` | 3 | 15 m |
| `cheer` | 3.5 | 25 m |
| `clap` | 0.19 | 5 m |
| `snap` | 0.1 | 2 m |
| `whistle` | 0.84 | 15 m |
| `gasp` | 0.48 | 2 m |

#### `tool`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `hammer` | 0.48 | 8 m |
| `saw` | 1.25 | 6 m |
| `scissors` | 0.3 | 2 m |
| `typewriter` | 0.24 | 3 m |
| `clock` | 1 | 2 m |
| `zipper` | 0.6 | 2 m |
| `page` | 0.7 | 2 m |
| `switch` | 0.14 | 2 m |
| `ratchet` | 0.65 | 3 m |
| `spray` | 0.8 | 3 m |
| `knife` | 0.44 | 3 m |
| `sizzle` | 2 | 3 m |
| `kettle` | 2.4 | 8 m |

#### `combat`

| `data-kind` | Seconds | Full level to |
| --- | ---: | ---: |
| `sword-draw` | 1.1 | 6 m |
| `sword-clash` | 1.45 | 15 m |
| `arrow` | 0.64 | 5 m |
| `punch` | 0.36 | 4 m |
| `armor` | 0.7 | 5 m |
| `whip` | 0.5 | 12 m |

### Natural sounds (foley, nature)

For a film with a world in it: someone walks, a branch gives way, it rains.
Same attributes as above. Every cue and every repeat comes out a little
different, so a walk doesn't sound like a machine.

| Preset | Character | Default length | `data-pitch` moves | Own attributes | Best used for |
| --- | --- | --- | --- | --- | --- |
| `steps` | **One** footstep, heel and toe | `0.45 s` | the ground's tone (`100 Hz`) | `data-material`: `wood` (default), `stone`, `leaves`, `grass`, `snow`; on wood and stone `data-shoe`: `soft` (default), `hard` (a leather heel) | On stage use `data-from`. Otherwise `data-repeat` + `data-every` (`0.55` walking, `0.3` running) |
| `impact` | A thing and what happens to it: one blow, or it bounces, rolls, breaks … | `1.6 s` | the thing's main tone (tables below) | `data-material` **or** `data-object`, `data-action`, `data-ring`: see "Things" | Whatever lands, falls, is knocked on, rolls or breaks; `soft` for a body on the ground |
| `rustle` | Brushing through foliage, or cloth moving | `0.9 s` | — | `data-material`: `leaves` (default), `cloth`; `data-density` | Bushes, a bird taking off, sleeves and sheets |
| `crackle` | Many tiny brittle cracks, in clumps | `1.0 s` | — | `data-density` | Fire (longer, `0.3`–`0.6`), dry leaves or bark breaking (short, `0.8`–`1`) |
| `creak` | Wood under load, a slow groan of slips | `1.1 s` | the board (`320 Hz`; `180` a heavy beam, `700` a hinge) | — | A branch, a door, floorboards, a ship |
| `wind` | Air with slow gusts, fades in and out | until end | the whole band (`420 Hz`; `250` a dull storm, `800` a thin whistle) | — | A bed outdoors |
| `rain` | Hiss with single drops, fades in and out | until end | the surface's lowest tone (`sheet` `170 Hz`, `canvas` `130 Hz`, `glass` `1900 Hz`, `leaves` `480 Hz`; a large roof `90`, a small lid `500`); not on `ground` | `data-density`: `0.1` drizzle, `0.5` rain, `1` downpour; `data-material`, what it falls on: `ground` (default), `sheet` (a tin roof), `canvas` (a tent, an awning, an umbrella), `glass` (a window, heard from inside), `leaves` (under a tree); `data-ring` on all but `ground` | A bed; put it under everything |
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

### Things: what it is, what happens to it (`impact`)

Say what is seen: a bottle rolls, a coin settles, a plank is dragged. One
cue is the whole event, all its contacts included (no `data-repeat` for the
bounces of a ball).

**What it is**: a piece of a material, or a named thing (which has its own
material, so never both).

| `data-material` | Sounds like | Tone (`data-pitch`) |
| --- | --- | --- |
| `wood` (default) | a dry knock | `260 Hz` |
| `metal` | a plate, rings about 1 s | `410 Hz` |
| `stone` | a clack and some grit | `930 Hz` |
| `soft` | a thud: a body, a sack | `72 Hz` |
| `glass` | bright and clear, rings a quarter of a second | `1450 Hz` |
| `ceramic` | a clink that stops at once | `1020 Hz` |
| `sheet` | thin metal: a tray, a hood, a sign | `128 Hz` |
| `hollow` | a panel over air: a lid, a wall, a drum of wood | `96 Hz` |
| `plastic` | a short, light tock | `540 Hz` |

| `data-object` | Made of | Tone | | `data-object` | Made of | Tone |
| --- | --- | --- | --- | --- | --- | --- |
| `bottle` | glass | `1180 Hz` | | `plank` | wood | `172 Hz` |
| `glass` (to drink from; its rim rings) | glass | `1060 Hz` | | `crate` | wood | `118 Hz` |
| `cup` | ceramic | `1640 Hz` | | `door` | hollow | `74 Hz` |
| `coin` | metal | `3350 Hz` | | `pipe` | metal | `465 Hz` |
| `key` | metal | `2650 Hz` | | `bell` (rings `3.5 s`) | metal | `520 Hz` |
| `ball` (0.4 s) | soft | `168 Hz` | | | | |

A larger one of its kind is lower: a wine bottle `data-pitch="900"`, a gong
`bell` at `180`. `data-ring` is how long it rings: `0.4` a bottle someone holds,
`2.5` one that hangs free. A strike's default length grows with it.

**What happens to it** (`data-action`); `data-duration` is how long all of it takes:

| `data-action` | What you hear | Default length |
| --- | --- | --- |
| `strike` (default) | one blow, free to ring | `1.6 s` |
| `bounce` | it lands at `data-start` and bounces, each flight shorter; glass and plastic for long, a crate or a door hardly at all. Longer: it falls from higher (3 m at most, then the rest stays quiet) | `1.6 s` |
| `roll` | it rolls, slows down and stops; a `crate`, `plank`, `door`, `key`, `sheet` or `hollow` tumbles from edge to edge | `2.5 s` |
| `scrape` | it's dragged over the ground, once | `1.2 s` |
| `break` | one crack, then the pieces come down. Not for `metal`, `sheet`, `soft`, `coin`, `key`, `pipe`, `bell`, `ball` | `1.8 s` |
| `rattle` | it's shaken: keys, a window in the wind, a door someone pulls at | `1.2 s` |
| `settle` | it wobbles on its rim, faster and faster, and falls flat | `2 s` |

```html
<!-- A bottle falls off the table, rolls away from us and breaks against the wall -->
<audio data-sfx="impact" data-object="bottle" data-action="bounce" data-start="2"   data-duration="0.8" data-gain="0.8"></audio>
<audio data-sfx="impact" data-object="bottle" data-action="roll"   data-start="2.7" data-duration="2"   data-pan="0 0.6" data-distance="2 8" data-gain="0.7"></audio>
<audio data-sfx="impact" data-object="bottle" data-action="break"  data-start="4.7" data-pan="0.6" data-distance="8"></audio>
```

```html
<!-- A coin on a table, then someone at the door -->
<audio data-sfx="impact" data-object="coin" data-action="settle" data-start="1" data-gain="0.5"></audio>
<audio data-sfx="impact" data-object="door" data-start="4" data-repeat="3" data-every="0.28" data-vary="0.4"></audio>
<audio data-sfx="impact" data-object="key"  data-action="rattle" data-start="5.5" data-gain="0.4"></audio>
```

- The first contact is at `data-start`: put it on the frame where the thing lands, and give what you see bounce or roll the same `data-duration`.
- The same thing in several cues comes out a little higher or lower each time (2%); a `data-pitch` on all of them keeps it one thing to the ear.
- A thing that drops, rolls and stops is two cues, as above; let them overlap by a tenth of a second.

### Places, water and thunder

A bed says where a scene is before anything moves, and keeps silence from
sounding like a mistake. It fades in and out, plays to the end of the
composition (or its `data-duration`) and never loops: cars, waves, words and
cups come at their own times.

| Preset | Character | Default length | `data-pitch` moves | Own attributes | Best used for |
| --- | --- | --- | --- | --- | --- |
| `city` | Traffic hum, cars passing, a far horn now and then | until end | — | `data-density`: traffic, `0.1` a side street at night, `1` a main road | Streets, an open window, a skyline |
| `crowd` | Many voices at once, no words | until end | the voices (`150 Hz`; `280` children) | `data-density`: `0.1` a few people, `1` a full hall | Audiences, stations, markets |
| `cafe` | A smaller crowd, cups and spoons, the milk steamer | until end | the voices (`150 Hz`) | `data-density`: how busy | Restaurants, breakfast, an office kitchen |
| `ocean` | Waves that rise, break and run out in foam | until end | the surf (`300 Hz`; `200` heavy, `500` a small beach) | `data-rate`: waves a minute, `7` (default), `5` a long swell, `12` choppy | Beaches, coasts, travel |
| `stream` | Water over stones, a steady babble | until end | the water (`850 Hz`; lower for a river) | `data-density`: a trickle to a torrent | Forests, gardens, calm |
| `fire` | A low roar, crackles and pops | until end | — | `data-density`: embers to a blaze | Fireplaces, camps; `crackle` alone has no roar |
| `night` | Crickets, near ones and a far shimmer, over still air | until end | the crickets (`4300 Hz`) | `data-density`: one cricket to a meadow; `data-rate`: chirps a minute each (`130`; warmer is faster) | Summer nights outdoors |
| `roomtone` | The air of a quiet room | until end | — | — | Indoor scenes with little sound: under everything, instead of dead silence |
| `hum` | Mains hum and a fan | until end | the machine (`100 Hz`; `50` a transformer, `200` a small fan) | — | Offices, servers, fridges, neon, a lab |
| `drip` | One drop into water | `0.5 s` | the plop (`950 Hz`) | — | Caves, taps: `data-repeat` + `data-every` with `data-vary` and a `hall` |
| `splash` | Something falls into water | `1.4 s` | how deep it gulps (`420 Hz`) | `data-density`: `0.1` a pebble, `1` a body | Jumps, throws |
| `bubbles` | Bubbles rising | `1.2 s` | the bubbles (`520 Hz`; higher is smaller) | `data-density`: a few to a boil | Under water, chemistry, a playful reveal |
| `pour` | Liquid filling a glass: the tone rises | `3 s` | the empty glass (`480 Hz`; `250` a jug) | — | Drinks, filling something up |
| `thunder` | A crack that rolls away, or only the roll | `7 s` | the rumble (`55 Hz`) | `data-distance` (metres): up to `10` (or none) it cracks, from `100` it only rumbles | Storms, with `rain` and `wind`; leave it its length |

**Layers** (`data-layers`): what each bed is made of. Turn a part off
(`0`), down (`0.5`) or up (to `2`); the others stay exactly as they were.

| Sound | Layers |
| --- | --- |
| `city` | `engines` (the low rumble of motors), `traffic` (tyres of passing cars), `air` (the town far off), `horns` |
| `crowd` | `voices` (the near talkers), `murmur` (the far ones) |
| `cafe` | `voices`, `murmur`, `cups` (spoons, cups, plates), `steamer` (the milk machine) |
| `ocean` | `swell` (the low surge), `break` (the wave breaking), `foam` (hiss and fizz running out) |
| `stream` | `rush` (the water's body), `spray` (its bright top), `bubbles` (the gurgles) |
| `fire` | `flames` (the low roar and draught), `sizzle`, `crackle`, `pops` (sap and sparks) |
| `night` | `crickets` (each one), `shimmer` (the far ones), `air` (the still night) |
| `roomtone` | `rumble`, `air`, `hiss` |
| `hum` | `hum` (the mains tone), `fan` |
| `rain` | `hiss` (far drops), `roar` (a downpour's body), `drops` (the near ones) |
| `wind` | `push` (the low force), `body`, `whistle` (air past edges in a gust) |

```html
<!-- A quiet side street with no horns; a café where nobody uses the machine -->
<audio data-sfx="city" data-start="0" data-density="0.2" data-layers="horns:0 air:1.4"></audio>
<audio data-sfx="cafe" data-start="0" data-layers="steamer:0 cups:1.5"></audio>
<!-- Mostly the near drops on a window: rain heard from inside -->
<audio data-sfx="rain" data-start="0" data-material="glass" data-layers="hiss:0.3 roar:0"></audio>
<!-- A loose sheet over a large shed -->
<audio data-sfx="rain" data-start="0" data-material="sheet" data-pitch="110" data-ring="2"></audio>
```

```html
<!-- A beach at night, someone throws a stone, a storm comes up -->
<audio data-sfx="ocean"   data-start="0"  data-rate="7" data-gain="0.6"></audio>
<audio data-sfx="night"   data-start="0"  data-duration="12" data-density="0.3" data-gain="0.35" data-pan="0.5"></audio>
<audio data-sfx="splash"  data-start="4"  data-density="0.3" data-gain="0.5" data-pan="-0.3"></audio>
<audio data-sfx="thunder" data-start="12" data-gain="0.8" data-room="outdoor" data-reverb="0.3"></audio>
```

One place at a time: two beds only where a scene has both (a café by the
street: `cafe` at `0.7`, `city` at `0.3` behind a `data-cutoff="700"`), and
cross-fade them with `data-fade-in` / `data-fade-out` when the scene changes.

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
<audio data-pattern="G4 C5 E5 [G5 G5] C6! - - ." data-steps="4" data-instrument="trumpet" data-start="logo" data-gain="0.5"></audio>
```

### Pattern syntax & attributes

- **`data-instrument`** (required): any instrument of the `contexter-music`
  skill. See its Instruments table for the full list. A cue uses the
  instrument's defaults. For track options such as `brassMute`, `tone`,
  `bowing` or `glide`, use a song.
- **`data-pattern`** (required): the steps of a `.music.yaml` `pattern:`
  (up to 256 per cycle; `|` barlines are only for reading):
  - `.` or `_`: rest; `-`: hold the note one more step
  - `x` hits at the instrument's own pitch (`o` an open hat, a ride's bell)
  - notes and stacks (`C4`, `F#3`, `A3+C4+E4`), chord names (`Am7`, `F`)
  - `[a b]` splits a step, `!` accents, `?` a ghost note
  - `C4<` swells, `C4>` fades on brass, woodwinds, bowed strings, `lead` and `pad`
  - slides `C4~ E4`, bends `^2` and hammer-ons on the instruments that
    take them in songs (`lead`, `bass`, guitars, brass); a slide on the
    last step slides into the next loop's first note
  - a cue sounds at most about 2,000 s of notes (each note's length,
    stacked notes each, a brass, string or woodwind note 6 times;
    4,000 for all patterns together): a held 6-note chord over 300 s fits,
    a longer arrangement belongs in a `.music.yaml` song
- **`data-bpm`**: `30`–`300` (inherits `#root`'s `data-bpm`, else `120`).
- **`data-steps`**: steps per beat, `1`–`8` (`1` = quarter, `2` = eighth [default], `3` = triplet, `4` = sixteenth).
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

- `data-src` names a `.music.yaml` or `.music.ts` file relative to the animation's folder or
  under `/files/` (no URLs); at most 8 songs per animation.
- `data-start` as for clips; the song always plays from its first bar.
  Without `data-duration` it plays its own length (cut at the composition's
  end); a longer `data-duration` loops it, a shorter one cuts it. For a seamless
  repeat set `loop: true` in the song. Its notes and echoes ring into
  the first bar, even on the first pass. Otherwise it restarts hard.
  A cut gets a 12 ms de-click, so make the cue a
  whole number of the song's bars, or fade the song in its own file (an
  `outro` section whose tracks ramp `gain: {from: 0.5, to: 0}`).
- `data-gain` `0`–`2` (default 1); the song keeps its stereo.
- At a steady tempo a bar of the song takes `beatsPerBar × 60 / bpm` s (2 s at
  120 BPM in 4/4); `#root`'s `data-bpm` is for patterns only.
- The song is read when the animation loads: a missing file or one with an
  error is a problem on the `<audio>` tag and `render` refuses the
  animation (the write check doesn't see it). Write and `render` the song
  first.

## Space and shape: pan, distance, movement, rooms, fades, filters, variation

Every cue (`data-sfx`, `data-pattern`, `data-src`) can be placed and shaped:

```html
<div id="root" data-composition-id="main" data-no-timeline data-duration="12"
     data-width="1280" data-height="720" data-room="outdoor" data-reverb="0.2">
  <!-- Footsteps from the left, coming closer, each a little different -->
  <audio data-sfx="steps" data-material="leaves" data-start="1" data-repeat="10" data-every="0.4" data-vary="0.6"
         data-pan="-0.7 0" data-distance="15 2" data-gain="0.7"></audio>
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
| `data-pan` | `-1`–`1`, or two | Left to right (`0` centre). Two values move over the cue's whole span (`"-1 1"`: left to right). A song's pan is a balance. |
| `data-distance` | metres `0`–`300`: one, two or three | How far away: quieter, duller, and more of its room for less of itself. Two values move over the span (`"40 2"`: coming closer), three pass by (`"60 3 60"`: the middle one is the closest). Moving bends the pitch (Doppler) by itself. |
| `data-duck` | `0`–`1` | On the cue that gives way. `0.6` cuts its gain by up to 60%, depending on the effect's level relative to this cue's gain. `1` can silence it. |
| `data-duck-for` | cue ids separated by spaces | With `data-duck`, follow only these cues, of any kind. Avoid self-references and cycles. |
| `data-reverb` | `0`–`1` | How much goes to the room's reverb. On the root: the default for every cue. |
| `data-room` | `small`, `room` (default), `hall`, `outdoor` | The reverb's space: a closet or wooden hollow (~0.25 s), a room (~0.55 s), a hall or church (~1.5 s), outside (echoes off trees and walls, little tail). On the root: the default. |
| `data-fade-in`, `data-fade-out` | seconds | Fades over the cue's whole span (all its repeats, a song's whole cue). |
| `data-cutoff` | Hz, or two Hz | A lowpass: muffled, far away, behind a wall, underwater. Two values sweep over the cue (`"8000 400"`: closing; `"400 8000"`: opening up). |
| `data-highpass` | Hz, or two Hz | Takes the lows out: thin, a phone or radio, a small speaker (`"300"`). |
| `data-vary` | `0`–`1` | `data-sfx` only: each hit a little early or late (repeats), louder or softer and higher or lower. `0.4`–`0.7` for footsteps, knocks, drips; `0` (default) for ticks on a beat. |

- **Pan by where things are on screen**: a sound from the left half `-0.3`–`-0.7`, never every cue hard left or right.
- **One room per scene** on the root (`data-room`, `data-reverb="0.15"`–`0.3`), a cue's own room for the odd one out (a voice in a closet). Keep `boom`/`bed` and songs drier (`data-reverb="0"`–`0.1`): reverb muddies lows.
- **Things that move**: see below; `data-pan` for across, `data-distance` for closer and farther.
- **Inside vs. outside**: muffle what's outside with `data-cutoff="600"`–`1200`; a sweep (`"8000 600"`) for going in, the reverse for coming out.

### Make room for a sound

```html
<audio data-src="theme.music.yaml" data-start="0" data-gain="0.5" data-duck="0.6"></audio>
<audio id="door" data-sfx="impact" data-object="door" data-start="2" data-gain="0.4"></audio>
<audio id="boom" data-sfx="boom" data-start="4" data-gain="0.3"></audio>
```

The music dips just before the door and boom and comes back gently.
At equal gains a door cuts about 8 dB, a car 4 dB and a tick only 1 dB.
Scaling all gains together keeps the same dip. A faraway or fading effect
has less pull. The default follows foreground `data-sfx` cues, skipping
beds, songs, patterns and cues that duck. Add `data-duck-for="door boom"`
to the song to keep it steady under all other sounds. A pattern or a
`data-sfx` cue can give way just like the song.

### Things that move: passing by, coming closer, far away

```html
<div id="root" data-composition-id="main" data-no-timeline data-duration="20"
     data-width="1280" data-height="720" data-room="outdoor" data-reverb="0.2">
  <!-- A car passes, left to right, nearest at 3 s (the middle of 0–6 s): its engine and its tyres -->
  <audio data-sfx="engine" data-kind="car" data-speed="0.45 0.7" data-start="0" data-duration="6"
         data-pan="-1 1" data-distance="70 4 70"></audio>
  <audio data-sfx="wind" data-pitch="700" data-start="0" data-duration="6"
         data-pan="-1 1" data-distance="70 4 70"></audio>
  <!-- Someone walks up to us -->
  <audio data-sfx="steps" data-material="stone" data-start="7" data-repeat="9" data-every="0.55" data-vary="0.5"
         data-pan="-0.6 0" data-distance="20 1.5"></audio>
  <!-- A plane overhead: big, so never near -->
  <audio data-sfx="wind" data-pitch="250" data-start="8" data-duration="10"
         data-pan="-0.5 0.5" data-distance="250 60 250"></audio>
  <!-- Music from another room: some way off, and a wall between -->
  <audio data-src="theme.music.yaml" data-start="12" data-distance="6" data-cutoff="800"
         data-room="small" data-reverb="0.5"></audio>
</div>
```

- **The path fills the cue's span** at one speed: all its repeats, a pattern's `data-duration`, a song's whole cue. `"60 3 60"` is nearest in the middle, so start the cue half its length before the moment it's nearest in the picture. Unequal ends move that moment (`"60 3 20"`: at three quarters).
- **Speed is distance over time**, and it's what you hear: walking (1–2 m/s) bends nothing, a car (`"70 4 70"` in 6 s, 23 m/s) falls by a good two semitones as it passes, faster is a race car. An octave up is the most.
- With `data-from`, start with `data-gain="0.5"` for stone steps. The camera sets pan and distance at each landing. Override either with `data-pan` or `data-distance`. Duration and variation apply to each hit, ducking to the whole cue.
- **How far it carries depends on the kind**: `thunder` is at full level up to 100 m; `wind`, `rain`, `ocean` and `city` up to 40 m; `boom`, `impact`, `crowd`, `stream` and `night` 10 m (as `data-object`: `bell` 40 m, `ball` 6 m, `bottle` 5 m, `glass`, `cup`, `coin` and `key` 2 m); `chirp`, `fire`, `splash` and `cafe` 5 m; the families use the distances in their tables above, other presets, patterns and songs 2 m; then half per doubling (a click at 20 m: -20 dB). Set `data-gain` for how loud it is near.
- **Give it a room**: distance only changes how much of the cue's own `data-reverb` you hear; without one it gets quieter and duller, not more spacious.
- **The nearest moment is in time with the picture**; what's far is heard a little late, as outdoors (0.17 s at 60 m). For something seen far off that must hit its frame (a distant bang), one still distance has no delay.
- **Songs**: moving slowly (`"2 30"` in 10 s) sounds like walking away from a stage; fast, it goes out of tune with anything else playing.
- Need the muffling only? `data-cutoff`. Only side to side? `data-pan`. `data-distance` replaces a fade-in for something approaching.

## Motion that follows the sound (`data-react`)

`data-react` on an element of the picture names a sound of the composition;
the element (and its children) get `--level` and `--beat`, 0–1, every frame.

| `data-react` | Follows |
| --- | --- |
| `drums` | the cue with `id="drums"` (a pattern, an SFX or a song) |
| `theme.music.yaml` | the whole song (the file as its `data-src` has it) |
| `theme.music.yaml#kick`, `song#kick` | one track of the song, by file or cue id |

```html
<div id="stage" class="clip" data-start="0" data-duration="8" data-track-index="0">
  <!-- two sounds: the outer one renames its level -->
  <div class="kick" data-react="theme.music.yaml#kick">
    <div class="disc" data-react="theme.music.yaml#lead"></div>
  </div>
</div>
<style>
  .kick { --kick: var(--level); }
  .disc {
    transform: scale(calc(1 + 0.2 * var(--kick)));
    box-shadow: 0 0 calc(80px * var(--level)) #f6b73c;
  }
</style>
```

- `--level` rises at once and falls gently (`pow(var(--level), 2)` is sharper); `--beat` follows the song’s tempo ramps, meter changes and loops, also where nothing plays (always 0 for a `data-sfx`).
- Small amounts read best: 5–25% of scale, a glow, a line's width. One or two
  elements that react, not everything.
- At most 12 different sounds, of at most 3 songs. `render` lists what reacts and warns
  (`react_silent`) when a sound never rises.

## Inspecting audio with `render`

Whenever a composition has `<audio>` cues (SFX, patterns, songs), `render`
(without `at`) synthesizes the full mix in-process and returns:

1. **A waveform PNG** right after the contact sheet: amplitude envelope + RMS
   core, amber dashed vertical lines for every visual `data-beat`, shaded
   silent gaps, a spectrogram (40 Hz to 16 kHz, brighter means louder)
   and labeled cue bars underneath — use it to check that
   `whoosh`/`boom` cues actually align with visual beats.
2. **`Audio check`** in the text output:
   - Pre-limiter peak dBFS, overall RMS dBFS and the loudness in LUFS (as for songs: about
     `-14` is loud online video, `-20` to `-30` a quiet film with room for effects)
   - `audio_hot` warning if stacked cues pushed past the 0.9 ceiling (lower `data-gain`)
   - `audio_true_peak` if peaks between samples cross 0 dBTP. Lower
     `data-gain` on the cues that meet there.
   - `audio_click` for an isolated jump. Fade the cue over the cut.
   - `audio_mono` for strong cancellation. Center low cues and avoid
     layering offset copies. Check the bass loss even with a mono audition.
   - `audio_collision` warning when 4+ single impacts fire within 0.1 s
   - For each cue that ducks, what it follows and the largest cut. For
     `audio_no_duck`, check whether the named sounds overlap and have gain.
   - `audio_masked` warning for a cue nobody hears because the rest covers it at every moment,
     in every band and in both ears: it names the loudest other one there, and how far below it is. Try `data-duck="0.6"` on the louder one for a foreground effect,
     or adjust their gains or timing. Beds, songs and cues over 30 s aren't looked at, and no
     warning doesn't mean it's loud enough, only that something of it can be heard
   - `audio_silent_gap` warning for long dead stretches (`≥ 2.5 s`)
3. **Direct audio auditioning (when supported)**: on models that accept
   native audio input, `render` also attaches the synthesized 24 kHz WAV
   clip ephemerally during the turn so you can judge balance, pitch, and
   timing by ear (not saved to chat history); not for compositions over
   about 50 s.

## Rules of thumb

- **Less is more**: punctuate key beats instead of firing on every element.
- **Lead cuts slightly**: start a `whoosh` `0.15`–`0.25 s` *before* a transition or beat, and land `hit`/`boom` right on it.
- **Natural sounds in layers**: one bed (`wind`, `rain` or a place, `0.3`–`0.6`), the foley of what's on screen on top (`0.4`–`0.8`), far things quietly (`chirp` `0.15`–`0.3`). Place each step, blow or rustle on the frame where it's seen.
- **Keep gains modest**: `bed`/`pad` at `0.2`–`0.35`, `hat`/`snare`/UI `pop`/`tick` at `0.3`–`0.5`, `kick`/`bass`/`whoosh` at `0.45`–`0.65`, hero `boom`/`hit` at `0.65`–`0.85`.
- **Sync cuts to BPM**: at `120 BPM`, 1 beat = `0.5 s` and 1 bar = `2.0 s` — placing clip `data-start` on `0`, `2`, `4`, `6` locks visual cuts directly onto the groove.
- **Musical staggers**: for 3–4 staggered reveals, use a short `keys` pattern (`C5 E5 G5 C6`) or step `pop`/`chime` pitches up a triad.
- **Repeats that are things, not UI**: steps, knocks and drips with `data-vary`; ticks and beats without.
- **Auditioning hears mono**: `render`'s clip averages both channels; its text lists each cue's pan, distance and room (`boom at 2.7 s (pan -1→1, 60→3→60 m, hall 0.3)`), so check the pan there, not by ear.
- **Move it with the picture**: something crossing the screen gets one cue with a `data-pan` sweep as long as the tween that moves it.
