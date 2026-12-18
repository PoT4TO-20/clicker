import type { Canvas } from './canvas.ts';
import { R } from './palette.ts';
import { icon, plant, sack, soil, spud } from './parts.ts';
import { buildingAchievements } from './achievements-buildings.ts';
import { otherAchievements } from './achievements-other.ts';

export const achievementIcons: Record<string, () => Canvas> = {
  ...buildingAchievements,
  ...otherAchievements,
  // First step on the potato field: a boot on the soil
  clicks1: () => {
    const c = soil(icon(), 17);
    plant(c, 4, 17);
    c.rect(10, 2, 7, 10, R.brown).rect(10, 2, 7, 2, R.wood[0]);
    c.poly([[10, 11], [17, 11], [22, 14], [22, 17], [10, 17]], R.brown).rect(10, 17, 13, 2, '#25222c');
    c.dots('#fff8e2', [15, 6], [16, 8], [15, 10], [17, 12]);
    return c;
  },
  // Savings Sack: a tied sack with a coin
  held1: () => {
    const c = sack(icon(), 2, 21, R.wood);
    c.ell(18, 17, 5, 5, R.gold).ell(18, 17, 3.5, 3.5, R.gold[2]);
    return spud(c, 18, 17, 2.5, 2);
  },
};
