// The farm on the player's account, so they can continue on another device. Only inside the
// portfolio site and signed in; otherwise the farm stays in this browser alone.
//
// Every save sent to the account gets an id, and this browser remembers its last ones. The
// account's save is either one of those (this farm goes on from it: keep sending), or it came
// from another device. Then it's taken over, unless something was done here too since the last
// save: that's the player's choice, never ours. The server (demo-site server/stats.js) refuses
// a save that doesn't go on from the one it has.

import { fromSave, replaceSave, stopSaving, wipeSave, type State } from './state';

export const SYNC_KEY = 'potato_sync';
const OLD_KEY = 'potato_save_old'; // the farm that wasn't chosen, just in case
const URL = '/api/stats';
const ACTIVE_EVERY = 60_000; // ms between two saves while the player does things
const IDLE_EVERY = 10 * 60_000; // and while the farm only grows
const RETRY_EVERY = 30_000;
const START_WAIT = 2500; // how long the game waits for the account before it starts
const KEEP_IDS = 12;

interface SentSave {
  id: string;
  mark: string; // progressMark() of that farm
  ok: boolean; // the account surely had it
}
export interface SyncRecord {
  dev: string; // this browser
  uid: string | null; // whose farm this is
  ids: SentSave[]; // the farm here goes on from these, oldest first
  taken: number; // when the account's farm was last taken over (other tabs reload then)
}
/** The account's save; an empty `save` means the game was reset. */
export interface AccountSave {
  id: string;
  save: string;
  at: number;
  past: Record<string, string>; // device -> the last id it sent
}

/** What the player did, without what grows by itself: the same mark means nothing to lose. */
export const progressMark = (s: State): string =>
  [s.clicks, Object.values(s.buildings).reduce((a, b) => a + b, 0), s.upgrades.length, s.ascensions, Object.values(s.skills).reduce((a, b) => a + b, 0), s.boosts].join();
/** Worth sending soon: also what was switched, which is never a reason to ask. */
const sendMark = (s: State): string => `${progressMark(s)} ${s.switched.join()}`;
export const hasFarm = (s: State): boolean => s.earned >= 1 || s.ascensions > 0;

/** keep: this farm goes on. take: the account's replaces it. ask: the player chooses. */
export function decide(s: State, rec: SyncRecord, uid: string, account: AccountSave | null): 'keep' | 'take' | 'ask' {
  const ids = rec.uid === uid ? rec.ids : [];
  if (!account) return rec.uid && rec.uid !== uid && hasFarm(s) ? 'ask' : 'keep'; // someone else's farm in this browser
  if (ids.some((x) => x.id === account.id)) return 'keep';
  if (!hasFarm(s)) return account.save ? 'take' : 'keep';
  const last = ids.filter((x) => x.ok || x.id === account.past[rec.dev]).at(-1);
  return last?.mark === progressMark(s) ? 'take' : 'ask';
}

/** The account's farm as this browser's save. Achievements and the best click speed of both are kept. */
export function takenOver(save: string, here: State, mine: boolean, now: number): State {
  const s = fromSave(save, now);
  s.account = here.account;
  s.last_save = Math.min(s.last_save, now); // the other device's clock may be ahead
  if (mine) {
    s.achievements = [...new Set([...s.achievements, ...here.achievements])];
    s.best_speed = Math.max(s.best_speed, here.best_speed);
  }
  // what this browser clicked lately still counts for the longer stretches (clicks.ts)
  for (const [m, k] of Object.entries(here.click_minutes)) s.click_minutes[m] = Math.max(s.click_minutes[m] ?? 0, k);
  for (const [m, k] of Object.entries(here.click_seconds)) s.click_seconds[m] = Math.max(s.click_seconds[m] ?? 0, k);
  return s;
}

const newId = (): string => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12).padEnd(10, '0')}`;

function readRecord(): SyncRecord {
  try {
    const r = JSON.parse(localStorage.getItem(SYNC_KEY)!);
    if (typeof r.dev === 'string' && Array.isArray(r.ids)) return r;
  } catch {
    // none yet
  }
  return { dev: newId(), uid: null, ids: [], taken: 0 };
}
/** The last ones, and always the last one the account surely had: many saves in a row may have failed. */
export function keepIds(ids: SentSave[]): SentSave[] {
  const last = ids.slice(-KEEP_IDS);
  const sure = ids.filter((x) => x.ok).at(-1);
  return !sure || last.includes(sure) ? last : [sure, ...last.slice(1)];
}
const writeRecord = (r: SyncRecord): void => localStorage.setItem(SYNC_KEY, JSON.stringify({ ...r, ids: keepIds(r.ids) }));

export type SyncStatus = 'off' | 'signed-out' | 'on' | 'failed';
export interface SyncActions {
  /** Show both farms. `choose` answers whether it worked; after 'account' the page reloads. */
  ask(account: AccountSave | null, choose: (farm: 'here' | 'account') => Promise<boolean>): void;
  /** The choice isn't needed any more, or it's made. */
  asked(): void;
}

/**
 * `page`: the site's page around the game, or null without one. It sends the requests: the game's
 * own frame is gone at once when the player presses Stop, and its last save would be lost with it.
 * `playing`: false while the game is paused. What it has then may be older than another tab's farm.
 */
export function createSync(state: () => State, page: Window | null, playing: () => boolean, actions: SyncActions) {
  let status: SyncStatus = 'off';
  let uid: string | null = null;
  let asking = false;
  let over = false; // the page is about to reload: nothing may be sent any more
  let askedAt = 0;
  let sentAt = 0;
  let sentMark: string | null = null;
  let settle = () => {};

  function take(account: AccountSave, to: string): void {
    const rec = readRecord();
    over = true;
    const next = account.save ? takenOver(account.save, state(), rec.uid === null || rec.uid === to, Date.now()) : null;
    writeRecord({ ...rec, uid: to, ids: account.id ? [{ id: account.id, mark: progressMark(next ?? fromSave(null, 0)), ok: true }] : [], taken: Date.now() });
    if (next) replaceSave(next);
    else wipeSave();
    location.reload();
  }

  function heard(to: string | null, account: AccountSave | null): void {
    if (over) return;
    uid = to;
    if (!to) {
      status = 'signed-out';
      if (asking) actions.asked();
      asking = false;
      return settle();
    }
    const rec = readRecord();
    const what = decide(state(), rec, to, account);
    if (what === 'take') return take(account!, to);
    if (what === 'ask') {
      status = 'off';
      asking = true;
      actions.ask(account, async (farm) => {
        if (farm === 'account') {
          localStorage.setItem(OLD_KEY, JSON.stringify(state()));
          take(account ?? { id: '', save: '', at: 0, past: {} }, to);
          return true;
        }
        const now = readRecord();
        const before = JSON.stringify(now);
        writeRecord({ ...now, uid: to, ids: [...(now.uid === to ? now.ids : []), ...(account ? [{ id: account.id, mark: '', ok: false }] : [])] });
        const done = await send();
        if (done && account?.save) localStorage.setItem(OLD_KEY, account.save);
        if (done === false) localStorage.setItem(SYNC_KEY, before); // still undecided
        return done !== false;
      });
      return;
    }
    const known = rec.uid === to ? rec.ids : [];
    const next = { ...rec, uid: to, ids: known.map((x) => (x.id === account?.id ? { ...x, ok: true } : x)) };
    if (account && !known.some((x) => x.id === account.id)) next.ids = [{ id: account.id, mark: progressMark(state()), ok: true }];
    writeRecord(next);
    if (asking) actions.asked();
    asking = false;
    status = 'on';
    settle();
  }

  async function query(): Promise<void> {
    askedAt = Date.now();
    try {
      const r = await page!.fetch(`${URL}?save=1`, { cache: 'no-store' });
      if (!r.ok) throw new Error(String(r.status));
      const answer = await r.json();
      heard(answer.uid, answer.save ?? null);
    } catch {
      if (!asking && !over) status = 'failed';
      settle();
    }
  }

  /** true: stored. false: it didn't get there. null: the account has another farm, see heard(). */
  async function send(): Promise<boolean | null> {
    const rec = readRecord();
    const s = state();
    const mark = progressMark(s);
    const id = newId();
    // remembered before it's sent: the page may be gone when the answer comes
    writeRecord({ ...rec, ids: [...rec.ids, { id, mark, ok: false }] });
    sentAt = Date.now();
    sentMark = sendMark(s);
    try {
      const r = await page!.fetch(URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true, // still sent when the page is being left
        body: JSON.stringify({ clickerSave: { uid: rec.uid, dev: rec.dev, id, bases: rec.ids.map((x) => x.id), save: JSON.stringify({ ...s, account: null }) } }),
      });
      if (over) return null;
      if (r.status === 409) {
        const answer = await r.json();
        heard(answer.uid, answer.save);
        return null;
      }
      if (!r.ok) throw new Error(String(r.status));
      const now = readRecord();
      writeRecord({ ...now, ids: now.ids.map((x) => (x.id === id ? { ...x, ok: true } : x)) });
      if (asking) actions.asked();
      asking = false;
      status = 'on';
      settle();
      return true;
    } catch {
      sentMark = null; // again, next time
      if (!asking) status = 'failed';
      return false;
    }
  }

  function tick(): void {
    if (!page || over || asking) return;
    const now = Date.now();
    if (status === 'failed') {
      if (now - Math.max(askedAt, sentAt) >= RETRY_EVERY && document.visibilityState === 'visible') void query();
    } else if (status === 'on' && hasFarm(state())) {
      const wait = sendMark(state()) === sentMark ? IDLE_EVERY : ACTIVE_EVERY;
      if (now - sentAt >= wait) void send();
    }
  }

  function leaving(): void {
    if (over || status !== 'on' || !hasFarm(state())) return;
    if (sendMark(state()) !== sentMark || Date.now() - sentAt >= ACTIVE_EVERY) void send();
  }

  if (page) {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && playing()) leaving();
    });
    // the first is early enough for the request to surely get away, but phones don't have it
    for (const type of ['beforeunload', 'pagehide']) window.addEventListener(type, () => playing() && leaving());
    // another tab took over the account's farm: this one would save the old farm again
    window.addEventListener('storage', (event) => {
      if (event.key !== SYNC_KEY || !event.newValue || over) return;
      const before = event.oldValue ? (JSON.parse(event.oldValue) as SyncRecord).taken : 0;
      if ((JSON.parse(event.newValue) as SyncRecord).taken === before) return;
      over = true;
      stopSaving();
      location.reload();
    });
  }

  return {
    tick,
    /** The player left the game. */
    leaving,
    /** And is back: another device may have played on. */
    back(): void {
      if (page && !over && !asking && Date.now() - askedAt > 5000) void query();
    },
    status: (): SyncStatus => status,
    /** Nobody knows yet whose farm this is: nothing of it may go to the leaderboard or profile. */
    undecided: (): boolean => asking || over,
    /** The game was reset, on the account too. */
    forget(): void {
      over = true;
      writeRecord({ ...readRecord(), ids: [], taken: Date.now() });
    },
    /** Asks the account first. Done when this browser's farm may start; never when the page reloads instead. */
    start(): Promise<void> {
      if (!page) return Promise.resolve();
      return new Promise((resolve) => {
        const timer = setTimeout(() => !asking && resolve(), START_WAIT);
        settle = () => {
          clearTimeout(timer);
          resolve();
        };
        void query();
      });
    },
  };
}
