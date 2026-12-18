// Plays the game automatically with the real rules, to check the pacing.
// Run: npm run sim
//
// The player clicks CLICK_RATE times a second for the first ACTIVE seconds,
// then leaves the game running. Shaving is counted as its average uplift
// (the boost is on for duration / (duration + cooldown) of the time).
// It ascends when that at least doubles its ascended potatoes (and gives 10 or more).
// After each ascension it spends its ascended potatoes in the ascension shop on
// whatever speeds it up most for the price, with a fifth of them on Night Watch
// (the simulation never closes the game, so offline time has no value in it).
// With --no-shop it never buys there, to see what the shop is worth.
// Each step it buys whatever unlocked thing has the lowest
// "time to afford + time to pay itself back".

import { ACHIEVEMENTS, ACHIEVEMENT_SECTIONS, BUILDINGS, SHOP_ITEMS, UPGRADES, UPGRADE_SECTIONS, achievementSection, upgradeSection, type ShopItem, type Upgrade } from '../src/data';
import {
  ascend,
  ascendGain,
  ascendedBalance,
  boostDuration,
  boostMultValue,
  buildingRate,
  buyShopItem,
  canBuyShopItem,
  checkAchievements,
  clickPower,
  cost,
  cps,
  isUnlocked,
  shaveCooldown,
  shopCost,
  shopLooks,
} from '../src/game';
import { newState, type State } from '../src/state';

const CLICK_RATE = 4;
const IDLE_CLICK_RATE = 0.2; // short visits after the first session, on average
const ACTIVE = 2 * 3600;
const HOUR = 3600;
const DAY = 24 * HOUR;
const HORIZON = 28 * DAY;

function fmt(sec: number): string {
  if (sec < 60) return `${Math.round(sec)}s`;
  if (sec < HOUR) return `${Math.floor(sec / 60)}m ${Math.round(sec % 60)}s`;
  if (sec < DAY) return `${Math.floor(sec / HOUR)}h ${Math.round((sec % HOUR) / 60)}m`;
  return `${Math.floor(sec / DAY)}d ${Math.round((sec % DAY) / HOUR)}h`;
}
const num = (n: number) => (n < 1e4 ? n.toFixed(0) : n.toExponential(2));

/** Average production multiplier from shaving whenever possible. */
function boostAvg(s: State): number {
  const on = boostDuration(s, 0.5);
  const off = shaveCooldown(s, 0.5);
  return 1 + (boostMultValue(s) - 1) * (on / (on + off));
}
const boostPeriod = (s: State) => (boostDuration(s, 0.5) + shaveCooldown(s, 0.5)) / 1000;

function income(s: State, t: number): number {
  const clicking = (t < ACTIVE ? CLICK_RATE : IDLE_CLICK_RATE) * clickPower(s);
  return (cps(s) + clicking) * boostAvg(s);
}

type Pick = { kind: 'building'; id: string; cost: number } | { kind: 'upgrade'; u: Upgrade; cost: number };

const s = newState(0);
let t = 0;
let boostsF = 0;
let clicksF = 0;

const firstBuilding: Record<string, number> = {};
const unlockedAt: Record<string, number> = {};
const boughtAt: Record<string, number> = {};
const achievedAt: Record<string, number> = {};
let ascendAt = -1;
const ascensions: string[] = [];
const shopLines: string[] = [];
const checkpoints = [HOUR, 2 * HOUR, 6 * HOUR, DAY, 3 * DAY, 7 * DAY, 14 * DAY, 28 * DAY];
const checkpointLines: string[] = [];

function advance(dt: number): void {
  const before = t;
  const inc = income(s, t);
  for (const cp of checkpoints) {
    if (before < cp && before + dt >= cp) {
      const owned = BUILDINGS.map((b) => s.buildings[b.id]).join('/');
      checkpointLines.push(
        `  ${fmt(cp).padEnd(8)} income ${num(inc).padStart(9)}/s   earned ${num(s.earned).padStart(9)}   upgrades ${String(s.upgrades.length).padStart(3)}   achievements ${String(s.achievements.length).padStart(3)}   buildings ${owned}`,
      );
    }
  }
  const gained = inc * dt;
  s.cookies += gained;
  s.earned += gained;
  s.run_earned += gained;
  const clicks = (t < ACTIVE ? CLICK_RATE : IDLE_CLICK_RATE) * dt;
  clicksF += clicks;
  s.clicks = Math.floor(clicksF);
  s.click_earned += clicks * clickPower(s) * boostAvg(s);
  boostsF += dt / boostPeriod(s);
  s.boosts = Math.floor(boostsF);
  t += dt;
  if (ascendAt < 0 && s.run_earned >= 1e6) ascendAt = t;
}

function gainOf(p: Pick): number {
  const before = income(s, t);
  if (p.kind === 'building') {
    const b = BUILDINGS.find((x) => x.id === p.id)!;
    return buildingRate(s, b) * boostAvg(s) * (1 + (t < ACTIVE ? 0 : 0)) + 1e-12;
  }
  const clone = structuredClone(s);
  clone.upgrades.push(p.u.id);
  let gain = income(clone, t) - before;
  if (p.u.effect.type === 'shave' && p.u.effect.stat === 'stages') gain += before * 0.005; // less clicking, small value
  return Math.max(gain, 1e-12);
}

/** Roughly how much faster one more level makes the next run, per ascended potato. */
function shopValue(item: ShopItem, clickShare: number): number {
  const level = s.shop[item.id];
  const more = item.value / (1 + item.value * level);
  const faster = { all: more, click: more * clickShare, cheaper: item.value * 0.7, offline: 0 }[item.effect]; // ~70% of spending is on buildings
  return faster / shopCost(s, item);
}

function spendAscended(clickShare: number): void {
  const watch = SHOP_ITEMS.find((x) => x.effect === 'offline')!;
  let forWatch = ascendedBalance(s) / 5;
  while (canBuyShopItem(s, watch) && shopCost(s, watch) <= forWatch) {
    forWatch -= shopCost(s, watch);
    buyShopItem(s, watch);
  }
  for (;;) {
    const open = SHOP_ITEMS.filter((x) => x !== watch && canBuyShopItem(s, x));
    if (!open.length) return;
    buyShopItem(s, open.sort((a, b) => shopValue(b, clickShare) - shopValue(a, clickShare))[0]);
  }
}

while (t < HORIZON) {
  const gain = ascendGain(s);
  if (gain >= 10 && gain >= s.ascended) {
    ascensions.push(`${fmt(t)} (+${gain}, total ${s.ascended + gain})`);
    const clicking = (t < ACTIVE ? CLICK_RATE : IDLE_CLICK_RATE) * clickPower(s);
    const clickShare = clicking / (clicking + cps(s));
    ascend(s);
    if (!process.argv.includes('--no-shop')) spendAscended(clickShare);
    shopLines.push(`  ${fmt(t).padEnd(8)} ${SHOP_ITEMS.map((x) => `${x.name} ${s.shop[x.id]}`).join(', ')}   left ✨ ${num(ascendedBalance(s))}`);
    continue;
  }
  for (const a of checkAchievements(s)) achievedAt[a.id] = t;
  for (const u of UPGRADES) if (unlockedAt[u.id] === undefined && isUnlocked(s, u)) unlockedAt[u.id] = t;

  const picks: Pick[] = [];
  const looks = shopLooks(s);
  BUILDINGS.forEach((b, i) => {
    if (looks[i] === 'unlocked') picks.push({ kind: 'building', id: b.id, cost: cost(s, b) });
  });
  for (const u of UPGRADES) {
    if (!s.upgrades.includes(u.id) && isUnlocked(s, u)) picks.push({ kind: 'upgrade', u, cost: u.cost });
  }

  const inc = Math.max(income(s, t), 1e-9);
  let best: Pick | null = null;
  let bestScore = Infinity;
  for (const p of picks) {
    const score = Math.max(0, p.cost - s.cookies) / inc + p.cost / gainOf(p);
    if (score < bestScore) {
      bestScore = score;
      best = p;
    }
  }
  if (!best) {
    advance(60);
    continue;
  }

  const wait = Math.max(0, (best.cost - s.cookies) / inc);
  // don't wait past the end of clicking, or too long without looking again
  let step = Math.min(wait, Math.max(30, t * 0.05));
  if (t < ACTIVE) step = Math.min(step, ACTIVE - t + 1e-6);
  if (step < wait) {
    advance(step);
    continue;
  }
  advance(wait);
  s.cookies -= best.cost;
  if (best.kind === 'building') {
    s.buildings[best.id] += 1;
    if (firstBuilding[best.id] === undefined) firstBuilding[best.id] = t;
  } else {
    s.upgrades.push(best.u.id);
    boughtAt[best.u.id] ??= t; // first time (it's bought again after each ascension)
  }
}

// ── Report ──────────────────────────────────────────────────

console.log(`Player: clicks ${CLICK_RATE}/s for ${fmt(ACTIVE)}, then ${IDLE_CLICK_RATE}/s on average. Shaves whenever ready. Simulated ${fmt(HORIZON)}.\n`);

console.log('Progress');
console.log(checkpointLines.join('\n'));

console.log(`\nFirst ascended potato (1M earned): ${ascendAt < 0 ? 'never' : fmt(ascendAt)}`);
console.log(`Ascensions (${ascensions.length}): ${ascensions.join(', ')}`);

console.log('\nAscension shop after each ascension');
console.log(shopLines.join('\n'));

console.log('\nFirst of each building');
let prev = 0;
for (const b of BUILDINGS) {
  const at = firstBuilding[b.id];
  const ratio = at !== undefined && prev > 0 ? `  (×${(at / prev).toFixed(1)})` : '';
  console.log(`  ${b.name.padEnd(20)} ${at === undefined ? 'never' : fmt(at)}${ratio}`);
  if (at !== undefined) prev = at;
}

console.log('\nUpgrades bought by: 1 day / 1 week / 4 weeks (of total)   slow ones = waited over 30% of their unlock time');
for (const sec of UPGRADE_SECTIONS) {
  const list = UPGRADES.filter((u) => upgradeSection(u) === sec.id);
  const by = (lim: number) => list.filter((u) => boughtAt[u.id] !== undefined && boughtAt[u.id] <= lim).length;
  const slow = list
    .filter((u) => boughtAt[u.id] !== undefined && unlockedAt[u.id] > 600 && boughtAt[u.id] - unlockedAt[u.id] > 0.3 * unlockedAt[u.id])
    .map((u) => `${u.name} (unlock ${fmt(unlockedAt[u.id])}, bought ${fmt(boughtAt[u.id])})`);
  console.log(`  ${sec.title.padEnd(20)} ${String(by(DAY)).padStart(3)} / ${String(by(7 * DAY)).padStart(3)} / ${String(by(HORIZON)).padStart(3)}  of ${list.length}`);
  for (const line of slow) console.log(`      slow: ${line}`);
}

if (process.argv.includes('--upgrades')) {
  console.log('\nEvery upgrade: unlocked -> bought');
  for (const u of [...UPGRADES].sort((a, b) => (boughtAt[a.id] ?? 1e99) - (boughtAt[b.id] ?? 1e99))) {
    const un = unlockedAt[u.id];
    const bo = boughtAt[u.id];
    console.log(`  ${u.name.padEnd(28)} ${(un === undefined ? '-' : fmt(un)).padStart(8)} -> ${(bo === undefined ? '-' : fmt(bo)).padStart(8)}   ${num(u.cost)}`);
  }
}

console.log('\nAchievements by: 1 day / 1 week / 4 weeks (of total)');
for (const sec of ACHIEVEMENT_SECTIONS) {
  const list = ACHIEVEMENTS.filter((a) => achievementSection(a) === sec.id);
  const by = (lim: number) => list.filter((a) => achievedAt[a.id] !== undefined && achievedAt[a.id] <= lim).length;
  const missing = list.filter((a) => achievedAt[a.id] === undefined).map((a) => a.name);
  console.log(
    `  ${sec.title.padEnd(20)} ${String(by(DAY)).padStart(3)} / ${String(by(7 * DAY)).padStart(3)} / ${String(by(HORIZON)).padStart(3)}  of ${list.length}` +
      (missing.length ? `   missing: ${missing.join(', ')}` : ''),
  );
}
