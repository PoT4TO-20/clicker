import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS_EVERY, REPORT_EVERY, createAchievementReporter, createReporter, createSpeedReporter } from '../src/site';
import { ascend } from '../src/game';
import { newState } from '../src/state';

describe('leaderboard reports', () => {
  const setup = () => {
    const sent: any[] = [];
    return { sent, reporter: createReporter((m) => sent.push(JSON.parse(m))), s: newState(0) };
  };

  it('sends nothing before the first potato', () => {
    const { sent, reporter, s } = setup();
    reporter.now(s, 0);
    reporter.every(s, 0);
    expect(sent).toEqual([]);
  });

  it('sends ascended and whole potatoes', () => {
    const { sent, reporter, s } = setup();
    s.earned = 12.7;
    reporter.now(s, 0);
    expect(sent).toEqual([{ type: 'score', board: 'clicker-ascended', value: 0, extra: { potatoes: 12 } }]);
  });

  it('says which side the farm is about, also when only that changed', () => {
    const { sent, reporter, s } = setup();
    s.earned = 5;
    reporter.now(s, 0);
    s.skills = { autoclicker: 1 };
    reporter.now(s, 1);
    s.skills = { 'strong-foundations': 1 };
    reporter.now(s, 2);
    reporter.now(s, 3);
    expect(sent.map((m) => m.extra.side)).toEqual([undefined, 'clicks', 'buildings']);
  });

  it('waits a minute between regular reports, and skips unchanged ones', () => {
    const { sent, reporter, s } = setup();
    s.earned = 5;
    reporter.every(s, 1000);
    s.earned = 6;
    reporter.every(s, 1000 + REPORT_EVERY - 1);
    expect(sent.length).toBe(1);
    reporter.every(s, 1000 + REPORT_EVERY);
    expect(sent.length).toBe(2);
    reporter.every(s, 1000 + 3 * REPORT_EVERY);
    expect(sent.length).toBe(2);
  });

  it('reports an ascension at once, with the total kept', () => {
    const { sent, reporter, s } = setup();
    s.earned = s.run_earned = 30_000_000;
    reporter.now(s, 0);
    ascend(s);
    reporter.now(s, 1);
    expect(sent.at(-1)).toMatchObject({ value: 3, extra: { potatoes: 30_000_000 } });
  });
});

describe('click speed reports', () => {
  it('sends the record when it is beaten, at most every few seconds', () => {
    const sent: any[] = [];
    const reporter = createSpeedReporter((m) => sent.push(JSON.parse(m)));
    const s = newState(0);
    reporter.now(s, 0);
    expect(sent).toEqual([]);
    s.best_speed = 9;
    reporter.every(s, 1);
    s.best_speed = 12;
    reporter.every(s, ACHIEVEMENTS_EVERY);
    expect(sent).toEqual([{ type: 'click-speed', best: 9 }]);
    reporter.every(s, 1 + ACHIEVEMENTS_EVERY);
    reporter.now(s, 2 + ACHIEVEMENTS_EVERY);
    expect(sent.slice(1)).toEqual([{ type: 'click-speed', best: 12 }]);
  });
});

describe('achievement reports', () => {
  it('sends all of them, only when there are new ones, at most every few seconds', () => {
    const sent: any[] = [];
    const reporter = createAchievementReporter((m) => sent.push(JSON.parse(m)));
    const s = newState(0);
    reporter.now(s, 0);
    expect(sent).toEqual([]);
    s.achievements.push('clicks1');
    reporter.every(s, 1);
    s.achievements.push('potato1');
    reporter.every(s, ACHIEVEMENTS_EVERY);
    expect(sent).toEqual([{ type: 'achievements', ids: ['clicks1'] }]);
    reporter.every(s, 1 + ACHIEVEMENTS_EVERY);
    reporter.now(s, 2 + ACHIEVEMENTS_EVERY);
    expect(sent.slice(1)).toEqual([{ type: 'achievements', ids: ['clicks1', 'potato1'] }]);
  });
});
