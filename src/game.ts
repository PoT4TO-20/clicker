// Game rules. No DOM here, so everything can be tested with plain numbers.

import { ACHIEVEMENTS, BUILDINGS, UPGRADES, type Achievement, type Building, type Upgrade } from './data';
import type { State } from './state';

export const MINUTE = 60 * 1000;

export const COOLDOWN_MIN = 10 * MINUTE;
export const COOLDOWN_MAX = 20 * MINUTE;
export const BOOST_MIN = 1 * MINUTE;
export const BOOST_MAX = 2 * MINUTE;
export const SHAVE_STAGES = 7;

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
  const r = Math.round(x * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/** Ascension bonus as text: 3 -> "+3%" */
export function fmtBonus(ascended: number): string {
  return `+${Math.round(ascended * ASCEND_BONUS * 100 * 1e6) / 1e6}%`;
}

// ── Production ──────────────────────────────────────────────

export function cost(s: State, building: Building): number {
  const price = building.base_cost * building.growth ** s.buildings[building.id];
  return Math.ceil(Math.round(price * 1e6) / 1e6);
}

export function upgradeMulti(s: State, upgrade: Upgrade): number {
  if (upgrade.per !== undefined) return 1 + (upgrade.bonus ?? 0) * s.buildings[upgrade.per];
  return upgrade.multi ?? 1;
}

export function ascendMult(s: State): number {
  return 1 + ASCEND_BONUS * s.ascended;
}

export function clickPower(s: State): number {
  let power = 1;
  for (const u of UPGRADES) {
    if (u.kind === 'click' && s.upgrades.includes(u.id)) power *= upgradeMulti(s, u);
  }
  return power * ascendMult(s);
}

export function buildingPower(s: State, building: Building): number {
  let power = 1;
  for (const u of UPGRADES) {
    if (u.kind === 'building' && u.target === building.id && s.upgrades.includes(u.id)) {
      power *= upgradeMulti(s, u);
    }
  }
  return power;
}

/** Potatoes per second from buildings (without the shave boost). */
export function cps(s: State): number {
  let total = 0;
  for (const b of BUILDINGS) total += b.cps * s.buildings[b.id] * buildingPower(s, b);
  return total * ascendMult(s);
}

/** Add potatoes from any source (clicks also count click_earned themselves). */
export function addPotatoes(s: State, amount: number): void {
  s.cookies += amount;
  s.earned += amount;
  s.run_earned += amount;
}

// ── Shaving boost ───────────────────────────────────────────

export function boostActive(s: State, now: number): boolean {
  return now < s.boost_until;
}

export function shaveReady(s: State, now: number): boolean {
  return now >= s.shave_ready_at && !boostActive(s, now);
}

export function boostMult(s: State, now: number): number {
  return boostActive(s, now) ? 2 : 1;
}

// ── Offline and ascension ───────────────────────────────────

export function offlineLimit(s: State): number {
  return OFFLINE_BASE + OFFLINE_PER_ASCENSION * s.ascensions;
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

/** Start a new run, keeping achievements, stats and ascended potatoes. */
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

// ── Unlocks ─────────────────────────────────────────────────

export function isUnlocked(s: State, upgrade: Upgrade): boolean {
  if (upgrade.kind === 'click') return s.clicks >= upgrade.requires;
  return s.buildings[upgrade.target!] >= upgrade.requires;
}

export function isAchieved(s: State, a: Achievement): boolean {
  switch (a.kind) {
    case 'clicks':
      return s.clicks >= a.amount;
    case 'cps':
      return cps(s) >= a.amount;
    case 'earned':
      return s.earned >= a.amount;
    case 'building':
      return s.buildings[a.target!] >= a.amount;
  }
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

/** Which "Bought upgrades" group an upgrade belongs to. */
export function groupOf(upgrade: Upgrade): string {
  return upgrade.kind === 'click' ? 'clicks' : upgrade.target!;
}
