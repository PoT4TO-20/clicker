// The Skills window: two tabs (skill points, ascended potatoes), each with its tree, and
// beside it what the chosen skill does and the Buy button. The rules are in skills.ts.

import { fmtNum } from './game';
import { ICONS } from './icon-list';
import {
  ACHIEVEMENT_SKILLS,
  ASCENDED_SKILLS,
  BRANCHES,
  OPEN_SKILLS,
  OTHER_SIDE,
  SACRIFICES,
  SECOND_SIDE,
  SIDE_BUFF,
  SIDE_CUT,
  TREE_COST,
  ascendedLeft,
  choosesSide,
  effectText,
  isOn,
  mainSide,
  nextCost,
  phaseOf,
  pointsLeft,
  sideBought,
  sideFull,
  sideLimit,
  sideOpen,
  sidePhases,
  sidePower,
  whyNotAscended,
  whyNotOpen,
  whyNotPoints,
  type AchievementSkill,
  type AscendedSkill,
  type Side,
  type Skill,
  type Why,
} from './skills';
import type { AccountAnswer } from './site';
import type { State } from './state';
import { createTree, type Tree, type TreeLabel } from './tree';

const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T => root.querySelector<T>(selector)!;
const setText = (el: HTMLElement, text: string) => {
  if (el.textContent !== text) el.textContent = text;
};

export interface SkillActions {
  buyPoints(skill: AchievementSkill): void;
  buyAscended(skill: AscendedSkill): void;
  /** Turn a sacrifice on or off. */
  toggle(skill: AscendedSkill): void;
  openTree(): void;
  /** The window opened: the account may have changed on another device. */
  opened(): void;
  /** Whether it's known who is playing: if not, they aren't told to sign in. */
  accountAnswer(): AccountAnswer;
}

type Kind = 'points' | 'ascended';
const SIDE_TITLES: Record<Side, string> = { clicks: 'Clicks', buildings: 'Buildings', middle: 'For everyone' };
/** What the chosen side does to the player's clicks or the buildings: "×2.3" or "−49%". */
const powerText = (x: number): string => (x > 1 ? `×${Math.round(x * 10) / 10}` : `−${Math.round((1 - x) * 100)}%`);

const iconOf = (k: Skill) => {
  const path = [`skills/${k.id}`, `shop/${k.id}`].find((p) => ICONS.has(p));
  return path ? `<img src="icons/${path}.png" alt="" draggable="false">` : k.name[0];
};
const menuPic = (name: string) => `<img class="pic" src="icons/menu/${name}.png" alt="" draggable="false">`;

export function createSkillsWindow(state: () => State, actions: SkillActions) {
  const popup = $('#skills-popup');
  const tabs: Record<Kind, HTMLButtonElement> = { points: $('#tab-points'), ascended: $('#tab-ascended') };
  const stages: Record<Kind, HTMLElement> = { points: $('#tree-points'), ascended: $('#tree-ascended') };
  const detail = $('#skill-detail');
  const buyButton = $<HTMLButtonElement>('#skill-buy');
  const switchButton = $<HTMLButtonElement>('#skill-switch');
  const gate = $('#tree-gate');
  const gateButton = $<HTMLButtonElement>('#tree-open');

  let kind: Kind = 'points';
  let selected: Record<Kind, string | null> = { points: null, ascended: null };
  let pointed: string | null = null;
  const centred: Record<Kind, boolean> = { points: false, ascended: false };

  // ── The two trees ─────────────────────────────────────────

  const text = (html: string) => Object.assign(document.createElement('div'), { innerHTML: html });
  const branchLabels: TreeLabel[] = BRANCHES.map(({ title }, b) => {
    const angle = (b / BRANCHES.length) * 2 * Math.PI - Math.PI / 2;
    return { x: 5.95 * Math.cos(angle), y: 5.85 * Math.sin(angle), el: text(title) };
  });
  const sideLabels = { clicks: text(''), buildings: text('') };

  const events = (of: Kind) => ({
    select(id: string, byKeyboard: boolean) {
      selected[of] = id;
      render();
      if (byKeyboard) buyButton.focus();
    },
    point(id: string | null) {
      pointed = id;
      render();
    },
  });
  const nodes = (list: Skill[]) => list.map((k) => ({ id: k.id, name: k.name, icon: iconOf(k), x: k.x, y: k.y, needs: k.needs }));
  const trees: Record<Kind, Tree> = {
    points: createTree(stages.points, nodes(ACHIEVEMENT_SKILLS), menuPic('achievements'), branchLabels, events('points')),
    ascended: createTree(
      stages.ascended,
      nodes(ASCENDED_SKILLS),
      menuPic('ascend'),
      [
        { x: -4.4, y: -3, el: sideLabels.clicks },
        { x: 4.4, y: -3, el: sideLabels.buildings },
      ],
      events('ascended'),
    ),
  };

  // ── Tabs, zoom, buying ────────────────────────────────────

  function openTab(next: Kind): void {
    kind = next;
    pointed = null;
    for (const of of ['points', 'ascended'] as const) {
      tabs[of].ariaSelected = String(of === kind);
      tabs[of].tabIndex = of === kind ? 0 : -1;
      stages[of].hidden = of !== kind;
    }
    detail.setAttribute('aria-labelledby', tabs[kind].id);
    if (!centred[kind] && popup.matches(':popover-open')) {
      trees[kind].center();
      centred[kind] = true;
    }
    render();
  }
  for (const of of ['points', 'ascended'] as const) {
    const other = of === 'points' ? 'ascended' : 'points';
    tabs[of].addEventListener('click', () => openTab(of));
    tabs[of].addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      openTab(other);
      tabs[other].focus();
    });
  }
  popup.addEventListener('toggle', (event) => {
    if ((event as ToggleEvent).newState !== 'open') return;
    centred.points = centred.ascended = false;
    openTab(kind);
    actions.opened();
  });
  $('#tree-in').addEventListener('click', () => trees[kind].zoomBy(1.25));
  $('#tree-out').addEventListener('click', () => trees[kind].zoomBy(0.8));
  $('#tree-center').addEventListener('click', () => trees[kind].center());

  // not .disabled: the button would lose the keyboard focus after every purchase
  const can = (button: HTMLButtonElement, yes: boolean) => {
    if (button.ariaDisabled !== String(!yes)) button.ariaDisabled = String(!yes);
  };
  buyButton.addEventListener('click', () => {
    const id = selected[kind];
    if (!id || buyButton.ariaDisabled === 'true') return;
    if (kind === 'points') actions.buyPoints(ACHIEVEMENT_SKILLS.find((k) => k.id === id)!);
    else actions.buyAscended(ASCENDED_SKILLS.find((k) => k.id === id)!);
    render();
  });
  switchButton.addEventListener('click', () => {
    const k = SACRIFICES.find((x) => x.id === (pointed ?? selected.ascended));
    if (k) actions.toggle(k);
  });

  // The sacrifices owned, by the potato: one tap turns them on or off
  const quick = SACRIFICES.map((k) => {
    const button = document.createElement('button');
    button.className = 'switch';
    button.innerHTML = iconOf(k);
    button.hidden = true;
    button.setAttribute('role', 'switch');
    button.addEventListener('click', () => actions.toggle(k));
    $('#switches').append(button);
    return { k, button };
  });

  gateButton.addEventListener('click', () => {
    if (gateButton.ariaDisabled === 'true') return;
    actions.openTree();
    render();
  });

  // ── Drawing ───────────────────────────────────────────────

  const points = (n: number) => `${n} skill ${n === 1 ? 'point' : 'points'}`;
  const nameOf = (id: string) => [...ACHIEVEMENT_SKILLS, ...ASCENDED_SKILLS].find((k) => k.id === id)!.name;

  function reason(s: State, k: Skill, why: Why | null): string {
    switch (why) {
      case null: return '';
      case 'done': return k.costs.length > 1 ? 'Every phase is bought.' : 'Bought.';
      case 'signed-out': return { known: 'Sign in to use your skill points.', waiting: 'Loading your skill points…', failed: 'Your skill points couldn’t be loaded.', away: 'Skill points work on potato-me.com.' }[actions.accountAnswer()];
      case 'closed': return `Open this tree first, for ${points(TREE_COST)}.`;
      case 'needs': return `Needs ${k.needs.map(nameOf).join(' or ')} first.`;
      case 'locked': {
        const other = OTHER_SIDE[(k as AscendedSkill).side as 'clicks' | 'buildings'];
        return `Finish ${SIDE_TITLES[other]} first: ${sideBought(s, other)} / ${sidePhases(other)}. Or take your skills back when you ascend, and choose again.`;
      }
      case 'half': return 'Only half of your second side can be filled, and it is. Take your skills back when you ascend to choose again.';
      case 'price': {
        const cost = nextCost(s, k)!;
        return kind === 'points' ? `You need ${points(cost - pointsLeft(s.account!))} more.` : `You need ${fmtNum(cost - ascendedLeft(s))} more ascended potatoes.`;
      }
    }
  }

  let drawn = '';
  /** Draw the window, only when something in it changed. */
  function render(): void {
    const s = state();
    const left = ascendedLeft(s);
    const balance = { points: s.account ? `${pointsLeft(s.account)}` : '', ascended: fmtNum(left) };
    const key = JSON.stringify([balance, left, s.account, s.account ? '' : actions.accountAnswer(), s.skills, s.switched, kind, selected, pointed, s.ascensions > 0]);
    if (key === drawn) return;
    drawn = key;

    for (const of of ['points', 'ascended'] as const) {
      setText($(`#skills-btn .${of}`), of === 'points' && !s.account ? '' : balance[of]);
      setText($('.tab-balance', tabs[of]), balance[of]);
    }
    $('#skills-btn').setAttribute('aria-label', `Skills: ${s.account ? `${points(pointsLeft(s.account))}, ` : ''}${fmtNum(left)} ascended potatoes to spend`);

    for (const { k, button } of quick) {
      button.hidden = !phaseOf(s, k);
      const on = isOn(s, k);
      button.ariaChecked = String(on);
      button.title = `${k.name}: ${on ? 'on' : 'off'}. ${k.about}`;
      button.setAttribute('aria-label', `${k.name}. ${k.about}`);
    }

    const bought = (id: string) => phaseOf(s, [...ACHIEVEMENT_SKILLS, ...ASCENDED_SKILLS].find((k) => k.id === id)!) > 0;
    const look = (k: Skill, why: Why | null) => {
      const n = phaseOf(s, k);
      const all = k.costs.length;
      const cls = [k.effect === 'sacrifice' ? `swap${isOn(s, k) ? ' on' : ''}` : '', n === all ? 'full' : n ? 'some' : '', why === null ? 'can' : '', !n && why !== 'price' && why !== null ? 'shut' : ''].filter(Boolean).join(' ');
      const says = `${k.name}: ${effectText(k, Math.min(all, n + 1))}. ${n === all ? (k.effect === 'sacrifice' ? `Bought, switched ${isOn(s, k) ? 'on' : 'off'}` : 'Bought') : all > 1 ? `${n} of ${all} phases` : 'Not bought'}`;
      return [cls, all > 1 ? `${n}/${all}` : k.effect === 'sacrifice' && n ? (isOn(s, k) ? 'On' : 'Off') : '', says] as const;
    };
    if (kind === 'points') {
      for (const k of ACHIEVEMENT_SKILLS) trees.points.draw(k.id, ...look(k, whyNotPoints(s, k)));
      trees.points.drawLines(bought);
    } else {
      for (const k of ASCENDED_SKILLS) trees.ascended.draw(k.id, ...look(k, whyNotAscended(s, k)));
      trees.ascended.drawLines(bought);
      for (const side of ['clicks', 'buildings'] as const) {
        const note = sideBought(s, side) >= sideLimit(s, side) ? 'full' : !sideOpen(s, side) ? 'locked' : sideFull(s, OTHER_SIDE[side]) ? `price ×${SECOND_SIDE.toLocaleString('en-US')}` : '';
        sideLabels[side].innerHTML = `${SIDE_TITLES[side]} <b>${sideBought(s, side)} / ${sideLimit(s, side)}</b>${mainSide(s) ? ` <em${mainSide(s) === side ? '' : ' class="cut"'}>${powerText(sidePower(s)[side])}</em>` : ''}${note ? ` <i${note === 'locked' ? ' class="locked"' : ''}>${note}</i>` : ''}`;
      }
    }

    // The bar over the tree: sign in, or open it
    const why = whyNotOpen(s);
    gate.hidden = kind === 'points' ? why !== 'signed-out' : why === 'done';
    gateButton.hidden = kind === 'points' || why === 'signed-out';
    const answer = actions.accountAnswer();
    setText(
      $('#tree-gate-text'),
      why === 'signed-out' && answer !== 'known'
        ? answer === 'waiting'
          ? 'Loading your skill points…'
          : answer === 'away'
          ? kind === 'points'
            ? 'These skills work on potato-me.com, where your achievements are on an account: each one gives a skill point.'
            : 'The four skills in the middle work here. The rest can be opened on potato-me.com.'
          : 'Your skill points couldn’t be loaded. If this stays, reload the page: your farm is saved.'
        : kind === 'points'
        ? 'Sign in to use your skill points: you get one for every achievement. Until then these skills do nothing.'
        : why === 'signed-out'
          ? `The four skills in the middle are open to everyone. The rest opens for ${points(TREE_COST)}: sign in to use yours.`
          : `The four skills in the middle are open to everyone. The rest opens once, for good, for ${points(TREE_COST)}.${why === 'price' ? ` You have ${pointsLeft(s.account!)}.` : ''}`,
    );
    can(gateButton, why === null);

    // The skill pointed at, else the chosen one
    const id = pointed ?? selected[kind];
    const list: Skill[] = kind === 'points' ? ACHIEVEMENT_SKILLS : ASCENDED_SKILLS;
    const k = id ? list.find((x) => x.id === id) : undefined;
    $('#skill-none').hidden = k !== undefined;
    $('#skill-one').hidden = k === undefined;
    if (!k) {
      setText(
        $('#skill-none-about'),
        kind === 'points'
          ? 'Every achievement gives one skill point. There are just enough of them for everything.'
          : `Paid with ascended potatoes, which keep their bonus when you spend them. Clicks and Buildings go one after the other: the first skill you buy in one locks the other until it’s full (${sidePhases('clicks')} phases). With each phase your side earns more, up to ×${SIDE_BUFF}, and the other less, down to −${SIDE_CUT * 100}%. Only half of the second one can be filled, at ${SECOND_SIDE.toLocaleString('en-US')} times the price. The round ones are sacrifices: you can switch them on and off, and they aren’t needed to fill a side.`,
      );
      return;
    }
    const n = phaseOf(s, k);
    const not = kind === 'points' ? whyNotPoints(s, k as AchievementSkill) : whyNotAscended(s, k as AscendedSkill);
    const icon = $('#skill-icon');
    if (icon.dataset.id !== k.id) {
      icon.dataset.id = k.id;
      icon.innerHTML = iconOf(k);
    }
    setText($('#skill-name'), k.name);
    const group = kind === 'points' ? BRANCHES.find((b) => b.id === (k as AchievementSkill).branch)!.title : OPEN_SKILLS.includes(k.id) ? SIDE_TITLES.middle : (k as AscendedSkill).side === 'middle' ? 'Middle' : SIDE_TITLES[(k as AscendedSkill).side];
    const swap = k.effect === 'sacrifice';
    setText($('#skill-group'), swap ? `${group} · sacrifice` : k.costs.length > 1 ? `${group} · phase ${n} of ${k.costs.length}` : group);
    const next = n < k.costs.length;
    setText($('#skill-now'), n ? `${next || k.costs.length > 1 ? 'Now: ' : ''}${effectText(k, n)}` : '');
    setText($('#skill-next'), next ? `${n ? 'Next: ' : ''}${effectText(k, n + 1)}` : '');
    const chooses = kind === 'ascended' && not === null && choosesSide(s, k as AscendedSkill);
    const side = (k as AscendedSkill).side as 'clicks' | 'buildings';
    const reasonText = chooses
      ? `This chooses ${SIDE_TITLES[side]}. With every phase ${side === 'clicks' ? 'your own clicks get stronger and your buildings weaker' : 'your buildings get stronger and your own clicks weaker'}, up to ×${SIDE_BUFF} and −${SIDE_CUT * 100}%. ${SIDE_TITLES[OTHER_SIDE[side]]} is locked until ${SIDE_TITLES[side]} is full, and only half of it can be filled. You can take your skills back when you ascend.`
      : swap && n
        ? (k as AscendedSkill).swap!.buildings! < 1 && isOn(s, k) ? 'It counts while the game is closed too: switch it off before you leave.' : 'Switch it on and off whenever you like.'
        : swap && not === null ? 'You can switch it on and off whenever you like.' : reason(s, k, not);
    setText($('#skill-why'), reasonText);
    $('#skill-why').classList.toggle('warn', chooses);
    switchButton.hidden = !swap || !n;
    if (swap) {
      switchButton.ariaChecked = String(isOn(s, k));
      setText(switchButton, isOn(s, k) ? 'On' : 'Off');
      switchButton.setAttribute('aria-label', k.name);
    }
    const cost = nextCost(s, k);
    buyButton.hidden = cost === null;
    buyButton.className = kind === 'points' ? 'price-points' : 'price-ascended';
    setText(buyButton, cost === null ? '' : `${fmtNum(cost)} · Buy`);
    buyButton.setAttribute('aria-label', cost === null ? '' : `Buy ${k.name} for ${kind === 'points' ? points(cost) : `${fmtNum(cost)} ascended potatoes`}`);
    can(buyButton, not === null && id === selected[kind]);
  }

  return {
    render,
    isOpen: () => popup.matches(':popover-open'),
    /** A problem (the account couldn't be reached), shown until the next purchase. */
    say(text: string): void {
      setText($('#skill-error'), text);
    },
  };
}
