import { describe, expect, it } from 'vitest';
import { MINUTE_MAX, STAMINA, cleanMinutes, cleanSeconds, createClicks, heatOf } from '../src/clicks';
import { ACHIEVEMENTS } from '../src/data';
import { ascend, checkAchievements } from '../src/game';
import { fromSave, newState } from '../src/state';

/** The same "random" numbers each run, 0 to 1. */
function dice(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
/** Clicks at `rate` a second for `ms`, each gap off by up to ±jitter of it. Gives the counted ones and the records. */
function run(c: ReturnType<typeof createClicks>, from: number, ms: number, rate: number, jitter: number, roll = dice(rate), step = 0, moves = 0) {
  let counted = 0, all = 0, best = 0, t = from;
  for (; t < from + ms; t += (1000 / rate) * (1 + (roll() * 2 - 1) * jitter)) {
    const time = step ? Math.round(t / step) * step : t;
    all += 1;
    if (!c.add(time, moves > 0 && roll() < moves)) counted += 1;
    best = Math.max(best, c.record(time));
  }
  return { counted, all, best, end: t };
}

describe('which clicks count', () => {
  it('a person clicking, at any speed, for a minute', () => {
    for (const rate of [2, 6, 10, 14, 20]) {
      for (let seed = 1; seed < 30; seed++) {
        const r = run(createClicks(), 0, 60_000, rate, 0.2, dice(seed));
        expect(r.counted, `${rate} a second, dice ${seed}`).toBe(r.all);
      }
    }
  });

  it('drag clicking: bursts of 40 a second for half a minute, also as a slow mouse (8 ms steps) reports them', () => {
    for (const step of [0, 1, 8]) {
      for (let seed = 1; seed < 30; seed++) {
        const c = createClicks(), roll = dice(seed);
        let best = 0;
        for (let k = 0; k < 17; k++) {
          const r = run(c, k * 1700, 1100, 42, 0.45, roll, step);
          expect(r.counted, `steps of ${step}, dice ${seed}`).toBe(r.all);
          best = Math.max(best, r.best);
        }
        expect(best).toBeGreaterThanOrEqual(38);
      }
    }
  });

  it('never more than 60 in a second or 300 in ten seconds', () => {
    const c = createClicks();
    expect(run(c, 0, 1000, 100, 0.4).counted).toBe(60);
    expect(c.refused(1000)).toBe('fast');
    expect(run(createClicks(), 0, 10_000, 100, 0.4).counted).toBeLessThanOrEqual(300);
  });

  it('a speed limit flags an autoclicker until it stops for a second, moving mouse or not', () => {
    for (const moves of [0, 1]) {
      const c = createClicks();
      const r = run(c, 0, 20_000, 100, 0.4, dice(5), 0, moves);
      expect(r.counted).toBe(60);
      const slower = run(c, r.end, 5000, 6, 0.3, dice(6), 0, moves);
      expect(slower.counted).toBe(0);
      expect(c.refused(slower.end - 100)).toBe('fast');
      expect(c.add(slower.end + 1000)).toBeNull();
    }
    // 40 a second without a break
    const long = run(createClicks(), 0, 20_000, 40, 0.4);
    expect(long.counted).toBe(300);
  });

  it('jitter clicking: an even rhythm is fine while the mouse moves', () => {
    for (const moves of [0.5, 0.8, 1]) {
      for (const rate of [8, 12, 16, 25]) {
        for (const jitter of [0, 0.04]) {
          const r = run(createClicks(), 0, 10_000, rate, jitter, dice(rate), 8, moves);
          expect(r.counted, `${rate} a second, ${moves} moved`).toBe(r.all);
          expect(r.best).toBeGreaterThanOrEqual(rate - 1);
        }
      }
    }
  });

  it('a nudge now and then does not excuse an even rhythm, moving again does', () => {
    const c = createClicks();
    const r = run(c, 0, 20_000, 12, 0, dice(3), 0, 0.05);
    expect(r.counted).toBeLessThan(80);
    const moving = run(c, r.end, 5000, 12, 0, dice(4), 0, 1);
    expect(moving.all - moving.counted).toBeLessThanOrEqual(4);
  });

  it('a perfect rhythm counts 39 times, then not at all, at any speed', () => {
    for (const rate of [5, 12, 50, 200]) {
      for (const jitter of [0, 0.03]) {
        const c = createClicks();
        const r = run(c, 0, 30_000, rate, jitter);
        expect(r.counted, `${rate}`).toBe(39);
        expect(c.refused(r.end - 1000 / rate)).toBe('even');
      }
    }
  });

  it('and is forgiven after uneven clicks or a pause', () => {
    const c = createClicks();
    let end = run(c, 0, 10_000, 12, 0).end;
    const uneven = run(c, end, 5000, 8, 0.35);
    expect(uneven.all - uneven.counted).toBeLessThanOrEqual(10);
    expect(uneven.counted).toBeGreaterThan(25);
    end = run(c, uneven.end, 10_000, 12, 0).end;
    expect(c.add(end)).toBe('even');
    expect(c.add(end + 1000)).toBeNull();
  });

  it('gives an even autoclicker no record, however fast', () => {
    for (const rate of [12, 50, 100, 500]) expect(run(createClicks(), 0, 5000, rate, 0.02).best, `${rate}`).toBeLessThanOrEqual(4);
  });
});

describe('stamina: the longer stretches', () => {
  const MIN = 60_000;
  /** Clicks at `rate` a second, ±jitter, from `from` for `ms`; the counted times. */
  function play(c: ReturnType<typeof createClicks>, from: number, ms: number, rate: number, jitter: number, roll: () => number) {
    const kept: number[] = [];
    const reasons: Record<string, number> = {};
    let t = from, refused = 0;
    for (; t < from + ms; t += (1000 / rate) * (1 + (roll() * 2 - 1) * jitter)) {
      const why = c.add(t, roll() < 0.5);
      if (why === null) kept.push(t);
      else (refused += 1), (reasons[why] = (reasons[why] ?? 0) + 1);
    }
    return { kept, refused, reasons, end: t };
  }
  /** The most counted clicks in any stretch of `ms`. */
  const most = (times: number[], ms: number) => {
    let best = 0;
    for (let i = 0, j = 0; i < times.length; i++) {
      while (times[i] - times[j] >= ms) j++;
      best = Math.max(best, i - j + 1);
    }
    return best;
  };

  it('a macro at 27 a second with random timing (just under the 300 in ten seconds), for two hours, counts no more than the limits', () => {
    const c = createClicks();
    const { kept, reasons } = play(c, 0, 120 * MIN, 27, 0.3, dice(7));
    expect(most(kept, MIN)).toBeLessThanOrEqual(MINUTE_MAX);
    expect(most(kept, 10 * MIN)).toBeLessThanOrEqual(4800 + MINUTE_MAX); // whole minutes of the clock: up to one more
    expect(most(kept, 60 * MIN)).toBeLessThanOrEqual(14_400 + MINUTE_MAX);
    expect(kept.length / 120 / 60).toBeLessThan(4.5); // clicks a second, on average: an active player's pace
    expect(reasons.tired).toBeGreaterThan(100_000);
    expect(STAMINA).toEqual([[10, 4800], [60, 14_400]]);
  });

  it('counts clicks again as soon as there is room, without waiting for a pause', () => {
    const c = createClicks();
    const first = play(c, 0, 50_000, 28, 0.4, dice(2));
    expect(first.kept.length).toBe(MINUTE_MAX);
    expect(c.refused(first.end)).toBe('tired');
    const later = play(c, first.end, 40_000, 28, 0.4, dice(3)); // the first minute's clicks roll out meanwhile
    expect(later.kept.length).toBeGreaterThan(500);
  });

  it('a keen person never feels it', () => {
    for (let seed = 1; seed < 6; seed++) {
      const roll = dice(seed);
      const lost = (parts: [number, number, number][]) => {
        const c = createClicks();
        let t = 0, refused = 0;
        for (const [times, ms, rate] of parts) for (let k = 0; k < times; k++) {
          const r = play(c, t, ms, rate, 0.25, roll);
          refused += r.refused;
          t = r.end + (times > 1 ? 15_000 : 0); // a break to buy things
        }
        return refused;
      };
      expect(lost([[1, MIN, 12], [1, 9 * MIN, 7]]), `a minute at 12 a second, then nine at 7, dice ${seed}`).toBe(0);
      expect(lost([[60, 45_000, 4]]), `an hour at 4 a second with a break every 45 seconds, dice ${seed}`).toBe(0);
    }
  });

  it('the minute counts are saved, and a reload goes on from them', () => {
    const c = createClicks();
    play(c, 0, 5 * MIN, 25, 0.4, dice(9));
    const saved = c.minutes();
    const total = Object.values(saved).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(4500);
    expect(total).toBeLessThanOrEqual(4800);
    const again = createClicks();
    again.restore(JSON.parse(JSON.stringify(saved)), 5 * MIN);
    const after = play(again, 5 * MIN, 3 * MIN, 25, 0.4, dice(10));
    const fresh = play(createClicks(), 5 * MIN, 3 * MIN, 25, 0.4, dice(10));
    expect(after.kept.length).toBeLessThanOrEqual(4800 - total);
    expect(fresh.kept.length).toBeGreaterThan(3000);
  });

  it('a reload goes on from the last minute too', () => {
    const c = createClicks();
    const first = play(c, 0, 50_000, 28, 0.3, dice(4));
    expect(first.kept.length).toBe(MINUTE_MAX);
    const again = createClicks();
    again.restore(c.minutes(), first.end, JSON.parse(JSON.stringify(c.seconds())));
    const after = play(again, first.end, 5000, 28, 0.3, dice(5)); // still the same minute: nothing more counts
    expect(after.kept.length).toBe(0);
    expect(again.refused(after.end)).toBe('tired');
    const later = play(again, 70_000, 5000, 20, 0.3, dice(6)); // the first clicks have rolled out
    expect(later.kept.length).toBeGreaterThan(50);
  });

  it('are kept in the save, cleaned', () => {
    const now = 1000 * MIN;
    const s = newState(now);
    s.click_minutes = { 1000: 300, 990: 40 };
    expect(fromSave(JSON.stringify(s), now + 1000).click_minutes).toEqual({ 1000: 300, 990: 40 });
    expect(fromSave(JSON.stringify({ ...s, click_minutes: { 900: 5, 1000: 'x' } }), now).click_minutes).toEqual({});
    expect(fromSave('{"clicks":5}', now).click_minutes).toEqual({});
    s.click_seconds = { 60_000: 40, 59_990: 55 };
    expect(fromSave(JSON.stringify(s), now + 500).click_seconds).toEqual({ 60_000: 40, 59_990: 55 });
    expect(cleanSeconds({ 60_000: 80, 59_940: 5, 59_941: 5, 60_001: 3, 59_999: 1.5 }, now + 999)).toEqual({ 60_000: 60, 59_940: 5, 59_941: 5 });
    expect(cleanSeconds([1, 2], now)).toEqual({});
  });

  it('old, odd and impossible minutes are left out of a save', () => {
    const now = 1000 * MIN;
    expect(cleanMinutes({ 1000: 50, 999: 900.5, 941: 3, 940: 7, 1001: 5, 998: 5000, x: 4, 997: -2 }, now + 30_000)).toEqual({ 1000: 50, 941: 3, 998: MINUTE_MAX });
    expect(cleanMinutes(null, now)).toEqual({});
    expect(cleanMinutes([3, 4], now)).toEqual({});
  });
});

describe('the counter', () => {
  it('is the last second, and 0 one second after the last click', () => {
    const c = createClicks();
    for (const t of [0, 100, 250, 300, 900]) c.add(t);
    expect(c.speed(900)).toBe(5);
    expect(c.speed(1100)).toBe(3);
    expect(c.speed(1899)).toBe(1);
    expect(c.speed(1900)).toBe(0);
  });
  it('heats up in steps', () => {
    expect([0, 4, 5, 8, 11, 14, 15, 20, 29, 30, 60].map(heatOf)).toEqual([0, 0, 1, 2, 3, 3, 4, 5, 5, 6, 6]);
  });
});

describe('the best speed', () => {
  it('unlocks its achievements at their exact numbers', () => {
    const goals = ACHIEVEMENTS.filter((a) => a.kind === 'speed');
    expect(goals.map((a) => a.amount)).toEqual([5, 8, 10, 12, 15, 18, 20, 25, 30, 40]);
    for (const [i, a] of goals.entries()) {
      const s = newState(0);
      s.best_speed = a.amount - 1;
      expect(checkAchievements(s)).toHaveLength(i);
      s.best_speed = a.amount;
      expect(checkAchievements(s).map((x) => x.id)).toEqual([a.id]);
    }
  });
  it('starts at 0 in older saves and stays when ascending', () => {
    expect(fromSave('{"clicks":5}', 0).best_speed).toBe(0);
    const s = fromSave('{"best_speed":17,"run_earned":2000000}', 0);
    ascend(s);
    expect(s).toMatchObject({ best_speed: 17, ascensions: 1 });
  });
});
