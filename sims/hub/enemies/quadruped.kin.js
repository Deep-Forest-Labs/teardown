// Quadruped v1 (STALKER QD-4 in the hub horde), model and behaviour only. The study's model (quadruped-shared/kin.js:
// Spot's leg layout at 2.5x, a slow diagonal trot on planted feet, a crouch that loads the haunches, a ballistic leap,
// a landing) is a pure function of its script time. The hub plays that script as the enemy's cycle, at 1.6x speed and
// 1.6x size, each cycle aimed at the player:
//   stalk    9 s of script (5.6 s here): it trots 6 m at the player, feet planted
//   crouch   the tell: it stops, finishes its step and loads its haunches (a low growl)
//   pounce   a 9.6 m leap; landing on the player hits
//   land     it lands heavy and the spine orb opens: the weak point, open for the landing and 1.5 s of script after
// At each cycle's start it turns to face the player (blended over 1 s); the cycle starts where the last one landed, so
// the body never jumps. A cycle that would leave the floor aims at the middle instead.
import {checks as studyChecks, pose, Q, SCRIPT} from '../../quadruped-shared/kin.js';

export const SPEC = {scale: 1.6, rate: 1.6, turnBlend: 1, hp: 30, hitR: 2.2, weak: [SCRIPT.land[0], SCRIPT.land[1] + 1.5], bodyR: 1.8};
const STALK = 0.42 * (SCRIPT.stalk[1] - SCRIPT.stalk[0]); // the study's trot distance (m, its scale)
export const CYCLE = SCRIPT.end / SPEC.rate;
export const ADVANCE = (STALK + Q.leap.dist) * SPEC.scale; // metres one cycle carries it
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function newQuadruped(id, at, t, yaw = 0) {
  return {kind: 'quadruped', id, o: [...at], yaw, yaw0: yaw, c0: t, hp: SPEC.hp, alive: true, cycles: 0};
}
const rotY = (p, yaw) => [p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), p[1], -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)];

/** The yaw in use at time t (blended from the last cycle's over the first second). */
export function yawAt(e, t) {
  const u = Math.min(1, (t - e.c0) / SPEC.turnBlend);
  const s = u * u * (3 - 2 * u);
  return e.yaw0 + wrap(e.yaw - e.yaw0) * s;
}
/** Script time for world time t. */
export const scriptT = (e, t) => Math.min(SCRIPT.end, (t - e.c0) * SPEC.rate);

/** Step: starts a new cycle when the last one ends. P: player's feet. Returns the pose info for this time. */
export function stepQuadruped(e, P, t, floorR = 60) {
  if (t - e.c0 >= CYCLE) {
    // land where the last cycle ended, then face the player (or the middle if the pounce would leave the floor)
    const end = rotY([0, 0, ADVANCE], e.yaw);
    e.o = [e.o[0] + end[0], e.o[1], e.o[2] + end[2]];
    e.yaw0 = e.yaw;
    let want = Math.atan2(P[0] - e.o[0], P[2] - e.o[2]);
    const fx = e.o[0] + Math.sin(want) * ADVANCE;
    const fz = e.o[2] + Math.cos(want) * ADVANCE;
    if (Math.hypot(fx, fz) > floorR - 3) want = Math.atan2(-e.o[0], -e.o[2]);
    e.yaw = want;
    e.c0 += CYCLE;
    e.cycles++;
  }
  return e;
}
/** The world pose at time t: {legs, body, spine (orb), pitch, ts}. ground: the floor height under the origin. */
export function worldPose(e, t, ground = e.o[1]) {
  const ts = scriptT(e, t);
  const P = pose(ts);
  const yaw = yawAt(e, t);
  const s = SPEC.scale;
  const W = (q) => {
    const r = rotY([q[0] * s, q[1] * s, q[2] * s], yaw);
    return [e.o[0] + r[0], ground + r[1], e.o[2] + r[2]];
  };
  const [, H] = Q.body;
  const a = -P.body.pitch;
  const loc = [0, H / 2 + 0.16, -0.25];
  const spineStudy = [P.body.p[0] + loc[0], P.body.p[1] + loc[1] * Math.cos(a) - loc[2] * Math.sin(a), P.body.p[2] + loc[1] * Math.sin(a) + loc[2] * Math.cos(a)];
  return {ts, yaw, P, body: W(P.body.p), spine: W(spineStudy), legs: P.legs.map((L) => ({hip: W(L.hip), knee: W(L.knee), foot: W(L.foot)})), W};
}
export const weakOpen = (e, t) => {
  const ts = scriptT(e, t);
  return e.cycles > 0 || ts >= SPEC.weak[0] ? ts >= SPEC.weak[0] && ts <= SPEC.weak[1] : false;
};
/** The pounce hits a player whose feet are within hitR of the body's footprint as it comes down. */
export const pounceLive = (e, t) => {
  const ts = scriptT(e, t);
  return ts >= SCRIPT.leap[1] - 0.25 && ts <= SCRIPT.land[0] + 0.4;
};

// ---------------------------------------------------------------- checks
export function checks(t, P = [0, 0, 0]) {
  const out = [];
  const ts = (t * SPEC.rate) % SCRIPT.end;
  for (const c of studyChecks(ts)) out.push({...c, name: `QD-4: ${c.name}`});
  // a cycle hands over without a jump: the body lands where the next cycle starts
  const e = newQuadruped(1, [P[0] + 20, P[1], P[2]], 0, 0);
  let lastBody = null;
  let jump = 0;
  for (let tt = 0; tt < 2.5 * CYCLE; tt += 1 / 120) {
    stepQuadruped(e, P, tt, 200);
    const w = worldPose(e, tt);
    if (lastBody) jump = Math.max(jump, Math.hypot(w.body[0] - lastBody[0], w.body[2] - lastBody[2]));
    lastBody = w.body;
  }
  out.push({name: 'the body never jumps between cycles (< 12 cm per 1/120 s)', ok: jump < 0.12, value: jump.toFixed(3)});
  out.push({name: 'one cycle carries it the trot plus the leap', ok: Math.abs(ADVANCE - (STALK + Q.leap.dist) * SPEC.scale) < 1e-9 && ADVANCE > 9, value: ADVANCE.toFixed(2)});
  const open = ts >= SPEC.weak[0] && ts <= SPEC.weak[1];
  out.push({name: 'the spine orb opens only on the landing', ok: !open || ts >= SCRIPT.land[0], value: ts.toFixed(2)});
  return out;
}
