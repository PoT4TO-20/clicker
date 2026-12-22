// Starts the game: loads the save, builds the page, and handles clicks and timers.

import type { Building, Upgrade } from './data';
import { createClicks, heatOf } from './clicks';
import {
  MINUTE,
  addPotatoes,
  applyOffline,
  ascend,
  ascendGain,
  autoRate,
  boostActive,
  boostMult,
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
import { connectSite, sitePage } from './site';
import { buyAscended, phasesBought, switchSacrifice, whyNotOpen, whyNotPoints } from './skills';
import { createSkillsWindow } from './skills-window';
import type { Account } from './skills';
import { SAVE_KEY, fromSave, load, renewTree, save, stopSaving, wipeSave, type State } from './state';
import { createSync, type AccountSave } from './sync';
import { createUi } from './ui';

const state = load();
let lastShave = 0;

const ui = createUi(() => state, { buy, buyUpgrade });
const render = () => {
  ui.render(Date.now(), lastShave);
  skills.render();
};
const site = connectSite(() => state, () => {
  skills.say('Your account couldn’t be reached, so that skill wasn’t bought. Try again in a minute.');
  render();
}, () => !started || sync.undecided());

// The farm on the account: played on on another device, or the player chooses between two
let started = false;
let paused = false; // the player is somewhere else: see tick()
let stale = false; // and played on in another tab meanwhile
const farmChoice = document.querySelector<HTMLDialogElement>('#farm-choice')!;
const farmError = document.querySelector<HTMLElement>('#farm-error')!;
const farmButtons = { here: document.querySelector<HTMLButtonElement>('#farm-here')!, account: document.querySelector<HTMLButtonElement>('#farm-account')! };
const sync = createSync(() => state, sitePage(), () => !paused, {
  ask(account: AccountSave | null, choose) {
    const now = Date.now();
    describeFarm(farmButtons.here, state, now);
    describeFarm(farmButtons.account, account?.save ? fromSave(account.save, now) : null, account?.at ?? now);
    farmError.hidden = true;
    for (const farm of ['here', 'account'] as const) {
      farmButtons[farm].disabled = false;
      farmButtons[farm].onclick = async () => {
        farmButtons.here.disabled = farmButtons.account.disabled = true;
        farmError.hidden = true;
        if (await choose(farm)) return; // closed by asked(), or the page reloads
        farmError.hidden = false;
        farmButtons.here.disabled = farmButtons.account.disabled = false;
      };
    }
    if (!farmChoice.open) farmChoice.showModal();
  },
  asked: () => farmChoice.close(),
});
function describeFarm(button: HTMLElement, farm: State | null, at: number): void {
  const ago = Date.now() - at;
  const count = farm ? Object.values(farm.buildings).reduce((a, b) => a + b, 0) : 0;
  const lines = farm
    ? [`${fmtNum(farm.cookies)} potatoes`, `${fmtNum(count)} ${count === 1 ? 'building' : 'buildings'}`, `${fmtNum(farm.earned)} earned in total`, ...(farm.ascensions ? [`${fmtNum(farm.ascensions)} ${farm.ascensions === 1 ? 'ascension' : 'ascensions'}`] : [])]
    : ['Starts from zero'];
  button.querySelector('.farm-about')!.replaceChildren(...lines.map((line) => Object.assign(document.createElement('span'), { textContent: line })));
  button.querySelector('.farm-when')!.textContent = !farm ? '' : ago < MINUTE ? 'Played just now' : `Saved ${fmtDuration(ago)} ago`;
}

// Where the farm is saved, under the stats
const onSite = sitePage() !== null;
const SAVE_NOTES = {
  off: onSite ? '' : 'Your farm is saved in this browser only.',
  'signed-out': 'Your farm is saved in this browser only. Sign in to continue on your other devices.',
  on: 'Your farm is saved on your account, so you can continue on your other devices.',
  failed: 'Your account can’t be reached right now. Your farm is saved in this browser.',
};
const saveNote = document.querySelector<HTMLElement>('#save-note')!;

// The Skills window. The achievement tree is on the account, the ascended one in the save.
const skills = createSkillsWindow(() => state, {
  buyPoints(skill) {
    if (whyNotPoints(state, skill)) return;
    changeAccount({ skills: [...state.account!.skills, skill.id] });
  },
  openTree() {
    if (!whyNotOpen(state)) changeAccount({ tree: true });
  },
  buyAscended(skill) {
    if (!buyAscended(state, skill)) return;
    skills.say('');
    save(state);
    render();
  },
  toggle(skill) {
    switchSacrifice(state, skill);
    save(state);
    render();
  },
  opened: () => void site.loadSkills(),
  accountAnswer: () => site.accountAnswer(),
});
function changeAccount(change: Partial<Account>): Promise<boolean> {
  state.account = { ...state.account!, ...change };
  skills.say('');
  render();
  return site.saveSkills();
}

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

/** The most seconds the Autoclicker makes up for at once: slow timers of a tab in the background, not a computer that slept. */
const AUTO_CATCH_UP = 300;

/** Only a game in front of the player runs. Otherwise the farm counts as closed. */
const inFocus = (): boolean => document.visibilityState === 'visible' && document.hasFocus();
const pauseCover = document.querySelector<HTMLElement>('#paused')!;

function pause(): void {
  save(state);
  site.report();
  sync.leaving();
  paused = true;
  pauseCover.hidden = false;
}

function comeBack(): void {
  paused = false;
  pauseCover.hidden = true;
  collectAway();
  sync.back();
}

function tick(): void {
  if (!inFocus()) {
    if (!paused) pause();
    return;
  }
  if (stale) {
    stopSaving();
    location.reload();
    return;
  }
  const now = Date.now();
  if (paused || now - state.last_save > MINUTE) comeBack(); // also a computer that slept
  const seconds = Math.min(now - state.last_save, offlineLimit(state)) / 1000;
  state.last_save = now;
  const boost = boostMult(state, now);
  addPotatoes(state, cps(state) * seconds * boost);
  // the Autoclicker: no clicks of the player's, so it counts for none of the click stats
  const clicked = autoRate(state, boostActive(state, now)) * Math.min(seconds, AUTO_CATCH_UP) * boost;
  if (clicked) {
    addPotatoes(state, clicked);
    state.auto_earned += clicked;
  }
  const fresh = checkAchievements(state);
  for (const a of fresh) ui.showToast(a);
  if (fresh.length && state.account) state.account = { ...state.account, points: Math.max(state.account.points, state.achievements.length) };
  render();
  site.tick();
  sync.tick();
  const note = SAVE_NOTES[sync.status()];
  if (saveNote.textContent !== note) saveNote.textContent = note;
}

// ── Potato: click for potatoes, right-click or hold to shave ─

const potato = document.querySelector<HTMLButtonElement>('#cookie')!;

potato.addEventListener('click', (event) => {
  if (held && event.detail > 0) return; // the end of a long press (detail 0: the keyboard)
  if (!event.isTrusted) return; // made by a script
  const moved = event.clientX !== lastClick.x || event.clientY !== lastClick.y;
  lastClick = { x: event.clientX, y: event.clientY };
  const refused = clicks.add(event.timeStamp, moved, Date.now());
  showSpeed();
  if (refused) return; // an autoclicker's pace or rhythm, or too long a fast pace (clicks.ts)
  state.click_minutes = clicks.minutes();
  state.click_seconds = clicks.seconds();
  state.best_speed = Math.max(state.best_speed, clicks.record(event.timeStamp));
  const now = Date.now();
  const hot = heatOf(clicks.speed(event.timeStamp)) >= 2; // orange
  const gained = clickPower(state, { hot, boosted: boostActive(state, now) }) * boostMult(state, now);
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
clicks.restore(state.click_minutes, Date.now(), state.click_seconds); // a reload doesn't start the longer stretches over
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
    sync.forget();
    wipeSave();
    location.reload();
    return;
  }
  resetError.hidden = false;
  resetYes.disabled = false;
});

// played on in another tab: this one has an older farm
window.addEventListener('storage', (event) => {
  if (event.key === SAVE_KEY && event.newValue !== null && paused) stale = true;
});
// reset in another tab: this one would save the old farm again
window.addEventListener('storage', (event) => {
  if (event.key !== SAVE_KEY || event.newValue !== null) return;
  wipeSave();
  location.reload();
});

// Taking skills back is free, and only possible here
const ascendYes = document.querySelector<HTMLButtonElement>('#ascend-yes')!;
const ascendError = document.querySelector<HTMLElement>('#ascend-error')!;
const backPoints = document.querySelector<HTMLInputElement>('#back-points')!;
const backAscended = document.querySelector<HTMLInputElement>('#back-ascended')!;
document.querySelector('#ascend-confirm')!.addEventListener('beforetoggle', (event) => {
  if ((event as ToggleEvent).newState !== 'open') return;
  backPoints.checked = backAscended.checked = false;
  ascendError.hidden = true;
  backPoints.closest('label')!.hidden = !state.account?.skills.length;
  backAscended.closest('label')!.hidden = !phasesBought(state);
});
ascendYes.addEventListener('click', async () => {
  if (ascendGain(state) < 1) return;
  ascendYes.disabled = true;
  ascendError.hidden = true;
  const takeBack = backPoints.checked && state.account;
  const saved = site.skillsSaved();
  if (takeBack) void changeAccount({ skills: [] });
  // an old purchase that fails to save only undoes itself; taking back has to work
  const ok = takeBack ? await site.skillsSaved() : (await saved, true);
  if (!ok) {
    ascendError.hidden = false;
    ascendYes.disabled = false;
    return;
  }
  ascend(state, backAscended.checked);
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
  tellRefund();
});

// Once, when the ascended tree has changed: everything spent in it came back
const refund = document.querySelector<HTMLDialogElement>('#refund')!;
function tellRefund(): void {
  if (!state.refunded && !state.points_back) return;
  document.querySelector<HTMLElement>('#refund-ascended')!.hidden = !state.refunded;
  document.querySelector<HTMLElement>('#refund-points')!.hidden = !state.points_back;
  document.querySelector('#refund-amount')!.textContent = fmtNum(state.refunded);
  if (!refund.open) refund.showModal();
}
refund.addEventListener('close', () => {
  state.refunded = 0;
  state.points_back = false;
  save(state);
});
for (const button of refund.querySelectorAll('button')) button.addEventListener('click', () => refund.close());
document.querySelector('#refund-look')!.addEventListener('click', () => document.querySelector<HTMLElement>('#skills-popup')!.showPopover());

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

// not while paused: another tab may have played on
const keep = () => !paused && save(state);
setInterval(keep, 5000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') keep();
});
window.addEventListener('pagehide', keep);

// Testing helper (only in `npm run dev`, left out of the built game): give(10000000)
if (import.meta.env.DEV) {
  (window as any).give = (amount: number) => {
    addPotatoes(state, amount);
    render();
  };
}

// ── Start ───────────────────────────────────────────────────

// The account may have a newer farm: then the page reloads with it before anything grows here
function start(): void {
  started = true;
  collectAway();
  render();
  site.report();
  setInterval(tick, 10);
}

/** What the farm earned while the player was away. */
function collectAway(): void {
  const offline = applyOffline(state, Date.now());
  renewTree(state); // after the time away, which the old skills still count for
  // plus offline potatoes from an earlier visit that were never collected
  const gained = offline.gained + state.pending;
  state.pending = 0;

  if ((offline.away > MINUTE || welcome.open) && gained > 0) {
    state.pending = gained;
    save(state);
    document.querySelector('#welcome-away')!.textContent = fmtDuration(offline.away);
    document.querySelector('#welcome-earned')!.textContent = fmtNum(gained);
    document.querySelector('#welcome-note')!.textContent =
      offline.away > offline.counted ? `Only the first ${fmtDuration(offline.counted)} counted.` : '';
    if (!welcome.open) welcome.showModal();
  } else {
    addPotatoes(state, gained);
    tellRefund();
  }
}
render();
site.loadSkills();
void sync.start().then(start);
