// Starts the game: loads the save, builds the page, and handles clicks and timers.

import type { Building, ShopItem, Upgrade } from './data';
import { createClicks } from './clicks';
import {
  MINUTE,
  addPotatoes,
  applyOffline,
  ascend,
  ascendGain,
  boostMult,
  buyShopItem as buyShopItemRule,
  buyUpgrade as buyUpgradeRule,
  checkAchievements,
  clickPower,
  cost,
  cps,
  fmtDuration,
  fmtNum,
  offlineLimit,
  shaveReady,
  shaveStages,
  startBoost,
} from './game';
import { connectSite } from './site';
import { SAVE_KEY, load, save, wipeSave } from './state';
import { createUi } from './ui';

const state = load();
let lastShave = 0;

const ui = createUi(() => state, { buy, buyUpgrade, buyShopItem });
const render = () => ui.render(Date.now(), lastShave);
const site = connectSite(() => state);

function buy(building: Building): void {
  const price = cost(state, building);
  if (state.cookies < price) return;
  state.cookies -= price;
  state.buildings[building.id] += 1;
  render();
}

function buyUpgrade(upgrade: Upgrade): void {
  if (buyUpgradeRule(state, upgrade)) render();
}

function buyShopItem(item: ShopItem): void {
  if (buyShopItemRule(state, item)) render();
}

function tick(): void {
  const now = Date.now();
  const seconds = Math.min(now - state.last_save, offlineLimit(state)) / 1000;
  state.last_save = now;
  addPotatoes(state, cps(state) * seconds * boostMult(state, now));
  for (const a of checkAchievements(state)) ui.showToast(a);
  render();
  site.tick();
}

// ── Potato: click for potatoes, right-click or hold to shave ─

const potato = document.querySelector<HTMLButtonElement>('#cookie')!;

potato.addEventListener('click', (event) => {
  if (held && event.detail > 0) return; // the end of a long press (detail 0: the keyboard)
  if (!event.isTrusted) return; // made by a script
  const moved = event.clientX !== lastClick.x || event.clientY !== lastClick.y;
  lastClick = { x: event.clientX, y: event.clientY };
  const refused = clicks.add(event.timeStamp, moved);
  showSpeed();
  if (refused) return; // an autoclicker's pace or rhythm (clicks.ts)
  state.best_speed = Math.max(state.best_speed, clicks.record(event.timeStamp));
  const gained = clickPower(state) * boostMult(state, Date.now());
  addPotatoes(state, gained);
  state.clicks += 1;
  state.click_earned += gained;
  render();
  ui.showFloat(event.clientX, event.clientY, gained);
});

// holding Enter would click on and on
potato.addEventListener('keydown', (event) => {
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
});

// The clicks-per-second circle: drawn every frame while there's something to see
const clicks = createClicks();
let lastClick = { x: 0, y: 0 }; // where it was
let speedShowing = false;
function showSpeed(): void {
  if (speedShowing) return;
  speedShowing = true;
  const frame = () => {
    const now = performance.now();
    speedShowing = ui.renderSpeed(now, clicks.speed(now), clicks.refused(now));
    if (speedShowing) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

potato.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (touching) holdShave(event.clientX, event.clientY);
  else shave(event.clientX, event.clientY);
});

// Touch screens: hold the potato to shave it. Android also sends a contextmenu for
// a long press and iPhones don't, so whichever comes first counts, once per press.
const HOLD_MS = 500;
let touching = false;
let held = false; // this press already shaved
let holdTimer = 0;
let holdFrom = { x: 0, y: 0 };

function holdShave(x: number, y: number): void {
  clearTimeout(holdTimer);
  if (held) return;
  held = true;
  shave(x, y);
}
function endHold(): void {
  clearTimeout(holdTimer);
  touching = false;
}
potato.addEventListener('pointerdown', (event) => {
  clearTimeout(holdTimer);
  held = false;
  touching = event.pointerType === 'touch';
  if (!touching) return;
  const { clientX: x, clientY: y } = event;
  holdFrom = { x, y };
  holdTimer = window.setTimeout(() => holdShave(x, y), HOLD_MS);
});
potato.addEventListener('pointermove', (event) => {
  if (touching && Math.hypot(event.clientX - holdFrom.x, event.clientY - holdFrom.y) > 12) clearTimeout(holdTimer);
});
for (const type of ['pointerup', 'pointercancel']) potato.addEventListener(type, endHold);

function shave(x: number, y: number): void {
  // restart the shake animation
  potato.classList.remove('shake');
  void potato.offsetWidth;
  potato.classList.add('shake');
  setTimeout(() => potato.classList.remove('shake'), 400);

  const now = Date.now();
  if (!shaveReady(state, now) || now - lastShave < 1000) return;
  lastShave = now;

  state.shave_stage += 1;
  ui.dropPeels(x, y);

  if (state.shave_stage >= shaveStages(state)) startBoost(state, now, Math.random(), Math.random());
  render();
}

// ── Menu buttons ────────────────────────────────────────────

// The account first (leaderboard, profile), then this browser: if the site can't be reached, nothing is lost
const resetYes = document.querySelector<HTMLButtonElement>('#reset-yes')!;
const resetError = document.querySelector<HTMLElement>('#reset-error')!;
resetYes.addEventListener('click', async () => {
  resetYes.disabled = true;
  resetError.hidden = true;
  if (await site.resetAccount()) {
    wipeSave();
    location.reload();
    return;
  }
  resetError.hidden = false;
  resetYes.disabled = false;
});

// reset in another tab: this one would save the old farm again
window.addEventListener('storage', (event) => {
  if (event.key !== SAVE_KEY || event.newValue !== null) return;
  wipeSave();
  location.reload();
});

document.querySelector('#ascend-yes')!.addEventListener('click', () => {
  if (ascendGain(state) < 1) return;
  ascend(state);
  save(state);
  site.report(); // before the reload
  location.reload();
});

const welcome = document.querySelector<HTMLDialogElement>('#welcome')!;

document.querySelector('#welcome-ok')!.addEventListener('click', () => {
  addPotatoes(state, state.pending);
  state.pending = 0;
  save(state);
  welcome.close();
  render();
});

// ── Dark mode ───────────────────────────────────────────────
// index.html sets the first value before the page is drawn. The portfolio site
// uses the same "theme" key, so the game follows it when it's hosted there.

const root = document.documentElement;
const themeButton = document.querySelector<HTMLButtonElement>('#theme-btn')!;

function setTheme(theme: string): void {
  root.dataset.theme = theme;
  themeButton.querySelector('img')!.src = `icons/menu/${theme === 'dark' ? 'light' : 'dark'}.png`;
  themeButton.title = theme === 'dark' ? 'Light mode' : 'Dark mode';
}
setTheme(root.dataset.theme ?? 'light');

themeButton.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  localStorage.setItem('theme', next);
});
window.addEventListener('storage', (event) => {
  if (event.key === 'theme' && (event.newValue === 'dark' || event.newValue === 'light')) setTheme(event.newValue);
});

// ── Saving ──────────────────────────────────────────────────

setInterval(() => save(state), 5000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') save(state);
});
window.addEventListener('pagehide', () => save(state));

// Testing helper (only in `npm run dev`, left out of the built game): give(10000000)
if (import.meta.env.DEV) {
  (window as any).give = (amount: number) => {
    addPotatoes(state, amount);
    render();
  };
}

// ── Start ───────────────────────────────────────────────────

const offline = applyOffline(state, Date.now());
// plus offline potatoes from an earlier visit that were never collected
const gained = offline.gained + state.pending;
state.pending = 0;

if (offline.away > MINUTE && gained > 0) {
  state.pending = gained;
  save(state);
  document.querySelector('#welcome-away')!.textContent = fmtDuration(offline.away);
  document.querySelector('#welcome-earned')!.textContent = fmtNum(gained);
  document.querySelector('#welcome-note')!.textContent =
    offline.away > offline.counted ? `Only the first ${fmtDuration(offline.counted)} counted.` : '';
  welcome.showModal();
} else {
  addPotatoes(state, gained);
}

render();
site.report();
setInterval(tick, 10);
