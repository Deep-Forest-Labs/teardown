// Puffer skull v1 (PUFFER PF-2 in the hub horde), model and behaviour only (no three.js). The study's machine
// (puffer-shared/kin.js: twelve dodecahedron plates on scissor chains, the aft ducted fan) given one rule, stepped by dt
// like the Censer elite (censer-shared/elite.js):
//   drift   it hovers 3 to 6 m over the floor and drifts toward the player on its fan at a pace a run outpaces
//   swell   within 16 m it stops and swells for 1.2 s: the plates part on their chains and the core glows (the tell,
//           the inflating hiss). The aim is taken at the end of the swell, from where the player is then
//   dash    it flies the locked line at 15 m/s, swollen. Reaching the player it bursts (one hit) and is gone; a miss
//           flies on 18 m, deflates over 1.5 s and drifts back in
// No weak point (it pops to two shards anywhere). Swollen it is 1.6x its closed size. Units: m, s, rad.
import {checks as studyChecks, S as PF} from '../../puffer-shared/kin.js';

export const SPEC = {
  scale: 1.6, // the study's 0.38 m shell at 1.6x: a 1.2 m skull ball closed
  hp: 2,
  hover: [3, 6],
  drift: 3.2,
  notice: 16,
  swell: 1.2,
  dash: 15,
  burstR: 1.1, // reaching this close to the chest bursts it
  overshoot: 18,
  deflate: 1.5,
  turn: 2.4,
};
export const RADIUS = PF.R0 * SPEC.scale;
const lerp = (a, b, u) => a + (b - a) * u;
const rnd = (n) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

export function newPuffer(id, at, t) {
  return {kind: 'puffer', id, p: [...at], yaw: rnd(id) * 6.28, state: 'drift', since: t, u: 0, hp: SPEC.hp, alive: true, h: lerp(...SPEC.hover, rnd(id * 7)), fan: 0, dir: null, run: 0};
}

/** Step one puffer toward the player's feet P. Returns 'burst' the step it reaches the player. */
export function stepPuffer(e, P, t, dt, floorY = 0) {
  const chest = [P[0], P[1] + 1.1, P[2]];
  const dx = P[0] - e.p[0];
  const dz = P[2] - e.p[2];
  const d = Math.hypot(dx, dz);
  const age = t - e.since;
  e.fan += dt * (e.state === 'dash' ? 60 : 25);
  if (e.state === 'drift' || e.state === 'deflate') {
    if (e.state === 'deflate') {
      e.u = Math.max(0, 1 - age / SPEC.deflate);
      if (age >= SPEC.deflate) [e.state, e.since] = ['drift', t];
    }
    const want = Math.atan2(dx, dz);
    const dy = Math.atan2(Math.sin(want - e.yaw), Math.cos(want - e.yaw));
    e.yaw += Math.max(-SPEC.turn * dt, Math.min(SPEC.turn * dt, dy));
    const v = d > 2 ? SPEC.drift : 0;
    e.p[0] += Math.sin(e.yaw) * v * dt;
    e.p[2] += Math.cos(e.yaw) * v * dt;
    const ty = Math.max(floorY, P[1]) + e.h;
    e.p[1] += Math.max(-2 * dt, Math.min(2 * dt, ty - e.p[1]));
    if (e.state === 'drift' && d < SPEC.notice) [e.state, e.since] = ['swell', t];
  } else if (e.state === 'swell') {
    e.u = Math.min(1, age / SPEC.swell);
    e.yaw = Math.atan2(dx, dz);
    if (age >= SPEC.swell) {
      const v = [chest[0] - e.p[0], chest[1] - e.p[1], chest[2] - e.p[2]];
      const L = Math.hypot(...v) || 1;
      e.dir = v.map((x) => x / L);
      e.run = 0;
      e.len = L + SPEC.overshoot;
      [e.state, e.since] = ['dash', t];
    }
  } else if (e.state === 'dash') {
    for (let k = 0; k < 3; k++) e.p[k] += e.dir[k] * SPEC.dash * dt;
    e.p[1] = Math.max(floorY + RADIUS, e.p[1]);
    e.run += SPEC.dash * dt;
    if (Math.hypot(chest[0] - e.p[0], chest[1] - e.p[1], chest[2] - e.p[2]) < SPEC.burstR) {
      e.alive = false;
      return 'burst';
    }
    if (e.run >= e.len) [e.state, e.since] = ['deflate', t];
  }
  return null;
}

// ---------------------------------------------------------------- checks
const SIMS = new Map();
function sim(P) {
  const key = P.join(',');
  if (SIMS.has(key)) return SIMS.get(key);
  const dt = 1 / 120;
  const e = newPuffer(3, [P[0] + 28, P[1] + 4, P[2] - 9], 0);
  const trace = [];
  let burstAt = null;
  for (let t = 0; t < 40; t += dt) {
    const before = [...e.p];
    const r = e.alive ? stepPuffer(e, P, t, dt, P[1]) : null;
    if (r === 'burst' && burstAt == null) burstAt = t;
    trace.push({t, state: e.state, u: e.u, p: [...e.p], v: Math.hypot(e.p[0] - before[0], e.p[1] - before[1], e.p[2] - before[2]) / dt, alive: e.alive});
  }
  const out = {trace, burstAt, dt};
  SIMS.set(key, out);
  return out;
}
/** checks(t, P): the puffer's state at time t of a run against a player standing at P. */
export function checks(t, P = [0, 0, 0]) {
  const S = sim(P);
  const i = Math.min(S.trace.length - 1, Math.floor(t / S.dt));
  const k = S.trace[i];
  const prev = S.trace[Math.max(0, i - 1)];
  const out = [];
  out.push({name: 'a standing player is reached and the puffer bursts', ok: S.burstAt != null && S.burstAt < 15, value: S.burstAt?.toFixed(2) ?? 'never'});
  if (!k.alive) return out;
  out.push({name: `speed never above the dash (${SPEC.dash} m/s)`, ok: k.v <= SPEC.dash + 1e-6, value: k.v.toFixed(2)});
  out.push({name: 'stays over the floor', ok: k.p[1] - P[1] >= RADIUS - 1e-6, value: (k.p[1] - P[1]).toFixed(2)});
  if (k.state === 'swell' && prev.state === 'swell') out.push({name: 'swells monotonically through the tell', ok: k.u >= prev.u, value: k.u.toFixed(3)});
  if (k.state === 'dash') out.push({name: 'dashes swollen (the tell came first)', ok: k.u === 1, value: k.u.toFixed(2)});
  // the study's own interlocks at this swell (plates tile closed, seams open swollen)
  for (const c of studyChecks(k.u > 0.999 ? 1 : k.u < 1e-6 ? 0 : k.u)) out.push({...c, name: `PF-2: ${c.name}`});
  return out;
}
