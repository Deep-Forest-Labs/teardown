// The Altar on The Eight, with its boss: the boss-round stage on top of the arena's Eight (arenas.js altar(), Rob's
// real metres from biomes/eight.js). This stage keeps the arena's floors, terraces, see-through one-way bands and
// ghosted walls as they are, retires its placeholder boss and static pads, and adds what moves (altar-eight.kin.js):
// the mega portal, the eight boss pads rising in as it opens and sinking when the boss dies, and the Leviathan as a
// stationary pattern shooter hovering over the origin (eight eyes on the mantle top are its weak points; tentacles
// hang and drift and never attack). Every platform is see-through: jump up through it, shoot through it.
// Mechanics: ring volleys in phase 1, a two-armed spiral in phase 2; Rob's jump numbers on the player (ctx.jump);
// the horde is the Altar horde (horde-altar.js) with the eyes as targets for the bot.
import * as THREE from 'three';
import {ARENAS} from '../arenas.js';
import {BOSS_PADS, eightLayout, SLAB} from '../biomes/eight.js';
import {mat} from '../fights.js';
import {createAltarHorde, EIGHT_TAKES} from '../horde-altar.js';
import {createWeakpoints} from '../../dfl-kit/weakpoint.js';
import {glbSkin} from '../glb.js';
import {checks, model, SPEC, STATES} from './altar-eight.kin.js';
import {createRig} from './rig.js';

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
// Rob's jump: plain 2.26 m, double-jump peak 7.8 m (the hub player's jump() reads these when the stage sets them)
const JUMP = {jump: SPEC.jump.plain, doubleJump: SPEC.jump.peak - SPEC.jump.plain};

export function altarEightStage(g) {
  const arena = ARENAS.altar(g);
  // retire the arena's placeholder boss and its static pads (and their edge lines and ghost columns): this stage
  // draws the boss and moves the pads
  g.remove(arena.boss);
  const padY = new Set(BOSS_PADS.map((p) => +(p.top - SLAB).toFixed(3)));
  for (const o of [...g.children]) {
    const atPad = padY.has(+o.position.y.toFixed(3)) && (o.isLineSegments || o.userData.tag === 'oneway');
    const column = o.isMesh && o.userData.tag === 'nocollide' && o.geometry?.type === 'BoxGeometry' && o.geometry.parameters.width === 2;
    if (atPad || column) g.remove(o);
  }
  const L = eightLayout();
  const mats = {
    plate: mat('#7b3427'),
    plateB: mat('#5e261d'),
    bone: mat('#d8cbb0'),
    socket: mat('#140b09', {roughness: 1}),
    glow: mat('#5a0a08', {emissive: new THREE.Color('#ff3018'), emissiveIntensity: 1.2}),
    arm: mat('#6e2c22'),
    armB: mat('#5a231b'),
    sucker: mat('#c9b493'),
    stone: mat('#4f4038'),
  };
  // the pads: see-through gold slabs with lit edges, a ghost column under each that grows with it
  const see = (c, o) => new THREE.MeshStandardMaterial({color: c, roughness: 0.9, flatShading: true, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide});
  const padMat = see('#b59b17', 0.24);
  const colMat = see('#b59b17', 0.07);
  const pads = BOSS_PADS.map((p) => {
    const shape = new THREE.Shape(L.padQuad(p).map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(shape, {depth: SLAB, bevelEnabled: false}).rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, padMat);
    m.userData.tag = 'oneway';
    m.receiveShadow = true;
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({color: '#f2d34a', transparent: true, opacity: 0.9}));
    const cx = p.r * Math.cos((p.theta * Math.PI) / 180);
    const cz = -p.r * Math.sin((p.theta * Math.PI) / 180);
    const col = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 2).translate(0, 0.5, 0), colMat);
    col.position.set(cx, 0, cz);
    col.rotation.y = (p.theta * Math.PI) / 180;
    col.userData.tag = 'nocollide';
    g.add(m, edge, col);
    return {m, edge, col, p};
  });
  // the mega portal's face: a red swirl over the centre, irising with the model
  const face = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({color: '#c4200f', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false}));
  face.userData.tag = 'nocollide';
  g.add(face);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48, 1, true), new THREE.MeshBasicMaterial({color: '#ff3a1c', transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending}));
  shaft.userData.tag = 'nocollide';
  g.add(shaft);
  // the Leviathan: a mantle lathe under the model's plates, the rig for everything posed, the eyes as weak points
  const body = new THREE.Group();
  g.add(body);
  const mantle = new THREE.Mesh(new THREE.LatheGeometry(SPEC.mantle.map(([r, y]) => new THREE.Vector2(r * 0.97, y)), 40), mat('#3e1812'));
  mantle.castShadow = true;
  mantle.userData.tag = 'nocollide';
  body.add(mantle);
  const rigGroup = new THREE.Group();
  g.add(rigGroup);
  const rig = createRig(rigGroup, mats, 1400);
  rigGroup.traverse((o) => (o.userData.tag = 'nocollide'));
  const before = new Set(g.children);
  const weak = createWeakpoints(g, 8, 1.1);
  const weakMeshes = g.children.filter((c) => !before.has(c));
  for (const c of weakMeshes) {
    c.userData.keepVisible = true;
    c.userData.tag = 'nocollide';
  }
  const skin = glbSkin('leviathan', body, mantle, {height: 10});
  const hitT = Array(8).fill(-9);
  const m4 = new THREE.Matrix4();
  let last = model(0, 0);
  last.s = 0;
  let T = 0;
  let fogSet = false;
  rig.draw(last);
  const pools = (keys) => keys.map((k) => Object.values(rig.pools).find((q) => q.m.userData.rigKey === k)?.m).filter(Boolean);
  const subsystems = [
    {id: 'mantle', name: 'Mantle and plates', note: 'radius 10 m, underside 8 m, crown 18 m', objs: [body, ...pools(['plate', 'plateB'])], state: () => (last.boss.present ? (last.info.alive < 1 ? 'DYING' : 'HOVERING') : 'ABSENT')},
    {id: 'eyes', name: 'Eyes · weak points ×8', note: 'on the mantle top, 16 to 18 m up', objs: [...pools(['socket'])], state: () => (last.weak.some((w) => w.open) ? 'OPEN' : 'SHUT')},
    {id: 'arms', name: 'Tentacles ×8', note: '11 links, idle: they hang and drift', objs: pools(['arm', 'armB', 'sucker']), state: () => (last.boss.present ? 'DRIFTING' : '-')},
    {id: 'pads', name: 'Boss pads ×8', note: 'crown 21 m on the diagonals, spire 27 m on the cardinals', objs: pads.flatMap((q) => [q.m, q.col]), state: () => `${Math.round(last.info.pad * 100)} % UP`},
    {id: 'portal', name: 'Mega portal', note: `${SPEC.portal.r} m ring, ${SPEC.portal.y} m up`, objs: [face, shaft, ...pools(['stone'])], state: () => `${Math.round(last.info.portalOpen * 100)} % OPEN`},
  ];
  for (const s of subsystems) s.objs = s.objs.filter(Boolean);

  const bossHook = {
    weak: () => last.weak,
    hit: (i) => (hitT[i] = T),
  };
  return {
    version: 'v3',
    range: 3,
    ownsScale: true,
    states: STATES,
    phases: STATES.map((s) => s.name),
    stateAt: (s) => [...STATES].reverse().find((x) => s >= x.at - 1e-6) || STATES[0],
    spawn: [0, 0.5, 22],
    killY: -25,
    cam: arena.cam,
    spots: () => arena.spots,
    checks: (s, t) => checks(s, t),
    subsystems,
    hordeTakes: EIGHT_TAKES,
    createHorde: (parent, o) => createAltarHorde(parent, {...o, boss: bossHook}),
    readout: () => [
      ['STATE', STATES.slice().reverse().find((x) => last.s >= x.at - 1e-6).name],
      ['ATTACK', !last.boss.present || last.info.alive < 1 ? 'None' : last.s >= 2 ? 'Spiral, two arms' : last.s >= 1 ? 'Ring volley every 2.5 s' : 'Arriving'],
      ['PADS', `${Math.round(last.info.pad * 100)} % up`],
      ['PORTAL', `${Math.round(last.info.portalOpen * 100)} % open`],
    ],
    update(ctx, s) {
      const t = ctx.t;
      T = t;
      ctx.jump = JUMP;
      if (!fogSet) {
        // a metric arena is far bigger than the stand-in discs: push the fog out with it (main.js resets it per build)
        let sc = g;
        while (sc.parent) sc = sc.parent;
        if (sc.fog && arena.fog) [sc.fog.near, sc.fog.far] = arena.fog;
        fogSet = true;
      }
      arena.update(t);
      last = model(s, t);
      last.s = s;
      rig.draw(last);
      // pads and their columns
      for (const q of pads) {
        const top = last.pads.find((x) => x.theta === q.p.theta).top;
        q.m.position.y = q.edge.position.y = top - SLAB;
        q.m.visible = q.edge.visible = top > -0.6;
        q.col.scale.y = Math.max(0.01, top - SLAB);
        q.col.visible = top > 0;
        q.edge.material.opacity = 0.65 + 0.3 * Math.sin(t * 1.6 + q.p.top);
        q.m.updateMatrixWorld();
      }
      // mega portal
      const P = last.portal;
      face.visible = shaft.visible = P.open > 0.01;
      face.position.y = P.y;
      face.scale.setScalar(Math.max(0.01, P.r * 0.8 * P.open));
      face.rotation.y = t * 0.7;
      shaft.position.y = P.y / 2;
      shaft.scale.set(P.r * 0.6 * P.open + 0.01, P.y, P.r * 0.6 * P.open + 0.01);
      // the body follows the model's hover and death
      body.visible = last.boss.present;
      body.scale.setScalar(last.boss.sc);
      body.position.y = 8 - 8 * last.boss.sc + last.boss.dy;
      skin.jaw(last.info.bite ?? 0);
      if (skin.ready) for (const m of pools(['plate', 'plateB', 'bone', 'socket', 'glow', 'arm', 'armB', 'sucker'])) m.visible = false;
      // eyes
      for (const w of weakMeshes) w.visible = ctx.showWeak && last.boss.present;
      if (ctx.showWeak && last.boss.present) {
        weak.face(ctx.camera);
        last.weak.forEach((w, i) => {
          const p = skin.weakAt(i) || w.p;
          w.p = p;
          weak.set(i, m4.makeTranslation(...p), {open: w.open, hit: Math.max(0, 1 - (t - hitT[i]) / 0.12), pulse: 0.5 + 0.5 * Math.sin(t * 5 + i)});
        });
        weak.commit();
      }
      // the pattern: ring volleys in phase 1, a two-armed spiral in phase 2 (the boss shoots in every mode; the
      // bolts only hurt a player who is in)
      if (!last.boss.present || last.info.alive < 1 || s < 1) return;
      const y = 11 + last.boss.dy;
      if (s < 2) {
        if (ctx.ringTimer(2.5)) {
          const off = (Math.floor(t / 2.5) % 2) * (Math.PI / 16);
          for (let k = 0; k < 16; k++) {
            const a = (k / 16) * TAU + off;
            const d = new V3(Math.cos(a), -0.3, Math.sin(a)).normalize();
            ctx.shots.fire('bolt', new V3(Math.cos(a) * 10.5, y, Math.sin(a) * 10.5), d.multiplyScalar(11), {life: 5});
          }
        }
      } else if (ctx.ringTimer(0.15)) {
        for (let arm = 0; arm < 2; arm++) {
          const a = t * 1.3 + arm * Math.PI;
          const d = new V3(Math.cos(a), -0.28, Math.sin(a)).normalize();
          ctx.shots.fire('bolt', new V3(Math.cos(a) * 10.5, y, Math.sin(a) * 10.5), d.multiplyScalar(12), {life: 5});
        }
      }
    },
  };
}
