// Wandering spawner v1 (WANDERER WS-3 in the hub horde), model and behaviour only. The study's machine
// (spawner-shared/kin.js): one crankshaft drives eight Jansen legs, a Geneva drive that indexes the rotary airlock one
// pocket per crank turn, and a bellows squeezed just before each index (the tell, the deep pulse). Given the card's
// rule, stepped by dt:
//   wander   the crank turns at 0.3 rev/s; the body walks the legs' stance speed (no slip), steering at most 0.3 rad/s
//            toward a point it picks on the floor every 9 s
//   pour     every Geneva index pours tier + 1 swarm skulls straight up out of the hive dome; they join the horde
//   weak     tier 1, 2, 3 carry 2, 3, 4 red crystals round the dome. The hull and legs are unhittable; when the last
//            crystal breaks it dies
// Study frame: the walker goes toward -x (BODY_PER_RAD < 0), y up. Our frame: yaw 0 faces +z, so a study point
// (x, y, z) sits at (z, y, -(x - body x)) times the tier's scale.
import {BODY_PER_RAD, checks as studyChecks, GENEVA, pose} from '../../spawner-shared/kin.js';

const TAU = Math.PI * 2;
export const SPEC = {
  rps: 0.3,
  turn: 0.3,
  regoal: 9,
  crystalHp: 10,
  tiers: {1: {scale: 1.2, crystals: 2}, 2: {scale: 1.45, crystals: 3}, 3: {scale: 1.7, crystals: 4}},
  dome: {x: -0.55, y: 3.705, r: 0.95}, // the hive dome in the study frame (spawner-shared/machine.js)
  bodyR: 2.4, // study metres: the hull soaks shots inside this round the dome
};
const SPAN = Math.PI / 2 - Math.PI / GENEVA.n; // the Geneva pin leaves its slot here: the pocket is delivered
const rnd = (n) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

export function newWS3(id, at, t, tier = 1, yaw = 0) {
  const T = SPEC.tiers[tier] || SPEC.tiers[1];
  return {kind: 'ws3', id, tier, scale: T.scale, p: [...at], yaw, theta: 0, goal: null, nextGoal: t, alive: true, crystals: Array(T.crystals).fill(SPEC.crystalHp), poured: 0};
}

/** The crystal sockets in the study frame: evenly round the dome at 40 degrees up, the first one forward. */
export function crystalsLocal(n) {
  const {x, y, r} = SPEC.dome;
  return Array.from({length: n}, (_, i) => {
    const a = (i / n) * TAU + Math.PI; // the first faces -x, the walking direction
    const e = (40 * Math.PI) / 180;
    return [x + r * Math.cos(e) * Math.cos(a), y + r * Math.sin(e), r * Math.cos(e) * Math.sin(a)];
  });
}
/** A study-frame point into our local frame (yaw 0), for crank angle theta. */
export const toLocal = (e, q, theta = e.theta) => {
  const bx = theta * BODY_PER_RAD;
  return [q[2] * e.scale, q[1] * e.scale, -(q[0] - bx) * e.scale];
};
/** A point given relative to the walking body (the study frame without the walk) into our local frame. */
export const rel = (e, q) => [q[2] * e.scale, q[1] * e.scale, -q[0] * e.scale];
export const pourLocal = (e) => rel(e, [SPEC.dome.x, SPEC.dome.y + SPEC.dome.r + 0.1, 0]);

/**
 * Step one spawner on a floor of radius floorR. pour(n) is called with the skulls to pour at each Geneva index.
 */
export function stepWS3(e, t, dt, floorR, pour) {
  if (!e.goal || t >= e.nextGoal || Math.hypot(e.goal[0] - e.p[0], e.goal[1] - e.p[2]) < 2) {
    const a = rnd(e.id * 31 + Math.floor(t)) * TAU;
    const r = (0.35 + 0.5 * rnd(e.id * 17 + Math.floor(t))) * floorR;
    e.goal = [r * Math.cos(a), r * Math.sin(a)];
    e.nextGoal = t + SPEC.regoal;
  }
  const want = Math.atan2(e.goal[0] - e.p[0], e.goal[1] - e.p[2]);
  const dy = Math.atan2(Math.sin(want - e.yaw), Math.cos(want - e.yaw));
  e.yaw += Math.max(-SPEC.turn * dt, Math.min(SPEC.turn * dt, dy));
  const before = e.theta;
  e.theta += SPEC.rps * TAU * dt;
  const step = (e.theta - before) * -BODY_PER_RAD * e.scale; // metres forward: the stance speed of the feet
  e.p[0] += Math.sin(e.yaw) * step;
  e.p[2] += Math.cos(e.yaw) * step;
  // a pocket is delivered each time the Geneva pin leaves its slot
  const k0 = Math.floor((before - SPAN) / TAU);
  const k1 = Math.floor((e.theta - SPAN) / TAU);
  if (k1 > k0) {
    e.poured += e.tier + 1;
    pour(e.tier + 1);
  }
  return e;
}
export const alive = (e) => e.crystals.some((h) => h > 0);

// ---------------------------------------------------------------- checks
const SIM = (() => {
  let cache = null;
  return () => {
    if (cache) return cache;
    const dt = 1 / 120;
    const e = newWS3(2, [0, 0, 0], 0, 2);
    const pours = [];
    for (let t = 0; t < 40; t += dt) stepWS3(e, t, dt, 50, (n) => pours.push({t, n, theta: e.theta}));
    return (cache = {pours, e});
  };
})();
export function checks(t) {
  const out = [];
  const theta = t * SPEC.rps * TAU;
  for (const c of studyChecks(theta)) out.push({...c, name: `WS-3: ${c.name}`});
  const S = SIM();
  const want = Math.floor((S.e.theta - SPAN) / TAU) - Math.floor(-SPAN / TAU);
  out.push({name: 'one pour per crank turn (one Geneva pocket)', ok: S.pours.length === want, value: `${S.pours.length} pours, ${(S.e.theta / TAU).toFixed(1)} turns`});
  out.push({name: 'a tier 2 pours three skulls each time', ok: S.pours.every((p) => p.n === 3), value: S.pours[0]?.n});
  for (const tier of [1, 2, 3]) {
    const e = newWS3(1, [0, 0, 0], 0, tier);
    out.push({name: `tier ${tier} carries ${tier + 1} crystals`, ok: e.crystals.length === tier + 1, value: e.crystals.length});
  }
  // the crystals sit on the dome's surface and the pour leaves straight up from its top
  const cs = crystalsLocal(4);
  const err = Math.max(...cs.map((c) => Math.abs(Math.hypot(c[0] - SPEC.dome.x, c[1] - SPEC.dome.y, c[2]) - SPEC.dome.r)));
  out.push({name: 'crystals sit on the dome', ok: err < 1e-9, value: err.toExponential(1)});
  // the walk: forward speed equals the feet's stance speed, so planted feet do not skate
  const e = newWS3(1, [0, 0, 0], 0, 1);
  e.goal = [0, 1000];
  e.nextGoal = 1e9;
  stepWS3(e, 0, 0.1, 2000, () => {});
  const fwd = -BODY_PER_RAD * e.scale * SPEC.rps * TAU * 0.1;
  out.push({name: 'body speed equals the stance speed of the feet', ok: Math.abs(e.p[2] - fwd) < 1e-9, value: `${(e.p[2] / 0.1).toFixed(2)} m/s`});
  return out;
}
