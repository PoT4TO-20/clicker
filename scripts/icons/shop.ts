import type { Canvas } from './canvas.ts';
import { R } from './palette.ts';
import { icon } from './parts.ts';

export const shopIcons: Record<string, () => Canvas> = {
  // Night Watch: an owl on a branch under the moon
  'night-watch': () => {
    const c = icon();
    c.ell(18, 5, 4.5, 4.5, R.gold).dots('#ffffff', [2, 3], [5, 1], [22, 14]);
    c.ell(10, 12, 6, 8, R.brown).dots(R.brown[1], [5, 3], [5, 4], [6, 4], [14, 4], [15, 3], [15, 4]);
    c.ell(10, 15, 3, 4, R.wood).dots(R.brown[1], [9, 13], [11, 14], [9, 16], [11, 17]);
    c.ell(7.5, 8.5, 2.2, 2.2, '#fff3a3').ell(12.5, 8.5, 2.2, 2.2, '#fff3a3');
    c.rect(7, 8, 2, 2, '#25222c').rect(12, 8, 2, 2, '#25222c').rect(10, 10, 1, 2, '#f0912f');
    c.rect(0, 20, 23, 2, R.wood).rect(8, 19, 2, 2, '#f0912f').rect(11, 19, 2, 2, '#f0912f');
    return c;
  },
};
