// The Eight: Rob's octagon whitebox for The Altar (dfl-slumber feature/art, Level 26,
// scripts/levels/blockout/arenas/eight.py). Same numbers and the same clipping as that script, in plan
// coordinates: x east, y north, metres. The 3D arena (arenas.js) and the teardown sheet's plan and section
// both read this, so they cannot drift apart. Rob owns these numbers; only BOSS_PADS is new (a proposal).

export const A = 40; // centre floor apothem
export const TERRACE = 14;
export const HALL = 16;
export const A_T = A + TERRACE; // 54, terrace outer flat
export const A_H = A_T + HALL; // 70, hall outer flat, inner face of the wall
export const STEP = 2.5;
export const GAP = 12;
export const HALF = GAP / 2;
export const POCKET_A = 20; // 40 flat to flat
export const R_P = A_T + POCKET_A; // 74, pocket centre on the diagonals
export const WALL_H = 32;
export const WALL_T = 4;
export const SLAB = 0.5;
const COS22 = Math.cos(Math.PI / 8);
const rad = (d) => (d * Math.PI) / 180;

/** theta in degrees; axis 'x' or 'y' is the cardinal slot axis, null on a diagonal. */
export const SIDES = [
  ['E', 0, 'y'], ['NE', 45, null], ['N', 90, 'x'], ['NW', 135, null],
  ['W', 180, 'y'], ['SW', 225, null], ['S', 270, 'x'], ['SE', 315, null],
];
export const POCKETS = [['NE', 45], ['NW', 135], ['SW', 225], ['SE', 315]];

export const sideQuad = (aIn, aOut, theta) => {
  const rIn = aIn / COS22;
  const rOut = aOut / COS22;
  const a0 = rad(theta - 22.5);
  const a1 = rad(theta + 22.5);
  return [
    [rIn * Math.cos(a0), rIn * Math.sin(a0)],
    [rIn * Math.cos(a1), rIn * Math.sin(a1)],
    [rOut * Math.cos(a1), rOut * Math.sin(a1)],
    [rOut * Math.cos(a0), rOut * Math.sin(a0)],
  ];
};

export const octagon = (cx, cy, apothem, rotation) => {
  const r = apothem / COS22;
  return Array.from({length: 8}, (_, k) => [cx + r * Math.cos(rad(rotation + 22.5 + k * 45)), cy + r * Math.sin(rad(rotation + 22.5 + k * 45))]);
};

const octNormals = (rotation) => Array.from({length: 8}, (_, k) => [Math.cos(rad(rotation + k * 45)), Math.sin(rad(rotation + k * 45))]);
const OCT_N = octNormals(0);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function clip(poly, keep, cross) {
  const out = [];
  let prev = poly[poly.length - 1];
  let prevIn = keep(prev);
  for (const cur of poly) {
    const curIn = keep(cur);
    if (curIn !== prevIn) out.push(cross(prev, cur));
    if (curIn) out.push(cur);
    prev = cur;
    prevIn = curIn;
  }
  if (out.length >= 2 && dist(out[0], out[out.length - 1]) < 1e-6) out.pop();
  return out.length >= 3 ? out : [];
}

/** Keep the side of a constant-x or constant-y line. sign 1 keeps >= limit, -1 keeps <=. */
export function clipAxis(poly, axis, sign, limit) {
  const i = axis === 'x' ? 0 : 1;
  return clip(
    poly,
    (p) => (p[i] - limit) * sign >= -1e-6,
    (a, b) => {
      const d = b[i] - a[i];
      return lerp(a, b, Math.abs(d) < 1e-9 ? 0 : (limit - a[i]) / d);
    },
  );
}

function clipInside(a, b, c, apothem, normals) {
  let t0 = 0;
  let t1 = 1;
  const ax = a[0] - c[0];
  const ay = a[1] - c[1];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  for (const [nx, ny] of normals) {
    const an = ax * nx + ay * ny;
    const dn = dx * nx + dy * ny;
    if (Math.abs(dn) < 1e-9) {
      if (an > apothem + 1e-4) return null;
      continue;
    }
    const t = (apothem - an) / dn;
    if (dn > 0) t1 = Math.min(t1, t);
    else t0 = Math.max(t0, t);
    if (t0 > t1 + 1e-7) return null;
  }
  return [Math.max(0, t0), Math.min(1, t1)];
}

function outside(a, b, c, apothem, normals, eps = 0.02) {
  const hit = clipInside(a, b, c, apothem, normals);
  if (!hit) return dist(a, b) > 0.4 ? [[a, b]] : [];
  const [t0, t1] = hit;
  const pieces = [];
  if (t0 > eps) pieces.push([a, lerp(a, b, t0)]);
  if (t1 < 1 - eps) pieces.push([lerp(a, b, t1), b]);
  return pieces.filter((p) => dist(...p) > 0.4);
}

/** A wall on segment a->b, 4 m thick to its right (outward on a CCW boundary). */
const wallQuad = ([a, b]) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const ox = (dy / l) * WALL_T;
  const oy = (-dx / l) * WALL_T;
  return [a, b, [b[0] + ox, b[1] + oy], [a[0] + ox, a[1] + oy]];
};

/** Boss-round pads (approved by Ops 2026-12-04). rise: boss health at which the pad rises in (1 = boss appears). */
export const BOSS_PADS = [
  ...[45, 225].map((d) => ({tier: 'Crown', top: 21, r: 24, theta: d, size: 6, rise: 1})),
  ...[135, 315].map((d) => ({tier: 'Crown', top: 21, r: 24, theta: d, size: 6, rise: 0.67})),
  ...[0, 90, 180, 270].map((d) => ({tier: 'Spire', top: 27, r: 16, theta: d, size: 6, rise: 0.34})),
];

/** The Altar boss on The Eight (Ops, 2026-12-04): stationary pattern shooter on the Leviathan body. */
export const BOSS = {mantleR: 10, underside: 8, crown: 18, eyes: 8, eyeR: 6.5, eyeY: 16.5};

export const PORTALS = [{r: 40, y: 33, n: 16}, {r: 66, y: 33, n: 16}];

/** Every piece of The Eight in plan. Polygons are [[x, y], ...] CCW from above; tops in metres. */
export function eightLayout() {
  const terraces = [];
  for (const [, theta, axis] of SIDES) {
    const q = sideQuad(A, A_T, theta);
    if (!axis) terraces.push(q);
    else terraces.push(clipAxis(q, axis, 1, HALF), clipAxis(q, axis, -1, -HALF));
  }
  const inner = A - 1;
  const outer = A_T + 0.4;
  const g = (GAP + 0.1) / 2;
  const mouths = [
    [[-g, inner], [g, inner], [g, outer], [-g, outer]],
    [[-g, -outer], [g, -outer], [g, -inner], [-g, -inner]],
    [[inner, -g], [outer, -g], [outer, g], [inner, g]],
    [[-outer, -g], [-inner, -g], [-inner, g], [-outer, g]],
  ];
  const hall = SIDES.map(([, theta]) => sideQuad(A_T - 0.15, A_H, theta));
  const pockets = POCKETS.map(([name, deg]) => {
    const c = [R_P * Math.cos(rad(deg)), R_P * Math.sin(rad(deg))];
    return {name, centre: c, normals: octNormals(deg), verts: octagon(c[0], c[1], POCKET_A, deg)};
  });
  // outer walls: the hall octagon minus the pocket mouths
  const walls = [];
  const ov = octagon(0, 0, A_H, 0);
  for (let i = 0; i < 8; i++) {
    let pieces = [[ov[i], ov[(i + 1) % 8]]];
    for (const p of pockets) pieces = pieces.flatMap(([a, b]) => outside(a, b, p.centre, POCKET_A, p.normals));
    walls.push(...pieces);
  }
  // mouth walls: pocket edges that cross the hall
  for (const p of pockets) {
    for (let i = 0; i < 8; i++) {
      const a = p.verts[i];
      const b = p.verts[(i + 1) % 8];
      const hit = clipInside(a, b, [0, 0], A_H, OCT_N);
      if (!hit) continue;
      walls.push(...outside(lerp(a, b, hit[0]), lerp(a, b, hit[1]), [0, 0], A_T, OCT_N, 0.05));
    }
  }
  const band = (name, aIn, aOut, top, sides, shoulders) => ({
    name,
    top,
    aIn,
    aOut,
    polys: [...sides.map((t) => sideQuad(aIn, aOut, t)), ...shoulders.map(([t, axis, sign]) => clipAxis(sideQuad(aIn, aOut, t), axis, sign, sign * HALF))],
  });
  const bands = [
    band('Low band N', 26, 36, 7.5, [45, 90, 135], [[0, 'y', 1], [180, 'y', 1]]),
    band('Low band S', 26, 36, 7.5, [225, 270, 315], [[0, 'y', -1], [180, 'y', -1]]),
    band('High band E', 32, 50, 15, [45, 0, 315], [[90, 'x', 1], [270, 'x', 1]]),
    band('High band W', 32, 50, 15, [135, 180, 225], [[90, 'x', -1], [270, 'x', -1]]),
  ];
  return {
    floor: octagon(0, 0, A + 0.15, 0),
    terraces,
    mouths,
    hall,
    pockets,
    walls: walls.map(wallQuad),
    bands,
    pads: BOSS_PADS,
    padQuad: (p) => {
      const cx = p.r * Math.cos(rad(p.theta));
      const cy = p.r * Math.sin(rad(p.theta));
      const h = p.size / 2;
      const c = Math.cos(rad(p.theta));
      const s = Math.sin(rad(p.theta));
      return [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
    },
  };
}

/**
 * Jump pads (GH-579, eight.py _jump_pads on claude/project-thread-238fsr 27364ea7 plus the terrace pads in 5vme7d bcdf715cc, 2026-12-07): ToTarget launch pads so the
 * base jump climbs floor -> low band -> high band -> crown pads, and the spires launch from the bands.
 * from/to are [x, y, top] in plan metres; the flight peaks `apex` above the higher end.
 * gate: the boss pad a pad lands on. Those launch only while that boss pad is fully up (BossPadDriver.IsUp).
 */
const at = (bearing, out, side) => {
  const b = rad(bearing);
  return [out * Math.cos(b) - side * Math.sin(b), out * Math.sin(b) + side * Math.cos(b)];
};
export const JUMP_PADS = (() => {
  const LOW = 7.5;
  const HIGH = 15;
  const pads = [];
  for (const [tag, sy] of [['N', 1], ['S', -1]]) {
    for (const [side, sx] of [['E', 1], ['W', -1]]) pads.push({name: `Floor ${tag}${side}`, from: [6 * sx, 20 * sy, 0], to: [9 * sx, 30 * sy, LOW], apex: 1.5, gate: null});
  }
  for (const [name, bearing] of [['NE', 45], ['NW', 135], ['SW', 225], ['SE', 315]]) {
    const toward = name === 'NE' || name === 'SW' ? 1 : -1;
    pads.push({name: `Low ${name}`, from: [...at(bearing, 27.5, 5 * toward), LOW], to: [...at(bearing, 38, 5 * toward), HIGH], apex: 3.5, gate: null});
    pads.push({name: `High ${name}`, from: [...at(bearing, 37, -4 * toward), HIGH], to: [...at(bearing, 24, 0), 21], apex: 1.5, gate: `Crown ${name}`});
  }
  // terraces (bcdf715cc): one pad per 2.5 m terrace, 4 m inside the floor edge, landing mid-terrace
  for (const [name, bearing] of [['NE', 45], ['NW', 135], ['SW', 225], ['SE', 315]]) {
    pads.push({name: `Terrace ${name}`, from: [...at(bearing, A - 4, 0), 0], to: [...at(bearing, A + TERRACE / 2, 0), STEP], apex: 1.5, gate: null});
  }
  for (const [name, bearing] of [['E', 0], ['N', 90], ['W', 180], ['S', 270]]) {
    [12.75, -12.75].forEach((side, k) => pads.push({name: `Terrace ${name}${k}`, from: [...at(bearing, A - 4, side), 0], to: [...at(bearing, A + TERRACE / 2, side), STEP], apex: 1.5, gate: null}));
  }
  for (const [name, bearing, out, top] of [['E', 0, 36, HIGH], ['W', 180, 36, HIGH], ['N', 90, 33, LOW], ['S', 270, 33, LOW]]) {
    [4, -4].forEach((side, k) => pads.push({name: `Spire ${name}${k}`, from: [...at(bearing, out, side), top], to: [...at(bearing, 16, 0), 27], apex: 1.5, gate: `Spire ${name}`}));
  }
  return pads;
})();
