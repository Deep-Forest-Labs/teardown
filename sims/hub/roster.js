// Everything the Bestiary shows, taken from the Slumber Levels board (Nov 11 review). Status:
//   prototype  a live teardown page exists (opens inside the hub)
//   game       built in the Unity project already
//   draft      a whitebox stand-in only
// `kind` picks the whitebox stand-in in standins.js. Sizes: S about 0.7 m, M about 1.8 m, L about 3.5 m.

export const PROTOTYPES = [
  {id: 'proto-bonepede2', name: 'BONEPEDE II', note: 'Flying skull worm with a row of belly weak points', page: 'bonepede2-live.html', thumb: 'thumbs/proto-bonepede2.jpg'},
  {id: 'proto-gilded', name: 'Gilded skull', note: 'Greed elite: a gold shell that opens on a red core', page: 'gilded-live.html', thumb: 'thumbs/proto-gilded.jpg'},
  {id: 'proto-bonepede', name: 'BONEPEDE (crawler)', note: 'The first sketch: a ground centipede, feet never slide', page: 'bonepede-live.html', thumb: 'thumbs/proto-bonepede.jpg'},
];

// Mechanism films (teardown method, one real reference each). `for` is the roster card it belongs to; `t` the thumb time.
export const FILMS = [
  {id: 'film-mite', name: "Mite MT-1", note: "Swarm · tier one · every layer", page: 'mite-film.html', for: "skull", t: 11.8},
  {id: 'film-puffer', name: "Puffer PF-2", note: "Swarm · swells, then flies in", page: 'puffer-film.html', for: "puffer", t: 13},
  {id: 'film-scorpion', name: "Stinger SC-1", note: "Ground elite · every layer", page: 'scorpion-film.html', for: "scorpion", t: 13.4},
  {id: 'film-spawner', name: "Wanderer WS-3", note: "Spawner · wanders and pours", page: 'spawner-film.html', for: "spawner", t: 11},
  {id: 'film-quadruped', name: "Stalker QD-4", note: "Chaser · stalks and pounces", page: 'quadruped-film.html', for: "quadruped", t: 11.3},
  {id: 'film-shooter', name: "Gunner GT-6", note: "Ranged · keeps its distance", page: 'shooter-film.html', for: "shooter", t: 13.5},
  {id: 'film-altar', name: "The Altar · Olivier drum revolve", note: "Layer 1 · Sacrifice · after the National Theatre’s Olivier drum revolve", page: 'altar-film.html', for: "altar", t: 14.6},
  {id: 'film-leviathan', name: "Leviathan LV-8", note: "Pelagos flipped: the prince and the disc as one machine", page: 'leviathan-film.html', for: "leviathan", t: 18.2},
  {id: 'film-spider', name: "Rimwalker DS-6", note: "Altar elite · circles the rim, swallows orbs", page: 'spider-film.html', for: "spider", t: 10},
  {id: 'film-censer', name: "Thurible CN-2", note: "Altar elite · lobs burning blood that pools", page: 'censer-film.html', for: "censer", t: 9.5},
  {id: 'film-diver', name: "Sweeper DV-2", note: "Void elite · marks your tier, then dives", page: 'diver-film.html', for: "diver", t: 9.6},
  {id: 'film-percher', name: "Roost PR-3", note: "Void elite · holds the high perches, fires down", page: 'percher-film.html', for: "percher", t: 9},
  {id: 'film-floater', name: "Aerie FL-4", note: "Void spawner · drifts, eats orbs, launches divers", page: 'floater-film.html', for: "floater", t: 9},
  {id: 'film-sentinel', name: "Idol ST-5", note: "Ruins elite · only takes damage from behind", page: 'sentinel-film.html', for: "sentinel", t: 10.5},
  {id: 'film-zealot', name: "Cantor ZL-7", note: "Ruins elite · shields its allies, chants bolts", page: 'zealot-film.html', for: "zealot", t: 10.6},
  {id: 'film-maggot', name: "Glutton MG-1", note: "Gluttony elite · eats corpses, grows a size each time", page: 'maggot-film.html', for: "maggot", t: 11},
  {id: 'film-bloater', name: "Blister BL-3", note: "Gluttony elite · spits bile, then bursts", page: 'bloater-film.html', for: "bloater", t: 9.8},
  {id: 'film-imp', name: "Filch IM-2", note: "Greed elite · snatches orbs and credits, then flees", page: 'imp-film.html', for: "imp", t: 7.6},
  {id: 'film-gild', name: "Gilded GD-6", note: "Greed elite · armoured, fires coin volleys", page: 'gild-film.html', for: "gilded", t: 10.5},
  {id: 'film-twins', name: "Gemel TW-2", note: "Lust elite · move as a pair; kill one and the other enrages", page: 'twins-film.html', for: "twins", t: 10},
  {id: 'film-siren', name: "Lure SR-4", note: "Lust elite · sings a pull that drags you in", page: 'siren-film.html', for: "siren", t: 6},
  {id: 'film-berserker', name: "Rager BK-8", note: "Wrath elite · grows faster as it takes damage", page: 'berserker-film.html', for: "berserker", t: 10.1},
  {id: 'film-orobas', name: "Lantern OB-5", note: "Wrath elite · sweeps a beam across the arena", page: 'orobas-film.html', for: "orobas", t: 11.5},
  {id: 'film-mimic', name: "False Orb MM-1", note: "Fraud elite · poses as an orb, then bites", page: 'mimic-film.html', for: "mimic", t: 7},
  {id: 'film-liar', name: "Seer FP-4", note: "Fraud elite · casts decoys, fires from one", page: 'liar-film.html', for: "liar", t: 7.5},
  {id: 'film-traitor', name: "Rime TR-6", note: "Treachery · frozen in the ice, thaws behind you", page: 'traitor-film.html', for: "traitor", t: 8.5},
  {id: 'film-lancer', name: "Frost Lancer IL-3", note: "Treachery · throws freezing lances, a frozen player slides", page: 'lancer-film.html', for: "lancer", t: 6.75},
  {id: 'film-void-study', name: "The Void · Arecibo", note: "Layer 2 · Sloth · after the Arecibo telescope", page: 'void-study-film.html', for: 'void', t: 14},
  {id: 'film-ruins-study', name: "The Ruins · Fontana’s obelisk", note: "Layer 3 · Pride · after Fontana’s obelisk move", page: 'ruins-study-film.html', for: 'ruins', t: 16.5},
  {id: 'film-gluttony-study', name: "Gluttony · grain elevator", note: "Layer 4 · Gluttony · after the grain elevator", page: 'gluttony-study-film.html', for: 'gluttony', t: 14},
  {id: 'film-greed-study', name: "Greed · water-balance lift", note: "Layer 5 · Greed · after the Lynton & Lynmouth cliff railway", page: 'greed-study-film.html', for: 'greed', t: 14},
  {id: 'film-lust-study', name: "Lust · hydraulic flower", note: "Layer 6 · Lust · after Calatrava’s Brise Soleil", page: 'lust-study-film.html', for: 'lust', t: 12.5},
  {id: 'film-wrath-study', name: "Wrath · canal lock", note: "Layer 7 · Wrath · after the Panama Canal locks", page: 'wrath-study-film.html', for: 'wrath', t: 13},
  {id: 'film-fraud-study', name: "Fraud · bascule bridge", note: "Layer 8 · Fraud · after Tower Bridge", page: 'fraud-study-film.html', for: 'fraud', t: 16.4},
  {id: 'film-treachery-study', name: "Treachery · ice carousel", note: "Layer 9 · Treachery · after the Finnish ice carousel", page: 'treachery-study-film.html', for: 'treachery', t: 17.5},
  {id: 'film-falkirk', name: "Falkirk Wheel (reference)", note: "The first reference study: one input drives everything", page: 'falkirk-film.html', for: null, t: 10.5},
];

export const BASE = [
  {id: 'skull', name: 'Swarm skull', role: 'Swarm', size: 'S', verb: 'Swarms and bites', tell: 'Chatter grows as the flock turns', counter: 'Stream across the flock, keep moving', status: 'game', kind: 'swarm'},
  {id: 'puffer', name: 'Puffer skull', role: 'Swarm', size: 'S', verb: 'Swells, then flies in', tell: 'Inflating hiss', counter: 'Pop it at range', status: 'game', kind: 'puffer'},
  {id: 'worm', name: 'Skull worm', role: 'Chaser', size: 'L', verb: 'Coils round and strikes', tell: 'Rattle, then the head rears', counter: 'Shoot the head, sidestep the lunge', status: 'prototype', proto: 'proto-bonepede2', kind: 'wyrm'},
  {id: 'scorpion', name: 'Scorpion', role: 'Chaser', size: 'M', verb: 'Charges in a straight line', tell: 'Plants and scrapes before the charge', counter: 'Sidestep and hit it while it recovers', status: 'game', kind: 'scorpion'},
  {id: 'spawner', name: 'Wandering spawner', role: 'Spawner', size: 'L', verb: 'Wanders and pours skulls', tell: 'Deep pulse before each pour', counter: 'Priority kill', status: 'game', kind: 'spawner'},
  {id: 'quadruped', name: 'Quadruped', role: 'Chaser', size: 'L', verb: 'Stalks on four legs and pounces', tell: 'Crouch and a low growl', counter: 'Back off the pounce line, punish the landing', status: 'game', kind: 'quadruped'},
  {id: 'shooter', name: 'Shooter', role: 'Ranged', size: 'M', verb: 'Keeps its distance and fires dodgeable shots', tell: 'Charge glow before each shot', counter: 'Break line of sight, then close in', status: 'draft', kind: 'shooter'},
  {id: 'portal', name: 'Portal', role: 'Spawner', size: 'L', verb: 'A floating stone ring that bursts skulls from its face', tell: 'A gem lights before each unlock', counter: 'Break its lit gems early: it opens with two', status: 'draft', kind: 'portal-v1'},
];

// arena: the blockout in arenas.js. elites: [melee, ranged] (Void has three). prince: the boss stand-in.
export const BIOMES = [
  {
    id: 'altar', layer: 1, name: 'The Altar', sin: 'Sacrifice', move: 'Run and jump', arena: 'altar', metric: true,
    concept: "Rob's octagon, The Eight (Level 26). A 40 m ritual floor, 2.5 m terraces split by 12 m dash slots, a 16 m hall, four pockets with a fall past the mouth, and see-through one-way bands at 7.5 m and 15 m. The boss hovers over the centre.",
    elites: [
      {id: 'spider', name: 'Disc spider', role: 'Elite melee', size: 'M', verb: 'Circles the rim and swallows orbs', tell: 'Skitter, and its belly glows as it fills', counter: 'Kill it before ten swallows birth a worm', status: 'game', kind: 'spider'},
      {id: 'censer', name: 'Censer', role: 'Elite ranged', size: 'M', verb: 'Lobs arcs of burning blood that pool', tell: 'Chain clink as it winds up', counter: 'Leave the pool, shoot the swinging censer', status: 'draft', kind: 'censer'},
    ],
    prince: {id: 'leviathan', name: 'Leviathan, the Skull Squid', role: 'Prince', size: 'Prince', verb: 'Hovers over the centre and fires bullet patterns; the tentacles sway but do not smash', tell: 'The pattern telegraphs of the boss framework', counter: 'Climb for the eyes: the 15 m band sees the near rim eyes, the 21 m and 27 m boss-round pads see the rest', status: 'game', kind: 'p-leviathan'},
  },
  {
    id: 'void', layer: 2, name: 'The Void', sin: 'Sloth', move: 'Dash', arena: 'void',
    concept: 'Three rings of one-way tiers over an abyss. Pads lift you a tier; outer gaps are a running Dash wide. Fall off and you die.',
    elites: [
      {id: 'diver', name: 'Diver', role: 'Elite melee', size: 'M', verb: 'Marks your tier, then dives', tell: 'A ring on your tier and a falling shriek', counter: 'Change tier. Stepping sideways is not enough', status: 'draft', kind: 'diver'},
      {id: 'percher', name: 'Percher', role: 'Elite ranged', size: 'M', verb: 'Holds the high perches and fires down', tell: 'Glint at the perch', counter: 'Jetpack above it', status: 'draft', kind: 'percher'},
      {id: 'floater', name: 'Floater', role: 'Spawner', size: 'M', verb: 'Drifts, eats orbs, spawns Divers', tell: 'Gulp sound per orb', counter: 'Kill it early', status: 'draft', kind: 'floater'},
    ],
    prince: {id: 'belphegor', name: 'Belphegor', role: 'Prince', size: 'Prince', verb: 'Hangs at the top tier and sweeps the lowest', tell: 'Its sweep line crawls across a tier first', counter: 'Weak points show only from above', status: 'draft', kind: 'p-belphegor'},
  },
  {
    id: 'ruins', layer: 3, name: 'The Ruins', sin: 'Pride', move: 'Ground Slam', arena: 'ruins',
    concept: 'A fallen temple courtyard. Pillars carry launch pads to a ring gallery. Cracked tiles break under a slam into a crypt ring.',
    elites: [
      {id: 'sentinel', name: 'Statue sentinel', role: 'Elite melee', size: 'L', verb: 'Walks you down, and takes damage only from behind', tell: 'Stone grind, and its eyes light when it turns', counter: 'Flank it, or jump-pad over it', status: 'draft', kind: 'sentinel'},
      {id: 'zealot', name: 'Zealot', role: 'Elite ranged', size: 'M', verb: 'Shields the enemies near it and chants bolts', tell: 'Chanting, and a halo on the shielded', counter: 'Kill the zealot first', status: 'draft', kind: 'zealot'},
    ],
    prince: {id: 'belial', name: 'Belial', role: 'Prince', size: 'Prince', verb: 'Shielded on the dais until humbled', tell: 'A pillar glows while it feeds the shield', counter: 'Break his four pillars, then he walks the gallery', status: 'draft', kind: 'p-belial'},
  },
  {
    id: 'gluttony', layer: 4, name: 'Gluttony', sin: 'Gluttony', move: 'Double jump', arena: 'gluttony',
    concept: 'A flesh bowl. Mounds rise from a bile floor, spaced for double jumps. Corpses pile into mounds that feed the horde.',
    elites: [
      {id: 'maggot', name: 'Maggot', role: 'Elite melee', size: 'S to L', verb: 'Eats corpses and grows a size each time', tell: 'Wet chewing, and it swells', counter: 'Kill it while it is small, clear corpses', status: 'draft', kind: 'maggot'},
      {id: 'bloater', name: 'Bloater', role: 'Elite ranged', size: 'M', verb: 'Spits bile arcs, then bursts in a cloud', tell: 'Gurgle and a swelling belly', counter: 'Kill it at range, away from the crowd', status: 'draft', kind: 'bloater'},
    ],
    prince: {id: 'beelzebub', name: 'Beelzebub', role: 'Prince', size: 'Prince', verb: 'He is the swarm: kill the flock to expose the core', tell: 'The swarm tightens round the core', counter: 'He eats his own horde to grow; keep the flock thin', status: 'draft', kind: 'p-beelzebub'},
  },
  {
    id: 'greed', layer: 5, name: 'Greed', sin: 'Greed', move: 'Air dash', arena: 'greed',
    concept: 'A vault of stacked coin terraces. Vault lifts ride between terraces on a cycle. Gaps between lifts are air-dash wide.',
    elites: [
      {id: 'imp', name: 'Imp thief', role: 'Elite melee', size: 'S', verb: 'Snatches orbs and credits, then flees', tell: 'Giggle and a coin jingle', counter: 'Chase it down and the loot drops back', status: 'draft', kind: 'imp'},
      {id: 'gilded', name: 'Gilded skull', role: 'Elite ranged', size: 'M', verb: 'Armored, fires coin volleys', tell: 'Metal ring before each volley', counter: 'Break the plating, then the core. It pays big', status: 'prototype', proto: 'proto-gilded', kind: 'gilded'},
    ],
    prince: {id: 'mammon', name: 'Mammon', role: 'Prince', size: 'Prince', verb: 'Steals the mana orbs into his hoard', tell: 'Orbs stream toward the hoard', counter: 'Break the hoard to take them back; then dash the locked lifts', status: 'draft', kind: 'p-mammon'},
  },
  {
    id: 'lust', layer: 6, name: 'Lust', sin: 'Lust', move: 'Updraft glide', arena: 'lust',
    concept: 'An open storm terrace ringed by updraft columns. Winds sweep the floor in a rotating direction.',
    elites: [
      {id: 'twins', name: 'Twins', role: 'Elite melee', size: 'M', verb: 'Move as a pair. Kill one and the other enrages', tell: 'Matched whispers', counter: 'Damage both evenly', status: 'draft', kind: 'twins'},
      {id: 'siren', name: 'Siren', role: 'Elite ranged', size: 'M', verb: 'Sings a pull beam that drags you in', tell: 'A rising note, and the screen tints', counter: 'Break line of sight or dash out', status: 'draft', kind: 'siren'},
    ],
    prince: {id: 'lilith', name: 'Lilith', role: 'Prince', size: 'Prince', verb: 'Charms and pulls from the high petals', tell: 'Her mirror turns toward you', counter: 'Shoot only while her mirror is down', status: 'draft', kind: 'p-lilith'},
  },
  {
    id: 'wrath', layer: 7, name: 'Wrath', sin: 'Wrath', move: 'Everything', arena: 'wrath',
    concept: 'A burning prison yard with tiered cell blocks. Fire floods the low ground in waves, so the fight moves up.',
    elites: [
      {id: 'berserker', name: 'Berserker', role: 'Elite melee', size: 'L', verb: 'Grows faster as it takes damage', tell: 'Roar, and it glows hotter', counter: 'Burst it down, never chip it', status: 'draft', kind: 'berserker'},
      {id: 'orobas', name: 'Orobas', role: 'Elite ranged', size: 'L', verb: 'Sweeps a beam across the arena', tell: 'The beam line shows before it fires', counter: 'Jump the sweep', status: 'game', kind: 'orobas'},
    ],
    prince: {id: 'amon', name: 'Amon', role: 'Prince', size: 'Prince', verb: 'Jailer on the top block, beam sweeps', tell: 'Keys rattle as the yard floods', counter: 'Climb with the fire; the cells open on phase two', status: 'draft', kind: 'p-amon'},
  },
  {
    id: 'fraud', layer: 8, name: 'Fraud', sin: 'Fraud', move: 'Jetpack', arena: 'fraud',
    concept: 'A mirrored archive. Some floor tiles are false and drop away. Teleport doors pair up and swap partners each round.',
    elites: [
      {id: 'mimic', name: 'Mimic', role: 'Elite melee', size: 'S', verb: 'Poses as a mana orb or pickup, then bites', tell: 'The orb shimmers wrong and does not bob', counter: 'Shoot suspect orbs', status: 'draft', kind: 'mimic'},
      {id: 'liar', name: 'False prophet', role: 'Elite ranged', size: 'M', verb: 'Casts decoy copies of itself and fires from one', tell: 'Only the real one casts a shadow', counter: 'Find the shadow', status: 'draft', kind: 'liar'},
    ],
    prince: {id: 'quire', name: 'Quire, the clerk', role: 'Prince', size: 'Prince', verb: 'Writes clauses that rewrite the arena', tell: 'The quill scratches before a clause lands', counter: 'Read the contract; the mirrors become the real arena', status: 'draft', kind: 'p-quire'},
  },
  {
    id: 'treachery', layer: 9, name: 'Treachery', sin: 'Treachery', move: 'Ice slide', arena: 'treachery',
    concept: 'Cocytus: a frozen lake bowl. Ice keeps your momentum. Traitors are frozen into the lake and thaw. Frozen kills shatter.',
    elites: [
      {id: 'traitor', name: 'Traitor', role: 'Elite melee', size: 'M', verb: 'Frozen in the ice, thaws behind you', tell: 'Cracking ice', counter: 'Shatter the frozen ones before they thaw', status: 'draft', kind: 'traitor'},
      {id: 'lancer', name: 'Ice lancer', role: 'Elite ranged', size: 'M', verb: 'Throws freezing lances. A frozen player slides', tell: 'Frost breath', counter: 'Keep moving, and use the slide', status: 'draft', kind: 'lancer'},
    ],
    prince: {id: 'companion', name: 'The Companion', role: 'Prince', size: 'Prince', verb: 'Fights beside you, then turns', tell: 'It stops answering', counter: 'The lake cracks into floes; keep your footing', status: 'draft', kind: 'p-companion'},
  },
];

/** Every card id → its entry and where it lives. */
export function allCards() {
  const out = [];
  for (const p of PROTOTYPES) out.push({...p, group: 'proto', kind: 'proto'});
  for (const f of FILMS) out.push({...f, thumb: `thumbs/${f.id}.jpg`, group: 'film', kind: 'proto'});
  for (const e of BASE) out.push({...e, group: 'base'});
  for (const b of BIOMES) {
    out.push({id: b.id, name: b.name, group: b.id, kind: 'biome', biome: b, status: 'draft'});
    for (const e of b.elites) out.push({...e, group: b.id});
    out.push({...b.prince, group: b.id});
  }
  return out;
}

// The weak point each design uses in the sandbox (hidden with the stage toggle). Tier 1 swarmers have none: they are
// impostor-rendered in the game, and extra mechanics there get heavy.
export const WEAK = {
  skull: null,
  puffer: null,
  worm: 'A row of orbs along the belly, one per segment; they show as the body rolls.',
  scorpion: 'The stinger, but only while it recovers from a charge with its tail down.',
  spawner: 'The crystals on its back (WS-3): 2, 3 or 4 by tier. The hull takes no damage: break every crystal.',
  quadruped: 'A spine orb that opens on the landing after a pounce.',
  shooter: 'The eye, open while it charges a shot.',
  portal: 'The lit gems on its rim: two at first, up to six.',
  spider: 'The two mouths at the front.',
  censer: 'The coals in the cage, brightest at the top of each swing.',
  diver: 'Its back, while it lies stunned after a dive.',
  percher: 'An eye on top of its head: get above it.',
  floater: 'The gut, under the body.',
  sentinel: 'Its back. It turns slowly, so flank it.',
  zealot: null,
  maggot: null,
  bloater: 'The swollen belly.',
  imp: null,
  gilded: 'The core, when the shell vents or the plates are gone.',
  twins: null,
  siren: 'The throat, open while it sings.',
  berserker: null,
  orobas: 'The top of its head.',
  mimic: 'Inside the mouth when it opens.',
  liar: 'The chest of the real one, the copy with a shadow.',
  traitor: null,
  lancer: null,
  leviathan: 'Eight eyes on top of the mantle, 16 to 18 m up. The body takes a share.',
  belphegor: 'Three on its top: only reachable from above.',
  belial: 'The face, dim until the four pillars fall.',
  beelzebub: 'The core inside the swarm, which shows as the swarm reaches for you.',
  mammon: 'The chest and the hoard.',
  lilith: 'The heart, while her mirror is down.',
  amon: 'Both eyes.',
  quire: 'The spine of the book.',
  companion: 'Not shown yet: a story beat.',
};
