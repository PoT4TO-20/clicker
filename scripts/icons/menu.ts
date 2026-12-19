// The small pictures on the menu buttons and beside prices, instead of emoji
// (which look different on every device).

import type { Canvas } from './canvas.ts';
import { R } from './palette.ts';
import { icon, medal, moon, spud, star, sun, trophy } from './parts.ts';

/** A four-pointed star with a light middle. */
const twinkle = (c: Canvas, x: number, y: number, r: number): Canvas => {
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      const [a, b] = [Math.abs(i), Math.abs(j)];
      // thin points that widen towards the middle
      if ((a + 1.2) * (b + 1.2) > r * 2 + 2) continue;
      c.set(x + i, y + j, a + b < r * 0.45 ? R.gold[0] : i + j > r * 0.6 ? R.gold[2] : R.gold[1]);
    }
  }
  return c;
};

export const menuIcons: Record<string, () => Canvas> = {
  achievements: () => trophy(icon(), 12, 2),
  bought: () =>
    icon()
      .ring(11.5, 4.5, 4, 3.5, 1.5, R.brown[1])
      .rect(1, 11, 4, 9, R.orange).rect(19, 11, 4, 9, R.orange)
      .ell(11.5, 9, 8, 6, R.red).rect(4, 9, 16, 13, R.red)
      .rect(4, 10, 16, 2, R.red[2]).rect(10, 9, 4, 5, R.gold)
      .rect(6, 15, 12, 6, R.orange).rect(6, 17, 12, 1, R.orange[3]),
  stats: () =>
    icon()
      .rect(1, 2, 22, 20, R.grey[1]).rect(2, 3, 20, 18, R.white[0])
      .rect(4, 12, 4, 7, R.green).rect(10, 5, 4, 14, R.red).rect(16, 9, 4, 10, R.blue)
      .rect(3, 19, 18, 1, R.grey[3]),
  leaderboard: () => star(medal(icon()), 11.5, 15.5, 4, R.gold[0]),
  dark: () => moon(icon(), 11, 11.5, 9),
  light: () => sun(icon(), 11.5, 11.5, 6),
  ascend: () => twinkle(twinkle(twinkle(icon(), 9, 13, 9), 19, 5, 4), 19, 19, 3),
  potato: () => spud(icon(), 11.5, 12, 10, 7.5),
};
