// The GLB loader, built by tools/build-hub.mjs as hub/gltf-loader.js, a file next to the page (not inlined: it keeps the
// page under 1 MB). glb.js imports it only when models/index.json lists a model. 'three' in here is its own copy with
// the page's scene-graph classes laid over it (globalThis.__HUB_THREE, set by glb.js), so loaded meshes are the page's.
export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
// Tripo exports are meshopt-compressed (EXT_meshopt_compression): the loader needs the decoder set.
export {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
