// Game rules. No DOM here, so everything can be tested with plain numbers.

import {
  ACHIEVEMENTS,
  BUILDINGS,
  UPGRADES,
  type Achievement,
  type Building,
  type Requirement,
  type Stat,
  type Upgrade,
} from './data';
import { ROBOT_SHARE, phasesBought, skillTotals, takeBackAscended } from './skills';
import type { State } from './state';

export const MINUTE = 60 * 1000;

export const COOLDOWN_MIN = 10 * MINUTE;
export const COOLDOWN_MAX = 20 * MINUTE;
export const BOOST_MIN = 1 * MINUTE;
export const BOOST_MAX = 2 * MINUTE;
export const SHAVE_STAGES = 6; // before upgrades
export const BOOST_MULT = 2; // before upgrades

export const OFFLINE_BASE = 60 * MINUTE;
export const OFFLINE_PER_ASCENSION = 30 * MINUTE;

export const ASCEND_BONUS = 0.01;

// ── Formatting ──────────────────────────────────────────────

/** 83000 ms -> "1:23" */
export function fmtTime(ms: number): string {
  const secs = Math.trunc(ms / 1000);
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}

/** 5_400_000 ms -> "1h 30m" */
export function fmtDuration(ms: number): string {
  const totalMinutes = Math.trunc(ms / 60000);
  return `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`;
}

/** One decimal, without a trailing ".0": 0.102 -> "0.1", 10 -> "10" */
export function fmtRate(x: number): string {
  if (x >= 1000) return fmtNum(x);
  const r = Math.round(x * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

const UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

/** Whole numbers, short for big ones: 999 -> "999", 1234 -> "1.23K", 5.6e9 -> "5.6B" */
export function fmtNum(x: number): string {
  const n = Math.floor(x);
  if (n < 1000) return String(n);
  const k = Math.min(Math.floor(Math.log10(n) / 3), UNITS.length - 1);
  const short = n / 10 ** (k * 3);
  return `${Number(short.toFixed(2))}${UNITS[k]}`;
}

/** Ascension bonus as text: 3 -> "+3%" */
export function fmtBonus(ascended: number, each = ASCEND_BONUS): string {
  return `+${Math.round(ascended * each * 100 * 100) / 100}%`;
}

// ── Owned upgrades ──────────────────────────────────────────

// Cached: render and the achievement checks ask for this many times per tick.
let ownedFor: string[] | null = null;
let ownedLength = -1;
let ownedList: Upgrade[] = [];
function owned(s: State): Upgrade[] {
  if (s.upgrades !== ownedFor || s.upgrades.length !== ownedLength) {
    const ids = new Set(s.upgrades);
    ownedList = UPGRADES.filter((u) => ids.has(u.id));
    ownedFor = s.upgrades;
    ownedLength = s.upgrades.length;
  }
  return ownedList;
}

// ── Production ──────────────────────────────────────────────

/** Up to a whole potato, and never free. */
const roundPrice = (price: number): number => Math.max(1, Math.ceil(Math.round(price * 1e6) / 1e6));

export function cost(s: State, building: Building): number {
  const price = building.base_cost * building.growth ** s.buildings[building.id] * skillTotals(s).prices;
  return roundPrice(price);
}

export function upgradeCost(s: State, u: Upgrade): number {
  return roundPrice(u.cost * skillTotals(s).upgrade_prices);
}

/** What one ascended potato adds to all production: 1%, more with skills. */
export function ascendBonus(s: State): number {
  return ASCEND_BONUS * (1 + skillTotals(s).ascended);
}

export function ascendMult(s: State): number {
  return 1 + ascendBonus(s) * s.ascended;
}

/** The skills for all production and the global upgrades: each multiplies it. */
export function globalMult(s: State): number {
  let m = 1 + skillTotals(s).all;
  for (const u of owned(s)) if (u.effect.type === 'global') m *= 1 + u.effect.bonus;
  return m;
}

/** When a click lands: some skills count only then. */
export interface ClickMoment { hot?: boolean; boosted?: boolean }

/** Potatoes per click (before the shave boost). */
export function clickPower(s: State, moment: ClickMoment = {}): number {
  return powerOf(s, moment, false);
}

/** `robot`: the Autoclicker's clicks get less of the potatoes per second, and neither the chosen side nor sacrifices touch them. */
function powerOf(s: State, { hot = false, boosted = false }: ClickMoment, robot: boolean): number {
  const skills = skillTotals(s);
  const { swap } = skills;
  let power = 1;
  let ofCps = skills.share;
  for (const u of owned(s)) {
    const e = u.effect;
    if (e.type === 'click') power *= e.multi;
    if (e.type === 'click_per') power *= 1 + e.bonus * s.buildings[e.per];
    if (e.type === 'click_cps') ofCps += e.percent;
  }
  if (robot) ofCps *= ROBOT_SHARE;
  else ofCps += skills.side.share;
  const base = power * globalMult(s) * ascendMult(s) + (ofCps > 0 ? fullCps(s) * ofCps : 0);
  const swapped = robot ? 1 : skills.side.clicks * swap.clicks * (hot ? 1 + skills.hot * swap.hot : swap.cold);
  const owns = skills.owned && skills.owned * Object.values(s.buildings).reduce((a, b) => a + b, 0);
  return base * swapped * (1 + skills.click) * (1 + owns) * (boosted ? 1 + skills.frenzy : 1);
}

/** Potatoes for one click of the Autoclicker (before the shave boost). */
export function autoClickPower(s: State, boosted = false): number {
  return powerOf(s, { boosted }, true) * (1 + skillTotals(s).auto_power);
}

/** The Autoclicker's potatoes per second (before the shave boost). */
export function autoRate(s: State, boosted = false): number {
  const { auto: clicks, swap } = skillTotals(s);
  const auto = clicks * swap.auto;
  return auto ? auto * autoClickPower(s, boosted) : 0;
}

/** Building tiers, synergies and building skills for one building (not global / ascension). */
export function buildingPower(s: State, building: Building): number {
  const skills = skillTotals(s);
  let power =
    (1 + skills.buildings) *
    (1 + (skills.building_of[building.id] ?? 0)) *
    (1 + skills.rows * Math.floor(s.buildings[building.id] / 25)) *
    (1 + skills.blueprints * s.upgrades.length);
  for (const u of owned(s)) {
    const e = u.effect;
    if (e.type === 'building' && e.target === building.id) power *= e.multi;
    if (e.type === 'synergy' && e.target === building.id) power *= 1 + e.bonus * (1 + skills.synergy) * s.buildings[e.per];
  }
  return power;
}

/** What one of this building makes per second, everything included (except the boost). */
export function buildingRate(s: State, building: Building): number {
  return building.cps * buildingPower(s, building) * globalMult(s) * ascendMult(s) * swapped(s);
}

/** What the chosen side and the sacrifices make of the buildings' potatoes while the game is open. */
const swapped = (s: State): number => skillTotals(s).side.buildings * skillTotals(s).swap.buildings * skillTotals(s).swap.playing;

/** Potatoes per second from buildings (without the shave boost). */
export function cps(s: State): number {
  return fullCps(s) * swapped(s);
}

/** The same without the chosen side's buff or cut, and as if no sacrifice was on: clicks get their share of this one. */
function fullCps(s: State): number {
  let total = 0;
  for (const b of BUILDINGS) total += b.cps * s.buildings[b.id] * buildingPower(s, b);
  return total * globalMult(s) * ascendMult(s);
}

export type ShopLook = 'unlocked' | 'mystery' | 'hidden';

/** How many buildings past the last unlocked one show as "???" teasers. */
export const SHOP_TEASERS = 2;

/**
 * Which buildings the shop shows, in BUILDINGS order. A building unlocks once
 * you own one or have earned its base price this run; the next SHOP_TEASERS
 * after the last unlocked one show as "???", the rest stay hidden.
 */
export function shopLooks(s: State): ShopLook[] {
  let last = 0; // the first building is always unlocked
  BUILDINGS.forEach((b, i) => {
    if (s.buildings[b.id] > 0 || s.run_earned >= b.base_cost) last = Math.max(last, i);
  });
  return BUILDINGS.map((_, i) => (i <= last ? 'unlocked' : i <= last + SHOP_TEASERS ? 'mystery' : 'hidden'));
}

/** Add potatoes from any source (clicks also count click_earned themselves). */
export function addPotatoes(s: State, amount: number): void {
  s.cookies += amount;
  s.earned += amount;
  s.run_earned += amount;
}

// ── Shaving boost ───────────────────────────────────────────

function shaveTotal(s: State, stat: string): number {
  let total = 0;
  for (const u of owned(s)) if (u.effect.type === 'shave' && u.effect.stat === stat) total += u.effect.value;
  return total;
}

export function shaveStages(s: State): number {
  return Math.max(1, SHAVE_STAGES - shaveTotal(s, 'stages'));
}

export function boostMultValue(s: State): number {
  return BOOST_MULT + shaveTotal(s, 'boost_mult') + skillTotals(s).boost_mult;
}

/** How long a new boost lasts; `r` is a random number from 0 to 1. */
export function boostDuration(s: State, r: number): number {
  return (BOOST_MIN + (BOOST_MAX - BOOST_MIN) * r + (shaveTotal(s, 'boost_time') + skillTotals(s).boost_time) * 1000) * skillTotals(s).swap.boost_time;
}

/** How long until the skin grows back after a boost; `r` is random 0–1. */
export function shaveCooldown(s: State, r: number): number {
  return COOLDOWN_MIN + (COOLDOWN_MAX - COOLDOWN_MIN) * r - (shaveTotal(s, 'cooldown') + skillTotals(s).cooldown) * 1000;
}

/**
 * The last shave landed: the boost starts, and the skin grows back at a random time after it.
 * As with Roshan in Dota 2, the player knows when it can be back and when it surely is, not
 * the moment itself. The times are saved, so upgrades or an ascension don't move them.
 */
export function startBoost(s: State, now: number, r1: number, r2: number): void {
  s.boost_until = now + boostDuration(s, r1);
  s.shave_stage = 0;
  s.shave_ready_at = s.boost_until + shaveCooldown(s, r2);
  s.regrow_start = s.boost_until;
  s.regrow_from = s.boost_until + shaveCooldown(s, 0);
  s.regrow_by = s.boost_until + shaveCooldown(s, 1);
  s.boosts += 1;
}

/**
 * What the player may know about the skin: 'no' (can't be back), 'maybe', 'ready'; null when
 * there's nothing to say. `left` is the share of that stretch still to go, 1 to 0.
 */
export function regrowth(s: State, now: number): { state: 'no' | 'maybe' | 'ready'; left: number } | null {
  // shaving stays a secret until the first boost, and once it's begun the pips tell
  if (!s.boosts || s.shave_stage > 0 || boostActive(s, now)) return null;
  if (now < s.regrow_from) {
    const length = s.regrow_start ? s.regrow_from - s.regrow_start : COOLDOWN_MIN; // an older save doesn't say
    return { state: 'no', left: Math.min(1, (s.regrow_from - now) / length) };
  }
  if (now < s.regrow_by) return { state: 'maybe', left: (s.regrow_by - now) / (s.regrow_by - s.regrow_from) };
  return { state: 'ready', left: 0 };
}

export function boostActive(s: State, now: number): boolean {
  return now < s.boost_until;
}

export function shaveReady(s: State, now: number): boolean {
  return now >= s.shave_ready_at && !boostActive(s, now);
}

export function boostMult(s: State, now: number): number {
  return boostActive(s, now) ? boostMultValue(s) : 1;
}

// ── Offline and ascension ───────────────────────────────────

export function offlineLimit(s: State): number {
  return OFFLINE_BASE + OFFLINE_PER_ASCENSION * s.ascensions + skillTotals(s).offline * MINUTE;
}

/** Potatoes per second while the game is closed. */
export function offlineCps(s: State): number {
  const { swap, side } = skillTotals(s);
  return fullCps(s) * side.buildings * swap.buildings * swap.offline;
}

/** Potatoes made while away (capped). Moves last_save to now. */
export function applyOffline(s: State, now: number): { away: number; counted: number; gained: number } {
  const away = Math.max(0, now - s.last_save); // a clock can be set back
  const counted = Math.min(away, offlineLimit(s));
  const gained = offlineCps(s) * (counted / 1000);
  s.last_save = now;
  return { away, counted, gained };
}

/** Ascended potatoes you'd get now: cube root of millions earned this run. */
export function ascendGain(s: State): number {
  const ascended = (s.run_earned / 1_000_000) ** (1 / 3);
  return Math.trunc(Math.round(ascended * 1e6) / 1e6);
}

/** Potatoes to collect this run for `n` ascended potatoes: 1M, 8M, 27M, 64M… */
export function ascendCost(n: number): number {
  return n ** 3 * 1_000_000;
}

/**
 * Start a new run, keeping achievements, stats, ascended potatoes and skills (or, with
 * `takeBack`, every ascended potato spent on them). A head start isn't earned: it counts
 * for neither the next ascension nor the leaderboard.
 */
export function ascend(s: State, takeBack = false): void {
  const gain = ascendGain(s);
  if (gain < 1) return;
  s.ascended += gain;
  s.ascensions += 1;
  if (takeBack) takeBackAscended(s);
  s.cookies = skillTotals(s).head;
  for (const b of BUILDINGS) s.buildings[b.id] = 0;
  s.upgrades = [];
  s.run_earned = 0;
  s.shave_stage = 0;
  s.boost_until = 0;
}

// ── Buying upgrades ─────────────────────────────────────────

export function canAfford(s: State, u: Upgrade): boolean {
  return s.cookies >= upgradeCost(s, u);
}

/** Buy an upgrade if it's unlocked, not owned and affordable. Returns whether it was bought. */
export function buyUpgrade(s: State, u: Upgrade): boolean {
  if (s.upgrades.includes(u.id) || !isUnlocked(s, u) || !canAfford(s, u)) return false;
  s.cookies -= upgradeCost(s, u);
  s.upgrades.push(u.id);
  return true;
}

// ── Unlocks ─────────────────────────────────────────────────

/** The player's current number for a stat. */
export function statValue(s: State, stat: Stat, target?: string | null): number {
  switch (stat) {
    case 'clicks':
      return s.clicks;
    case 'click_earned':
      return s.click_earned;
    case 'speed':
      return s.best_speed;
    case 'building':
      return s.buildings[target!] ?? 0;
    case 'earned':
      return s.earned;
    case 'cps':
      return cps(s);
    case 'held':
      return s.cookies;
    case 'upgrades':
      return s.upgrades.length;
    case 'boosts':
      return s.boosts;
    case 'ascensions':
      return s.ascensions;
    case 'ascended':
      return s.ascended;
    case 'shop':
      return phasesBought(s);
  }
}

export function meets(s: State, req: Requirement): boolean {
  return statValue(s, req.stat, req.target) >= req.amount;
}

/** An upgrade shows up once you've earned this share of its price since the last ascension. */
export const UPGRADE_REVEAL = 0.1;

/**
 * Whether the shop shows an upgrade. Clicks, potatoes earned and shaves are all-time
 * numbers, so those upgrades also wait for this run's earnings: the shop starts empty
 * after an ascension. Building upgrades already do, because the buildings are gone.
 */
export function isUnlocked(s: State, u: Upgrade): boolean {
  if (!meets(s, u.unlock)) return false;
  return u.unlock.stat === 'building' || Math.max(s.run_earned, s.cookies) >= upgradeCost(s, u) * UPGRADE_REVEAL;
}

export function isAchieved(s: State, a: Achievement): boolean {
  return statValue(s, a.kind, a.target) >= a.amount;
}

/** Unlock everything newly earned; returns the new ones (for toasts). */
export function checkAchievements(s: State): Achievement[] {
  const fresh: Achievement[] = [];
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements.includes(a.id) && isAchieved(s, a)) {
      s.achievements.push(a.id);
      fresh.push(a);
    }
  }
  return fresh;
}
