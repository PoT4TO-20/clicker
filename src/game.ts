// Game rules. No DOM here, so everything can be tested with plain numbers.

import {
  ACHIEVEMENTS,
  BUILDINGS,
  SHOP_ITEMS,
  UPGRADES,
  type Achievement,
  type Building,
  type Requirement,
  type ShopItem,
  type Stat,
  type Upgrade,
} from './data';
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
export function fmtBonus(ascended: number): string {
  return `+${Math.round(ascended * ASCEND_BONUS * 100 * 1e6) / 1e6}%`;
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

// ── Ascension shop ──────────────────────────────────────────

/** Total effect of an ascension shop item: its value per level × levels bought. */
function shopTotal(s: State, effect: ShopItem['effect']): number {
  let total = 0;
  for (const item of SHOP_ITEMS) if (item.effect === effect) total += item.value * s.shop[item.id];
  return total;
}

/** Buildings cost this share of their normal price (each level takes 2% off what's left). */
function priceMult(s: State): number {
  let m = 1;
  for (const item of SHOP_ITEMS) if (item.effect === 'cheaper') m *= (1 - item.value) ** s.shop[item.id];
  return m;
}

/** Ascended potatoes for the next level. */
export function shopCost(s: State, item: ShopItem): number {
  return Math.ceil(Math.round(item.base_cost * item.growth ** s.shop[item.id] * 1e6) / 1e6);
}

export function shopMaxed(s: State, item: ShopItem): boolean {
  return item.max !== undefined && s.shop[item.id] >= item.max;
}

export function canBuyShopItem(s: State, item: ShopItem): boolean {
  return s.ascensions > 0 && !shopMaxed(s, item) && ascendedBalance(s) >= shopCost(s, item);
}

/** Buy one level if possible. Returns whether it was bought. */
export function buyShopItem(s: State, item: ShopItem): boolean {
  if (!canBuyShopItem(s, item)) return false;
  s.ascended_spent += shopCost(s, item);
  s.shop[item.id] += 1;
  return true;
}

/** What all levels of an item do together: "+1h 30m", "+15%", "-18.3%". */
export function shopEffectText(s: State, item: ShopItem): string {
  const percent = (x: number) => `${Math.round(x * 1000) / 10}%`;
  if (item.effect === 'offline') return `+${fmtDuration(shopTotal(s, 'offline') * MINUTE)}`;
  if (item.effect === 'cheaper') return `-${percent(1 - priceMult(s))}`;
  return `+${percent(item.value * s.shop[item.id])}`;
}

// ── Production ──────────────────────────────────────────────

export function cost(s: State, building: Building): number {
  const price = building.base_cost * building.growth ** s.buildings[building.id] * priceMult(s);
  return Math.ceil(Math.round(price * 1e6) / 1e6);
}

export function ascendMult(s: State): number {
  return 1 + ASCEND_BONUS * s.ascended;
}

/** Heavenly Harvest and the global upgrades: each multiplies all production. */
export function globalMult(s: State): number {
  let m = 1 + shopTotal(s, 'all');
  for (const u of owned(s)) if (u.effect.type === 'global') m *= 1 + u.effect.bonus;
  return m;
}

/** Potatoes per click (before the shave boost). */
export function clickPower(s: State): number {
  let power = 1;
  let ofCps = 0;
  for (const u of owned(s)) {
    const e = u.effect;
    if (e.type === 'click') power *= e.multi;
    if (e.type === 'click_per') power *= 1 + e.bonus * s.buildings[e.per];
    if (e.type === 'click_cps') ofCps += e.percent;
  }
  const base = power * globalMult(s) * ascendMult(s) + (ofCps > 0 ? cps(s) * ofCps : 0);
  return base * (1 + shopTotal(s, 'click'));
}

/** Building tiers and synergies for one building (not global / ascension). */
export function buildingPower(s: State, building: Building): number {
  let power = 1;
  for (const u of owned(s)) {
    const e = u.effect;
    if (e.type === 'building' && e.target === building.id) power *= e.multi;
    if (e.type === 'synergy' && e.target === building.id) power *= 1 + e.bonus * s.buildings[e.per];
  }
  return power;
}

/** What one of this building makes per second, everything included (except the boost). */
export function buildingRate(s: State, building: Building): number {
  return building.cps * buildingPower(s, building) * globalMult(s) * ascendMult(s);
}

/** Potatoes per second from buildings (without the shave boost). */
export function cps(s: State): number {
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
  return BOOST_MULT + shaveTotal(s, 'boost_mult');
}

/** How long a new boost lasts; `r` is a random number from 0 to 1. */
export function boostDuration(s: State, r: number): number {
  return BOOST_MIN + (BOOST_MAX - BOOST_MIN) * r + shaveTotal(s, 'boost_time') * 1000;
}

/** How long until the skin grows back after a boost; `r` is random 0–1. */
export function shaveCooldown(s: State, r: number): number {
  return COOLDOWN_MIN + (COOLDOWN_MAX - COOLDOWN_MIN) * r - shaveTotal(s, 'cooldown') * 1000;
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
  return OFFLINE_BASE + OFFLINE_PER_ASCENSION * s.ascensions + shopTotal(s, 'offline') * MINUTE;
}

/** Potatoes made while away (capped). Moves last_save to now. */
export function applyOffline(s: State, now: number): { away: number; counted: number; gained: number } {
  const away = now - s.last_save;
  const counted = Math.min(away, offlineLimit(s));
  const gained = cps(s) * (counted / 1000);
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

/** Ascended potatoes left to spend in the ascension shop. The bonus uses all of them. */
export function ascendedBalance(s: State): number {
  return s.ascended - s.ascended_spent;
}

/** Start a new run, keeping achievements, stats, ascended potatoes and ascension shop levels. */
export function ascend(s: State): void {
  const gain = ascendGain(s);
  if (gain < 1) return;
  s.ascended += gain;
  s.ascensions += 1;
  s.cookies = 0;
  for (const b of BUILDINGS) s.buildings[b.id] = 0;
  s.upgrades = [];
  s.run_earned = 0;
  s.shave_stage = 0;
  s.boost_until = 0;
}

// ── Buying upgrades ─────────────────────────────────────────

export function canAfford(s: State, u: Upgrade): boolean {
  return s.cookies >= u.cost;
}

/** Buy an upgrade if it's unlocked, not owned and affordable. Returns whether it was bought. */
export function buyUpgrade(s: State, u: Upgrade): boolean {
  if (s.upgrades.includes(u.id) || !isUnlocked(s, u) || !canAfford(s, u)) return false;
  s.cookies -= u.cost;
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
      return SHOP_ITEMS.reduce((sum, item) => sum + s.shop[item.id], 0);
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
  return u.unlock.stat === 'building' || Math.max(s.run_earned, s.cookies) >= u.cost * UPGRADE_REVEAL;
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
