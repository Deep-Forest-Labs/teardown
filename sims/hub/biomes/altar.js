// The Altar's teardown: what the sheet says about layer 1. Numbers that describe the arena come from eight.js;
// everything here is decisions, sources and open questions. Update the log at the bottom with each change.

const SLUMBER = 'https://github.com/Deep-Forest-Labs/dfl-slumber/blob';

export const ALTAR = {
  id: 'altar',
  status: 'Layout picked, boss placed, pads need Rob',
  updated: '2026-12-04',
  layout: {
    name: 'The Eight',
    by: 'Rob',
    where: 'Level 26 on feature/art, built by scripts/levels/blockout/arenas/eight.py',
    picked: "Ops picked The Eight over The Loops on 2026-12-04. It replaces the old disc. The Loops is the round version of the same plan.",
    links: [
      ['eight.py', `${SLUMBER}/feature/art/scripts/levels/blockout/arenas/eight.py`],
      ['the-eight.md', `${SLUMBER}/feature/art/docs/planning/the-eight.md`],
      ['altar-arena-kit.md', `${SLUMBER}/claude/project-thread-238fsr/docs/planning/altar-arena-kit.md`],
    ],
  },
  // surface, top (m), where, how you get up, see-through
  tiers: [
    ['Centre floor', '0', 'Octagon, 40 m apothem (80 m flat to flat)', 'Spawn', 'No'],
    ['Terraces', '2.5', '40 to 54 m, split on each cardinal by a 12 m slot', 'Double jump or jetpack (plain jump ledge is 2.26 m)', 'No'],
    ['Slots and mouths', '0', '12 m wide, parallel walls', 'Dash crosses terrace to terrace (dash gap 14.5 m)', 'Open'],
    ['Hall', '0', '54 to 70 m, inside the 32 m walls', 'Drop off a terrace', 'No'],
    ['Pockets', '0', 'Four 40 m octagons on the diagonals, centres 74 m out', 'Through the mouth; the far rim is a fall', 'No'],
    ['Low band', '7.5', 'North and south, 26 to 36 m', 'Double jump from the floor (ledge 8.26 m)', 'Yes, one-way'],
    ['High band', '15', 'East and west, 32 to 50 m', 'Double jump from a low band (7.5 m up)', 'Yes, one-way'],
    ['Crown pads (boss round)', '21', 'Four 6 x 6 m, diagonals, 24 m out', 'From the high band, 6 m up', 'Yes, one-way'],
    ['Spire pads (boss round)', '27', 'Four 6 x 6 m, cardinals, 16 m out', 'From a crown pad, 6 m up', 'Yes, one-way'],
  ],
  platforms:
    'Every platform you can stand on above the floor is drawn see-through: the bands, the boss-round pads, and any later ledge. A player jumps up through it from below and shoots through it both ways. In Unity they sit on the OneWayPlatform layer, never WorldBoth. The art reads as grate, lattice, ribs or glass with lit edges, so a tier still reads under the pixel filter.',
  boss: {
    summary:
      'Stationary pattern shooter on the Leviathan body (decided by Ops, 2026-12-04). It hovers over the boss anchor at the origin and fires bullet patterns from the arena boss framework. The tentacles stay as separate meshes that sway; they do not smash.',
    rows: [
      ['Body', 'Mantle about 20 m across. Underside at 8 m, crown at 18 m. Clears the high band\'s inner edge by over 20 m.'],
      ['Weak points', 'Eight eyes on the top of the mantle, 16 to 18 m up, facing up and out. Full damage; the body takes a share.'],
      ['Eightfold', 'Eight eyes, eight iris plates, eight rim grips: one per octagon side.'],
      ['Tentacles', 'Eight, modelled apart from the body, idle sway only.'],
      ['Portals', 'Mega portal at the boss anchor. Spawn rings stay: 16 at 40 m and 16 at 66 m, centres 33 m up. Pads must not block them.'],
    ],
    sight: [
      ['Floor and terraces', 'Body only'],
      ['Low band, 7.5 m', 'Body only'],
      ['High band, 15 m', 'The near rim eyes, grazing'],
      ['Crown pads, 21 m', 'The near eyes clearly'],
      ['Spire pads, 27 m', 'Every eye, and the most exposed spot to the patterns'],
    ],
    pads:
      'The reason to climb. Two tiers that exist only on the boss round rise in while the mega portal opens and sink when the boss dies. Off the boss round they sit below the floor. Proposal from the arena-kit thread; the driver and the collision bake are Rob\'s call (nearest piece: MovingFloor).',
  },
  // [src, caption]
  art: {
    arena: [
      ['eight_top.jpg', 'Plan render of The Eight with the boss and the boss-round pads.'],
      ['eight_pads_boss.jpg', 'Boss placeholder at the centre, pads above the bands.'],
      ['eight_player_view_boss.jpg', 'Player view from the south mouth. Bands overhead.'],
      ['eight_overview.jpg', 'Overview of the whitebox.'],
      ['K10_low_band.jpg', 'Kit part K10, low band flat (7.5 m).'],
      ['K11_high_band.jpg', 'Kit part K11, high band flat (15 m).'],
      ['K13_boss_pads.jpg', 'Kit part K13, boss-round pad, 6 x 6 m.'],
      ['Boss_placeholder.jpg', 'Boss placeholder: mantle, eyes, tentacles.'],
    ],
    arenaNote: 'These whitebox renders draw the bands and pads solid. The kit art must make them see-through, as the 3D stage and the plan here do.',
    enemies: [
      ['enemy-rig-passes-round4.jpg', 'Round 4 rig passes: spider, swarm tiers I to IV, wandering spawner. Painted from the Unity rigs, horns grown from the skull.'],
      ['swarm-t3-turnaround-horns.jpg', 'Swarm tier III turnaround, horn passes v2 and v3 (v3 picked: horns in the skull\'s own plating).'],
    ],
    enemiesNote: 'Final front, right, left and back views for every Altar enemy are in progress on the Tripo canvas, with multi-part enemies split into parts (centipede segments, boss tentacles apart from the body). They land here when done.',
  },
  open: [
    'Boss-round pads: Rob to sign off the tiers, the rise driver and the collision bake.',
    'The disc spider "circles the rim". The Eight has no rim: give it the terrace edges or the pocket rims.',
    'Censer blood pools on a see-through band: decide whether pools sit on bands or only on solid floor.',
    'Kit art for bands and pads: pick grate, lattice, ribs or glass, and the edge light colour.',
  ],
  log: [
    ['2026-12-04', 'Section started. The Altar moves from the disc to The Eight. Boss placed at the centre, pads proposed.'],
  ],
};
