// Shared by the Altar enemy versions (puffer, scorpion, ws3, portal, quadruped, shooter v1): the Altar palette from
// the Tripo four-view concept sheets (/mnt/project-files/tripo-altar/final-views: red-brown cracked plating, bone-white
// seams and spikes, dark joints, red glow on the weak points), a recolour for the study machines' material sets, and a
// weak-point pool that follows world positions each frame.
import * as THREE from 'three';
import {createWeakpoints} from '../../dfl-kit/weakpoint.js';
import {materials} from '../../slumber-kit/studio.js';

export const ALTAR = {
  plate: '#7b3427', // red-brown plating
  deep: '#4b1d16', // the cracks between plates
  bone: '#d8cbb0', // seams, spikes, horns
  dark: '#1f1613', // joints, drums
  steel: '#3a302d',
  glow: '#c8321c', // a seam glow, never the weak-point red
};

/** The study machines' material set (studio.materials keys) in the Altar palette. */
export function altarMaterials() {
  const m = materials();
  recolor(m);
  return m;
}
export function recolor(m) {
  m.flesh.color.set(ALTAR.plate);
  m.flesh.sheenColor?.set('#a8574a');
  m.fleshDeep.color.set(ALTAR.deep);
  m.fleshDeep.sheenColor?.set('#7a3a30');
  m.membrane.color.set('#8a3d31');
  m.bone.color.set(ALTAR.bone);
  m.steel.color.set(ALTAR.steel);
  m.dark.color.set(ALTAR.dark);
  m.accent.color.set(ALTAR.glow);
  return m;
}
export const flat = (c, extra = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.8, flatShading: true, ...extra});

/**
 * A weak-point pool under `parent` (world space). set(list, ctx) draws [{p, open, hit, dead}] facing the camera.
 */
export function weakPool(parent, n, r) {
  const before = new Set(parent.children);
  const w = createWeakpoints(parent, n, r);
  const meshes = parent.children.filter((c) => !before.has(c));
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const P = new THREE.Vector3();
  const S = new THREE.Vector3(1, 1, 1);
  const C = new THREE.Vector3();
  return {
    meshes,
    set(list, ctx, t) {
      for (const m of meshes) m.visible = ctx.showWeak !== false;
      w.face(ctx.camera);
      for (let i = 0; i < n; i++) {
        const k = list[i];
        if (!k) {
          w.set(i, M.makeScale(0, 0, 0), {open: 0, dead: 1});
          continue;
        }
        // the socket faces the camera, so the orb reads from any side
        P.set(...k.p);
        ctx.camera.getWorldPosition(C);
        Q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), C.sub(P).normalize());
        M.compose(P, Q, S);
        w.set(i, M, {open: k.open, hit: k.hit || 0, dead: k.dead || 0, pulse: 0.5 + 0.5 * Math.sin(t * 5 + i)});
      }
      w.commit();
    },
    dispose() {
      for (const m of meshes) parent.remove(m);
    },
  };
}

/** Yaw a local point (x, y, z) by `yaw` (0 faces +z) and add the origin. */
export const toWorld = (o, yaw, p) => [o[0] + p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), o[1] + p[1], o[2] - p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)];
