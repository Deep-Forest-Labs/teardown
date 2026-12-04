// Shooter v1 (GUNNER GT-6's gun on the concept sheet's body), model and behaviour only. The concept sheet draws the
// shooter as a floating pod of cracked plates round one red eye, bone spikes out of the plates, dark tendrils
// hanging. It carries the study's gun (shooter-shared/kin.js): a six-barrel Gatling cluster under the eye, one barrel
// firing as it passes the top, and the study's ballistics (aimElevation: the low arc that lands a slow 15 m/s shot on
// the target). Stepped by dt:
//   hold     it hovers 7 m over the floor and holds 18 to 28 m from the player, drifting at 2.5 m/s, facing them
//   charge   0.9 s: the plates open and the eye glows (the tell). The eye is the weak point from here to the end of
//            the volley
//   volley   three shots 0.2 s apart, each aimed where the player stands (no lead: a step aside dodges it)
//   rest     1.8 s, the eye shut
// Out of the gun's reach it closes in before it charges.
import {aimElevation, G} from '../../shooter-shared/kin.js';

export const SPEC = {hover: 7, standoff: [18, 28], drift: 2.5, turn: 2, charge: 0.9, shots: 3, gap: 0.2, rest: 1.8, hp: 10, bodyR: 1.6, eyeFwd: 1.05, muzzle: [0, -0.9, 1.2], spin: 14};
const rotY = (p, yaw) => [p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), p[1], -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)];

export function newShooter(id, at, t, yaw = 0) {
  return {kind: 'shooter', id, p: [...at], yaw, state: 'rest', since: t, fired: 0, hp: SPEC.hp, alive: true, psi: 0, open: 0};
}
export const muzzleWorld = (e) => {
  const m = rotY(SPEC.muzzle, e.yaw);
  return [e.p[0] + m[0], e.p[1] + m[1], e.p[2] + m[2]];
};
export const eyeWorld = (e) => {
  const m = rotY([0, 0.1, SPEC.eyeFwd], e.yaw);
  return [e.p[0] + m[0], e.p[1] + m[1], e.p[2] + m[2]];
};

/** Step; fire({p, v}) launches a ballistic shot (gravity G.g). P: the player's feet; floorY under the shooter. */
export function stepShooter(e, P, t, dt, floorY, floorR, fire) {
  const dx = P[0] - e.p[0];
  const dz = P[2] - e.p[2];
  const d = Math.hypot(dx, dz);
  const want = Math.atan2(dx, dz);
  const dyaw = Math.atan2(Math.sin(want - e.yaw), Math.cos(want - e.yaw));
  e.yaw += Math.max(-SPEC.turn * dt, Math.min(SPEC.turn * dt, dyaw));
  const target = [P[0], P[1] + 1, P[2]];
  const reach = aimElevation(muzzleWorld(e), target) != null;
  // hold the band: in when too far or out of reach, back when too close; never off the floor
  let v = 0;
  if (d > SPEC.standoff[1] || !reach) v = SPEC.drift;
  else if (d < SPEC.standoff[0]) v = -SPEC.drift;
  if (e.state === 'volley') v = 0;
  const nx = e.p[0] + (dx / (d || 1)) * v * dt;
  const nz = e.p[2] + (dz / (d || 1)) * v * dt;
  // an inward step is always taken (one that spawns in a corner pocket past floorR still closes in)
  if (Math.hypot(nx, nz) < Math.max(floorR - 2, Math.hypot(e.p[0], e.p[2]))) [e.p[0], e.p[2]] = [nx, nz];
  e.p[1] += Math.max(-2 * dt, Math.min(2 * dt, floorY + SPEC.hover - e.p[1]));
  const age = t - e.since;
  if (e.state === 'rest' && age >= SPEC.rest && reach && Math.abs(dyaw) < 0.25) [e.state, e.since] = ['charge', t];
  else if (e.state === 'charge' && age >= SPEC.charge) [e.state, e.since, e.fired] = ['volley', t, 0];
  else if (e.state === 'volley') {
    e.psi += SPEC.spin * dt;
    while (e.fired < SPEC.shots && age >= e.fired * SPEC.gap) {
      const m = muzzleWorld(e);
      const el = aimElevation(m, target);
      if (el != null) {
        const yaw = Math.atan2(target[0] - m[0], target[2] - m[2]);
        fire({p: m, v: [Math.sin(yaw) * Math.cos(el) * G.muzzleV, Math.sin(el) * G.muzzleV, Math.cos(yaw) * Math.cos(el) * G.muzzleV], t});
      }
      e.fired++;
    }
    if (e.fired >= SPEC.shots && age >= SPEC.shots * SPEC.gap) [e.state, e.since] = ['rest', t];
  }
  const o = e.state === 'charge' ? Math.min(1, age / SPEC.charge) : e.state === 'volley' ? 1 : Math.max(0, 1 - age / 0.3) * (e.open > 0 ? 1 : 0);
  e.open = o;
  return e;
}
export const weakOpen = (e) => e.state === 'charge' || e.state === 'volley';

// ---------------------------------------------------------------- checks
const SIMS = new Map();
function sim(P) {
  const key = P.join(',');
  if (SIMS.has(key)) return SIMS.get(key);
  const dt = 1 / 120;
  const e = newShooter(2, [P[0] + 40, P[1] + 7, P[2] + 5], 0, -Math.PI / 2);
  const shots = [];
  const trace = [];
  for (let t = 0; t < 40; t += dt) {
    stepShooter(e, P, t, dt, P[1], 200, (s) => shots.push({...s, at: [...P]}));
    trace.push({t, state: e.state, d: Math.hypot(P[0] - e.p[0], P[2] - e.p[2]), open: weakOpen(e), y: e.p[1] - P[1]});
  }
  // fly each shot to the target height
  const lands = shots.map((s) => {
    const vy = s.v[1];
    const dy = s.p[1] - (P[1] + 1);
    const T = (vy + Math.sqrt(vy * vy + 2 * G.g * dy)) / G.g;
    const x = s.p[0] + s.v[0] * T;
    const z = s.p[2] + s.v[2] * T;
    return {miss: Math.hypot(x - P[0], z - P[2]), T};
  });
  const out = {trace, lands, dt};
  SIMS.set(key, out);
  return out;
}
export function checks(t, P = [0, 0, 0]) {
  const S = sim(P);
  const k = S.trace[Math.min(S.trace.length - 1, Math.floor(t / S.dt))];
  const out = [];
  out.push({name: 'it fires volleys at a standing player', ok: S.lands.length >= 6, value: S.lands.length});
  out.push({name: 'every shot lands on a standing player (< 0.3 m)', ok: S.lands.every((l) => l.miss < 0.3), value: Math.max(0, ...S.lands.map((l) => l.miss)).toFixed(3)});
  out.push({name: 'shots are dodgeable (flight >= 0.6 s)', ok: S.lands.every((l) => l.T >= 0.6), value: Math.min(...S.lands.map((l) => l.T)).toFixed(2)});
  out.push({name: 'the eye is open only while it charges and fires', ok: !k.open || k.state !== 'rest', value: k.state});
  if (t > 12) out.push({name: 'holds 18 to 28 m from the player once it has closed in', ok: k.d >= SPEC.standoff[0] - 1 && k.d <= SPEC.standoff[1] + 1, value: k.d.toFixed(1)});
  if (t > 4) out.push({name: 'hovers about 7 m up', ok: Math.abs(k.y - SPEC.hover) < 0.5, value: k.y.toFixed(2)});
  return out;
}
