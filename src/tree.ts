// A skill tree on screen: round-cornered buttons joined by lines, on a sheet you can drag,
// zoom (wheel, pinch, buttons) and walk through with the arrow keys. It knows nothing about
// buying: the skills window (skills-window.ts) says how each button looks.

export interface TreeNode { id: string; name: string; icon: string; x: number; y: number; needs: string[] }
export interface TreeLabel { x: number; y: number; el: HTMLElement }

const STEP = 92; // px between neighbours at zoom 1
const HALF = 30; // half a button
const ZOOM_MIN = 0.35;
const ZOOM_MAX = 1.8;
// The smallest zoom it opens with: fingers need big buttons, so on small screens part of the tree is off screen
const START_MIN = matchMedia('(pointer: coarse)').matches ? 0.72 : 0.55;
const DRAG_FROM = 6; // px before a press becomes a drag

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export interface TreeEvents {
  select(id: string, byKeyboard: boolean): void;
  point(id: string | null): void;
}

export function createTree(stage: HTMLElement, nodes: TreeNode[], middleIcon: string, labels: TreeLabel[], events: TreeEvents) {
  const sheet = document.createElement('div');
  sheet.className = 'tree-sheet';
  stage.prepend(sheet);

  // the lines, under the buttons
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  sheet.append(svg);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const lines: { from: string | null; to: string; el: SVGLineElement }[] = [];
  for (const node of nodes) {
    for (const from of node.needs.length ? node.needs : [null]) {
      const start = from ? byId.get(from)! : { x: 0, y: 0 };
      const el = document.createElementNS(NS, 'line');
      for (const [key, value] of Object.entries({ x1: start.x, y1: start.y, x2: node.x, y2: node.y })) el.setAttribute(key, String(value * STEP));
      svg.append(el);
      lines.push({ from, to: node.id, el });
    }
  }

  const middle = document.createElement('div');
  middle.className = 'tree-middle';
  middle.innerHTML = middleIcon;
  sheet.append(middle);

  for (const { x, y, el } of labels) {
    el.classList.add('tree-label');
    el.style.left = `${x * STEP}px`;
    el.style.top = `${y * STEP}px`;
    sheet.append(el);
  }

  const buttons = new Map<string, HTMLButtonElement>();
  for (const node of nodes) {
    const button = document.createElement('button');
    button.className = 'skill';
    button.tabIndex = -1;
    button.style.left = `${node.x * STEP - HALF}px`;
    button.style.top = `${node.y * STEP - HALF}px`;
    button.innerHTML = `<span class="s-icon">${node.icon}</span><span class="s-phase"></span>`;
    button.addEventListener('click', (event) => {
      select(node.id);
      events.select(node.id, event.detail === 0);
    });
    button.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && events.point(node.id));
    button.addEventListener('pointerleave', () => events.point(null));
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) show(node);
      tabStop(node.id);
    });
    sheet.append(button);
    buttons.set(node.id, button);
  }

  /** The one button Tab stops at; the arrow keys move on from there. */
  let stop = nodes.reduce((a, b) => (Math.hypot(b.x, b.y) < Math.hypot(a.x, a.y) ? b : a)).id;
  function tabStop(id: string): void {
    buttons.get(stop)!.tabIndex = -1;
    stop = id;
    buttons.get(id)!.tabIndex = 0;
  }
  tabStop(stop);

  let selected: string | null = null;
  function select(id: string | null): void {
    if (selected) buttons.get(selected)!.classList.remove('selected');
    selected = id;
    if (!id) return;
    buttons.get(id)!.classList.add('selected');
    tabStop(id);
  }

  // ── Where we look ─────────────────────────────────────────
  // The point of the sheet in the middle of the stage, and the zoom.

  let [cx, cy, zoom] = [0, 0, 1];
  const bounds = {
    x: Math.max(...nodes.map((n) => Math.abs(n.x) * STEP + HALF), ...labels.map((l) => Math.abs(l.x) * STEP + 36)),
    top: Math.min(...nodes.map((n) => n.y), ...labels.map((l) => l.y)) * STEP - HALF,
    bottom: Math.max(...nodes.map((n) => n.y), ...labels.map((l) => l.y)) * STEP + HALF,
  };
  function place(): void {
    cx = clamp(cx, -bounds.x, bounds.x); // never lose the tree
    cy = clamp(cy, bounds.top, bounds.bottom);
    sheet.style.transform = `translate(${stage.clientWidth / 2 - cx * zoom}px, ${stage.clientHeight / 2 - cy * zoom}px) scale(${zoom})`;
  }
  /** The whole tree if it fits, else its middle. */
  function center(): void {
    const fit = Math.min(stage.clientWidth / (2 * bounds.x + 24), stage.clientHeight / (bounds.bottom - bounds.top + 24));
    zoom = clamp(fit, START_MIN, 1);
    cx = 0;
    cy = fit < START_MIN ? 0 : (bounds.top + bounds.bottom) / 2;
    place();
  }
  /** Zoom, keeping what's at (x, y) of the stage where it is. */
  function zoomAt(to: number, x = stage.clientWidth / 2, y = stage.clientHeight / 2): void {
    const next = clamp(to, ZOOM_MIN, ZOOM_MAX);
    const [dx, dy] = [x - stage.clientWidth / 2, y - stage.clientHeight / 2];
    cx += dx / zoom - dx / next;
    cy += dy / zoom - dy / next;
    zoom = next;
    place();
  }
  /** Bring a button into view (for the keyboard). */
  function show(node: TreeNode): void {
    const roomX = Math.max(0, stage.clientWidth / 2 / zoom - HALF - 12);
    const roomY = Math.max(0, stage.clientHeight / 2 / zoom - HALF - 12);
    cx = clamp(cx, node.x * STEP - roomX, node.x * STEP + roomX);
    cy = clamp(cy, node.y * STEP - roomY, node.y * STEP + roomY);
    // focusing scrolls the clipped stage by itself: that would move everything twice
    stage.scrollTop = stage.scrollLeft = 0;
    place();
  }
  new ResizeObserver(place).observe(stage);

  stage.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const box = stage.getBoundingClientRect();
      const lines = event.deltaMode === 1 ? 16 : 1; // Firefox counts in lines
      zoomAt(zoom * Math.exp(-clamp(event.deltaY * lines, -120, 120) * 0.0018), event.clientX - box.left, event.clientY - box.top);
    },
    { passive: false },
  );

  // One finger or the mouse drags, two fingers zoom
  const held = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  let dragged = false;
  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || (event.target as Element).closest('.tree-zoom')) return;
    if (!held.size) {
      travelled = 0;
      dragged = false;
    }
    held.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  stage.addEventListener('pointermove', (event) => {
    const before = held.get(event.pointerId);
    if (!before) return;
    if (event.pointerType === 'mouse' && !event.buttons) return void held.delete(event.pointerId); // let go outside
    const now = { x: event.clientX, y: event.clientY };
    travelled += Math.hypot(now.x - before.x, now.y - before.y);
    if (!dragged && travelled < DRAG_FROM && held.size < 2) return;
    if (!dragged) {
      dragged = true;
      stage.classList.add('dragging');
      for (const id of held.keys()) stage.setPointerCapture(id);
    }
    const other = [...held].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const box = stage.getBoundingClientRect();
      const gap = (p: { x: number; y: number }) => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y));
      zoomAt((zoom * gap(now)) / gap(before), (now.x + other.x) / 2 - box.left, (now.y + other.y) / 2 - box.top);
    }
    const share = other ? 0.5 : 1; // the middle of two fingers moves half as far
    cx -= ((now.x - before.x) * share) / zoom;
    cy -= ((now.y - before.y) * share) / zoom;
    held.set(event.pointerId, now);
    place();
  });
  for (const type of ['pointerup', 'pointercancel'] as const) {
    stage.addEventListener(type, (event) => {
      held.delete(event.pointerId);
      if (!held.size) stage.classList.remove('dragging');
    });
  }
  // the end of a drag is not a click on the skill under it
  stage.addEventListener(
    'click',
    (event) => {
      if (!dragged || event.detail === 0) return;
      dragged = false;
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );

  stage.addEventListener('keydown', (event) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (event.key === '+' || event.key === '=') zoomAt(zoom * 1.25);
    else if (event.key === '-') zoomAt(zoom / 1.25);
    else if (way && (event.target as Element).matches('.skill')) {
      // the nearest one that way; straight ahead counts for more than aside
      const from = byId.get(stop)!;
      let best: TreeNode | null = null;
      let bestFar = Infinity;
      for (const node of nodes) {
        const [dx, dy] = [node.x - from.x, node.y - from.y];
        const ahead = dx * way[0] + dy * way[1];
        const aside = Math.abs(dx * way[1]) + Math.abs(dy * way[0]);
        if (ahead < 0.2 || aside > ahead * 2.5) continue;
        const far = ahead + aside * 1.6;
        if (far < bestFar) [best, bestFar] = [node, far];
      }
      if (best) buttons.get(best.id)!.focus();
    } else return;
    event.preventDefault();
  });

  return {
    select,
    center,
    zoomBy: (times: number) => zoomAt(zoom * times),
    /** How a skill looks: its classes, the small text in its corner, and what a screen reader says. */
    draw(id: string, cls: string, phase: string, label: string): void {
      const button = buttons.get(id)!;
      const full = `skill ${cls}${id === selected ? ' selected' : ''}`;
      if (button.className !== full) button.className = full;
      const badge = button.querySelector<HTMLElement>('.s-phase')!;
      if (badge.textContent !== phase) badge.textContent = phase;
      if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    },
    /** Lines between skills that are bought light up. */
    drawLines(bought: (id: string) => boolean): void {
      for (const { from, to, el } of lines) {
        const on = bought(to) && (from === null || bought(from));
        const next = (from === null || bought(from)) && !on;
        el.setAttribute('class', on ? 'on' : next ? 'next' : '');
      }
    },
  };
}
export type Tree = ReturnType<typeof createTree>;
