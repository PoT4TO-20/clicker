// Plays the game automatically with the real rules, to check the pacing.
// Run: npm run sim
//
// The player clicks CLICK_RATE times a second for the first ACTIVE seconds,
// then leaves the game running. Shaving is counted as its average uplift
// (the boost is on for duration / (duration + cooldown) of the time).
// It ascends when that at least doubles its ascended potatoes (and gives 10 or more).
// After each ascension it buys in the ascended skill tree whatever speeds it up most for
// the price, with a tenth of its ascended potatoes for skills that have no value here
// (the simulation never closes the game, so offline time has none).
// Each step it buys whatever unlocked thing has the lowest
// "time to afford + time to pay itself back".
//
// Options:
//   --no-skills         never buys skills
//   --signed-out        only the four open skills
//   --main=clicks       which side of the ascended tree is filled first (default: buildings)
//   --style=clicks      a player who keeps clicking: 8/s at first, 3/s on average after that
//   --swaps             also what each sacrifice does to a player who clicks / leaves the farm alone
//   --brief             only the pacing, not the lists of upgrades and achievements

import { ACHIEVEMENTS, ACHIEVEMENT_SECTIONS, BUILDINGS, UPGRADES, UPGRADE_SECTIONS, achievementSection, upgradeSection, type Upgrade } from '../src/data';
import {
  ACHIEVEMENT_SKILLS,
  ASCENDED_SKILLS,
  OPEN_SKILLS,
  ascendedLeft,
  buyAscended,
  nextCost,
  phaseOf,
  phasesBought,
  sideBought,
  sideFull,
  sideLimit,
  sidePhases,
  skillTotals,
  whyNotAscended,
  whyNotOpen,
  whyNotPoints,
} from '../src/skills';
import {
  ascend,
  ascendGain,
  autoRate,
  boostDuration,
  boostMultValue,
  buildingRate,
  checkAchievements,
  clickPower,
  cost,
  cps,
  isUnlocked,
  shaveCooldown,
  upgradeCost,
  shopLooks,
} from '../src/game';
import { newState, type State } from '../src/state';

const has = (option: string) => process.argv.includes(option);
const CLICKER = has('--style=clicks');
const MAIN = has('--main=clicks') ? 'clicks' : 'buildings';
const CLICK_RATE = CLICKER ? 8 : 4;
const IDLE_CLICK_RATE = CLICKER ? 3 : 0.2; // short visits after the first session, on average
const HOT = CLICKER ? 0.7 : 0.3; // share of the clicks made while the circle is hot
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

function clickIncome(s: State, t: number): number {
  const rate = t < ACTIVE ? CLICK_RATE : IDLE_CLICK_RATE;
  return rate * (HOT * clickPower(s, { hot: true }) + (1 - HOT) * clickPower(s));
}
function income(s: State, t: number): number {
  const avg = boostAvg(s);
  // clicks and the Autoclicker can be worth more during a boost
  const on = (avg - 1) / (boostMultValue(s) - 1);
  const frenzy = 1 + (on * boostMultValue(s) * skillTotals(s).frenzy) / avg;
  return (cps(s) + (clickIncome(s, t) + autoRate(s)) * frenzy) * avg;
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
  s.click_earned += clickIncome(s, t) * dt * boostAvg(s);
  boostsF += dt / boostPeriod(s);
  s.boosts = Math.floor(boostsF);
  t += dt;
  if (ascendAt < 0 && s.run_earned >= 1e6) ascendAt = t;
}

function gainOf(p: Pick): number {
  const before = income(s, t);
  const after: State =
    p.kind === 'building'
      ? { ...s, buildings: { ...s.buildings, [p.id]: s.buildings[p.id] + 1 } }
      : { ...s, upgrades: [...s.upgrades, p.u.id] };
  let gain = income(after, t) - before;
  if (p.kind === 'building') return Math.max(gain, 1e-12);
  if (p.u.effect.type === 'shave' && p.u.effect.stat === 'stages') gain += before * 0.005; // less clicking, small value
  return Math.max(gain, 1e-12);
}

/** How much faster a farm like `ref` gets with these skills: 0.1 is about 10%. */
function speed(ref: State, skills: State['skills'], account: State['account']): number {
  const next = { ...ref, skills, account };
  const { prices, upgrade_prices } = skillTotals(next);
  // about 70% is spent on buildings, 30% on upgrades
  return Math.log(income(next, t)) - 0.7 * Math.log(prices) - 0.3 * Math.log(upgrade_prices);
}

/** Achievement tree: whatever is worth most for its points, again and again. */
function spendPoints(ref: State): void {
  for (;;) {
    const now = speed(ref, s.skills, s.account);
    const open = ACHIEVEMENT_SKILLS.filter((k) => !whyNotPoints(s, k)).map((k) => {
      const skills = [...s.account!.skills, k.id];
      return { skills, worth: (speed(ref, s.skills, { ...s.account!, skills }) - now + 1e-4) / k.costs[0] };
    });
    if (!open.length) return;
    s.account = { ...s.account!, skills: open.sort((a, b) => b.worth - a.worth)[0].skills };
  }
}

function spendAscended(ref: State): void {
  let spare = ascendedLeft(s) / 10;
  for (;;) {
    const now = speed(ref, s.skills, s.account);
    const open = ASCENDED_SKILLS.filter((k) => !whyNotAscended(s, k) && (k.side === 'middle' || k.side === MAIN || sideFull(s, MAIN))).map((k) => {
      const gain = speed(ref, { ...s.skills, [k.id]: phaseOf(s, k) + 1 }, s.account) - now;
      return { k, gain, worth: gain / nextCost(s, k)! };
    });
    const useful = open.filter((x) => x.gain > 1e-9).sort((a, b) => b.worth - a.worth);
    const others = open.filter((x) => x.gain <= 1e-9 && nextCost(s, x.k)! <= spare);
    if (others.length) {
      spare -= nextCost(s, others[0].k)!;
      buyAscended(s, others[0].k);
    } else if (useful.length) buyAscended(s, useful[0].k);
    else return;
  }
}

/** What a farm earns with 8 hot clicks a second, and left alone; in potatoes its buildings make without skills of a side. */
const ratio = (x: number) => x.toFixed(2);
function compare(farm: State): string {
  const full = (side: string) => Object.fromEntries(ASCENDED_SKILLS.filter((k) => k.effect !== 'sacrifice' && (k.side === side || k.side === 'middle')).map((k) => [k.id, k.costs.length]));
  const [c, b] = ['clicks', 'buildings'].map((side) => ({ ...farm, skills: full(side), switched: [] as string[] }));
  const clicks = (x: State) => 8 * clickPower(x, { hot: true });
  // with boosts, on average
  const boosted = (x: State, active: boolean) => {
    const avg = boostAvg(x);
    const on = ((avg - 1) / (boostMultValue(x) - 1)) * boostMultValue(x);
    return cps(x) * avg + ((active ? clicks(x) : 0) + autoRate(x)) * (avg + on * skillTotals(x).frenzy);
  };
  const mine = { ...farm, switched: [] as string[] };
  // the first skill of a side, for someone who plays that way
  const none = { ...farm, skills: { finger: 1, bulk: 1 } as State['skills'], switched: [] as string[] };
  const first = (id: string, active: boolean) => ratio(boosted({ ...none, skills: { ...none.skills, [id]: 1 } }, active) / boosted(none, active));
  const firsts = `first skill: Clicks active ${first('autoclicker', true)} idle ${first('autoclicker', false)}, Buildings active ${first('strong-foundations', true)} idle ${first('strong-foundations', false)}`;
  const on = (x: State, id: string) => ({ ...x, skills: { ...x.skills, [id]: 1 }, switched: [id] });
  const swaps = (x: State, ids: string[]) => ids.map((id) => `${id} ${ratio(boosted(on(x, id), true) / boosted(x, true))}/${ratio(boosted(on(x, id), false) / boosted(x, false))}`).join(' ');
  return `  now: clicks ${ratio(clicks(mine) / cps(mine))} auto ${ratio(autoRate(mine) / cps(mine))} | Clicks full: clicks ${ratio(clicks(c) / cps(c))} auto ${ratio(autoRate(c) / cps(c))} | Clicks/Buildings player: active ${ratio(boosted(c, true) / boosted(b, true))} idle ${ratio(boosted(c, false) / boosted(b, false))}\n      ${firsts}${has('--swaps') ? `\n      active/idle: ${swaps(c, ['neglected-farm', 'all-or-nothing', 'unplugged-robot'])} ${swaps(b, ['hands-off', 'quiet-fields'])}` : ''}`;
}

const SKILLS = !has('--no-skills');
const SIGNED_IN = SKILLS && !has('--signed-out');
const fullAt: Record<string, string> = {};

while (t < HORIZON) {
  const gain = ascendGain(s);
  if (gain >= 10 && gain >= s.ascended) {
    ascensions.push(`${fmt(t)} (+${gain}, total ${s.ascended + gain})`);
    const ref = { ...s, buildings: { ...s.buildings }, upgrades: [...s.upgrades] };
    const compared = compare(ref);
    ascend(s);
    if (SIGNED_IN && !s.account!.tree) {
      s.account = { ...s.account!, skills: [] }; // taken back, to open the ascended tree
      if (!whyNotOpen(s)) s.account = { ...s.account!, tree: true };
      spendPoints(ref);
    }
    if (SKILLS) spendAscended(ref);
    s.cookies = skillTotals(s).head;
    for (const side of ['clicks', 'buildings', 'middle'] as const) {
      if (sideBought(s, side) === sideLimit(s, side)) fullAt[side] ??= `${fmt(t)} with ${num(s.ascended)} ascended potatoes`;
    }
    const sides = (['clicks', 'buildings', 'middle'] as const).map((x) => `${x} ${sideBought(s, x)}/${sideLimit(s, x)}`).join(', ');
    shopLines.push(`  ${fmt(t).padEnd(8)} ${sides}   achievement skills ${s.account?.skills.length ?? 0}   left ✨ ${num(ascendedLeft(s))}\n  ${compared}`);
    continue;
  }
  const fresh = checkAchievements(s);
  for (const a of fresh) achievedAt[a.id] = t;
  if (SIGNED_IN && fresh.length) {
    s.account = { points: s.achievements.length, skills: s.account?.skills ?? [], tree: s.account?.tree ?? false };
    spendPoints(s);
  }
  for (const u of UPGRADES) if (unlockedAt[u.id] === undefined && isUnlocked(s, u)) unlockedAt[u.id] = t;

  const picks: Pick[] = [];
  const looks = shopLooks(s);
  BUILDINGS.forEach((b, i) => {
    if (looks[i] === 'unlocked') picks.push({ kind: 'building', id: b.id, cost: cost(s, b) });
  });
  for (const u of UPGRADES) {
    if (!s.upgrades.includes(u.id) && isUnlocked(s, u)) picks.push({ kind: 'upgrade', u, cost: upgradeCost(s, u) });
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

console.log(`Player: clicks ${CLICK_RATE}/s for ${fmt(ACTIVE)}, then ${IDLE_CLICK_RATE}/s on average. Shaves whenever ready. Simulated ${fmt(HORIZON)}.${SKILLS ? ` Main side: ${MAIN}${SIGNED_IN ? '' : ', signed out'}.` : ' No skills.'}\n`);

console.log('Progress');
console.log(checkpointLines.join('\n'));

console.log(`\nFirst ascended potato (1M earned): ${ascendAt < 0 ? 'never' : fmt(ascendAt)}`);
console.log(`Ascensions (${ascensions.length}): ${ascensions.join(', ')}`);

console.log('\nSkills after each ascension');
console.log(shopLines.join('\n'));
console.log(`Full: ${Object.entries(fullAt).map(([side, at]) => `${side} ${at}`).join(', ') || 'none'}. Phases bought: ${phasesBought(s)}. Best at once: ${OPEN_SKILLS.length} open skills, ${ASCENDED_SKILLS.length} in all`);
console.log(`Skills at the end: ${JSON.stringify(s.skills)}`);

if (has('--brief')) process.exit();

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
