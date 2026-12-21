import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, BUILDINGS, UPGRADES } from '../src/data';
import { MINUTE, applyOffline, ascend, ascendGain, ascendMult, autoRate, boostDuration, boostMultValue, buildingPower, buildingRate, checkAchievements, clickPower, cost, cps, globalMult, offlineCps, offlineLimit, shaveCooldown, statValue, upgradeCost } from '../src/game';
import {
  ACHIEVEMENT_SKILLS, ASCENDED_SKILLS, BRANCHES, CLICKS_SHARE, OPEN_SKILLS, ROBOT_SHARE, SACRIFICES, TREE_COST, ascendedLeft, buyAscended, choosesSide, effectText, isOn,
  nextCost, phasesBought, pointsLeft, mainSide, sideBought, sideFull, sideLimit, sideOpen, sidePower, SECOND_SIDE, sidePhases, skillsCost, switchSacrifice, whyNotAscended, whyNotOpen, whyNotPoints, type Side,
} from '../src/skills';
import { TREE_VERSION, fromSave, newState, renewTree, type State } from '../src/state';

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
    expect(ASCENDED_SKILLS).toHaveLength(34);
    expect(SACRIFICES.map((k) => k.side).sort()).toEqual(['buildings', 'buildings', 'buildings', 'clicks', 'clicks', 'clicks']);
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

  it('one side at a time: the other opens when the first is full, and stays open', () => {
    for (const [first, other] of [['clicks', 'buildings'], ['buildings', 'clicks']] as [Side, Side][]) {
      const s = rich();
      buyAll(s, 'middle');
      const start = (side: Side) => ASCENDED_SKILLS.find((k) => k.side === side)!;
      expect([sideOpen(s, first), sideOpen(s, other), choosesSide(s, start(first)), choosesSide(s, start(other))]).toEqual([true, true, true, true]);
      expect(choosesSide(s, skill('harvest'))).toBe(false);
      for (let n = 1; n <= 46; n++) {
        const next = ASCENDED_SKILLS.find((k) => k.side === first && k.effect !== 'sacrifice' && !whyNotAscended(s, k))!;
        expect(buyAscended(s, next)).toBe(true);
        expect(choosesSide(s, next)).toBe(false);
        expect(sideBought(s, first)).toBe(n);
        expect(sideOpen(s, first)).toBe(true);
        expect(skillsCost(s.skills)).toBe(s.ascended_spent);
        expect(whyNotAscended(s, start(other)), `${first} ${n}`).toBe(n < 46 ? 'locked' : null);
      }
      expect(sideFull(s, first)).toBe(true);
      const spent = s.ascended_spent;
      expect(buyAscended(s, start(other))).toBe(true);
      expect(s.ascended_spent - spent).toBe(start(other).costs[0] * SECOND_SIDE);
      expect(skillsCost(s.skills)).toBe(s.ascended_spent); // also after a reload
      // the first side's sacrifices can still be bought
      for (const k of SACRIFICES.filter((x) => x.side === first)) expect(whyNotAscended(s, k)).toBeNull();
      buyAll(s, other);
      buyAll(s, first);
      expect([sideBought(s, first), sideBought(s, other)]).toEqual([46, 23]);
      for (const k of ASCENDED_SKILLS.filter((x) => x.side === other && x.effect !== 'sacrifice' && s.skills[x.id] !== x.costs.length)) expect(whyNotAscended(s, k)).toBe('half');
      expect(mainSide(s)).toBe(first);
      expect(phasesBought(s)).toBe(46 + 23 + 40 + 6);
      expect(statValue(s, 'shop')).toBe(115);
      checkAchievements(s);
      expect(ACHIEVEMENTS.filter((x) => x.kind === 'shop').every((x) => s.achievements.includes(x.id))).toBe(true);
      expect(s.ascended_spent).toBe(skillsCost(s.skills));
    }
  });

  it('sacrifices don’t count for a side, and need a skill of it', () => {
    const s = rich();
    expect(whyNotAscended(s, skill('neglected-farm'))).toBe('needs');
    buyAll(s, 'clicks'); // nothing: it needs the middle
    expect(sideBought(s, 'clicks')).toBe(0);
    buyAscended(s, skill('finger'));
    buyAll(s, 'clicks');
    expect(sideBought(s, 'clicks')).toBe(46);
    expect(phasesBought(s)).toBe(1 + 46 + 3);
  });

  it('a sacrifice bought at an older, higher price gives the difference back', () => {
    const s = rich();
    buyAscended(s, skill('finger'));
    buyAll(s, 'clicks');
    const spent = s.ascended_spent;
    const back = fromSave(JSON.stringify({ ...s, ascended_spent: spent + 1800 }), Date.now());
    expect(back.ascended_spent).toBe(spent);
    expect(back.skills).toEqual(s.skills);
  });

  it('gives every ascended potato back when ascending, if asked', () => {
    const s = rich();
    buyAll(s, 'middle');
    buyAll(s, 'clicks');
    switchSacrifice(s, skill('neglected-farm'));
    s.run_earned = 1e6;
    const keep = structuredClone(s);
    ascend(keep);
    expect(keep.skills).toEqual(s.skills);
    expect(keep.switched).toEqual(['neglected-farm']);
    expect(keep.ascended_spent).toBe(s.ascended_spent);
    ascend(s, true);
    expect(phasesBought(s)).toBe(0);
    expect(s.switched).toEqual([]);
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
    expect(clickPower(withSkills({ finger: 5 }))).toBeCloseTo(1.4);
    expect(cost(withSkills({ bulk: 1 }), BUILDINGS[2])).toBe(1045); // 5% off 1100
    expect(cost(withSkills({ bulk: 2 }), BUILDINGS[2])).toBe(993);
    expect(upgradeCost(withSkills({ 'bargain-hunter': 1 }), UPGRADES.find((u) => u.cost === 100)!)).toBe(96);
    // clicks also get what choosing Clicks gives
    const own = (skills: Record<string, number>, moment = {}) => clickPower(withSkills(skills), moment) / sidePower(withSkills(skills)).clicks;
    expect(own({ 'hot-streak': 2 }, { hot: true })).toBeCloseTo(1.3);
    expect(own({ 'shaving-frenzy': 1 }, { boosted: true })).toBeCloseTo(1.3);
    expect(own({ 'shaving-frenzy': 1, 'hot-streak': 1 })).toBeCloseTo(1);
    const many = withSkills({ 'peeler-pals': 5, 'neat-rows': 5 });
    many.buildings.click = 60;
    many.buildings.tetris = 40;
    // Farm Power: the whole click, its share of potatoes per second too, for every building of any type
    const without = CLICKS_SHARE * (cps(many) / sidePower(many).buildings) + 1;
    expect(clickPower(many) / sidePower(many).clicks / without).toBeCloseTo(1.01, 6);
    expect(buildingPower(many, peeler)).toBeCloseTo(1.05);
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
    // of the potatoes per second in a click it gets only a part
    const shared = { ...withSkills({ autoclicker: 1, 'river-of-clicks': 3 }), buildings: { ...s.buildings, multiverse: 10 } };
    const perSecond = cps(shared) / sidePower(shared).buildings; // before the cut
    expect((autoRate(shared) - 1) / perSecond).toBeCloseTo(ROBOT_SHARE * 3 * skill('river-of-clicks').value);
    expect([s.clicks, s.click_earned, s.best_speed]).toEqual([0, 0, 0]);
  });
});

describe('the chosen side', () => {
  const phasesOf = (side: Side, n: number): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const k of ASCENDED_SKILLS.filter((x) => x.side === side && x.effect !== 'sacrifice')) {
      const m = Math.min(n, k.costs.length);
      if (m) out[k.id] = m;
      n -= m;
    }
    return out;
  };
  const farm = (skills: Record<string, number>): State => {
    const s = Object.assign(newState(0), { skills });
    s.buildings.minesweeper = 1000;
    return s;
  };

  it('earns more with every phase, and the other less', () => {
    expect(sidePower(farm({ harvest: 5, finger: 5 }))).toEqual({ clicks: 1, buildings: 1, share: 0 });
    for (const [side, other] of [['clicks', 'buildings'], ['buildings', 'clicks']] as const) {
      for (const [n, up, down] of [[1, 5 / 3, 0.75], [23, 2.319, 0.505], [46, 3, 0.25]]) {
        const power = sidePower(farm(phasesOf(side, n)));
        expect(power[side], `${side} ${n}`).toBeCloseTo(up);
        expect(power[other], `${other} ${n}`).toBeCloseTo(down);
        expect(power.share).toBe(side === 'clicks' ? CLICKS_SHARE : 0);
      }
      // only sacrifices of it don't choose a side
      expect(mainSide(farm({ [SACRIFICES.find((k) => k.side === side)!.id]: 1 }))).toBeNull();
    }
  });

  it('changes buildings and own clicks, also while closed, but not the Autoclicker', () => {
    const none = farm({});
    const one = farm({ 'strong-foundations': 1 });
    expect(cps(one) / cps(none)).toBeCloseTo(1.04 * (5 / 3));
    expect(buildingRate(one, BUILDINGS[1]) * 1000).toBeCloseTo(cps(one));
    expect(offlineCps(one)).toBeCloseTo(cps(one));
    expect(clickPower(one)).toBeCloseTo(0.75);
    const clicks = farm({ 'heavy-hand': 1 });
    expect(cps(clicks) / cps(none)).toBeCloseTo(0.75);
    expect(offlineCps(clicks) / offlineCps(none)).toBeCloseTo(0.75);
    // the share is of what the buildings would make without the cut
    expect(clickPower(clicks)).toBeCloseTo((1 + CLICKS_SHARE * cps(none)) * 1.1 * (5 / 3));
    expect(autoRate(farm({ autoclicker: 1 }))).toBeCloseTo(1);
    // with a sacrifice: both
    expect(cps({ ...farm({ ...phasesOf('clicks', 46), 'neglected-farm': 1 }), switched: ['neglected-farm'] }) / cps(none)).toBeCloseTo(0.175);
  });

  it('keeps its buff and the cut while half of the other is filled', () => {
    const s = farm({ ...phasesOf('clicks', 46), ...phasesOf('buildings', 23) });
    expect(sidePower(s)).toEqual(sidePower(farm(phasesOf('clicks', 46))));
    expect([sideLimit(s, 'clicks'), sideLimit(s, 'buildings'), sideLimit(farm({}), 'buildings')]).toEqual([46, 23, 46]);
    // a save with more than half loses the outermost phases
    const full = (side: Side) => Object.fromEntries(ASCENDED_SKILLS.filter((k) => k.side === side && k.effect !== 'sacrifice').map((k) => [k.id, k.costs.length]));
    const loaded = fromSave(JSON.stringify({ tree_version: TREE_VERSION, skills: { ...full('buildings'), ...phasesOf('clicks', 30), 'hands-off': 1 } }), 0);
    expect([sideBought(loaded, 'buildings'), sideBought(loaded, 'clicks'), loaded.skills['hands-off']]).toEqual([46, 23, 1]);
    expect(loaded.ascended_spent).toBe(skillsCost(loaded.skills));
    expect(sideBought(fromSave(JSON.stringify(loaded), 0), 'clicks')).toBe(23);
    // taken back: nothing left of it
    loaded.run_earned = 1e6;
    ascend(loaded, true);
    expect(sidePower(loaded)).toEqual({ clicks: 1, buildings: 1, share: 0 });
  });

  it('never makes its own player poorer', () => {
    // 8 hot clicks a second on a young farm
    const active = (s: State) => cps(s) + 8 * clickPower(s, { hot: true });
    expect(active(farm({ autoclicker: 1 }))).toBeGreaterThan(active(farm({})));
  });
});

describe('sacrifices', () => {
  const full = (ids: string[], on = ids): State => {
    const s = Object.assign(newState(0), { skills: { autoclicker: 5, 'golden-share': 5, 'hot-streak': 5, ...Object.fromEntries(ids.map((id) => [id, 1])) }, switched: on });
    s.buildings.minesweeper = 1000;
    return s;
  };
  const base = full([]);

  it('do nothing until they are on', () => {
    const off = full(SACRIFICES.map((k) => k.id), []);
    for (const f of [cps, autoRate, (s: State) => clickPower(s), (s: State) => clickPower(s, { hot: true }), (s: State) => boostDuration(s, 0.5)]) expect(f(off)).toBe(f(base));
    expect(isOn(off, skill('hands-off'))).toBe(false);
    switchSacrifice(off, skill('hands-off'));
    expect(off.switched).toEqual(['hands-off']);
    switchSacrifice(off, skill('hands-off'));
    expect(off.switched).toEqual([]);
    const none = full([]);
    switchSacrifice(none, skill('hands-off')); // not bought
    expect(none.switched).toEqual([]);
    // only owning it makes it count
    expect(cps({ ...none, switched: ['hands-off'] })).toBe(cps(base));
  });

  it('give what they say and take what they say', () => {
    const ratio = (ids: string[], f: (s: State) => number) => f(full(ids)) / f(base);
    const hot = (s: State) => clickPower(s, { hot: true });
    const cold = (s: State) => clickPower(s);
    expect(ratio(['neglected-farm'], cold)).toBeCloseTo(2); // although the buildings earn less
    expect(ratio(['neglected-farm'], cps)).toBeCloseTo(0.7);
    expect(ratio(['neglected-farm'], autoRate)).toBeCloseTo(1);
    expect(ratio(['all-or-nothing'], hot)).toBeCloseTo(2.5 / 1.75);
    expect(ratio(['all-or-nothing'], cold)).toBeCloseTo(0.75);
    expect(ratio(['unplugged-robot'], cold)).toBeCloseTo(1.5);
    expect(autoRate(full(['unplugged-robot']))).toBe(0);
    expect(ratio(['hands-off'], cps)).toBeCloseTo(1.4);
    expect(ratio(['hands-off'], hot)).toBeCloseTo(0.2);
    expect(ratio(['quiet-fields'], cps)).toBeCloseTo(1.25);
    expect(ratio(['quiet-fields'], (s) => boostDuration(s, 0.3))).toBeCloseTo(0.5);
    expect(ratio(['night-shift'], cps)).toBeCloseTo(0.85);
    expect(ratio(['neglected-farm', 'unplugged-robot'], cold)).toBeCloseTo(3);
  });

  it('count while the game is closed', () => {
    const gained = (ids: string[]) => applyOffline(full(ids), 10 * MINUTE).gained;
    expect(gained([])).toBeCloseTo(cps(base) * 600);
    expect(gained(['neglected-farm']) / gained([])).toBeCloseTo(0.7);
    expect(gained(['night-shift']) / gained([])).toBeCloseTo(1.5);
  });

  it('stay switched in the save, only if bought', () => {
    const load = (x: object) => fromSave(JSON.stringify({ tree_version: TREE_VERSION, ...x }), 0).switched;
    const s = full(['hands-off', 'night-shift'], ['night-shift']);
    expect(fromSave(JSON.stringify(s), 0).switched).toEqual(['night-shift']);
    expect(load({ skills: { 'hands-off': 1 }, switched: ['hands-off', 'night-shift', 'harvest', 'x'] })).toEqual(['hands-off']);
    expect(load({ skills: {}, switched: 'x' })).toEqual([]);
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

  it('gives everything back once when the tree changed, after the time away', () => {
    const old = { ascended: 900, ascensions: 4, ascended_spent: 321, skills: { 'night-watch': 2, 'heavy-hand': 2 }, account: { points: 40, skills: ['coupon'], tree: true } };
    const s = fromSave(JSON.stringify(old), 5);
    expect([s.refunded, s.ascended_spent, ascendedLeft(s)]).toEqual([0, 321, 579]);
    expect(offlineLimit(s) - offlineLimit({ ...s, skills: {} })).toBe(360 * MINUTE); // still the old skills
    // saved and loaded before it happened (a farm from the account): not lost
    const copy = fromSave(JSON.stringify(s), 5);
    renewTree(copy);
    expect([copy.refunded, copy.points_back]).toEqual([321, true]);
    expect(fromSave(JSON.stringify({ ...old, account: null }), 5).points_back).toBe(false);
    // from version 2 only the ascended potatoes come back
    const two = fromSave(JSON.stringify({ ...old, tree_version: 2 }), 5);
    renewTree(two);
    expect([two.refunded, two.points_back, two.account!.skills]).toEqual([321, false, ['coupon']]);
    expect(fromSave(JSON.stringify({ ...old, tree_version: TREE_VERSION }), 5).points_back).toBe(false);
    renewTree(s);
    expect([s.refunded, s.ascended_spent, ascendedLeft(s)]).toEqual([321, 0, 900]);
    expect(s.skills).toEqual({});
    expect(s.account).toEqual(old.account);
    s.refunded = 0;
    buyAscended(s, skill('harvest'));
    const again = fromSave(JSON.stringify(s), 5);
    renewTree(again);
    expect([again.refunded, again.ascended_spent, again.skills]).toEqual([0, 5, { harvest: 1 }]);
  });

  it('keeps only skills and phases that exist', () => {
    const s = fromSave(JSON.stringify({ skills: { harvest: 99, gone: 2, finger: -1, bulk: 1.5, autoclicker: '2' } }), 5);
    expect(s.skills).toEqual({ harvest: 5, autoclicker: 2 });
  });
});

