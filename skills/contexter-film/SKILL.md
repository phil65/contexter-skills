---
name: contexter-film
description: >-
  Write and check films of a 3D scene as text (/files/*.film.yaml) in
  Contexter: a camera that flies around and through a house, shots with cuts
  and blends, things that move, fade or light up, the sun going by, captions.
  Uses the `render` tool for stills. Use when making or changing a film, a
  walkthrough, a fly-through or a tour of a house.
---

# Contexter films (`/files/*.film.yaml`)

A film is a YAML file: what it shows, the shots of a camera, and what changes
meanwhile. It plays live in the editor beside the text, over a timeline, and
follows every change of the house. The house itself isn't touched by it.
Only houses (`*.house.json`, skill `contexter-house`) can be filmed with it. A
film about anything else (a product, an animal, an invented world) is a 3D
stage in an animation: skill `contexter-motion`, `references/stage.md`.

## Work like this

1. **Know the house**: `house show /files/homes/villa.house.json` has the ids
   and places of its rooms, doors and things. The film goes by these.
2. **Think of the shots first**: what each one shows and how it goes on. A
   room, a view, a thing deserves 3 to 6 seconds. One long flowing shot or a
   few with a cut are both better than many short ones.
3. **Write the file.** What is wrong with it comes back at once: an error
   (an id that isn't there) keeps it from playing; a warning (the camera goes
   through a wall, turns too fast, a change nobody sees) is a hint.
4. **Look**: `render` it. Without options every key is a still on one sheet,
   with the times of the shots. `at: "4.5"` is that second larger, `at:
   "3,4,5"` up to four of them. Look like a cameraman: what fills the picture,
   is it a wall? Correct, then look again.

The stills are in plain colors, in roughly the light of the film: an evening
is dark, with lit windows and lamps. Materials, shadows, blends and fades only
show in the editor, as do images of your own: a picture on a wall has a
stand-in in the stills.

**The light.** Without a `sun` of its own a film has the light of the house
(`scene.time` in its file). With one, only its month and hour count, and from
the first second of the film, also when the change belongs to a later shot: an
evening house is then in daylight at 17 o'clock in October. It is evening from
about 16 to 17 o'clock in December, 18 to 19 in March, 18.3 to 19.2 in October,
21.3 to 22.5 in June; after that it is night.

## The file

```yaml
version: 1
# Beside this file (../plans/villa.house.json works too), or from /files/
show: my-house.house.json
# [width, height] in pixels; [1080, 1920] for a phone. Left out: [1920, 1080]
size: [1920, 1080]
# Seconds out of black at the beginning, into black at the end
in: 1
out: 1.5

shots:
  - keys:
      - { focus: house, from: south-west, height: 5 }
      - { orbit: 80, seconds: 8, say: Our garden house }
  - blend: 1.2
    keys:
      - { at: [2, -4, 1.7], look: front-door }
      - { at: [2, -0.8, 1.6], look: ahead, seconds: 3 }
      - { at: [2.2, 1, 1.6], look: table, seconds: 3, say: Come in }

things:
  - what: scene
    shot: 1
    keys:
      - { sun: { month: 6, hour: 9 } }
      - { sun: { month: 6, hour: 17 }, seconds: 8 }
  - { what: table, shot: 2, after: 5, seconds: 1, from: { scale: 0 } }
```

Metres and seconds; x is east, y north, z up, as in the house. A shot is a
mapping with `keys`, or that list by itself; it is always a list, also with
one key. Shots are counted from 1 in `things`. `say` is shown as a caption.

Everything a shot, a key and a thing can have:
[film.md](references/formhouse/film.md).

- The house is a file of the same place: a film in a project shows a house of
  that project.
- Comments stay: say what a shot is for, so it can be found again.
- When the house changes, a film can lose what it names. `render` tells.
- The editor's Export menu has the moment on view as an image. For a video
  (MP4), and for titles, a logo or music over it, put the film into an
  animation: `<div id="house" class="clip" data-film="villa.film.yaml"
  data-start="0" data-duration="8"></div>` in an `.anim.html`, skill
  `contexter-motion`, "Film layers". The user exports it there.
