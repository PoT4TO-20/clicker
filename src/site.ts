// The portfolio site (demo-site), when the game runs inside it: reports the player's
// ascensions and total potatoes for the leaderboard, their achievements and best click speed for their profile,
// and shows that leaderboard in the game.
// On its own (npm run dev, or opened directly) none of this does anything.

import type { State } from './state';

export const BOARD = 'clicker-ascensions'; // demo-site src/leaderboards.js
export const REPORT_EVERY = 60_000;

/** What the leaderboard keeps: ascensions first, then all potatoes ever earned. */
export function scoreMessage(s: State): string {
  return JSON.stringify({ type: 'score', board: BOARD, value: s.ascensions, extra: { potatoes: Math.floor(s.earned) } });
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
const RESET_WAIT = 10_000; // ms for the site to clear the account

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

interface GameBoards {
  available: boolean;
  open(el: HTMLElement, tabs: { label: string; id: string; shared: boolean }[]): void;
}

/** The site's page around the game, or null when there is none. */
function sitePage(): Window | null {
  try {
    if (window.parent !== window && window.parent.location.origin === location.origin) return window.parent;
  } catch {
    // embedded on another site
  }
  return null;
}

export function connectSite(state: () => State) {
  const page = sitePage();
  const post = (message: string) => page?.postMessage(message, location.origin);
  const reporter = createReporter(post);
  const achievements = createAchievementReporter(post);
  const speed = createSpeedReporter(post);
  let stopped = false; // while the account is being reset: nothing of the old farm may follow
  const report = () => {
    if (stopped) return;
    reporter.now(state(), Date.now());
    achievements.now(state(), Date.now());
    speed.now(state(), Date.now());
  };
  const tick = () => {
    if (!page || stopped) return;
    reporter.every(state(), Date.now());
    achievements.every(state(), Date.now());
    speed.every(state(), Date.now());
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
        boards.open(document.querySelector<HTMLElement>('#board')!, [{ label: 'Ascensions', id: BOARD, shared: true }]);
      });
    });
    document.head.appendChild(script);
  }

  /** Clears what the player's account keeps of this game. False when that didn't work. */
  const resetAccount = (): Promise<boolean> => {
    if (!page) return Promise.resolve(true);
    stopped = true;
    return new Promise((resolve) => {
      const done = (ok: boolean) => {
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        stopped = ok; // after a success the page reloads
        resolve(ok);
      };
      const onMessage = (event: MessageEvent) => {
        if (event.origin !== location.origin || event.source !== page || typeof event.data !== 'string') return;
        if (event.data.includes('"reset-done"')) done(JSON.parse(event.data).ok === true);
      };
      const timer = setTimeout(() => done(false), RESET_WAIT);
      window.addEventListener('message', onMessage);
      post(JSON.stringify({ type: 'reset' }));
    });
  };

  return { report, tick, resetAccount };
}
