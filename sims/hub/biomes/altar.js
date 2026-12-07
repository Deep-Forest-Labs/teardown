// The Altar's teardown: what the sheet says about layer 1. Numbers that describe the arena come from eight.js;
// everything here is decisions, sources and open questions. Update the log at the bottom with each change.

const SLUMBER = 'https://github.com/Deep-Forest-Labs/dfl-slumber/blob';

export const ALTAR = {
  id: 'altar',
  status: 'Layout picked, boss placed, boss pads approved',
  updated: '2026-12-07',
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
    ['Terraces', '2.5', '40 to 54 m, split on each cardinal by a 12 m slot', 'Terrace jump pad, double jump or jetpack (plain jump ledge is 2.26 m)', 'No'],
    ['Slots and mouths', '0', '12 m wide, parallel walls', 'Dash crosses terrace to terrace (dash gap 14.5 m)', 'Open'],
    ['Hall', '0', '54 to 70 m, inside the 32 m walls', 'Drop off a terrace', 'No'],
    ['Pockets', '0', 'Four 40 m octagons on the diagonals, centres 74 m out', 'Through the mouth; the far rim is a fall', 'No'],
    ['Low band', '7.5', 'North and south, 26 to 36 m', 'Double jump from the floor (ledge 8.26 m)', 'Yes, one-way'],
    ['High band', '15', 'East and west, 32 to 50 m', 'Double jump from a low band (7.5 m up)', 'Yes, one-way'],
    ['Crown pads (boss round)', '21', 'Four 6 x 6 m, diagonals, 24 m out. Two at the start, two at 67%', 'From the high band, 6 m up', 'Yes, one-way'],
    ['Spire pads (boss round)', '27', 'Four 6 x 6 m, cardinals, 16 m out. All at 34%', 'From a crown pad, 6 m up', 'Yes, one-way'],
  ],
  jump: {
    note: 'Thirty-two launch pads (GH-579, in Level 26 since 7 December) let the base jump climb the whole stack: floor to terrace, floor to low band, low band to high band, high band to the crown pads, and the bands to the spire pads. Each throws you on a fixed arc that peaks 1.5 m over the landing (3.5 m from low to high band, to clear the band edge) and lands 3 m or more inside the top. They are always on, with no toggle; the twelve that land on a boss pad only fire while that pad is fully up, so they cannot throw you into empty air, and they dim while it is down. With the pads, every walkable surface can be reached from round 1.',
    rows: [
      ['Terrace (12)', 'Centre floor, 4 m in from each terrace: one per diagonal terrace, two per cardinal pair', 'Terrace, 2.5 m', 'Always'],
      ['Floor (4)', 'Centre floor, either side of the N and S slots', 'Low band, 7.5 m', 'Always'],
      ['Low (4)', 'Low band, on the diagonals', 'High band, 15 m', 'Always'],
      ['High (4)', 'High band, on the diagonals', 'Crown pad, 21 m', 'While that crown pad is up'],
      ['Spire E and W (4)', 'High band, two each side', 'Spire pad, 27 m', 'While that spire pad is up (from 34%)'],
      ['Spire N and S (4)', 'Low band, two each side', 'Spire pad, 27 m', 'While that spire pad is up (from 34%)'],
    ],
    shots: [['u26-pad-terrace.jpg', 'A terrace pad in Level 26: always on, it throws you from the centre floor onto the middle of the terrace.'], ['look-jump-pads.jpg', 'Jump pads in Level 26: the floor pad, a pad on a band, and the pad art top down (bone ring, launch chevron).']],
  },
  platforms:
    'Every platform you can stand on above the floor is drawn see-through: the bands, the boss-round pads, and any later ledge. A player jumps up through it from below and shoots through it both ways. In Unity they sit on the OneWayPlatform layer, never WorldBoth. The art reads as grate, lattice, ribs or glass with lit edges, so a tier still reads under the pixel filter.',
  boss: {
    summary:
      'Stationary pattern shooter on the Leviathan body (decided by Ops, 2026-12-04). It hovers over the boss anchor at the origin and fires bullet patterns from the arena boss framework. The tentacles stay as separate meshes that sway; they do not smash.',
    rows: [
      ['Body', 'Mantle about 20 m across. Underside at 8 m, crown at 18 m. Clears the high band\'s inner edge by over 20 m.'],
      ['Model', 'Spread Tentacles kit v1 (Ops): a domed, pitted shell studded with red crystals over a skirt of tentacles. About 1 x 1 x 1.53 at source scale; scale it so the shell is about 20 m across.'],
      ['Weak points', '31 red crystals on the shell, each with 100 health and an empty destroyed state (BossWeakSpot). Most sit on the dome top, so they read from above: the reason to climb.'],
      ['Tentacles', 'Four copies of the animated tentacle mesh, 90 degrees apart, each a 193-joint rig. Sway only, no smashing. Chain and skull links on physics joints (BossRuntime).'],
      ['Portals', 'Mega portal at the boss anchor. Spawn rings stay: 16 at 40 m and 16 at 66 m, centres 33 m up. Pads must not block them.'],
    ],
    sight: [
      ['Floor and terraces', 'The rim crystals round the shell edge, between the tentacles (estimate from the kit views)'],
      ['Low band, 7.5 m', 'The rim and lower side crystals'],
      ['High band, 15 m', 'The side crystals and the near half of the dome'],
      ['Crown pads, 21 m', 'Most of the dome top'],
      ['Spire pads, 27 m', 'The whole dome top, the densest cluster, and the most exposed spot to the patterns'],
    ],
    pads:
      'The reason to climb. Two tiers that exist only on the boss round rise in through the fight, a few at a time, and sink when the boss dies. Off the boss round they sit below the floor. Approved by Ops on 2026-12-04. Nearest existing piece in Unity: MovingFloor, driven by the boss phase; the collision bake must cover the raised positions.',
    // when, what rises
    phases: [
      ['Boss appears', 'Two crown pads, NE and SW (21 m)'],
      ['Boss at 67% health', 'The other two crown pads, NW and SE (21 m)'],
      ['Boss at 34% health', 'All four spire pads (27 m), the full view of the dome top'],
      ['Boss dies', 'All eight sink back below the floor'],
    ],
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
      ['Boss_placeholder.jpg', 'Earlier boss placeholder (superseded by the Spread Tentacles kit).'],
    ],
    // stage-kit meshes fitted to the whitebox parts (tripo-exports/altar-stage-kit/fitted/fit_report.md): [img, caption, verdict]
    kitFit: [
      ['kit-K06_altar_retopo0_overlay.jpg', 'K06 pocket floor, retopo0', 'Good. Footprint matches (IoU 0.996). The raised rim is 0.49 m, over the 0.3 m walk-up limit: check the edge.'],
      ['kit-K13_altar_retopo2_overlay.jpg', 'K13 boss-round pad, retopo2', 'Footprint exact, 6 x 6 m, and about 29% see-through. Too deep (1.39 m, target 0.5) and the corner posts stand 0.47 m proud.'],
      ['kit-K13_altar_retopo2_top_seethrough.jpg', 'K13 pad from above on magenta', 'Magenta inside the pad is where you see through it.'],
      ['kit-K06_altar_retopo4_overlay.jpg', 'K06 pocket floor, retopo4', 'Fair (IoU 0.89). A round ragged disc, so the octagon corners are open. Use only if a broken rim is wanted.'],
      ['kit-K01_altar_retopo5_overlay.jpg', 'K01 centre floor wedge, retopo5', 'Poor. A wider kite, not a 45 degree sector. Needs a new wedge from Tripo.'],
      ['kit-K11_altar_retopo1_overlay.jpg', 'K11 high band, retopo1', 'Does not fit. A long walkway, 4.1 m deep, pokes 9.5 m past the band ends. Needs a new band flat.'],
    ],
    kitFitNote: 'First Tripo stage-kit meshes, fitted to the whitebox parts by rotation, one even scale and a move (cyan wireframe: the whitebox part). Two of seven fit. retopo3 and retopo6 fit no part.',
    arenaNote: 'These whitebox renders draw the bands and pads solid. The kit art must make them see-through, as the 3D stage and the plan here do.',
    enemies: [
      ['enemy-rig-passes-round4.jpg', 'Round 4 rig passes: spider, swarm tiers I to IV, wandering spawner. Painted from the Unity rigs, horns grown from the skull.'],
      ['swarm-t3-turnaround-horns.jpg', 'Swarm tier III turnaround, horn passes v2 and v3 (v3 picked: horns in the skull\'s own plating).'],
    ],
    enemiesNote: 'Earlier passes, kept for the record.',
    // Level 26 in Unity after look round 8 (altar-stage-kit/paintovers/src/r8_*): [img, caption]
    unity: [
      ['u26-r8-ingame0.jpg', 'In game, round 8 look: the real camera in a bot run. The orange skull swarm now stands off the darker stone.'],
      ['u26-r8-ingame1.jpg', 'In game: a swarm wave against the terrace, red vignette from taking hits.'],
      ['u26-r8-ingame2.jpg', 'In game: looking up past a band edge. The near-black void now replaces the pale sky.'],
      ['u26-r8-top-down.jpg', 'Top down: The Eight with the kit, cold light shafts over the centre and the pockets.'],
      ['u26-r8-centre-ne.jpg', 'Centre looking NE: darker, desaturated stone, deck grout lines, a cold shaft at the far pocket.'],
      ['u26-r8-east-mouth.jpg', 'East mouth: the dash slot with a shaft over it.'],
      ['u26-r8-hall-up.jpg', 'Hall looking up at the bands. Their white edge lines still read as debug drawing.'],
      ['u26-r8-pocket-ne.jpg', 'NE pocket: backdrop walls close the void, a red sigil pool and a cold shaft.'],
      ['u26-r8-wall-bay.jpg', 'Wall bay: bone pillars with cold emission on the edges.'],
    ],
    unityNote: 'Latest Level 26 shots after look round 8 (6 December). This is the real stage in Unity, not the web stand-in; the web 3D arena on this page still uses the whitebox.',
    // look polish loop: editor shots vs Tripo paintovers, critic then builder (altar-stage-kit/paintovers/critic_log.md)
    look: {
      note: 'A critic compares each round of editor shots with Tripo paintovers of the same view; a builder then changes only the look. Rob\'s colliders are untouched and no Tripo mesh is cut or decimated.',
      rounds: [
        ['r0', 'Pink flat sky, everything one mid red-brown, pockets open onto a void.', 'First paintovers.'],
        ['r1', 'Pockets need walls behind; sky too bright; sigils dead.', 'Backdrop wall slabs past each pocket, sigils at pocket centres, near-black red fog.'],
        ['r2', 'No light shafts; key light too warm.', 'Nine cold light shafts (centre, pockets, hall mouths); warm key down, cold key added.'],
        ['r3', 'Sigils need red pools; pockets need a cold top pool.', 'Red sigil point lights, cold spot lights under the shafts.'],
        ['r4 to r5', 'Too bright, floor too even, weak cold rim.', 'Ambient and fog darker, cold key up.'],
        ['r6', 'Enemies blend into the red, flat floor, pale sky, shafts weak.', 'Stone darkened and desaturated (bone kept), grout lines, stronger floor normals, cold emission on bone, cold shafts.'],
        ['r7', 'Shafts read as flat curtains; no embers.', 'Narrower shafts with bright cores, embers in the pockets, cold dust in the shafts.'],
        ['r8', 'Bone lost its edge once darker; no light pools on the floor.', 'Cold bone emission, floor light pools, wet banded sheen on floors, and the game camera now clears to near-black instead of sky.'],
        ['r9', 'Stone reads charcoal in game, rails peach.', 'Stone saturation up a little, bone cooled.'],
        ['r10 to r11', 'The sky still shows behind the walls in the editor.', 'The sky sphere now renders as the level\'s near-black void colour; every art step is now a script, so the level rebuilds after a blockout change.'],
        ['r12', 'No red focus; the centre needs a heart.', 'A red centre shaft and high red crown lights over the bands. They read faintly in the editor and are not yet checked in game.'],
      ],
      sheets: [
        ['look-r11-r12-paint.jpg', 'Per view: round 11, round 12 (void and red lights), the paintover target.'],
        ['look-r0-r5-r8.jpg', 'Per view: round 0, round 5, round 8.'],
        ['look-r7-r8-paint.jpg', 'Per view: round 7, round 8, the paintover target.'],
      ],
      paint: [
        ['po-r7-ingame.jpg', 'Paintover target, in game.'],
        ['po-r7-centre-ne.jpg', 'Paintover target, centre looking NE.'],
        ['po-r7-pocket-ne.jpg', 'Paintover target, NE pocket.'],
        ['po-r7-wall-bay.jpg', 'Paintover target, wall bay.'],
      ],
      gaps: [
        'Floor: still flatter and lighter than the paintovers; needs a darker, wetter floor material on the deck and terrace pieces.',
        'Cold rim on trim and bone edges: needs rim support in the WorldLit shader (a code task); raising the light alone washes the red.',
        'Band and pad edges: the white edge lines still read as debug drawing. They must stay see-through, so the kit look has to sell it.',
      ],
    },
    // finished game models (GLB in sims/hub/biomes/altar/models/, renders beside them): [glb, render, name, note]
    models: [
      ['swarm-skull-t1.glb', 'model-swarm-t1.jpg', 'Swarm skull, tier I', 'v3. 3,488 tris, 7 bones, about 1 m tall. Clips: Idle_Hover, Fly_Forward, Tell, Bite, Hit, Death.'],
      ['swarm-skull-t2.glb', 'model-swarm-t2.jpg', 'Swarm skull, tier II', 'v3. 5,474 tris, 17 bones (jaw, four horn sockets, two five-bone tails). Same six clips.'],
      ['swarm-skull-t3.glb', 'model-swarm-t3.jpg', 'Swarm skull, tier III', 'v3. 11,302 tris, 24 bones, three skulls on one coiled tail. Same six clips.'],
      ['models/censer-v3.glb', 'prev-censer-v3.jpg', 'Censer v3', 'Re-rigged hooded thurible bearer, lantern on a ten-link chain (12 meshes). Web bake, one 2048 atlas. Clips: Idle, Move, Attack, Hit, Death.'],
      ['models/puffer-v3.glb', 'prev-puffer-v3.jpg', 'Puffer skull v3', 'Re-rigged: 160 bones, jaw bone. Web bake, one 2048 atlas. Clips: Idle, Move, Attack, Deflate, Hit, Death (no Inflate yet). The arena horde still uses v2.'],
      ['models/puffer.glb', 'model-puffer.jpg', 'Puffer skull (v2, previous)', 'v2, one atlas material. 10,120 tris, 6 bones. Clips: Idle_Hover, Swim_Forward, Inflate, Deflate, Hit, Death. In the horde it swells 1.6x on the tell.'],
      ['models/spider-v3.glb', 'model-spider-v3.jpg', 'Disc spider v3', 'Re-rigged in 8 parts, hard parts rigid. 11,995 tris, 42 bones. Clips: Idle, Walk, Attack, Hit, Death.'],
      ['spider.glb', 'model-spider.jpg', 'Disc spider (previous)', 'Web bake. 11,995 tris, 42 bones. Clips: Idle, Walk, Attack, Hit, Death. Skull face front, red crystal spines on the back.'],
      ['models/scorpion-v3.1.glb', 'model-scorpion-v3.jpg', 'Scorpion v3.1', 'Re-rigged: 8 leg chains, segmented tail and claws, 34 rigid parts. 15,226 tris, 35 bones, 2 MB. Clips: Idle, Walk, Attack, Hit, Death.'],
      ['models/scorpion.glb', 'model-scorpion.jpg', 'Scorpion (web bake, previous rig)', 'One atlas material. 15,226 tris, 41 bones. This is the one in the 3D arena for now.'],
      ['models/shooter-v2.glb', 'prev-shooter-v2.jpg', 'Shooter v2', 'Skinned body plus a separate eye. Web bake, one 2048 atlas. Clips: Idle, Move, Attack, Hit, Death.'],
      ['models/shooter.glb', 'model-shooter.jpg', 'Shooter (v1, previous)', 'Web bake, one atlas material. 13,121 tris, 44 bones. Clips: Idle, Move, Attack, Hit, Death.'],
      ['models/portal.glb', 'model-portal.jpg', 'Portal spawner', 'Web bake, one atlas material. 10,371 tris, static. Upright ring with six red gem weak points and floating rubble.'],
    ],
    boss: [['boss-kit-views.jpg', 'Leviathan boss, Spread Tentacles kit v1: right, left, back, front, top, bottom and two three-quarter views. The red crystals are the 31 weak spots.']],
    modelsNote: 'Rigged and animated game models from Tripo, exported for Unity (GLB, FBX and .blend in tripo-exports on the build PC). Renders show three-quarter, front, both sides and back. Spin one in 3D to play its clips.',
    viewsNote: 'Final front, right, left and back views from the Tripo canvas, in the spider and skull theme. Whole creatures only for now. Still to come: both spawner tiers with separate crystals, the Bonepede II worm in parts (segments, orbs, legs), the quadruped. The boss is in the boss section above.',
    sheets: [
      ['fv-sheet-1-swarm-spider-portal.jpg', 'Contact sheet 1: swarm tiers I to III, disc spider, portal.'],
      ['fv-sheet-2-censer-scorpion-leviathan-shooter.jpg', 'Contact sheet 2: censer, scorpion, Leviathan, shooter.'],
    ],
    views: [
      ['fv-swarm-t1-front-right-left-back.jpg', 'Swarm skull, tier I: front, right, left, back.'],
      ['fv-swarm-t2-front-right-left-back.jpg', 'Swarm skull, tier II: front, right, left, back.'],
      ['fv-swarm-t3-front-right-left-back.jpg', 'Swarm skull, tier III: front, right, left, back.'],
      ['fv-spider-front-right-left-back.jpg', 'Disc spider: front, right, left, back.'],
      ['fv-portal-front-right-left-back.jpg', 'Portal spawner: front, right, left, back.'],
      ['fv-censer-front-right-left-back.jpg', 'Censer: front, right, left, back.'],
      ['fv-scorpion-front-right-left-back.jpg', 'Scorpion: front, right, left, back.'],
      ['fv-shooter-front-right-left-back.jpg', 'Shooter: front, right, left, back.'],
      ['fv-leviathan-front-right-left-back.jpg', 'Leviathan, the boss body: front, right, left, back.'],
    ],
  },
  // Blind dogfood, 2026-12-06: a bot played Level 26 and the gallery; four blind critics judged frames only.
  dogfood: {
    paused: 'On hold (Ops, 7 December): the run was unreliable, the bot was left jumping in place. Kept for reference only.',
    note: 'A bot played Level 26 (the new Altar art, bosspads worktree) in solo with god mode, then the boss round at quarter speed. Four critics who were not told what they were looking at judged the frames. Full report: project files, dogfood/2026-12-06-findings.md.',
    blockers: [
      'Level 26 does not load in the ci worktree: BossEntityFactory is registered twice when the level builds.',
      'Spawning a Leviathan-body boss crashes in StationaryPatternBossController.ArmEyes (null eyes), from the gallery or the spawn command.',
      'A failed level shutdown throws in SoundEventPresenter, SwarmPresenceService, CombatTallyService and BotSeatDriver.',
    ],
    findings: [
      ['The camera goes inside the Leviathan and other big enemies; nothing pushes the player out.', 'Real', '3 of 4'],
      ['The Leviathan never takes damage, so no phase change and no pad rise was seen.', 'Real for the bot: it never hit a weak spot. Check the crystals can be reached and teach the bot to aim at them.', '2 of 4'],
      ['Enemies and the boss do not stand out from the red-brown arena.', 'Real: needs rim light, value contrast or fog separation.', '3 of 4'],
      ['No attack telegraph reads; the boss\'s white glows read as nothing.', 'Real (no damage seen is god mode).', '4 of 4'],
      ['The swarm pool fills (about 9,990 of 10,000) and piles into towers.', 'Partly the test: god mode and a bot that does not clear. The towers are worth a look.', '2 of 4'],
      ['Pale blue sky leaks through and reads as a void.', 'Real: recolour or fog the sky to the palette.', 'report'],
      ['Pale slabs, white outlines and red dashed planes read as debug drawing.', 'Real: these are the whitebox bands and the see-through pads. The see-through rule stays, so the kit look has to sell it.', 'report'],
      ['Held gallery models look idle; the big worm clips the camera.', 'Clips may be too subtle at gallery distance.', '1 of 4'],
      ['Crosshair nearly invisible; the red Jetpack bar reads as health; the debug panel shows in play.', 'Real (HUD).', 'report'],
    ],
    frames: [
      ['df-boss-inside.jpg', 'Boss round: the camera inside the Leviathan body.'],
      ['df-boss-glow.jpg', 'Boss round: the white glows that should be telegraphs read as holes.'],
      ['df-boss-sky.jpg', 'Boss round: pale sky leaking past the wall top; the boss the same red-brown as the stage.'],
      ['df-l26-swarm.jpg', 'Round 1: the Altar swarm heap against the terrace.'],
      ['df-l26-slab.jpg', 'Round 2: a pale see-through slab across the view, read as a debug surface.'],
      ['df-gallery-worm.jpg', 'Gallery: the long skull worm clipping the camera.'],
    ],
  },
  open: [
    'Which crown pair rises first: the sheet assumes NE and SW, then NW and SE.',
    'The disc spider "circles the rim". The Eight has no rim: give it the terrace edges or the pocket rims.',
    'Censer blood pools on a see-through band: decide whether pools sit on bands or only on solid floor.',
    'Kit art for bands and pads: pick grate, lattice, ribs or glass, and the edge light colour. The dogfood critics read the current lattice and white edges as debug drawing.',
    'Leviathan weak spots: can a player on the floor, terraces and bands actually hit the 31 crystals? The dogfood bot never did.',
  ],
  log: [
    ['2026-12-07', 'Twelve terrace jump pads added (32 in all).'],
    ['2026-12-07', 'Jump pads added: twenty ToTarget pads in the plan, the 3D arena (they throw you) and a table; the crown and spire ones fire only while their boss pad is up. Look rounds 10 to 12 (void, red lights) added.'],
    ['2026-12-07', 'Look polish rounds 0 to 9 added with the round 8 Level 26 shots, before/after sheets and paintover targets. The dogfood section is folded away and marked unreliable.'],
    ['2026-12-06', 'Scorpion v3.1 and disc spider v3 web models added; censer v3 and shooter v2 lose the broken Tripo normal map.'],
    ['2026-12-06', 'Latest Level 26 editor shots and the blind dogfood findings added. Censer v3, puffer v3 and shooter v2 now spin in 3D.'],
    ['2026-12-05', 'Leviathan boss (Spread Tentacles kit) added: 31 crystal weak spots replace the 8 eyes. Scorpion v3 in the viewer; censer v3, puffer v3 and shooter v2 previews added.'],
    ['2026-12-05', 'Disc spider, scorpion, shooter and portal game models added.'],
    ['2026-12-05', 'Puffer skull v2 game model added.'],
    ['2026-12-05', 'Swarm skull tiers I to III game models (v3) added, with a 3D viewer. Stage-kit fit results added.'],
    ['2026-12-04', 'Final four-view strips for nine Altar enemies added from the Tripo canvas.'],
    ['2026-12-04', 'Boss pads approved by Ops. They rise in phases: two crown pads at the start, two more at 67%, the spire pads at 34%.'],
    ['2026-12-04', 'Section started. The Altar moves from the disc to The Eight. Boss placed at the centre, pads proposed.'],
  ],
};
