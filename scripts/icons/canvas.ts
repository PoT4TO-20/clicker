// A 24x24 drawing board and a small PNG reader/writer (no packages needed).
// Coordinates are pixels: 0,0 is top left. Light comes from the top left.

import { deflateSync } from 'node:zlib';
import { LETTERS, type Ramp } from './palette.ts';

export const SIZE = 24;
export const SCALE = 8; // each drawn pixel becomes 8x8 in the file: 192x192

export type Paint = string | Ramp | null; // null erases
type Point = [number, number];

export class Canvas {
  px: (string | null)[] = new Array(SIZE * SIZE).fill(null);

  set(x: number, y: number, col: string | null): this {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) this.px[y * SIZE + x] = col;
    return this;
  }

  get(x: number, y: number): string | null {
    return x >= 0 && y >= 0 && x < SIZE && y < SIZE ? this.px[y * SIZE + x] : null;
  }

  /** Several single pixels in one colour. */
  dots(col: string | null, ...pts: Point[]): this {
    for (const [x, y] of pts) this.set(x, y, col);
    return this;
  }

  /** Rectangle. A ramp gives a light top/left edge and a dark bottom/right edge. */
  rect(x: number, y: number, w: number, h: number, paint: Paint): this {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let col = paint as string | null;
        if (Array.isArray(paint)) {
          if ((i === w - 1 && w > 2) || (j === h - 1 && h > 2)) col = paint[2];
          else if (i === 0 || j === 0) col = paint[0];
          else col = paint[1];
        }
        this.set(x + i, y + j, col);
      }
    }
    return this;
  }

  /** Ellipse from its centre and radii (halves allowed: centre 11.5, radius 5). A ramp is shaded like a ball. */
  ell(cx: number, cy: number, rx: number, ry: number, paint: Paint): this {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const nx = (x - cx) / (rx + 0.25);
        const ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny > 1) continue;
        this.set(x, y, Array.isArray(paint) ? ball(nx, ny, paint) : paint);
      }
    }
    return this;
  }

  /** Empty ellipse ring. */
  ring(cx: number, cy: number, rx: number, ry: number, width: number, paint: Paint): this {
    const t = new Canvas().ell(cx, cy, rx, ry, paint);
    t.ell(cx, cy, rx - width, ry - width, '#000001');
    return this.stamp(t.swap('#000001', null));
  }

  line(x0: number, y0: number, x1: number, y1: number, col: string, width = 1): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n);
      const y = Math.round(y0 + ((y1 - y0) * k) / n);
      for (let j = 0; j < width; j++) for (let i = 0; i < width; i++) this.set(x + i, y + j, col);
    }
    return this;
  }

  /** Filled polygon. A ramp is shaded from top left to bottom right. */
  poly(pts: Point[], paint: Paint): this {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        if (!inside(x, y, pts)) continue;
        const nx = ((x - x0) / Math.max(1, x1 - x0)) * 2 - 1;
        const ny = ((y - y0) / Math.max(1, y1 - y0)) * 2 - 1;
        this.set(x, y, Array.isArray(paint) ? shade(nx * 0.8, ny * 0.8, paint) : paint);
      }
    }
    return this;
  }

  /** Rows of letters from palette.ts; `extra` adds or replaces letters. */
  art(x: number, y: number, rows: string, extra: Record<string, string> = {}): this {
    rows
      .split('\n')
      .map((r) => r.trim())
      .filter((r) => r !== '')
      .forEach((row, j) => {
        [...row].forEach((ch, i) => {
          if (ch === '.') return;
          const col = extra[ch] ?? LETTERS[ch];
          if (!col) throw new Error(`unknown letter "${ch}" in ${row}`);
          this.set(x + i, y + j, col);
        });
      });
    return this;
  }

  /** Put another drawing on top, moved by dx, dy. */
  stamp(other: Canvas, dx = 0, dy = 0): this {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const col = other.get(x, y);
        if (col) this.set(x + dx, y + dy, col);
      }
    }
    return this;
  }

  flip(): Canvas {
    const out = new Canvas();
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) out.set(SIZE - 1 - x, y, this.get(x, y));
    return out;
  }

  swap(from: string, to: string | null): this {
    this.px = this.px.map((c) => (c === from ? to : c));
    return this;
  }

  /** Replace one ramp's colours with another's. */
  tint(from: Ramp, to: Ramp): this {
    this.px = this.px.map((c) => {
      const i = c ? from.indexOf(c) : -1;
      return i < 0 ? c : to[i];
    });
    return this;
  }

  /** Erase everything where `keep` is false. */
  clip(keep: (x: number, y: number) => boolean): this {
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (!keep(x, y)) this.set(x, y, null);
    return this;
  }
}

function shade(nx: number, ny: number, ramp: Ramp): string {
  const v = nx * 0.6 + ny * 0.8;
  return v < -0.5 ? ramp[0] : v < 0.3 ? ramp[1] : v < 0.72 ? ramp[2] : ramp[3];
}

/** How much light a round surface gets at nx, ny (-1 to 1 from its centre): about 0 to 1. */
export function light(nx: number, ny: number): number {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return nx * -0.42 + ny * -0.56 + nz * 0.71;
}

function ball(nx: number, ny: number, ramp: Ramp): string {
  const v = light(nx, ny);
  return v > 0.93 ? ramp[0] : v > 0.45 ? ramp[1] : v > 0.08 ? ramp[2] : ramp[3];
}

function inside(x: number, y: number, pts: Point[]): boolean {
  let odd = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const cross = (x - xi) * (yj - yi) - (y - yi) * (xj - xi);
    if (Math.abs(cross) < 1e-9 && x >= Math.min(xi, xj) && x <= Math.max(xi, xj) && y >= Math.min(yi, yj) && y <= Math.max(yi, yj)) return true;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
}

// ── PNG ─────────────────────────────────────────────────────

/** Hidden note in our own files, so pictures drawn by hand are never overwritten. */
export const NOTE = 'made by npm run icons:draw';

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function chunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  let crc = 0xffffffff;
  for (const b of body) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}

/** PNG bytes for any pixel grid (used for icons and for the preview sheet). */
export function png(width: number, height: number, at: (x: number, y: number) => string | null): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const col = at(x, y);
      if (!col) continue;
      raw.writeUInt32BE(((parseInt(col.slice(1), 16) << 8) | 255) >>> 0, y * (width * 4 + 1) + 1 + x * 4);
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head),
    chunk('tEXt', Buffer.from(`Comment\0${NOTE}`, 'latin1')),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export const iconPng = (c: Canvas): Buffer =>
  png(SIZE * SCALE, SIZE * SCALE, (x, y) => c.get(Math.floor(x / SCALE), Math.floor(y / SCALE)));
