// Everything on the page: building the shop / upgrade / achievement tiles,
// drawing the current state, and the little effects (toasts, +N, peels).

import { ACHIEVEMENTS, BUILDINGS, UPGRADES, type Achievement, type Building, type Upgrade } from './data';
import {
  ascendGain,
  ascendMult,
  boostActive,
  boostMult,
  buildingPower,
  cost,
  cps,
  fmtBonus,
  fmtRate,
  fmtTime,
  groupOf,
  SHAVE_STAGES,
  isUnlocked,
} from './game';
import type { State } from './state';

const KIND_ORDER = ['clicks', 'building', 'cps', 'earned'];

const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T =>
  root.querySelector<T>(selector)!;

const iconOf = (item: { icon: string | null; name: string }) => item.icon ?? item.name[0];

/** Set text only when it changed (render runs every 10 ms). */
function setText(el: HTMLElement, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

export interface Actions {
  buy(building: Building): void;
  buyUpgrade(upgrade: Upgrade): void;
}

export function createUi(state: () => State, actions: Actions) {
  const shopButtons: Record<string, HTMLButtonElement> = {};
  const upgradeButtons: Record<string, HTMLButtonElement> = {};
  const boughtTiles: Record<string, HTMLElement> = {};
  const achievementTiles: Record<string, HTMLElement> = {};
  const groups: Record<string, HTMLElement> = {};

  const status = $('#shave-status');
  const pipsBox = $('#shave-pips');
  const pips: HTMLElement[] = [];
  for (let i = 0; i < SHAVE_STAGES; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip';
    pipsBox.appendChild(pip);
    pips.push(pip);
  }

  // The potato gets more peeled with every shave: icons/cookie0.png (whole)
  // to cookie6.png (fully peeled, shown while the boost runs).
  const potatoImg = $<HTMLImageElement>('#cookie img');
  const stageSrc = (stage: number) => `icons/cookie${stage}.png`;
  for (let i = 1; i <= SHAVE_STAGES; i++) new Image().src = stageSrc(i); // preload: no flicker on the first shave
  const toasts = $('#toasts');

  // ── Build once ────────────────────────────────────────────

  for (const b of BUILDINGS) {
    const button = document.createElement('button');
    button.className = 'building';
    button.innerHTML = `
      <span class="b-name">${b.name}</span>
      <span class="b-owned"></span>
      <span class="b-cost"></span>
      <span class="b-rate"></span>`;
    button.addEventListener('click', () => actions.buy(b));
    $('#shop').appendChild(button);
    shopButtons[b.id] = button;
  }

  for (const u of [...UPGRADES].sort((a, b) => a.cost - b.cost)) {
    const button = document.createElement('button');
    button.className = 'upgrade';
    button.innerHTML = `
      <span class="u-icon">${iconOf(u)}</span>
      <span class="u-info">
        <span class="u-name">${u.name}</span>
        <span class="u-desc">${u.desc}</span>
        <span class="u-cost">${u.cost}</span>
      </span>`;
    button.addEventListener('click', () => actions.buyUpgrade(u));
    $('#upgrades').appendChild(button);
    upgradeButtons[u.id] = button;
  }

  const rows: Record<string, HTMLElement> = {};
  const addGroup = (id: string, title: string) => {
    const group = document.createElement('div');
    group.className = 'bought-group';
    group.innerHTML = `<h3>${title}</h3><div class="bought-row"></div>`;
    $('#bought').appendChild(group);
    groups[id] = group;
    rows[id] = $('.bought-row', group);
  };
  addGroup('clicks', 'Clicks');
  for (const b of BUILDINGS) addGroup(b.id, b.name);

  for (const u of UPGRADES) {
    const tile = document.createElement('div');
    tile.className = 'owned-up';
    tile.innerHTML = `
      <span class="a-icon">${iconOf(u)}</span>
      <span class="a-info">
        <span class="a-name">${u.name}</span>
        <span class="a-desc">${u.desc}</span>
      </span>`;
    rows[groupOf(u)].appendChild(tile);
    boughtTiles[u.id] = tile;
  }

  const sortedAchievements = [...ACHIEVEMENTS].sort(
    (a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.amount - b.amount,
  );
  for (const a of sortedAchievements) {
    const tile = document.createElement('div');
    tile.className = 'achievement locked';
    tile.innerHTML = `
      <span class="a-icon">?</span>
      <span class="a-info">
        <span class="a-name">???</span>
        <span class="a-desc">???</span>
      </span>`;
    $('#achievements').appendChild(tile);
    achievementTiles[a.id] = tile;
  }

  // ── Draw the current state ────────────────────────────────

  function render(now: number, lastShave: number): void {
    const s = state();

    setText($('#count'), `${Math.trunc(s.cookies)} potatoes`);
    setText($('#cps'), `potatoes per second: ${(cps(s) * boostMult(s, now)).toFixed(1)}`);

    for (const b of BUILDINGS) {
      const button = shopButtons[b.id];
      const price = cost(s, b);
      setText($('.b-owned', button), `Owned: ${s.buildings[b.id]}`);
      setText($('.b-cost', button), `${price} potatoes`);
      setText($('.b-rate', button), `${fmtRate(b.cps * buildingPower(s, b) * ascendMult(s))} per second`);
      button.disabled = s.cookies < price;
    }

    for (const g of Object.values(groups)) g.hidden = true;
    for (const u of UPGRADES) {
      const owned = s.upgrades.includes(u.id);
      const button = upgradeButtons[u.id];
      button.hidden = owned || !isUnlocked(s, u);
      button.disabled = s.cookies < u.cost;
      boughtTiles[u.id].hidden = !owned;
      if (owned) groups[groupOf(u)].hidden = false;
    }
    setText($('#bought-count'), `${s.upgrades.length} / ${UPGRADES.length}`);

    // Stats
    setText($('#stat-earned'), `${Math.trunc(s.earned)}`);
    setText($('#stat-clicks'), `${s.clicks}`);
    setText($('#stat-click-earned'), `${Math.trunc(s.click_earned)}`);
    setText($('#stat-building-earned'), `${Math.trunc(s.earned) - Math.trunc(s.click_earned)}`);
    setText($('#stat-boosts'), `${s.boosts}`);
    $('#stat-boosts-row').hidden = s.boosts === 0;

    // Ascension
    const gain = ascendGain(s);
    const noAscensions = s.ascensions === 0;
    $('#ascend-btn').hidden = gain < 1;
    setText($('#ascend-gain'), `${gain}`);
    setText($('#stat-ascensions'), `${s.ascensions}`);
    setText($('#stat-ascended'), `${s.ascended}`);
    setText($('#stat-ascend-bonus'), fmtBonus(s.ascended));
    $('#stat-ascensions-row').hidden = noAscensions;
    $('#stat-ascended-row').hidden = noAscensions;
    $('#stat-ascend-bonus-row').hidden = noAscensions;
    setText($('#ascend-bonus-now'), fmtBonus(s.ascended));
    setText($('#ascend-bonus-next'), fmtBonus(s.ascended + gain));

    // Achievements
    for (const a of ACHIEVEMENTS) {
      const tile = achievementTiles[a.id];
      const unlocked = s.achievements.includes(a.id);
      tile.className = unlocked ? 'achievement' : 'achievement locked';
      setText($('.a-icon', tile), unlocked ? iconOf(a) : '?');
      setText($('.a-name', tile), unlocked ? a.name : '???');
      setText($('.a-desc', tile), unlocked ? a.desc : '???');
    }
    setText($('#ach-count'), `${s.achievements.length} / ${ACHIEVEMENTS.length}`);

    // Shaving boost
    const boosted = boostActive(s, now);
    status.className = boosted ? 'boost' : '';
    const statusText = boosted ? `2X Income Boost\n${fmtTime(s.boost_until - now)} left` : '';
    if (status.innerText !== statusText) status.innerText = statusText;

    pipsBox.hidden = s.shave_stage === 0 || now - lastShave > 5000;
    pips.forEach((pip, i) => (pip.className = i < s.shave_stage ? 'pip done' : 'pip'));

    const src = stageSrc(boosted ? SHAVE_STAGES : s.shave_stage);
    if (potatoImg.getAttribute('src') !== src) potatoImg.setAttribute('src', src);

    document.body.classList.toggle('boosted', boosted);
  }

  // ── Effects ───────────────────────────────────────────────

  function showToast(a: Achievement): void {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="t-icon">${iconOf(a)}</span>
      <span class="t-text">
        <span class="t-title">Achievement unlocked</span>
        <span class="t-name">${a.name}</span>
      </span>`;
    toasts.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  function showFloat(x: number, y: number, amount: number): void {
    const el = document.createElement('span');
    el.className = 'float-text';
    el.textContent = `+${amount.toFixed(1)}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  function dropPeels(x: number, y: number): void {
    for (let n = 0; n < 3; n++) {
      const piece = document.createElement('span');
      piece.className = 'peel blob';
      piece.style.left = `${x}px`;
      piece.style.top = `${y}px`;
      piece.style.setProperty('--dx', `${randomBetween(-60, 60)}px`);
      piece.style.setProperty('--rot', `${randomBetween(-270, 270)}deg`);
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 1000);
    }
  }

  return { render, showToast, showFloat, dropPeels };
}

export function randomBetween(a: number, b: number): number {
  return a + (b - a) * Math.random();
}
