// A small turntable for a biome's finished models on its teardown sheet. A model card's button loads its GLB into one
// shared canvas (loader fetched on demand through glb.js), plays its clips and lets you orbit. Nothing loads until asked.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {loadAddons} from '../glb.js';

let v = null;
function make(host) {
  const renderer = new THREE.WebGLRenderer({antialias: true});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d1b24');
  scene.add(new THREE.HemisphereLight('#ffffff', '#4a3a36', 1.3));
  const key = new THREE.DirectionalLight('#fff1e0', 2.4);
  key.position.set(2, 3, 4);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.5;
  const clock = new THREE.Clock();
  const s = {renderer, scene, camera, controls, clock, model: null, mixer: null, clips: [], host: null};
  renderer.setAnimationLoop(() => {
    if (!s.host || !s.host.isConnected) return;
    const w = s.host.clientWidth;
    const h = Math.round(w * 0.56);
    if (renderer.domElement.width !== Math.round(w * devicePixelRatio)) {
      renderer.setPixelRatio(devicePixelRatio);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    s.mixer?.update(clock.getDelta());
    controls.update();
    renderer.render(scene, camera);
  });
  return s;
}

/** Load url into the viewer inside host; bar gets one button per animation clip. */
export async function showModel(host, bar, url) {
  v ??= make(host);
  v.host = host;
  host.replaceChildren(v.renderer.domElement);
  bar.textContent = 'Loading the model…';
  const {GLTFLoader, MeshoptDecoder} = await loadAddons();
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  if (v.model) v.scene.remove(v.model);
  v.model = g.scene;
  v.scene.add(g.scene);
  const box = new THREE.Box3().setFromObject(g.scene);
  const c = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3()).length();
  v.controls.target.copy(c);
  v.camera.position.set(c.x + size * 0.9, c.y + size * 0.35, c.z + size * 1.3);
  v.mixer = new THREE.AnimationMixer(g.scene);
  v.clips = g.animations;
  const play = (clip) => {
    v.mixer.stopAllAction();
    v.mixer.clipAction(clip).play();
    for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.textContent === clip.name));
  };
  bar.innerHTML = v.clips.length ? v.clips.map((c) => `<button type="button">${c.name}</button>`).join('') : '<span>No clips</span>';
  bar.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) play(v.clips.find((c) => c.name === b.textContent));
  };
  const idle = v.clips.find((c) => /idle/i.test(c.name)) || v.clips[0];
  if (idle) play(idle);
}
