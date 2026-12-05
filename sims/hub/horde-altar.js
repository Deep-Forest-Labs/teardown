// The Altar's horde on The Eight: the V2 horde (horde-swarm.js: motes, strays, the Spinewyrm with its belly orbs,
// the Disc spider as the Tithe-Taker, the Censer elite as the Thurible) plus the Altar enemies it did not have, each a
// model-first version with its own kin file and checks (enemies/*.kin.js):
//   puffer     PF-2: drifts in, swells (the tell), dashes the locked line, bursts on you
//   scorpion   SC-1: stalks, scrapes, charges straight, recovers with the stinger down (its weak point)
//   ws3        WS-3 wandering spawner: Jansen legs, a Geneva airlock pours tier + 1 skulls straight up per crank turn;
//              2, 3 or 4 red crystals are its weak points, the hull is unhittable
//   portal     a floating stone ring with six gems; opens with two lit, unlocks to six; bursts skulls in a 10° cone
//   quadruped  QD-4: trots in, crouches (the tell), pounces 9.6 m; the spine orb opens on the landing
//   shooter    the plated eye pod with GT-6's gun: holds 18 to 28 m, charges (eye open), fires slow ballistic shots
// Skulls poured by spawners and portals become the horde's own motes. Spawns come from the four pockets on the
// diagonals (biomes/eight.js). The CB censer clock is off here: this horde runs the Altar's own waves (every 18 s, one
// new thing at a time). Shots: the bot's shards hit open weak points; armour soaks the rest.
import * as THREE from 'three';
import {A_T, POCKETS, R_P} from './biomes/eight.js';
import {createHordeSwarm} from './horde-swarm.js';
import {makeView} from './enemies/altar-views.js';
import {newPuffer, RADIUS as PUFFER_R, stepPuffer} from './enemies/puffer.kin.js';
import {newScorpion, SPEC as SC, stepScorpion} from './enemies/scorpion.kin.js';
import {alive as wsAlive, newWS3, pourLocal, stepWS3} from './enemies/ws3.kin.js';
import {newPortal, SPEC as PT, stepPortal} from './enemies/portal.kin.js';
import {newQuadruped, pounceLive, SPEC as QD, stepQuadruped} from './enemies/quadruped.kin.js';
import {newShooter, SPEC as SH, stepShooter} from './enemies/shooter.kin.js';
import {toWorld} from './enemies/altar-kit.js';

/** Which horde machine plays each roster card on The Eight (main.js's HORDE_TAKES for this stage). */
// the swarm skull T1-T3 game models (the teardown sheet's, under biomes/altar/models/) on the V2 tiers
const SKULL_SKINS = {mote: 'biomes/altar/models/swarm-skull-t1.glb', stray: 'biomes/altar/models/swarm-skull-t2.glb', hound: 'biomes/altar/models/swarm-skull-t3.glb', tithe: 'biomes/altar/models/spider.glb'};
const MOTE_CAP = 110; // live skull motes the Altar spawners may feed (pours and portal bursts)
export const EIGHT_TAKES = {skull: 'skip', puffer: 'puffer', worm: 'spinewyrm', scorpion: 'scorpion', spawner: 'ws3', quadruped: 'quadruped', shooter: 'shooter', spider: 'tithe', censer: 'thurible'};
const CAP = {puffer: 8, scorpion: 4, ws3: 3, portal: 3, quadruped: 3, shooter: 4};
// the Altar's waves: one new thing at a time, then pairs (every 18 s; the first at 6 s)
const WAVES = [['portal', 'puffer', 'puffer'], ['scorpion'], ['ws3'], ['puffer', 'puffer', 'shooter'], ['quadruped'], ['portal', 'scorpion'], ['spinewyrm', 'shooter'], ['ws3', 'puffer', 'puffer'], ['quadruped', 'scorpion'], ['portal', 'shooter']];
const KINDS = Object.keys(CAP);

function segD(q, p, c) {
  const d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9;
  const u = Math.max(0, Math.min(1, ((c[0] - q[0]) * d[0] + (c[1] - q[1]) * d[1] + (c[2] - q[2]) * d[2]) / L));
  return Math.hypot(q[0] + d[0] * u - c[0], q[1] + d[1] * u - c[1], q[2] + d[2] * u - c[2]);
}
const rnd = (n) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};
// pocket centres in world space (plan x east, y north -> world x, -z)
const POCKET = POCKETS.map(([, deg]) => [R_P * Math.cos((deg * Math.PI) / 180), 0, -R_P * Math.sin((deg * Math.PI) / 180)]);

/**
 * o: {R, floorY, run} as main.js measures them; boss (optional): {weak() -> [{p, open}], hit(i)} for the stage's eyes.
 */
export function createAltarHorde(parent, {floorY = 0, run = 12, boss = null}) {
  // the V2 horde on the hall's inner edge (its rim things straddle the terraces), its censer clock off
  const inner = createHordeSwarm(parent, {R: A_T, floorY, run, waves: false, skins: SKULL_SKINS});
  const g = new THREE.Group();
  parent.add(g);
  const L = Object.fromEntries(KINDS.map((k) => [k, []]));
  const flying = [];
  const skullMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshStandardMaterial({color: '#d8cfc0', roughness: 0.85, flatShading: true}), 240);
  skullMesh.frustumCulled = false;
  skullMesh.count = 0;
  g.add(skullMesh);
  let T = 0;
  let nid = 5000;
  let wave = 0;
  let nextWave = 6;
  let kills = 0;
  let wsTier = 0;

  const pocketFor = (n) => POCKET[Math.floor(rnd(n) * POCKET.length) % POCKET.length];
  function add(kind, e) {
    e.view = makeView(kind, g, e);
    L[kind].push(e);
    return e;
  }
  function spawn(id) {
    if (!CAP[id]) return inner.spawn(id);
    if (L[id].length >= CAP[id]) return;
    const id0 = nid++;
    const pk = pocketFor(id0 * 3 + 1);
    const face = Math.atan2(-pk[0], -pk[2]); // toward the centre
    const jit = (k) => (rnd(id0 * 7 + k) - 0.5) * 10;
    if (id === 'puffer') add(id, newPuffer(id0, [pk[0] + jit(1), floorY + 5, pk[2] + jit(2)], T));
    else if (id === 'scorpion') add(id, newScorpion(id0, [pk[0] + jit(1), floorY, pk[2] + jit(2)], T, face));
    else if (id === 'ws3') add(id, newWS3(id0, [pk[0] + jit(1), floorY, pk[2] + jit(2)], T, 1 + (wsTier++ % 3), face));
    else if (id === 'quadruped') add(id, newQuadruped(id0, [pk[0] + jit(1), floorY, pk[2] + jit(2)], T, face));
    else if (id === 'shooter') add(id, newShooter(id0, [pk[0] + jit(1), floorY + SH.hover, pk[2] + jit(2)], T, face));
    else if (id === 'portal') {
      // one portal per pocket: the next free one, at its centre, facing the middle
      const used = new Set(L.portal.map((p) => p.pocket));
      const k = [0, 2, 1, 3].find((i) => !used.has(i));
      if (k == null) return;
      const p = POCKET[k];
      add(id, Object.assign(newPortal(id0, [p[0] * 0.92, floorY, p[2] * 0.92], T, Math.atan2(-p[0], -p[2])), {pocket: k}));
    }
  }
  // orbs per kill, on the study table's scale (a stray 1, a censer 1, a great 3)
  const ORB_DROP = {puffer: 1, scorpion: 2, ws3: 3, portal: 3, quadruped: 2, shooter: 2};
  const die = (kind, e) => {
    e.alive = false;
    kills++;
    inner.addOrbs([e.p[0], Math.max(floorY + 1, e.p[1]), e.p[2]], ORB_DROP[kind] || 1);
  };

  return {
    group: g,
    inner,
    lists: L, // for headless probes (window.BESTIARY.world.horde.lists)
    spawn,
    counts() {
      const c = inner.counts();
      return {...c, wave, kills: c.kills + kills, ...Object.fromEntries(KINDS.map((k) => [`${k}s`, L[k].length])), flying: flying.length};
    },
    targets() {
      const t = inner.targets();
      const extra = [...(t.extra || [])];
      for (const k of KINDS) for (const e of L[k]) for (const w of e.wp || []) if (w && w.open) extra.push({p: w.p, score: k === 'portal' || k === 'ws3' ? 0.45 : 0.55});
      for (const e of L.puffer) extra.push({p: e.p, score: 0.6});
      if (boss) for (const w of boss.weak()) if (w.open) extra.push({p: w.p, score: 0.8});
      return {...t, extra};
    },
    hit(q, p, dmg) {
      const hitWeak = (e, kind) => {
        for (const w of e.wp || []) {
          if (!w || !w.open || segD(q, p, w.p) > 0.7) continue;
          if (kind === 'ws3' || kind === 'portal') {
            const arr = kind === 'ws3' ? e.crystals : e.gems;
            arr[w.key] -= dmg;
            e.hitT = e.hitT || {};
            e.hitT[w.key] = T;
          } else {
            e.hp -= dmg;
            e.hitT = T;
            if (e.hp <= 0) die(kind, e);
          }
          return true;
        }
        return false;
      };
      for (const e of L.puffer) {
        if (e.alive && segD(q, p, e.p) < PUFFER_R * (1 + 0.6 * e.u) + 0.2) {
          e.hp -= dmg;
          if (e.hp <= 0) die('puffer', e);
          return true;
        }
      }
      for (const kind of ['portal', 'ws3', 'scorpion', 'quadruped', 'shooter']) {
        for (const e of L[kind]) {
          if (!e.alive) continue;
          if (hitWeak(e, kind)) return true;
          // armour soaks the shot
          const c = kind === 'portal' ? toWorld(e.p, e.yaw, [0, PT.centreY, 0]) : kind === 'ws3' ? [e.p[0], e.p[1] + 3 * e.scale, e.p[2]] : kind === 'shooter' ? e.p : [e.p[0], e.p[1] + 1.2, e.p[2]];
          const r = kind === 'portal' ? PT.outerR : kind === 'ws3' ? 2.4 * e.scale : kind === 'shooter' ? SH.bodyR : kind === 'scorpion' ? SC.bodyR : QD.bodyR;
          if (segD(q, p, c) < r) return true;
        }
      }
      if (boss) {
        const ws = boss.weak();
        for (let i = 0; i < ws.length; i++) {
          if (ws[i].open && segD(q, p, ws[i].p) < (ws[i].r ?? 0.9) + 0.4) {
            boss.hit(i);
            return true;
          }
        }
      }
      return inner.hit(q, p, dmg);
    },
    update(ctx) {
      const dt = ctx.dt * (ctx.speedMul ?? 1);
      T += dt;
      inner.update(ctx);
      const on = ctx.hunt && ctx.player.on;
      const pp = ctx.player.pos;
      const R = A_T;
      const pl = on ? [pp.x, pp.y, pp.z] : [0.5 * R * Math.cos(T * 0.25), floorY, 0.5 * R * Math.sin(T * 0.25)];
      if (T >= nextWave) {
        for (const id of WAVES[wave % WAVES.length]) spawn(id);
        wave++;
        nextWave = T + 18;
      }
      const near = (p, r) => on && Math.hypot(p[0] - pl[0], p[2] - pl[2]) < r && Math.abs(p[1] - pl[1]) < 2.5;
      const FLOOR = 70; // the hall's outer flat: walkers stay inside the walls
      // skulls from WS-3 pours and portal bursts stop while the horde holds MOTE_CAP live motes (no pile-up in Wander)
      let room = MOTE_CAP - inner.counts().motes - flying.length;
      for (const e of L.puffer) {
        if (!e.alive) continue;
        if (stepPuffer(e, pl, T, dt, floorY) === 'burst') {
          if (on) ctx.hurt('puffer');
          kills++;
        }
      }
      for (const e of L.scorpion) {
        if (!e.alive) continue;
        const was = e.state;
        stepScorpion(e, pl, T, dt, FLOOR);
        if (e.state === 'charge' && was !== 'charge') e.struck = false;
        if (e.state === 'charge' && !e.struck && near(e.p, SC.hitR)) {
          ctx.hurt('scorpion');
          e.struck = true;
        }
      }
      for (const e of L.ws3) {
        if (!e.alive) continue;
        stepWS3(e, T, dt, FLOOR - 8, (n) => {
          const at = toWorld(e.p, e.yaw, pourLocal(e));
          for (let k = 0; k < n && room > 0; k++, room--) inner.addMote([at[0] + (k - n / 2) * 0.3, at[1], at[2]], pl);
        });
        if (!wsAlive(e)) die('ws3', e);
      }
      for (const e of L.portal) {
        if (!e.alive) continue;
        const r = stepPortal(e, T, dt, (lp, ld) => {
          const at = toWorld(e.p, e.yaw, lp);
          const d = toWorld([0, 0, 0], e.yaw, ld);
          if (room-- > 0) flying.push({p: at, v: d.map((x) => x * PT.fly.v), until: T + PT.fly.t});
        });
        if (r === 'gone') die('portal', e); // closed by shooting its lit gems
      }
      for (const e of L.quadruped) {
        if (!e.alive) continue;
        const c = e.cycles;
        stepQuadruped(e, pl, T, FLOOR);
        if (e.cycles !== c) e.struck = false;
        if (!e.struck && e.p && pounceLive(e, T) && near(e.p, QD.hitR)) {
          ctx.hurt('pounce');
          e.struck = true;
        }
      }
      for (const e of L.shooter) {
        if (!e.alive) continue;
        stepShooter(e, pl, T, dt, floorY, FLOOR, (s) => ctx.shots.fire('blob', new THREE.Vector3(...s.p), new THREE.Vector3(...s.v), {gravity: 9.81, life: 6, radius: 0.35}));
      }
      // portal skulls fly their cone, then join the horde
      let j = 0;
      for (const f of flying) {
        for (let k = 0; k < 3; k++) f.p[k] += f.v[k] * dt;
        if (T >= f.until) inner.addMote(f.p, pl);
        else flying[j++] = f;
      }
      flying.length = j;
      // drop the dead, draw the living
      for (const k of KINDS) {
        const list = L[k];
        let n = 0;
        for (const e of list) {
          if (e.alive) {
            e.wp = e.view.draw(e, T, ctx);
            list[n++] = e;
          } else e.view.dispose();
        }
        list.length = n;
      }
      const M = new THREE.Matrix4();
      flying.forEach((f, i) => skullMesh.setMatrixAt(i, M.makeTranslation(...f.p)));
      skullMesh.count = flying.length;
      skullMesh.instanceMatrix.needsUpdate = true;
    },
  };
}
