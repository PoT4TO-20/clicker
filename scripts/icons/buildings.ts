import type { Canvas } from './canvas.ts';
import { R } from './palette.ts';
import { flame, icon, peeler, plant, soil, sparkle, spud } from './parts.ts';

export const buildingIcons: Record<string, () => Canvas> = {
  // Peeler
  click: () => peeler(),
  // Potato Patch: plants above ground, potatoes below
  minesweeper: () => {
    const c = soil(icon(), 11);
    plant(c, 6, 11);
    plant(c, 17, 11);
    c.line(6, 11, 6, 14, '#a4d65e').line(17, 11, 17, 14, '#a4d65e');
    spud(c, 6, 17, 3.5, 2.5);
    spud(c, 17, 17, 3.5, 2.5);
    return c;
  },
  // Spud Farm: red barn
  tetris: () => {
    const c = icon();
    c.rect(3, 10, 18, 12, R.red);
    c.poly([[1, 10], [6, 4], [12, 1], [17, 4], [22, 10]], R.brown);
    c.poly([[4, 10], [8, 5], [12, 3], [15, 5], [19, 10]], R.red);
    c.rect(10, 5, 4, 4, '#fff8e2').rect(11, 6, 2, 2, '#643b1d');
    c.rect(7, 13, 10, 9, '#fff8e2').rect(8, 14, 8, 8, '#85522a');
    c.line(8, 14, 15, 21, '#fff8e2').line(15, 14, 8, 21, '#fff8e2');
    c.rect(1, 22, 22, 1, '#458a35').rect(1, 21, 2, 1, '#6bb03f').rect(21, 21, 2, 1, '#6bb03f');
    return c;
  },
  // Fry Factory: chimneys, and a box of fries on the front
  faceit: () => {
    const c = icon();
    c.ell(7, 2, 2.5, 1.5, '#d3cabf').ell(10, 1, 2, 1, '#f0ebe3').ell(13, 3, 2, 1, '#d3cabf').ell(16, 2, 2, 1, '#f0ebe3');
    c.rect(4, 4, 3, 8, R.red).rect(10, 5, 3, 7, R.red).rect(4, 5, 3, 1, '#fff8e2').rect(10, 6, 3, 1, '#fff8e2');
    c.poly([[1, 12], [8, 8], [8, 12], [15, 8], [15, 12], [22, 8], [22, 12]], R.steel);
    c.rect(1, 12, 22, 10, R.grey).rect(1, 22, 22, 1, '#43454f');
    c.rect(3, 14, 4, 3, '#9fd4f5').rect(17, 14, 4, 3, '#9fd4f5').rect(3, 16, 4, 1, '#539fdc').rect(17, 16, 4, 1, '#539fdc');
    for (const [x, y] of [[9, 12], [11, 11], [13, 13], [14, 12]]) c.rect(x, y, 1, 5, '#fbce3c');
    c.rect(10, 12, 1, 5, '#dc9a1f').rect(12, 12, 1, 5, '#dc9a1f');
    c.rect(8, 16, 8, 5, R.red).rect(10, 18, 4, 1, '#fbce3c');
    return c;
  },
  // Potato Planet: a potato with a ring
  basket: () => {
    const c = icon();
    const back = icon().ring(11.5, 12, 11.5, 4, 1.5, '#c96a1e').clip((_, y) => y < 12);
    c.stamp(back);
    spud(c, 11.5, 11.5, 7, 8);
    const front = icon().ring(11.5, 12, 11.5, 4, 1.5, '#ffc46b').clip((_, y) => y >= 12);
    c.stamp(front);
    sparkle(c, 3, 3);
    c.dots('#fbce3c', [20, 2], [22, 20], [2, 20]);
    return c;
  },
  // Potato Lab: a potato in a bubbling flask
  lab: () => {
    const c = icon();
    c.rect(8, 0, 8, 2, R.steel);
    c.rect(9, 2, 6, 6, '#d5eef2').rect(9, 2, 1, 6, '#ffffff').rect(14, 2, 1, 6, '#8f9eab');
    c.poly([[9, 7], [14, 7], [21, 19], [21, 22], [2, 22], [2, 19]], '#d5eef2');
    c.poly([[6, 13], [17, 13], [21, 19], [21, 22], [2, 22], [2, 19]], R.green);
    c.line(8, 8, 2, 18, '#ffffff').line(15, 8, 21, 18, '#8f9eab').rect(3, 22, 18, 1, '#2c6130');
    spud(c, 11.5, 18, 4, 3);
    c.dots('#eaffc9', [8, 14], [16, 15], [6, 18], [18, 19], [11, 11], [13, 9]);
    return c;
  },
  // Spud Rocket: the rocket is a potato
  rocket: () => {
    const c = icon();
    c.poly([[7, 10], [2, 17], [2, 20], [8, 16]], R.red).poly([[16, 10], [21, 17], [21, 20], [15, 16]], R.red);
    spud(c, 11.5, 9.5, 5.5, 9);
    c.ell(11.5, 8.5, 2.5, 2.5, R.steel).ell(11.5, 8.5, 1.5, 1.5, '#539fdc').set(11, 8, '#9fd4f5');
    c.rect(9, 17, 6, 2, R.grey);
    return flame(c, 12, 19, 5);
  },
  // Potato Galaxy: a spiral with a potato in the middle
  galaxy: () => {
    const c = icon();
    for (let arm = 0; arm < 2; arm++) {
      for (let k = 0; k <= 60; k++) {
        const a = arm * Math.PI + k * 0.075;
        const r = 3 + k * 0.145;
        const x = 11.5 + Math.cos(a) * r;
        const y = 11.5 + Math.sin(a) * r * 0.85;
        const size = 2.2 - k * 0.028;
        c.ell(x, y, size, size, k < 18 ? '#cda2f2' : k < 38 ? '#9561d1' : '#6c41a5');
      }
    }
    c.dots('#ffffff', [5, 6], [18, 17], [7, 18], [17, 5]).dots('#fff3a3', [2, 2], [21, 21], [21, 3], [2, 19]);
    c.ell(11.5, 11.5, 4.5, 4, '#fcc3d3');
    return spud(c, 11.5, 11.5, 3.5, 3);
  },
  // Tater Time Machine: a clock with a potato face, coils on the sides
  timemachine: () => {
    const c = icon();
    c.rect(5, 19, 14, 3, R.brown).rect(3, 22, 18, 1, R.brown[3]);
    c.rect(0, 8, 3, 8, R.teal).rect(21, 8, 3, 8, R.teal);
    for (const y of [9, 11, 13]) c.rect(0, y, 3, 1, '#1d5f63').rect(21, y, 3, 1, '#1d5f63');
    c.ell(11.5, 10.5, 9.5, 9.5, R.gold).ell(11.5, 10.5, 7.5, 7.5, R.potato);
    c.dots('#613f20', [11, 4], [12, 4], [11, 17], [12, 17], [5, 10], [5, 11], [18, 10], [18, 11], [8, 14], [15, 13]);
    c.line(11, 10, 11, 6, '#37333f', 2).line(12, 11, 16, 8, '#ac2f30').set(11, 10, '#fff3a3').set(12, 10, '#fff3a3');
    c.dots('#9fd4f5', [1, 5], [22, 5], [2, 3], [21, 3]).dots('#ffffff', [1, 4], [22, 4]);
    return c;
  },
  // Mash Multiverse: bubbles, each with its own potato world
  multiverse: () => {
    const c = icon();
    const bubble = (x: number, y: number, r: number, ramp: typeof R.blue, inner: typeof R.potato) => {
      c.ell(x, y, r, r, ramp);
      spud(c, x, y, r * 0.55, r * 0.5, inner);
      c.dots('#ffffff', [x - r * 0.6, y - r * 0.5], [x - r * 0.45, y - r * 0.65]);
    };
    bubble(7.5, 7.5, 7, R.purple, R.potato);
    bubble(18, 5, 4.5, R.teal, R.pink);
    bubble(17, 16, 6, R.blue, R.gold);
    bubble(6, 18.5, 4.5, R.pink, R.green);
    return c;
  },
};
