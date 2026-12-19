// Game content: buildings, upgrades and achievements.
// Ids are stored in saves: rename freely, but never change an id.
// Most upgrades and achievements are made from the tables below by small helpers,
// so adding a tier means adding a name (and maybe a number) to a list.

// ── Types ───────────────────────────────────────────────────

export interface Building {
  id: string;
  name: string;
  plural: string;
  base_cost: number;
  growth: number;
  cps: number;
}

/** Something the player has done, measured as a number. */
export type Stat =
  | 'clicks'
  | 'click_earned'
  | 'speed' // most clicks in one second
  | 'building' // owned of `target`
  | 'earned'
  | 'cps'
  | 'held' // potatoes in the bank right now
  | 'upgrades'
  | 'boosts'
  | 'ascensions'
  | 'ascended'
  | 'shop'; // ascension shop levels, all items together

export interface Requirement {
  stat: Stat;
  target?: string; // building id, for stat 'building'
  amount: number;
}

export type ShaveStat = 'boost_time' | 'cooldown' | 'stages' | 'boost_mult';

export type Effect =
  | { type: 'click'; multi: number } // potatoes per click ×multi
  | { type: 'click_per'; per: string; bonus: number } // per click +bonus for each owned `per`
  | { type: 'click_cps'; percent: number } // each click also gives this share of potatoes per second
  | { type: 'building'; target: string; multi: number } // that building ×multi
  | { type: 'synergy'; target: string; per: string; bonus: number } // target +bonus for each owned `per`
  | { type: 'global'; bonus: number } // all production ×(1 + bonus)
  | { type: 'shave'; stat: ShaveStat; value: number };

export interface Upgrade {
  id: string;
  name: string;
  desc: string;
  cost: number;
  unlock: Requirement;
  effect: Effect;
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  kind: Stat;
  target: string | null;
  amount: number;
}

/** Sold for ascended potatoes, again and again; each level adds the effect once more. Kept when you ascend. */
export interface ShopItem {
  id: string;
  name: string;
  desc: string; // what one level does
  base_cost: number; // ascended potatoes for the first level
  growth: number; // each level costs this many times the one before
  max?: number; // highest level, if there is one
  effect: 'offline' | 'all' | 'click' | 'cheaper';
  value: number; // per level: minutes (offline) or a share, 0.05 = 5%
}

export interface Section {
  id: string;
  title: string;
}

// ── Buildings ───────────────────────────────────────────────

export const BUILDINGS: Building[] = [
  { id: 'click', name: 'Peeler', plural: 'Peelers', base_cost: 15, growth: 1.15, cps: 0.1 },
  { id: 'minesweeper', name: 'Potato Patch', plural: 'Potato Patches', base_cost: 100, growth: 1.15, cps: 1 },
  { id: 'tetris', name: 'Spud Farm', plural: 'Spud Farms', base_cost: 1100, growth: 1.15, cps: 8 },
  { id: 'faceit', name: 'Fry Factory', plural: 'Fry Factories', base_cost: 12000, growth: 1.15, cps: 45 },
  { id: 'basket', name: 'Potato Planet', plural: 'Potato Planets', base_cost: 130000, growth: 1.15, cps: 250 },
  { id: 'lab', name: 'Potato Lab', plural: 'Potato Labs', base_cost: 1.5e6, growth: 1.15, cps: 1400 },
  { id: 'rocket', name: 'Spud Rocket', plural: 'Spud Rockets', base_cost: 2.5e7, growth: 1.15, cps: 7000 },
  { id: 'galaxy', name: 'Potato Galaxy', plural: 'Potato Galaxies', base_cost: 2e8, growth: 1.15, cps: 30000 },
  { id: 'timemachine', name: 'Tater Time Machine', plural: 'Tater Time Machines', base_cost: 2.5e10, growth: 1.15, cps: 180000 },
  { id: 'multiverse', name: 'Mash Multiverse', plural: 'Mash Multiverses', base_cost: 1e14, growth: 1.15, cps: 3e6 },
];

const building = (id: string) => BUILDINGS.find((b) => b.id === id)!;

/** Round to 2 significant digits, so prices look tidy: 11534 -> 12000. */
const tidy = (x: number) => Number(x.toPrecision(2));

const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;

// ── Sections (the order things are listed in) ───────────────

export const UPGRADE_SECTIONS: Section[] = [
  { id: 'clicks', title: 'Clicks' },
  ...BUILDINGS.map((b) => ({ id: b.id, title: b.name })),
  { id: 'synergy', title: 'Synergies' },
  { id: 'global', title: 'Global' },
  { id: 'shave', title: 'Shaving' },
];

export function upgradeSection(u: Upgrade): string {
  switch (u.effect.type) {
    case 'click':
    case 'click_cps':
      return 'clicks';
    case 'building':
      return u.effect.target;
    case 'click_per': // clicks, for every Peeler: a synergy too
    case 'synergy':
      return 'synergy';
    case 'global':
      return 'global';
    case 'shave':
      return 'shave';
  }
}

export const ACHIEVEMENT_SECTIONS: Section[] = [
  { id: 'clicks', title: 'Clicks' },
  { id: 'speed', title: 'Click speed' },
  ...BUILDINGS.map((b) => ({ id: b.id, title: b.name })),
  { id: 'click_earned', title: 'Earned by clicking' },
  { id: 'earned', title: 'Potatoes earned' },
  { id: 'cps', title: 'Per second' },
  { id: 'held', title: 'In the bank' },
  { id: 'upgrades', title: 'Upgrades' },
  { id: 'boosts', title: 'Shaving' },
  { id: 'ascensions', title: 'Ascensions' },
  { id: 'ascended', title: 'Ascended potatoes' },
  { id: 'shop', title: 'Ascension shop' },
];

export function achievementSection(a: Achievement): string {
  return a.kind === 'building' ? a.target! : a.kind;
}

// ── Upgrades ────────────────────────────────────────────────

export const UPGRADES: Upgrade[] = [];

const upgrade = (u: Upgrade) => UPGRADES.push(u);

// Clicks: tiers 1–6 ×2 per click; tiers 7–15 add 1% of your potatoes per second to every click,
// so clicking keeps up with the buildings late in the game.
const TAPPERS: [string, string, number, number][] = [
  // id, name, clicks needed, cost
  ['tapper1', 'Tapper', 10, 100],
  ['tapper2', 'Fast Tapper', 100, 1000],
  ['tapper3', 'Really Fast Tapper', 300, 30000],
  ['tapper4', 'Brutal Tapper', 600, 200000],
  ['tapper5', 'True Tapper', 1000, 5e6],
  ['tapper6', 'Larp Tapper', 2000, 1e8],
  ['tapper7', 'Double Tap', 3500, 1e10],
  ['tapper8', 'Finger Gym', 5000, 1e12],
  ['tapper9', 'Carpal Tunnel', 7500, 1e14],
  ['tapper10', 'Mouse Wizard', 10000, 1e16],
  ['tapper11', 'Click Storm', 15000, 1e18],
  ['tapper12', 'The Golden Finger', 20000, 1e20],
  ['tapper13', 'Thunder Thumbs', 30000, 2e21],
  ['tapper14', 'Ten Fingers at Once', 40000, 4e22],
  ['tapper15', 'Touch of Creation', 50000, 3e23],
];
TAPPERS.forEach(([id, name, clicks, cost], i) => {
  const scales = i >= 6;
  upgrade({
    id,
    name,
    desc: scales ? 'Every click also gives 1% of your potatoes per second' : '×2 potatoes per click',
    cost,
    unlock: { stat: 'clicks', amount: clicks },
    effect: scales ? { type: 'click_cps', percent: 0.01 } : { type: 'click', multi: 2 },
  });
});

// Clicks: bonus for every Peeler owned.
const PEELER_CLICKS: [string, string, number, number, number][] = [
  // id, name, Peelers needed, bonus per Peeler, cost
  ['cursorers', 'Turbo Peelers', 25, 0.01, 2000],
  ['cursorers2', 'Peeler Party', 50, 0.02, 200000],
  ['cursorers3', 'Peeler Parade', 100, 0.03, 2e7],
  ['cursorers4', 'Peeler Army', 200, 0.04, 2e10],
  ['cursorers5', 'Peeler Empire', 300, 0.05, 2e14],
];
for (const [id, name, peelers, bonus, cost] of PEELER_CLICKS) {
  upgrade({
    id,
    name,
    desc: `+${pct(bonus)} potatoes per click for every Peeler you own`,
    cost,
    unlock: { stat: 'building', target: 'click', amount: peelers },
    effect: { type: 'click_per', per: 'click', bonus },
  });
}

// Buildings: 12 tiers each, ×2 that building. Unlocked by owning this many:
const TIER_OWNED = [1, 5, 15, 25, 40, 60, 80, 100, 125, 150, 175, 200];

const TIERS: Record<string, { ids?: string[]; names: string[] }> = {
  click: {
    ids: ['cursorer1', 'cursorer2', 'cursorer3', 'cursorer4', 'cursorer5', 'cursorer6'],
    names: ['Sharp Peeler', "Matvey's Peeler", "Anton's Peeler", "Maxim's Peeler", "Dima's Peeler", "David's Peeler",
      'Ceramic Blade', 'Ergonomic Grip', 'Double-edged Peeler', 'Laser Peeler', 'Diamond Peeler', 'Peeler of Legends'],
  },
  minesweeper: {
    ids: ['mine1', 'mine2', 'mine3', 'mine4', 'mine5', 'mine6'],
    names: ['Rich Soil', 'Watering Can', 'Compost', 'Sprinklers', 'Greenhouse', 'Golden Seeds',
      'Earthworm Union', 'Scarecrow', 'Raised Beds', 'Moonlight Planting', 'Enchanted Mulch', 'Eternal Garden'],
  },
  tetris: {
    ids: ['tetris1', 'tetris2', 'tetris3', 'tetris4', 'tetris5', 'tetris6'],
    names: ['Tractor', 'Bigger Fields', 'Crop Rotation', 'Irrigation', 'Combine Harvester', 'Farmhands',
      'Barn Cats', 'Silo Tower', 'Weather Vane', 'Drone Sprayers', 'Robot Farmhands', 'Infinite Acres'],
  },
  faceit: {
    names: ['Hotter Oil', 'Crinkle Cutter', 'Conveyor Belts', 'Sea Salt', 'Double Fry', 'Curly Fries Line',
      'Waffle Fries', 'Ketchup Pipeline', 'Night Shift', 'Golden Fryer', 'Fry Robots', 'The Eternal Fryer'],
  },
  basket: {
    names: ['Spud Moon', 'Tater Atmosphere', 'Orbital Farms', 'Potato Rings', 'Mashed Oceans', 'Gravy Volcanoes',
      'Root Core', 'Planetary Peeler', 'Spudnik Satellites', 'Starch Clouds', 'Twin Suns', 'Planet of Plenty'],
  },
  lab: {
    names: ['Microscope', 'Petri Dishes', 'Gene Splicer', 'Lab Coats', 'Spud Serum', 'Cloning Vats',
      'Mad Scientist', 'Starch Reactor', 'Nobel Potato', 'Mutant Tubers', 'AI Agronomist', 'Perfect Potato Formula'],
  },
  rocket: {
    names: ['Bigger Boosters', 'Fry Fuel', 'Launch Pad', 'Heat Shield', 'Mission Control', 'Spudstronauts',
      'Reusable Rockets', 'Warp Engine', 'Orbital Station', 'Space Elevator', 'Hyperdrive', 'Rocket Armada'],
  },
  galaxy: {
    names: ['Spiral Arms', 'Milky Mash', 'Star Nurseries', 'Nebula Fields', 'Black Hole Fryer', 'Cosmic Dust Compost',
      'Dark Matter Starch', 'Galactic Senate', 'Supernova Seeds', 'Quasar Lamps', 'Galaxy Merge', 'Universe of Spuds'],
  },
  timemachine: {
    names: ['Flux Gears', "Yesterday's Harvest", 'Paradox Peeler', 'Grandfather Spud', 'Time Loop', 'Future Fries',
      'Prehistoric Potatoes', 'Clockwork Roots', 'Temporal Compost', 'Butterfly Effect', 'End of Time', 'Eternal Now'],
  },
  multiverse: {
    names: ['Parallel Patches', 'Mirror Spuds', 'Infinite Tots', 'Alternate Mash', 'Portal Peeler', 'Many-Worlds Farm',
      'Quantum Peel', 'Rift Harvest', 'Dimension Hopper', 'Cosmic Gravy', 'Omniverse', 'The One True Potato'],
  },
};

for (const b of BUILDINGS) {
  const { ids, names } = TIERS[b.id];
  names.forEach((name, i) => {
    const owned = TIER_OWNED[i];
    upgrade({
      id: ids?.[i] ?? `${b.id}${i + 1}`,
      name,
      desc: `×2 potatoes per second from ${b.plural}`,
      cost: tidy(b.base_cost * 10 * b.growth ** owned),
      unlock: { stat: 'building', target: b.id, amount: owned },
      effect: { type: 'building', target: b.id, multi: 2 },
    });
  });
}

// Synergies: each building gets a bonus for every one of the building before it,
// and the last one closes the circle by helping the first.
const SYNERGY_NAMES: [string, string][] = [
  ['Peeled Seed Potatoes', 'Peel Compost'],
  ['Patch Expansion', 'Seedling Exchange'],
  ['Farm-to-Fryer', 'Fresh Harvest Deliveries'],
  ['Fries in Orbit', 'Planetary Drive-Thru'],
  ['Alien Samples', 'Planet-wide Experiments'],
  ['Rocket Science', 'Lab-grown Fuel'],
  ['Interstellar Freight', 'Galactic Supply Lines'],
  ['Starlight Clocks', 'Cosmic Calendar'],
  ['Timeline Branching', 'Paradox Portals'],
  ['Peelers from Beyond', 'Infinite Peeling'],
];
SYNERGY_NAMES.forEach((names, i) => {
  const low = BUILDINGS[i]; // owning these…
  const high = BUILDINGS[(i + 1) % BUILDINGS.length]; // …helps these
  const circle = i + 1 === BUILDINGS.length; // Peelers make so little that they need a far bigger bonus
  const price = (circle ? low : high).base_cost;
  const tiers = [
    { owned: 25, bonus: circle ? 1 : 0.01, cost: price * 1000 },
    { owned: 50, bonus: circle ? 2 : 0.02, cost: price * 1e5 },
  ];
  tiers.forEach((t, j) => {
    upgrade({
      id: `syn-${low.id}-${high.id}-${j + 1}`,
      name: names[j],
      desc: `${high.plural} +${pct(t.bonus)} for every ${low.name} you own`,
      cost: tidy(t.cost),
      unlock: { stat: 'building', target: low.id, amount: t.owned },
      effect: { type: 'synergy', target: high.id, per: low.id, bonus: t.bonus },
    });
  });
});

// Global: all production, unlocked by total potatoes earned (1K, 10K, … 1e22).
const GLOBAL_NAMES = [
  'Potato Sack', 'Root Cellar', "Farmers' Market", 'Potato Festival', 'Spud Bank',
  'Tater Tots Brand', 'Potato Stocks', 'Mash Monopoly', 'Global Potato Day', 'Spud Republic',
  'Potato Council', 'Starch Standard', 'Universal Tuber', 'Cosmic Crop', 'Potato Prophecy',
  'Infinite Pantry', 'Golden Age of Spuds', 'Spudtopia', 'Potatoverse Treaty', 'The Final Potato',
];
const GLOBAL_COST_DIVISOR = 10; // price = earned needed / this
const GLOBAL_BONUS = [0.02, 0.05, 0.1, 0.15]; // for tiers 1–5, 6–10, 11–15, 16–20
GLOBAL_NAMES.forEach((name, i) => {
  const earned = 10 ** (i + 3);
  const bonus = GLOBAL_BONUS[Math.floor(i / 5)];
  upgrade({
    id: `global${i + 1}`,
    name,
    desc: `+${pct(bonus)} to all potato production`,
    cost: earned / GLOBAL_COST_DIVISOR,
    unlock: { stat: 'earned', amount: earned },
    effect: { type: 'global', bonus },
  });
});

// Shaving: unlocked by the number of boosts so far.
const SHAVE_UPGRADES: [string, string, ShaveStat, number, number, number, string][] = [
  // id, name, stat, value, boosts needed, cost, description
  ['shave-time1', 'Slow Peel', 'boost_time', 15, 1, 5000, 'Boost lasts 15 seconds longer'],
  ['shave-time2', 'Lingering Glow', 'boost_time', 15, 3, 5e5, 'Boost lasts 15 seconds longer'],
  ['shave-time3', 'Golden Hour', 'boost_time', 15, 10, 5e7, 'Boost lasts 15 seconds longer'],
  ['shave-time4', 'Endless Shine', 'boost_time', 15, 25, 5e9, 'Boost lasts 15 seconds longer'],
  ['shave-time5', 'Sunlit Skin', 'boost_time', 15, 60, 5e11, 'Boost lasts 15 seconds longer'],
  ['shave-time6', 'Never-ending Peel', 'boost_time', 15, 150, 5e14, 'Boost lasts 15 seconds longer'],
  ['shave-cool1', 'Quick Regrowth', 'cooldown', 60, 2, 10000, 'Skin grows back 1 minute sooner'],
  ['shave-cool2', 'Fast Skin', 'cooldown', 60, 5, 1e6, 'Skin grows back 1 minute sooner'],
  ['shave-cool3', 'Spud Recovery', 'cooldown', 60, 15, 1e8, 'Skin grows back 1 minute sooner'],
  ['shave-cool4', 'Instant Skin', 'cooldown', 60, 40, 1e10, 'Skin grows back 1 minute sooner'],
  ['shave-cool5', 'Overnight Skin', 'cooldown', 60, 80, 1e12, 'Skin grows back 1 minute sooner'],
  ['shave-cool6', 'Skin on Demand', 'cooldown', 60, 200, 1e15, 'Skin grows back 1 minute sooner'],
  ['shave-stage1', 'Sharp Knife', 'stages', 1, 5, 100000, 'One shave fewer to start a boost'],
  ['shave-stage2', 'Swift Strokes', 'stages', 1, 20, 5e7, 'One shave fewer to start a boost'],
  ['shave-stage3', 'One-Two-Three Peel', 'stages', 1, 50, 5e10, 'One shave fewer to start a boost'],
  ['shave-mult1', 'Golden Peel', 'boost_mult', 0.5, 3, 50000, 'Boost multiplier +0.5'],
  ['shave-mult2', 'Shiny Spud', 'boost_mult', 0.5, 10, 5e6, 'Boost multiplier +0.5'],
  ['shave-mult3', 'Radiant Potato', 'boost_mult', 0.5, 30, 5e8, 'Boost multiplier +0.5'],
  ['shave-mult4', 'Blinding Tater', 'boost_mult', 0.5, 75, 5e10, 'Boost multiplier +0.5'],
  ['shave-mult5', 'Naked Truth', 'boost_mult', 0.5, 250, 5e16, 'Boost multiplier +0.5'],
];
for (const [id, name, stat, value, boosts, cost, desc] of SHAVE_UPGRADES) {
  upgrade({
    id,
    name,
    desc,
    cost,
    unlock: { stat: 'boosts', amount: boosts },
    effect: { type: 'shave', stat, value },
  });
}

// ── Ascension shop ──────────────────────────────────────────

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'night-watch', name: 'Night Watch', desc: '+30 minutes of offline time', base_cost: 1, growth: 1.4, effect: 'offline', value: 30 },
  { id: 'harvest', name: 'Heavenly Harvest', desc: '+0.5% to all production', base_cost: 4, growth: 1.6, effect: 'all', value: 0.005 },
  { id: 'finger', name: 'Blessed Finger', desc: '+1% potatoes per click', base_cost: 2, growth: 1.4, effect: 'click', value: 0.01 },
  { id: 'bulk', name: 'Bulk Blessing', desc: 'Buildings cost 2% less', base_cost: 3, growth: 1.8, max: 20, effect: 'cheaper', value: 0.02 },
];

// ── Achievements ────────────────────────────────────────────

export const ACHIEVEMENTS: Achievement[] = [];

const achievement = (id: string, name: string, desc: string, kind: Stat, amount: number, target: string | null = null) =>
  ACHIEVEMENTS.push({ id, name, desc, kind, target, amount });

const big = (n: number) => (n < 1e6 ? n.toLocaleString('en-US') : formatBig(n));
function formatBig(n: number): string {
  const units = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion'];
  const k = Math.min(Math.floor(Math.log10(n) / 3) - 2, units.length - 1);
  return `${Number((n / 10 ** ((k + 2) * 3)).toPrecision(3))} ${units[k]}`;
}

// Buildings: own 1, 10, 20, 50, …  (the old ids are kept for 1 and 20)
const OWNED_MILESTONES = [1, 10, 20, 50, 75, 100, 125, 150, 200, 250];
const OLD_BUILDING_IDS: Record<string, string> = { click: 'cursors', minesweeper: 'sweeper', tetris: 'tetris', faceit: 'faceit', basket: 'basket' };
const BUILDING_ACHIEVEMENTS: Record<string, string[]> = {
  click: ['Another peeler??', 'Peel Squad', 'A whole band of peelers', 'Peel Club', 'Peelapalooza',
    'Century of Peels', 'Peeler Nation', 'Peel Planet', 'Bicentennial Blade', 'Peelmageddon'],
  minesweeper: ['Green thumb', 'Garden Variety', 'Patchwork', 'Sprout Scout', 'Field Day',
    'Hundred Hills', 'Mud Pie Empire', 'Soil Sovereign', 'Root Network', 'Patchageddon'],
  tetris: ['Old McSpud', 'Barnyard Buddies', 'Amber waves of spud', 'County Fair', 'Farm Baron',
    'Agri-Mogul', 'Crop Circles', 'Breadbasket of the World', 'Spud Ranch Empire', 'Farmageddon'],
  faceit: ['Would you like fries with that?', 'Side of Fries', 'Fry-day every day', 'Deep Fried Dreams', 'Grease Lightning',
    'Fry Tycoon', 'Upsized', 'Oil Baron', 'Fry Galaxy Brain', 'Fryageddon'],
  basket: ['One small step for spud', 'Moon Landing', 'The spud system', 'Planet Hopper', 'Spud Cluster',
    'Gravity Well', 'Orbital Mechanic', 'Star Farmer', 'Planet Collector', 'Planetageddon'],
  lab: ['Eureka!', 'Lab Rats', 'Peer Reviewed', 'Research Grant', 'Mad Science',
    'Breakthrough', 'Science Fair Champion', 'Spud Institute', 'Tuber Theory', 'Labageddon'],
  rocket: ['Liftoff', 'Fleet of Fries', 'Rocket Garage', 'Space Program', 'Launch Window',
    'Escape Velocity', 'Mission to Mash', 'Orbit Jam', 'Rocket Empire', 'Rocketageddon'],
  galaxy: ['Galaxy Brain', 'Star Gazer', 'Milky Way Mash', 'Starry Starch', 'Cosmic Landlord',
    'Nebula Neighbour', 'Galactic Gardener', 'Constellation Collector', 'Universe Owner', 'Galaxageddon'],
  timemachine: ['Time Traveller', 'Déjà Spud', "Spud O'Clock", 'Tick Tock Tater', 'Time Keeper',
    'Century Spud', 'Paradox Collector', 'Timeline Tangle', 'Spud of All Ages', 'Timegeddon'],
  multiverse: ['Many Worlds', 'Parallel Potatoes', 'Mirror Mash', 'Rift Walker', 'Dimension Hoarder',
    'Infinite Spuds', 'Spudverse', 'Multiverse Mogul', 'All the Potatoes', 'Multiversageddon'],
};
for (const b of BUILDINGS) {
  BUILDING_ACHIEVEMENTS[b.id].forEach((name, i) => {
    const amount = OWNED_MILESTONES[i];
    const old = OLD_BUILDING_IDS[b.id];
    const id = old && amount === 1 ? `${old}1` : old && amount === 20 ? `${old}2` : `own-${b.id}-${amount}`;
    achievement(id, name, `Own ${amount} ${amount === 1 ? b.name : b.plural}`, 'building', amount, b.id);
  });
}

// [id, name, amount] tables for the other kinds. Ids from the first version are kept.
const LISTS: { kind: Stat; desc: (n: number) => string; items: [string, string, number][] }[] = [
  {
    kind: 'clicks',
    desc: (n) => `Click the potato ${big(n)} ${n === 1 ? 'time' : 'times'}`,
    items: [
      ['clicks1', 'First step on the potato field', 1],
      ['clicks2', 'Getting a hang of it', 100],
      ['clicks4', 'Thousand Taps', 1000],
      ['clicks6', 'Click Machine', 5000],
      ['clicks7', 'Ten Thousand Taps', 10000],
      ['clicks8', 'Tendon Trouble', 25000],
      ['clicks9', 'Unstoppable Finger', 50000],
      ['clicks10', 'Hundred Thousand Taps', 100000],
      ['clicks11', 'Click Legend', 250000],
      ['clicks12', 'The Finger of Destiny', 500000],
    ],
  },
  {
    kind: 'speed',
    desc: (n) => `Click ${n} times in one second`,
    items: [
      ['speed1', 'Snail Mash', 5],
      ['speed2', 'Quick Fingers', 8],
      ['speed3', 'Double Digits', 10],
      ['speed4', 'Runaway Spud', 12],
      ['speed5', 'Smoking Finger', 15],
      ['speed6', 'Sizzling', 18],
      ['speed7', 'Too Hot to Handle', 20],
      ['speed8', 'Into the Red', 25],
      ['speed9', 'Blue Flame', 30],
      ['speed10', 'Faster than Light', 40],
    ],
  },
  {
    kind: 'click_earned',
    desc: (n) => `Earn ${big(n)} potatoes by clicking`,
    items: [
      ['handmade1', 'Handmade', 100],
      ['handmade2', 'Homegrown', 1e3],
      ['handmade3', 'Hand Harvester', 1e4],
      ['handmade4', 'Manual Labour', 1e5],
      ['handmade5', 'Millionaire Finger', 1e6],
      ['handmade6', 'Click Capitalist', 1e7],
      ['handmade7', 'Finger of Gold', 1e8],
      ['handmade8', 'Billion-Click Baron', 1e9],
      ['handmade9', 'Hands of Plenty', 1e10],
      ['handmade10', 'Click Deity', 1e11],
    ],
  },
  {
    kind: 'earned',
    desc: (n) => `Earn ${big(n)} potatoes in total`,
    items: [
      ['potato1', 'A small potato drawer', 10],
      ['potato2', 'A small potato shop', 1000],
      ['potato4', 'Potato Cellar', 1e5],
      ['potato5', 'Spud Millionaire', 1e6],
      ['potato7', 'Tater Tycoon', 1e8],
      ['potato8', 'Spud Billionaire', 1e9],
      ['potato11', 'Spud Trillionaire', 1e12],
      ['potato14', 'Quadrillion Spuds', 1e15],
      ['potato17', 'Quintillion Spuds', 1e18],
      ['potato20', 'Sextillion Spuds', 1e21],
    ],
  },
  {
    kind: 'cps',
    desc: (n) => `Make ${big(n)} ${n === 1 ? 'potato' : 'potatoes'} per second`,
    items: [
      ['cps1', 'One extra every second', 1],
      ['cps2', 'A hundred per second?!', 100],
      ['cps4', 'Spud Stream', 1e3],
      ['cps5', 'Potato River', 1e4],
      ['cps6', 'Tater Torrent', 1e5],
      ['cps7', 'Million a Second', 1e6],
      ['cps9', 'Spud Tsunami', 1e8],
      ['cps10', 'Billion a Second', 1e9],
      ['cps13', 'Trillion a Second', 1e12],
      ['cps15', 'The Big Mash', 1e14],
    ],
  },
  {
    kind: 'held',
    desc: (n) => `Have ${big(n)} potatoes in the bank at once`,
    items: [
      ['held8', 'Pocket Potatoes', 100],
      ['held1', 'Savings Sack', 1e3],
      ['held9', 'Spud Safe', 1e5],
      ['held2', 'Potato Piggy Bank', 1e6],
      ['held3', 'Spud Vault', 1e9],
      ['held10', 'Tater Trust Fund', 1e10],
      ['held4', 'Fort Spud', 1e12],
      ['held5', 'Tater Treasury', 1e15],
      ['held6', 'Starch Reserve', 1e18],
      ['held7', 'Hoarder Supreme', 1e21],
    ],
  },
  {
    kind: 'upgrades',
    desc: (n) => `Own ${n} ${n === 1 ? 'upgrade' : 'upgrades'}`,
    items: [
      ['ups1', 'First Upgrade', 1],
      ['ups2', 'Tinkerer', 5],
      ['ups3', 'Upgrader', 10],
      ['ups4', 'Improver', 25],
      ['ups5', 'Half Century of Upgrades', 50],
      ['ups6', 'Gadget Fiend', 75],
      ['ups7', 'Century of Upgrades', 100],
      ['ups8', 'Upgrade Addict', 125],
      ['ups9', 'Fully Loaded', 150],
      ['ups10', 'Maxed Out', 175],
    ],
  },
  {
    kind: 'boosts',
    desc: (n) => `Fully shave the potato ${n} ${n === 1 ? 'time' : 'times'}`,
    items: [
      ['shave1', 'First Shave', 1],
      ['shave2', 'Smooth Skin', 3],
      ['shave3', 'Peel Practice', 5],
      ['shave4', 'Shave Pro', 10],
      ['shave5', 'Golden Touch', 25],
      ['shave6', 'Shaving Fanatic', 50],
      ['shave7', 'Hundred Shaves', 100],
      ['shave8', 'Peel Master', 150],
      ['shave9', 'Skinless Wonder', 250],
      ['shave10', 'The Great Shaver', 500],
    ],
  },
  {
    kind: 'ascensions',
    desc: (n) => `Ascend ${n} ${n === 1 ? 'time' : 'times'}`,
    items: [
      ['asc1', 'Ascended', 1],
      ['asc2', 'Twice Risen', 2],
      ['asc3', 'Third Time Lucky', 3],
      ['asc4', 'High Five', 5],
      ['asc5', 'Ten Lives', 10],
      ['asc9', 'Fifteen Farewells', 15],
      ['asc6', 'Reincarnated Root', 25],
      ['asc7', 'Eternal Spud', 50],
      ['asc10', 'Circle of Spud', 75],
      ['asc8', 'Hundred Lives', 100],
    ],
  },
  {
    kind: 'ascended',
    desc: (n) => `Collect ${big(n)} ascended ${n === 1 ? 'potato' : 'potatoes'}`,
    items: [
      ['holy1', 'Holy Potato', 1],
      ['holy2', 'Halo Harvest', 5],
      ['holy3', 'Sacred Sack', 10],
      ['holy4', 'Blessed Bushel', 25],
      ['holy5', 'Heavenly Heap', 50],
      ['holy6', 'Celestial Crop', 100],
      ['holy7', 'Angelic Acre', 250],
      ['holy8', 'Spud Nirvana', 500],
      ['holy9', 'Pearly Potato Gates', 5000],
      ['holy10', 'Potato Pantheon', 100000],
    ],
  },
  {
    kind: 'shop',
    desc: (n) => `Buy ${n} ${n === 1 ? 'level' : 'levels'} in the ascension shop`,
    items: [
      ['bless1', 'First Blessing', 1],
      ['bless2', 'Small Offering', 3],
      ['bless3', 'Regular Pilgrim', 5],
      ['bless4', 'Temple Garden', 10],
      ['bless5', 'Choir of Spuds', 20],
      ['bless6', 'Stairway to Starch', 30],
      ['bless7', 'Cloud Nine', 45],
      ['bless8', 'Saint Tuber', 60],
      ['bless9', 'Seventh Heaven', 80],
      ['bless10', 'Divine Dividend', 100],
    ],
  },
];
for (const list of LISTS) {
  for (const [id, name, amount] of list.items) achievement(id, name, list.desc(amount), list.kind, amount);
}

export { building };
