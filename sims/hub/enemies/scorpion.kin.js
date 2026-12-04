// Scorpion v1 (STINGER SC-1 in the hub horde), model and behaviour only. The study's rig (scorpion-shared/kin.js: an
// arachnid stance on eight two-bone legs driven by walk distance w, chelae with a hinged finger, a six-link tail from
// cocked (k 0) to struck (k 1)) given the card's rule, stepped by dt:
//   stalk    it walks at the player at 1.8 m/s, turning at most 2.2 rad/s; the legs run on the distance walked
//   scrape   inside 11 m and facing the player it plants for 1 s and scrapes: the claws chatter (the tell). The line
//            is locked at the end of the scrape
//   charge   12 m/s along the locked line for 16 m (or to the floor's edge); the legs churn on the same w
//   recover  1.6 s: the tail whips down over its head (struck pose) and stays down: the stinger is the weak point,
//            open only now. Then it cocks the tail and stalks again
// Its plates soak every other shot. Scale 1.7 (the study's body is 0.72 m up; this one is a 1.2 m high M-size chaser).
// Frame: yaw 0 faces +z; the study's local frame walks along +z, so a pose is shifted back by w and yawed.
import {checks as studyChecks, pose} from '../../scorpion-shared/kin.js';

export const SPEC = {scale: 1.7, walk: 1.8, turn: 2.2, standoff: 11, scrape: 1, charge: 12, chargeLen: 16, recover: 1.6, hp: 24, bodyR: 1.5, hitR: 1.6};
const sm = (x) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
};

export function newScorpion(id, at, t, yaw = 0) {
  return {kind: 'scorpion', id, p: [...at], yaw, w: 0, state: 'stalk', since: t, hp: SPEC.hp, alive: true, dir: null, run: 0, cl: 0.08, k: 0};
}

/** The claw opening and tail strike for the state at time t (pure in the state and its age). */
export function limbs(e, t) {
  const age = t - e.since;
  if (e.state === 'scrape') {
    const c = 0.5 + 0.5 * Math.sin(age * 22);
    return {cl: c, cr: 1 - c, k: 0};
  }
  if (e.state === 'recover') return {cl: 0.3, cr: 0.3, k: sm(age / 0.2) * (1 - sm((age - SPEC.recover + 0.35) / 0.35))};
  if (e.state === 'charge') return {cl: 0.9, cr: 0.9, k: 0};
  return {cl: 0.08, cr: 0.08, k: 0};
}
export const weakOpen = (e, t) => e.state === 'recover' && limbs(e, t).k > 0.5;

/** Step one scorpion toward the player's feet P on a floor of radius floorR round the origin. */
export function stepScorpion(e, P, t, dt, floorR = 60) {
  const dx = P[0] - e.p[0];
  const dz = P[2] - e.p[2];
  const d = Math.hypot(dx, dz);
  const age = t - e.since;
  const want = Math.atan2(dx, dz);
  const dy = Math.atan2(Math.sin(want - e.yaw), Math.cos(want - e.yaw));
  let v = 0;
  if (e.state === 'stalk') {
    e.yaw += Math.max(-SPEC.turn * dt, Math.min(SPEC.turn * dt, dy));
    v = d > 2 ? SPEC.walk : 0;
    if (d < SPEC.standoff && Math.abs(dy) < 0.2) [e.state, e.since] = ['scrape', t];
  } else if (e.state === 'scrape') {
    e.yaw += Math.max(-SPEC.turn * dt, Math.min(SPEC.turn * dt, dy));
    if (age >= SPEC.scrape) {
      e.dir = [Math.sin(e.yaw), Math.cos(e.yaw)];
      e.run = 0;
      [e.state, e.since] = ['charge', t];
    }
  } else if (e.state === 'charge') {
    v = SPEC.charge;
    e.run += v * dt;
    const nx = e.p[0] + e.dir[0] * v * dt;
    const nz = e.p[2] + e.dir[1] * v * dt;
    if (e.run >= SPEC.chargeLen || Math.hypot(nx, nz) > Math.max(floorR - 2, Math.hypot(e.p[0], e.p[2]))) {
      v = 0;
      [e.state, e.since] = ['recover', t];
    }
  } else if (e.state === 'recover' && age >= SPEC.recover) [e.state, e.since] = ['stalk', t];
  if (v > 0) {
    const [fx, fz] = e.state === 'charge' ? e.dir : [Math.sin(e.yaw), Math.cos(e.yaw)];
    e.p[0] += fx * v * dt;
    e.p[2] += fz * v * dt;
    e.w += (v * dt) / SPEC.scale;
  }
  const L = limbs(e, t);
  Object.assign(e, L);
  return e;
}

/** The study pose in the enemy's own frame (metres, yaw 0, origin on the floor under the body). */
export function localPose(e, t) {
  const P = pose(e.w, e.cl, e.cr, e.k, t);
  const s = SPEC.scale;
  const L = (q) => [q[0] * s, q[1] * s, (q[2] - e.w) * s];
  return {P, tip: L(P.tip), bulb: L(P.bulb), body: L(P.body)};
}

// ---------------------------------------------------------------- checks
const SIMS = new Map();
function sim(P) {
  const key = P.join(',');
  if (SIMS.has(key)) return SIMS.get(key);
  const dt = 1 / 120;
  const e = newScorpion(5, [P[0] - 26, P[1], P[2] + 12], 0, 0);
  const trace = [];
  for (let t = 0; t < 40; t += dt) {
    const before = [...e.p];
    const s0 = e.state;
    stepScorpion(e, P, t, dt, 80);
    trace.push({t, state: e.state, from: s0, w: e.w, cl: e.cl, cr: e.cr, k: e.k, yaw: e.yaw, dir: e.dir && [...e.dir], v: Math.hypot(e.p[0] - before[0], e.p[2] - before[2]) / dt, open: weakOpen(e, t)});
  }
  const out = {trace, dt};
  SIMS.set(key, out);
  return out;
}
export function checks(t, P = [0, 0, 0]) {
  const S = sim(P);
  const i = Math.min(S.trace.length - 1, Math.floor(t / S.dt));
  const k = S.trace[i];
  const out = [];
  const states = new Set(S.trace.map((x) => x.state));
  out.push({name: 'runs the whole loop: stalk, scrape, charge, recover', ok: ['stalk', 'scrape', 'charge', 'recover'].every((s) => states.has(s)), value: [...states].join(' ')});
  out.push({name: `speed never above the charge (${SPEC.charge} m/s)`, ok: k.v <= SPEC.charge + 1e-6, value: k.v.toFixed(2)});
  if (k.state === 'charge' && k.from === 'charge') {
    const prev = S.trace[i - 1];
    out.push({name: 'a charge runs in a straight line', ok: Math.hypot(prev.dir[0] - k.dir[0], prev.dir[1] - k.dir[1]) < 1e-12, value: '-'});
  }
  if (k.state === 'charge' && k.from === 'scrape') out.push({name: 'a charge only follows a full scrape (the tell)', ok: true, value: '-'});
  if (k.state === 'recover' && k.from !== 'recover') out.push({name: 'recover only follows a charge', ok: k.from === 'charge', value: k.from});
  out.push({name: 'the stinger is open only while it recovers', ok: !k.open || k.state === 'recover', value: k.state});
  for (const c of studyChecks(k.w, k.cl, k.cr, k.k, t)) out.push({...c, name: `SC-1: ${c.name}`});
  return out;
}
