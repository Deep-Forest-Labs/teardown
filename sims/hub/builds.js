// Every builder by kind: the frozen v0 stand-ins (standins.js) plus later versions (enemies/*.js).
// A version listed in versions.js points at one of these keys; keys are never reused for a different behaviour.
import {buildSkull2} from './enemies/skull2.js';
import {buildSwarmer} from './enemies/swarmer.js';
import {BUILD} from './standins.js';
import {cardBuilder} from './enemies/altar-views.js';

// the Altar enemies ported from their studies (enemies/<id>.kin.js + altar-views.js), 2026-12-04
const ALTAR_V1 = Object.fromEntries(['puffer', 'scorpion', 'ws3', 'portal', 'quadruped', 'shooter'].map((k) => [`${k}-v1`, cardBuilder(k)]));
export const BUILDS = {...BUILD, swarmer: buildSwarmer, skull2: buildSkull2, ...ALTAR_V1};
