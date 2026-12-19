import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, BUILDINGS, UPGRADES } from '../src/data';
import { MINUTE, ascend, ascendGain, ascendMult, autoRate, boostDuration, boostMultValue, buildingPower, checkAchievements, clickPower, cost, cps, globalMult, offlineLimit, shaveCooldown, statValue, upgradeCost } from '../src/game';
import {
  ACHIEVEMENT_SKILLS, ASCENDED_SKILLS, BRANCHES, OPEN_SKILLS, TREE_COST, ascendedLeft, buyAscended, choosesSide, effectText, halfOf, mainSide,
  nextCost, phasesBought, pointsLeft, sideBought, sidePhases, skillsCost, whyNotAscended, whyNotOpen, whyNotPoints, type Side,
} from '../src/skills';
import { fromSave, newState, type State } from '../src/state';

const skill = (id: string) => ASCENDED_SKILLS.find((k) => k.id === id)!;
const small = (id: string) => ACHIEVEMENT_SKILLS.find((k) => k.id === id)!;
const peeler = BUILDINGS[0];
/** A rich player with the ascended tree open. */
const rich = (): State => Object.assign(newState(0), { ascended: 1e9, ascensions: 1, account: { points: 210, skills: [], tree: true } });
const buyAll = (s: State, side: Side) => {
  for (let any = true; any; ) any = ASCENDED_SKILLS.filter((k) => k.side === side).map((k) => buyAscended(s, k)).some(Boolean);
};

describe('the trees', () => {
  it('have the planned size', () => {
    expect(ACHIEVEMENT_SKILLS).toHaveLength(40);
    for (const { id } of BRANCHES) expect(ACHIEVEMENT_SKILLS.filter((k) => k.branch === id).reduce((n, k) => n + k.costs[0], 0), id).toBe(36);
    expect(ASCENDED_SKILLS).toHaveLength(28);
    expect([sidePhases('clicks'), sidePhases('buildings'), sidePhases('middle')]).toEqual([46, 46, 40]);
    expect(ASCENDED_SKILLS.every((k) => k.costs.length >= 1 && k.costs.length <= 5)).toBe(true);
    const ids = [...ACHIEVEMENT_SKILLS, ...ASCENDED_SKILLS].map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cost exactly the points there are', () => {
    expect(ACHIEVEMENT_SKILLS.reduce((n, k) => n + k.costs[0], TREE_COST)).toBe(ACHIEVEMENTS.length);
  });

  it('keep every skill clear of the others, and near what it needs', () => {
    for (const list of [ACHIEVEMENT_SKILLS, ASCENDED_SKILLS]) {
      for (const a of list) {
        for (const b of list) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id} ${b.id}`).toBeGreaterThan(0.85);
        for (const need of a.needs) {
          const b = list.find((k) => k.id === need)!;
          expect(b, `${a.id} needs ${need}`).toBeDefined();
          expect(Math.hypot(a.x, a.y)).toBeGreaterThan(Math.hypot(b.x, b.y));
        }
      }
    }
  });

  it('get dearer, and say what every phase does', () => {
    for (const k of [...ACHIEVEMENT_SKILLS, ...ASCENDED_SKILLS]) {
      for (let i = 1; i < k.costs.length; i++) expect(k.costs[i], k.id).toBeGreaterThan(k.costs[i - 1]);
      const texts = k.costs.map((_, i) => effectText(k, i + 1));
      expect(new Set(texts).size, k.id).toBe(k.costs.length);
      for (const t of texts) expect(t).not.toMatch(/undefined|NaN|\d\.\d{5}/);
    }
  });
});

describe('achievement tree', () => {
  it('everything can be bought with all achievements, each after its neighbour', () => {
    const s = newState(0);
    s.account = { points: 210, skills: [], tree: false };
    expect(whyNotPoints(s, small('piggy-bank'))).toBe('needs');
    for (let any = true; any; ) {
      any = false;
      for (const k of ACHIEVEMENT_SKILLS) {
        if (whyNotPoints(s, k)) continue;
        s.account = { ...s.account, skills: [...s.account.skills, k.id] };
        any = true;
      }
    }
    expect(s.account.skills).toHaveLength(40);
    expect(pointsLeft(s.account)).toBe(TREE_COST);
    expect(whyNotOpen(s)).toBeNull();
    s.account = { ...s.account, tree: true };
    expect(pointsLeft(s.account)).toBe(0);
    expect(whyNotOpen(s)).toBe('done');
  });

  it('does nothing when signed out', () => {
    const s = newState(0);
    expect(whyNotPoints(s, small('pocket-change'))).toBe('signed-out');
    s.account = { points: 210, skills: ['pocket-change'], tree: false };
    expect(globalMult(s)).toBeCloseTo(1.01);
    s.account = null;
    expect(globalMult(s)).toBe(1);
  });

  it('needs enough points', () => {
    const s = newState(0);
    s.account = { points: 1, skills: [], tree: false };
    expect(whyNotPoints(s, small('pocket-change'))).toBe('price');
    expect(whyNotOpen(s)).toBe('price');
  });

  it('drops what cannot be in a saved account', () => {
    const load = (account: unknown) => fromSave(JSON.stringify({ account }), 0).account;
    expect(load({ points: 5, skills: ['coupon', 'nope'], tree: 1 })).toEqual({ points: 5, skills: ['coupon'], tree: false });
    for (const bad of [null, 'x', {}, { points: 'a', skills: [] }]) expect(load(bad)).toBeNull();
  });
});

describe('ascended tree', () => {
  it('leaves four skills open to everyone after the first ascension', () => {
    const s = newState(0);
    s.ascended = 100;
    expect(whyNotAscended(s, skill('harvest'))).toBe('price'); // never ascended
    s.ascensions = 1;
    for (const id of OPEN_SKILLS) expect(whyNotAscended(s, skill(id)), id).toBeNull();
    expect(buyAscended(s, skill('finger'))).toBe(true);
    expect(whyNotAscended(s, skill('autoclicker'))).toBe('signed-out');
    s.account = { points: 210, skills: [], tree: false };
    expect(whyNotAscended(s, skill('autoclicker'))).toBe('closed');
    s.account = { ...s.account, tree: true };
    expect(whyNotAscended(s, skill('autoclicker'))).toBeNull();
    expect(whyNotAscended(s, skill('heavy-hand'))).toBe('needs');
  });

  it('spends ascended potatoes without lowering their bonus', () => {
    const s = rich();
    s.ascended = 20;
    const [a, b] = skill('night-watch').costs;
    expect(buyAscended(s, skill('night-watch'))).toBe(true);
    expect(buyAscended(s, skill('night-watch'))).toBe(true);
    expect(ascendedLeft(s)).toBe(20 - a - b);
    expect(ascendMult(s)).toBeCloseTo(1.2);
    expect(buyAscended(s, skill('night-watch'))).toBe(false); // too dear
    expect(s.skills).toEqual({ 'night-watch': 2 });
  });

  it('fills one side and half of the other', () => {
    for (const [main, other] of [['clicks', 'buildings'], ['buildings', 'clicks']] as [Side, Side][]) {
      const s = rich();
      buyAll(s, 'middle');
      // up to half on both sides
      for (const side of [main, other]) {
        while (sideBought(s, side) < halfOf(side)) expect(ASCENDED_SKILLS.some((k) => k.side === side && buyAscended(s, k))).toBe(true);
      }
      expect(mainSide(s)).toBeNull();
      const next = ASCENDED_SKILLS.find((k) => k.side === main && !whyNotAscended(s, k))!;
      expect(choosesSide(s, next)).toBe(true);
      buyAscended(s, next); // number 24
      expect(mainSide(s)).toBe(main);
      expect(choosesSide(s, next)).toBe(false);
      buyAll(s, other);
      expect(sideBought(s, other)).toBe(23);
      const stuck = ASCENDED_SKILLS.filter((k) => k.side === other && nextCost(s, k) !== null).map((k) => whyNotAscended(s, k));
      expect(stuck.every((why) => why === 'half' || why === 'needs')).toBe(true);
      buyAll(s, main);
      expect(sideBought(s, main)).toBe(46);
      expect(phasesBought(s)).toBe(46 + 23 + 40);
      expect(statValue(s, 'shop')).toBe(109);
      checkAchievements(s);
      expect(ACHIEVEMENTS.filter((a) => a.kind === 'shop').every((a) => s.achievements.includes(a.id))).toBe(true);
      expect(s.ascended_spent).toBe(skillsCost(s.skills));
    }
  });

  it('gives every ascended potato back when ascending, if asked', () => {
    const s = rich();
    buyAll(s, 'clicks');
    buyAll(s, 'middle');
    s.run_earned = 1e6;
    const keep = structuredClone(s);
    ascend(keep);
    expect(keep.skills).toEqual(s.skills);
    expect(keep.ascended_spent).toBe(s.ascended_spent);
    ascend(s, true);
    expect(phasesBought(s)).toBe(0);
    expect(ascendedLeft(s)).toBe(1e9 + 1);
    expect(s.cookies).toBe(0);
    expect(s.account!.tree).toBe(true);
  });

  it('Head Start counts for neither ascending nor the leaderboard', () => {
    const s = rich();
    s.skills = { 'night-watch': 1, 'head-start': 5 };
    s.run_earned = s.earned = 1e6;
    ascend(s);
    expect(s.cookies).toBe(5e7);
    expect(s.run_earned).toBe(0);
    expect(s.earned).toBe(1e6);
    expect(ascendGain(s)).toBe(0);
  });
});

describe('what skills do', () => {
  const withSkills = (skills: Record<string, number>) => Object.assign(newState(0), { skills });

  it('production, clicks and prices', () => {
    const s = withSkills({ harvest: 5 });
    s.buildings.minesweeper = 100;
    expect(cps(s)).toBeCloseTo(110);
    expect(clickPower(withSkills({ finger: 5 }))).toBeCloseTo(1.3);
    expect(cost(withSkills({ bulk: 1 }), BUILDINGS[2])).toBe(1045); // 5% off 1100
    expect(cost(withSkills({ bulk: 2 }), BUILDINGS[2])).toBe(993);
    expect(upgradeCost(withSkills({ 'bargain-hunter': 1 }), UPGRADES.find((u) => u.cost === 100)!)).toBe(96);
    expect(clickPower(withSkills({ 'hot-streak': 2 }), { hot: true })).toBeCloseTo(1.3);
    expect(clickPower(withSkills({ 'shaving-frenzy': 1 }), { boosted: true })).toBeCloseTo(1.2);
    expect(clickPower(withSkills({ 'shaving-frenzy': 1, 'hot-streak': 1 }))).toBe(1);
    const many = withSkills({ 'peeler-pals': 5, 'neat-rows': 5 });
    many.buildings.click = 100;
    expect(clickPower(many)).toBeCloseTo(1.25);
    expect(buildingPower(many, peeler)).toBeCloseTo(1.08);
  });

  it('nothing is ever free', () => {
    const s = withSkills(Object.fromEntries(ASCENDED_SKILLS.map((k) => [k.id, k.costs.length])));
    s.account = { points: 210, skills: ACHIEVEMENT_SKILLS.map((k) => k.id), tree: true };
    for (const b of BUILDINGS) expect(cost(s, b)).toBeGreaterThanOrEqual(1);
    for (const u of UPGRADES) expect(upgradeCost(s, u)).toBeGreaterThanOrEqual(1);
  });

  it('the skin still takes a while to grow back with everything bought', () => {
    const s = withSkills({});
    s.upgrades = UPGRADES.map((u) => u.id);
    s.account = { points: 210, skills: ACHIEVEMENT_SKILLS.map((k) => k.id), tree: true };
    expect(shaveCooldown(s, 0)).toBeGreaterThan(30_000);
  });

  it('boosts, offline time and the ascended bonus', () => {
    const base = newState(0);
    expect(offlineLimit(withSkills({ 'night-watch': 1 })) - offlineLimit(base)).toBe(180 * MINUTE);
    expect(boostDuration(withSkills({ 'lasting-glow': 2 }), 0) - boostDuration(base, 0)).toBe(20_000);
    expect(boostMultValue(withSkills({ 'holy-peel': 5 })) - boostMultValue(base)).toBeCloseTo(1);
    expect(ascendMult(Object.assign(withSkills({ 'bright-halo': 5 }), { ascended: 100 }))).toBeCloseTo(2.2);
  });

  it('the Autoclicker clicks up to 5 times a second, with no click stats', () => {
    expect(autoRate(newState(0))).toBe(0);
    const s = withSkills({ autoclicker: 5 });
    expect(autoRate(s)).toBeCloseTo(5);
    expect(autoRate({ ...s, skills: { autoclicker: 5, 'precise-robot': 5 } })).toBeCloseTo(10);
    expect([s.clicks, s.click_earned, s.best_speed]).toEqual([0, 0, 0]);
  });
});

describe('saves', () => {
  it('gives back everything spent in the old ascension shop, once', () => {
    const old = { ascended: 900, ascensions: 4, ascended_spent: 333, shop: { harvest: 12, 'night-watch': 3 }, upgrades: ['tapper1', 'offline1'] };
    const s = fromSave(JSON.stringify(old), 5);
    expect([s.refunded, s.ascended_spent, ascendedLeft(s)]).toEqual([333, 0, 900]);
    expect(s.skills).toEqual({});
    expect(s.upgrades).toEqual(['tapper1']);
    s.refunded = 0;
    buyAscended(s, skill('harvest'));
    const again = fromSave(JSON.stringify(s), 5);
    expect([again.refunded, again.ascended_spent]).toEqual([0, 5]);
    expect(again.skills).toEqual({ harvest: 1 });
    expect('shop' in again).toBe(false);
  });

  it('keeps only skills and phases that exist', () => {
    const s = fromSave(JSON.stringify({ skills: { harvest: 99, gone: 2, finger: -1, bulk: 1.5, autoclicker: '2' } }), 5);
    expect(s.skills).toEqual({ harvest: 5, autoclicker: 2 });
  });
});

