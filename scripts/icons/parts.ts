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
