import { describe, expect, it } from 'vitest';
import { applyOffline } from '../src/game';
import { newState, type State } from '../src/state';
import { decide, keepIds, progressMark, takenOver, type AccountSave, type SyncRecord } from '../src/sync';

const farm = (over: Partial<State> = {}): State => ({ ...newState(1000), earned: 500, clicks: 10, ...over });
const acc = (id: string, past: Record<string, string> = {}, save = '{}'): AccountSave => ({ id, save, at: 0, past });
const rec = (over: Partial<SyncRecord> = {}): SyncRecord => ({ dev: 'here', uid: 'me', ids: [], taken: 0, ...over });
const sent = (id: string, s: State, ok = true) => ({ id, mark: progressMark(s), ok });

describe('which farm goes on', () => {
  it('the one here, when the account has none', () => {
    expect(decide(farm(), rec({ uid: null }), 'me', null)).toBe('keep');
    expect(decide(farm(), rec(), 'me', null)).toBe('keep');
  });
  it('the one here, when the account has an earlier save of it, even one it never heard back about', () => {
    const s = farm();
    expect(decide(farm({ clicks: 99 }), rec({ ids: [sent('a', s)] }), 'me', acc('a'))).toBe('keep');
    expect(decide(farm({ clicks: 99 }), rec({ ids: [sent('a', s), sent('b', s, false)] }), 'me', acc('b'))).toBe('keep');
  });
  it('the account’s, on a device without a farm', () => {
    expect(decide(newState(0), rec({ uid: null }), 'me', acc('x'))).toBe('take');
  });
  it('the account’s, when nothing was done here since the last save: growing doesn’t count', () => {
    const s = farm();
    expect(decide(farm({ earned: 9e9, cookies: 9e9 }), rec({ ids: [sent('a', s)] }), 'me', acc('x'))).toBe('take');
    // the last save was sent while leaving, and the account did have it
    const later = farm({ clicks: 50 });
    const r = rec({ ids: [sent('a', s), sent('b', later, false)] });
    expect(decide(later, r, 'me', acc('x', { here: 'b' }))).toBe('take');
    expect(decide(later, r, 'me', acc('x', { here: 'a' }))).toBe('ask');
  });
  it('asks when both were played, and for a farm the account never had', () => {
    const s = farm();
    for (const change of [{ clicks: 11 }, { upgrades: ['x'] }, { ascensions: 1 }, { buildings: { peeler: 1 } }, { skills: { harvest: 1 } }, { boosts: 1 }]) {
      expect(decide(farm(change), rec({ ids: [sent('a', s)] }), 'me', acc('x'))).toBe('ask');
    }
    expect(decide(s, rec({ uid: null }), 'me', acc('x'))).toBe('ask');
  });
  it('never forgets the last save the account had, however many fail after it', () => {
    const s = farm();
    let ids = [sent('a', s)];
    for (let i = 0; i < 40; i++) ids = keepIds([...ids, sent(`failed${i}`, s, false)]);
    expect(ids).toHaveLength(12);
    expect(decide(farm({ clicks: 99 }), rec({ ids }), 'me', acc('a'))).toBe('keep');
  });
  it('asks before someone else’s farm in this browser goes to an account', () => {
    const s = farm();
    const r = rec({ uid: 'other', ids: [sent('a', s)] });
    expect(decide(s, r, 'me', null)).toBe('ask');
    expect(decide(s, r, 'me', acc('a'))).toBe('ask');
    expect(decide(newState(0), r, 'me', null)).toBe('keep');
  });
  it('a reset on one device reaches the others', () => {
    const s = farm();
    expect(decide(s, rec({ ids: [sent('a', s)] }), 'me', acc('reset', { here: 'a' }, ''))).toBe('take');
    expect(decide(farm({ clicks: 99 }), rec({ ids: [sent('a', s)] }), 'me', acc('reset', { here: 'a' }, ''))).toBe('ask');
    expect(decide(newState(0), rec(), 'me', acc('reset', {}, ''))).toBe('keep');
  });
});

describe('taking over the account’s farm', () => {
  const there = JSON.stringify({ ...farm({ cookies: 7, achievements: ['potato1'], best_speed: 5, last_save: 5000 }), account: null });
  const here = farm({ cookies: 1, achievements: ['clicks1'], best_speed: 9, account: { points: 3, skills: [], tree: false } });
  it('keeps the achievements and best speed of both, and the account’s skills', () => {
    const s = takenOver(there, here, true, 9000);
    expect([s.cookies, s.achievements.sort(), s.best_speed, s.account?.points, s.last_save]).toEqual([7, ['clicks1', 'potato1'], 9, 3, 5000]);
  });
  it('takes nothing from someone else’s farm', () => {
    expect(takenOver(there, here, false, 9000).achievements).toEqual(['potato1']);
  });
  it('a clock that is ahead costs no potatoes', () => {
    expect(takenOver(there, here, true, 100).last_save).toBe(100);
    const s = farm({ last_save: 5000, buildings: { ...newState(0).buildings, peeler: 5 } });
    expect(applyOffline(s, 1000).gained).toBe(0);
  });
});
