// The two skill trees, as data, and the rules for buying in them. No DOM here.
// The achievement tree is paid with skill points (one for every achievement) and kept on the
// player's account. The ascended tree is paid with ascended potatoes and kept in the save.
// Ids are stored: rename freely, but never change an id. scripts/build-site.mjs writes the
// achievement tree's ids, costs and needs for the site's server, which checks them.

import { BUILDINGS } from './data';
import { fmtNum } from './game';
import type { State } from './state';

/** What one phase does: `value` is for each phase bought. */
export type SkillEffect =
  | 'all' // all production +value
  | 'buildings' // all buildings +value
  | 'building' // the buildings in `targets` +value
  | 'synergy' // synergy upgrades this much stronger
  | 'rows' // each building +value for every 25 of it
  | 'blueprints' // buildings +value for every upgrade owned
  | 'click' // potatoes per click +value
  | 'share' // each click also gives this share of potatoes per second
  | 'hot' // clicks +value while the click circle is orange or hotter
  | 'frenzy' // clicks +value during a shaving boost
  | 'peelers' // clicks +value for every Peeler
  | 'auto' // clicks per second, by itself
  | 'auto_power' // those clicks +value
  | 'cheaper' // buildings cost value less (of what's left)
  | 'upgrades' // upgrades cost value less (of what's left)
  | 'offline' // minutes of earning while away
  | 'boost_time' // seconds longer
  | 'boost_mult' // on top of the boost's multiplier
  | 'cooldown' // seconds sooner
  | 'ascended' // each ascended potato's bonus +value of itself
  | 'head'; // potatoes a new run starts with: `heads` by phase

export type Side = 'clicks' | 'buildings' | 'middle';

export interface Skill {
  id: string;
  name: string;
  effect: SkillEffect;
  value: number;
  targets?: string[]; // building ids, for 'building'
  heads?: number[]; // for 'head'
  costs: number[]; // one for each phase
  needs: string[]; // any one of these must have a phase; none: open from the start
  x: number; // its place in the window, in steps from the middle
  y: number;
}
export interface AscendedSkill extends Skill { side: Side }
export interface AchievementSkill extends Skill { branch: string }

// ── Achievement tree ────────────────────────────────────────
// Five branches of eight around the middle. Each costs 36 points, so with the 30 that open
// the ascended tree everything costs 210: exactly the achievements there are.

export const TREE_COST = 30;

export const BRANCHES = [
  { id: 'money', title: 'Money' },
  { id: 'clicks', title: 'Clicks' },
  { id: 'buildings', title: 'Buildings' },
  { id: 'ascended', title: 'Ascended' },
  { id: 'prices', title: 'Prices' },
];

// Within a branch: how far out, how far to the side, the cost, and which ones it needs
const BRANCH_SHAPE: [out: number, aside: number, cost: number, needs: number[]][] = [
  [1.25, 0, 2, []],
  [2.2, -0.55, 3, [0]],
  [2.2, 0.55, 3, [0]],
  [3.2, -0.75, 4, [1]],
  [3.2, 0.75, 5, [2]],
  [4.2, -0.6, 5, [3]],
  [4.2, 0.6, 6, [4]],
  [5.15, 0, 8, [5, 6]],
];

type Small = [id: string, name: string, effect: SkillEffect, value: number, targets?: string[]];
const BRANCH_SKILLS: Record<string, Small[]> = {
  money: [
    ['pocket-change', 'Pocket Change', 'all', 0.01],
    ['piggy-bank', 'Piggy Bank', 'all', 0.01],
    ['spare-spuds', 'Spare Spuds', 'all', 0.01],
    ['market-day', 'Market Day', 'all', 0.02],
    ['compound-starch', 'Compound Starch', 'all', 0.03],
    ['golden-ledger', 'Golden Ledger', 'all', 0.03],
    ['spud-exchange', 'Spud Exchange', 'all', 0.04],
    ['potato-mint', 'Potato Mint', 'all', 0.05],
  ],
  clicks: [
    ['warm-fingers', 'Warm Fingers', 'click', 0.02],
    ['steady-wrist', 'Steady Wrist', 'click', 0.02],
    ['quick-tap', 'Quick Tap', 'click', 0.02],
    ['double-knuckle', 'Double Knuckle', 'click', 0.04],
    ['on-a-roll', 'On a Roll', 'hot', 0.05],
    ['finger-tape', 'Finger Tape', 'click', 0.04],
    ['echo-tap', 'Echo Tap', 'share', 0.002],
    ['iron-thumb', 'Iron Thumb', 'click', 0.08],
  ],
  buildings: [
    ['oiled-hinges', 'Oiled Hinges', 'building', 0.03, ['click', 'minesweeper']],
    ['fresh-straw', 'Fresh Straw', 'building', 0.04, ['tetris', 'faceit']],
    ['space-suits', 'Space Suits', 'building', 0.05, ['basket', 'lab']],
    ['star-fuel', 'Star Fuel', 'building', 0.05, ['rocket', 'galaxy']],
    ['rift-repairs', 'Rift Repairs', 'building', 0.05, ['timemachine', 'multiverse']],
    ['good-neighbours', 'Good Neighbours', 'synergy', 0.03],
    ['tidy-rows', 'Tidy Rows', 'rows', 0.003],
    ['master-builder', 'Master Builder', 'buildings', 0.05],
  ],
  ascended: [
    ['night-light', 'Night Light', 'offline', 10],
    ['soft-glow', 'Soft Glow', 'boost_time', 5],
    ['halo-polish', 'Halo Polish', 'ascended', 0.01],
    ['eager-skin', 'Eager Skin', 'cooldown', 10],
    ['early-bird', 'Early Bird', 'head', 1000],
    ['long-night', 'Long Night', 'offline', 20],
    ['bright-peel', 'Bright Peel', 'boost_mult', 0.1],
    ['higher-calling', 'Higher Calling', 'ascended', 0.03],
  ],
  prices: [
    ['coupon', 'Coupon', 'upgrades', 0.01],
    ['bulk-order', 'Bulk Order', 'cheaper', 0.01],
    ['clearance', 'Clearance Sale', 'upgrades', 0.02],
    ['trade-fair', 'Trade Fair', 'cheaper', 0.01],
    ['flash-sale', 'Flash Sale', 'upgrades', 0.03],
    ['wholesale', 'Wholesale', 'cheaper', 0.01],
    ['loyalty-card', 'Loyalty Card', 'upgrades', 0.03],
    ['factory-price', 'Factory Price', 'cheaper', 0.02],
  ],
};

export const ACHIEVEMENT_SKILLS: AchievementSkill[] = BRANCHES.flatMap(({ id: branch }, b) => {
  const angle = (b / BRANCHES.length) * 2 * Math.PI - Math.PI / 2;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return BRANCH_SKILLS[branch].map(([id, name, effect, value, targets], i) => {
    const [out, aside, cost, needs] = BRANCH_SHAPE[i];
    return {
      id, name, effect, value, targets, branch,
      heads: effect === 'head' ? [value] : undefined,
      costs: [cost],
      needs: needs.map((n) => BRANCH_SKILLS[branch][n][0]),
      x: out * cos - aside * sin,
      y: out * sin + aside * cos,
    };
  });
});

// ── Ascended tree ───────────────────────────────────────────
// The clicks on the left, the buildings on the right, the rest in the middle.

/** Each phase costs `times` as much as the one before. */
const phases = (first: number, n = 5, times = 4) => Array.from({ length: n }, (_, i) => Math.round(first * times ** i));

/** The four that need nothing: everyone can buy them, also without an account. */
export const OPEN_SKILLS = ['night-watch', 'harvest', 'finger', 'bulk'];

const LOW = ['click', 'minesweeper', 'tetris', 'faceit', 'basket'];
const HIGH = ['lab', 'rocket', 'galaxy', 'timemachine', 'multiverse'];

export const ASCENDED_SKILLS: AscendedSkill[] = [
  // the middle
  { id: 'night-watch', name: 'Night Watch', side: 'middle', effect: 'offline', value: 180, costs: phases(2), needs: [], x: 0, y: -1.1 },
  { id: 'harvest', name: 'Heavenly Harvest', side: 'middle', effect: 'all', value: 0.02, costs: phases(5), needs: [], x: 0, y: 1.1 },
  { id: 'finger', name: 'Blessed Finger', side: 'middle', effect: 'click', value: 0.06, costs: phases(3), needs: [], x: -1.1, y: 0 },
  { id: 'bulk', name: 'Bulk Blessing', side: 'middle', effect: 'cheaper', value: 0.05, costs: phases(4), needs: [], x: 1.1, y: 0 },
  { id: 'head-start', name: 'Head Start', side: 'middle', effect: 'head', value: 0, heads: [5e3, 5e4, 5e5, 5e6, 5e7], costs: phases(6), needs: ['night-watch'], x: 0, y: -2.2 },
  { id: 'bright-halo', name: 'Bright Halo', side: 'middle', effect: 'ascended', value: 0.04, costs: phases(30), needs: ['head-start'], x: 0, y: -3.3 },
  { id: 'lasting-glow', name: 'Lasting Glow', side: 'middle', effect: 'boost_time', value: 10, costs: phases(10), needs: ['harvest'], x: 0, y: 2.2 },
  { id: 'holy-peel', name: 'Holy Peel', side: 'middle', effect: 'boost_mult', value: 0.2, costs: phases(20), needs: ['lasting-glow'], x: 0, y: 3.3 },

  // clicks
  { id: 'autoclicker', name: 'Autoclicker', side: 'clicks', effect: 'auto', value: 1, costs: phases(4), needs: ['finger'], x: -2.2, y: 0 },
  { id: 'heavy-hand', name: 'Heavy Hand', side: 'clicks', effect: 'click', value: 0.1, costs: phases(6), needs: ['autoclicker'], x: -3.3, y: -1.1 },
  { id: 'hot-streak', name: 'Hot Streak', side: 'clicks', effect: 'hot', value: 0.15, costs: phases(8), needs: ['autoclicker'], x: -3.3, y: 0 },
  { id: 'golden-share', name: 'Golden Share', side: 'clicks', effect: 'share', value: 0.001, costs: phases(12), needs: ['autoclicker'], x: -3.3, y: 1.1 },
  { id: 'shaving-frenzy', name: 'Shaving Frenzy', side: 'clicks', effect: 'frenzy', value: 0.2, costs: phases(16), needs: ['heavy-hand'], x: -4.4, y: -1.1 },
  { id: 'precise-robot', name: 'Precise Robot', side: 'clicks', effect: 'auto_power', value: 0.2, costs: phases(24), needs: ['hot-streak'], x: -4.4, y: 0 },
  { id: 'peeler-pals', name: 'Peeler Pals', side: 'clicks', effect: 'peelers', value: 0.0005, costs: phases(32), needs: ['golden-share'], x: -4.4, y: 1.1 },
  { id: 'titan-thumb', name: 'Titan Thumb', side: 'clicks', effect: 'click', value: 0.15, costs: phases(40), needs: ['shaving-frenzy', 'precise-robot'], x: -5.5, y: -0.6 },
  { id: 'river-of-clicks', name: 'River of Clicks', side: 'clicks', effect: 'share', value: 0.002, costs: phases(600, 3), needs: ['precise-robot', 'peeler-pals'], x: -5.5, y: 0.6 },
  { id: 'finger-of-gods', name: 'Finger of the Gods', side: 'clicks', effect: 'click', value: 0.3, costs: phases(1600, 3), needs: ['titan-thumb', 'river-of-clicks'], x: -6.6, y: 0 },

  // buildings and upgrades
  { id: 'strong-foundations', name: 'Strong Foundations', side: 'buildings', effect: 'buildings', value: 0.03, costs: phases(4), needs: ['bulk'], x: 2.2, y: 0 },
  { id: 'field-hands', name: 'Field Hands', side: 'buildings', effect: 'building', value: 0.06, targets: LOW, costs: phases(6), needs: ['strong-foundations'], x: 3.3, y: -1.1 },
  { id: 'bargain-hunter', name: 'Bargain Hunter', side: 'buildings', effect: 'upgrades', value: 0.04, costs: phases(8), needs: ['strong-foundations'], x: 3.3, y: 0 },
  { id: 'space-crew', name: 'Space Crew', side: 'buildings', effect: 'building', value: 0.06, targets: HIGH, costs: phases(12), needs: ['strong-foundations'], x: 3.3, y: 1.1 },
  { id: 'better-together', name: 'Better Together', side: 'buildings', effect: 'synergy', value: 0.04, costs: phases(16), needs: ['field-hands'], x: 4.4, y: -1.1 },
  { id: 'cheap-bricks', name: 'Cheap Bricks', side: 'buildings', effect: 'cheaper', value: 0.02, costs: phases(24), needs: ['bargain-hunter'], x: 4.4, y: 0 },
  { id: 'neat-rows', name: 'Neat Rows', side: 'buildings', effect: 'rows', value: 0.004, costs: phases(32), needs: ['space-crew'], x: 4.4, y: 1.1 },
  { id: 'blueprints', name: 'Blueprints', side: 'buildings', effect: 'blueprints', value: 0.0002, costs: phases(40), needs: ['better-together', 'cheap-bricks'], x: 5.5, y: -0.6 },
  { id: 'spud-union', name: 'Spud Union', side: 'buildings', effect: 'buildings', value: 0.07, costs: phases(600, 3), needs: ['cheap-bricks', 'neat-rows'], x: 5.5, y: 0.6 },
  { id: 'potato-empire', name: 'Potato Empire', side: 'buildings', effect: 'buildings', value: 0.12, costs: phases(1600, 3), needs: ['blueprints', 'spud-union'], x: 6.6, y: 0 },
];

const achievementSkill = new Map(ACHIEVEMENT_SKILLS.map((k) => [k.id, k]));
const ascendedSkill = new Map(ASCENDED_SKILLS.map((k) => [k.id, k]));

// ── What the player has ─────────────────────────────────────

/** The part of the account this game uses. Null while the player is signed out. */
export interface Account {
  points: number; // all skill points: the achievements on the account
  skills: string[]; // bought in the achievement tree
  tree: boolean; // the ascended tree is open
}

/** Phases bought of a skill of either tree. */
export const phaseOf = (s: State, k: Skill): number =>
  achievementSkill.has(k.id) ? Number(s.account?.skills.includes(k.id) ?? false) : (s.skills[k.id] ?? 0);

interface Totals extends Record<SkillEffect, number> { building_of: Record<string, number>; prices: number; upgrade_prices: number }

// Added up once for each set of skills: the game asks for them many times a tick.
// Buying always makes new objects, so comparing them is enough.
let totalsFor: [State['skills'], State['account']] | null = null;
let totals: Totals;
/** Everything the player's skills do together. */
export function skillTotals(s: State): Totals {
  if (totalsFor && totalsFor[0] === s.skills && totalsFor[1] === s.account) return totals;
  const t = {
    all: 0, buildings: 0, building: 0, synergy: 0, rows: 0, blueprints: 0, click: 0, share: 0, hot: 0, frenzy: 0, peelers: 0, auto: 0, auto_power: 0,
    cheaper: 0, upgrades: 0, offline: 0, boost_time: 0, boost_mult: 0, cooldown: 0, ascended: 0, head: 0, building_of: {} as Record<string, number>, prices: 1, upgrade_prices: 1,
  };
  for (const k of [...ACHIEVEMENT_SKILLS, ...ASCENDED_SKILLS]) {
    const n = phaseOf(s, k);
    if (!n) continue;
    if (k.effect === 'head') t.head += k.heads![n - 1];
    else if (k.effect === 'cheaper') t.prices *= (1 - k.value) ** n;
    else if (k.effect === 'upgrades') t.upgrade_prices *= (1 - k.value) ** n;
    else if (k.effect === 'building') for (const b of k.targets!) t.building_of[b] = (t.building_of[b] ?? 0) + k.value * n;
    else t[k.effect] += k.value * n;
  }
  totalsFor = [s.skills, s.account];
  return (totals = t);
}

const open = (s: State, k: Skill) => k.needs.length === 0 || k.needs.some((id) => phaseOf(s, (achievementSkill.get(id) ?? ascendedSkill.get(id))!) > 0);

// ── Achievement tree: buying ────────────────────────────────

export function pointsSpent(account: Account): number {
  let spent = account.tree ? TREE_COST : 0;
  for (const id of account.skills) spent += achievementSkill.get(id)?.costs[0] ?? 0;
  return spent;
}
export const pointsLeft = (account: Account): number => account.points - pointsSpent(account);

/** Why a skill can't be bought now; null when it can. */
export type Why = 'signed-out' | 'done' | 'needs' | 'price' | 'closed' | 'half';

export function whyNotPoints(s: State, k: AchievementSkill): Why | null {
  if (!s.account) return 'signed-out';
  if (s.account.skills.includes(k.id)) return 'done';
  if (!open(s, k)) return 'needs';
  return pointsLeft(s.account) < k.costs[0] ? 'price' : null;
}

export function whyNotOpen(s: State): Why | null {
  if (!s.account) return 'signed-out';
  if (s.account.tree) return 'done';
  return pointsLeft(s.account) < TREE_COST ? 'price' : null;
}

// ── Ascended tree: buying ───────────────────────────────────

export const sidePhases = (side: Side): number => ASCENDED_SKILLS.reduce((n, k) => n + (k.side === side ? k.costs.length : 0), 0);
export const sideBought = (s: State, side: Side): number => ASCENDED_SKILLS.reduce((n, k) => n + (k.side === side ? phaseOf(s, k) : 0), 0);
/** The most phases of a side that still count as half. */
export const halfOf = (side: Side): number => Math.floor(sidePhases(side) / 2);
const OTHER = { clicks: 'buildings', buildings: 'clicks' } as const;

/** The side that went past half: the other one stops at half. */
export function mainSide(s: State): 'clicks' | 'buildings' | null {
  for (const side of ['clicks', 'buildings'] as const) if (sideBought(s, side) > halfOf(side)) return side;
  return null;
}

/** Buying one more phase of it would make its side the main one. */
export const choosesSide = (s: State, k: AscendedSkill): boolean =>
  k.side !== 'middle' && mainSide(s) === null && sideBought(s, k.side) === halfOf(k.side);

export const ascendedLeft = (s: State): number => s.ascended - s.ascended_spent;
export const nextCost = (s: State, k: Skill): number | null => k.costs[phaseOf(s, k)] ?? null;
export const phasesBought = (s: State): number => ASCENDED_SKILLS.reduce((n, k) => n + phaseOf(s, k), 0);

export function whyNotAscended(s: State, k: AscendedSkill): Why | null {
  const cost = nextCost(s, k);
  if (cost === null) return 'done';
  if (!OPEN_SKILLS.includes(k.id) && !s.account?.tree) return s.account ? 'closed' : 'signed-out';
  if (!open(s, k)) return 'needs';
  if (k.side !== 'middle' && mainSide(s) === OTHER[k.side] && sideBought(s, k.side) >= halfOf(k.side)) return 'half';
  return s.ascensions < 1 || ascendedLeft(s) < cost ? 'price' : null;
}

/** Buy one phase if possible. Returns whether it was bought. */
export function buyAscended(s: State, k: AscendedSkill): boolean {
  if (whyNotAscended(s, k)) return false;
  s.ascended_spent += nextCost(s, k)!;
  s.skills = { ...s.skills, [k.id]: phaseOf(s, k) + 1 };
  return true;
}

/** Every ascended potato back. */
export function takeBackAscended(s: State): void {
  s.skills = {};
  s.ascended_spent = 0;
}

/** Skills from a save, with anything that can't be right left out. */
export function cleanSkills(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of ASCENDED_SKILLS) {
    const n = Number((raw as Record<string, unknown> | undefined)?.[k.id]);
    if (Number.isInteger(n) && n > 0) out[k.id] = Math.min(n, k.costs.length);
  }
  return out;
}
export const skillsCost = (skills: Record<string, number>): number =>
  ASCENDED_SKILLS.reduce((sum, k) => sum + k.costs.slice(0, skills[k.id] ?? 0).reduce((a, b) => a + b, 0), 0);

export function cleanAccount(raw: unknown): Account | null {
  const a = raw as Partial<Account> | null;
  if (!a || !Array.isArray(a.skills) || !Number.isFinite(a.points)) return null;
  return { points: a.points!, skills: ACHIEVEMENT_SKILLS.map((k) => k.id).filter((id) => a.skills!.includes(id)), tree: a.tree === true };
}

// ── What a skill says ───────────────────────────────────────

const pct = (x: number): string => `${Math.round(x * 1e6) / 1e4}%`;
const minutes = (n: number): string => (n % 60 ? `${n} minutes` : `${n / 60} ${n === 60 ? 'hour' : 'hours'}`);
const names = (ids: string[]): string => {
  const all = ids.map((id) => BUILDINGS.find((b) => b.id === id)!.plural);
  return all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : all[0];
};

/** What n phases of it do, all together. */
export function effectText(k: Skill, n: number): string {
  const v = k.value * n;
  switch (k.effect) {
    case 'all': return `+${pct(v)} to everything you earn`;
    case 'buildings': return `All buildings earn ${pct(v)} more`;
    case 'building': return `${names(k.targets!)} earn ${pct(v)} more`;
    case 'synergy': return `Synergy upgrades for buildings are ${pct(v)} stronger`;
    case 'rows': return `A building earns ${pct(v)} more for every 25 you own of it`;
    case 'blueprints': return `Buildings earn ${pct(v)} more for every upgrade you own`;
    case 'click': return `+${pct(v)} potatoes per click`;
    case 'share': return `Each click also gives ${pct(v)} of your potatoes per second`;
    case 'hot': return `+${pct(v)} per click while the click circle is orange or hotter`;
    case 'frenzy': return `+${pct(v)} per click while a shaving boost runs`;
    case 'peelers': return `+${pct(v)} per click for every Peeler you own`;
    case 'auto': return `Clicks the potato ${n === 1 ? 'once' : `${n} times`} a second by itself while the game is open`;
    case 'auto_power': return `The Autoclicker’s clicks give ${pct(v)} more`;
    case 'cheaper': return `Buildings cost ${pct(1 - (1 - k.value) ** n)} less`;
    case 'upgrades': return `Upgrades cost ${pct(1 - (1 - k.value) ** n)} less`;
    case 'offline': return `Your farm earns for ${minutes(v)} more while the game is closed`;
    case 'boost_time': return `The shaving boost lasts ${v} seconds longer`;
    case 'boost_mult': return `The shaving boost multiplies by ${Math.round(v * 100) / 100} more`;
    case 'cooldown': return `The skin grows back ${v} seconds sooner`;
    case 'ascended': return `The bonus of every ascended potato is ${pct(v)} stronger`;
    case 'head': return `Every new farm starts with ${fmtNum(k.heads![n - 1])} potatoes (not counted for ascending or the leaderboard)`;
  }
}
