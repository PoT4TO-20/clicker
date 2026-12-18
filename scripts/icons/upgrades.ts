import type { Canvas } from './canvas.ts';
import { R } from './palette.ts';
import { hand, icon, peeler, plant, soil, sparkle, spud } from './parts.ts';

export const upgradeIcons: Record<string, () => Canvas> = {
  // Tapper: a finger tapping a potato
  tapper1: () => {
    const c = icon();
    spud(c, 9, 7, 7.5, 6);
    c.line(18, 3, 20, 1, '#dc9a1f').line(19, 6, 22, 5, '#dc9a1f').line(19, 9, 21, 10, '#dc9a1f');
    return hand(c, 8, 9);
  },
  // Sharp Peeler
  cursorer1: () => {
    const c = peeler(R.blue);
    sparkle(c, 16, 3, '#9fd4f5', true);
    return c;
  },
  // Watering Can
  mine2: () => {
    const c = icon();
    c.ring(17, 11, 5, 6, 1.5, R.teal);
    c.rect(8, 7, 10, 13, R.teal).rect(8, 7, 10, 2, R.teal[0]).rect(9, 20, 8, 1, R.teal[3]).rect(8, 12, 10, 1, R.teal[2]);
    c.line(7, 15, 3, 9, R.teal[1], 2).line(1, 10, 5, 7, R.teal[0], 2);
    c.dots('#539fdc', [0, 13], [2, 14], [1, 16], [0, 19], [3, 18], [2, 21]);
    c.ring(12.5, 5, 4, 3.5, 1, R.teal[2]).rect(8, 7, 10, 2, R.teal[0]);
    return c;
  },
  // Tractor
  tetris1: () => {
    const c = icon();
    c.rect(8, 3, 9, 8, R.red).rect(10, 5, 5, 5, '#9fd4f5').line(10, 8, 12, 5, '#ffffff').rect(7, 2, 11, 2, R.red[2]);
    c.rect(9, 10, 14, 7, R.red).rect(21, 11, 2, 5, '#fff3a3').rect(16, 13, 4, 1, R.red[3]).rect(16, 15, 4, 1, R.red[3]);
    c.rect(19, 5, 2, 5, R.grey).dots('#d3cabf', [19, 3], [21, 2], [20, 1]);
    c.ell(7.5, 16, 6.5, 6.5, R.black).ell(7.5, 16, 3, 3, R.gold).rect(7, 15, 2, 2, R.gold[3]);
    c.ell(19, 19, 3.5, 3.5, R.black).ell(19, 19, 1, 1, '#fbce3c');
    return c;
  },
  // Sea Salt
  faceit4: () => {
    const c = icon();
    c.ell(11.5, 4, 5.5, 3.5, R.steel).rect(6, 5, 12, 2, R.steel[2]);
    c.dots('#37333f', [9, 3], [12, 2], [14, 4], [11, 4]);
    c.poly([[6, 7], [17, 7], [19, 21], [4, 21]], '#d5eef2').poly([[5, 11], [18, 11], [19, 21], [4, 21]], '#ffffff');
    c.line(18, 11, 19, 21, '#d3cabf').line(17, 12, 18, 21, '#f0ebe3').rect(4, 21, 16, 1, '#a89c90').line(6, 7, 4, 20, '#9fd4f5');
    c.art(8, 12, `bb.cc..b\n..bb.bb.\n........\nbb..bb..\n..bb..bb`);
    return c;
  },
  // Microscope
  lab1: () => {
    const c = icon();
    c.ring(12, 12, 8, 8, 2.5, R.navy).clip((x, y) => x > 12 && y > 4);
    c.rect(3, 20, 18, 3, R.navy).rect(4, 15, 11, 2, R.steel);
    spud(c, 8, 14, 2, 1);
    c.poly([[6, 3], [10, 1], [13, 9], [9, 11]], R.steel).line(6, 2, 9, 0, '#25222c', 2).line(9, 11, 12, 10, '#37333f', 2);
    c.rect(12, 5, 5, 3, R.navy).ell(19, 12, 1.5, 1.5, R.gold);
    return c;
  },
  // Peeled Seed Potatoes: half-peeled potato sprouting
  'syn-click-minesweeper-1': () => {
    const c = soil(icon(), 17);
    spud(c, 11.5, 14, 7, 6, R.peeled);
    const skin = spud(icon(), 11.5, 14, 7, 6).clip((x, y) => y > 13 + Math.sin(x) * 1.2);
    c.stamp(skin);
    plant(c, 12, 8);
    c.line(12, 7, 12, 9, '#458a35');
    c.art(18, 9, `.tu\ntt.\n.tt\ntT.`);
    return c;
  },
  // Potato Sack
  global1: () => {
    const c = icon();
    spud(c, 8, 6, 3.5, 3);
    spud(c, 15, 6, 3.5, 3);
    spud(c, 11.5, 4, 3.5, 3);
    c.ell(11.5, 15.5, 9, 7, R.wood).rect(4, 7, 16, 3, R.wood).rect(4, 10, 16, 1, R.wood[3]).rect(5, 21, 14, 2, R.wood[2]);
    c.ell(11.5, 16, 4, 3, '#fff8e2');
    return spud(c, 11.5, 16, 2.5, 1.8);
  },
  // Golden Peel: a curl of golden peel
  'shave-mult1': () => {
    const c = icon();
    // ribbon falling in loops: light outside, dark inside
    c.poly([[4, 2], [17, 2], [20, 5], [17, 8], [8, 11], [6, 9], [14, 6], [14, 5], [4, 5]], R.gold[1]);
    c.poly([[8, 11], [6, 9], [5, 11], [7, 14], [16, 15], [17, 12]], R.gold[3]);
    c.poly([[16, 12], [19, 14], [18, 17], [10, 19], [8, 17], [15, 15]], R.gold[1]);
    c.poly([[8, 17], [10, 19], [13, 20], [13, 22], [9, 22], [6, 19]], R.gold[3]);
    c.line(4, 2, 17, 2, R.gold[0]).line(18, 3, 19, 4, R.gold[0]).line(17, 12, 19, 14, R.gold[0]);
    c.line(8, 11, 17, 8, R.gold[2]).line(10, 19, 18, 17, R.gold[2]).line(4, 5, 13, 5, R.gold[2]);
    sparkle(c, 21, 10, '#fbce3c');
    return sparkle(c, 3, 17, '#fbce3c');
  },
  // Night Watch: an owl on a branch under the moon
  offline1: () => {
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
