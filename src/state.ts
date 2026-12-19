// The player's progress, and saving / loading it in localStorage.
// The JSON shape matches the old Python version, so old saves still load.

import { ACHIEVEMENTS, BUILDINGS, SHOP_ITEMS, UPGRADES } from './data';

export const SAVE_KEY = 'potato_save';

export interface State {
  cookies: number;
  clicks: number;
  buildings: Record<string, number>; // building id -> owned
  upgrades: string[]; // bought upgrade ids
  achievements: string[]; // unlocked achievement ids
  earned: number; // all time
  click_earned: number; // all time, from clicks
  best_speed: number; // most clicks in one second (clicks.ts)
  shave_stage: number;
  shave_ready_at: number; // ms timestamp, kept secret: the player only sees the next three
  regrow_start: number; // ms timestamp: when it began growing (the boost's end)
  regrow_from: number; // ms timestamp: the skin can't be back before this
  regrow_by: number; // ms timestamp: it's surely back by then
  boost_until: number; // ms timestamp
  boosts: number;
  run_earned: number; // since the last ascension
  ascended: number; // ascended potatoes, all ever earned (the production bonus uses these)
  ascended_spent: number; // spent in the ascension shop
  shop: Record<string, number>; // ascension shop item id -> level
  ascensions: number;
  pending: number; // offline potatoes not collected yet
  last_save: number; // ms timestamp
}

export function newState(now: number): State {
  const buildings: Record<string, number> = {};
  for (const b of BUILDINGS) buildings[b.id] = 0;
  const shop: Record<string, number> = {};
  for (const item of SHOP_ITEMS) shop[item.id] = 0;
  return {
    cookies: 0,
    clicks: 0,
    buildings,
    upgrades: [],
    achievements: [],
    earned: 0,
    click_earned: 0,
    best_speed: 0,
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
    shop,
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

  const { buildings, shop, ...rest } = data;
  for (const key of Object.keys(state) as (keyof State)[]) {
    if (key !== 'buildings' && key !== 'shop' && key in rest && rest[key] !== undefined) {
      (state as any)[key] = rest[key];
    }
  }
  for (const b of BUILDINGS) state.buildings[b.id] = buildings?.[b.id] ?? 0;
  for (const item of SHOP_ITEMS) state.shop[item.id] = shop?.[item.id] ?? 0;

  // Night Watch used to be ten one-time upgrades, offline1 to offline10: each becomes a level
  state.shop['night-watch'] += state.upgrades.filter((id) => /^offline\d+$/.test(id)).length;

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

let resetting = false;

export function load(): State {
  return fromSave(localStorage.getItem(SAVE_KEY), Date.now());
}

export function save(state: State): void {
  if (resetting) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

/** Wipe the save; nothing is saved again until the page reloads. */
export function wipeSave(): void {
  resetting = true;
  localStorage.removeItem(SAVE_KEY);
}
