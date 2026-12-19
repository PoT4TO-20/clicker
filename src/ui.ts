// Everything on the page: building the shop / upgrade / achievement tiles,
// drawing the current state, and the little effects (toasts, +N, peels).

import {
  ACHIEVEMENTS,
  ACHIEVEMENT_SECTIONS,
  BUILDINGS,
  SHOP_ITEMS,
  UPGRADES,
  UPGRADE_SECTIONS,
  achievementSection,
  upgradeSection,
  type Achievement,
  type Building,
  type Section,
  type ShopItem,
  type Upgrade,
} from './data';
import {
  SHAVE_STAGES,
  ascendCost,
  ascendGain,
  ascendedBalance,
  boostActive,
  boostMult,
  boostMultValue,
  buildingRate,
  canAfford,
  canBuyShopItem,
  cost,
  cps,
  fmtBonus,
  fmtNum,
  fmtRate,
  fmtTime,
  isUnlocked,
  regrowth,
  shaveStages,
  shopCost,
  shopEffectText,
  shopLooks,
  shopMaxed,
} from './game';
import { FULL_RING, heatOf, type Refusal } from './clicks';
import { createFire } from './fire';
import { createSparks } from './sparks';
import { ICONS } from './icon-list';
import type { State } from './state';

const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T =>
  root.querySelector<T>(selector)!;

type IconFolder = 'buildings' | 'shop' | 'upgrades' | 'achievements';

/** The item's picture as HTML, or its first letter while it has none. */
const iconOf = (folder: IconFolder, item: { id: string; name: string }) =>
  ICONS.has(`${folder}/${item.id}`)
    ? `<img src="icons/${folder}/${item.id}.png" alt="" loading="lazy" draggable="false">`
    : item.name[0];


/** Set text only when it changed (render runs every 10 ms). */
function setText(el: HTMLElement, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

function setHidden(el: HTMLElement, hidden: boolean): void {
  if (el.hidden !== hidden) el.hidden = hidden;
}

interface SectionBox {
  box: HTMLElement;
  row: HTMLElement;
  count: HTMLElement;
}

/** A headed group of tiles: <div class="tile-section"><h3>Title <span/></h3><div class="tile-row"/></div> */
function makeSections(container: HTMLElement, sections: Section[]): Record<string, SectionBox> {
  const out: Record<string, SectionBox> = {};
  for (const sec of sections) {
    const box = document.createElement('div');
    box.className = 'tile-section';
    box.innerHTML = `<h3>${sec.title} <span class="section-count"></span></h3><div class="tile-row"></div>`;
    container.appendChild(box);
    out[sec.id] = { box, row: $('.tile-row', box), count: $('.section-count', box) };
  }
  return out;
}

/** The skin timer has no text on screen; these are for screen readers. */
const SKIN_LABELS = { no: 'The skin is growing back', maybe: 'The skin might be back: try a shave', ready: 'Ready to shave' };
/** What the ring's colour means, shown when you hover over it. */
const SKIN_ABOUT = {
  no: 'You can’t shave the potato yet. When the red ring runs out, its skin might be back.',
  maybe: 'Nobody knows until you try: shave it (right-click, or hold on a touch screen). No peel means not yet. When the yellow ring runs out, it’s surely back.',
  ready: 'The skin is back. Shave the whole potato (right-click, or hold on a touch screen) and everything earns more for a while.',
};

export interface Actions {
  buy(building: Building): void;
  buyUpgrade(upgrade: Upgrade): void;
  buyShopItem(item: ShopItem): void;
}

export function createUi(state: () => State, actions: Actions) {
  const shopButtons: Record<string, HTMLButtonElement> = {};
  const upgradeButtons: Record<string, HTMLButtonElement> = {};
  const boughtTiles: Record<string, HTMLElement> = {};
  const achievementTiles: Record<string, HTMLElement> = {};
  const shownUnlocked: Record<string, boolean> = {}; // what each achievement tile shows now

  const status = $('#shave-status');
  const regrow = $('#regrow');
  const pipsBox = $('#shave-pips');
  let pips: HTMLElement[] = [];

  // The potato gets more peeled with every shave: icons/cookie0.png (whole)
  // to cookie6.png (fully peeled, shown while the boost runs).
  const potatoImg = $<HTMLImageElement>('#cookie img');
  const stageSrc = (picture: number) => `icons/cookie${picture}.png`;
  for (let i = 1; i <= SHAVE_STAGES; i++) new Image().src = stageSrc(i); // preload: no flicker on the first shave
  const toasts = $('#toasts');
  const startSparks = createSparks($<HTMLCanvasElement>('#boost-fx canvas'), $('#cookie'), () => document.body.classList.contains('boosted'));

  // ── Build once ────────────────────────────────────────────

  for (const b of BUILDINGS) {
    const button = document.createElement('button');
    button.className = 'building';
    button.innerHTML = `
      <span class="b-icon">${iconOf('buildings', b)}</span>
      <span class="b-name">${b.name}</span>
      <span class="b-owned"></span>
      <span class="b-cost"></span>
      <span class="b-rate"></span>`;
    button.addEventListener('click', () => actions.buy(b));
    $('#shop').appendChild(button);
    shopButtons[b.id] = button;
  }

  // Ascension shop: the same kind of buttons, behind the second tab
  const itemButtons: Record<string, HTMLButtonElement> = {};
  for (const item of SHOP_ITEMS) {
    const button = document.createElement('button');
    button.className = 'building blessing';
    button.innerHTML = `
      <span class="b-icon">${iconOf('shop', item)}</span>
      <span class="b-name">${item.name}</span>
      <span class="b-owned"></span>
      <span class="b-desc">${item.desc}</span>
      <span class="b-cost"></span>
      <span class="b-rate"></span>`;
    button.addEventListener('click', () => actions.buyShopItem(item));
    $('#blessings').appendChild(button);
    itemButtons[item.id] = button;
  }

  const tabs = [$<HTMLButtonElement>('#tab-buildings'), $<HTMLButtonElement>('#tab-blessings')];
  const openTab = (open: HTMLButtonElement) => {
    for (const tab of tabs) {
      tab.ariaSelected = String(tab === open);
      tab.tabIndex = tab === open ? 0 : -1;
      setHidden($(`#${tab.getAttribute('aria-controls')}`), tab !== open);
    }
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => openTab(tab));
    tab.addEventListener('keydown', (event) => {
      const other = tabs[1 - i];
      if ((event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') || other.hidden) return;
      openTab(other);
      other.focus();
    });
  });

  const byCost = [...UPGRADES].sort((a, b) => a.cost - b.cost);

  // Upgrades to buy: one row, cheapest first
  const shopRow = document.createElement('div');
  shopRow.className = 'tile-row';
  $('#upgrades').appendChild(shopRow);
  let cardFor: Upgrade | null = null; // the upgrade the card under the list describes
  for (const u of byCost) {
    const button = document.createElement('button');
    button.className = 'upgrade';
    button.innerHTML = `<span class="u-icon">${iconOf('upgrades', u)}</span>`;
    button.setAttribute('aria-label', `${u.name}: ${u.desc}. ${fmtNum(u.cost)} potatoes`);
    button.addEventListener('click', () => actions.buyUpgrade(u));
    button.addEventListener('mouseenter', () => (cardFor = u));
    button.addEventListener('focus', () => (cardFor = u));
    button.addEventListener('mouseleave', () => (cardFor = null));
    button.addEventListener('blur', () => (cardFor = null));
    shopRow.appendChild(button);
    upgradeButtons[u.id] = button;
  }

  // Bought upgrades popup, same sections
  const boughtSections = makeSections($('#bought'), UPGRADE_SECTIONS);
  for (const u of byCost) {
    const tile = document.createElement('div');
    tile.className = 'owned-up';
    tile.innerHTML = `
      <span class="a-icon">${iconOf('upgrades', u)}</span>
      <span class="a-info">
        <span class="a-name">${u.name}</span>
        <span class="a-desc">${u.desc}</span>
      </span>`;
    boughtSections[upgradeSection(u)].row.appendChild(tile);
    boughtTiles[u.id] = tile;
  }
  const upgradesPerSection: Record<string, number> = {};
  for (const u of UPGRADES) upgradesPerSection[upgradeSection(u)] = (upgradesPerSection[upgradeSection(u)] ?? 0) + 1;

  // Achievements popup, in sections, smallest goal first
  const achSections = makeSections($('#achievements'), ACHIEVEMENT_SECTIONS);
  const achPerSection: Record<string, Achievement[]> = {};
  for (const a of ACHIEVEMENTS) { // data order: grouped by kind, smallest goal first
    const tile = document.createElement('div');
    tile.className = 'achievement locked';
    tile.innerHTML = `
      <span class="a-icon">?</span>
      <span class="a-info">
        <span class="a-name">???</span>
        <span class="a-desc">???</span>
      </span>`;
    const sec = achievementSection(a);
    achSections[sec].row.appendChild(tile);
    (achPerSection[sec] ??= []).push(a);
    achievementTiles[a.id] = tile;
  }

  // ── Draw the current state ────────────────────────────────

  function render(now: number, lastShave: number): void {
    const s = state();
    const boosted = boostActive(s, now);

    setText($('#count'), `${fmtNum(s.cookies)} potatoes`);
    setText($('#cps'), `potatoes per second: ${fmtRate(cps(s) * boostMult(s, now))}`);

    // Shop: unlocked buildings, then a couple of "???" teasers, the rest hidden
    const looks = shopLooks(s);
    BUILDINGS.forEach((b, i) => {
      const button = shopButtons[b.id];
      const look = looks[i];
      const mystery = look === 'mystery';
      const price = cost(s, b);
      setHidden(button, look === 'hidden');
      button.classList.toggle('mystery', mystery);
      setText($('.b-name', button), mystery ? '???' : b.name);
      setText($('.b-owned', button), mystery ? '' : `Owned: ${s.buildings[b.id]}`);
      setText($('.b-cost', button), `${fmtNum(price)} potatoes`);
      setText($('.b-rate', button), mystery ? '??? per second' : `${fmtRate(buildingRate(s, b))} per second`);
      button.disabled = mystery || s.cookies < price;
    });

    // Ascension shop
    setHidden(tabs[1], s.ascensions === 0);
    setText(tabs[1], fmtNum(ascendedBalance(s)));
    for (const item of SHOP_ITEMS) {
      const button = itemButtons[item.id];
      const maxed = shopMaxed(s, item);
      setText($('.b-owned', button), `Level ${s.shop[item.id]}`);
      $('.b-cost', button).classList.toggle('price-ascended', !maxed);
      setText($('.b-cost', button), maxed ? 'Highest level' : fmtNum(shopCost(s, item)));
      setText($('.b-rate', button), s.shop[item.id] > 0 ? `Now ${shopEffectText(s, item)}` : '');
      button.disabled = !canBuyShopItem(s, item);
    }

    // Upgrades: shown once unlocked and not bought yet
    const boughtCount: Record<string, number> = {};
    let anyUpgrade = false;
    for (const u of UPGRADES) {
      const sec = upgradeSection(u);
      const owned = s.upgrades.includes(u.id);
      const show = !owned && isUnlocked(s, u);
      setHidden(upgradeButtons[u.id], !show);
      if (show) anyUpgrade = true;
      // not .disabled: a disabled button gets no hover or focus, so its card couldn't show
      const tooDear = String(!canAfford(s, u));
      if (upgradeButtons[u.id].ariaDisabled !== tooDear) upgradeButtons[u.id].ariaDisabled = tooDear;
      setHidden(boughtTiles[u.id], !owned);
      if (owned) boughtCount[sec] = (boughtCount[sec] ?? 0) + 1;
    }
    for (const sec of UPGRADE_SECTIONS) {
      setHidden(boughtSections[sec.id].box, !boughtCount[sec.id]);
      setText(boughtSections[sec.id].count, `${boughtCount[sec.id] ?? 0} / ${upgradesPerSection[sec.id] ?? 0}`);
    }
    setHidden($('#upgrades-empty'), anyUpgrade);
    if (cardFor && s.upgrades.includes(cardFor.id)) cardFor = null; // just bought
    setText($('#upgrade-card .card-name'), cardFor ? cardFor.name : '');
    setText($('#upgrade-card .card-desc'), cardFor ? cardFor.desc : anyUpgrade ? 'Point at an upgrade to see what it does.' : '');
    setText($('#upgrade-card .card-cost'), cardFor ? fmtNum(cardFor.cost) : '');
    setText($('#bought-count'), `${s.upgrades.length} / ${UPGRADES.length}`);

    // Stats
    setText($('#stat-earned'), fmtNum(s.earned));
    setText($('#stat-clicks'), fmtNum(s.clicks));
    setText($('#stat-speed'), `${s.best_speed}`);
    setText($('#stat-click-earned'), fmtNum(s.click_earned));
    setText($('#stat-building-earned'), fmtNum(Math.max(0, s.earned - s.click_earned)));
    setText($('#stat-boosts'), `${s.boosts}`);
    setHidden($('#stat-boosts-row'), s.boosts === 0);

    // Ascension
    const gain = ascendGain(s);
    const noAscensions = s.ascensions === 0;
    setHidden($('#ascend-btn'), gain < 1);
    setText($('#ascend-gain'), `${gain} ascended ${gain === 1 ? 'potato' : 'potatoes'}`);
    setText($('#ascend-next'), fmtNum(ascendCost(gain + 1)));
    setText($('#ascend-run'), fmtNum(s.run_earned));
    const from = ascendCost(gain);
    const share = (s.run_earned - from) / (ascendCost(gain + 1) - from);
    $('#ascend-bar').style.width = `${Math.round(Math.max(0, Math.min(1, share)) * 100)}%`;
    setText($('#stat-run'), fmtNum(s.run_earned));
    setHidden($('#stat-run-row'), noAscensions);
    setText($('#stat-ascensions'), `${s.ascensions}`);
    setText($('#stat-ascended'), `${s.ascended}`);
    setText($('#stat-ascend-bonus'), fmtBonus(s.ascended));
    setHidden($('#stat-ascensions-row'), noAscensions);
    setHidden($('#stat-ascended-row'), noAscensions);
    setHidden($('#stat-ascend-bonus-row'), noAscensions);
    setText($('#ascend-bonus-now'), fmtBonus(s.ascended));
    setText($('#ascend-bonus-next'), fmtBonus(s.ascended + gain));

    // Achievements: tiles only change when one unlocks
    for (const a of ACHIEVEMENTS) {
      const unlocked = s.achievements.includes(a.id);
      if (shownUnlocked[a.id] === unlocked) continue;
      shownUnlocked[a.id] = unlocked;
      const tile = achievementTiles[a.id];
      tile.className = unlocked ? 'achievement' : 'achievement locked';
      $('.a-icon', tile).innerHTML = unlocked ? iconOf('achievements', a) : '?';
      setText($('.a-name', tile), unlocked ? a.name : '???');
      setText($('.a-desc', tile), unlocked ? a.desc : '???');
    }
    for (const sec of ACHIEVEMENT_SECTIONS) {
      const list = achPerSection[sec.id] ?? [];
      setText(achSections[sec.id].count, `${list.filter((a) => shownUnlocked[a.id]).length} / ${list.length}`);
    }
    setText($('#ach-count'), `${s.achievements.length} / ${ACHIEVEMENTS.length}`);

    // Shaving boost
    const skin = regrowth(s, now);
    status.className = boosted ? 'boost' : '';
    const statusText = boosted ? `${fmtRate(boostMultValue(s))}X Income Boost\n${fmtTime(s.boost_until - now)} left` : '';
    potatoImg.parentElement!.classList.toggle('shave-ready', skin?.state === 'ready');
    setHidden(status, skin !== null);
    setHidden(regrow, skin === null);
    if (skin) {
      if (regrow.className !== skin.state) {
        regrow.className = skin.state;
        regrow.setAttribute('aria-label', SKIN_LABELS[skin.state]);
        setText($('#regrow-title'), SKIN_LABELS[skin.state]);
        setText($('#regrow-about'), SKIN_ABOUT[skin.state]);
      }
      const left = `${(skin.left * 100).toFixed(1)}%`;
      if (regrow.style.getPropertyValue('--left') !== left) regrow.style.setProperty('--left', left);
    }
    if (status.innerText !== statusText) status.innerText = statusText;

    // One pip per shave needed (fewer with upgrades)
    const stages = shaveStages(s);
    if (pips.length !== stages) {
      pipsBox.replaceChildren();
      pips = [];
      for (let i = 0; i < stages; i++) {
        const pip = document.createElement('span');
        pipsBox.appendChild(pip);
        pips.push(pip);
      }
    }
    setHidden(pipsBox, s.shave_stage === 0 || now - lastShave > 5000);
    pips.forEach((pip, i) => {
      const cls = i < s.shave_stage ? 'pip done' : 'pip';
      if (pip.className !== cls) pip.className = cls;
    });

    // Potato picture: spread the 6 drawings over however many stages there are
    const picture = boosted ? SHAVE_STAGES : Math.min(SHAVE_STAGES - 1, Math.round((s.shave_stage * SHAVE_STAGES) / stages));
    const src = stageSrc(picture);
    if (potatoImg.getAttribute('src') !== src) potatoImg.setAttribute('src', src);

    if (boosted !== document.body.classList.contains('boosted')) {
      document.body.classList.toggle('boosted', boosted);
      if (boosted) startSparks();
    }
  }

  // ── Effects ───────────────────────────────────────────────

  // One pop-up at a time, so a burst of them never hides the potato: the newest, and how many there were
  let toastCount = 0;
  let toastTimer = 0;
  function showToast(a: Achievement): void {
    toastCount++;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span class="t-icon">${iconOf('achievements', a)}</span>
      <span class="t-text">
        <span class="t-title">${toastCount > 1 ? `${toastCount} achievements unlocked` : 'Achievement unlocked'}</span>
        <span class="t-name">${a.name}</span>
      </span>`;
    toasts.replaceChildren(toast);
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.remove();
      toastCount = 0;
    }, 4000);
  }

  function showFloat(x: number, y: number, amount: number): void {
    const el = document.createElement('span');
    el.className = 'float-text';
    el.textContent = `+${amount < 1000 ? amount.toFixed(1) : fmtNum(amount)}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  // The clicks-per-second circle. The fire's canvas is 160x150, the circle's centre at 80, 100.
  const speedBox = $('#speed');
  const speedFire = createFire($<HTMLCanvasElement>('#speed-fire'), 80, 100, 30);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FLAMES = [0, 0, 0, 0, 0.45, 1, 1.25]; // by heat
  const REFUSED: Record<Refusal, string> = { even: 'Too even: not counted', fast: 'Autoclicker speed! Stop for a second' };

  /** One frame; false once it's back at rest. */
  function renderSpeed(now: number, speed: number, refused: Refusal | null): boolean {
    const heat = refused ? 0 : heatOf(speed);
    const cls = refused ? 'refused' : `heat${heat}`;
    if (speedBox.className !== cls) speedBox.className = cls;
    setText($('#speed-n'), `${speed}`);
    if (refused) setText($('#speed-note'), REFUSED[refused]); // it fades out with its text
    const fill = `${Math.min(100, (speed / FULL_RING) * 100)}%`;
    if (speedBox.style.getPropertyValue('--fill') !== fill) speedBox.style.setProperty('--fill', fill);
    const burning = speedFire(now, FLAMES[heat] * (calm.matches ? 0.6 : 1), heat === 6);
    return burning || speed > 0 || refused !== null;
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

  return { render, renderSpeed, showToast, showFloat, dropPeels };
}

export function randomBetween(a: number, b: number): number {
  return a + (b - a) * Math.random();
}
