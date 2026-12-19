import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_SECTIONS,
  BUILDINGS,
  SHOP_ITEMS,
  UPGRADES,
  UPGRADE_SECTIONS,
  achievementSection,
  upgradeSection,
} from '../src/data';
import {
  MINUTE,
  applyOffline,
  ascend,
  ascendCost,
  ascendGain,
  ascendMult,
  ascendedBalance,
  boostDuration,
  boostMultValue,
  buildingPower,
  buyShopItem,
  buyUpgrade,
  canBuyShopItem,
  checkAchievements,
  clickPower,
  cost,
  cps,
  fmtBonus,
  fmtDuration,
  fmtNum,
  fmtRate,
  fmtTime,
  globalMult,
  isUnlocked,
  offlineLimit,
  shaveCooldown,
  shaveReady,
  shaveStages,
  regrowth,
  startBoost,
  shopCost,
  shopEffectText,
  shopLooks,
} from '../src/game';
import { fromSave, newState } from '../src/state';

const peeler = BUILDINGS.find((b) => b.id === 'click')!;
const patch = BUILDINGS.find((b) => b.id === 'minesweeper')!;
const upgrade = (id: string) => {
  const u = UPGRADES.find((u) => u.id === id);
  if (!u) throw new Error(`no upgrade ${id}`);
  return u;
};
const shopItem = (id: string) => SHOP_ITEMS.find((x) => x.id === id)!;

describe('content', () => {
  it('has the planned number of things in every section', () => {
    const perBuilding = new Set(BUILDINGS.map((b) => b.id));
    for (const sec of UPGRADE_SECTIONS) {
      const list = UPGRADES.filter((u) => upgradeSection(u) === sec.id);
      expect(list.length, sec.title).toBe(perBuilding.has(sec.id) ? 12 : sec.id === 'clicks' ? 15 : sec.id === 'synergy' ? 25 : 20);
    }
    for (const sec of ACHIEVEMENT_SECTIONS) {
      const list = ACHIEVEMENTS.filter((a) => achievementSection(a) === sec.id);
      expect(list.length, sec.title).toBe(10);
      for (let i = 1; i < 10; i++) expect(list[i].amount, list[i].id).toBeGreaterThan(list[i - 1].amount);
    }
    expect(BUILDINGS).toHaveLength(10);
    expect(UPGRADES).toHaveLength(200);
    expect(ACHIEVEMENTS).toHaveLength(210);
  });

  it('uses every id once', () => {
    for (const list of [BUILDINGS, SHOP_ITEMS, UPGRADES, ACHIEVEMENTS]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('puts everything in a known section', () => {
    const up = new Set(UPGRADE_SECTIONS.map((s) => s.id));
    for (const u of UPGRADES) expect(up.has(upgradeSection(u))).toBe(true);
    // every "for every … you own" upgrade is a synergy, and nothing else is
    for (const u of UPGRADES) expect(upgradeSection(u) === 'synergy', u.name).toBe(/for every .* you own/.test(u.desc));
    const ach = new Set(ACHIEVEMENT_SECTIONS.map((s) => s.id));
    for (const a of ACHIEVEMENTS) expect(ach.has(achievementSection(a))).toBe(true);
  });

  it('keeps the ids old saves use', () => {
    const upgradeIds = new Set(UPGRADES.map((u) => u.id));
    for (const line of ['tapper', 'cursorer', 'mine', 'tetris']) {
      for (let i = 1; i <= 6; i++) expect(upgradeIds.has(`${line}${i}`)).toBe(true);
    }
    expect(upgradeIds.has('cursorers')).toBe(true);
    const achIds = new Set(ACHIEVEMENTS.map((a) => a.id));
    for (const id of ['clicks1', 'clicks2', 'cps1', 'cps2', 'potato1', 'potato2']) expect(achIds.has(id)).toBe(true);
    for (const b of ['cursors', 'sweeper', 'tetris', 'faceit', 'basket']) {
      expect(achIds.has(`${b}1`)).toBe(true);
      expect(achIds.has(`${b}2`)).toBe(true);
    }
  });

  it('gets more expensive along each building line', () => {
    for (const b of BUILDINGS) {
      const line = UPGRADES.filter((u) => u.effect.type === 'building' && u.effect.target === b.id);
      expect(line).toHaveLength(12);
      for (let i = 1; i < line.length; i++) expect(line[i].cost).toBeGreaterThan(line[i - 1].cost);
    }
  });
});

describe('shop', () => {
  it('reveals buildings one by one, with two ??? teasers', () => {
    const s = newState(0);
    expect(shopLooks(s)).toEqual(['unlocked', 'mystery', 'mystery', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden']);
    s.run_earned = 100; // Potato Patch's price
    expect(shopLooks(s).slice(0, 5)).toEqual(['unlocked', 'unlocked', 'mystery', 'mystery', 'hidden']);
    s.run_earned = 0;
    s.buildings.tetris = 1; // owning one unlocks it (and everything before)
    expect(shopLooks(s).slice(0, 6)).toEqual(['unlocked', 'unlocked', 'unlocked', 'mystery', 'mystery', 'hidden']);
  });
});

describe('costs', () => {
  it('grows 15% per owned building, rounded up', () => {
    const s = newState(0);
    expect(cost(s, peeler)).toBe(15);
    s.buildings.click = 1;
    expect(cost(s, peeler)).toBe(18); // 17.25
    s.buildings.click = 5;
    expect(cost(s, peeler)).toBe(31); // 30.17
  });
});

describe('production', () => {
  it('multiplies building upgrades and the ascension bonus', () => {
    const s = newState(0);
    s.buildings.click = 10;
    expect(cps(s)).toBeCloseTo(1);
    s.upgrades.push('cursorer1'); // Sharp Peeler ×2
    expect(cps(s)).toBeCloseTo(2);
    s.ascended = 5; // +5%
    expect(cps(s)).toBeCloseTo(2.1);
  });

  it('Turbo Peelers adds 1% per click for every Peeler', () => {
    const s = newState(0);
    s.upgrades.push('cursorers');
    s.buildings.click = 50;
    expect(clickPower(s)).toBeCloseTo(1.5);
  });

  it('synergies boost the higher building for every lower one', () => {
    const s = newState(0);
    s.buildings.click = 30;
    s.upgrades.push('syn-click-minesweeper-1'); // Patches +1% per Peeler
    expect(buildingPower(s, patch)).toBeCloseTo(1.3);
    expect(buildingPower(s, peeler)).toBe(1);
  });

  it('late Tapper upgrades add a share of per-second to every click', () => {
    const s = newState(0);
    s.buildings.minesweeper = 100; // 100 per second
    expect(clickPower(s)).toBeCloseTo(1);
    s.upgrades.push('tapper7', 'tapper8'); // +1% each
    expect(clickPower(s)).toBeCloseTo(1 + 2);
  });

  it('global upgrades multiply clicks and buildings', () => {
    const s = newState(0);
    s.buildings.minesweeper = 1;
    s.upgrades.push('global1', 'global6'); // +2%, +5%
    expect(globalMult(s)).toBeCloseTo(1.02 * 1.05);
    expect(cps(s)).toBeCloseTo(1.02 * 1.05);
    expect(clickPower(s)).toBeCloseTo(1.02 * 1.05);
  });
});

describe('shaving', () => {
  it('waits for the cooldown and not during a boost', () => {
    const s = newState(0);
    s.shave_ready_at = 1000;
    expect(shaveReady(s, 999)).toBe(false);
    expect(shaveReady(s, 1000)).toBe(true);
    s.boost_until = 2000;
    expect(shaveReady(s, 1500)).toBe(false);
  });

  it('upgrades change stages, multiplier, length and cooldown', () => {
    const s = newState(0);
    expect(shaveStages(s)).toBe(6);
    expect(boostMultValue(s)).toBe(2);
    expect(boostDuration(s, 0)).toBe(MINUTE);
    expect(shaveCooldown(s, 0)).toBe(10 * MINUTE);
    s.upgrades.push('shave-stage1', 'shave-stage2', 'shave-stage3', 'shave-mult1', 'shave-mult2', 'shave-time1', 'shave-cool1');
    expect(shaveStages(s)).toBe(3);
    expect(boostMultValue(s)).toBe(3);
    expect(boostDuration(s, 0)).toBe(MINUTE + 15_000);
    expect(shaveCooldown(s, 0)).toBe(9 * MINUTE);
  });
});

describe('the skin growing back', () => {
  const boosted = (r: number, upgrades: string[] = []) => {
    const s = newState(0);
    s.upgrades.push(...upgrades);
    startBoost(s, 0, 0, r);
    return s;
  };

  it('a new player sees nothing', () => {
    expect(regrowth(newState(0), 1e12)).toBeNull();
  });

  it('shows the same timer whenever it is really back', () => {
    for (const r of [0, 0.5, 1]) {
      const s = boosted(r);
      expect(s).toMatchObject({ boosts: 1, shave_stage: 0, boost_until: MINUTE, shave_ready_at: (11 + 10 * r) * MINUTE });
      expect(regrowth(s, MINUTE - 1)).toBeNull(); // the boost
      expect(regrowth(s, MINUTE)).toEqual({ state: 'no', left: 1 });
      expect(regrowth(s, 3.5 * MINUTE)).toEqual({ state: 'no', left: 0.75 });
      expect(regrowth(s, 11 * MINUTE - 1)!.state).toBe('no');
      expect(regrowth(s, 11 * MINUTE)).toEqual({ state: 'maybe', left: 1 });
      expect(regrowth(s, 16 * MINUTE)).toEqual({ state: 'maybe', left: 0.5 });
      expect(regrowth(s, 21 * MINUTE - 1)!.state).toBe('maybe');
      expect(regrowth(s, 21 * MINUTE)).toEqual({ state: 'ready', left: 0 });
      expect(shaveReady(s, 11 * MINUTE - 1)).toBe(false); // red is never wrong
      expect(shaveReady(s, 21 * MINUTE)).toBe(true); // nor is ready
    }
  });

  it('cooldown upgrades move the whole window, but only for the next boost', () => {
    expect(boosted(0, ['shave-cool1', 'shave-cool2'])).toMatchObject({ regrow_from: 9 * MINUTE, regrow_by: 19 * MINUTE });
    const s = boosted(0.5);
    const before = regrowth(s, 5 * MINUTE);
    s.upgrades.push('shave-cool1');
    expect(regrowth(s, 5 * MINUTE)).toEqual(before);
    s.run_earned = 5e6;
    ascend(s);
    expect(regrowth(s, 5 * MINUTE)).toEqual(before);
  });

  it('goes quiet once shaving has begun', () => {
    const s = boosted(0);
    s.shave_stage = 1;
    expect(regrowth(s, 12 * MINUTE)).toBeNull();
  });

  it('is saved, and an older save gets a window around its time', () => {
    const s = boosted(0.3);
    expect(fromSave(JSON.stringify(s), 5)).toMatchObject({ regrow_from: s.regrow_from, regrow_by: s.regrow_by });
    const old = fromSave(JSON.stringify({ boosts: 2, shave_ready_at: 20 * MINUTE }), 0);
    expect(old).toMatchObject({ regrow_from: 15 * MINUTE, regrow_by: 25 * MINUTE });
    expect(regrowth(old, 0)).toEqual({ state: 'no', left: 1 });
    expect(regrowth(old, 10 * MINUTE)).toEqual({ state: 'no', left: 0.5 });
    expect(regrowth(fromSave(JSON.stringify({ boosts: 2, shave_ready_at: 5 }), 10), 10)).toEqual({ state: 'ready', left: 0 });
  });
});

describe('ascension', () => {
  it('gives the cube root of millions earned this run', () => {
    const s = newState(0);
    s.run_earned = 999_000;
    expect(ascendGain(s)).toBe(0);
    s.run_earned = 1_000_000;
    expect(ascendGain(s)).toBe(1);
    s.run_earned = 8_000_000;
    expect(ascendGain(s)).toBe(2);
  });

  it('says what the next ascended potato takes, as the gain counts it', () => {
    const s = newState(0);
    for (const n of [1, 2, 3, 10, 57, 400]) {
      s.run_earned = ascendCost(n);
      expect(ascendGain(s)).toBe(n);
      s.run_earned = ascendCost(n) * 0.9999;
      expect(ascendGain(s)).toBe(n - 1);
    }
  });

  it('resets the run but keeps ascended potatoes, achievements and shop levels', () => {
    const s = newState(0);
    s.run_earned = 8_000_000;
    s.cookies = 500;
    s.buildings.click = 3;
    s.upgrades = ['tapper1'];
    s.shop.harvest = 4;
    s.achievements = ['clicks1'];
    ascend(s);
    expect(s.ascended).toBe(2);
    expect(s.ascensions).toBe(1);
    expect(s.cookies).toBe(0);
    expect(s.buildings.click).toBe(0);
    expect(s.upgrades).toEqual([]);
    expect(s.shop.harvest).toBe(4);
    expect(s.achievements).toEqual(['clicks1']);
  });

  it('spends ascended potatoes on levels that get dearer, without lowering the bonus', () => {
    const s = newState(0);
    s.ascended = 100;
    s.ascensions = 1;
    const watch = shopItem('night-watch');
    const before = offlineLimit(s);
    const first = shopCost(s, watch);
    expect(buyShopItem(s, watch)).toBe(true);
    const second = shopCost(s, watch);
    expect(second).toBeGreaterThan(first);
    expect(buyShopItem(s, watch)).toBe(true);
    expect(ascendedBalance(s)).toBe(100 - first - second);
    expect(ascendMult(s)).toBeCloseTo(2);
    expect(offlineLimit(s)).toBe(before + 60 * MINUTE);
    s.ascended_spent = 100; // nothing left
    expect(buyShopItem(s, watch)).toBe(false);
    expect(s.shop['night-watch']).toBe(2);
  });

  it('empties the upgrade shop, bought or not, until the new run earns enough', () => {
    const s = newState(0);
    s.clicks = 1e6;
    s.boosts = 1000;
    s.earned = s.run_earned = s.cookies = 1e24;
    for (const b of BUILDINGS) s.buildings[b.id] = 300;
    s.upgrades = ['tapper1'];
    expect(UPGRADES.every((u) => isUnlocked(s, u))).toBe(true);
    ascend(s);
    expect(UPGRADES.filter((u) => isUnlocked(s, u))).toEqual([]);
    s.run_earned = 100; // enough for everything that costs up to 1000
    expect(UPGRADES.filter((u) => isUnlocked(s, u)).map((u) => u.id)).toEqual(['tapper1', 'tapper2', 'global1', 'global2']);
  });

  it('keeps every achievement through ascending, saving and loading again', () => {
    const s = newState(0);
    s.achievements = ACHIEVEMENTS.map((a) => a.id);
    s.run_earned = 1e9;
    ascend(s);
    const loaded = fromSave(JSON.stringify(s), 5);
    expect(loaded.ascensions).toBe(1);
    expect(loaded.achievements).toEqual(ACHIEVEMENTS.map((a) => a.id));
  });

  it('opens the shop only after the first ascension', () => {
    const s = newState(0);
    s.ascended = 5;
    expect(canBuyShopItem(s, shopItem('night-watch'))).toBe(false);
    s.ascensions = 1;
    expect(canBuyShopItem(s, shopItem('night-watch'))).toBe(true);
  });

  it('Heavenly Harvest, Blessed Finger and Bulk Blessing do what they say', () => {
    const s = newState(0);
    s.buildings.minesweeper = 100; // 100 per second
    s.shop.harvest = 20; // +10%
    expect(cps(s)).toBeCloseTo(110);
    expect(clickPower(s)).toBeCloseTo(1.1);
    s.shop.harvest = 0;
    s.shop.finger = 30; // +30%
    expect(cps(s)).toBeCloseTo(100);
    expect(clickPower(s)).toBeCloseTo(1.3);
    s.upgrades.push('tapper7'); // each click also gives 1% of per second
    expect(clickPower(s)).toBeCloseTo((1 + 1) * 1.3);

    const farm = BUILDINGS.find((b) => b.id === 'tetris')!; // 1100
    s.shop.bulk = 1;
    expect(cost(s, farm)).toBe(1078); // 2% less
    s.shop.bulk = 2;
    expect(cost(s, farm)).toBe(1057); // and 2% less again: 1056.44
    expect(shopEffectText(s, shopItem('bulk'))).toBe('-4%');
    expect(shopEffectText(s, shopItem('finger'))).toBe('+30%');
  });

  it('stops Bulk Blessing at level 20', () => {
    const s = newState(0);
    s.ascended = 1e9;
    s.ascensions = 1;
    for (let i = 0; i < 25; i++) buyShopItem(s, shopItem('bulk'));
    expect(s.shop.bulk).toBe(20);
  });
});

describe('offline', () => {
  it('counts at most 60 min + 30 min per ascension', () => {
    const s = newState(0);
    s.buildings.minesweeper = 1; // 1 per second
    s.ascensions = 2;
    const { away, counted, gained } = applyOffline(s, 300 * MINUTE);
    expect(away).toBe(300 * MINUTE);
    expect(counted).toBe(120 * MINUTE);
    expect(gained).toBeCloseTo(120 * 60);
    expect(s.last_save).toBe(300 * MINUTE);
  });
});

describe('unlocks', () => {
  it('needs clicks for click upgrades and owned buildings for building upgrades', () => {
    const s = newState(0);
    expect(isUnlocked(s, upgrade('tapper1'))).toBe(false);
    s.clicks = 10;
    s.run_earned = 10; // a tenth of its price
    expect(isUnlocked(s, upgrade('tapper1'))).toBe(true);
    expect(isUnlocked(s, upgrade('mine2'))).toBe(false);
    s.buildings.minesweeper = 5;
    expect(isUnlocked(s, upgrade('mine2'))).toBe(true);
  });

  it('does not sell an upgrade twice or before it unlocks', () => {
    const s = newState(0);
    s.cookies = 1e6;
    expect(buyUpgrade(s, upgrade('tapper1'))).toBe(false); // 0 clicks
    s.clicks = 10;
    expect(buyUpgrade(s, upgrade('tapper1'))).toBe(true);
    expect(buyUpgrade(s, upgrade('tapper1'))).toBe(false);
    expect(s.cookies).toBe(1e6 - 100);
  });

  it('unlocks achievements once', () => {
    const s = newState(0);
    s.clicks = 1;
    const fresh = checkAchievements(s);
    expect(fresh.map((a) => a.id)).toEqual(['clicks1']);
    expect(checkAchievements(s)).toEqual([]);
  });
});

describe('saves', () => {
  it('loads an old save, filling in missing fields', () => {
    const s = fromSave(JSON.stringify({ cookies: 42, buildings: { click: 3 }, upgrades: ['tapper1'] }), 5);
    expect(s.cookies).toBe(42);
    expect(s.buildings.click).toBe(3);
    expect(s.buildings.multiverse).toBe(0);
    expect(s.upgrades).toEqual(['tapper1']);
    expect(s.ascended_spent).toBe(0);
    expect(s.last_save).toBe(5);
  });

  it('turns the old offline upgrades into Night Watch levels', () => {
    const s = fromSave(JSON.stringify({ upgrades: ['tapper1', 'offline1', 'offline2', 'offline3'], ascended: 9, ascended_spent: 6 }), 5);
    expect(s.upgrades).toEqual(['tapper1']);
    expect(s.shop['night-watch']).toBe(3);
    expect(ascendedBalance(s)).toBe(3);
    const again = fromSave(JSON.stringify(s), 5); // and only once
    expect(again.shop['night-watch']).toBe(3);
  });

  it('drops upgrades and achievements that are no longer in the game', () => {
    const s = fromSave(JSON.stringify({ upgrades: ['tapper1', 'gone'], achievements: ['clicks1', 'gone'] }), 5);
    expect(s.upgrades).toEqual(['tapper1']);
    expect(s.achievements).toEqual(['clicks1']);
  });

  it('starts fresh without a save or with a broken one', () => {
    expect(fromSave(null, 7).cookies).toBe(0);
    expect(fromSave('{oops', 7).clicks).toBe(0);
  });
});

describe('formatting', () => {
  it('formats times, rates, numbers and bonuses', () => {
    expect(fmtTime(83_000)).toBe('1:23');
    expect(fmtDuration(90 * MINUTE)).toBe('1h 30m');
    expect(fmtRate(0.102)).toBe('0.1');
    expect(fmtRate(25)).toBe('25');
    expect(fmtRate(1020)).toBe('1.02K');
    expect(fmtNum(999.9)).toBe('999');
    expect(fmtNum(1234)).toBe('1.23K');
    expect(fmtNum(5.6e9)).toBe('5.6B');
    expect(fmtNum(2e21)).toBe('2Sx');
    expect(fmtBonus(3)).toBe('+3%');
  });
});

describe('achievement names', () => {
  it('a name with a number has that number as its goal', () => {
    const words: [RegExp, number][] = [[/^Half Century/, 50], [/^(Century|Hundred)\b(?! Thousand)/, 100], [/^Bicentennial/, 200], [/^Thousand/, 1000], [/^Ten Thousand/, 10000], [/^Hundred Thousand/, 100000]];
    for (const a of ACHIEVEMENTS) for (const [word, n] of words) if (word.test(a.name)) expect(a.amount, a.name).toBe(n);
  });
});
