// The Altar enemy versions as three.js bodies, shared by the hub horde (horde-altar.js) and the cards' own builders
// (one enemy on the plinth). Each view draws one enemy from its kin state and returns its weak points in world space
// ([{p, open, key}]) for the hit test. The study machines are built as they are and recoloured to the Altar palette;
// the portal and the shooter's body are drawn from their concept sheets. Every view tries models/<id>.glb first
// (glb.js) and keeps its procedural body when there is none.
import * as THREE from 'three';
import {buildPuffer} from '../../puffer-shared/machine.js';
import {buildScorpion} from '../../scorpion-shared/machine.js';
import {buildSpawner} from '../../spawner-shared/machine.js';
import {build as buildQuad} from '../../quadruped-shared/film.js';
import {PAL} from '../../slumber-kit/studio.js';
import {glbSkin} from '../glb.js';
import {ALTAR, flat, toWorld, weakPool} from './altar-kit.js';
import {newPuffer, RADIUS as PUFFER_R, SPEC as PF, stepPuffer} from './puffer.kin.js';
const PUFFER_SWELL = 1.6; // puffer.kin.js: swollen it is 1.6x its closed size
import {localPose, newScorpion, SPEC as SC, stepScorpion, weakOpen as scorpionOpen} from './scorpion.kin.js';
import {alive as wsAlive, crystalsLocal, newWS3, rel, stepWS3} from './ws3.kin.js';
import {gemLocal, litAt, newPortal, openness, SPEC as PT, stepPortal} from './portal.kin.js';
import {newQuadruped, SPEC as QD, stepQuadruped, weakOpen as quadOpen, worldPose} from './quadruped.kin.js';
import {eyeWorld, newShooter, SPEC as SH, stepShooter, weakOpen as shooterOpen} from './shooter.kin.js';

const TAU = Math.PI * 2;
// the studio palette's colours -> the Altar's (for study builds that keep their materials to themselves)
const MAP = {
  [PAL.flesh]: ALTAR.plate,
  [PAL.fleshDeep]: ALTAR.deep,
  [PAL.membrane]: '#8a3d31',
  [PAL.bone]: ALTAR.bone,
  [PAL.steel]: ALTAR.steel,
  [PAL.dark]: ALTAR.dark,
  [PAL.accent]: ALTAR.glow,
};
const seen = new WeakSet();
export function recolorTree(root) {
  root.traverse((o) => {
    if (!o.material || seen.has(o.material)) return;
    seen.add(o.material);
    const hex = `#${o.material.color?.getHexString()}`;
    if (MAP[hex]) o.material.color.set(MAP[hex]);
    if (o.material.sheenColor) o.material.sheenColor.set('#8a4a40');
  });
  return root;
}
const shadows = (root) => root.traverse((o) => o.isMesh && (o.castShadow = true));
const groundAt = (ctx, x, z, y) => ctx.ground?.(x, z, Math.min(6, y + 3)) ?? 0;

// ------------------------------------------------------------------ puffer
function pufferView(parent) {
  const holder = new THREE.Group();
  parent.add(holder);
  const inner = new THREE.Group();
  inner.scale.setScalar(PF.scale);
  holder.add(inner);
  const P = buildPuffer(inner);
  recolorTree(P.root);
  shadows(P.root);
  const skin = glbSkin('puffer', holder, inner, {height: 2 * PUFFER_R});
  return {
    group: holder,
    draw(e) {
      holder.position.set(...e.p);
      holder.rotation.y = e.yaw;
      P.update(e.u, e.fan);
      skin.jaw(e.u);
      // the GLB has no plates to part: it swells as a whole to the spec's swollen size
      holder.scale.setScalar(skin.ready ? 1 + (PUFFER_SWELL - 1) * e.u : 1);
      return [];
    },
  };
}

// ------------------------------------------------------------------ scorpion
function scorpionView(parent) {
  const holder = new THREE.Group();
  parent.add(holder);
  const inner = new THREE.Group();
  inner.scale.setScalar(SC.scale);
  holder.add(inner);
  const S = buildScorpion(inner);
  recolorTree(S.root);
  const weak = weakPool(parent, 1, 0.32);
  const skin = glbSkin('scorpion', holder, inner, {height: 2.4});
  return {
    group: holder,
    weak,
    draw(e, T, ctx) {
      const gy = groundAt(ctx, e.p[0], e.p[2], e.p[1]);
      e.p[1] = gy;
      holder.position.set(e.p[0], gy, e.p[2]);
      holder.rotation.y = e.yaw;
      S.root.position.z = -e.w;
      S.update(e.w, e.cl, e.cr, e.k, T);
      skin.jaw(e.state === 'scrape' || e.state === 'charge' ? 1 : 0);
      const L = localPose(e, T);
      const tip = skin.weakAt(0) || toWorld(e.p, e.yaw, L.bulb);
      const list = [{p: tip, open: scorpionOpen(e, T) ? 1 : 0, key: 'stinger', hit: e.hitT != null && T - e.hitT < 0.12 ? 1 : 0}];
      weak.set(list, ctx, T);
      return list;
    },
  };
}

// ------------------------------------------------------------------ WS-3
const crystalGeo = new THREE.OctahedronGeometry(0.2, 0).scale(1, 2.2, 1);
function ws3View(parent, e) {
  const holder = new THREE.Group();
  parent.add(holder);
  const inner = new THREE.Group();
  inner.scale.setScalar(e.scale);
  inner.rotation.y = Math.PI / 2; // the study walks toward -x; ours faces +z
  holder.add(inner);
  const W = buildSpawner(inner);
  recolorTree(W.root);
  shadows(W.root);
  const cs = crystalsLocal(e.crystals.length);
  const crystals = cs.map((c) => {
    const m = new THREE.Mesh(crystalGeo, new THREE.MeshStandardMaterial({color: '#5a0a08', emissive: '#c81a10', emissiveIntensity: 0.6, roughness: 0.2, flatShading: true}));
    m.position.set(...c);
    m.lookAt(-0.55, 3.705, 0); // lean in on the dome
    m.rotateX(Math.PI / 2);
    m.castShadow = true;
    W.body.add(m);
    return m;
  });
  const weak = weakPool(parent, cs.length, 0.3);
  const skin = glbSkin('spawner', holder, inner, {height: 4.7 * e.scale});
  return {
    group: holder,
    weak,
    draw(e, T, ctx) {
      const gy = groundAt(ctx, e.p[0], e.p[2], e.p[1]);
      e.p[1] = gy;
      holder.position.set(e.p[0], gy, e.p[2]);
      holder.rotation.y = e.yaw;
      const P = W.update(e.theta);
      W.root.position.x = -P.x;
      skin.jaw(P.squeeze);
      const list = cs.map((c, i) => {
        crystals[i].visible = e.crystals[i] > 0;
        crystals[i].material.emissiveIntensity = 0.5 + 0.4 * P.squeeze;
        const p = skin.weakAt(i) || toWorld(e.p, e.yaw, rel(e, [c[0], c[1] + 0.25, c[2]]));
        return e.crystals[i] > 0 ? {p, open: 1, key: i, hit: e.hitT?.[i] != null && T - e.hitT[i] < 0.12 ? 1 : 0} : null;
      });
      weak.set(list, ctx, T);
      return list;
    },
  };
}

// ------------------------------------------------------------------ portal
let swirlTex = null;
function swirl() {
  if (swirlTex || typeof document === 'undefined') return swirlTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, '#ffb070');
  g.addColorStop(0.25, '#e8301a');
  g.addColorStop(0.7, '#7a0d0a');
  g.addColorStop(1, '#2a0504');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(255,120,80,0.35)';
  x.lineWidth = 5;
  for (let arm = 0; arm < 5; arm++) {
    x.beginPath();
    for (let k = 0; k < 60; k++) {
      const r = 6 + k * 2;
      const a = (arm / 5) * TAU + k * 0.12;
      x.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a));
    }
    x.stroke();
  }
  swirlTex = new THREE.CanvasTexture(c);
  swirlTex.colorSpace = THREE.SRGBColorSpace;
  return swirlTex;
}
const stoneMat = flat('#5c4a40');
const stoneMat2 = flat('#46382f');
const settingMat = flat(ALTAR.bone);
function portalView(parent) {
  const holder = new THREE.Group();
  parent.add(holder);
  const body = new THREE.Group();
  holder.add(body);
  const midR = (PT.outerR + PT.faceR) / 2;
  const n = 14;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU;
    const w = 2 * midR * Math.sin(Math.PI / n) * 1.12;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, PT.outerR - PT.faceR + (k % 3 === 0 ? 0.35 : 0), 0.9 + (k % 2) * 0.25), k % 2 ? stoneMat : stoneMat2);
    b.position.set(Math.cos(a) * midR, PT.centreY + Math.sin(a) * midR, 0);
    b.rotation.z = a - Math.PI / 2;
    b.castShadow = true;
    body.add(b);
  }
  const face = new THREE.Mesh(new THREE.CircleGeometry(PT.faceR, 48), new THREE.MeshBasicMaterial({map: swirl(), color: '#ffffff', side: THREE.DoubleSide}));
  face.position.set(0, PT.centreY, 0.05);
  body.add(face);
  const gems = [];
  for (let k = 0; k < PT.gems; k++) {
    const p = gemLocal(k);
    const set = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.35), settingMat);
    set.position.set(p[0], p[1], 0.3);
    set.rotation.z = Math.PI / 4;
    body.add(set);
    const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0).scale(0.9, 1.4, 0.6), new THREE.MeshStandardMaterial({color: '#4a0606', emissive: '#ff2a14', emissiveIntensity: 0.1, roughness: 0.25, flatShading: true}));
    gm.position.set(...p);
    gm.rotation.z = Math.PI / 2 + (k * TAU) / PT.gems;
    body.add(gm);
    gems.push(gm);
  }
  const rocks = Array.from({length: 9}, (_, k) => {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + 0.12 * (k % 3), 0), stoneMat);
    body.add(r);
    return r;
  });
  const weak = weakPool(parent, PT.gems, 0.3);
  const skin = glbSkin('portal', holder, body, {height: PT.centreY + PT.outerR});
  return {
    group: holder,
    weak,
    draw(e, T, ctx) {
      holder.position.set(...e.p);
      holder.rotation.y = e.yaw;
      const o = openness(e, T);
      face.scale.setScalar(Math.max(0.001, o));
      face.rotation.z = -T * 1.4;
      const lit = new Set(litAt(T - e.born));
      gems.forEach((gm, k) => {
        const on = lit.has(k) && e.gems[k] > 0;
        gm.material.emissiveIntensity = e.gems[k] <= 0 ? 0 : on ? 1.1 + 0.3 * Math.sin(T * 4 + k) : 0.08;
        gm.visible = e.gems[k] > 0;
      });
      rocks.forEach((r, k) => {
        const a = T * (0.3 + 0.05 * k) + k * 0.7;
        const rr = PT.outerR + 0.8 + 0.4 * Math.sin(k * 1.9);
        r.position.set(Math.cos(a) * rr, PT.centreY + Math.sin(a) * rr, 0.3 * Math.sin(T + k));
        r.rotation.set(T + k, T * 0.7, 0);
      });
      body.scale.setScalar(e.closing == null ? 1 : Math.max(0.01, 1 - (T - e.closing) / PT.closeT));
      const list = gems.map((gm, k) => (lit.has(k) && e.gems[k] > 0 ? {p: skin.weakAt(k) || toWorld(e.p, e.yaw, gemLocal(k)), open: 1, key: k, hit: e.hitT?.[k] != null && T - e.hitT[k] < 0.12 ? 1 : 0} : null));
      weak.set(list, ctx, T);
      return list;
    },
  };
}

// ------------------------------------------------------------------ quadruped
function quadView(parent) {
  const holder = new THREE.Group();
  parent.add(holder);
  const inner = new THREE.Group();
  inner.scale.setScalar(QD.scale);
  holder.add(inner);
  const B = buildQuad(inner);
  recolorTree(B.root);
  shadows(B.root);
  const weak = weakPool(parent, 1, 0.34);
  const skin = glbSkin('quadruped', holder, inner, {height: 2.6});
  return {
    group: holder,
    weak,
    draw(e, T, ctx) {
      const gy = groundAt(ctx, e.o[0], e.o[2], e.o[1]);
      e.o[1] = gy;
      const W = worldPose(e, T, gy);
      holder.position.set(e.o[0], gy, e.o[2]);
      holder.rotation.y = W.yaw;
      B.update(W.ts);
      e.p = W.body;
      skin.jaw(W.ts > 9 && W.ts < 12 ? 1 : 0);
      const list = [{p: skin.weakAt(0) || W.spine, open: quadOpen(e, T) ? 1 : 0, key: 'spine', hit: e.hitT != null && T - e.hitT < 0.12 ? 1 : 0}];
      weak.set(list, ctx, T);
      return list;
    },
  };
}

// ------------------------------------------------------------------ shooter
const plateMat = flat(ALTAR.plate);
const deepMat = flat(ALTAR.deep);
const boneMat = flat(ALTAR.bone);
const darkMat = flat(ALTAR.dark);
const tendrilGeo = new THREE.CylinderGeometry(0.07, 0.1, 1, 6).translate(0, -0.5, 0);
function shooterView(parent) {
  const holder = new THREE.Group();
  parent.add(holder);
  const body = new THREE.Group();
  holder.add(body);
  body.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), darkMat));
  // the plates: a pod of seven round the eye, plus a crest of three over the top and back
  const petals = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU + Math.PI / 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.1);
    pivot.rotation.z = a - Math.PI / 2;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.7, 0.22).translate(0, 0.55, 0.35), k % 2 ? plateMat : deepMat);
    plate.castShadow = true;
    pivot.add(plate);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.9, 5).translate(0, 0.45, 0), boneMat);
    spike.position.set(0.42, 1.0, 0);
    spike.rotation.z = -0.5;
    pivot.add(spike);
    body.add(pivot);
    petals.push(pivot);
  }
  for (let k = 0; k < 3; k++) {
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 1.6), plateMat);
    crest.position.set((k - 1) * 0.55, 0.95 - Math.abs(k - 1) * 0.15, -0.35);
    crest.rotation.set(-0.35, 0, (k - 1) * -0.4);
    crest.castShadow = true;
    body.add(crest);
  }
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 12), boneMat);
  sclera.position.set(0, 0.1, 0.55);
  body.add(sclera);
  // the GT-6 gun: six barrels round a hub under the eye, spinning while it fires
  const gun = new THREE.Group();
  gun.position.set(...SH.muzzle).setZ(SH.muzzle[2] - 0.6);
  body.add(gun);
  gun.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 12).rotateX(Math.PI / 2), darkMat));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.2, 6).rotateX(Math.PI / 2).translate(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.5), boneMat);
    gun.add(b);
  }
  const tendrils = new THREE.InstancedMesh(tendrilGeo, darkMat, 9 * 4);
  tendrils.frustumCulled = false;
  holder.add(tendrils);
  const weak = weakPool(parent, 1, 0.3);
  const skin = glbSkin('shooter', holder, body, {height: 3.2});
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const Y = new THREE.Vector3(0, -1, 0);
  const D = new THREE.Vector3();
  const S = new THREE.Vector3(1, 0.5, 1);
  return {
    group: holder,
    weak,
    draw(e, T, ctx) {
      holder.position.set(...e.p);
      holder.rotation.y = e.yaw;
      holder.rotation.z = 0.06 * Math.sin(T * 1.3 + e.id);
      petals.forEach((p, k) => (p.rotation.x = -0.15 - 0.45 * e.open + 0.03 * Math.sin(T * 3 + k)));
      gun.rotation.z = e.psi;
      skin.jaw(e.open);
      // tendrils: four links each, hanging and swaying
      let n = 0;
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU;
        const p = new THREE.Vector3(Math.cos(a) * 0.55, -0.6, Math.sin(a) * 0.45 - 0.1);
        for (let i = 0; i < 4; i++) {
          const sw = 0.35 * Math.sin(T * 1.7 + k * 1.3 + i * 0.8) * (i + 1) * 0.3;
          D.set(Math.sin(sw) + 0.15 * Math.cos(a), -1, Math.cos(sw) * 0.2 - 0.2).normalize();
          Q.setFromUnitVectors(Y, D);
          S.set(1 - i * 0.18, 0.5, 1 - i * 0.18);
          tendrils.setMatrixAt(n++, M.compose(p, Q, S));
          p.addScaledVector(D, 0.5);
        }
      }
      tendrils.instanceMatrix.needsUpdate = true;
      const list = [{p: skin.weakAt(0) || eyeWorld(e), open: shooterOpen(e) ? 1 : 0, key: 'eye', hit: e.hitT != null && T - e.hitT < 0.12 ? 1 : 0}];
      weak.set(list, ctx, T);
      return list;
    },
  };
}

const VIEWS = {puffer: pufferView, scorpion: scorpionView, ws3: ws3View, portal: portalView, quadruped: quadView, shooter: shooterView};
/** A view for one enemy of `kind` under `parent`: {group, weak?, draw(e, T, ctx) -> weak list}. */
export function makeView(kind, parent, e) {
  const v = VIEWS[kind](parent, e);
  v.dispose = () => {
    parent.remove(v.group);
    v.weak?.dispose();
  };
  return v;
}

// ------------------------------------------------------------------ card builders (one enemy on the plinth)
// Each plays its behaviour against the player in Hunt, or a lure circling 7 m round its home in Wander.
const MAKE = {
  puffer: (K, t) => newPuffer(1, [K.home.x + 6, K.home.y + 4, K.home.z], t),
  scorpion: (K, t) => newScorpion(1, [K.home.x, K.home.y, K.home.z], t),
  ws3: (K, t) => newWS3(1, [K.home.x, K.home.y, K.home.z], t, K.tier || 1),
  portal: (K, t) => newPortal(1, [K.home.x, K.home.y, K.home.z], t, 0.6),
  quadruped: (K, t) => newQuadruped(1, [K.home.x - 4, K.home.y, K.home.z], t, 0),
  shooter: (K, t) => newShooter(1, [K.home.x, K.home.y + 7, K.home.z], t),
};
export function cardBuilder(kind) {
  return (g, K) => {
    g.position.set(0, 0, 0); // the views draw in world space
    let T = 0;
    let e = MAKE[kind](K, T);
    let view = makeView(kind, g, e);
    const reset = () => {
      view.dispose();
      e = MAKE[kind](K, T);
      view = makeView(kind, g, e);
    };
    return (ctx) => {
      const dt = ctx.dt * (ctx.speedMul ?? 1);
      T += dt;
      const on = ctx.hunt && ctx.player.on;
      const pp = ctx.player.pos;
      const P = on ? [pp.x, pp.y, pp.z] : [K.home.x + 7 * Math.cos(T * 0.3), K.home.y, K.home.z + 7 * Math.sin(T * 0.3)];
      const R = (ctx.leash ?? 9) + 1;
      if (kind === 'puffer') {
        if (stepPuffer(e, P, T, dt, K.home.y) === 'burst') {
          if (on) ctx.hurt('puffer');
          reset();
        }
      } else if (kind === 'scorpion') stepScorpion(e, P, T, dt, R);
      else if (kind === 'ws3') stepWS3(e, T, dt, R, () => ctx.shots?.pool(new THREE.Vector3(e.p[0], e.p[1] + 0.05, e.p[2]), 1.2, '#c0281c', 0.6));
      else if (kind === 'portal') {
        if (stepPortal(e, T, dt, () => {}) === 'gone') reset();
      } else if (kind === 'quadruped') stepQuadruped(e, P, T, R);
      else if (kind === 'shooter') stepShooter(e, P, T, dt, K.home.y, R, (s) => ctx.shots?.fire('blob', new THREE.Vector3(...s.p), new THREE.Vector3(...s.v), {gravity: 9.81, life: 5, radius: 0.35}));
      if (kind === 'ws3' && !wsAlive(e)) reset();
      view.draw(e, T, ctx);
    };
  };
}
