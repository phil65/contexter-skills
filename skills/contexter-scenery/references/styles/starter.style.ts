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
    doorAt = (bw * (doorBay + 0.5)) / 4,
    doorLocal = doorAt - bw / 2;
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
  var parts = [];
  function box(name, x, y, z, sx, sy, sz, surface) {
    parts.push({
      name: name,
      shape: "box",
      size: [sx, sy, sz],
      at: [x, y, z],
      surface: surface,
    });
  }
  function tube(name, points, t, surface) {
    parts.push({
      name: name,
      shape: "tube",
      path: points,
      thick: t,
      sharp: true,
      surface: surface,
    });
  }
  // The full-height posts, rails, and irregular braces make the timber structure legible at street distance.
  for (var k = 0; k < levels; k++) {
    var base = 0.15 + k * rise;
    box("sill-" + k, 0, 0, base - 0.12, bw + 0.06, 0.13, 0.14, wood);
    box("wall-plate-" + k, 0, 0, base + h - 0.08, bw + 0.06, 0.17, 0.17, wood);
    for (var c = 0; c <= 4; c++) {
      var xx = -bw / 2 + (bw * c) / 4;
      box("post-" + k + "-" + c, xx, 0, base, 0.17, 0.17, h - 0.06, wood);
    }
    for (var c2 = 0; c2 < 4; c2++) {
      var left = -bw / 2 + (bw * c2) / 4,
        right = left + bw / 4;
      if (k === 0 && c2 === doorBay) continue;
      if ((c2 + k + variant) % 2 === 0) {
        tube(
          "brace-" + k + "-" + c2,
          [
            [left + 0.08, 0, base + 0.2],
            [right - 0.12, 0, base + 0.76],
          ],
          0.105,
          wood,
        );
      } else {
        tube(
          "brace-" + k + "-" + c2,
          [
            [right - 0.08, 0, base + 0.2],
            [left + 0.12, 0, base + 0.76],
          ],
          0.105,
          wood,
        );
      }
    }
  }
  box("door-jamb-left", doorLocal - 0.61, 0, 0.15, 0.13, 0.2, 2.25, wood);
  box("door-jamb-right", doorLocal + 0.61, 0, 0.15, 0.13, 0.2, 2.25, wood);
  box("door-lintel", doorLocal, 0, 2.37, 1.36, 0.22, 0.15, wood);
  box("door-hood", doorLocal, -0.55, 2.48, 1.65, 0.95, 0.15, roofColor);
  box("threshold", doorLocal, -0.49, 0.08, 1.35, 0.76, 0.14, "stone:#a59b85");
  for (var part of parts) {
    if (part.at) part.at[0] += bw / 2;
    if (part.path) for (var point of part.path) point[0] += bw / 2;
  }
  function sideBox(name, x, y, z, sx, sy, sz) {
    parts.push({
      name: name,
      shape: "box",
      size: [sx, sy, sz],
      at: [x - x0, y - (y0 - 0.28), z],
      surface: wood,
    });
  }
  for (var story = 0; story < levels; story++) {
    var base2 = 0.15 + story * rise;
    for (var side = 0; side < 2; side++) {
      var bx = side === 0 ? x0 - 0.2 : x1 + 0.2;
      sideBox(
        "side-rail-" + story + "-" + side,
        bx,
        (y0 + y1) / 2,
        base2 + h - 0.14,
        0.13,
        depth,
        0.16,
      );
      sideBox(
        "side-sill-" + story + "-" + side,
        bx,
        (y0 + y1) / 2,
        base2 + 0.1,
        0.12,
        depth,
        0.14,
      );
      for (var post = 0; post <= 4; post += 2)
        sideBox(
          "side-post-" + story + "-" + side + "-" + post,
          bx,
          y0 + (depth * post) / 4,
          base2,
          0.16,
          0.17,
          h - 0.08,
        );
    }
    sideBox(
      "rear-rail-" + story,
      (x0 + x1) / 2,
      y1 + 0.2,
      base2 + h - 0.14,
      bw,
      0.13,
      0.16,
    );
    for (var post2 = 0; post2 <= 4; post2++)
      if (post2 !== 2)
        sideBox(
          "rear-post-" + story + "-" + post2,
          x0 + (bw * post2) / 4,
          y1 + 0.2,
          base2,
          0.16,
          0.16,
          h - 0.08,
        );
  }
  function frameLine(name, points) {
    parts.push({
      name: name,
      shape: "tube",
      path: points.map(function (p) {
        return [p[0] - x0, p[1] - (y0 - 0.28), p[2]];
      }),
      thick: 0.11,
      sharp: true,
      surface: wood,
    });
  }
  for (var st = 0; st < levels; st++) {
    var bz = 0.15 + st * rise;
    for (var sd = 0; sd < 2; sd++) {
      var xx = sd === 0 ? x0 - 0.2 : x1 + 0.2;
      for (var bay = 0; bay < 2; bay++) {
        var ya = y0 + (depth * bay) / 2,
          yb = ya + depth / 2;
        sideBox(
          "long-wall-post-" + st + "-" + sd + "-" + bay,
          xx,
          ya + depth / 6,
          bz,
          0.14,
          0.16,
          h - 0.08,
        );
        frameLine("long-wall-brace-" + st + "-" + sd + "-" + bay, [
          [xx, ya + 0.2, bz + 0.2],
          [xx, ya + depth / 6 - 0.1, bz + 0.78],
        ]);
      }
    }
  }
  if (roofs[0].type === "gable" && roofs[0].ridge === "y") {
    var apex = eaves + (Math.tan((roofs[0].pitch * Math.PI) / 180) * bw) / 2;
    for (var end = 0; end < 2; end++) {
      var gy = end === 0 ? y0 - 0.24 : y1 + 0.22;
      frameLine("gable-left-" + end, [
        [x0 + 0.2, gy, eaves + 0.08],
        [(x0 + x1) / 2, gy, apex - 0.12],
      ]);
      frameLine("gable-right-" + end, [
        [x1 - 0.2, gy, eaves + 0.08],
        [(x0 + x1) / 2, gy, apex - 0.12],
      ]);
      sideBox(
        "gable-tie-" + end,
        (x0 + x1) / 2,
        gy,
        eaves + Math.min(1.45, (apex - eaves) * 0.42),
        bw * 0.56,
        0.13,
        0.14,
      );
      sideBox(
        "gable-king-post-" + end,
        (x0 + x1) / 2,
        gy,
        eaves + Math.min(1.45, (apex - eaves) * 0.42),
        0.14,
        0.14,
        Math.max(0.4, apex - eaves - 1.55),
      );
    }
  }
  if (variant === 0 || variant === 4) {
    sideBox("carved-bay-sill", x0 + bw * 0.73, y0 - 0.48, 3.15, bw * 0.36, 0.5, 0.18);
    for (var pillar = 0; pillar < 2; pillar++)
      sideBox(
        "bay-pillar-" + pillar,
        x0 + bw * (0.56 + pillar * 0.34),
        y0 - 0.48,
        3.3,
        0.13,
        0.13,
        1.1,
      );
    sideBox("carved-bay-cap", x0 + bw * 0.73, y0 - 0.48, 4.35, bw * 0.38, 0.55, 0.13);
  }
  objects.push({
    id: "front-timbers",
    type: "custom",
    name: "Exposed oak frame",
    position: [x0, y0 - 0.28],
    rotation: 0,
    parts: parts,
  });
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
