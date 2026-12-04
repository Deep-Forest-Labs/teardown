// Portal v1, model and behaviour only. A floating upright stone ring (the concept sheet's portal: a broken stone
// annulus round a red swirl, six red gems evenly round the rim, loose stones orbiting it). It is a spawner:
//   open     it irises open over 1.5 s with two gems lit (top and bottom)
//   unlock   every 10 s one more gem lights, in the order top, bottom, upper right, lower left, lower right,
//            upper left, up to all six. Only a lit gem is a weak point; the stone soaks shots
//   burst    every 3.5 s two swarm skulls per lit, unbroken gem burst from the face inside a 10 degree cone (5 degrees
//            off its normal), fly 0.5 s at 14 m/s and join the horde
//   close    when every lit gem is broken (two or more), it irises shut over 1.2 s and is gone. Kill it early
// Frame: yaw 0 faces +z (the face normal); the ring stands in the local x-y plane, centred `centreY` over its floor.
const TAU = Math.PI * 2;
export const SPEC = {
  centreY: 5,
  outerR: 3.4,
  faceR: 2.4,
  gemR: 2.9,
  gems: 6,
  order: [0, 3, 1, 4, 5, 2], // gem k sits at 90 + 60k degrees round the face (0 top, 3 bottom)
  openWith: 2,
  unlockEvery: 10,
  gemHp: 6,
  burstEvery: 3.5,
  perGem: 2,
  cone: (5 * Math.PI) / 180, // half-angle: a 10 degree cone
  fly: {v: 14, t: 0.5},
  openT: 1.5,
  closeT: 1.2,
};
const rnd = (n) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

export function newPortal(id, at, t, yaw = 0) {
  return {kind: 'portal', id, p: [...at], yaw, born: t, gems: Array(SPEC.gems).fill(SPEC.gemHp), lit: SPEC.openWith, nextBurst: t + SPEC.openT + 0.5, closing: null, alive: true, bursts: 0};
}
/** Gem k in the local frame (on the rim, a little proud of the face). */
export const gemLocal = (k) => {
  const a = Math.PI / 2 + (k * TAU) / SPEC.gems;
  return [SPEC.gemR * Math.cos(a), SPEC.centreY + SPEC.gemR * Math.sin(a), 0.35];
};
/** Which gems are lit at age a (indices). */
export const litAt = (age) => SPEC.order.slice(0, Math.min(SPEC.gems, SPEC.openWith + Math.max(0, Math.floor(age / SPEC.unlockEvery))));
/** How open the face is 0..1 at time t. */
export const openness = (e, t) => {
  const o = Math.min(1, (t - e.born) / SPEC.openT);
  return e.closing == null ? o : o * Math.max(0, 1 - (t - e.closing) / SPEC.closeT);
};
/** The cone direction of skull j of burst b, in the local frame (unit, around +z). */
export function coneDir(id, b, j) {
  const r = SPEC.cone * Math.sqrt(rnd(id * 97 + b * 13 + j * 7)); // uniform over the cone's disc
  const a = rnd(id * 53 + b * 11 + j * 3) * TAU;
  return [Math.sin(r) * Math.cos(a), Math.sin(r) * Math.sin(a), Math.cos(r)];
}

/** Step: emit(localPos, localDir) for each skull of a burst. Returns 'gone' when it has closed. */
export function stepPortal(e, t, dt, emit) {
  const age = t - e.born;
  const lit = litAt(age);
  e.lit = lit.length;
  if (e.closing == null) {
    const broken = lit.filter((k) => e.gems[k] <= 0).length;
    if (lit.length >= SPEC.openWith && broken === lit.length) e.closing = t;
  }
  if (e.closing != null) {
    if (t - e.closing >= SPEC.closeT) {
      e.alive = false;
      return 'gone';
    }
    return null;
  }
  if (t >= e.nextBurst) {
    const n = SPEC.perGem * lit.filter((k) => e.gems[k] > 0).length;
    for (let j = 0; j < n; j++) {
      const d = coneDir(e.id, e.bursts, j);
      const off = rnd(e.id * 7 + e.bursts * 5 + j) * SPEC.faceR * 0.6;
      const a = rnd(e.id * 3 + e.bursts * 17 + j) * TAU;
      emit([off * Math.cos(a), SPEC.centreY + off * Math.sin(a), 0.2], d);
    }
    e.bursts++;
    e.nextBurst = t + SPEC.burstEvery;
  }
  return null;
}

// ---------------------------------------------------------------- checks
export function checks(t) {
  const out = [];
  // gems evenly round the rim
  const g = Array.from({length: SPEC.gems}, (_, k) => gemLocal(k));
  let worst = 0;
  for (let k = 0; k < SPEC.gems; k++) {
    const a = g[k];
    const b = g[(k + 1) % SPEC.gems];
    worst = Math.max(worst, Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - SPEC.gemR)); // a hexagon's side = its radius
  }
  out.push({name: 'six gems evenly round the rim (60 degrees apart)', ok: worst < 1e-9, value: worst.toExponential(1)});
  out.push({name: 'gems sit on the stone, between face and outer rim', ok: SPEC.gemR > SPEC.faceR && SPEC.gemR < SPEC.outerR, value: SPEC.gemR});
  const lit = litAt(t);
  out.push({name: 'opens with 2 gems lit and unlocks to 6', ok: lit.length === Math.min(6, 2 + Math.floor(t / SPEC.unlockEvery)) && new Set(lit).size === lit.length, value: lit.length});
  if (t < SPEC.unlockEvery) out.push({name: 'the first two are top and bottom', ok: lit[0] === 0 && lit[1] === 3, value: lit.join(',')});
  // every skull leaves inside the 10 degree cone
  const b = Math.floor(t * 7);
  for (let j = 0; j < 12; j++) {
    const d = coneDir(9, b, j);
    out.push({name: 'skulls burst inside a 10 degree cone off the face', ok: Math.acos(Math.min(1, d[2])) <= SPEC.cone + 1e-12 && Math.abs(Math.hypot(...d) - 1) < 1e-12, value: ((Math.acos(d[2]) * 180) / Math.PI).toFixed(2)});
  }
  // a run: breaking the lit gems closes it; the burst size follows the unbroken lit gems
  const e = newPortal(4, [0, 0, 0], 0);
  const sizes = [];
  let n = 0;
  for (let tt = 0; tt < 30 && e.alive; tt += 1 / 60) {
    n = 0;
    stepPortal(e, tt, 1 / 60, () => n++);
    if (n) sizes.push(n);
    if (tt > 6) for (const k of litAt(tt - e.born)) e.gems[k] = 0;
  }
  out.push({name: 'bursts are two skulls per unbroken lit gem', ok: sizes[0] === 4, value: sizes.join(',')});
  out.push({name: 'breaking every lit gem closes it', ok: !e.alive, value: e.alive ? 'open' : 'closed'});
  return out;
}
