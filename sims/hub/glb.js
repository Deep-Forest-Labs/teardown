// GLB swap-in for the Bestiary's enemy versions. When `models/<id>.glb` sits next to the page (build-hub copies
// sims/hub/models/*.glb there and lists them in models/index.json), an enemy loads it in place of its procedural body.
// No index, no file, a file:// page or a failed load: nothing changes, the procedural body stays. The page itself
// never carries a model (it stays under 1 MB); the GLBs are external files.
//
// Naming contract for the Tripo exports (Blender object or mesh names):
//   weak points  names starting Eye_, Crystal_, WP_, Orb_ or Gem_  -> the enemy's weak points, in name order
//   jaw          a node named `jaw` or ending `_Jaw` (any case)       -> turns open on the enemy's tell or attack
// The model is fitted to the procedural body's height, standing on its root (feet at y 0), facing +z.
import * as THREE from 'three';

// GLTFLoader and SkeletonUtils live in hub/gltf-loader.js (gltf-entry.js), fetched only once a model is listed
// the page's own classes for the scene graph, so loaded meshes, bones and materials are this page's THREE; the loader
// file bundles its own copy of everything else (it is only fetched when a model is listed)
const LOADER_THREE = {Object3D: THREE.Object3D, Group: THREE.Group, Mesh: THREE.Mesh, SkinnedMesh: THREE.SkinnedMesh, Bone: THREE.Bone, Skeleton: THREE.Skeleton, BufferGeometry: THREE.BufferGeometry, BufferAttribute: THREE.BufferAttribute, Material: THREE.Material, MeshStandardMaterial: THREE.MeshStandardMaterial, MeshBasicMaterial: THREE.MeshBasicMaterial, Texture: THREE.Texture, Color: THREE.Color, Vector3: THREE.Vector3, Quaternion: THREE.Quaternion, Matrix4: THREE.Matrix4, Box3: THREE.Box3};
let addonsP = null;
const addons = () => {
  if (!addonsP) {
    globalThis.__HUB_THREE = LOADER_THREE;
    const url = new URL('gltf-loader.js', location.href).href;
    addonsP = import(/* external */ url);
  }
  return addonsP;
};

/** The loader module (GLTFLoader, MeshoptDecoder, cloneSkinned), for other pages that load a GLB by URL. */
export const loadAddons = () => addons();

const WEAK_NAME = /^(eye_|crystal_|wp_|orb_|gem_)/i;
const JAW_NAME = /(^jaw$|_jaw$)/i;
let index = null;
const cache = new Map();
const base = () => {
  try {
    return new URL('models/', location.href).href;
  } catch {
    return 'models/';
  }
};

/** The ids that have a GLB next to the page (an empty set when there is no index). */
export function modelIndex() {
  if (!index) {
    index = (typeof fetch === 'function' && typeof location !== 'undefined' && location.protocol !== 'file:'
      ? fetch(`${base()}index.json`).then((r) => (r.ok ? r.json() : [])).catch(() => [])
      : Promise.resolve([])
    ).then((a) => new Set(Array.isArray(a) ? a : []));
  }
  return index;
}

/** {scene, cloneSkinned} for models/<id>.glb, or null. Loaded once per page. */
export function loadModel(id) {
  if (!cache.has(id)) {
    cache.set(id, modelIndex().then((s) => (s.has(id) ? addons().then(({GLTFLoader, MeshoptDecoder, cloneSkinned}) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base()}${id}.glb`).then((g) => ({scene: g.scene, cloneSkinned}))) : null)).catch(() => null));
  }
  return cache.get(id);
}

/** Pure: pick the weak-point and jaw nodes out of a list of names (for checks and for the binder). */
export function bindNames(names) {
  const weak = names.filter((n) => WEAK_NAME.test(n)).sort();
  const jaw = names.find((n) => JAW_NAME.test(n)) || null;
  return {weak, jaw};
}

/**
 * Swap a procedural body for the GLB when it exists.
 * holder: the group the model goes in (posed like the body); body: the procedural Object3D to hide.
 * height: the procedural body's height in metres (the model is scaled evenly to it).
 */
export function glbSkin(id, holder, body, {height = 2} = {}) {
  const S = {ready: false, weak: [], jaw: null, jaw0: 0};
  loadModel(id).then((got) => {
    if (!got) return;
    const m = got.cloneSkinned(got.scene);
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const k = size.y > 1e-6 ? height / size.y : 1;
    m.scale.setScalar(k);
    const c = box.getCenter(new THREE.Vector3());
    m.position.set(-c.x * k, -box.min.y * k, -c.z * k);
    const byName = new Map();
    m.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true;
      if (o.name) byName.set(o.name, o);
    });
    const b = bindNames([...byName.keys()]);
    S.weak = b.weak.map((n) => byName.get(n));
    S.jaw = b.jaw ? byName.get(b.jaw) : null;
    S.jaw0 = S.jaw ? S.jaw.rotation.x : 0;
    holder.add(m);
    if (body) body.visible = false;
    S.ready = true;
  });
  const P = new THREE.Vector3();
  return {
    get ready() {
      return S.ready;
    },
    get weakCount() {
      return S.weak.length;
    },
    /** World position of the model's i-th weak point as [x, y, z], or null (use the procedural one). */
    weakAt(i) {
      if (!S.ready || !S.weak[i]) return null;
      S.weak[i].getWorldPosition(P);
      return [P.x, P.y, P.z];
    },
    /** Open the jaw 0..1 (about 35 degrees at 1). */
    jaw(u) {
      if (S.jaw) S.jaw.rotation.x = S.jaw0 + 0.6 * u;
    },
  };
}
