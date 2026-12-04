// The Altar on The Eight with its boss, model only (no three.js). The layout is Rob's (biomes/eight.js, real metres
// from eight.py; the arena in arenas.js builds its floors, bands and walls); this file adds what moves in the boss
// round, as plain numbers each frame. One stage value s from 0 to 3 drives everything:
//   0       RUN       the horde round. No boss; the boss pads are sunk into the floor under their columns.
//   0 → 1   ARRIVAL   the mega portal opens high over the centre; the eight pads rise to their tops (crown 21 m on the
//                     diagonals, spire 27 m on the cardinals) while it opens; the Leviathan comes down out of it and
//                     settles over the origin; the portal shuts behind it.
//   1 → 2   PHASE 1   it hovers, stationary. Eight eyes open on the mantle's top (the weak points, 16 to 18 m up: shoot
//                     them from the pads). Ring volleys.
//   2 → 3   PHASE 2   spiral volleys. At 2.75 it dies: it sinks and comes apart, and the pads sink after it.
// Creature sizes are fixed (mantle radius 10 m, underside 8 m, crown 18 m; BOSS in eight.js). The tentacles hang and
// drift and never attack. The arena is metric, so `scale` is ignored (the stage never stretches).
import {A, A_T, BOSS, BOSS_PADS, eightLayout, STEP} from '../biomes/eight.js';
import {seg, v} from './rig.js';

const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;
export const SPEC = {
  // the player's jump on The Eight (Rob's numbers): a plain jump clears a 2.26 m ledge, a double jump peaks at 7.8 m
  jump: {plain: 2.26, peak: 7.8, run: 12, gravity: 18},
  // the mantle's profile [radius, height]: a jellyfish bell, underside 8, widest 10 low on the rim (about 9.6), a
  // shoulder ring about 6.5 m out at 16.5 where the eyes sit, crown 18 (the arena's placeholder lathe is widest at 11;
  // a straight side there read as a barrel in review)
  mantle: [[0.01, 8], [6.5, 7.6], [9.5, 8.3], [10, 9.6], [9.7, 11], [9, 12.8], [8, 14.6], [6.9, 16], [5, 17.2], [2.6, 17.8], [0.01, 18]],
  arm: {n: 8, links: 11, linkL: 0.55, rootR: 6.5, r0: 0.75, r1: 0.22, splay: 0.42},
  skull: {r: 3.3, c: [0, 10.2, 8.3]},
  eyeR: 0.75, // an eye's weak-point radius
  portal: {y: 36, r: 13, blocks: 18},
  arriveFrom: 30, // m above its hover it comes out of the portal
  death: [2.75, 2.95],
  padRise: [0.1, 0.6],
  padSink: [2.85, 3],
  padSunk: -1.2, // a sunk pad's top, under the floor
};
export const STATES = [
  {at: 0, name: 'Run', note: 'The horde round. No boss; the boss pads are sunk.'},
  {at: 0.5, name: 'Arrival', note: 'The mega portal opens over the centre, the pads rise, the Leviathan comes down.'},
  {at: 1, name: 'Phase 1', note: 'It hovers over the origin: eight eyes open on the mantle top, ring volleys.'},
  {at: 2, name: 'Phase 2', note: 'Spiral volleys. It dies at the end and the pads sink.'},
];

/** Mantle radius at height y (local, before the bob), from the profile. */
export function mantleR(y) {
  const P = SPEC.mantle;
  if (y <= P[0][1]) return 0;
  for (let i = 0; i < P.length - 1; i++) {
    const [r0, y0] = P[i];
    const [r1, y1] = P[i + 1];
    if ((y - y0) * (y - y1) <= 0 && y1 !== y0) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return 0;
}
const padCentre = (p) => [p.r * Math.cos(rad(p.theta)), -p.r * Math.sin(rad(p.theta))]; // plan (x east, y north) -> world x, z

export function model(s, t) {
  const out = {tubes: [], slabs: [], balls: [], weak: [], pads: [], info: {}};
  const portalOpen = seg(s, 0.05, 0.45) * (1 - seg(s, 0.88, 1));
  const descend = seg(s, 0.4, 0.9);
  const alive = 1 - seg(s, ...SPEC.death);
  const present = s >= 0.4 && s < SPEC.death[1];
  const pad = seg(s, ...SPEC.padRise) * (1 - seg(s, ...SPEC.padSink));
  // --- the pads: tops from sunk to their height
  for (const p of BOSS_PADS) {
    const [x, z] = padCentre(p);
    const top = SPEC.padSunk + (p.top - SPEC.padSunk) * pad;
    out.pads.push({tier: p.tier, theta: p.theta, x, z, top, size: p.size, up: pad});
  }
  // --- the mega portal: a ring of stone blocks high over the centre, irising open
  const P = SPEC.portal;
  out.portal = {y: P.y, r: P.r, open: portalOpen};
  if (portalOpen > 0.001) {
    for (let k = 0; k < P.blocks; k++) {
      const a = (k / P.blocks) * TAU + t * 0.05;
      const r = P.r * (0.35 + 0.65 * portalOpen);
      out.slabs.push({k: 'stone', p: [Math.cos(a) * r, P.y + 0.4 * Math.sin(t * 1.3 + k), Math.sin(a) * r], up: [0, 1, 0], fwd: [Math.cos(a), 0, Math.sin(a)], s: [2 * r * Math.sin(Math.PI / P.blocks) * 1.1, 1.6, 2.2]});
    }
  }
  // --- the Leviathan: hover bob, arrival from the portal, the death sink
  const bob = 0.25 * Math.sin(t * 0.6);
  const dy = (1 - descend) * SPEC.arriveFrom + bob - (1 - alive) * 9;
  const sc = 0.15 + 0.85 * alive; // it comes apart: shrinks as it sinks
  const L = (p) => [p[0] * sc, BOSS.underside + (p[1] - BOSS.underside) * sc + dy, p[2] * sc];
  out.boss = {present, dy, sc, alive, centre: L([0, 13, 0])};
  if (present) {
    // plates on the mantle: four rows of big overlapping scales, each on the surface facing out (few and large, so
    // the bell reads, not rows of bricks)
    for (let row = 0; row < 4; row++) {
      const y = 9 + row * 1.8;
      const r = mantleR(y);
      const n = Math.max(6, Math.round((TAU * r) / 4.4));
      const dr = (mantleR(y + 0.2) - mantleR(y - 0.2)) / 0.4; // slope dr/dy
      for (let k = 0; k < n; k++) {
        const a = ((k + (row % 2) * 0.5) / n) * TAU;
        const dir = [Math.cos(a), 0, Math.sin(a)];
        const nrm = v.norm([dir[0], -dr, dir[2]]);
        const p = L(v.add(v.mul(dir, r + 0.12), [0, y, 0]));
        const w = ((TAU * r) / n) * 1.12 * sc;
        out.slabs.push({k: row % 3 === 2 ? 'plateB' : 'plate', p, up: nrm, fwd: [0, 1, 0], s: [w, 0.42 * sc, 2.3 * sc]});
      }
    }
    // the bone ridge down the back and the crown spike
    for (let i = 0; i < 6; i++) {
      const y = 11 + i * 1.3;
      const r = mantleR(y);
      out.slabs.push({k: 'bone', p: L([0, y + 0.3, -r - 0.2]), up: v.norm([0, 0.4, -1]), fwd: [0, 1, 0], s: [0.5 * sc, 0.9 * sc, 1.2 * sc]});
    }
    out.tubes.push({k: 'bone', a: L([0, 17.6, 0]), b: L([0, 20.5, -1.2]), r: 0.35 * sc});
    // eight eyes on the mantle top: the weak points, open while it fights
    const open = s >= 1 && s < SPEC.death[0] ? 1 : 0;
    for (let k = 0; k < BOSS.eyes; k++) {
      const a = ((k + 0.5) / BOSS.eyes) * TAU;
      const dir = [Math.cos(a), 0, Math.sin(a)];
      const c = L(v.add(v.mul(dir, BOSS.eyeR), [0, BOSS.eyeY, 0]));
      out.slabs.push({k: 'socket', p: L(v.add(v.mul(dir, BOSS.eyeR - 0.25), [0, BOSS.eyeY - 0.15, 0])), up: v.norm([dir[0], 1.2, dir[2]]), fwd: dir, s: [1.7 * sc, 0.45 * sc, 1.5 * sc]});
      out.slabs.push({k: 'bone', p: L(v.add(v.mul(dir, BOSS.eyeR - 0.8), [0, BOSS.eyeY + 0.45, 0])), up: v.norm([dir[0], 2, dir[2]]), fwd: dir, s: [1.7 * sc, 0.3 * sc, 0.45 * sc]}); // brow
      out.weak.push({id: `eye${k}`, p: c, open: open * alive, r: SPEC.eyeR});
    }
    // the skull at the front (+z): bone ball, sockets, cheek horns, a hinged jaw, a row of teeth
    const S = SPEC.skull;
    const c = S.c;
    out.balls.push({k: 'bone', p: L(c), r: S.r * sc});
    for (const sx of [-1, 1]) {
      out.slabs.push({k: 'socket', p: L(v.add(c, [sx * 1.3, 0.7, S.r * 0.82])), up: [0, 1, 0], fwd: [0, 0, 1], s: [1.5 * sc, 1.1 * sc, 0.9 * sc]});
      out.balls.push({k: 'glow', p: L(v.add(c, [sx * 1.3, 0.7, S.r * 0.95])), r: 0.32 * sc});
      // horns: from the temples, out and back, then up
      const h0 = v.add(c, [sx * 2.6, 1.6, 0.6]);
      const h1 = v.add(h0, [sx * 2.2, 1.2, -1.4]);
      const h2 = v.add(h1, [sx * 0.4, 2.4, -1.2]);
      out.tubes.push({k: 'bone', a: L(h0), b: L(h1), r: 0.55 * sc}, {k: 'bone', a: L(h1), b: L(h2), r: 0.3 * sc});
    }
    const bite = (s >= 1 ? 0.12 + 0.18 * Math.max(0, Math.sin(t * 2.1)) : 0.05) * alive;
    const hinge = v.add(c, [0, -1.9, 0.6]);
    const jd = [0, -Math.sin(0.5 + bite), Math.cos(0.5 + bite)];
    out.slabs.push({k: 'bone', p: L(v.add(hinge, v.mul(jd, 1.7))), up: [0, Math.cos(0.5 + bite), Math.sin(0.5 + bite)], fwd: jd, s: [3.6 * sc, 0.7 * sc, 3.4 * sc]});
    for (let k = 0; k < 9; k++) {
      const x = -2 + k * 0.5;
      const top = v.add(c, [x, -1.5, S.r * 0.86 - Math.abs(x) * 0.25]);
      out.tubes.push({k: 'bone', a: L(top), b: L(v.add(top, [0, -0.9 + Math.abs(x) * 0.15, 0.15])), r: 0.12 * sc});
    }
    out.info.bite = bite;
    // tentacles: hang from the underside ring, splayed out, drifting; the tips curl up (idle, never attacking)
    const Ar = SPEC.arm;
    for (let k = 0; k < Ar.n; k++) {
      const a = (k / Ar.n) * TAU + TAU / 16;
      const dir = [Math.cos(a), 0, Math.sin(a)];
      const side = [-dir[2], 0, dir[0]];
      let p = v.add(v.mul(dir, Ar.rootR), [0, BOSS.underside - 0.3, 0]);
      const pts = [p];
      let pitch = Ar.splay; // from straight down toward outward
      for (let i = 0; i < Ar.links; i++) {
        const w = Math.sin(t * 0.8 + k * 1.7 - i * 0.45);
        pitch += 0.03 + 0.05 * w * (i / Ar.links) + (i >= Ar.links - 4 ? 0.32 : 0);
        const yaw = 0.18 * Math.sin(t * 0.6 + k * 2.3 - i * 0.3) * (i / Ar.links);
        const d = v.norm(v.add(v.add(v.mul(dir, Math.sin(pitch)), [0, -Math.cos(pitch), 0]), v.mul(side, yaw)));
        p = v.add(p, v.mul(d, Ar.linkL));
        pts.push(p);
      }
      const W = pts.map(L);
      for (let i = 0; i < Ar.links; i++) {
        const r = (Ar.r0 + (Ar.r1 - Ar.r0) * (i / (Ar.links - 1))) * sc;
        out.tubes.push({k: i % 2 ? 'arm' : 'armB', a: W[i], b: W[i + 1], r, round: true});
        if (i % 2 === 0) out.balls.push({k: 'sucker', p: v.add(W[i + 1], v.mul(v.norm(v.sub(W[i + 1], [0, W[i + 1][1], 0])), -r * 0.6)), r: r * 0.55});
      }
      out.balls.push({k: 'glow', p: W[Ar.links], r: 0.3 * sc});
      out.arms = out.arms || [];
      out.arms.push({k, pts: W, local: pts});
    }
  }
  out.info = {...out.info, portalOpen, descend, alive, pad, present};
  return out;
}

// ---------------------------------------------------------------- jump reach (Rob's numbers)
/** Horizontal reach at full run of a double jump that lands on a top h metres above the take-off. */
export function reach(h) {
  const {plain, peak, run, gravity: g} = SPEC.jump;
  if (h > peak) return 0;
  const t1 = Math.sqrt((2 * plain) / g); // up to the first apex
  const t2 = Math.sqrt((2 * (peak - plain)) / g); // the double jump to the peak
  const t3 = Math.sqrt((2 * (peak - h)) / g); // down onto the top
  return run * (t1 + t2 + t3);
}
const d2seg = (p, a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(a[0] + dx * u - p[0], a[1] + dy * u - p[1]);
};
const inPoly = (p, poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
/** Plan gap between two polygons (0 when they overlap). */
export function gap(P, Q) {
  if (P.some((p) => inPoly(p, Q)) || Q.some((q) => inPoly(q, P))) return 0;
  let m = Infinity;
  for (const p of P) for (let i = 0; i < Q.length; i++) m = Math.min(m, d2seg(p, Q[i], Q[(i + 1) % Q.length]));
  for (const q of Q) for (let i = 0; i < P.length; i++) m = Math.min(m, d2seg(q, P[i], P[(i + 1) % P.length]));
  return m;
}

/** The interlocks. Each {name, ok, value}. `scale` is ignored: the arena is metric. */
export function checks(s, t) {
  const m = model(s, t);
  const out = [];
  const LAY = eightLayout();
  // pads: big enough to land on, sunk in the run, at their tops in the fight, clear of the boss and the portal
  for (const p of m.pads) {
    out.push({name: `${p.tier} pad lands a player (>= 4 x 4 m)`, ok: p.size >= 4, value: p.size});
    if (s < SPEC.padRise[0] || s >= SPEC.padSink[1] - 1e-9) out.push({name: `${p.tier} pad sunk under the floor in the run`, ok: p.top <= 0, value: p.top.toFixed(2)});
    if (s >= 1 && s < SPEC.padSink[0]) {
      const want = BOSS_PADS.find((q) => q.theta === p.theta).top;
      out.push({name: `${p.tier} pad at its top in the fight`, ok: Math.abs(p.top - want) < 1e-9, value: p.top.toFixed(2)});
    }
    const inner = Math.hypot(p.x, p.z) - (p.size / 2) * Math.SQRT2;
    out.push({name: `${p.tier} pad clear of the mantle in plan`, ok: inner > Math.max(...SPEC.mantle.map((q) => q[0])) + 1, value: inner.toFixed(2)});
    if (m.portal.open > 0.01) out.push({name: `${p.tier} pad clear under the mega portal`, ok: m.portal.y - 1 - p.top > 3, value: (m.portal.y - 1 - p.top).toFixed(2)});
  }
  if (m.boss.present && s >= 1 && s < SPEC.death[0]) {
    // the body's numbers: underside, crown, mantle radius, the eyes on the top
    const ys = SPEC.mantle.map((q) => q[1] + m.boss.dy);
    out.push({name: 'underside about 8 m up', ok: Math.abs(Math.min(...ys) - BOSS.underside) < 0.6, value: Math.min(...ys).toFixed(2)});
    out.push({name: 'crown about 18 m up', ok: Math.abs(Math.max(...ys) - BOSS.crown) < 0.6, value: Math.max(...ys).toFixed(2)});
    out.push({name: 'mantle radius 10 m', ok: Math.max(...SPEC.mantle.map((q) => q[0])) === BOSS.mantleR, value: BOSS.mantleR});
    for (const w of m.weak) out.push({name: 'eyes on the mantle top, 16 to 18 m up, open', ok: w.p[1] >= 16 && w.p[1] <= 18 && w.open === 1, value: w.p[1].toFixed(2)});
    out.push({name: 'eight eyes', ok: m.weak.length === 8, value: m.weak.length});
    // the crown pads look down on the eyes: a pad top is above every eye
    out.push({name: 'crown pads stand over the eyes (shoot down onto them)', ok: Math.min(...BOSS_PADS.map((q) => q.top)) > Math.max(...m.weak.map((w) => w.p[1])) + 1.8, value: '-'});
    // stationary: the hover centre stays over the origin
    out.push({name: 'hovers over the origin', ok: Math.hypot(m.boss.centre[0], m.boss.centre[2]) < 1e-9, value: '-'});
  }
  if (m.arms) {
    for (const arm of m.arms) {
      const low = Math.min(...arm.pts.map((p) => p[1]));
      if (s >= 1 && s < SPEC.death[0]) out.push({name: 'tentacle tips hang over head height (>= 2.2 m)', ok: low >= 2.2, value: low.toFixed(2)});
      let e = 0;
      for (let i = 0; i < arm.local.length - 1; i++) e = Math.max(e, Math.abs(v.dist(arm.local[i], arm.local[i + 1]) - SPEC.arm.linkL));
      out.push({name: 'tentacle links exact', ok: e < 1e-9, value: e.toExponential(1)});
      const far = Math.max(...arm.pts.map((p) => Math.hypot(p[0], p[2])));
      out.push({name: 'tentacles stay over the centre floor (never reach the terraces)', ok: far < A - 2, value: far.toFixed(2)});
    }
  }
  // the climb, with Rob's jump: floor -> terrace (needs the double), floor -> low band, low -> high band (they overlap
  // in plan), high band -> crown pad, crown -> spire
  const J = SPEC.jump;
  out.push({name: 'terrace needs the double jump (above a plain ledge, under the peak)', ok: STEP > J.plain && STEP <= J.peak, value: STEP});
  const low = LAY.bands.filter((b) => b.top === 7.5);
  const high = LAY.bands.filter((b) => b.top === 15);
  out.push({name: 'low band 7.5 m reachable from the floor', ok: low[0].top <= J.peak, value: `${low[0].top} <= ${J.peak}`});
  const lh = Math.min(...low.flatMap((a) => high.flatMap((b) => a.polys.flatMap((p) => b.polys.map((q) => gap(p, q)))))) ;
  out.push({name: 'high band 15 m reachable from the low band (7.5 up, overlapping in plan)', ok: high[0].top - low[0].top <= J.peak && lh <= reach(high[0].top - low[0].top), value: `gap ${lh.toFixed(1)} m`});
  if (s >= 1 && s < SPEC.padSink[0]) {
    const quad = (p) => LAY.padQuad(BOSS_PADS.find((q) => q.theta === p.theta));
    const crown = m.pads.filter((p) => p.tier === 'Crown');
    const spire = m.pads.filter((p) => p.tier === 'Spire');
    for (const c of crown) {
      const g = Math.min(...high.flatMap((b) => b.polys.map((q) => gap(quad(c), q))));
      out.push({name: 'each crown pad reachable from a high band', ok: c.top - 15 <= J.peak && g <= reach(c.top - 15) - 1, value: `${g.toFixed(1)} m of ${reach(c.top - 15).toFixed(1)}`});
    }
    for (const sp of spire) {
      const g = Math.min(...crown.map((c) => gap(quad(sp), quad(c))));
      out.push({name: 'each spire pad reachable from a crown pad', ok: sp.top - crown[0].top <= J.peak && g <= reach(sp.top - crown[0].top) - 1, value: `${g.toFixed(1)} m of ${reach(sp.top - crown[0].top).toFixed(1)}`});
    }
  }
  out.push({name: 'the terraces ring the centre floor (40 to 54 m)', ok: A === 40 && A_T === 54, value: `${A}-${A_T}`});
  return out;
}
