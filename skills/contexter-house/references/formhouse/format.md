<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# The house file, field by field

`House` is the whole file: JSON, not TypeScript. A field with `?` can be left out; every other one is needed.

```ts
/**
 * The house file: the one source of truth. Everything on screen is built from it and the agent
 * only ever edits it. Plain JSON, no three.js types.
 *
 * Coordinates: metres, on a plan seen from above. x = east, y = north, z = up (0 = ground).
 * Rotation: degrees counter-clockwise seen from above; at 0 an object's front faces south (-y),
 * 90 = east, 180 = north, 270 = west.
 */

/** Tree species for `type: 'tree'`. */
export type Species = 'oak' | 'birch' | 'poplar' | 'willow' | 'cherry' | 'olive' | 'stone-pine' | 'cypress' | 'spruce' | 'larch' | 'palm' | 'acacia' | 'baobab' | 'bamboo' | 'saguaro' | 'maple'

/** A point on the plan: [east, north]. */
export type P2 = [number, number]

/**
 * A surface: a CSS color ("#a33", "tomato"), a material name ("brick"), a tinted material
 * ("brick:#c8a27a"), or a name from the house's own `materials` (pictures or patterns).
 */
export type Surface = string

/** [west, south, east, north] */
export type Rect = [number, number, number, number]

/** Longer than this no note on a thing is: what needs more goes to the papers. */
export const LONGEST_REMARK = 500

/** What the viewer shows: "outside", or a floor's id (that floor cut open, seen from above). */
export type View = string

/** The four sides of the house or a room, by the direction they face / lie in. */
export type Side = 'north' | 'east' | 'south' | 'west'

export interface House {
  version: 1
  name: string
  scene: Scene
  /** Pictures and pattern programs of this house, by name. */
  materials: Record<string, PhotoMaterial | PatternMaterial>
  /** From the bottom up. */
  floors: Floor[]
  roofs: Roof[]
  /** The house is a flat in this building; `floors` are the flat's own. */
  building?: Building
  /** Everything that is placed: furniture (with `floor`), garden and decoration (without). */
  objects: HouseObject[]
  /** Cables and pipes in the walls, floors and ceilings. */
  lines?: Line[]
  /** The fuses in the fuse box. What hangs on each says the `circuit` of the sockets, and the cables between them. */
  circuits?: Circuit[]
  /** Pictures to draw over: plans, aerial pictures. */
  underlays?: Underlay[]
  /** Films of the house that are kept with it: camera moves, and what changes meanwhile. */
  films?: KeptFilm[]
  /** What one program makes together, several things or a single one: they are among the `objects`, as "stadium.north". */
  builds?: Build[]
  /** The programs of the `builds`, by their names, such as "stadium.build.ts". They go along with the house. */
  sources?: Record<string, string>
  /** What all pieces from files (`from`) in it hear, or the name of a file with that, such as "rustic.look.json". */
  look?: string | Look
  /** Surrounds of windows and frames of doors inside, in this color or material. */
  trim?: Surface
}

/** What pieces from files have in common. One further in is laid over it, name by name: house, room, object. */
export interface Look {
  /**
   * Each piece takes those it has an option for, when the value fits. A list: one of these, the same in the whole house. How often
   * each is there beside the others: { "era": { "rustic": 8, "classic": 2 } }.
   */
  values?: Record<string, number | string | boolean | (number | string | boolean)[] | Weights>
  /**
   * What stands for a kind of thing, a `from` without an ending: a file, or another one that comes along, by its name:
   * { "armchair": "toadstool.prop.ts", "bench": "sofa" }. A list, or how often each: one of these, the same in the whole house.
   */
  kinds?: Record<string, string | string[] | Weights>
}
/** How often each of some choices is there beside the others; one with 0 never is. */
export type Weights = Record<string, number>

/**
 * Changes by hand to what a program has made, by the names of the parts or things in it: "none" takes one away. They are
 * laid over it, so nothing else moves.
 */
export type Changes = Record<string, 'none' | Change>
/** The fields that are different; null takes a field away. These are for what comes from a file itself. */
export interface Change {
  from?: string | null
  options?: Record<string, number | string | boolean> | null
  seed?: number | string | null
  look?: string | Look | null
  /** To what is in it; null takes away one that its program gave it. */
  changes?: Record<string, 'none' | Change | null> | null
  [field: string]: unknown
}

/**
 * A film as it was written for `film()`, in its words (`filmGuide` has them). It is read anew against the house as
 * it is: a thing that has moved takes the camera along, and what is in its way by then is told. The house itself is
 * never changed by a film.
 */
export interface KeptFilm {
  /** Unique among the films. */
  id: string
  /** What people call it. */
  name: string
  /** The shots of the camera, each a list of keys or {keys, …}. */
  shots: unknown[]
  /** What changes meanwhile, only in the film. */
  things?: unknown[]
  /** Seconds out of black at the beginning. */
  in?: number
  /** Seconds into black at the end. */
  out?: number
}

/**
 * A stadium, a market, a row of beach huts: things that a program made and makes again when something is set (`rebuild`).
 * The things are in `objects` with ids that begin with that of the build, and are moved, painted and taken away like
 * others. When the program runs again, what was changed by hand stays.
 */
export interface Build {
  /** Unique among the builds, and no thing of the house has it. */
  id: string
  /** Its program in `sources`. */
  from: string
  /** Where the middle of its own frame is, in metres; without it that of the house. */
  position?: P2
  /** Degrees, counter-clockwise. */
  rotation?: number
  /** The floor its things stand on; without one the ground outside. */
  floor?: string
  /** Its dice fall by this, without it by the id. */
  seed?: number | string
  /** What was set, by the name of the option. */
  options?: Record<string, number | string | boolean>
  /** What can be set, with the values of now. */
  controls: Control[]
  /** What the program made last, by its names: "north" is "stadium.north" in the house, unless somebody has taken it away. */
  things: string[]
  /**
   * Changes by hand that have nothing to hold on to at the moment, by its names: they count again when they have. How far
   * a thing was moved is `move`, how far it was turned is `rotate`.
   */
  changes?: Changes
}

/**
 * A floor plan, a site plan or an aerial picture that lies to scale under a floor or on the plot. Only an aid for
 * drawing: no check, area or printed plan knows it, and from outside it is not seen.
 */
export interface Underlay {
  id: string
  /** The picture: one of the house's own `materials`. */
  surface: Surface
  /** The floor it lies on; without one the ground. */
  floor?: string
  /** Its middle. */
  position: P2
  /** Degrees; at 0 its upper edge is in the north. */
  rotation?: number
  /** Width and height in metres; default what its material says. */
  size?: P2
  /** From 0 to 1; default 0.6. */
  opacity?: number
  hidden?: boolean
}

/** The thicknesses of a cable, in mm² for each of its wires. */
export const WIRES = [1.5, 2.5, 4, 6, 10, 16] as const
/** What fuses are for, in amperes. */
export const FUSES = [6, 10, 13, 16, 20, 25, 32, 35, 40, 50, 63] as const

/** A fuse, with the cable that goes from it. */
export interface Circuit {
  id: string
  /** What is written beside the fuse. */
  name: string
  /** Amperes. */
  fuse: number
  /** Thickness of a wire of its cable, in mm². */
  wire: number
  /** 3 for a stove or a wallbox (400 V); default 1. */
  phases?: 1 | 3
}

export const LINE_TYPES = ['power', 'network', 'cold', 'warm', 'waste', 'heating'] as const
export type LineType = (typeof LINE_TYPES)[number]
/** measured: it is there, and exactly so; guessed: it is there, but nobody knows where exactly; planned: not there yet. */
export const LINE_STATES = ['measured', 'guessed', 'planned'] as const
export type LineState = (typeof LINE_STATES)[number]

/** A point in a floor: [east, north, height above that floor]. */
export type P3 = [number, number, number]

/** A cable or a pipe. */
export interface Line {
  id: string
  type: LineType
  /** What people call it ("fuse 5, kitchen"). */
  name?: string
  /** What the person wants to remember about it ("filter changed in March"). */
  note?: string
  /** The floor its heights are counted from; it may lead to others. */
  floor: string
  /** The corners it goes through, on the faces of the walls, the floor (0) or the ceiling. */
  path: P3[]
  state: LineState
}

/** A plain block around a flat. */
export interface Building {
  /** The storey the flat is on (its lowest one): 0 = ground floor. */
  storey: number
  /** How many storeys the building has. */
  storeys: number
  /** Its outer faces [west, south, east, north]; default as large as the flat. */
  rect?: Rect
  surface?: Surface
}

export interface Scene {
  time: 'day' | 'evening' | 'night'
  /** The sun as it stands in the middle of this month (1-12) at this hour by the clock; `time` follows from it. */
  sun?: { month: number; hour: number }
  season: 'summer' | 'autumn' | 'winter'
  snowfall: boolean
  /** Ground around the house. */
  ground: Surface
  /** Plot, a rectangle [west, south, east, north]. */
  plot: Rect
  /** Paths, terraces, driveway, beds: flat areas on the ground, later ones on top. */
  zones: Zone[]
}

export interface Zone {
  id: string
  name: string
  outline: P2[]
  surface: Surface
  /** Height above the ground (a raised terrace); default a few millimetres. */
  elevation?: number
  /** What the person wants to remember about it ("filter changed in March"). */
  note?: string
}

export interface PatternMaterial {
  /** A standard pattern such as "wood" or the name of a file such as "linen.pattern.ts". */
  from: string
  options?: Record<string, number | string | boolean>
  /** Without one the name of the material is its seed. */
  seed?: number | string
  image?: never
  size?: never
  roughness?: never
  grain?: never
  relief?: never
}

export interface PhotoMaterial {
  /** A data URL, or the name of a file ("../brand/logo.svg"): the host hands in what is in it (`files.ts`), or it is a URL. */
  image: string
  /** What the picture covers in reality, metres [width, height]; it repeats beyond that. */
  size: P2
  roughness?: number
  /** Run the grain along the longer edge of each face of a piece. */
  grain?: boolean
  /** Its heights as a second drawing, inline SVG: black is low, white is `depth` metres higher. */
  relief?: { image: string; depth: number }
}

export interface Floor {
  id: string
  name: string
  /** Height of the walls, floor to ceiling. */
  height: number
  /** Top of this floor above the ground; default: on top of the floor below (first floor 0.15). */
  elevation?: number
  walls: Wall[]
  rooms: Room[]
}

export interface Wall {
  id: string
  /** Centre line. Walls that meet share the exact end point. */
  from: P2
  to: P2
  thickness: number
  exterior: boolean
  /** Outside surface of an exterior wall. Inside surfaces come from the rooms. */
  surface?: Surface
  openings: Opening[]
}

export interface Opening {
  id: string
  type: 'window' | 'door' | 'glassdoor' | 'passage' | 'garage'
  /** Distance from the wall's `from` to the opening's centre. */
  at: number
  width: number
  height: number
  /** Lower edge above the floor (0 for doors). */
  sill: number
  /**
   * Its top is an arch, so many metres high, within `height`: half the width makes a half circle, less a flat arch, more a
   * pointed one. Not for a garage door.
   */
  arch?: number
  /**
   * Instead: radius of its corners, of one that stands on the floor only of the upper ones. A window as wide as high with
   * half of that is round.
   */
  round?: number
  /** Frame, or door leaf color. */
  surface?: Surface
  /** Doors: where the hinges are, seen from outside (interior: from the wall's left side). */
  hinge?: 'left' | 'right'
  /** Window panes side by side. */
  panes?: number
  shutters?: Surface
  /** Surround on the inside, or "none" for none. */
  trim?: Surface
  /** Doors: wide open or shut; without it rooms' doors stand ajar and the others are shut. */
  open?: boolean
}

export interface Room {
  id: string
  name: string
  /** Outline along the walls' centre lines, counter-clockwise. */
  outline: P2[]
  floor: Surface
  walls: Surface
  /** Surrounds of windows and frames of doors in this room, or "none" for none. */
  trim?: Surface
  /** A balcony or roof terrace: no walls and ceiling of its own, a railing where nothing else is. */
  open?: boolean
  /** What the person wants to remember about it ("filter changed in March"). */
  note?: string
  /** For the pieces from files in it. */
  look?: string | Look
  /** What it is for besides living in, such as "cafe", as a style has said it: its inside follows from that once it is made. */
  use?: string
  /**
   * What furnishes it: a file such as "my.room.ts", or a kind such as "living", "bedroom" or "dining": the file the look has
   * for it, else the one that comes along. Its things are not in the file of the house; it goes around those that are.
   */
  from?: string
  /** What the options of that file are set to, by their names: only those that differ from the file's own. */
  options?: Record<string, number | string | boolean>
  /** Of that file: another seed furnishes it another way. Without one it is the id. */
  seed?: number | string
  /** To the things that come from that file, by their names in it: "sofa", "chair-left". */
  changes?: Changes
}

/** Thickness of the slab between two floors; the default elevations include it. */
export const SLAB = 0.25
/** Default elevation of the first floor. */
export const PLINTH = 0.15
/** Height at which a floor view cuts the walls. */
export const CUT_HEIGHT = 1.3

export interface Roof {
  id: string
  /**
   * Mansard (all four sides) and gambrel (two, with gables): steep at the eaves, flatter above. Barrel: round, with gables.
   */
  type: 'gable' | 'hip' | 'shed' | 'flat' | 'mansard' | 'gambrel' | 'barrel'
  /** Footprint without overhang [west, south, east, north] (outer faces of the walls). */
  rect: Rect
  /** Height of the roof's underside at the outer face of the eaves walls, above the ground. */
  eaves: number
  /** Degrees; ignored for "flat". Mansard, gambrel: of the upper part, 0 = flat on top; barrel: at the eaves, 5 at least. */
  pitch: number
  /** Mansard, gambrel: degrees of the lower part; default 70. */
  steep?: number
  /** Mansard, gambrel: metres above the eaves where the lower part ends; default 2.2, less on a narrow roof. */
  kink?: number
  /** Gable, gambrel, barrel: direction of the ridge; default the longer side. */
  ridge?: 'x' | 'y'
  /** Shed: the low side; default "south". */
  fall?: Side
  /**
   * Thickness of the roof, measured across; default 0.25. Of a mansard or gambrel roof that of the upper part, of a barrel
   * that halfway up: upright they are as high everywhere, so the steep part is thinner.
   */
  thickness?: number
  /** Metres it goes out over the walls; over eaves with a steep part only so far that it comes 0.25 down. */
  overhang: number
  surface: Surface
  /** Color of a string of lights along the eaves; "multi" = colorful. */
  lights?: string
  items: RoofItem[]
}

export interface RoofItem {
  id: string
  type: 'chimney' | 'skylight' | 'solar'
  position: P2
  /** Along the ridge direction, and up the slope. */
  size: P2
  surface?: Surface
}

/**
 * The product of a shop that a thing is, in the words of https://schema.org/Product. All fields are optional, but there is at
 * least one. There is no price: that is another one tomorrow and in the next shop.
 */
export interface Product {
  /** Who makes it. */
  brand?: string
  /** What it is called there. */
  name?: string
  /** The number the maker gives it. */
  mpn?: string
  /** The number below its barcode (EAN, UPC), as a text: 8, 12, 13 or 14 digits, of which the last one follows from the others. */
  gtin?: string
  /** A page about it: https or http. */
  url?: string
}

export interface HouseObject {
  id: string
  /**
   * Catalog type whose name, power, use and rules of placing this custom piece shares: as a "bush" it may stand in a hedge,
   * as "stairs" over the stairs from below, with its front where one steps onto it.
   */
  as?: string
  /** A catalog type, or "custom" with `parts` or `from`. */
  type: string
  /**
   * `false`: it takes no room, as a beam under the roof, the cable of a lamp, a garland, or flat stairs that only open the
   * ceiling over a room. Nothing is checked against it, and of it only that it is in a room of its floor, or outside on the
   * plot. Nobody climbs it. Never for what one walks around.
   */
  solid?: boolean
  /**
   * The building it is a part of, by any name: things with the same one may touch and stand in each other, as the stands, the
   * roof and the pylons of a stadium. Against everything else they are checked as any other thing.
   */
  group?: string
  /** What people call it ("Grandma's armchair"). */
  name?: string
  /** What the person wants to remember about it ("filter changed in March"). */
  note?: string
  /** What it is in a shop. Of a piece from a file without it what the `meta` of the file says. */
  product?: Product
  /**
   * What it weighs, in kilograms, when somebody knows it. Without it `massOf` works it out or guesses: write only what was
   * weighed or read somewhere. Of a piece from a file without it what the `meta` of the file says.
   */
  mass?: number
  /** Floor id; without it the object stands outside on the ground. */
  floor?: string
  position: P2
  rotation: number
  /** On type `tree`, a scenery species such as `birch` or `stone-pine`. */
  species?: Species
  /** Width, depth and height in metres. Defaults to the natural size of the species or the catalog size. */
  size?: [number, number, number]
  /**
   * Lower edge above the floor or ground (pictures, shelves); default from the catalog, mostly 0. Of what hangs from the
   * ceiling: how far below it its upper edge is. The agent has that as the lower edge, too (`lowerEdge`).
   */
  lift?: number
  /**
   * What it stands on, instead of `lift`: "desk" for the top of that thing, "shelf/middle" for the part of it with this name.
   * Its height follows from that (`liftOf`); its `position` is still that in the room.
   */
  stands?: string
  /** Main color or material; default from the catalog. */
  surface?: Surface
  /** Second color (cushions, legs, lights …); default from the catalog. */
  accent?: Surface
  /**
   * What it takes when it runs, in watts; negative: it feeds in (solar panels on a balcony). Default from the catalog, for
   * designed pieces guessed from the name; 0 = no electricity.
   */
  power?: number
  /** The socket or lamp outlet it is plugged into; default the nearest one in the room. */
  outlet?: string
  /**
   * The circuit a socket, a switch or a lamp outlet hangs on, or a thing that is wired to it directly; default that of what
   * a cable joins it to.
   */
  circuit?: string
  /** Stairs that turn: degrees on the way up, positive to the left, negative to the right. */
  turn?: number
  /** Lamps, fires: switched on or off; without it they go with the time of day. */
  on?: boolean
  /** Doors, drawers and lids of it that stand open: `true` for all, or the names of their joints. Without it all are shut. */
  open?: boolean | string[]
  /** Only for type "custom": simple shapes in the object's own frame. */
  parts?: Part[]
  /** How the parts came about, so that they can be made again with other settings. */
  recipe?: Recipe
  /**
   * Only for type "custom", instead of `parts` and `recipe`: the file its shapes come from, such as "armchair.prop.ts", or a
   * kind such as "armchair": the file the look has for it, else the one that comes along. Or a finished 3D model, such as
   * "sofa.glb", with the options `turn` and `scale`.
   */
  from?: string
  /** What the options of that file are set to, by their names: only those that differ from the file's own. */
  options?: Record<string, number | string | boolean>
  /** Of that file, where chance decides: the same seed gives the same piece. Without one it is the id, so two chairs differ. */
  seed?: number | string
  /** For this piece only. */
  look?: string | Look
  /** To its parts and what stands on it. */
  changes?: Changes
}

/** Something the person can set on a designed piece: a slider, a list, a color or a switch. */
export interface Control {
  name: string
  kind: 'number' | 'choice' | 'color' | 'switch'
  value: number | string | boolean
  /** What the program gave it first. */
  initial?: number | string | boolean
  min?: number
  max?: number
  step?: number
  /** The outer measure of the piece in metres. Only one number control per axis. */
  axis?: 'width' | 'depth' | 'height'
  /** What to change on this piece alone. Each meaning may occur once. */
  means?: 'color' | 'material' | 'era'
  /** Another name this option listens for in a look. */
  look?: string
  /** A count rather than metres. */
  whole?: boolean
  options?: string[]
}

/** The programs that made a piece in the workshop; run again, they make the same parts. */
export interface Recipe {
  /** What was there before the first program. */
  base?: Part[]
  steps: string[]
  controls: Control[]
  /** What was set, by the name of the control. */
  values: Record<string, number | string | boolean>
  /** Then the first step is the text of a file (`from`), run with `values` as its options and with this. */
  file?: {
    seed: number | string
    /** How high the room is, in metres. */
    high: number
    /** Material names that the file can use again when a slider moves. */
    materials?: string[]
    /** The files of what it puts on itself, by the names it has for them. */
    files?: Record<string, string>
    /** That it stood in, and the changes by hand to it. */
    look?: Look
    changes?: Changes
  }
}

/**
 * What a door, a drawer or a lid moves on, in the frame of its piece. With `turn` a hinge, with `by` a slide; `open` of the
 * object says which stand open.
 */
export interface Joint {
  /** "left door": every part with a joint of that name moves with it, and has the same joint. */
  name: string
  /** Hinge: a point it turns about. */
  at?: [number, number, number]
  /** Hinge: the direction of its line; without it z, upright. x: a lid, or the door of an oven. */
  axis?: 'x' | 'y' | 'z'
  /**
   * Hinge: degrees when it is wide open, against the clock as seen from above. A door in front with its hinge on the left
   * opens with -100, on the right with 100. About x: 90 tips the top to the front, -80 lifts a lid with its hinge at the back.
   */
  turn?: number
  /** Slide: how far it moves when it is open, [x, y, z] in metres: a drawer [0, -0.4, 0]. */
  by?: [number, number, number]
}

/** What a part can be of, as `massOf` knows it; "upholstery" is a frame, springs and foam under cloth. */
// prettier-ignore
export const MADE_OF = [
  'wood', 'oak', 'beech', 'walnut', 'pine', 'plywood', 'chipboard', 'wicker', 'cork',
  'metal', 'steel', 'iron', 'aluminium', 'brass', 'copper', 'glass', 'ceramic', 'clay',
  'brick', 'stone', 'marble', 'concrete', 'plaster', 'earth', 'sand', 'gravel', 'snow', 'water',
  'foam', 'upholstery', 'cloth', 'leather', 'rubber', 'plastic', 'paper', 'wax',
] as const
export type Material = (typeof MADE_OF)[number]

/**
 * One shape of a piece. All numbers are metres in the frame of the piece: x to the right, y to the back, z up, its front
 * towards -y, the origin in the middle on the floor. Where the comment of a field begins with shapes ("Box, outline:"), it is
 * for these; without that it is for all of them.
 */
export interface Part {
  /** To speak of it ("seat", "leg-1"); different for every part. */
  name?: string
  /**
   * box: with `round` edges; cylinder: upright; sphere: an egg, too, by its size; cone: with its point at the top;
   * cushion: a soft, bulging box; turned: a `profile` turned around the vertical axis; tube: along a `path`, every rod,
   * slanted leg or rail; outline: cut out of a board, also a thick one such as a wedge cushion: drawn as seen from its
   * end and turned with `rotate` 90, so that x becomes the way to the back; body: `sections` joined to a smooth skin;
   * sheet: cloth between `lines`, or with `thick` a bent shell, such as a moulded seat with its back; ring: around the
   * shortest side of its size, it stands on `at`; wheel: as a ring, its `surface` is the tyre; roof: a `form` over a
   * rectangle; hull: flat faces around `points`, as a cloth drawn tight over them (a crystal, a rock, a hood); text: lettering that reads from the front; piece: a finished thing from the catalog as a part of this
   * one.
   */
  shape:
    | 'box'
    | 'cylinder'
    | 'sphere'
    | 'cone'
    | 'cushion'
    | 'turned'
    | 'tube'
    | 'outline'
    | 'body'
    | 'sheet'
    | 'ring'
    | 'wheel'
    | 'roof'
    | 'hull'
    | 'text'
    | 'piece'
  /**
   * Full extent in x, y, z before turning. A text of depth 0 is painted. Tube, outline, body, sheet and hull have
   * none: their points say it.
   */
  size?: [number, number, number]
  /**
   * The middle of its lower face before it is turned, in the frame of the piece. Tube, outline, body, sheet and hull have
   * their own points: it moves all of these.
   */
  at?: [number, number, number]
  /**
   * Degrees against the clock as seen from above, or [x, y, z], one after the other: x tips the top to the front, y to the
   * right. It turns about `at`, so about the middle of the lower face, not of the part; of tube, outline, body, sheet and
   * hull about the origin of their points.
   */
  rotate?: number | [number, number, number]
  /** Box, outline: radius of its edges in metres. */
  round?: number
  /** Box, outline: its edges are cut off flat instead, this far from the corner: a chamfer. */
  bevel?: number
  /** Box, cylinder: how wide it is at the top, as a share of its width below (tapered legs). Tube: at the end of its path. */
  top?: number
  /**
   * Turned: [width, height] from the bottom up, both as a share (0 to 1) of the size. Tube: corners of its cross-section
   * [across, up], both as a share of `thick`; across goes from the right of its way to the left.
   */
  profile?: P2[]
  /** Tube: points in the object's frame it goes through, in a smooth curve. */
  path?: [number, number, number][]
  /**
   * Tube: diameter, or [width, height] of a flat strip. Outline: thickness of the board, half of it to the front and half
   * to the back, or all upwards when `flat`. Sheet: of the cloth or the shell, 0.006 without it. Ring: width of the band,
   * without it a round rod. Wheel: of the tyre. Roof: of the slopes, open below; without it, it is solid.
   */
  thick?: number | [number, number]
  /** Tube: its width at every point of the path. */
  widths?: number[]
  /** Tube: straight between the points, with corners of this radius (0: sharp ones). */
  bend?: number
  /** Tube: the end joins the beginning. */
  closed?: boolean
  /** Tube, body: straight between the points instead of curved. */
  sharp?: boolean
  /**
   * Tube: it stands on its lower end, or on both of a hoop: cut level at the height where the path ends, however slanted it
   * comes down. A slanted leg ends at z 0 and has its whole foot on the floor.
   */
  foot?: boolean
  /** Outline: corners [x, z] seen from the front, or [x, y] from above when `flat`. */
  outline?: P2[]
  /** Outline: lists of corners, each cut out of it. */
  holes?: P2[][]
  /** Outline: a smooth curve through the corners. */
  smooth?: boolean
  /** Outline: lies (a table top) instead of standing. */
  flat?: boolean
  /** Body: cross-sections from the bottom up, [z, width, depth] or [z, width, depth, x, y] with their middle. */
  sections?: number[][]
  /** Body: 0 = round, 1 = nearly a rectangle. */
  square?: number
  /** Body: open at the top, with walls this thick (vases, tubs, baskets). Sphere: with `half`, open below (a hood). */
  hollow?: number
  /** Sphere: only its upper half (a dome), which has the whole `size`. */
  half?: boolean
  /**
   * Sheet: two or more lines of points, all the same way. Each line is a smooth curve through its points, and from three lines
   * on it also curves from one to the next: a shell. Round corners of it are more lines, shorter ones towards the edge.
   */
  lines?: [number, number, number][][]
  /** Hull: at least 4 points [x, y, z], in any order; those within are not seen. */
  points?: [number, number, number][]
  /** Sheet: how far it hangs down in the middle between the first and the last line. */
  sag?: number
  /** Sheet: how many folds it has along its lines (curtains). */
  folds?: number
  /** Ring: only from here to there, in degrees: 0 is to the right (of one that lies), 90 up or at the back. */
  from?: number
  /** Ring: see `from`; without it 360. */
  to?: number
  /** Wheel: how many spokes, 8 without it; 0 is a full disc. */
  spokes?: number
  /**
   * Roof: gable, hip (all four sides slope), tent (to a point), shed (up to the back); steep below and flatter above with
   * gables (gambrel) or on all sides (mansard); barrel (half round).
   */
  form?: 'gable' | 'hip' | 'tent' | 'shed' | 'gambrel' | 'mansard' | 'barrel'
  /** Roof: which way the ridge goes; without it along the longer side. */
  ridge?: 'x' | 'y'
  /** Text: what it says. */
  text?: string
  /** Text: plain without it. */
  font?: 'plain' | 'serif' | 'hand'
  /** Piece: a type from the catalog. */
  piece?: string
  /** Piece: its second color. Wheel: that of its rim, hub and spokes. */
  accent?: Surface
  /** Makes copies on the other side: left/right (x), front/back (y), or all four corners. */
  mirror?: 'x' | 'y' | 'xy'
  /** Makes copies in a row, around an axis or along a line; of a list each repeats all the ones before it. */
  repeat?: Repeat | Repeat[]
  /** Everything but a piece needs one. */
  surface?: Surface
  /**
   * What it is made of below its surface, for its mass: a word such as "oak", "steel" or "foam". Only where the surface doesn't
   * say it: "wood", "glass" and "stone" do, a color, "plaster" and cloth over something don't.
   */
  material?: Material
  /**
   * What it weighs with all its copies, in kilograms, where volume and material can't tell: a motor, a solid weight. A piece that
   * was put on another one by its file has its stated mass in its parts.
   */
  mass?: number
  /** Shines (lamps, candles). A number also lights what is around it in the dark: 0.4 a candle, 1 a lamp, 1.5 a fire. */
  glow?: boolean | number
  /** Things can stand on it, or somebody can sit there: a board, a seat, a table top. */
  rest?: boolean
  /** It is part of a door, a drawer or a lid. Not with `mirror`: write both doors. */
  joint?: Joint
  /**
   * Box, cylinder, cone, sphere, turned, outline, body, hull: what is taken out of it (a sink, a niche). What is in its way
   * is still the whole part.
   */
  cut?: Cut[]
}

/** Copies of a part: with `step` or `to` in a row, with `around` around an axis, with `path` along a line. */
export interface Repeat {
  /** How many there are in the end, with the first. */
  count?: number
  /** From one to the next; with `around` as well, it winds up like a stair. */
  step?: [number, number, number]
  /** Instead: `at` of the last one. */
  to?: [number, number, number]
  /** The axis they are around, or the way it points; each is turned with it. */
  around?: 'x' | 'y' | 'z' | [number, number, number]
  /** A point on that axis; without it the origin of the object. */
  center?: [number, number, number]
  /** Degrees from the first to the last, which stands there; without it, or from 360 on, as many steps as copies: all the way round. */
  angle?: number
  /** Around an axis: they stay upright, hanging from this point of the first one (gondolas). */
  upright?: [number, number, number]
  /**
   * Points in the object's frame, a line as that of a tube. The part is made at the origin: `at` and all its points count
   * from a place on the line, x the way it goes, y to its left.
   */
  path?: [number, number, number][]
  /** Path: metres from one to the next, instead of `count`. */
  every?: number
  /** Path: as of a tube. */
  closed?: boolean
  sharp?: boolean
  bend?: number
}

/**
 * A shape taken out of a part, with the fields a part of that shape has. It is in the object's frame as the part is, not in
 * that of the part: a hole through a turned box is turned with it.
 */
export interface Cut {
  shape: 'box' | 'cylinder' | 'cone' | 'sphere' | 'turned' | 'outline' | 'body' | 'hull'
  /** The other way round: only what lies in this shape stays, what both have in common. */
  keep?: boolean
  size?: [number, number, number]
  at?: [number, number, number]
  rotate?: number | [number, number, number]
  round?: number
  bevel?: number
  top?: number
  profile?: P2[]
  /** Outline: corners [x, z] seen from the front, or [x, y] from above when `flat`. */
  outline?: P2[]
  /** Outline: what stays within it. */
  holes?: P2[][]
  /** Outline: how deep it goes, to the front and the back of `at`, or upwards from it when `flat`. */
  thick?: number
  smooth?: boolean
  flat?: boolean
  sections?: number[][]
  square?: number
  sharp?: boolean
  half?: boolean
  hollow?: number
  points?: [number, number, number][]
  /** Makes copies of this cut on the other side: left/right (x), front/back (y), or all four corners. Not with `keep`. */
  mirror?: 'x' | 'y' | 'xy'
  /** Makes copies of this cut in a row, around an axis or along a line; counts towards the 60 cuts of a part. Not with `keep`. */
  repeat?: Repeat | Repeat[]
}
```
