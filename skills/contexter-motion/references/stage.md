# The stage: 3D films by code

A stage is a clip with a three.js scene in it. You write the scene as a
function of the second, everything else (titles, music, sounds, cuts,
captions) is the animation around it. Products, animals, landscapes, abstract
things: whatever you can build from shapes, your own CAD parts and boards,
twelve animals that walk where you send them, characters you describe in a few
lines, houses one can go into, whole villages, and what plays on a phone or a
laptop with a camera that travels around it.

For a walk followed by a run, declare `pace` and `hectic` in the film's
`data-options` (see SKILL.md). Use `"at":"world"` for the whole stage, or name
shots and use `"at":"world#chase"` to show a slider only during that shot.
A single slider from 0 to 1 can change the run, pause and camera together.
Use the arrival times for cuts and `data-from="world#anna"` for footsteps.

```js
const { pace, hectic } = stage.options;
const there = anna.go({ at: 0.1, to: [2,0,0], speed: pace });
const run = there + 0.55 - 0.45 * hectic;
anna.go({ at: run, to: [9,0,0], gait: "run", speed: 3.1 + 1.6 * hectic });
stage.shots([{ at: 0, from: t => [anna.where(t).x, 1, 5.4 - hectic],
  look: t => [anna.where(t).x, 0.9, 0] }]);
```

Four finished films to read and to copy from are beside this file: `ember/` (a
lamp comes together, a fox finds it), `anido/` (a ball wakes 3,500 pieces that
become a name, on the song's hits), `deep/` (a small fish, a school, a whale:
animals built from rings and fins, water, no other files) and `meet/` (a woman
walks up to a fox, greets it and sits down: a character from a file). `cp -r
/skills/contexter-motion/references/ember /files/ember` and open `ember.anim.html`.

```html
<style>#world { position: absolute; inset: 0; }</style>
<div id="world" class="clip" data-stage data-start="0" data-duration="8" data-track-index="0"
     data-use="lamp: lamp.cad.json; fox: creatures/fox">
<script type="module">
  const { scene } = stage;
  stage.light("golden", { around: 2 });
  stage.floor({ color: "#c9b79c" });
  const lamp = stage.asset("lamp");
  const fox = stage.creature("fox", { at: [2, 0, 0.3], facing: 270 });
  const there = fox.go({ at: 0.5, to: lamp, gap: 0.1 });
  fox.sniff(lamp, { at: there, until: 6 });
  fox.look([-0.5, 0.25, 0.9], { at: 6 }); // where the camera stands
  stage.shots([
    { at: 0, from: [-1.2, 0.5, 2.4], look: [0.6, 0.2, 0], lens: 35, to: { from: [-0.9, 0.45, 2.1] } },
    { at: 4, from: [-0.5, 0.25, 0.9], look: fox.head, lens: 60, blur: 0.7 },
  ]);
  stage.frame((t) => { lamp.rotation.y = t * 0.2; });
</script>
</div>
<audio data-sfx="steps" data-material="stone" data-from="world#fox" data-gain="0.5"></audio>
```

## Make a film, not a demo

1. **One sentence first**: who wants what, and what happens to them. "A lamp
   lands on a desk, a fox finds it, it lights up, they become friends." Without
   a change there is no film. Then the beats with their seconds, 5 to 8 for 20 s.
2. **One world**: one place, one time of day, three or four colors, one
   material that comes back. Say it in a comment at the top and keep to it.
3. **Build for the camera**: put things of known size beside the hero (a mug,
   books), something close in front and something far behind. An object alone
   on black or in the middle of a plain looks like a test.
4. **Light tells where to look**: the hero is the brightest thing or stands
   against the brightest. A light from behind gives an edge. If all is evenly
   bright, take light away.
5. **Every shot has a reason**: close for what matters, wide for where we are.
   Change size clearly between shots (wide, close, medium), stay on one side of
   the action, cut on a movement or on a beat. Small, slow camera moves; a
   still one is fine. 2 to 4 s a shot.
6. **Acting**: a creature sees first, then moves, then reacts. Give it a
   moment before and after. Look at things with `look`, let it hesitate.
7. **Sound at contact**. Follow a character's or creature's feet with
   `data-from="world#fox"` as above. For each bounce call
   `stage.hit("ball", at, { loud: speed / initialSpeed, where: ball })`
   while planning the motion, outside `stage.frame`. Use seconds from the
   stage start, a fresh name, strength 0–1 (default 1) and a point, thing
   or function of time. Pair it with `<audio data-sfx="impact" data-object="ball"
   data-from="world#ball"></audio>`. One strike per contact. Check counts
   and times with `render`. For other timed effects keep the seconds as
   constants and use `data-start`.
8. **Look and correct**: name each shot with an empty clip (as `ember/` does:
   `<div id="shot-2" class="clip" data-scene="It lands" data-start="6.7"
   data-duration="1.7" data-track-index="2"></div>`): `render` then shows every
   shot, and with `look: "cuts"` every cut. Each movement as a stretch
   (`at: "7-9"`). Ask: do I see at once what it is about? Is
   something cut off, dark, floating, empty? `render` names the seconds that are
   black or very dark. Fix the worst, render that again.

## The script

`<script type="module">` inside the clip, one per stage; it gets `stage` and
`THREE` (three.js, whole). It runs once and builds; `stage.frame((t) => …)`
then sets what moves. Meters, Y up, seconds from the clip's start.

- **The picture follows from `t` alone**, in any order: `x = 2 * t`, never
  `x += 0.1`; no clock, no timers, no state kept from the last frame. `render`
  jumps about and says so when a second doesn't look the same twice.
- `Math.random()` is the same in every run; `stage.dice("seed")` gives your
  own dice (`dice()`, `.between(a, b)`, `.pick(list)`, `.ball()`, `.way()`).
- Make textures with a 2D canvas (`THREE.CanvasTexture`) or name a picture in
  `data-use`. Nothing loads from the network, no `import`.
- Many equal things: `stage.many`, below, not a thousand meshes.
- An error comes back from `render` with its line.

## What there is

| Call | For |
| --- | --- |
| `stage.light(name, options)` | light with shadows, reflections and backdrop: `studio`, `day`, `golden`, `overcast`, `night`, `underwater`, `space`, `dark`. `around`: meters that get shadows (make it fit the scene, else they are coarse), `center`, `from`, `color`, `strength`, `fill`, `haze` (meters), `behind` (a color, `{top, horizon, ground}`, `false`). Answers it: `.key.intensity` |
| `stage.floor({color, size, rough, metal, at, mirror, wet})` | ground without an edge. `mirror` and `wet`: things are seen in it, below |
| `stage.water({size, at, color, waves, swell, wind, clear})`, `stage.mirror(mesh, {mirror, wet})` | a lake, a sea with waves that carry a boat, a wet street of your own, a mirror: below |
| `stage.asset(name, {color})` | a `.cad.json` / `.cad.ts` / `.step` part, a `.circuit.tsx` board (`color`: green, black, white, blue, red), a `.glb` model, in real size. Its parts by name: `lamp.getObjectByName("Dome")`, `board.getObjectByName("D1")` |
| `stage.picture(name)` | an SVG, PNG, JPEG or WebP as a texture; `"#shop"` is an `<svg>` of the page, moving |
| `stage.screen(thing, picture, options)` | a picture that shines on a phone, a laptop, a billboard, and camera views of it: "Screens", below |
| `stage.color("var(--accent, #0a7)")` | a color of the film as three.js has it |
| `stage.creature(name, options)` | an animal, below |
| `stage.character(name, options)` | somebody from a `.character.yaml`, below |
| `stage.house(name, options)` | a house from a `.house.json`, inside and out, below |
| `stage.scenery(name, options)` | a village from a `.scenery.yaml`, from outside, below |
| `stage.shots(list)` | the camera, below. Without it move `stage.camera` yourself |
| `stage.assemble(things, {at, every, seconds, from, turn, how, hide})` | things fly to where they stand now; `from` is relative, a point or `(i) => point`. Answers the second it is done |
| `stage.leds(board, strength, color, "D1")` | a board's LEDs, 0 to 1 |
| `stage.look({…})` or `stage.look((t, shot) => ({…}))` | the finished picture: `exposure` (stops), `contrast`, `saturation`, `tint` with `warm` and `cool`, `bloom`, `vignette`, `grain`, `fade` (1 is black), `tone` (`film`, `clear`, `plain`) |
| `stage.span(t, from, to, ease)` | 0 to 1 between two seconds, eased in and out unless told otherwise (`stage.ease.linear`): don't ease it twice; `stage.pulse(t, from, to, rise)` up and down again |
| `stage.keys([[0, a], [2, b]])` | a function of `t` through keys: numbers, lists, colors |
| `stage.ease` | `linear, in, out, inOut, soft, hard, sine, back, elastic, bounce` |
| `stage.noise(x, y, z)`, `stage.layered(…)` | smooth noise: a hand, wind, hills |
| `stage.block(width, height, depth, round, steps)` | a block with rounded edges: only those catch light |
| `stage.many(…)`, `stage.body(…)`, `stage.song(name)` | a crowd, a swimming or flying thing, the music: below |
| `fox.take(thing, …)`, `anna.take(thing, …)`, `stage.hold(thing, …)` | a thing in a mouth, in a hand, on a head or a back: "Carrying", below |
| `stage.rain()`, `snow`, `mist`, `smoke`, `sparks`, `fireflies`, `dust` | weather and what is in the air, below |
| `stage.halo(lamp, {size, strength})` | the soft glow of the air around a lamp that is seen, below |
| `stage.group(…)`, `stage.shade(thing)` | a group in the scene; everything in it casts and takes shadows |

`data-use="name: file; other: file"` names what a stage shows, relative to the
animation or from `/files/`. Write and check the part or board first, with its
own skill (`contexter-cad`, `contexter-circuit`); a character is a few lines of
YAML, below; houses and villages have their own skills, too (`contexter-house`, `contexter-scenery`).

## The camera

```js
stage.shots([
  { at: 0, from: [3, 1.2, 4], look: [0, 0.5, 0], lens: 35, to: { from: [2.4, 1, 3.4] } },
  { at: 3.5, from: [0.4, 0.3, 0.8], look: lamp, lens: 70, blur: 0.6, focus: fox.head },
  { at: 6, from: [0, 1, 3], look: lamp, orbit: 25, shake: 0.3 },
  { at: 9, hold: "shoulder", path: [[0, 1.6, 7], [1, 1.6, 4], [1, 1.5, 2]], moving: "in", look: anna.head },
]);
```

A shot lasts until the next: that is a cut, and cuts are the normal case. `from`, `look` and `focus` are
points, things, or functions of the second; a thing that moves is followed.
`lens` in mm (24 wide, 50 calm, 85 close and flat), `blur` 0 to 1 (small
things want it), `shake` 0 to 1, `move` seconds when the move ends before the
shot, `roll` degrees.

**Named shots**: give a shot `name: "chase"` (letters, digits, `-`, `_`, starting with
a letter) and tie an option to it with `"at": "world#chase"`. Repeating a name cuts
back and forth with one shared control; a dissolve keeps the outgoing shot's controls
until it finishes. `render` lists named shots with their film times.

```html
<!-- shot-options example -->
<script type="application/json" data-options>
{ "hectic": { "type": "number", "minimum": 0, "maximum": 1, "default": 0.2, "at": "world#chase" } }
</script>
<div id="world" data-stage data-start="0" data-duration="6"><script type="module">
  const { hectic } = stage.options;
  stage.light("day");
  stage.shots([
    { at: 0, name: "walk", from: [0, 1, 5], look: [0, 0.5, 0] },
    { at: 2.5 - 0.5 * hectic, name: "chase", from: [2, 1, 5 - hectic], look: [0, 0.5, 0] },
  ]);
</script></div>
```

**`path`**: points it passes without stopping, instead of `from` and `to.from`. The
shot's seconds are shared out by distance; `{ at: 2, from: [1, 1.6, 4] }` sets one
(seconds of the shot), the same place twice, both with `at`, is a wait. `moving: "in"`,
`"out"` or `true` (both): it is in motion at the cut, no start or landing in the shot.

**`hold`** says who has the camera, and it moves with that weight: breath, steps, the lean
into a start and a stop. Without it the camera weighs nothing: right for products,
graphic and still shots. One or two kinds in a film.
- `shoulder`: we are there with them, a walk, a talk. `rough`: a run, panic, seconds only.
- `steadicam`: gliding along with or around somebody. `dolly`: a calm push in or past.
- `crane`: up, down, over things. `drone`: outside, from above. `car`: from a car.
- `tripod`: stands and turns, hardly to be seen.

It is made for real sizes: a walk is 1.3 m/s, a run 3, and steps come from the ground covered.
With `hold`, `shake` (0 to 2, else 1) is how much of it shows.
`render` notes what is too fast for who holds it, a sharp corner of a path, and somebody who leaves the
picture: name them in `look` or `focus` (`anna.head`), not by a point. Its numbers are tried, take them.

**A dissolve**: `blend: 1.2` on the shot that comes in lays it over the one before
for so many seconds, both go on moving. Only for what a cut can't say: time has
passed, a dream or a memory, another place that belongs to this one. One in a
film, rarely two; best when both pictures have something at the same spot (the
same animal, a round thing). To look at it, `look: "cuts"`: the old shot's empty
clip goes on until the dissolve is over, the new one's sits on another track.

**Another place or time** in one stage: `shot` in `stage.frame((t, shot) => …)` is
the one that is drawn, so both are right while they dissolve. Hide what isn't
there, the light too (each brings its own sky and haze):

```js
const dusk = stage.light("golden"), night = stage.light("night", { center: [300, 0, 0] });
stage.frame((t, shot) => {
  const city = shot.at >= NIGHT; // NIGHT = 8.2, the second its first shot begins
  lake.visible = dusk.visible = !city;
  street.visible = night.visible = city;
});
```

## Water, wet streets, mirrors

What stands or moves there is really seen in it, blurred with its distance from a
rough surface. Never paint reflections, streaks or a second copy upside down.

```js
stage.floor({ color: "#33363c", rough: 0.85, wet: 0.6 }); // a street after rain: 0.3 damp, 0.6 puddles, 1 under water
stage.floor({ color: "#e9e6e0", mirror: 0.25 }); // a polished floor; 1 is a mirror, rough: 0.3 blurs it
const lake = stage.water({ size: 200, color: "#10262e", waves: 0.1 }); // 0 still, 0.1 calm, 0.4 wind
lake.ring([0, 0, -0.3], { at: 5.3, strength: 0.5 }); // a nose, a leaf, a drop touches it
stage.mirror(table); // a flat mesh of your own, or a box's top; also { wet: 0.5 }, { mirror: 0.9 } on a wall
```

- **It needs something to show**: a low camera (0.3 to 1 m over it), and bright or
  colored things behind: sky, windows, lamps, the hero. From above it is dark.
- At night the reflections light the picture: lamps and signs as `MeshBasicMaterial`
  with a color over 1 (`new THREE.Color("#ffb765").multiplyScalar(8)`), a `PointLight` beside.
- `stage.water({ mesh })` makes your own flat mesh water: a pond's outline
  (`THREE.ShapeGeometry`), a trough. `clear: 0.6` shows what lies in it. `lake.thing` is the mesh.
- `waves` only move what is mirrored, the surface stays flat: right for ponds, lakes and harbors.

**A sea** has waves that stand up, with crests that break into foam:

```js
const sea = stage.water({ swell: 1.4 }); // meters from trough to crest: 0.4 a breeze, 1.5 rough, 3 a storm
sea.float(boat); // rides them: lifted and tilted; its y = 0 is its waterline
stage.frame((t) => boat.position.set(t * 0.8, 0, -4)); // move it as if the water were flat
stage.shots([{ at: 0, from: (t) => [2, sea.height(2, 7, t) + 1, 7], look: boat, lens: 30 }]);
```

- `sea.height(x, z, t)` and `sea.up(x, z, t)` (the way straight up from it) are for all else: a
  buoy, a gull, a camera on a boat. A fixed camera low over it is swallowed by a crest; `render` says so.
- Best from low, 0.5 to 2 m over the water, with something to compare: a boat, a rock, a
  lighthouse. `wind` says where the waves go, `swell: { high: 1, long: 40 }` makes them long and smooth (an old swell, no
  foam). It is 300 m wide without `size`: give it `haze` (`stage.light("day", { haze: 200 })`), and the horizon is soft.
- A hull is closed: water stands inside one whose deck is below the waves. No spray, no wake, no surf on
  a beach. **When not**: a small, calm or indoor water, or one that is only background: `waves` costs less.
- Each surface at another height or angle draws the scene once more: at most
  three in a picture, one is normal.

## Screens: a phone, a laptop, any surface

An app in perspective with a camera that travels around it and goes close to a button. Three finished
ones are blocks (`blocks/INDEX.md`, "Devices in 3D"): start from the nearest.

```html
<div id="world" class="clip" data-stage data-start="0" data-duration="6" data-track-index="0"
     data-use="laptop: devices/laptop">
<svg id="shop" data-screen viewBox="0 0 1280 800">… <g id="pay">…</g></svg>
<script type="module">
  stage.light("studio", { around: 4 });
  stage.floor({ mirror: 0.12, rough: 0.12 });
  const laptop = stage.asset("laptop");
  laptop.scale.setScalar(10); // real size is 0.32 m
  const shop = stage.screen(laptop, "#shop");
  const all = shop.view({ turn: 14, height: 6 });
  stage.shots([
    { at: 0, from: [3, 2.4, 6], look: [0, 0.8, 0], to: all },
    { at: 3, ...all, to: shop.view({ on: "#pay", zoom: 3, turn: -18 }) },
  ]);
</script></div>
<script>
  const tl = anime.createTimeline({ autoplay: false });
  tl.add("#pay", { translateY: [0, 8, 0], duration: 360 }, 4600); // moved as anything on the page
  (window.__hfAnime ??= []).push(tl);
</script>
```

- **What is on it** is an `<svg data-screen>` with a `viewBox`, in the stage or elsewhere in the page (or a file,
  `data-src="shop.svg"`: its ids are then `#shop--pay`). It isn't seen in the page itself. anime.js, CSS animations and
  `<animate>` move it (these two from the start of the clip the svg is in), the page's fonts, `var(--accent)` and CSS count, but no
  rule that names a tag above it (`body .label`; `#shop .label` does). A picture that stands still can also come from
  `data-use`: `stage.screen(laptop, "shop")`. No HTML and no video.
- **Move with `translateX` and `translateY`**: anime.js takes `x` and `y` of a `<text>` or `<rect>` as its attributes, and the thing
  jumps. On a `<g>` nothing goes wrong. What scales or turns does so around the SVG's corner, unless its CSS says
  `transform-box: fill-box; transform-origin: center`.
- `devices/laptop` (1280 × 800, its `lid` turns: `getObjectByName("lid").rotation.x`, `Math.PI / 2` is shut) and
  `devices/phone` (390 × 844), without a brand, standing on the ground and facing +z. **Any other**: `stage.screen` takes any mesh, CAD part
  or model: the part that is called `screen`, else a mesh's largest side (`facing: [0, 1, 0]` says which). A sheet without a
  frame is a `THREE.PlaneGeometry`: also what hangs on a wall or before a television.
- `view({ on, zoom, turn, height, lens })` is `from` and `look` of a shot: `zoom` 1 shows the whole screen, 2 is twice as close, `turn` and
  `height` are degrees the camera stands to the right and above. It follows a thing that moves.
  `point("#pay")` is just the place, for `focus`, a light or a hand.
- Colors stay as drawn, whatever `stage.look` and the light do. `gloss` (0.5) is how much glass shows its surroundings at a flat angle,
  `fit: "cover"` cuts off what has other proportions.
- **Good ones**: 10 to 25° of `turn`, more only on the way; one thing happens on the screen when the camera has arrived, not
  before; text large enough to read in the wide shot, few words; a ground in one color of the brand. Two or three moves in 8 s,
  the camera rests between them.

## Many of a kind, and what swims and flies

```js
const fish = stage.body({
  rings: [[0.1, 0.01, 0.01], [0.04, 0.03, 0.05], [-0.06, 0.01, 0.02]], // [z, width, height, y], nose first
  color: ["#22506b", "#7fb2c4", "#e8efe9"], // back to belly
  fins: [{ points: [[-0.05, 0], [-0.1, 0.03], [-0.1, -0.03]] }], // [z, outward]; turn: 90, both: true for a pair
  eyes: { at: [0.012, 0.005, 0.07], size: 0.008 },
});
const way = (t) => new THREE.Vector3(Math.sin(t * 0.4) * 2, 1, Math.cos(t * 0.4) * 2);
stage.many(300, fish, null, (one, i, t) => {
  const s = t - i * 0.004; // each a little later on the same way
  one.at.copy(way(s)).add(offsets[i]);
  one.face(way(s + 0.05).sub(way(s)));
  one.beat = t * 3 + i * 0.37; // times its tail went there and back
}, { move: stage.moves.swim({ bend: 0.15 }) });
```

- `stage.many(count, shape, material, place, {move, color, steps})`: `place` says
  for each second where each one is: `one.at`, `one.face(way, up)` or `one.turn`,
  `one.size.setScalar(2)`. Any geometry; `null` is a paper-like material. It runs in turn
  with `stage.frame`: write it after what it follows.
- **From one formation to the next**: a function `(one, i, t)` for each, then
  `field(one, i, t); one.to(x, () => sphere(one, i, t))` with `x` from 0 to 1, a
  little later for each `i` (`anido/`).
- `stage.moves`: `swim({bend, waves})` side to side (fish, eel, snake),
  `whale({bend, waves})` up and down, `flap({angle, late, from})` wings and
  side fins, `pulse({squeeze, late})` a jellyfish with its bell up. A list
  does several; your own is `(v, beat, box) => { v.y += … }`. One big animal is
  `many(1, …)`. Big ones beat slowly: a small fish 3 to 5 times a second, a whale once in 4 s.
- Keep a crowd together by one way for all plus an offset each; let it part
  around something by pushing away what is near it.

## Music

`data-use="song: tune.music.yaml"`, the file an `<audio data-src>` plays: `const
song = stage.song("song")`. `song.notes("kick")` are its notes (`at`, `until`,
`pitch`, `loud`) in the stage's seconds, `song.level("kick", t, fade)` is 1 on a
hit and dies away, `song.beat` and `song.bar` are the first beat and bar lengths in
seconds. For changing tempos and meters use `song.beats` and `song.bars`,
arrays of stage seconds from the first downbeat through the end.
The second bar starts at `song.bars[1]`. Take hits from there
instead of typing seconds: the film follows when the song changes. Write the
file in both places the same way. Where several `<audio>` play it, the stage has
the one that is on when the stage begins (until its `data-duration`), else the next.

## Creatures

`alpaca, bull, cow, deer, donkey, fox, horse, husky, shiba, stag, white-horse,
wolf`, as `data-use="fox: creatures/fox"`. Tell it what to do while the
script runs, not in `frame`; feet, balance, ears and tail follow by themselves.

```js
const fox = stage.creature("fox", { size: 0.4, at: [3, 0, 0], facing: 270, colors: { Main: "#bd6534" } });
const there = fox.go({ at: 1, to: lamp, via: [[1.5, 0, 0.4]], gap: 0.05 }); // the second it arrives
fox.look(bird, { at: 0.2, until: 1 });
fox.sniff(lamp, { at: there, until: there + 1.5 });
const landed = fox.startle({ at: there + 1.5, from: lamp });
fox.sit({ at: landed + 1 });
```

- `size` is the shoulder's height in meters (without it, the animal's own),
  `facing` degrees (0 looks along +z, 90 along +x) or a point; `fox.materials`
  names the colors.
- `go` walks; `gait: "trot"` or `"gallop"` (give them room: a gallop is several
  meters a second), `speed` in m/s, `facing` for the end. `turn({at, to})`.
- Chain by the seconds they answer, never by guessing.
- It goes to where `to` is at that second. What moves needs its `stage.frame`
  written before the `go`, else an error says how far off it is.
- `play("eat", {at, until})` plays a clip: `idle, idle2, eat, headlow, jump,
  leap, flinch-left, flinch-right`. `feel("ears", -1, {at, until})`: `ears` and
  `tail` (-1 to 1), `crouch`, `sit`, `sniff` (0 to 1).
- `fox.head` for `look` and `focus` of a shot; `fox.thing` to put something on it.
- `fox.ground = (x, z) => height` on hills. No eyelids, so no blinking. Fish,
  birds, insects: `stage.body` and `stage.many`, above.

## Characters

Somebody is a small file beside the film, `data-use="anna: anna.character.yaml"`.
The same text is always the same character; everything in it is optional (`{}` is
the average character, `seed: 7` alone is somebody else):

```yaml
name: Anna
body: { build: woman, height: 1.68, waist: 0.74 } # meters; build: person, woman, man
face: { nose: { width: -0.5 }, eyes: { color: "#5b7f95" } } # -3 to 3, 0 is the average
skin: { color: "#d9a07e" }
hair: { style: bob, color: "#5a3825" } # bald, buzz, crop, side, bob, long, bun, ponytail, curls
wear: # from the inside out; shirt, sweater, jacket / trousers, skirt / shoes, boots, sandals
  - { kind: shirt, sleeves: 0.35, color: "#c8553d" }
  - { kind: trousers, color: "#2f3e55" }
  - { kind: shoes, color: "#e8e4da" }
manner: calm # how they move: calm, lively, tired, proud
```

More measures (`chest`, `hip`, `shoulders`, `inseam`, …), `style: { head: 1.4,
eyes: 1.5 }` for other proportions. `look: puppet` makes a simple round figure of the
same lines, large head and small body: for cartoon-like films and many small figures.
`look: blocks.figure.ts` has them drawn by a program beside the file, a style of its own for a
whole cast (skill contexter-character). Everything below works for all of them, also in one film. Colors are `"#rrggbb"` in quotes. No children,
beards, glasses, hats or patterns yet. What is wrong with the file comes back
with the film's `render`, in words that say what to write instead.

Who somebody is stands in the file; what they do and feel, in the script, while
it runs and not in `frame`. Breath, blinks, glances and balance come by themselves.

```js
const anna = stage.character("anna", { at: [-3, 0, 1.4], facing: 100 });
fox.look(anna.head, { at: 0 });
anna.look(fox.head, { at: 0.4 });
const there = anna.go({ at: 0.8, to: [0.85, 0, 0.05], via: [[-0.4, 0, 0.9]], facing: fox.thing });
anna.feel("happy", 0.8, { at: there - 0.5 });
const waved = anna.gesture("wave", { at: there }); // the second it is over
const said = anna.say("Hello, little one.", { at: waved - 0.8 }); // the second it is said
anna.sit({ at: said + 0.2, on: { at: [0.4, 0.42, 0], facing: 85 } }); // the middle of the stone's top
```

- Options: `at`, `facing` (degrees or a point), `manner`, `seed` (two of one file
  blink apart anyway), `idle: false` for somebody quite still, `shading`:
  `"faceted"` for triangles that show, as on the animals, `"toon"` for flat paint
  with one hard shade and an ink line (`ink`: its width in pixels, 2 without). A
  toon needs a lamp (`stage.light`), and reads best on a puppet or a figure drawn
  by a program: a natural face loses its nose and gets small stains.
- `go({at, to, via, gap, gait, speed, seconds, turn, facing})` answers the second they
  are there; `gait`: `stroll`, `walk`, `hurry`, `jog` (3 m/s), `run` (4.7), `sprint`
  (7, and some 20 m to get up to it and stop again; on a shorter way as fast as
  it gets). Runners lean into a bend and are slower where it is tight; slower
  than 1.5 m/s nobody runs, they walk. At a place they stop on it,
  before a thing 0.7 m away (`gap`). A walk begins with a shift of weight and
  brakes over its last steps, so 4 m take about 4.8 s: `seconds: 6` in place of
  `speed` makes a way take just that long, a turn towards it included (an error
  names the nearest seconds a gait can keep). To a place up to half a meter behind
  or beside them they step back or aside and go on facing what they faced;
  `turn: false` does so however far it is (somebody backing off), `turn: true`
  turns them for a short way too. `turn({at, to})`: degrees or a place.
- A thing they go to, turn to or face (`go`'s `to` and `facing`, `turn`'s `to`)
  is where it is at that second by what was told before that line: tell what
  moves it first (its own orders, a `stage.frame`), else an error says how far
  off it is.
- `look(where, {at, until})`: a point, a thing, `fox.head`, `ben.head`, or a
  direction `{ facing: 90, up: 10 }`; `null` lets go. Eyes first, then the head,
  then the chest. What it follows may be told later in the script.
- `sit({at, until, height})` sits on a seat of that height right behind them:
  build it there (`anna.where(there)` and `anna.facing(there)` say where they
  stand and face at a second, as soon as they are told). Or `on: {at, facing}`,
  a seat they stand before. `stand({at})` gets up. A puppet has short legs: on a seat
  of usual height they hang, and its knees are only some 0.2 m before `on.at`. Put
  that about 0.15 m behind the seat's front edge, else its legs are inside the seat.
- `feel(name, 0 to 1, {at, until})`: `happy, laughing, sad, angry, afraid,
  surprised, disgusted, tired, thinking, asleep`; several add up, `calm({at})`
  ends them. `face("jaw_drop", 0.5, {at, until})` is one shape of the face.
- `gesture(name, {at, hand})`: `wave, nod, no, shrug, clap, stop`. `point(where, {at,
  until, hand})` with a straight arm, `reach(where, …)` puts a hand there.
  `pose(name, {at, until})`: `stand, arms-up, squat, sit, stride, twist`.
- A gesture of their own, as data instead of a name: `anna.gesture({ seconds: 2,
  keys: [{ at: 0.2, reach: { right: { at: [-0.2, 0.17, 0.36], fingers: [0, 1, 0],
  palm: [0, 0, 1] } }, hands: { right: "open" }, ease: "out" }, { at: 0.8, … }] },
  { at: 3 })`. Each key is a moment, `at` a share of the gesture's time. `reach`
  puts the middle of a hand so many meters to their left, up and forward of the
  chest (`from`: another joint, as `"right_eye"`, `"hips"`, `"left_hand"`);
  `fingers` and `palm` say where they face. `hands`: `open, wide, relaxed, fist,
  grip, point, peace, thumb-up`. `ease`: `smooth, linear, in, out, hold, past,
  wind`. An error says what is wrong with one and what to write instead.
- `say(text, {at})` moves the mouth, a syllable at a time, without sound: give
  the line its caption or its voice from `at` to the second it answers.
- `anna.head` for `look` and `focus` of a shot, and for others to look at;
  `anna.thing` for others to go to; `anna.height` in meters.
- A thing in a hand: `const has = anna.take(cup, { at: 2 })`, then
  `anna.put(cup, { at: 6, to: [0.3, 0.75, 1] })`. She bends as far as she has to,
  the fingers close round it, she carries it upright before her, and `to` is
  where its underside comes to stand. `take` answers the second it is in the
  hand (0.9 s later), `put` the second it stands (0.75 s later). The thing has to
  be within an arm's reach and stand still while the hand comes: send her
  there first (`anna.go`), an error says where to. `hang: true` carries it at the
  end of the arm like a bag, the hand along its long side, and it swings with
  her steps, `hand: "left"`, `grip` as below, `thick` in meters
  where the fingers close (up to 0.09; a handle 0.02), `at: -1` has it from the
  start. Name the thing (`cup.name = "cup"`): errors call it that.
- What only goes along with a joint: `stage.hold(hat, { by: anna.joint("head") })`,
  `anna.hand("left")` for a hand that doesn't close.
- They stand on the ground: `anna.ground = (x, z) => height` on hills, stairs and
  platforms. The height of `at` is the ground's there, else an error says so.
- A face reads well from two meters at `lens: 45`, a puppet's, with its large head,
  from three. Turn the light so that it
  falls on it: `stage.light("golden", { from: [5, 2.4, 3.5] })`.

## Houses

A house you wrote and checked (`contexter-house`), `data-use="villa: villa.house.json;
fox: creatures/fox"`, stands on the stage in real size with all its rooms, furniture and garden:

```js
const villa = stage.house("villa", { at: [0, 0, 0], facing: 20 }); // without at: as in its plan
stage.light("golden", { around: 12 }); // meters from its middle, so that all of it gets shadows
const fox = stage.creature("fox", { at: villa.stand("front-door", 5) });
fox.ground = villa.ground; // paths, the step at the door, the floor behind it
const there = fox.go({ at: 0.5, to: villa.stand("front-door") });
fox.look(villa.part("front-door"), { at: there });
const roof = villa.part("main-roof"), high = roof.position.y;
stage.frame((t) => { roof.position.y = high + 4 * stage.span(t, there + 1, there + 3); });
stage.shots([{ at: 0, from: [-8, 4, 13], look: villa.thing, lens: 28 }]);
```

- **Ids** are those of the file; `house show villa.house.json` lists them. A wrong one
  is an error that names near ones.
- `villa.part(id)`: a wall, a door or window, a room's floor, a roof, a thing on it, a
  piece of furniture, or a storey (`"upper"`) with all that is on it. For `look`
  and `focus`, to hide (`.visible = false`), move, or `stage.assemble`. A thing keeps the
  material it shares with others: `clone()` that before you change it.
- `villa.stand(id, before)`: where somebody stands, a point for `at`, `to` and the camera. Outside an
  outer door, before a thing's front (`before` meters, 0.8), in the middle of a room or a
  path. `0` is in the doorway, `-1` a meter behind it; at a door between two rooms the sign says which one.
- Options: `facing` in degrees (0: its south side looks along +z), `time: "evening"` (windows and
  lamps glow) and `season` instead of the file's, `land: false` without lawn, paths and beds.
  With them no `stage.floor` is needed. `villa.thing` is all of it, `villa.land` the ground.
- **Light is yours.** The sun hardly gets into a room, and a lamp glows but shines on nothing until
  you say so: `villa.lamps("living")`, with a room's, a storey's or lamps' ids (`villa.lamps()`: all), in a
  house with `time: "evening"`. At most 6, so name those in the picture. It answers the lights:
  `const [lamp] = villa.lamps("living-lamp")`, then `lamp.intensity` in `stage.frame` to switch it on or dim it.
  They cast no shadows, so what is behind a thin wall gets some light, too. Or hide a roof and
  storeys to look in from above.
- `villa.open(id, share)`: a door stands open by a share, 0 shut, 1 wide open (without: 1). In
  `stage.frame` it opens while the film runs: `villa.open("front-door", stage.span(t, 2, 3.5))`.
  One at hinges turns, a glass door slides, a garage door goes up; a wrong id is an error that
  names the doors.
- Nobody minds walls: lead them through open doors with `via: [villa.stand("front-door", 0)]`.
  `ground` knows one storey, so nobody climbs stairs.
- **The camera** neither: `render` notes at which second it goes through a wall, a window, a shut door, a
  floor, a roof or furniture. Then lead it through a door that is open by then (`stand` is on
  the floor: add 1.5 m), or hide or lift the part before. In a village nothing checks it: look yourself.
- For a plain flight through a house with its own light, a film layer (`data-film`) is less work.

## Villages

A place from a few lines of YAML (`contexter-scenery`), `data-use="village: village.scenery.yaml;
fox: creatures/fox"`, with its square, ways, hills, trees and up to 100 houses:

```js
stage.light("golden", { around: 45, haze: 500 }); // the square and the lanes near it get shadows
const village = stage.scenery("village");
const lane = (m, up = 0) => village.stand("mill-lane", m).add(new THREE.Vector3(0, up, 0));
const fox = stage.creature("fox", { at: lane(40) });
fox.ground = village.ground; // hills, ways, the paving of the square
fox.go({ at: 0, to: village.stand("square"), via: [lane(30), lane(20), lane(10), lane(0)], gait: "trot" });
stage.shots([
  { at: 0, from: [70, 60, 110], look: [0, 0, 0], lens: 30 },
  { at: 3, from: lane(12, 0.6), look: fox.head, lens: 40 },
  { at: 6, from: lane(4, 1.7), look: village.middle("square-3"), lens: 28 },
]);
```

- **Ids**: `square`, a way by its name or id (`Mill Lane`, `mill-lane`), a house by its plot's
  (`square-3`, `mill-lane-l3`: third on the left). `render` of the scenery lists them, so do
  `village.ways` and `village.houses` (from the square outwards). A wrong one is an error that names near ones.
- `village.stand(id, meters)`: a point on the ground, for `at`, `to` and the camera. Along a way, `meters` from
  the square (12); before a house's door (0.8); in the middle of the square, or `meters` from there
  towards its first way.
- `village.middle(id)`: a house at half its height, for `look` and `focus`.
- `village.ground(x, z)`: the height there. Give it to all who walk.
- **A way bends**: lead them along it with a `via` every 10 m, else they walk through houses. Nobody minds walls.
- **The camera**: points along a way plus eye height are free. 14 m before a door is often inside the
  house across the lane.
- The middle of the square is `[0, 0, 0]`, a linden stands a few steps beside it. North is -z.
  `at` and `facing` put the village elsewhere. No `stage.floor`: it brings its land.
- **A house by itself**: all houses are one piece, except those you name, at most 4:
  `stage.scenery("village", { apart: ["square-3"] })`, then `const home = village.house("square-3")`.
  `home.roofs` and `home.doors` are its ids, `home.part(id)` a roof, wall, door or window to lift or
  hide, `home.open(id, share)` as a house's, `home.thing` all of it:
  `stage.frame((t) => { roof.position.y = high + 4 * stage.span(t, 1, 3); home.open(home.doors[0], stage.span(t, 0, 1)); })`.
  Its rooms are empty.
- **Not there**: windows that glow, snow on the roofs, furniture. For a scene in a house, use a
  `.house.json` (`stage.house`).
- A plain house stands where a style failed; a note names the plot. Mend the style.

## Carrying

Never move a thing along with an animal by hand: it takes it.

```js
const there = fox.go({ at: 1, to: lantern });
const has = fox.take(lantern, { at: there }); // bends down, takes it, is up again
const home = fox.go({ at: has, to: [2, 0, 1], gait: "trot" });
const free = fox.put(lantern, { at: home }); // before its feet; or to: [2.3, 0, 1]
fox.take(hat, { at: -1, on: "head" }); // or "back"; at: -1 has it from the start
wolf.take(lantern, { at: wolf.go({ at: free, to: lantern }) }); // the next one
```

- Every thing lies where you put it until it is taken, and stays where it is put
  down. All twelve animals can. Build it in real size (a fox's lantern is 15 cm
  high) as one mesh or group.
- What is higher than wide hangs from its top and swings (`hang: false` if not), a
  stick is held across. `grip`: `"top"`, `"middle"`, `"bottom"` or a point on the thing.
- **A hat** sits by itself: ears lie down under a brim or lean away from a cap, on a bull, a
  donkey or a stag it tips forward. Make it as wide as the head (a fox's is 0.45 of `size`, a horse's 0.25),
  a brim up to twice that; on bull, cow and stag a narrow one, or the horns go through.
- A light in the thing goes with it. A camera on it: `look: fox.mouth`.
- For anything else, `by` a thing or a place on a body that bends:

```js
const seat = stage.spot(whale, [0, 0.4, 0.2]); // whale = stage.many(1, …); a point as in its rings
stage.hold(rider, { by: seat, at: 3, until: 8, to: [0, 0, 2] }); // without at: always
```

## Weather

One line is enough; it takes the scene's light and wind has gusts.

```js
stage.rain({ until: 9 }); // streaks, and drops where they hit
stage.snow({ at: 9, wind: 1.5 });
stage.mist({ amount: 0.6 }); // low over the ground, glows around lamps
stage.smoke(chimney, { size: 0.1 }); // a thing, a point or (t) => point; steam: color "#fff", life: 1.5
stage.sparks([0, 0.1, 0], { at: 3, until: 3.4 }); // a burst; embers: fall: -0.1, speed: 0.7
stage.fireflies({ area: [[-2, 0.2, -2], [2, 1.2, 1]] });
stage.dust(); // seen in a strong light from the side, against the dark
```

- All take `at`, `until`, `amount` (1; or `(t) => …`), `wind` (m/s along x, or `[x, y, z]`)
  and `color`; all but smoke and sparks `area`, two corners of a box.
- Rain and snow stay out from under a roof and hit only what casts or takes
  shadows (`stage.shade`, `stage.floor`). With it goes a wet ground: `stage.floor({ wet: 0.5 })`, which mirrors the weather too. Its drops make rings
  in puddles and on `stage.water` by themselves; they show best from low, before something bright or dark that is mirrored.
- Smoke has billows, a lit side and a torn end. `size` is what it comes out of (a chimney
  0.1 to 0.2 m), `rise` and `life` make it tall, a dark `color` a fire of oil or tires. It shows
  best with the light from the side. Below 2 s of `life` it is thin: steam, breath.
- Against the dark and with a light behind it, rain is seen; before a
  bright sky it hardly is. Give rain its sound (`data-sfx="rain"`; what it
  falls on is `data-material`: `sheet` a tin roof, `canvas` a tent, `glass` a window, `leaves`).

## The glow around a lamp

A lamp at night, in mist, snow or a dark room lights the air around it. One line:

```js
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc27a").multiplyScalar(6) }));
stage.halo(bulb, { size: 2.5 }); // or a PointLight, or the lantern with the light in it
stage.halo(lamps, { size: 1.8, strength: 0.7 }); // a list: a row of 30 costs hardly more than one
stage.halo(headlights, { size: 1.7, way: [0, 0, 1], cone: 22 }); // ahead of the car, dazzles when it turns to the camera
```

- `size`: meters to where it is gone, some 10 to 20 times the bulb: 0.3 for a candle, 2 to 3
  for a street lamp. `strength`: 1; 0.4 is a hint, 2 thick mist; or `(t, i) => …`. `color`: without, the lamp's.
- It follows its lamp and how bright that is: set `light.intensity` or the bulb's
  `emissiveIntensity` by `t`, and the halo flickers and goes out with it. Don't put the
  same flicker into `strength`. It lights nothing itself: that is the `PointLight`.
- What passes before the lamp hides it bit by bit, a wall or the floor in it takes its
  part, wet ground mirrors it. A `SpotLight` brings its own `way` and `cone`.
- **When not**: by day, in a bright room, around what isn't a lamp (a product, a
  logo, a title, a hero). Glow as decoration is the first sign of a generated film (`look.md`).
  If one notices the glow before the lamp, halve `strength`. Not on every light: the few that matter to the
  picture. `bloom` in `stage.look` is another thing: it lifts all that is bright.

## What it costs

- `render` draws a stage without a graphics card, 960 px wide: some 10 s for
  the first picture, 1 to 2 s for each more. So one sheet (all, `look: "cuts"`
  or a stretch), not a call for each moment. Its pictures have no motion blur
  and coarser edges; the MP4 is finer.
- The MP4 is drawn in the user's browser (Export in the editor), some minutes for
  20 s: only they can start it.
- A sea with `swell` makes a picture take half as long again as flat water.
- Weather adds little: mist up to 1 s a picture, rain and snow 0.3 s. A character
  adds 0.15 s a picture and 0.6 to 0.9 MB to the 16 MB a film's files may
  have, so a dozen fit; a puppet about 0.5 MB, one drawn by a program 0.3 to 0.6.
- A furnished house with its garden makes a picture take several times as long as a plain
  scene: ask for few at a time.
- A village of 40 houses costs three to four times as much as a plain scene: half a minute
  until the first picture, some 10 s for each more. A sheet of 12 fits into one `render`, with little
  to spare: ask for 4 to 6 pictures (`look: "cuts"`), and build the story with few houses first.
- Halos cost next to nothing, thirty of them 0.1 s a picture.
- A screen that moves costs some 30 ms a frame of the preview, which then catches up with it a moment later; in
  pictures and films it is always the second's.
- A dissolve draws both shots while it lasts; a mirroring surface on view costs
  a third to two thirds more.
- A `PointLight` with shadows draws the scene six times: one at most. Shadow
  maps of 1024 are enough for it.
