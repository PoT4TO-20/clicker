import { describe, expect, it } from 'vitest';
import { REPORT_EVERY, createReporter } from '../src/site';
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

  it('sends ascensions and whole potatoes', () => {
    const { sent, reporter, s } = setup();
    s.earned = 12.7;
    reporter.now(s, 0);
    expect(sent).toEqual([{ type: 'score', board: 'clicker-ascensions', value: 0, extra: { potatoes: 12 } }]);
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
    s.earned = s.run_earned = 5_000_000;
    reporter.now(s, 0);
    ascend(s);
    reporter.now(s, 1);
    expect(sent.at(-1)).toMatchObject({ value: 1, extra: { potatoes: 5_000_000 } });
  });
});
