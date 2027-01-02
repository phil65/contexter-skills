---
name: contexter-motion
description: >-
  Write, time and visually check animations (/files/*.anim.html): HTML and
  CSS compositions in HyperFrames' format, animated with anime.js 5 on one
  paused timeline, checked with the `render` tool (contact sheets, frames,
  HyperFrames' check), and 3D films in three.js on a stage: products, boards,
  animals, landscapes, anything. Use when making or changing an animation, a
  motion graphic, a film, an animated title or diagram, a launch film or an
  explainer clip.
---

# Contexter Animations (`/files/*.anim.html`)

One file is one composition: HTML and CSS, timed elements (clips), and one
paused anime.js 5 timeline that the player seeks. The editor plays it, shows
its timeline read from the file, and everything is rendered by seeking, so
**every frame must follow from the time alone**. Write it with the file
tools; there is no HyperFrames CLI in `bash`: `render` runs it for you.

## The file

```html
<!doctype html>
<html>
  <head>
    <script type="application/json" data-options>
      {
        "headline": {"type":"string","title":"Headline","default":"Ship it"},
        "accent": {"type":"string","format":"color","default":"#f97316"}
      }
    </script>
    <meta charset="utf-8" />
    <style>
      html, body { margin: 0; background: #0b1020; }
      #root { position: relative; width: 1280px; height: 720px; overflow: hidden;
              font-family: Inter, sans-serif; color: #f8fafc; }
      #title h1 { color: var(--accent); position: absolute; left: 120px; top: 260px; margin: 0; font-size: 88px; }
    </style>
    <script src="vendor/anime.min.js"></script>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-no-timeline
         data-duration="6" data-width="1280" data-height="720">
      <div id="title" class="clip" data-start="0" data-duration="3" data-track-index="1">
        <h1 id="headline" data-var-text="headline">Ship it</h1>
      </div>
      <div id="cards" class="clip" data-start="title" data-duration="3"
           data-track-index="2" data-beat="cards">…</div>
    </div>
    <script>
      const tl = anime.createTimeline({ autoplay: false });
      tl.add("#headline", { opacity: [0, 1], y: [40, 0], duration: 700, ease: "outExpo" }, 150)
        .add("#headline", { opacity: [1, 0], duration: 350, ease: "inQuad" }, 2500);
      window.__hfAnime = window.__hfAnime || [];
      window.__hfAnime.push(tl);
    </script>
  </body>
</html>
```

## The contract

The write check refuses what it can see in the text (the root, clips and
their times, script sources, URLs, anime.js 3 calls) with line and column;
`render`'s check finds the rest.

1. **The root**: the first element with `data-composition-id`, with
   `data-duration` (seconds, the length), `data-width`, `data-height`, optional
   `data-fps` (30) and `data-no-timeline` (always: our timeline is anime.js,
   registered in `window.__hfAnime`; without it HyperFrames waits for a GSAP
   timeline). Size `#root` in CSS to the same pixels.
2. **Clips**: every timed element has a stable `id`, `class="clip"`,
   `data-start` and `data-duration`. It shows over `[start, start + duration)`:
   land an end state just before its end. Times are absolute seconds, also for
   clips nested in other clips (a nested clip shows only while its parent does).
   No `data-end` (refused): use `data-duration`. `data-timeline-label` names
   the clip's bar in the editor's timeline.
3. **Relative starts**: `data-start="intro + 0.5"` starts half a second after
   `intro` **ends**; `intro - 0.5` half a second before it ends (spaces around
   the sign). A missing id or a cycle is an error here (HyperFrames would
   silently start it at 0). In scripts `clip("title")` is that clip's start in
   ms, `clip("title").end` its end: a tween at `clip("title") + 200` moves with
   the clip.
4. **Lanes and beats**: `data-track-index` is the clip's lane on the timeline
   (clips that never overlap share one; paint order is `z-index`).
   `data-beat="name"` marks a beat at the clip's start; the contact sheet
   looks just after each beat.
5. **Scripts**: inline scripts and `<script src="vendor/anime.min.js">`
   (anime.js 5.0.0, ours) only, and three.js on a stage (15). No GSAP, no
   other libraries, no anime.js 3 (`anime({…})`, `anime.timeline()`: refused).
6. **Nothing from the network**: no `http(s)` in `src`, `href`, CSS `url()`
   or `@import`; pictures as `data:` URLs. No `fetch`, timers, `Date.now()`,
   `requestAnimationFrame` or unseeded `Math.random()`.
7. **Fonts**: any family of Google Fonts by its name (`font-family:
   "Fraunces", serif`), in the editor, `render` and the MP4 alike: no
   `<link>`, no `@import`, no `@font-face`. At most eight weights and styles
   in all and 3 MB; `render` refuses a name nobody has, at its line. Inter
   (400, 700, 900) and JetBrains Mono (400, 700) are always there. Which to
   take: `references/look.md`, "Faces". Fonts of nobody's list (a licensed
   one): `@font-face` with a `data:` URL. A script that makes text in another
   alphabet than the file has: write a letter of it in a comment there.
8. **SVG files** (logos, icons, drawings of the workspace): don't paste
   their markup, name them: `<svg id="logo" data-src="logo.svg"
   class="clip" …></svg>`, empty, relative to the animation (`../brand/
   logo.svg`), from `/files/` or an icon (`/icons/<set>/<name>.svg`). It's
   put in when the composition loads (player, `render`, check alike), so a
   change to the SVG shows in every animation using it. Your attributes win
   over the file's root (`viewBox` and `fill` stay unless you set them).
   The SVG's ids get the wrapper's id as prefix (`#logo--wheel`): animate
   them by that, or by class through the wrapper (`#logo .part`,
   `#logo path`). `render` lists what each SVG brings (ids, classes,
   shapes): no need to read the file first. Draw, morph, stagger its paths
   as any inline SVG (`references/anime.md`, "SVG"). A referenced SVG may
   carry no `<script>`, event handlers or `<foreignObject>`; at most 20
   files and 2 MB of SVG. These are checked when it's put in (`render`
   refuses with them), not on write.
9. **Options**. When the person might want to tune the film, offer 2 to 6
   meaningful controls in one `data-options` script. Keep the whole range
   usable. Each `default` is the current value. For a slider try
   `"pace":{"type":"number","minimum":1.2,"maximum":1.8,"multipleOf":0.1,"default":1.4,"title":"Walking speed","at":"walk"}`.
   `at` is a clip id, a named 3D shot (`"world#chase"`), or a list of them
   (mixed allowed). Omit it for a permanent control. Name shots in
   `stage.shots([{ at, name: "chase", … }])` so controls show only while that
   shot is on screen.
   Also use `boolean`, `integer`, or `string` (free text, `enum` of strings,
   or `format` of `color`, `font` or `image`). Read with `var(--accent)`,
   `data-var-text="headline"`, `data-var-src="photo"`, `stage.options.pace`
   or `window.__hyperframes.getVariables().pace`. Use one `hectic` slider
   for related changes in speed, pauses and camera. Check both ends with
   `render`, which lists values, named shots, and warns about unused controls
   or unknown shot names.
10. **Sound** (optional; `references/sfx.md`), `<audio>` cues inside the
    root, synthesized (no `src`), `data-start` as for clips, `data-gain`
    `0`–`2`, at most 200 cues:
    - a sound effect: `<audio data-sfx="whoosh" data-start="title - 0.2"
      data-gain="0.5"></audio>` (11 UI and film presets, and
      10 natural sounds: `steps`, `impact`, `rustle`, `crackle`, `creak`,
      `wind`, `rain`, `breath`, `heartbeat`, `chirp`; nine places as beds:
      `city`, `crowd`, `cafe`, `ocean`, `stream`, `fire`, `night`,
      `roomtone`, `hum`; and `drip`, `splash`, `bubbles`, `pour`,
      `thunder`. Families take `data-kind`, e.g. `data-sfx="engine"`
      `data-kind="car"` with `data-speed="0.1 0.8 0.3"` (idle 0 to full 1),
      `explosion` (lower `data-pitch` for larger), `ui`, `scifi`, `trailer`,
      `animal`, `people` (`applause` and `cheer` take `data-density`),
      `tool` and `combat`. See the tables for kinds and lengths. Optional
      `data-duration`, `data-repeat` + `data-every`, `data-pitch` in Hz or a
      note like `E5`, `data-reverse`, and by preset `data-material`
      (`impact`: from `wood` to `glass`; or a `data-object` like `bottle`,
      `coin`, `door`, and a `data-action`: `bounce`, `roll`, `scrape`,
      `break`, `rattle`, `settle`; `rain`: on a tin roof `sheet`, a tent
      `canvas`, a window `glass`, or under `leaves`),
      `data-ring` (how long what is struck rings, `1` as usual),
      `data-density`, `data-rate`, `data-layers` (a bed's parts: `city`
      with `horns:0`, `cafe` with `steamer:0`));
    - a 3D stage's footsteps or `stage.hit` contacts use `data-from` in place
      of a start and repeats, e.g. `<audio data-sfx="steps" data-material="stone"
      data-from="street#anna" data-gain="0.5"></audio>` (see `references/stage.md`).
    - a short loop: `<audio data-pattern="x . . . x . . ."
      data-instrument="kick" data-start="0" data-duration="6"></audio>`
      (any music instrument, from `kick` and `bass` to `trumpet`; the
      steps of a `.music.yaml` pattern; `data-bpm` on it or on `#root`,
      `data-steps`);
    - a song: `<audio data-src="theme.music.yaml" data-start="0"
      data-gain="0.7"></audio>` plays a workspace `.music.yaml` or `.music.ts` file (write
      it with the `contexter-music` skill and `render` it first; looped when
      the cue's `data-duration` is longer than the song).
    Any cue can be placed and shaped: `data-pan` (`-1`–`1`, or
    two to move: `"-1 1"`), `data-distance` (metres; `"40 2"` comes closer,
    `"60 3 60"` passes by, with its Doppler shift), `data-reverb` (`0`–`1`) in a `data-room` (`small`, `room`, `hall`, `outdoor`; both
    also on `#root` as defaults), `data-fade-in`/`data-fade-out`,
    `data-cutoff`/`data-highpass` (Hz, or two for a sweep), and on a
    `data-sfx` with repeats `data-vary` (`0`–`1`) so steps or knocks differ.
    Put `data-duck="0.6"` on a song or bed. At equal gains a door lowers it by about 8 dB and a tick by 1 dB.
    Plays in stereo in the editor and the exported MP4; `render` adds a
    waveform PNG and an audio check.
11. **Motion that follows the sound**: `data-react="<sound>"` gives an
    element `--level` (0–1: how loud that sound is now; 1 is its loudest
    moment) and `--beat` (1 on each beat, falling to 0 before the next) on
    every frame; use them in CSS. The sound is a cue's `id`, or a song's file as
    its `data-src` has it; `#track` picks one track of a song:

    ```html
    <div id="ring" class="clip" data-start="0" data-duration="8" data-track-index="1">
      <div class="glow" data-react="theme.music.yaml#kick"></div>
    </div>
    <style>.glow { transform: scale(calc(1 + 0.25 * var(--level))); }</style>
    ```

    Never hand-time tweens to a kick you can name. An anime.js tween on
    `transform` or `opacity` overrides CSS on the same element: tween the
    outer one, react on the inner. More: `references/sfx.md`.
12. **Scenes**: `data-scene="Intro"` on a clip, or on an untimed wrapper around
    a scene's clips, names it; it lasts from its clips' first start to their
    last end. Name them in every piece with more than one: they're markers in
    the editor (`[` and `]` jump), `render` lists them and looks at each,
    `look: "cuts"` shows the changes between them, and `at: "Intro"` one.
    Scenes don't nest; no commas in a name.

    ```html
    <section data-scene="Intro">…clips from 0 to 3 s…</section>
    <section data-scene="Demo">…clips from 3 to 8 s…</section>
    ```

13. **Lottie layers**: a ready-made Lottie animation as a clip, on this
    timeline: `<div id="rocket" class="clip" data-lottie="rocket.lottie.json"
    data-start="2" data-duration="3"></div>`; see "Lottie layers" below.
14. **Film layers**: a 3D film of a house (`.film.yaml`, skill
    `contexter-film`) as a clip, for example over the whole picture with your titles and logo on
    top; see "Film layers" below.
15. **3D stages**: `<div id="world" class="clip" data-stage data-start="0"
    data-duration="20" data-use="lamp: lamp.cad.json; fox: creatures/fox">`
    with one `<script type="module">` in it, which builds a three.js scene and
    says what it looks like at each second: your CAD parts, boards, houses and villages, animals
    that walk where you send them, an app on a phone or laptop with a camera around it, any world made of code. **For a 3D film
    start with `references/stage.md`.**

## Captions

Text synced to a voice, or timed by hand: a clip with `data-captions`, its
words and times as WebVTT in a `<script type="text/vtt">` child, in one of
three looks (`references/captions.md`):

```html
<div id="captions" class="clip" data-captions data-preset="karaoke"
     data-start="0" data-duration="4" data-track-index="9">
  <script type="text/vtt">
0.3 --> 1.6
Welcome <0.8>to <1>Contexter
  </script>
</div>
```

`captions transcribe FILE AUDIO` in `bash` writes them from a recording (costs
credits); the recording itself can't be put into the animation.

## Lottie layers

For a small finished piece somebody drew already: an animated emoji, an
animated icon or logo, a character the user has as a Lottie file. Everything
that carries the message (titles, layout, camera, charts, transitions, the
brand's own logo as an SVG) you write in anime.js: a Lottie can't be
restyled or retimed from inside, and three of them in different styles look
like clip art. One or two in a film, where they mean something.

```html
<style>#party { position: absolute; left: 540px; top: 120px; width: 200px; height: 200px; }</style>
<div id="party" class="clip" data-lottie="/emoji/animated/party-popper.json"
     data-start="title - 0.4" data-duration="2.4" data-track-index="3"
     data-lottie-speed="1.2"></div>
<script>
  // in the timeline: move the layer itself, not what's in it
  tl.add("#party", { scale: [0, 1], duration: 400, ease: "outBack(1.6)" }, 2600);
</script>
```

- **Files**: a `.lottie.json` of the workspace (an imported Lottie `.json` or
  `.lottie` becomes one), relative to the animation or from `/files/`; or one
  of Google's ~880 animated emoji: find it with
  `cat "/emoji/search/party.txt"`, name it as `/emoji/animated/<name>.json`.
  Don't read or paste the JSON (up to 700 KB): `render` says its size, fps
  and frames.
- **Options**: `data-lottie-speed` (`0.05`–`20`), `data-lottie-loop`
  (without it it plays once and holds its last frame), `data-lottie-from` /
  `data-lottie-to` (a part, in the Lottie's frames), `data-lottie-fit`
  (`contain`, `cover`, `fill`). The element is empty and has a size in CSS.
- **Timing**: `render` says how long one pass lasts and when it holds. Fit
  the clip to it, or set the speed; emoji are made to loop (about 1 to 4 s).
- **Notes** from `render` (expressions, effects, fonts it can't draw): look
  at the frame; when the picture is wrong, take another file.
- **Credit**: `render` names who made it when the file says so. The emoji
  are CC BY 4.0: put a small line in the last shot ("Animated emoji: Noto
  Animated Emoji by Google, CC BY 4.0"), or tell the user to put it in the
  description.
- At most 20 layers, 3 MB of files together.

## Film layers

A camera flight through a house as the picture, with titles, an SVG that draws
itself, captions and music over it. The film is a file of its own
(`.film.yaml`, skill `contexter-film`: write and check it there first).

```html
<style>#house { position: absolute; inset: 0; }</style>
<div id="house" class="clip" data-film="villa.film.yaml" data-start="0"
     data-duration="8" data-track-index="0"></div>
<div id="title" class="clip" data-start="0.6" data-duration="4" data-track-index="1">
  <svg id="logo" data-src="logo.svg"></svg><h1>Garden house</h1>
</div>
<audio data-src="garden.music.yaml" data-start="0" data-gain="0.7"></audio>
```

- The element is empty and has a size in CSS; what goes over it comes after
  it in the file. The film starts with the clip: longer than it, it is cut
  off, shorter, it holds its last picture. `render` says which.
- The film's own `say` isn't shown: write the words in the composition. Put
  text where the film is calm, over a soft gradient, not over the thing it is
  about.
- A film that starts in black (`in: 1`) shows black under your title: leave
  `in` and `out` away and fade in the composition, or use them on purpose.
- `render` has the film in **plain colors**, by day, without textures: judge
  the framing and the text by it, not the look. The editor and the MP4 have
  materials and light, and the house's own images: a picture on a wall has
  a stand-in here.
- The MP4 is drawn in the user's browser: only they can start the export.
- The same logo can also be *in* the scene, on a sign or a wall: skill
  `contexter-house`, "Pictures".

## anime.js 5 on a paused timeline

The details and what goes wrong: `references/anime.md`. In short: one
`anime.createTimeline({ autoplay: false })`, every tween added with
`.add(targets, params, positionInMs)` at an absolute position, start values
written in the tween (`opacity: [0, 1]`), finite loops, randomness from
`anime.utils.createSeededRandom(seed)`, then pushed to `window.__hfAnime`.
Positions and durations are **milliseconds**; `data-*` times are seconds.

## Work loop

A new film over about 15 s that tells something (a launch, an explainer, a
recap) starts before step 1: `references/story.md` (the one thing, three
storylines in words, the user picks), its kind in `references/types.md`, then
the look and the spec as numbers (`references/look.md`). A short single-idea
piece or an edit skips that.

1. Plan the beats in seconds before writing: what the viewer reads, when,
   for how long (`references/motion.md`: holds, eases, staggers).
2. Look into `blocks/INDEX.md` for a finished piece that fits a beat: copy it
   instead of building it. Write the file once; the write check answers on
   every write (fix what it names, by line).
3. `render` it: a contact sheet just after each beat and at the end
   (evenly spread without beats) and HyperFrames' `check`: errors with a
   `Fix:` line, and measured craft warnings (`line_unread`,
   `dead_stretch`, `first_frame_empty`, `text_below_floor`, contrast). Fix
   every error, weigh every warning; what is meant that way gets a mark
   (`data-hold` for a still, more in `references/motion.md`, "Review"), not
   a worse film. A sheet drawn by the user's desktop app
   is free but says the check didn't run: render as often as it helps, and
   once with `check: true` when the film stands.
4. Look at the movement: `render` with `look: "cuts"` (five frames around
   every scene change, one row each), then `at: "2-4"` for the hero move (up
   to 12 frames of that stretch on one sheet). `look: "phone"` when it will be
   seen small. `at: "2.4,2.6"` gives up to 4 moments at full size.
5. For a new piece or a timing change, do the review pass
   (`references/motion.md`, "Review"): notes as P0/P1/P2, fix P0 first, then
   render only what changed. Small edits: one `render` with `at` on what you
   changed. Change one tween or one tag with `edit_file`, not the whole file.

## What to read

| For | Read |
| --- | --- |
| A film that tells something: the one thing, storylines, hook, beats, copy | `references/story.md` |
| A launch or feature film, an explainer, numbers and charts, a vertical clip | `references/types.md` |
| A 3D film: the stage, light, camera, creatures and what they carry, characters (`.character.yaml`), houses (`.house.json`), villages (`.scenery.yaml`), screens of phones and laptops, weather; a finished one in `references/ember/`, one with a character in `references/meet/` | `references/stage.md` |
| Finished pieces to copy and change: transitions, moving headlines, numbers and charts, a product at work, diagrams, closing cards | `blocks/INDEX.md` |
| The look: brand, reference, the spec in the file, what is banned by default | `references/look.md` |
| Eases, titles, holds, cuts, transitions and how each is built, common faults, the review pass | `references/motion.md` |
| anime.js 5: the timeline, staggers, masks, camera moves, gradients, `splitText` | `references/anime.md` |
| Captions: the notation, the looks, from a recording | `references/captions.md` |
| Sound: SFX presets, patterns, a `.music.yaml` song, the audio check | `references/sfx.md` |

Built from HyperFrames' `hyperframes` skill and its `format`, `motion`,
`review`, `runtimes`, `story`, `spec`, `look` and type references
(heygen-com/hyperframes, Apache-2.0), rewritten for Contexter's one-file
format and anime.js 5, plus Contexter's procedural SFX synth and captions.
