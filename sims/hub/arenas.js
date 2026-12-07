// Whitebox blockouts of the nine arenas, from the Levels board's concept lines. Rough proxies for talking about
// enemies in place, not the level whiteboxes themselves (those live in the Unity project and on the board).
// Colours follow the board legend: pads orange, lifts yellow, hazards red, edges blue.
// Each returns {group, update(t), spots, prince, cam}: spots are [x, y, z] stands for enemies, prince is the boss
// anchor, cam is {target, az, el, dist}.
import * as THREE from 'three';
import {BOSS, eightLayout, JUMP_PADS, PORTALS, SLAB, STEP, WALL_H} from './biomes/eight.js';
const dirName = (d) => ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'][Math.round((((d % 360) + 360) % 360) / 45) % 8];

export const LEG = {
  floor: '#5d5a63',
  floor2: '#4a4750',
  wall: '#6f6b75',
  pad: '#d9660b',
  lift: '#b59b17',
  hazard: '#c0281c',
  edge: '#3a83c4',
  blood: '#6e1a14',
  gold: '#9a7a2a',
  flesh: '#7a2e2a',
  bile: '#8a5a1a',
  ice: '#9fb8cc',
  fire: '#e0561a',
};

const std = (c, extra = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 0.9, flatShading: true, ...extra});
const tag = (m, t) => ((m.userData.tag = t), m);
const glow = (c, o = 0.35) => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthWrite: false});

function kit(group) {
  const add = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...p);
    m.rotation.set(...r);
    m.castShadow = shadow;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  const ring = (r0, r1, h, mat, y = 0, seg = 64, start = 0, len = Math.PI * 2) => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, r1, start, start + len, false);
    shape.absarc(0, 0, r0, start + len, start, true);
    const geo = new THREE.ExtrudeGeometry(shape, {depth: h, bevelEnabled: false, curveSegments: seg});
    geo.rotateX(-Math.PI / 2);
    return add(geo, mat, [0, y, 0]);
  };
  // tags read by the player: pad launches, slow / ice change footing, hazard hurts, nocollide is not floor
  const tag = (m, t) => ((m.userData.tag = t), m);
  const pad = (p) => tag(add(new THREE.CylinderGeometry(0.9, 0.9, 0.25, 12), std(LEG.pad, {emissive: new THREE.Color(LEG.pad), emissiveIntensity: 0.4}), p), 'pad');
  return {add, ring, pad, tag};
}

const around = (n, r, y, off = 0) => Array.from({length: n}, (_, k) => {
  const a = off + (k / n) * Math.PI * 2;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});

export const ARENAS = {
  // The Eight (Rob, Level 26): Ops's pick for The Altar on 2026-12-04. Real metres from eight.py via biomes/eight.js,
  // so the stage does not stretch it (roster metric: true). One-way bands and the boss-round pads are see-through:
  // they can be jumped up through and shot through. Walls are ghosted so the hall reads from above.
  // opts: {boss: false} leaves the boss out, {pads: false} leaves the boss-round pads out (for stages that draw their own).
  altar(g, {boss: withBoss = true, pads: withPads = true} = {}) {
    const {add} = kit(g);
    const L = eightLayout();
    const prism = (poly, y0, h, mat) => {
      const shape = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, y)));
      const geo = new THREE.ExtrudeGeometry(shape, {depth: h, bevelEnabled: false});
      geo.rotateX(-Math.PI / 2);
      return add(geo, mat, [0, y0, 0]);
    };
    const outline = (mesh, colour, o = 0.9) => {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 20), new THREE.LineBasicMaterial({color: colour, transparent: true, opacity: o}));
      l.position.copy(mesh.position);
      g.add(l);
      return l;
    };
    const see = (c, o) => std(c, {transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide});
    prism(L.floor, -1, 1, std(LEG.floor));
    for (const q of L.terraces) prism(q, -0.5, STEP + 0.5, std(LEG.floor2));
    for (const q of L.mouths) prism(q, -1, 1, std(LEG.floor));
    for (const q of L.hall) prism(q, -1, 1, std(LEG.floor));
    for (const p of L.pockets) prism(p.verts, -1, 1, std(LEG.floor2));
    const wallMat = see(LEG.wall, 0.16);
    for (const q of L.walls) outline(tag(prism(q, -0.5, WALL_H + 0.5, wallMat), 'nocollide'), '#8d8896', 0.35);
    // the pocket rims past the mouth are a fall: a red lip line, no wall
    for (const p of L.pockets) {
      const pts = p.verts.map(([x, y]) => new THREE.Vector3(x, 0.05, -y));
      g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color: LEG.hazard})));
    }
    // ritual sigil on the centre floor: eight spokes, one per flat
    tag(add(new THREE.RingGeometry(11.5, 12.5, 8, 1, Math.PI / 8).rotateX(-Math.PI / 2), glow(LEG.blood, 0.8), [0, 0.03, 0], [0, 0, 0], false), 'nocollide');
    // one-way bands: transparent slabs with lit edges
    const bandMat = see('#5f9fd6', 0.2);
    for (const b of L.bands) for (const q of b.polys) outline(tag(prism(q, b.top - SLAB, SLAB, bandMat), 'oneway'), LEG.edge);
    // boss-round pads (proposal): transparent, gold edges, a ghost lift column under each
    const padMat = see(LEG.lift, 0.22);
    const pads = (withPads ? L.pads : []).map((p) => {
      const m = tag(prism(L.padQuad(p), p.top - SLAB, SLAB, padMat), 'oneway');
      const e = outline(m, '#f2d34a');
      const cx = p.r * Math.cos((p.theta * Math.PI) / 180);
      const cz = -p.r * Math.sin((p.theta * Math.PI) / 180);
      const col = tag(add(new THREE.BoxGeometry(2, p.top - SLAB, 2).translate(0, (p.top - SLAB) / 2, 0), see(LEG.lift, 0.06), [cx, 0, cz], [0, (p.theta * Math.PI) / 180, 0], false), 'nocollide');
      return {m, e, col, top: p.top, base: p.top - SLAB, rise: p.rise, y: 0};
    });
    // jump pads (GH-579): ToTarget discs with their flight arc. The crown and spire ones fire only while their boss pad is up.
    const padByName = Object.fromEntries((withPads ? L.pads : []).map((p, i) => [`${p.tier} ${dirName(p.theta)}`, pads[i]]));
    const jumps = JUMP_PADS.map((j) => {
      const [x0, y0, h0] = j.from;
      const [x1, y1, h1] = j.to;
      const peak = Math.max(h0, h1) + j.apex;
      const disc = tag(add(new THREE.CylinderGeometry(1.5, 1.5, 0.2, 20), std(LEG.pad, {emissive: new THREE.Color(LEG.pad), emissiveIntensity: 0.7}), [x0, h0 + 0.1, -y0]), 'pad');
      const gate = j.gate ? padByName[j.gate] : null;
      disc.userData.launch = (pos, grav) => {
        if (gate && !(gate.up)) return null;
        const s = g.scale.x || 1;
        const to = new THREE.Vector3(x1, h1, -y1);
        g.localToWorld(to);
        const top = g.position.y + peak * s;
        const vy = Math.sqrt(2 * grav * Math.max(0.5, top - pos.y));
        const t = vy / grav + Math.sqrt(2 * Math.max(0.1, top - to.y) / grav);
        return {vx: (to.x - pos.x) / t, vy, vz: (to.z - pos.z) / t, t};
      };
      const n = 24;
      const arc = Array.from({length: n + 1}, (_, k) => {
        const u = k / n;
        // a parabola through both ends that peaks at `peak`
        const a = h0;
        const c = peak;
        const tPk = (() => {
          const r0 = Math.sqrt(c - h0);
          const r1 = Math.sqrt(c - h1);
          return r0 / (r0 + r1);
        })();
        const y = u <= tPk ? c - (c - a) * ((u - tPk) / tPk) ** 2 : c - (c - h1) * ((u - tPk) / (1 - tPk)) ** 2;
        return new THREE.Vector3(x0 + (x1 - x0) * u, y, -(y0 + (y1 - y0) * u));
      });
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc), new THREE.LineDashedMaterial({color: LEG.pad, dashSize: 0.8, gapSize: 0.6, transparent: true, opacity: 0.75}));
      line.computeLineDistances();
      g.add(line);
      return {disc, line, gate};
    });
    // portal rings: 16 at 40 m and 16 at 66 m, centres at 33 m
    for (const ring of PORTALS) for (const [x, y, z] of around(ring.n, ring.r, ring.y, Math.PI / ring.n)) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.25, 6, 16), glow(LEG.edge, 0.7));
      t.position.set(x, y, z);
      t.lookAt(0, y, 0);
      tag(t, 'nocollide');
      g.add(t);
    }
    // the boss: Leviathan body hovering over the anchor. Mantle r 10, underside 8 m, crown 18 m, eight eyes on top
    const boss = new THREE.Group();
    if (withBoss) g.add(boss);
    const flesh = std('#8c4a42');
    const prof = [[0.01, BOSS.underside], [6, BOSS.underside - 0.3], [9.4, BOSS.underside + 0.6], [BOSS.mantleR, 11], [9.6, 13], [8, 15], [6.5, 16.2], [4, 17.4], [0.01, BOSS.crown]].map(([r, y]) => new THREE.Vector2(r, y));
    const mantle = new THREE.Mesh(new THREE.LatheGeometry(prof, 8).rotateY(Math.PI / 8), flesh);
    mantle.castShadow = true;
    boss.add(tag(mantle, 'nocollide'));
    const eyes = [];
    for (let k = 0; k < BOSS.eyes; k++) {
      const a = ((k + 0.5) / BOSS.eyes) * Math.PI * 2;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 8), std(LEG.hazard, {emissive: new THREE.Color(LEG.hazard), emissiveIntensity: 0.8}));
      eye.position.set(Math.cos(a) * BOSS.eyeR, BOSS.eyeY, Math.sin(a) * BOSS.eyeR);
      boss.add(tag(eye, 'nocollide'));
      eyes.push(eye);
      // rim grip: one per octagon side
      const grip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 2.4), std('#cdbf9f'));
      grip.position.set(Math.cos(a) * (BOSS.mantleR + 0.2), 11, Math.sin(a) * (BOSS.mantleR + 0.2));
      grip.rotation.y = -a;
      boss.add(tag(grip, 'nocollide'));
    }
    // tentacles: separate meshes, idle sway, no smashing
    const arms = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(a) * 6.5, BOSS.underside - 0.2, Math.sin(a) * 6.5);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.1, 7.2, 7).translate(0, -3.6, 0), std('#6e332d'));
      pivot.add(tag(arm, 'nocollide'));
      boss.add(pivot);
      arms.push({pivot, a});
    }
    return {
      update: (t) => {
        for (const {pivot, a} of arms) {
          pivot.rotation.x = Math.sin(t * 0.9 + a * 2) * 0.12 + Math.sin(a) * 0.18;
          pivot.rotation.z = Math.cos(t * 0.7 + a * 3) * 0.12 - Math.cos(a) * 0.18;
        }
        for (const [i, e] of eyes.entries()) e.material.emissiveIntensity = 0.6 + 0.35 * Math.sin(t * 2.4 + i);
        // the boss round on a loop: health runs 1 -> 0 over 18 s, pads rise as it passes each pad's mark
        const health = 1 - ((t % 21) / 18);
        for (const p of pads) {
          const want = health <= p.rise && health > 0 ? 0 : -(p.base + 1);
          p.y += (want - p.y) * 0.06;
          p.m.position.y = p.base + p.y;
          p.e.position.y = p.base + p.y;
          p.col.scale.y = Math.max(0.001, (p.base + p.y) / p.base);
          p.m.visible = p.e.visible = p.col.visible = p.base + p.y > -0.5;
          p.e.material.opacity = 0.65 + 0.3 * Math.sin(t * 1.6 + p.top);
          p.up = p.y > -0.05;
        }
        for (const j of jumps) {
          const live = !j.gate || j.gate.up;
          j.line.visible = live;
          j.disc.material.emissiveIntensity = live ? 0.55 + 0.3 * Math.sin(t * 3) : 0.05;
        }
        boss.position.y = Math.sin(t * 0.6) * 0.25;
      },
      boss,
      spots: [[18, 0, 10], [-16, 0, -14], [0, 0, 28], [33.2, 2.5, -33.2], [-52.3, 0, 52.3], [0, 7.5, -31], [41, 15, 0], [-41, 15, 0]],
      prince: null,
      cam: {target: [0, 6, 0], az: 30, el: 48, dist: 235},
      fog: [260, 520],
    };
  },
  void(g) {
    const {add, ring, pad, tag} = kit(g);
    add(new THREE.CylinderGeometry(8, 8, 1.2, 40), std(LEG.floor), [0, -0.6, 0]);
    for (let k = 0; k < 8; k++) ring(10, 16, 1.2, std(LEG.floor2), 4 - 1.2, 16, (k / 8) * Math.PI * 2 + 0.06, Math.PI / 4 - 0.12);
    for (let k = 0; k < 12; k++) ring(18, 24, 1.2, std(LEG.floor), 8 - 1.2, 12, (k / 12) * Math.PI * 2 + 0.05, Math.PI / 6 - 0.1);
    for (const r of [8, 16, 24]) ring(r - 0.15, r, 0.05, glow(LEG.edge, 0.8), r === 8 ? 0.01 : r === 16 ? 4.01 : 8.01);
    for (const p of around(4, 7, 0.1, 0.4)) pad(p);
    for (const p of around(6, 15, 4.1, 0.2)) pad(p);
    tag(add(new THREE.CylinderGeometry(40, 40, 0.2, 48), std('#0b0a10'), [0, -30, 0], [0, 0, 0], false), 'nocollide'); // the abyss floor far below
    return {
      update: () => {},
      spots: [[13, 4, 0], [-21, 8, 3], [0, 7, -12], [5, 0, 4], [-12, 4, -6], [20, 8, -9], [-4, 0, -5], [9, 4, 10]],
      prince: [0, 22, 0],
      cam: {target: [0, 6, 0], az: 30, el: 30, dist: 62},
    };
  },
  ruins(g) {
    const {add, ring, pad} = kit(g);
    add(new THREE.BoxGeometry(42, 1, 42), std(LEG.floor), [0, -0.5, 0]);
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if ((x + z) % 2 === 0) add(new THREE.BoxGeometry(3.6, 0.05, 3.6), std('#3e3b44'), [x * 4, 0.02, z * 4]); // cracked tiles
    for (const p of around(8, 13, 0)) {
      add(new THREE.CylinderGeometry(1.4, 1.6, 10, 8), std(LEG.wall), [p[0], 5, p[2]]);
      pad([p[0], 10.15, p[2]]);
    }
    ring(16, 19, 0.8, std(LEG.floor2), 9.4, 48); // ring gallery
    for (const p of around(8, 10, 0, Math.PI / 8)) pad(p); // ground pads: up to the pillar tops
    for (const p of around(16, 17.5, 0, 0.2)) add(new THREE.BoxGeometry(0.8, 9.4, 0.8), std(LEG.wall), [p[0], 4.7, p[2]]);
    add(new THREE.BoxGeometry(8, 2, 8), std(LEG.wall), [0, 1, -10]); // the dais
    return {
      update: () => {},
      spots: [[0, 2, -6], [10, 0, 8], [-17.5, 10.2, 2], [6, 0, -3], [-8, 0, 7], [14, 0, -14], [-5, 0, -14], [3, 0, 12]],
      prince: [0, 18, -10],
      cam: {target: [0, 5, 0], az: 30, el: 30, dist: 56},
    };
  },
  gluttony(g) {
    const {add, pad, tag} = kit(g);
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const r = (k / 12) * 22;
      pts.push(new THREE.Vector2(r, 0.002 * r * r * r * 0.12));
    }
    pts.push(new THREE.Vector2(22.5, 9));
    add(new THREE.LatheGeometry(pts, 48), std(LEG.flesh, {side: THREE.DoubleSide}), [0, -0.2, 0]);
    const bile = tag(add(new THREE.CylinderGeometry(15, 15, 0.1, 48), std(LEG.bile, {emissive: new THREE.Color(LEG.bile), emissiveIntensity: 0.15}), [0, 0.3, 0]), 'slow');
    const mounds = [];
    for (const [x, z, s] of [[5, 3, 3], [-6, 5, 2.4], [0, -8, 3.4], [9, -6, 2.2], [-9, -5, 2.8], [-3, 11, 2.6], [11, 8, 2]]) mounds.push(add(new THREE.SphereGeometry(s, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), std('#8c3a33'), [x, 0, z]));
    for (const p of around(5, 20, 3.5, 0.3)) pad(p);
    return {
      update: (t) => {
        mounds.forEach((m, k) => m.scale.setScalar(1 + 0.08 * Math.sin(t * 0.7 + k)));
        bile.material.emissiveIntensity = 0.12 + 0.05 * Math.sin(t);
      },
      spots: [[5, 3.2, 3], [-9, 0.5, 2], [0, 3.6, -8], [12, 0.5, 2], [-6, 2.6, 5], [8, 0.5, -11], [-12, 0.5, -10], [3, 0.5, 13]],
      prince: [0, 18, 0],
      cam: {target: [0, 4, 0], az: 40, el: 34, dist: 52},
    };
  },
  greed(g) {
    const {add, ring} = kit(g);
    add(new THREE.CylinderGeometry(10, 10, 1, 8), std(LEG.floor), [0, -0.5, 0]);
    ring(12, 17, 3, std(LEG.gold), 0, 8);
    ring(19, 24, 6, std('#7d6324'), 0, 8);
    const lifts = around(6, 18, 0, 0.26).map((p) => add(new THREE.BoxGeometry(2.6, 0.5, 2.6), std(LEG.lift, {emissive: new THREE.Color(LEG.lift), emissiveIntensity: 0.25}), p));
    for (const p of around(4, 14.5, 3, 0.8)) add(new THREE.ConeGeometry(1.6, 1.8, 7), std('#d6b44a', {metalness: 0.5, roughness: 0.4}), [p[0], 3.9, p[2]]); // treasure piles
    return {
      update: (t) => lifts.forEach((l, k) => (l.position.y = 3 + 3 * Math.sin(t * 0.6 + k * 1.05))),
      spots: [[4, 0, 3], [-14.5, 3, 3], [0, 0, -6], [21, 6, 2], [-6, 0, 4], [10, 3, -9], [-21, 6, -5], [6, 0, 8]],
      prince: [0, 20, 0],
      cam: {target: [0, 5, 0], az: 30, el: 32, dist: 60},
    };
  },
  lust(g) {
    const {add, ring, tag} = kit(g);
    add(new THREE.CylinderGeometry(20, 20, 1, 48), std(LEG.floor), [0, -0.5, 0]);
    for (const p of around(6, 16, 0, 0.5)) tag(add(new THREE.CylinderGeometry(1.6, 1.6, 26, 16, 1, true), glow('#cfd8ff', 0.12), [p[0], 13, p[2]], [0, 0, 0], false), 'updraft');
    const petals = around(5, 9, 14, 0.1).map((p, k) => add(new THREE.CylinderGeometry(3.2, 3.2, 0.4, 6), std('#7d5a73'), p, [0.25 * Math.sin(k), 0, 0.25 * Math.cos(k)]));
    const wind = new THREE.Group();
    for (let k = 0; k < 10; k++) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.2, 3), glow('#ffffff', 0.25));
      const a = (k / 10) * Math.PI * 2;
      m.position.set(Math.cos(a) * 11, 0.6, Math.sin(a) * 11);
      m.rotation.set(0, -a, Math.PI / 2);
      wind.add(m);
    }
    g.add(wind);
    ring(19.6, 20, 0.05, glow(LEG.edge, 0.7), 0.01);
    return {
      update: (t) => {
        wind.rotation.y = t * 0.35;
        petals.forEach((p, k) => (p.position.y = 14 + 0.4 * Math.sin(t * 0.5 + k)));
      },
      spots: [[3, 0, 6], [9, 14.6, 0], [-6, 0, -3], [-2.8, 14.6, 8.6], [10, 0, -6], [-12, 0, 6], [5, 0, -12], [-4, 0, 13]],
      prince: [0, 22, 0],
      cam: {target: [0, 7, 0], az: 30, el: 26, dist: 58},
    };
  },
  wrath(g) {
    const {add, pad, tag} = kit(g);
    add(new THREE.BoxGeometry(44, 1, 44), std(LEG.floor), [0, -0.5, 0]);
    for (let tier = 0; tier < 3; tier++) {
      const h = 3 + tier * 3;
      for (const sx of [-1, 1]) add(new THREE.BoxGeometry(6, h, 30 - tier * 6), std(LEG.wall), [sx * (19 - tier * 6), h / 2, 0]);
    }
    for (const [x, z] of [[-11, 8], [11, -8], [-11, -8], [11, 8]]) pad([x, 0.1, z]); // climb out of the fire
    const fire = tag(add(new THREE.BoxGeometry(44, 0.2, 44), std(LEG.fire, {emissive: new THREE.Color(LEG.fire), emissiveIntensity: 0.8, transparent: true, opacity: 0.6}), [0, 0, 0], [0, 0, 0], false), 'fire');
    return {
      update: (t) => (fire.position.y = Math.max(0.05, 1.4 * Math.sin(t * 0.35) + 0.2)),
      spots: [[0, 0, 4], [19, 3, -6], [-13, 6, 4], [3, 0, -8], [-6, 0, 9], [13, 6, 8], [-19, 3, -10], [8, 0, 12]],
      prince: [0, 22, -2],
      cam: {target: [0, 5, 0], az: 25, el: 32, dist: 58},
    };
  },
  fraud(g) {
    const {add} = kit(g);
    const tiles = [];
    for (let x = -5; x < 5; x++) for (let z = -3; z < 3; z++) {
      const fake = (x * 7 + z * 13 + 50) % 5 === 0;
      tiles.push({m: add(new THREE.BoxGeometry(4.2, 0.6, 4.2), std(fake ? '#55525c' : LEG.floor), [x * 4.4 + 2.2, -0.3, z * 4.4 + 2.2]), fake, k: tiles.length});
    }
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.6, 12, 27), std('#8a93a3', {metalness: 0.6, roughness: 0.2}), [sx * 22.5, 6, 0]); // mirror walls
    const doorCols = [LEG.pad, LEG.edge, LEG.lift, '#8a2357'];
    around(8, 14, 0, 0.2).forEach((p, k) => {
      const mat = std(doorCols[k % 4], {emissive: new THREE.Color(doorCols[k % 4]), emissiveIntensity: 0.4});
      add(new THREE.BoxGeometry(0.5, 4.2, 0.5), mat, [p[0] - 1, 2.1, p[2] * 0.7]);
      add(new THREE.BoxGeometry(0.5, 4.2, 0.5), mat, [p[0] + 1, 2.1, p[2] * 0.7]);
      add(new THREE.BoxGeometry(2.5, 0.5, 0.5), mat, [p[0], 4.2, p[2] * 0.7]);
    });
    return {
      update: (t) => tiles.filter((x) => x.fake).forEach((x) => (x.m.position.y = -0.3 - Math.max(0, Math.sin(t * 0.6 + x.k)) * 6)),
      spots: [[2, 0, 4], [-10, 0, -4], [8, 0, -6], [-4, 0, 7], [13, 0, 5], [-15, 0, 7], [0, 0, -10], [16, 0, -9]],
      prince: [0, 19, 0],
      cam: {target: [0, 4, 0], az: 28, el: 34, dist: 54},
    };
  },
  treachery(g) {
    const {add, tag} = kit(g);
    const pts = [];
    for (let k = 0; k <= 10; k++) pts.push(new THREE.Vector2((k / 10) * 22, Math.pow(k / 10, 4) * 7));
    add(new THREE.LatheGeometry(pts, 48), std('#c8d6e2', {side: THREE.DoubleSide}), [0, -0.1, 0]);
    tag(add(new THREE.CylinderGeometry(17, 17, 0.12, 48), std(LEG.ice, {metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.85}), [0, 0.05, 0]), 'ice');
    for (const [x, z, a] of [[6, -4, 0.3], [-8, 3, 1.2], [2, 9, 2], [-4, -10, 0.8], [11, 6, 2.6], [-12, -7, 1.9]]) add(new THREE.CapsuleGeometry(0.4, 1.1, 2, 6), std('#35414e'), [x, -0.5, z], [Math.PI / 2, a, 0], false); // frozen in the lake
    return {
      update: () => {},
      spots: [[6, 0.1, -4], [-10, 0.1, 6], [0, 0.1, -9], [8, 0.1, 7], [-6, 0.1, -3], [12, 0.1, -9], [-13, 0.1, -9], [2, 0.1, 13]],
      prince: [0, 17, 0],
      cam: {target: [0, 3, 0], az: 32, el: 30, dist: 50},
    };
  },
};

/** A 1.8 m player ghost for scale. */
export function playerMarker() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.2, 2, 8), new THREE.MeshStandardMaterial({color: '#5fd4c8', emissive: new THREE.Color('#5fd4c8'), emissiveIntensity: 0.35, flatShading: true}));
  m.position.y = 0.9;
  m.castShadow = true;
  g.add(m);
  return g;
}
