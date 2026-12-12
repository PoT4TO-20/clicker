import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, BUILDINGS, UPGRADES } from '../src/data';
import {
  MINUTE,
  applyOffline,
  ascend,
  ascendGain,
  checkAchievements,
  clickPower,
  cost,
  cps,
  fmtBonus,
  fmtDuration,
  fmtRate,
  fmtTime,
  isUnlocked,
  shaveReady,
} from '../src/game';
import { fromSave, newState } from '../src/state';

const peeler = BUILDINGS.find((b) => b.id === 'click')!;
const upgrade = (id: string) => UPGRADES.find((u) => u.id === id)!;

describe('costs', () => {
  it('grows 15% per owned building, rounded up', () => {
    const s = newState(0);
    expect(cost(s, peeler)).toBe(10);
    s.buildings.click = 1;
    expect(cost(s, peeler)).toBe(12); // 11.5
    s.buildings.click = 5;
    expect(cost(s, peeler)).toBe(21); // 20.11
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

  it('resets the run but keeps ascended potatoes and achievements', () => {
    const s = newState(0);
    s.run_earned = 8_000_000;
    s.cookies = 500;
    s.buildings.click = 3;
    s.upgrades = ['tapper1'];
    s.achievements = ['clicks1'];
    ascend(s);
    expect(s.ascended).toBe(2);
    expect(s.ascensions).toBe(1);
    expect(s.cookies).toBe(0);
    expect(s.buildings.click).toBe(0);
    expect(s.upgrades).toEqual([]);
    expect(s.achievements).toEqual(['clicks1']);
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
    expect(gained).toBeCloseTo(120 * 60 * (1 + 0)); // ascended 0
    expect(s.last_save).toBe(300 * MINUTE);
  });
});

describe('unlocks', () => {
  it('needs clicks for click upgrades and owned buildings for building upgrades', () => {
    const s = newState(0);
    expect(isUnlocked(s, upgrade('tapper1'))).toBe(false);
    s.clicks = 10;
    expect(isUnlocked(s, upgrade('tapper1'))).toBe(true);
    expect(isUnlocked(s, upgrade('mine1'))).toBe(false);
    s.buildings.minesweeper = 10;
    expect(isUnlocked(s, upgrade('mine1'))).toBe(true);
  });

  it('unlocks achievements once', () => {
    const s = newState(0);
    s.clicks = 1;
    const fresh = checkAchievements(s);
    expect(fresh.map((a) => a.id)).toEqual(['clicks1']);
    expect(checkAchievements(s)).toEqual([]);
    expect(ACHIEVEMENTS.length).toBeGreaterThan(s.achievements.length);
  });

  it('shaving waits for the cooldown and not during a boost', () => {
    const s = newState(0);
    s.shave_ready_at = 1000;
    expect(shaveReady(s, 999)).toBe(false);
    expect(shaveReady(s, 1000)).toBe(true);
    s.boost_until = 2000;
    expect(shaveReady(s, 1500)).toBe(false);
  });
});

describe('saves', () => {
  it('loads an old save, filling in missing fields', () => {
    const s = fromSave(JSON.stringify({ cookies: 42, buildings: { click: 3 }, upgrades: ['tapper1'] }), 5);
    expect(s.cookies).toBe(42);
    expect(s.buildings.click).toBe(3);
    expect(s.buildings.basket).toBe(0);
    expect(s.upgrades).toEqual(['tapper1']);
    expect(s.ascended).toBe(0);
    expect(s.last_save).toBe(5);
  });

  it('starts fresh without a save or with a broken one', () => {
    expect(fromSave(null, 7).cookies).toBe(0);
    expect(fromSave('{oops', 7).clicks).toBe(0);
  });
});

describe('formatting', () => {
  it('formats times, rates and bonuses', () => {
    expect(fmtTime(83_000)).toBe('1:23');
    expect(fmtDuration(90 * MINUTE)).toBe('1h 30m');
    expect(fmtRate(0.102)).toBe('0.1');
    expect(fmtRate(1020)).toBe('1020');
    expect(fmtRate(0.25)).toBe('0.3');
    expect(fmtBonus(3)).toBe('+3%');
  });
});
