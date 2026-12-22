// The portfolio site (demo-site), when the game runs inside it: reports the player's
// ascended and total potatoes for the leaderboard, their achievements and best click speed for their profile,
// and shows that leaderboard in the game. The achievement tree is kept on the account: it's asked for and saved here.
// On its own (npm run dev, or opened directly) none of this does anything.

import { cleanAccount, mainSide, type Account } from './skills';
import type { State } from './state';

export const BOARD = 'clicker-ascended'; // demo-site src/leaderboards.js
export const REPORT_EVERY = 60_000;

/** What the leaderboard keeps: all ascended potatoes ever earned (spent ones too), then all potatoes, and the side the farm is about (its badge). */
export function scoreMessage(s: State): string {
  const side = mainSide(s);
  return JSON.stringify({ type: 'score', board: BOARD, value: s.ascended, extra: { potatoes: Math.floor(s.earned), ...(side && { side }) } });
}

/** Sends the score when it changed: now(), or every() which waits REPORT_EVERY between reports. */
export function createReporter(post: (message: string) => void) {
  let last = '';
  let lastAt = -Infinity;
  const now = (s: State, time: number): void => {
    if (s.earned < 1) return; // nothing to show yet
    const message = scoreMessage(s);
    if (message === last) return;
    last = message;
    lastAt = time;
    post(message);
  };
  const every = (s: State, time: number): void => {
    if (time - lastAt >= REPORT_EVERY) now(s, time);
  };
  return { now, every };
}

export const ACHIEVEMENTS_EVERY = 10_000;
const ANSWER_WAIT = 10_000; // ms for the site to clear the account, or to save skills
const ASK_AGAIN = 10_000; // ms between two questions while the site hasn't said who is playing
export const SKILLS_EVERY = 3000; // ms between two saves: purchases in between go together

/** Sends all unlocked achievements when there are new ones: now(), or every() which waits ACHIEVEMENTS_EVERY. */
export function createAchievementReporter(post: (message: string) => void) {
  let sent = 0;
  let lastAt = -Infinity;
  const now = (s: State, time: number): void => {
    if (s.achievements.length <= sent) return; // they are never lost
    sent = s.achievements.length;
    lastAt = time;
    post(JSON.stringify({ type: 'achievements', ids: s.achievements }));
  };
  const every = (s: State, time: number): void => {
    if (time - lastAt >= ACHIEVEMENTS_EVERY) now(s, time);
  };
  return { now, every };
}

/** Sends the most clicks in one second when it's beaten: now(), or every() which waits ACHIEVEMENTS_EVERY. */
export function createSpeedReporter(post: (message: string) => void) {
  let sent = 0;
  let lastAt = -Infinity;
  const now = (s: State, time: number): void => {
    if (s.best_speed <= sent) return;
    sent = s.best_speed;
    lastAt = time;
    post(JSON.stringify({ type: 'click-speed', best: sent }));
  };
  const every = (s: State, time: number): void => {
    if (time - lastAt >= ACHIEVEMENTS_EVERY) now(s, time);
  };
  return { now, every };
}

/** Whether the site has said who is playing. Until it has, "no account" doesn't mean signed out. */
export type AccountAnswer = 'known' | 'waiting' | 'failed' | 'away'; // away: the game runs without the site

interface GameBoards {
  available: boolean;
  open(el: HTMLElement, tabs: { label: string; id: string; shared: boolean }[]): void;
}

/** The site's page around the game, or null when there is none. */
export function sitePage(): Window | null {
  try {
    if (window.parent !== window && window.parent.location.origin === location.origin) return window.parent;
  } catch {
    // embedded on another site
  }
  return null;
}

/** `skillsFailed`: the account couldn't save the latest skills, so they were undone. */
/** `hold`: while it's true nothing of this farm is reported (it may not be this player's). */
export function connectSite(state: () => State, skillsFailed: () => void, hold: () => boolean) {
  const page = sitePage();
  const post = (message: string) => page?.postMessage(message, location.origin);
  const reporter = createReporter(post);
  const achievements = createAchievementReporter(post);
  const speed = createSpeedReporter(post);
  let stopped = false; // while the account is being reset: nothing of the old farm may follow
  const report = () => {
    if (stopped || hold()) return;
    reporter.now(state(), Date.now());
    achievements.now(state(), Date.now());
    speed.now(state(), Date.now());
  };
  const tick = () => {
    if (!page || stopped || hold()) return;
    reporter.every(state(), Date.now());
    achievements.every(state(), Date.now());
    speed.every(state(), Date.now());
    if (!known && document.visibilityState === 'visible' && Date.now() - askedAt >= ASK_AGAIN) loadSkills();
  };

  if (page) {
    document.documentElement.classList.add('on-site'); // room for the site's Exit fullscreen button
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') report();
    });
    // the site says this when the player leaves fullscreen: its own list is in view again
    window.addEventListener('message', (event) => {
      if (event.origin === location.origin && typeof event.data === 'string' && event.data.includes('"pause"')) report();
    });

    // at Christmas, snow behind the farm (the site's games/shared/season.js)
    const snow = document.createElement('script');
    snow.src = '../shared/season.js';
    snow.dataset.into = 'body';
    document.head.appendChild(snow);

    // the leaderboard screen every game on the site shares
    const script = document.createElement('script');
    script.src = '../shared/boards.js';
    script.addEventListener('load', () => {
      const boards = (window as unknown as { gameBoards?: GameBoards }).gameBoards;
      if (!boards?.available) return;
      document.querySelector<HTMLElement>('#board-btn')!.hidden = false;
      const popup = document.querySelector<HTMLElement>('#board-popup')!;
      popup.addEventListener('toggle', (event) => {
        if ((event as ToggleEvent).newState !== 'open') return;
        report();
        boards.open(document.querySelector<HTMLElement>('#board')!, [{ label: 'Ascended potatoes', id: BOARD, shared: true }]);
      });
    });
    document.head.appendChild(script);
  }

  /** Posts a question to the site and waits for the answer of that type; null when none comes. */
  const ask = (question: object, type: string): Promise<any> =>
    new Promise((resolve) => {
      const done = (answer: any) => {
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        resolve(answer);
      };
      const onMessage = (event: MessageEvent) => {
        if (event.origin !== location.origin || event.source !== page || typeof event.data !== 'string') return;
        if (event.data.includes(`"${type}"`)) done(JSON.parse(event.data));
      };
      const timer = setTimeout(() => done(null), ANSWER_WAIT);
      window.addEventListener('message', onMessage);
      post(JSON.stringify(question));
    });

  /** Clears what the player's account keeps of this game. False when that didn't work. */
  const resetAccount = async (): Promise<boolean> => {
    if (!page) return true;
    stopped = true;
    await saving;
    const ok = (await ask({ type: 'reset' }, 'reset-done'))?.ok === true;
    stopped = ok; // after a success the page reloads
    return ok;
  };

  // ── The achievement tree, kept on the account ─────────────
  // A purchase counts at once and is saved in the background. If that fails it's undone.

  let confirmed: Account | null = state().account; // what the account surely has
  let dirty = false;
  let saving: Promise<boolean> | null = null;
  let savedAt = -Infinity;
  let hurry = () => {}; // ends the wait between two saves

  const fromAccount = (answer: any): Account | null => {
    const account = cleanAccount(answer?.account);
    // achievements unlocked just now may not be on the account yet
    return account && { ...account, points: Math.max(account.points, state().achievements.length) };
  };
  let known = !page; // the site has answered
  let askedAt = 0;
  let firstAskedAt = 0;
  const loadSkills = (): void => {
    askedAt = Date.now();
    firstAskedAt ||= askedAt;
    post(JSON.stringify({ type: 'skills-query' }));
  };
  // no answer at all: the page around the game may be older than the game
  const accountAnswer = (): AccountAnswer => (!page ? 'away' : known ? 'known' : Date.now() - firstAskedAt < ANSWER_WAIT / 2 ? 'waiting' : 'failed');
  if (page) {
    // the answer, and also sent by itself when the player signs in or out
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin || event.source !== page || typeof event.data !== 'string' || !event.data.includes('"skills"')) return;
      const answer = JSON.parse(event.data);
      if (answer.type !== 'skills' || !answer.ok || saving || stopped) return; // not ok: unknown, keep the last one
      known = true;
      confirmed = fromAccount(answer);
      state().account = confirmed;
    });
  } else {
    state().account = confirmed = null; // there's no account without the site
    document.documentElement.classList.add('away');
  }

  /** Saves the skills as they are now (several quick purchases as one). False: it failed, and they're back as they were. */
  const saveSkills = (): Promise<boolean> => {
    dirty = true;
    return (saving ??= (async () => {
      let ok = true;
      while (dirty && ok) {
        const wait = savedAt + SKILLS_EVERY - Date.now();
        if (wait > 0) {
          await new Promise<void>((resolve) => {
            hurry = resolve;
            setTimeout(resolve, wait);
          });
        }
        dirty = false;
        savedAt = Date.now();
        const { account, achievements: ids } = state();
        if (!account) break;
        const answer = await ask({ type: 'skills-save', skills: account.skills, tree: account.tree, achievements: ids }, 'skills-saved');
        if (answer?.ok) {
          confirmed = fromAccount(answer);
          if (!dirty) state().account = confirmed;
        } else ok = false;
      }
      saving = null;
      if (!ok) {
        dirty = false;
        state().account = confirmed;
        skillsFailed();
        loadSkills(); // maybe they changed on another device, or the player is signed out
      }
      return ok;
    })());
  };
  /** Waits for the last purchases to be on the account. */
  const skillsSaved = async (): Promise<boolean> => {
    hurry();
    return saving ?? true;
  };
  for (const type of ['pagehide', 'visibilitychange']) (type === 'pagehide' ? window : document).addEventListener(type, () => document.visibilityState === 'hidden' && hurry());

  return { report, tick, resetAccount, loadSkills, accountAnswer, saveSkills, skillsSaved };
}
