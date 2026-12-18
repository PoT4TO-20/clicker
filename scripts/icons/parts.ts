// Things that appear in more than one icon.

import { Canvas, light, type Paint } from './canvas.ts';
import { R, type Ramp } from './palette.ts';

export const icon = () => new Canvas();

/** Skin tones from light to dark, taken from the big potato's pictures. */
const SKIN = ['#e7d4a5', '#d7b988', '#cca868', '#c8a462', '#c39d5a', '#b9944b', '#af8a4c', '#a17539', '#7f5a2b'];
const FLESH = ['#fff59c', '#fcf18e', '#f9e987', '#efd976', '#eed471', '#ecd06c', '#e2c260', '#d3ae50', '#b9944b'];

/** Potatoes are matte: the lightest tones (a shiny spot) are never used. */
const MATTE = 2;

const mix = (a: string, b: string) =>
  '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');

/** Same "random" number from 0 to 1 every time for a pixel, so icons don't change between runs. */
function noise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * A potato: a lumpy oval with matte, mottled skin, a curved shadow and a few eyes.
 * Small ones get less detail.
 */
export function spud(c: Canvas, cx: number, cy: number, rx: number, ry: number, ramp: Ramp = R.potato): Canvas {
  const tones =
    ramp === R.potato ? SKIN : ramp === R.peeled ? FLESH : [ramp[0], mix(ramp[0], ramp[1]), ramp[1], ramp[1], mix(ramp[1], ramp[2]), ramp[2], ramp[2], mix(ramp[2], ramp[3]), ramp[3]];
  const size = Math.min(rx, ry);
  const lumps = size >= 3 ? 0.05 : 0;
  const mottle = size >= 4 ? 0.2 : size >= 2.5 ? 0.12 : 0;

  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 24; x++) {
      const angle = Math.atan2(y - cy, x - cx);
      const r = 1 + lumps * (Math.sin(angle * 2 + cx) + 0.7 * Math.sin(angle * 3 + cy));
      const nx = (x - cx) / ((rx + 0.25) * r);
      const ny = (y - cy) / ((ry + 0.25) * r);
      if (nx * nx + ny * ny > 1) continue;
      // blotches two pixels wide, plus a little single-pixel grain
      const blotch = noise(Math.floor((x + (y >> 1)) / 2), y >> 1) - 0.5;
      const v = light(nx, ny) + blotch * mottle + (noise(x, y) - 0.5) * mottle * 0.5;
      const steps = [0.99, 0.9, 0.78, 0.64, 0.5, 0.36, 0.2, 0.02];
      let t = steps.findIndex((s) => v > s);
      if (t < 0) t = steps.length;
      c.set(x, y, tones[Math.max(t, MATTE)]);
    }
  }
  if (ramp === R.peeled) return c;

  // eyes: small dark dents, a bit wider on big potatoes
  const eye = ramp === R.potato ? '#613f20' : ramp[3];
  const dent = (dx: number, dy: number, lip: boolean) => {
    const [x, y] = [Math.round(cx + rx * dx), Math.round(cy + ry * dy)];
    c.set(x, y, eye);
    if (lip && size >= 5) c.set(x + 1, y, tones[7]);
  };
  if (rx >= 2.5) {
    dent(0.35, -0.35, true);
    dent(-0.45, 0.1, false);
  }
  if (rx >= 4) {
    dent(0.1, 0.5, true);
    dent(-0.2, -0.5, false);
  }
  return c;
}

/** A Y-shaped peeler, blade at the top, about 14x21. */
export function peeler(handle: Ramp = R.red, blade: Ramp = R.steel): Canvas {
  const c = icon();
  c.rect(10, 12, 4, 11, handle).rect(11, 20, 2, 1, handle[3]);
  c.line(9, 12, 6, 9, handle[1], 2).line(13, 12, 16, 9, handle[2], 2);
  c.rect(5, 2, 2, 9, handle).rect(17, 2, 2, 9, handle);
  c.dots(handle[0], [5, 2], [6, 2], [17, 2], [18, 2]);
  c.rect(7, 3, 10, 1, blade[0]).rect(7, 4, 10, 1, blade[1]).rect(7, 5, 10, 1, blade[3]).rect(7, 6, 10, 1, blade[1]);
  return c;
}

/** A closed or open sack, 14 wide, standing on `bottom`. */
export function sack(c: Canvas, x: number, bottom: number, ramp: Ramp = R.wood): Canvas {
  c.ell(x + 6.5, bottom - 6, 7, 6.5, ramp).rect(x + 1, bottom - 3, 12, 3, ramp[1]).rect(x + 9, bottom - 3, 4, 3, ramp[2]);
  c.rect(x + 1, bottom, 12, 1, ramp[3]);
  c.poly([[x + 2, bottom - 17], [x + 11, bottom - 17], [x + 8, bottom - 13], [x + 5, bottom - 13]], ramp);
  return c.rect(x + 4, bottom - 13, 6, 2, '#ac2f30').rect(x + 4, bottom - 13, 3, 1, '#d94a3a');
}

/** A planet: a ball with a couple of surface patches. */
export function planet(c: Canvas, cx: number, cy: number, r: number, ramp: Ramp, patch: string): Canvas {
  c.ell(cx, cy, r, r, ramp);
  const p = new Canvas()
    .ell(cx - r * 0.35, cy - r * 0.25, r * 0.35, r * 0.2, patch)
    .ell(cx + r * 0.4, cy + r * 0.25, r * 0.3, r * 0.25, patch)
    .ell(cx - r * 0.3, cy + r * 0.55, r * 0.25, r * 0.12, patch);
  return c.stamp(p);
}

/** A rocket pointing up, 12 wide and 22 tall. */
export function rocket(body: Ramp = R.white, trim: Ramp = R.red): Canvas {
  const c = icon();
  c.art(
    6,
    0,
    `.....11.....
     ....1122....
     ...111222...
     ...111223...
     ..aaaaaabb..
     ..abbbbbbc..
     ..abbnnbbc..
     ..abnccnbc..
     ..abnccnbc..
     ..abbnnbbc..
     ..abbbbbbc..
     .1abbbbbbc2.
     11abbbbbbc22
     11abbbbbbc23
     11abbbbbbc23
     11.abbbbc.23
     1...3333...3`,
    { 1: trim[0], 2: trim[1], 3: trim[2], a: body[0], b: body[1], c: body[2], n: '#3575b5' },
  );
  // the window's glass
  c.rect(11, 7, 2, 2, '#9fd4f5');
  return flame(c, 12, 17, 6);
}

/** A flame hanging down from a nozzle, centred between x-1 and x. */
export function flame(c: Canvas, x: number, y: number, len: number): Canvas {
  for (let j = 0; j < len; j++) {
    const half = j < len / 2 ? 2 : 1;
    c.rect(x - half, y + j, half * 2, 1, j > len * 0.6 ? '#d94a3a' : '#f0912f');
    if (j < len * 0.6) c.rect(x - 1, y + j, 2, 1, j < len * 0.3 ? '#fff3a3' : '#fbce3c');
  }
  return c;
}

/** A five-pixel sparkle. */
export function sparkle(c: Canvas, x: number, y: number, col = '#fff3a3', big = false): Canvas {
  c.dots(col, [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]).set(x, y, '#ffffff');
  if (big) c.dots(col, [x - 2, y], [x + 2, y], [x, y - 2], [x, y + 2]);
  return c;
}

/** A pointing hand; the fingertip is at the top, around x+4, y. */
export function hand(c: Canvas, x: number, y: number, cuff: Ramp = R.blue, skin: Ramp = R.skin): Canvas {
  return c.art(
    x,
    y,
    `...12.......
     ...12.......
     ...12.......
     ...12.......
     ...12212....
     ...122122123
     11.122122123
     121122222223
     .12222222223
     ..1222222223
     ..122222223.
     ...12222233.
     ...abbbbbc..
     ...abbbbbc..`,
    { 1: skin[0], 2: skin[1], 3: skin[2], a: cuff[0], b: cuff[1], c: cuff[2] },
  );
}

/** Clock face without a case. Hands point to 12 and 3 unless given. */
export function clock(c: Canvas, cx: number, cy: number, r: number, rim: Ramp = R.gold, face: Paint = '#fff8e2'): Canvas {
  c.ell(cx, cy, r, r, rim).ell(cx, cy, r - 1.5, r - 1.5, face);
  c.line(cx, cy, cx, cy - r + 3, '#37333f').line(cx, cy, cx + r - 4, cy, '#d94a3a');
  return c;
}

/** Three furrows of soil along the bottom, from y down. */
export function soil(c: Canvas, y: number, ramp: Ramp = R.soil): Canvas {
  c.rect(1, y, 22, 24 - y - 1, ramp[1]).rect(2, y, 20, 1, ramp[0]).rect(1, 22, 22, 1, ramp[3]);
  for (let x = 3; x < 22; x += 4) c.rect(x, y + 2, 2, 1, ramp[2]);
  return c;
}

/** A leafy potato plant growing out of the ground at x, y. */
export function plant(c: Canvas, x: number, y: number): Canvas {
  return c.art(x - 3, y - 6, `..LL...\n.LLgLL.\nLLgGggL\n.gGGgG.\n..gGG..\n...G...`);
}

// ── Small things ────────────────────────────────────────────

type Pt = [number, number];
const INK = '#37333f';

/** A filled rectangle with its corners cut: a backdrop for scenes. */
export function backdrop(c: Canvas, col: string, x = 0, y = 0, w = 24, h = 24): Canvas {
  c.rect(x, y, w, h, col);
  return c.dots(null, [x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]);
}

/** Scattered little stars; another `seed` gives another sky. */
export function stars(c: Canvas, n: number, seed = 1, keep: (x: number, y: number) => boolean = () => true): Canvas {
  const cols = ['#ffffff', '#fff3a3', '#9fd4f5', '#ffffff'];
  for (let k = 0; k < n; k++) {
    const x = 1 + Math.floor(noise(seed + k, 3) * 22);
    const y = 1 + Math.floor(noise(k, seed + 7) * 22);
    if (keep(x, y)) c.set(x, y, cols[k % 4]);
  }
  return c;
}

/** Night sky backdrop. */
export const night = (seed = 1, col = '#292f63', n = 12) => stars(backdrop(icon(), col), n, seed);

/** A five-pointed star. */
export function star(c: Canvas, x: number, y: number, r: number, ramp: Paint = R.gold): Canvas {
  const pts: Pt[] = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const d = k % 2 ? r * 0.48 : r;
    pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
  }
  return c.poly(pts, ramp);
}

export function heart(c: Canvas, x: number, y: number, ramp: Ramp = R.red): Canvas {
  return c.art(x, y, `.ab.bb.\nabbbbbc\nabbbbbc\n.bbbbc.\n..bbc..\n...c...`, { a: ramp[0], b: ramp[1], c: ramp[2] });
}

/** A lightning bolt, 7 wide and 11 tall. */
export function bolt(c: Canvas, x: number, y: number, ramp: Ramp = R.gold): Canvas {
  return c.art(x, y, `...abb.\n..abb..\n..abb..\n.abb...\nabbbbb.\n.bbbbc.\n...bc..\n..bbc..\n..bc...\n.bc....\n.c.....`, { a: ramp[0], b: ramp[1], c: ramp[2] });
}

/** A coin; with `mark` there's a potato on it. */
export function coin(c: Canvas, x: number, y: number, r: number, ramp: Ramp = R.gold, mark = true): Canvas {
  c.ell(x, y, r, r, ramp[2]).ell(x - 0.4, y - 0.4, r - 0.6, r - 0.6, ramp[1]).ell(x, y, r - 1.6, r - 1.6, ramp[0]);
  return mark ? spud(c, x, y, r * 0.5, r * 0.4) : c;
}

/** Coins lying on each other, the lowest one standing on `bottom`. */
export function coins(c: Canvas, x: number, bottom: number, n: number, w = 7, ramp: Ramp = R.gold): Canvas {
  for (let k = 0; k < n; k++) c.rect(x, bottom - k * 2, w, 1, ramp[2]).rect(x, bottom - 1 - k * 2, w, 1, ramp[1]).set(x, bottom - 1 - k * 2, ramp[0]);
  return c.rect(x, bottom - n * 2 + 1, w, 1, ramp[0]);
}

export function trophy(c: Canvas, x = 12, y = 2, ramp: Ramp = R.gold): Canvas {
  c.ring(x - 0.5, y + 4, 8, 3.5, 1.5, ramp[2]);
  c.poly([[x - 5, y], [x + 4, y], [x + 4, y + 6], [x + 1, y + 10], [x - 2, y + 10], [x - 5, y + 6]], ramp);
  return c.rect(x - 1, y + 10, 2, 4, ramp[2]).rect(x - 4, y + 14, 8, 2, ramp).rect(x - 6, y + 16, 12, 3, R.brown);
}

/** A round medal on a ribbon. */
export function medal(c: Canvas, ramp: Ramp = R.gold, ribbon: Ramp = R.red): Canvas {
  c.poly([[5, 0], [10, 0], [14, 9], [9, 10]], ribbon[1]).poly([[18, 0], [13, 0], [9, 9], [14, 10]], ribbon[2]);
  return c.ell(11.5, 15, 7.5, 7.5, ramp).ell(11.5, 15, 5.5, 5.5, ramp[2]).ell(11.5, 15.2, 5, 5, ramp[1]);
}

/** A crown, 11 wide and 7 tall. */
export function crown(c: Canvas, x: number, y: number, ramp: Ramp = R.gold, gem = '#d94a3a'): Canvas {
  return c.art(x, y, `a....a....a\nb....b....b\nbb..abb..bb\nabbabbbbabc\nabbbbbbbbbc\nabgbbgbbgbc\nccccccccccc`, { a: ramp[0], b: ramp[1], c: ramp[2], g: gem });
}

export const halo = (c: Canvas, x: number, y: number, rx = 5, ry = 1.5) => c.ring(x, y, rx, ry, 1, '#fbce3c');

/** Feathered wings on both sides of x, about 8 wide each. */
export function wings(c: Canvas, x: number, y: number): Canvas {
  const one = icon().art(0, y, `.ww.....\nwwwww...\nWwwwwww.\nwwwwwwww\nWwwwwwww\n.Wwwwwww\n..Wwwwww\n....Wwww\n......Ww`);
  c.stamp(one, x - 12);
  return c.stamp(one.flip(), x - 12);
}

/** A fluffy cloud around x, y. */
export function cloud(c: Canvas, x: number, y: number, s = 1, ramp: Ramp = ['#ffffff', '#e9f3fa', '#c3d8e8', '#9db9ce']): Canvas {
  c.ell(x, y + s, 5 * s, 2 * s, ramp[2]).ell(x - 3 * s, y, 2.5 * s, 2 * s, ramp[1]).ell(x + 3 * s, y, 2.8 * s, 2 * s, ramp[1]);
  return c.ell(x, y - s, 3 * s, 2.4 * s, ramp[0]).ell(x, y + 0.5 * s, 4.5 * s, 1.3 * s, ramp[1]);
}

/** A sun with rays. */
export function sun(c: Canvas, x: number, y: number, r: number, ramp: Ramp = R.gold): Canvas {
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    c.line(x + Math.cos(a) * (r + 1.6), y + Math.sin(a) * (r + 1.6), x + Math.cos(a) * (r + 2.9), y + Math.sin(a) * (r + 2.9), ramp[2]);
  }
  return c.ell(x, y, r, r, ramp);
}

/** A crescent moon. */
export function moon(c: Canvas, x: number, y: number, r: number, ramp: Ramp = R.gold): Canvas {
  const m = icon().ell(x, y, r, r, ramp).ell(x + r * 0.55, y - r * 0.25, r * 0.85, r * 0.85, '#000001');
  return c.stamp(m.swap('#000001', null));
}

export function gear(c: Canvas, x: number, y: number, r: number, ramp: Ramp = R.steel, hole: string | null = INK): Canvas {
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + 0.2;
    c.ell(x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, ramp[k > 0 && k < 4 ? 2 : 1]);
  }
  c.ell(x, y, r - 0.6, r - 0.6, ramp);
  return hole ? c.ell(x, y, r * 0.35, r * 0.35, hole) : c;
}

/** One fry from x, y down. */
export function fry(c: Canvas, x: number, y: number, h: number, w = 2, ramp: Ramp = R.gold): Canvas {
  return c.rect(x, y, w, h, ramp[1]).rect(x, y, w, 1, ramp[0]).rect(x + w - 1, y + 1, 1, h - 1, ramp[2]);
}

/** A box of fries, 12 wide and 17 tall. */
export function friesBox(c: Canvas, x: number, y: number, box: Ramp = R.red, fries: Ramp = R.gold): Canvas {
  [4, 1, 0, 2, 3].forEach((dy, i) => fry(c, x + 1 + i * 2, y + dy, 10, 2, fries));
  c.poly([[x, y + 7], [x + 11, y + 7], [x + 10, y + 16], [x + 1, y + 16]], box);
  return c.ell(x + 5.5, y + 6, 3, 1.5, fries[2]).rect(x + 3, y + 10, 6, 3, '#fff8e2');
}

/** A cone-shaped flask, 10 wide and 12 tall. */
export function flask(c: Canvas, x: number, y: number, liquid: Ramp = R.green): Canvas {
  c.rect(x + 3, y, 4, 1, R.steel[1]).rect(x + 3, y + 1, 4, 4, '#d5eef2');
  c.poly([[x + 3, y + 4], [x + 6, y + 4], [x + 9, y + 10], [x + 9, y + 11], [x, y + 11], [x, y + 10]], '#d5eef2');
  c.poly([[x + 2, y + 7], [x + 7, y + 7], [x + 9, y + 10], [x + 9, y + 11], [x, y + 11], [x, y + 10]], liquid);
  return c.line(x + 3, y + 1, x + 3, y + 4, '#ffffff').dots('#ffffff', [x + 4, y + 8], [x + 6, y + 10]);
}

/** A round-bottomed bowl, w wide, its rim at y. */
export function bowl(c: Canvas, x: number, y: number, w: number, ramp: Ramp = R.blue): Canvas {
  const r = w / 2;
  c.stamp(icon().ell(x + r - 0.5, y, r - 0.5, r * 0.75, ramp).clip((_, py) => py >= y));
  return c.rect(x, y, w, 1, ramp[0]);
}

export function crate(c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp = R.wood): Canvas {
  c.rect(x, y, w, h, ramp[1]);
  for (let j = 2; j < h; j += 3) c.rect(x, y + j, w, 1, ramp[3]);
  return c.rect(x, y, 2, h, ramp[2]).rect(x + w - 2, y, 2, h, ramp[2]).rect(x, y, w, 1, ramp[0]);
}

/** An open book. */
export function book(c: Canvas, x: number, y: number, cover: Ramp = R.red): Canvas {
  c.rect(x, y + 1, 18, 12, cover[2]).rect(x + 1, y, 8, 12, '#fff8e2').rect(x + 9, y, 8, 12, '#f0ebe3').rect(x + 8, y, 2, 12, '#d3cabf');
  for (let j = 2; j < 11; j += 2) c.rect(x + 2, y + j, 5, 1, '#a89c90').rect(x + 11, y + j, 5, 1, '#a89c90');
  return c;
}

/** A flag on a pole; the pole's foot is at x, y. */
export function flag(c: Canvas, x: number, y: number, h: number, ramp: Ramp = R.red, w = 8): Canvas {
  c.rect(x, y - h, 1, h, '#8f9eab').set(x, y - h - 1, '#fbce3c');
  for (let i = 0; i < w; i++) c.rect(x + 1 + i, y - h + (i % 6 > 2 ? 1 : 0), 1, 5, ramp[i % 6 > 2 ? 2 : 1]);
  return c;
}

/** Eyes and a mouth. Moods: happy, sad, sleep, wow, cool, angry. */
export function face(c: Canvas, x: number, y: number, mood = 'happy', col = INK): Canvas {
  const art: Record<string, string> = {
    happy: `k...k\nk...k\n.....\nk...k\n.kkk.`,
    sad: `k...k\nk...k\n.....\n.kkk.\nk...k`,
    sleep: `.....\nkk.kk\n.....\n..k..\n.....`,
    wow: `k...k\nk...k\n..k..\n.k.k.\n..k..`,
    cool: `kkkkk\nkk.kk\n.....\n....k\n.kkk.`,
    angry: `k...k\n.k.k.\n.....\n.kkk.\nk...k`,
  };
  return c.art(x - 2, y - 2, art[mood], { k: col });
}

/** A potato character with arms and legs; the body's centre is x, y. */
export function spudman(c: Canvas, x: number, y: number, r = 6, mood = 'happy', ramp: Ramp = R.potato): Canvas {
  const foot = Math.round(y + r * 1.15 + 2);
  c.line(x - 2, y + r, x - 2, foot, R.brown[2]).line(x + 2, y + r, x + 2, foot, R.brown[2]);
  c.rect(x - 4, foot, 3, 1, R.brown[3]).rect(x + 2, foot, 3, 1, R.brown[3]);
  c.line(x - r, y + 1, x - r - 2, y + 4, R.brown[2]).line(x + r, y + 1, x + r + 2, y + 4, R.brown[2]);
  spud(c, x, y, r * 0.85, r * 1.15, ramp);
  return face(c, Math.round(x), Math.round(y - 1), mood);
}

/** A glowing oval doorway. */
export function portal(c: Canvas, x: number, y: number, rx: number, ry: number, ramp: Ramp = R.purple): Canvas {
  c.ell(x, y, rx, ry, ramp[1]).ell(x, y, rx - 1, ry - 1, ramp[0]).ell(x, y, rx - 2, ry - 2, ramp[2]).ell(x, y, rx - 3.2, ry - 3.2, ramp[3]);
  return c.dots('#ffffff', [x - rx * 0.6, y - ry * 0.6], [x + rx * 0.5, y + ry * 0.7]);
}

/** An hourglass, 12 wide and 20 tall; `sand` from 0 to 4 is how much is still on top. */
export function hourglass(c: Canvas, x: number, y: number, sand = 2, frame: Ramp = R.wood, grain: Ramp = R.gold): Canvas {
  c.poly([[x + 1, y + 2], [x + 10, y + 2], [x + 10, y + 5], [x + 6, y + 9.5], [x + 10, y + 14], [x + 10, y + 17], [x + 1, y + 17], [x + 1, y + 14], [x + 5, y + 9.5], [x + 1, y + 5]], '#d5eef2');
  for (let k = 0; k < sand; k++) c.rect(x + 5 - k, y + 8 - k, 2 + k * 2, 1, grain[1]);
  for (let k = 0; k < 5 - sand; k++) c.rect(x + 2 + k, y + 17 - k, 8 - k * 2, 1, grain[k ? 1 : 2]);
  c.rect(x + 5, y + 9, 2, 6, grain[1]);
  return c.rect(x, y, 12, 2, frame).rect(x, y + 18, 12, 2, frame).line(x + 2, y + 3, x + 2, y + 5, '#ffffff');
}

/** A two-armed spiral galaxy. */
export function spiral(c: Canvas, x: number, y: number, r: number, ramp: Ramp = R.purple, squash = 0.85, turn = 0): Canvas {
  for (let arm = 0; arm < 2; arm++) {
    for (let k = 0; k <= 60; k++) {
      const a = turn + arm * Math.PI + k * 0.075;
      const d = r * (0.22 + k * 0.0125);
      const size = (r / 11.7) * (2 - k * 0.025);
      c.ell(x + Math.cos(a) * d, y + Math.sin(a) * d * squash, size, size, ramp[k < 18 ? 0 : k < 38 ? 1 : 2]);
    }
  }
  return c.ell(x, y, r * 0.28, r * 0.28 * squash, '#fff3a3');
}

const DIGITS: Record<string, string> = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001001010010', '8': '111101111101111', '9': '111101111001111',
  K: '101101110101101', M: '101111111101101', B: '110101110101110', T: '111010010010010', Q: '010101101110011', S: '111100111001111',
  X: '101101010101101', V: '101101101101010', I: '111010010010111', '+': '000010111010000', '%': '101001010100101', '?': '111001011000010', '!': '010010010000010', Z: '111001010100111', A: '010101111101101', '/': '001001010100100', E: '111100111100111', '=': '000111000111000',
};
/** Tiny text: 3x5 letters. */
export function text(c: Canvas, x: number, y: number, s: string, col = INK): Canvas {
  [...s].forEach((ch, i) => {
    [...DIGITS[ch]].forEach((on, k) => {
      if (on === '1') c.set(x + i * 4 + (k % 3), y + Math.floor(k / 3), col);
    });
  });
  return c;
}

/** A curl of potato peel, about 8x8. */
export function curl(c: Canvas, x: number, y: number, ramp: Ramp = R.potato): Canvas {
  return c.art(x, y, `.aabb...\naab.bb..\nab...b..\n.bb..bc.\n..bbbbcc\n......bc\n...bbbc.\n..cc....`, { a: ramp[0], b: ramp[1], c: ramp[2] });
}

/** A signboard on a post. */
export function sign(c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp = R.wood): Canvas {
  return c.rect(x + w / 2 - 1, y + h, 2, 23 - y - h, ramp[3]).rect(x, y, w, h, ramp);
}

/** A little house; its roof starts at y. */
export function house(c: Canvas, x: number, y: number, w: number, h: number, wall: Ramp = R.cream, roof: Ramp = R.red): Canvas {
  const top = Math.ceil(w / 2);
  c.rect(x, y + top, w, h - top, wall);
  for (let k = 0; k < top; k++) c.rect(x + top - 1 - k, y + k, w - 2 * (top - 1 - k), 1, k === top - 1 ? roof[2] : roof[1]);
  return c.rect(x + Math.floor(w / 2) - 1, y + h - 4, 2, 4, R.brown[2]);
}

/** Grass with blades along the top, from y down to the bottom. */
export function grass(c: Canvas, y: number, ramp: Ramp = R.green): Canvas {
  c.rect(0, y, 24, 24 - y, ramp[1]).rect(0, 23, 24, 1, ramp[3]);
  for (let x = 1; x < 24; x += 3) c.set(x, y - 1, ramp[0]).set(x + 1, y + 1, ramp[2]);
  return c.dots(null, [0, 23], [23, 23]);
}

/** A big arrow pointing up. */
export function arrowUp(c: Canvas, x: number, y: number, h: number, ramp: Ramp = R.green): Canvas {
  for (let k = 0; k < 4; k++) c.rect(x - k, y + k, 2 + k * 2, 1, ramp[k ? 1 : 0]);
  return c.rect(x - 1, y + 4, 4, h - 4, ramp[1]).rect(x + 2, y + 4, 1, h - 4, ramp[2]);
}
