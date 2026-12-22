// The player's progress, and saving / loading it in localStorage.
// The JSON shape matches the old Python version, so old saves still load.

import { ACHIEVEMENTS, BUILDINGS, UPGRADES } from './data';
import { cleanMinutes, cleanSeconds, type ClickMinutes, type ClickSeconds } from './clicks';
import { cleanAccount, cleanSkills, cleanSwitched, skillsCost, takeBackAscended, type Account } from './skills';

export const SAVE_KEY = 'potato_save';

/** Goes up when the ascended tree changes so much that everyone chooses again (renewTree). */
export const TREE_VERSION = 3;

export interface State {
  cookies: number;
  clicks: number;
  buildings: Record<string, number>; // building id -> owned
  upgrades: string[]; // bought upgrade ids
  achievements: string[]; // unlocked achievement ids
  earned: number; // all time
  click_earned: number; // all time, from clicks
  auto_earned: number; // all time, from the Autoclicker skill
  best_speed: number; // most clicks in one second (clicks.ts)
  click_minutes: ClickMinutes; // counted clicks per minute of the clock, the last hour (clicks.ts)
  click_seconds: ClickSeconds; // and per second, the last minute
  shave_stage: number;
  shave_ready_at: number; // ms timestamp, kept secret: the player only sees the next three
  regrow_start: number; // ms timestamp: when it began growing (the boost's end)
  regrow_from: number; // ms timestamp: the skin can't be back before this
  regrow_by: number; // ms timestamp: it's surely back by then
  boost_until: number; // ms timestamp
  boosts: number;
  run_earned: number; // since the last ascension
  ascended: number; // ascended potatoes, all ever earned (the production bonus uses these)
  ascended_spent: number; // spent in the ascended skill tree
  skills: Record<string, number>; // ascended skill id -> phases; replaced, never changed in place (skills.ts)
  switched: string[]; // the sacrifices switched on; replaced too
  tree_version: number; // the ascended tree the skills were bought in
  account: Account | null; // the achievement tree as the account last had it, or null signed out; replaced too
  refunded: number; // ascended potatoes given back because the tree changed, until the player has been told
  points_back: boolean; // the site gave the skill points back too; until the player has been told
  ascensions: number;
  pending: number; // offline potatoes not collected yet
  last_save: number; // ms timestamp
}

export function newState(now: number): State {
  const buildings: Record<string, number> = {};
  for (const b of BUILDINGS) buildings[b.id] = 0;
  return {
    cookies: 0,
    clicks: 0,
    buildings,
    upgrades: [],
    achievements: [],
    earned: 0,
    click_earned: 0,
    auto_earned: 0,
    best_speed: 0,
    click_minutes: {},
    click_seconds: {},
    shave_stage: 0,
    shave_ready_at: 0,
    regrow_start: 0,
    regrow_from: 0,
    regrow_by: 0,
    boost_until: 0,
    boosts: 0,
    run_earned: 0,
    ascended: 0,
    ascended_spent: 0,
    skills: {},
    switched: [],
    tree_version: TREE_VERSION,
    account: null,
    refunded: 0,
    points_back: false,
    ascensions: 0,
    pending: 0,
    last_save: now,
  };
}

/** Save fields over the defaults: anything missing keeps its default. */
export function fromSave(text: string | null, now: number): State {
  const state = newState(now);
  if (text === null) return state;

  let data: Partial<State>;
  try {
    data = JSON.parse(text);
  } catch {
    return state;
  }

  const { buildings, skills, switched, tree_version, account, ...rest } = data;
  for (const key of Object.keys(state) as (keyof State)[]) {
    if (key in rest && (rest as any)[key] !== undefined) {
      (state as any)[key] = (rest as any)[key];
    }
  }
  for (const b of BUILDINGS) state.buildings[b.id] = buildings?.[b.id] ?? 0;

  state.account = cleanAccount(account);
  state.click_minutes = cleanMinutes(state.click_minutes, now);
  state.click_seconds = cleanSeconds(state.click_seconds, now);
  if (skills === undefined) {
    // from before the skill trees: the old ascension shop gives every ascended potato back
    state.refunded = state.ascended_spent;
    state.ascended_spent = 0;
  } else {
    state.skills = cleanSkills(skills);
    state.switched = cleanSwitched(switched, state.skills);
    state.tree_version = tree_version ?? 1;
    // with version 2 the site gave the achievement skills back too (demo-site server/stats.js)
    if (state.tree_version < 2) state.points_back = !!state.account?.skills.length;
    // an older tree had other prices: what was really spent stays until renewTree()
    if (state.tree_version === TREE_VERSION) state.ascended_spent = skillsCost(state.skills);
  }

  // A save from before the timer, with the skin still growing back: a window around its time
  if (!state.regrow_by && state.shave_ready_at > now) {
    state.regrow_from = state.shave_ready_at - 5 * 60_000;
    state.regrow_by = state.shave_ready_at + 5 * 60_000;
  }

  // Drop things that are no longer in the game, so the counters stay right
  const known = (list: { id: string }[]) => {
    const ids = new Set(list.map((x) => x.id));
    return (id: string) => ids.has(id);
  };
  state.upgrades = state.upgrades.filter(known(UPGRADES));
  state.achievements = state.achievements.filter(known(ACHIEVEMENTS));
  return state;
}

/**
 * The ascended tree isn't the one these skills were bought in: every ascended potato back.
 * Not in fromSave(): the old skills still count for the time the game was closed.
 */
export function renewTree(s: State): void {
  if (s.tree_version === TREE_VERSION) return;
  s.refunded += s.ascended_spent;
  takeBackAscended(s);
  s.tree_version = TREE_VERSION;
}

let resetting = false; // the page is about to reload, with another farm or none

export function load(): State {
  return fromSave(localStorage.getItem(SAVE_KEY), Date.now());
}

export function save(state: State): void {
  if (resetting) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

/** Nothing is saved any more until the page reloads. */
export function stopSaving(): void {
  resetting = true;
}

/** Another farm instead of this one, from the next load on. */
export function replaceSave(state: State): void {
  stopSaving();
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

/** Wipe the save; nothing is saved again until the page reloads. */
export function wipeSave(): void {
  resetting = true;
  localStorage.removeItem(SAVE_KEY);
}
