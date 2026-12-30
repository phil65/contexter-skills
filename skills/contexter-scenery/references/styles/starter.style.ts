import type { House } from "formhouse";
import type { Dice, StylePlot } from "formhouse/scenery";

// A building style: a program that makes one house for each plot of a village.
// A scenery (village.scenery.yaml) names this file: style: my-houses.style.ts.

// How large the plots are, in metres
export const room = { wide: [11, 14.5], deep: 17 };

// plot: how wide and deep it is, and what is beside it. x runs from 0 to plot.wide,
// y from 0 at the street to plot.deep; the whole house has to be in there.
// dice: every choice has a name, so a new one changes none of the others.
export default function house(plot: StylePlot, dice: Dice): House {
  var W = plot.wide,
    D = plot.deep,
    x0 = 0.75,
    x1 = W - 0.75,
    y0 = 1.05;
  var depth = Math.min(D - 3.1, dice.between("depth", 10.8, 14.4)),
    y1 = y0 + depth;
  var mid = (x0 + x1) / 2,
    bw = x1 - x0,
    variant = dice.whole("variant", 0, 4);
  var plaster = dice.pick("plaster", [
    "#eadfca",
    "#e8d8ba",
    "#eee3d2",
    "#ddd1b8",
    "#f1e7d5",
  ]);
  var wood = dice.pick("wood", [
    "wood:#4d3329",
    "wood:#553928",
    "wood:#49372e",
    "wood:#62422f",
  ]);
  var roofColor = dice.pick("roof", [
    "rooftiles:#874e3a",
    "rooftiles:#925541",
    "rooftiles:#754d42",
    "rooftiles:#9c654b",
  ]);
  var trim = dice.pick("trim", ["#65704f", "#617c75", "#8b4639", "#766448"]);
  var houseName =
    dice.pick("name", [
      "Weavers House",
      "The Linden House",
      "Old Mill Cottage",
      "The Cooper House",
      "The Amber Gable",
      "The Baker House",
    ]) +
    " " +
    plot.number;
  var floors = [],
    objects = [],
    roofs = [],
    h = 2.85,
    rise = 3.1,
    levels = variant === 4 ? 3 : 2;
  var doorBay = variant % 2 ? 1 : 2,
    doorAt = (bw * (doorBay + 0.5)) / 4;
  function opening(id, type, at, width, height, sill, surface, shutters) {
    var o = {
      id: id,
      type: type,
      at: at,
      width: width,
      height: height,
      sill: sill,
      surface: surface,
    };
    if (shutters) o.shutters = shutters;
    if (type === "window") o.panes = 2;
    return o;
  }
  for (var f = 0; f < levels; f++) {
    var s = "f" + f,
      z = 0.15 + f * rise,
      walls = [];
    var south = [],
      north = [],
      west = [],
      east = [];
    if (f === 0) {
      south.push(opening(s + "-door", "door", doorAt, 1.08, 2.14, 0, wood));
    }
    for (var i = 0; i < 4; i++) {
      if (f === 0 && i === doorBay) continue;
      var xx = (bw * (i + 0.5)) / 4;
      south.push(
        opening(
          s + "-front-" + i,
          "window",
          xx,
          0.98,
          1.18,
          f === 0 ? 0.95 : 0.85,
          wood,
          trim,
        ),
      );
    }
    north.push(opening(s + "-back", "window", bw * 0.5, 1.15, 1.2, 0.88, wood));
    for (var j = 0; j < 2; j++) {
      var yy = (depth * (j + 0.5)) / 2;
      east.push(opening(s + "-east-" + j, "window", yy, 1.0, 1.15, 0.88, wood));
      west.push(opening(s + "-west-" + j, "window", yy, 1.0, 1.15, 0.88, wood));
    }
    walls.push({
      id: s + "-south",
      from: [x0, y0],
      to: [x1, y0],
      thickness: 0.27,
      exterior: true,
      surface: plaster,
      openings: south,
    });
    walls.push({
      id: s + "-east",
      from: [x1, y0],
      to: [x1, y1],
      thickness: 0.27,
      exterior: true,
      surface: plaster,
      openings: east,
    });
    walls.push({
      id: s + "-north",
      from: [x1, y1],
      to: [x0, y1],
      thickness: 0.27,
      exterior: true,
      surface: plaster,
      openings: north,
    });
    walls.push({
      id: s + "-west",
      from: [x0, y1],
      to: [x0, y0],
      thickness: 0.27,
      exterior: true,
      surface: plaster,
      openings: west,
    });
    floors.push({
      id: s,
      name: f ? "Upper room " + f : "Ground room",
      height: h,
      elevation: z,
      walls: walls,
      rooms: [
        {
          id: s + "-room",
          name: "Main room",
          outline: [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
          ],
          floor: "wood:#916e50",
          walls: plaster,
        },
      ],
    });
  }
  var eaves = 0.15 + (levels - 1) * rise + h;
  roofs.push({
    id: "main-roof",
    type: variant === 2 ? "hip" : "gable",
    rect: [x0, y0, x1, y1],
    eaves: eaves,
    pitch: dice.between("pitch", 38, 48),
    ridge: variant === 3 ? "x" : "y",
    overhang: 0.38,
    surface: roofColor,
    items: [
      {
        id: "chimney",
        type: "chimney",
        position: [x0 + bw * 0.24, y0 + depth * 0.64],
        size: [0.5, 0.5],
        surface: "brick:#a98265",
      },
    ],
  });
  // The timber frame: one piece for each wall and storey, so that a look into a storey
  // leaves the frames above it out, and each can be changed or taken away by itself.
  // x, y and z are places on the plot, z from the ground.
  function frame(id, name, cx, cy) {
    var parts = [];
    objects.push({
      id: id,
      type: "custom",
      name: name,
      position: [cx, cy],
      rotation: 0,
      parts: parts,
    });
    return {
      box: function (name, x, y, z, sx, sy, sz, surface) {
        parts.push({
          name: name,
          shape: "box",
          size: [sx, sy, sz],
          at: [x - cx, y - cy, z],
          surface: surface || wood,
        });
      },
      line: function (name, points) {
        parts.push({
          name: name,
          shape: "tube",
          path: points.map(function (p) {
            return [p[0] - cx, p[1] - cy, p[2]];
          }),
          thick: 0.11,
          sharp: true,
          surface: wood,
        });
      },
    };
  }
  var yFront = y0 - 0.28,
    yBack = y1 + 0.2,
    yMid = (y0 + y1) / 2,
    fronts = [],
    backs = [];
  for (var k = 0; k < levels; k++) {
    var base = 0.15 + k * rise;
    var front = frame("f" + k + "-frame-south", "Front timbers", mid, yFront);
    fronts.push(front);
    front.box("sill", mid, yFront, base - 0.12, bw + 0.06, 0.13, 0.14);
    front.box("wall plate", mid, yFront, base + h - 0.08, bw + 0.06, 0.17, 0.17);
    for (var c = 0; c <= 4; c++)
      front.box("post " + c, x0 + (bw * c) / 4, yFront, base, 0.17, 0.17, h - 0.06);
    for (var bay = 0; bay < 4; bay++) {
      if (k === 0 && bay === doorBay) continue;
      var left = x0 + (bw * bay) / 4,
        right = left + bw / 4,
        // Every other brace leans the other way
        leans = (bay + k + variant) % 2 === 0;
      front.line("brace " + bay, [
        [leans ? left + 0.08 : right - 0.08, yFront, base + 0.2],
        [leans ? right - 0.12 : left + 0.12, yFront, base + 0.76],
      ]);
    }
    var back = frame("f" + k + "-frame-north", "Back timbers", mid, yBack);
    backs.push(back);
    back.box("rail", mid, yBack, base + h - 0.14, bw, 0.13, 0.16);
    for (var b = 0; b <= 4; b++)
      if (b !== 2)
        back.box("post " + b, x0 + (bw * b) / 4, yBack, base, 0.16, 0.16, h - 0.08);
    for (var side = 0; side < 2; side++) {
      var sx = side === 0 ? x0 - 0.2 : x1 + 0.2;
      var beside = frame(
        "f" + k + (side === 0 ? "-frame-west" : "-frame-east"),
        side === 0 ? "West timbers" : "East timbers",
        sx,
        yMid,
      );
      beside.box("rail", sx, yMid, base + h - 0.14, 0.13, depth, 0.16);
      beside.box("sill", sx, yMid, base + 0.1, 0.12, depth, 0.14);
      for (var p = 0; p < 3; p++)
        beside.box("post " + p, sx, y0 + (depth * p) / 2, base, 0.16, 0.17, h - 0.08);
      for (var half = 0; half < 2; half++) {
        var from = y0 + (depth * half) / 2;
        beside.box("stud " + half, sx, from + depth / 6, base, 0.14, 0.16, h - 0.08);
        beside.line("brace " + half, [
          [sx, from + 0.2, base + 0.2],
          [sx, from + depth / 6 - 0.1, base + 0.78],
        ]);
      }
    }
  }
  var doorX = x0 + doorAt;
  var porch = frame("door-frame", "Door frame and hood", doorX, yFront);
  porch.box("left jamb", doorX - 0.61, yFront, 0.15, 0.13, 0.2, 2.25);
  porch.box("right jamb", doorX + 0.61, yFront, 0.15, 0.13, 0.2, 2.25);
  porch.box("lintel", doorX, yFront, 2.37, 1.36, 0.22, 0.15);
  porch.box("hood", doorX, yFront - 0.55, 2.48, 1.65, 0.95, 0.15, roofColor);
  porch.box("threshold", doorX, yFront - 0.49, 0.08, 1.35, 0.76, 0.14, "stone:#a59b85");
  // The gables belong to the frames of the top storey.
  if (roofs[0].type === "gable" && roofs[0].ridge === "y") {
    var apex = eaves + (Math.tan((roofs[0].pitch * Math.PI) / 180) * bw) / 2,
      tie = eaves + Math.min(1.45, (apex - eaves) * 0.42);
    for (var end = 0; end < 2; end++) {
      var gy = end === 0 ? y0 - 0.24 : y1 + 0.22,
        gable = end === 0 ? fronts[levels - 1] : backs[levels - 1];
      gable.line("left rafter", [
        [x0 + 0.2, gy, eaves + 0.08],
        [mid, gy, apex - 0.12],
      ]);
      gable.line("right rafter", [
        [x1 - 0.2, gy, eaves + 0.08],
        [mid, gy, apex - 0.12],
      ]);
      gable.box("tie", mid, gy, tie, bw * 0.56, 0.13, 0.14);
      gable.box("king post", mid, gy, tie, 0.14, 0.14, Math.max(0.4, apex - eaves - 1.55));
    }
  }
  // A carved bay on the first floor
  if (variant === 0 || variant === 4) {
    var bx = x0 + bw * 0.73,
      by = y0 - 0.48;
    fronts[1].box("bay sill", bx, by, 3.15, bw * 0.36, 0.5, 0.18);
    for (var pillar = 0; pillar < 2; pillar++)
      fronts[1].box("bay pillar " + pillar, x0 + bw * (0.56 + pillar * 0.34), by, 3.3, 0.13, 0.13, 1.1);
    fronts[1].box("bay cap", bx, by, 4.35, bw * 0.38, 0.55, 0.13);
  }
  var zone = [
    [x0, y0 - 0.85],
    [x1, y0 - 0.85],
    [x1, y0 - 0.25],
    [x0, y0 - 0.25],
  ];
  return {
    version: 1,
    name: houseName,
    scene: {
      time: "day",
      season: "summer",
      snowfall: false,
      ground: "grass",
      plot: [0, 0, W, D],
      zones: [
        {
          id: "front-path",
          name: "Cobblestone apron",
          outline: zone,
          surface: "stone:#b0a694",
        },
      ],
    },
    materials: {},
    floors: floors,
    roofs: roofs,
    objects: objects,
  };
}
