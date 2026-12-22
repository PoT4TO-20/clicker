// Upgrades for Potato Planets, Labs, Potato Rockets, Galaxies, Time Machines and Multiverses.

import type { Canvas } from './canvas.ts';
import { R, type Ramp } from './palette.ts';
import {
  backdrop, bolt, bowl, clock, cloud, crate, crown, curl, face, flame, friesBox, fry, gear, grass, hourglass, house,
  icon, medal, night, peeler, planet, plant, portal, rocket, soil, sparkle, spiral, spud, spudman, star, stars, sun, text,
} from './parts.ts';

const INK = '#37333f';

/** A glass tank, w wide and h tall, with liquid. */
const tank = (c: Canvas, x: number, y: number, w: number, h: number, liquid: string) =>
  c.rect(x, y, w, h, liquid).rect(x, y, 1, h, '#ffffff').rect(x + w - 1, y, 1, h, '#8f9eab').rect(x - 1, y - 2, w + 2, 2, R.steel).rect(x - 1, y + h, w + 2, 2, R.grey);

/** A small fry-coloured rocket, 5 wide and 9 tall. */
const dart = (c: Canvas, x: number, y: number, ramp: Ramp = R.red) =>
  c.art(x, y, `..a..\n.www.\n.wcw.\n.wcw.\n.www.\nawwwb\nawwwb\n.yoy.\n..o..`, { a: ramp[1], b: ramp[2], w: '#f0ebe3' });

/** Half of one drawing beside half of another. */
const halves = (left: Canvas, right: Canvas) => icon().stamp(left.clip((x) => x < 12)).stamp(right.clip((x) => x >= 12));

export const lateUpgrades: Record<string, () => Canvas> = {
  // ── Potato Planets ──
  // Potato Moon: a cratered potato moon behind the planet
  basket1: () => {
    const c = planet(icon(), 8, 16, 7, R.blue, '#6bb03f');
    spud(c, 17, 6, 5, 5, R.white);
    return c.ell(16, 5, 1, 1, '#a89c90').ell(19, 8, 1, 0.6, '#a89c90').dots('#fbce3c', [4, 3], [21, 18], [9, 5]);
  },
  // Potato Atmosphere: layers of air around a potato
  basket2: () => spud(icon().ell(11.5, 11.5, 11.5, 11.5, '#3575b5').ell(11.5, 11.5, 10, 10, '#539fdc').ell(11.5, 11.5, 8.5, 8.5, '#9fd4f5').dots('#ffffff', [4, 5], [5, 4], [6, 4], [17, 19], [18, 18]), 11.5, 11.5, 6.5, 6),
  // Orbital Farms: a barn dome circling a planet
  basket3: () => {
    const c = icon().ring(11.5, 13, 11, 6, 1, '#8f9eab');
    planet(c, 11.5, 14, 6, R.potato, '#6bb03f');
    c.stamp(icon().ring(11.5, 13, 11, 6, 1, '#c3ced6').clip((_, y) => y > 14));
    c.rect(1, 1, 9, 8, '#c9ecf2').rect(1, 1, 9, 1, '#ffffff').rect(1, 8, 9, 2, R.steel);
    plant(c, 5, 8);
    return c.rect(16, 4, 6, 5, R.red).poly([[15, 4], [19, 1], [22, 4]], R.brown).rect(18, 6, 2, 3, '#fff8e2');
  },
  // Potato Rings: three coloured rings
  basket4: () => {
    const rings = () => icon().ring(11.5, 12, 11.5, 5, 1, '#9561d1').ring(11.5, 12, 10, 4, 1, '#ee87a8').ring(11.5, 12, 8.8, 3, 1, '#fbce3c');
    const c = rings().clip((_, y) => y < 12);
    spud(c, 11.5, 11.5, 6, 7);
    return c.stamp(rings().clip((_, y) => y >= 12));
  },
  // Mashed Oceans: waves of mash with a boat
  basket5: () => {
    const c = backdrop(icon(), '#9fd4f5');
    c.poly([[12, 2], [12, 10], [6, 10]], '#ffffff').poly([[13, 4], [13, 10], [17, 10]], '#f0ebe3').rect(12, 2, 1, 10, '#643b1d').poly([[5, 11], [19, 11], [16, 15], [8, 15]], R.red);
    for (let x = 0; x < 24; x++) {
      const y = 15 + Math.round(Math.sin(x * 0.9) * 1);
      c.rect(x, y, 1, 24 - y, '#eed471').set(x, y, '#fcf18e').set(x, y + 4, '#dcb955').set(x, 21 + (x % 6 > 2 ? 1 : 0), '#dcb955');
    }
    return c.dots(null, [0, 23], [23, 23]);
  },
  // Gravy Volcanoes
  basket6: () => {
    const c = icon().poly([[8, 9], [15, 9], [22, 23], [1, 23]], R.soil);
    c.rect(8, 8, 8, 2, '#a9713c').line(11, 9, 8, 17, '#85522a', 2).line(13, 9, 16, 20, '#85522a', 2).line(8, 17, 9, 21, '#85522a', 2).line(11, 10, 8, 17, '#d9a066').line(13, 10, 15, 18, '#d9a066');
    c.rect(11, 3, 2, 5, '#85522a').ell(11.5, 3, 3, 2, R.brown).ell(5, 5, 1, 1, '#85522a').ell(18, 4, 1, 1, '#85522a').dots('#a9713c', [3, 9], [20, 8], [15, 1], [8, 0]);
    return c;
  },
  // Root Core: a planet cut open, roots around a glowing core
  basket7: () => {
    const c = icon().ell(11.5, 11.5, 11, 11, R.potato).ell(11.5, 11.5, 8.5, 8.5, R.soil[1]).ell(11.5, 11.5, 4, 4, R.orange).ell(11.5, 11.5, 2, 2, '#fff3a3');
    for (let k = 0; k < 8; k++) {
      const a = k * 0.785 + 0.2;
      c.line(11.5 + Math.cos(a) * 4.5, 11.5 + Math.sin(a) * 4.5, 11.5 + Math.cos(a + 0.35) * 8, 11.5 + Math.sin(a + 0.35) * 8, '#f7e5b8');
    }
    return c;
  },
  // Planetary Peeler: a giant peeler skinning a planet
  basket8: () => {
    const c = planet(icon(), 9, 15, 8.5, R.peeled, '#dcb955');
    c.stamp(planet(icon(), 9, 15, 8.5, R.green, '#458a35').clip((x, y) => y > 13 + x * 0.35));
    const p = icon().art(12, 0, `.....rr....\n....rrRR...\n...sdRR....\n..sdd.RR...\n.sdd...RR..\nsdd.....RR.\n.RR....rRRr\n..RR..rR.Rr\n...RRRR....`);
    return curl(c.stamp(p), 1, 1, R.green);
  },
  // Potato Satellites
  basket9: () => {
    const c = night(11);
    spud(c, 11.5, 11.5, 5, 5);
    c.line(8, 8, 1, 2, '#c3ced6').line(15, 8, 22, 2, '#c3ced6').line(8, 15, 2, 21, '#c3ced6').line(15, 15, 21, 21, '#c3ced6');
    return c.rect(10, 10, 4, 3, R.steel).set(11, 11, '#d94a3a').dots('#f58a6c', [1, 1], [23, 1], [1, 22], [22, 22]);
  },
  // Starch Clouds raining starch
  basket10: () => {
    const c = cloud(icon(), 7, 5, 1.4, ['#f7e5b8', '#e8c98a', '#c9a05a', '#a87f3e']);
    for (const [x, y] of [[4, 13], [8, 15], [13, 14], [17, 16], [6, 19], [11, 20], [20, 20], [15, 21]]) c.rect(x, y, 2, 2, '#f7e5b8').set(x + 1, y + 1, '#c9a05a');
    return cloud(c, 15.5, 9, 1.4, ['#f7e5b8', '#e8c98a', '#c9a05a', '#a87f3e']);
  },
  // Twin Suns
  basket11: () => {
    const c = sun(icon(), 7, 7, 4);
    sun(c, 17, 9, 3.2, R.orange);
    return c.stamp(icon().ell(11.5, 25, 15, 8, R.potato)).dots('#8f6420', [6, 20], [14, 19], [10, 22]);
  },
  // Planet of Plenty: a horn of plenty on a planet
  basket12: () => {
    const c = icon().stamp(icon().ell(11.5, 24, 14, 8, R.green));
    c.poly([[1, 6], [5, 4], [17, 9], [17, 17], [9, 15], [4, 10]], R.wood).line(5, 5, 4, 10, '#6e4020').line(9, 6, 8, 14, '#6e4020').line(13, 8, 12, 16, '#6e4020').ell(17, 13, 2, 4.5, R.brown[3]);
    spud(c, 18, 11, 2.5, 2);
    spud(c, 20, 15, 3, 2.3);
    spud(c, 15.5, 17, 3, 2.3);
    return c.ell(20, 9, 1.5, 1.5, R.red).ell(19, 18.5, 1.8, 1.8, R.orange);
  },

  // ── Potato Labs ──
  // Petri Dishes
  lab2: () => {
    const c = icon();
    const dish = (x: number, y: number, r: number, ramp: Ramp) => c.ell(x, y, r, r, '#8f9eab').ell(x, y, r - 1, r - 1, '#eaf5f8').ell(x - 1.5, y - 1, 1.6, 1.4, ramp).ell(x + 2, y + 1.5, 1.3, 1.5, ramp).ell(x + 1.5, y - 2.5, 0.8, 0.8, ramp).set(x - 2, y + 3, ramp[2]);
    dish(6.5, 7, 6, R.green);
    dish(17, 9, 6, R.pink);
    dish(9, 17.5, 5.8, R.purple);
    return c;
  },
  // Gene Splicer: a double helix being cut
  lab3: () => {
    const c = icon();
    for (let y = 0; y < 24; y++) {
      const a = Math.sin(y * 0.42) * 4.5;
      if (y % 2) c.line(8.5 - a, y, 8.5 + a, y, y % 4 === 1 ? '#fbce3c' : '#6bb03f');
      c.rect(Math.round(8.5 - a), y, 2, 1, '#539fdc').rect(Math.round(8.5 + a), y, 2, 1, '#d94a3a');
    }
    c.line(11, 11, 18, 7, R.steel[1], 2).line(11, 11, 18, 14, R.steel[2], 2);
    return c.ring(20, 6, 2.5, 2.5, 1, R.red[1]).ring(20, 16, 2.5, 2.5, 1, R.red[1]);
  },
  // Lab Coats
  lab4: () => {
    const c = icon();
    c.line(11, 0, 11, 2, '#8f9eab').poly([[7, 3], [16, 3], [21, 8], [23, 17], [19, 18], [18, 12], [18, 23], [5, 23], [5, 12], [4, 18], [0, 17], [2, 8]], R.white);
    c.poly([[9, 3], [14, 3], [11.5, 9]], '#539fdc').line(8, 3, 11, 10, '#d3cabf').line(15, 3, 12, 10, '#d3cabf').line(11, 10, 11, 22, '#a89c90').dots(INK, [13, 12], [13, 15], [13, 18]);
    return c.rect(14, 10, 3, 3, '#d3cabf').rect(15, 8, 1, 3, '#d94a3a').rect(7, 17, 3, 3, '#d3cabf').rect(14, 17, 3, 3, '#d3cabf');
  },
  // Potato Serum: a syringe dripping into a potato
  lab5: () => {
    const c = icon();
    spud(c, 7, 17, 6.5, 5.5);
    c.line(19, 1, 22, 4, '#5d6b7a', 2).line(20, 3, 18, 5, '#8f9eab', 2).poly([[14, 5], [17, 8], [11, 14], [8, 11]], '#d5eef2').poly([[12, 8], [14, 10], [11, 14], [8, 11]], '#6bb03f').line(13, 4, 18, 9, '#5d6b7a', 2);
    return c.line(9, 13, 6, 16, '#8f9eab').dots('#a4d65e', [5, 16], [4, 18], [8, 19], [2, 16]).line(11, 9, 14, 6, '#ffffff');
  },
  // Cloning Vats: three identical potatoes in tanks
  lab6: () => {
    const c = icon();
    for (const x of [1, 9, 17]) {
      tank(c, x, 4, 6, 15, '#8fe3cf');
      spud(c, x + 2.5, 11.5, 1.8, 3);
      c.dots('#ffffff', [x + 1, 6], [x + 4, 8], [x + 3, 16]);
    }
    return c.rect(0, 21, 24, 2, R.grey);
  },
  // Mad Scientist: wild hair, goggles and a flask
  lab7: () => {
    const c = spudman(icon(), 10, 13, 6, 'wow');
    c.art(3, 2, `.w..w..w..w...\nwwwwwwwwwwwww.\n.wWwwwWwwwWww.\nwwww.....wwwww\n.Ww.......wW..`);
    c.ring(8, 11, 2, 2, 1, '#5d6b7a').ring(12, 11, 2, 2, 1, '#5d6b7a').set(8, 11, '#6bb03f').set(12, 11, '#6bb03f');
    return c.rect(19, 11, 3, 3, '#d5eef2').poly([[19, 14], [21, 14], [23, 19], [17, 19]], R.green).dots('#a4d65e', [20, 9], [22, 7], [19, 6]);
  },
  // Starch Reactor
  lab8: () => {
    const c = icon();
    c.poly([[7, 5], [16, 5], [18, 14], [20, 22], [3, 22], [5, 14]], R.white).ell(11.5, 5, 4.5, 1.5, '#a89c90').ell(11, 2.5, 3.5, 1.8, '#d3cabf').ell(14, 1.5, 2, 1.2, '#f0ebe3');
    c.ell(11.5, 15, 5, 5, '#fbce3c').rect(3, 22, 18, 1, '#5d6b7a');
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + k * 2.094;
      c.poly([[11.5, 15], [11.5 + Math.cos(a - 0.45) * 4.6, 15 + Math.sin(a - 0.45) * 4.6], [11.5 + Math.cos(a + 0.45) * 4.6, 15 + Math.sin(a + 0.45) * 4.6]], INK);
    }
    return c.ell(11.5, 15, 1, 1, '#fbce3c');
  },
  // Nobel Potato: a medal with a potato
  lab9: () => spud(medal(icon(), R.gold, R.blue), 11.5, 15, 4, 3.2),
  // Mutant Tubers: three eyes, tentacles
  lab10: () => {
    const c = icon();
    c.line(5, 16, 1, 21, '#6bb03f', 2).line(9, 18, 7, 22, '#6bb03f', 2).line(15, 18, 17, 22, '#458a35', 2).line(18, 16, 22, 20, '#458a35', 2);
    spud(c, 11.5, 12, 8, 7.5, R.green);
    for (const [x, y, r] of [[7, 10, 2], [12, 7, 2.5], [17, 11, 2]]) c.ell(x, y, r, r, '#ffffff').rect(x, y, 2, 2, '#d94a3a');
    c.line(12, 4, 12, 1, '#6bb03f').ell(12, 1, 1, 1, '#ee87a8');
    return c.rect(8, 15, 8, 2, INK).dots('#ffffff', [9, 15], [12, 15], [14, 16]);
  },
  // AI Agronomist: a chip with a sprout
  lab11: () => {
    const c = icon();
    for (let k = 4; k < 20; k += 3) c.rect(k, 1, 1, 22, '#dc9a1f').rect(1, k, 22, 1, '#dc9a1f');
    c.rect(3, 3, 18, 18, R.teal).rect(6, 6, 12, 12, '#25222c');
    plant(c, 12, 15);
    return c.rect(12, 14, 1, 2, '#458a35').dots('#8fe3cf', [7, 7], [16, 7], [7, 16], [16, 16]);
  },
  // Perfect Potato Formula: a blackboard
  lab12: () => {
    const c = icon().rect(0, 2, 24, 18, R.wood).rect(2, 4, 20, 14, '#2c6130').rect(4, 20, 2, 3, R.wood[3]).rect(18, 20, 2, 3, R.wood[3]).rect(14, 18, 4, 1, '#ffffff');
    text(c, 3, 5, 'E=M', '#ffffff');
    c.dots('#ffffff', [15, 5], [16, 5], [16, 6], [15, 7], [15, 8], [16, 8]);
    spud(c, 8, 14, 3, 2);
    return c.line(13, 14, 15, 16, '#fbce3c').line(15, 16, 20, 11, '#fbce3c');
  },

  // ── Potato Rockets ──
  // Bigger Boosters: huge tanks on both sides
  rocket1: () => {
    const c = icon().stamp(rocket(R.white, R.red), 0, 0);
    for (const x of [1, 17]) {
      c.rect(x, 7, 6, 11, R.orange).poly([[x, 7], [x + 5, 7], [x + 3, 3], [x + 2, 3]], R.orange).rect(x, 12, 6, 1, '#fff8e2');
      flame(c, x + 3, 18, 6);
    }
    return c;
  },
  // Fry Fuel: pouring fries into a fuel can
  rocket2: () => {
    const c = icon();
    for (const [x, y] of [[7, 1], [10, 0], [13, 2], [9, 4], [12, 5]]) fry(c, x, y, 6);
    c.rect(3, 9, 16, 14, R.red).rect(6, 9, 8, 2, R.red[3]).line(4, 11, 17, 21, R.red[2]).line(17, 11, 4, 21, R.red[2]).ell(11, 16, 4, 4, '#fff8e2').rect(19, 11, 3, 2, R.grey).rect(21, 11, 2, 8, R.grey);
    return flame(c, 11, 14, 5);
  },
  // Launch Pad
  rocket3: () => {
    const c = icon();
    c.rect(1, 2, 5, 19, R.red[1]);
    for (let y = 2; y < 20; y += 4) c.rect(2, y + 1, 3, 3, null).line(2, y + 1, 4, y + 3, '#ac2f30');
    c.rect(6, 8, 4, 1, '#8f9eab').rect(6, 14, 4, 1, '#8f9eab');
    c.stamp(rocket(R.white, R.blue).clip((_, y) => y < 17), 3, 2);
    c.rect(0, 20, 24, 3, R.grey);
    for (let x = 1; x < 23; x += 4) c.rect(x, 21, 2, 1, '#fbce3c');
    return c;
  },
  // Heat Shield: a capsule glowing through the air
  rocket4: () => {
    const c = icon();
    c.ell(11.5, 15, 11, 7, '#d94a3a').ell(11.5, 14, 10, 6, '#f0912f').ell(11.5, 13, 8.5, 5, '#fbce3c').rect(0, 0, 24, 11, null);
    for (const [x, y] of [[1, 5], [4, 1], [20, 2], [22, 7]]) c.line(x, y, x, y + 3, '#f0912f');
    return c.poly([[9, 1], [14, 1], [19, 13], [4, 13]], R.steel).rect(3, 13, 18, 2, R.brown).ell(11.5, 7, 2, 2, R.blue);
  },
  // Mission Control: screens and a desk
  rocket5: () => {
    const c = icon().rect(1, 1, 22, 12, R.navy).rect(2, 2, 20, 10, '#191c42');
    c.line(3, 10, 8, 8, '#6bb03f').line(8, 8, 13, 4, '#6bb03f').line(13, 4, 20, 3, '#6bb03f').dots('#d94a3a', [13, 4], [14, 4], [13, 3]).dots('#539fdc', [4, 4], [6, 5], [17, 8], [19, 9], [5, 3]);
    c.rect(0, 17, 24, 6, R.grey);
    for (const x of [1, 9, 17]) c.rect(x, 13, 6, 5, R.steel).rect(x + 1, 14, 4, 3, '#8fe3cf');
    return c.dots('#d94a3a', [3, 20], [11, 20], [19, 20]).dots('#fbce3c', [5, 20], [13, 20], [21, 20]);
  },
  // Potato Astronauts: a potato in a space suit
  rocket6: () => {
    const c = night(21);
    c.rect(5, 12, 14, 8, R.white).rect(6, 20, 4, 3, R.white).rect(14, 20, 4, 3, R.white).rect(2, 13, 3, 5, R.white).rect(19, 13, 3, 5, R.white);
    c.ell(11.5, 8, 7.5, 7, R.steel).ell(11.5, 8, 5.8, 5.2, '#9fd4f5');
    spud(c, 11.5, 8.5, 4, 4);
    return face(c, 12, 8).rect(9, 14, 6, 3, '#539fdc').dots('#d94a3a', [10, 15], [13, 15]).line(7, 4, 6, 6, '#ffffff');
  },
  // Reusable Rockets: landing in a circle of arrows
  rocket7: () => {
    const c = icon().ring(11.5, 11.5, 11, 11, 2, R.green[1]);
    c.rect(18, 8, 6, 5, null).poly([[18, 12], [24, 12], [21, 16]], R.green[2]).rect(0, 10, 4, 5, null).poly([[0, 12], [5, 12], [2, 8]], R.green[1]);
    return c.stamp(rocket(R.white, R.orange).clip((_, y) => y < 20), 0, 1);
  },
  // Warp Engine: rings of light pulled into a point
  rocket8: () => {
    const c = backdrop(icon(), '#191c42');
    for (let k = 0; k < 12; k++) c.line(11.5 + Math.cos(k * 0.52) * 5, 11.5 + Math.sin(k * 0.52) * 5, 11.5 + Math.cos(k * 0.52) * 16, 11.5 + Math.sin(k * 0.52) * 16, k % 2 ? '#539fdc' : '#cda2f2');
    return c.ring(11.5, 11.5, 6.5, 6.5, 2, R.steel).ell(11.5, 11.5, 4, 4, '#539fdc').ell(11.5, 11.5, 2.5, 2.5, '#9fd4f5').ell(11.5, 11.5, 1, 1, '#ffffff').dots(null, [0, 0], [23, 0], [0, 23], [23, 23]);
  },
  // Orbital Station
  rocket9: () => {
    const c = night(31);
    c.rect(3, 11, 18, 2, R.steel);
    for (const x of [1, 18]) for (const y of [4, 14]) c.rect(x, y, 5, 6, R.blue[1]).rect(x + 2, y, 1, 6, '#9fd4f5').rect(x, y + 3, 5, 1, '#9fd4f5').rect(x + 2, y === 4 ? 10 : 13, 1, 1, '#c3ced6');
    spud(c.rect(8, 8, 8, 8, R.steel), 11.5, 11.5, 3, 2.6);
    return c.rect(11, 3, 2, 5, R.steel).rect(11, 16, 2, 4, R.steel).rect(9, 2, 6, 1, '#f4f7f9').set(11, 1, '#d94a3a');
  },
  // Space Elevator: a cable from the ground to the stars
  rocket10: () => {
    const c = backdrop(icon(), '#292f63');
    c.rect(0, 12, 24, 5, '#3575b5').rect(0, 17, 24, 6, '#9fd4f5').rect(1, 23, 22, 1, '#9fd4f5');
    stars(c, 14, 4, (_, y) => y < 11);
    c.stamp(icon().ell(11.5, 25, 14, 5, R.green)).rect(11, 0, 2, 22, '#c3ced6').rect(8, 0, 8, 3, R.steel).rect(8, 9, 8, 7, R.orange).rect(9, 10, 6, 4, '#fff3a3');
    return spud(c, 11.5, 12.5, 1.8, 1.5).dots(null, [0, 23], [23, 23]);
  },
  // Hyperdrive: a rocket between streaks of light
  rocket11: () => {
    const c = backdrop(icon(), '#191c42');
    for (const [y, x, w, col] of [[2, 1, 9, '#9fd4f5'], [4, 13, 10, '#ffffff'], [7, 0, 6, '#cda2f2'], [17, 1, 8, '#9fd4f5'], [19, 11, 12, '#ffffff'], [21, 3, 9, '#cda2f2']] as [number, number, number, string][]) c.rect(x, y, w, 1, col);
    c.poly([[8, 8], [16, 8], [22, 12], [16, 16], [8, 16]], R.white).poly([[17, 9], [22, 12], [17, 15]], R.red).poly([[5, 5], [10, 8], [5, 10]], R.red[1]).poly([[5, 19], [10, 16], [5, 14]], R.red[2]).ell(14, 12, 1.5, 1.5, '#539fdc');
    return c.rect(0, 11, 8, 3, '#f0912f').rect(2, 12, 6, 1, '#fff3a3');
  },
  // Rocket Armada
  rocket12: () => {
    const c = night(41);
    dart(c, 9, 0);
    dart(c, 2, 6, R.blue);
    dart(c, 16, 6, R.green);
    dart(c, 5, 14, R.purple);
    return dart(c, 13, 14, R.orange);
  },

  // ── Potato Galaxies ──
  // Spiral Arms: a galaxy flexing its arms
  galaxy1: () => {
    const c = spiral(icon(), 11.5, 15, 8.5, R.purple);
    const arm = icon().art(0, 2, `..ppp...\n.pqqpp..\n.pqqqp..\n..pqp...\n..pq....\n..pqpp..\n..pqqqpp\n...ppqqq`);
    return c.stamp(arm).stamp(arm.flip());
  },
  // Milky Mash: a glass of milk with a galaxy of mash
  galaxy2: () => {
    const c = icon().poly([[3, 4], [20, 4], [18, 23], [5, 23]], '#d5eef2').poly([[4, 9], [19, 9], [17, 22], [6, 22]], '#ffffff');
    spiral(c, 11.5, 15, 6, ['#fff8e2', '#eed471', '#dcb955', '#b9944b'], 0.8);
    return c.line(3, 4, 5, 22, '#ffffff').line(20, 4, 18, 22, '#8f9eab').rect(5, 23, 14, 1, '#8f9eab').line(14, 8, 18, 0, '#d94a3a', 2);
  },
  // Star Nurseries: baby stars in a crib
  galaxy3: () => {
    const c = night(52);
    star(c, 7, 8, 4);
    star(c, 16, 9, 4.5);
    c.dots(INK, [6, 8], [8, 8], [15, 9], [17, 9]);
    c.rect(1, 13, 22, 2, R.wood).rect(1, 20, 22, 2, R.wood);
    for (let x = 2; x < 23; x += 3) c.rect(x, 15, 1, 5, '#d9a066');
    return c.rect(1, 10, 2, 13, R.wood).rect(21, 10, 2, 13, R.wood);
  },
  // Nebula Fields: glowing clouds over furrows
  galaxy4: () => {
    const c = backdrop(icon(), '#292f63');
    c.ell(7, 7, 6, 4, '#6c41a5').ell(16, 9, 6.5, 4, '#963c67').ell(12, 6, 5, 3, '#9561d1').ell(17, 8, 3.5, 2, '#ee87a8').ell(7, 6, 3, 1.5, '#cda2f2');
    stars(c, 10, 9, (_, y) => y < 14);
    c.rect(0, 16, 24, 7, R.purple[3]).rect(1, 23, 22, 1, R.purple[3]);
    for (const x of [-6, 2, 8, 15, 21, 29]) c.line(11.5 + (x - 11.5) * 0.5, 16, x, 23, '#45b8a5');
    return c;
  },
  // Black Hole Fryer: fries falling in
  galaxy5: () => {
    const c = icon().ell(11.5, 12, 11.5, 7, R.orange).ell(11.5, 12, 9.5, 5.5, '#d94a3a').ell(11.5, 12, 7.5, 5.5, '#fbce3c').ell(11.5, 12, 6, 6, '#16141b');
    c.line(2, 1, 7, 7, '#fbce3c', 2).line(3, 1, 8, 7, '#dc9a1f').line(20, 2, 16, 7, '#fbce3c', 2).line(11, 0, 11, 4, '#fbce3c', 2).line(4, 22, 8, 17, '#fbce3c', 2).line(19, 21, 16, 17, '#fbce3c', 2);
    return c;
  },
  // Cosmic Dust Compost: a bin of stars
  galaxy6: () => {
    const c = icon().ell(11.5, 10, 8, 4.5, R.purple);
    stars(c, 26, 15, (x, y) => y > 5 && y < 11 && x > 4 && x < 19);
    c.rect(3, 11, 17, 12, R.green).rect(2, 10, 19, 2, R.green).ring(11.5, 17, 3.5, 3.5, 1, '#fff8e2');
    c.rect(11, 12, 2, 3, null).rect(11, 12, 2, 3, R.green[1]).poly([[12, 12], [15, 14], [12, 16]], '#fff8e2');
    return sparkle(sparkle(c, 5, 3, '#cda2f2', true), 17, 2, '#fbce3c');
  },
  // Dark Matter Starch: a dark sack leaking purple light
  galaxy7: () => {
    const c = icon().ell(11.5, 15, 9.5, 8, R.black).poly([[6, 2], [17, 2], [14, 8], [9, 8]], R.black).rect(8, 7, 8, 2, R.purple);
    c.line(6, 13, 9, 16, '#9561d1').line(9, 16, 7, 20, '#cda2f2').line(16, 12, 14, 16, '#9561d1').line(14, 16, 17, 19, '#cda2f2').ell(11.5, 13, 1.5, 1.5, '#cda2f2');
    return c.dots('#9561d1', [1, 8], [3, 5], [21, 6], [22, 11], [2, 20], [20, 2]);
  },
  // Galactic Senate: a domed hall with columns
  galaxy8: () => {
    const c = night(61);
    c.stamp(icon().ell(11.5, 11, 7, 7, R.purple).clip((_, y) => y < 11)).rect(11, 2, 2, 3, '#fbce3c');
    c.rect(2, 11, 20, 2, R.white);
    for (const x of [3, 8, 13, 18]) c.rect(x, 13, 3, 7, R.white);
    return c.rect(1, 20, 22, 3, R.white).rect(1, 21, 22, 1, '#a89c90');
  },
  // Supernova Seeds: a seed exploding
  galaxy9: () => {
    const c = icon();
    for (let k = 0; k < 16; k++) {
      const r = k % 2 ? 8 : 11.5;
      c.line(11.5, 11.5, 11.5 + Math.cos(k * 0.393) * r, 11.5 + Math.sin(k * 0.393) * r, ['#f0912f', '#fbce3c', '#d94a3a', '#fbce3c'][k % 4], 1);
    }
    c.ell(11.5, 11.5, 6, 6, '#f0912f').ell(11.5, 11.5, 5, 5, '#fbce3c').ell(11.5, 11.5, 3.8, 3.8, '#fff3a3');
    spud(c, 11.5, 12, 1.8, 2.6);
    return c.dots('#6bb03f', [12, 9], [13, 8], [11, 8]);
  },
  // Quasar Lamps: a lamp shining beams up and down
  galaxy10: () => {
    const c = night(71);
    c.poly([[11, 11], [5, 0], [18, 0], [12, 11]], '#fff3a3').poly([[11, 12], [5, 23], [18, 23], [12, 12]], '#fbce3c');
    return c.ell(11.5, 11.5, 10, 2.8, R.orange).ell(11.5, 11.5, 7, 1.6, '#fff3a3').ell(11.5, 11.5, 2.6, 2.6, '#ffffff');
  },
  // Galaxy Merge: two spirals colliding
  galaxy11: () => {
    const c = spiral(icon(), 7, 8, 7.5, R.blue, 0.9);
    spiral(c, 16, 15.5, 7.5, R.pink, 0.9, 1.2);
    return sparkle(c, 12, 12, '#fff3a3', true);
  },
  // Universe of Potatoes: potatoes instead of stars
  galaxy12: () => {
    const c = backdrop(icon(), '#292f63');
    for (const [x, y, r, ramp] of [[5, 5, 3, R.potato], [15, 4, 2, R.pink], [20, 10, 2.6, R.gold], [11, 12, 4, R.potato], [4, 15, 2.2, R.teal], [17, 18, 3.4, R.potato], [8, 20, 2.2, R.purple]] as [number, number, number, Ramp][]) spud(c, x, y, r, r * 0.8, ramp);
    return c.dots('#ffffff', [10, 2], [21, 3], [2, 10], [16, 11], [12, 18], [22, 21], [3, 21]);
  },

  // ── Time Machines ──
  // Flux Gears
  timemachine1: () => {
    const c = gear(icon(), 8, 8, 6.5, R.gold);
    gear(c, 17.5, 15, 5, R.teal);
    gear(c, 7, 19, 3.5, R.red);
    return bolt(c, 16, 0, R.blue);
  },
  // Yesterday's Harvest: a torn calendar page on a basket
  timemachine2: () => {
    const c = icon().rect(6, 1, 15, 14, '#ffffff').rect(6, 1, 15, 4, R.red).rect(9, 0, 1, 3, INK).rect(17, 0, 1, 3, INK).rect(20, 5, 1, 10, '#d3cabf');
    c.poly([[17, 6], [17, 12], [11, 9]], R.blue).rect(16, 8, 3, 3, R.blue[1]);
    for (const [x, y] of [[3, 15], [8, 14], [13, 15], [18, 15]]) spud(c, x + 0.5, y, 3, 2.5);
    return crate(c, 1, 16, 22, 7);
  },
  // Paradox Peeler: a peeler whose handle becomes its own blade
  timemachine3: () => {
    const p = peeler(R.teal);
    const c = icon().stamp(p.clip((_, y) => y < 12));
    for (let y = 0; y < 12; y++) for (let x = 0; x < 24; x++) if (p.get(x, y)) c.set(23 - x, 23 - y, p.get(x, y));
    c.tint(R.teal, R.purple).stamp(p.clip((_, y) => y < 12));
    return c.rect(10, 10, 4, 4, R.gold).dots('#cda2f2', [2, 11], [1, 13], [21, 10], [22, 12]);
  },
  // Grandfather Potato: an old potato with a beard and a cane
  timemachine4: () => {
    const c = spudman(icon(), 10, 11, 6.5);
    c.art(5, 12, `WwwwwwwwwwW\nWwwwwwwwwww\n.wwwwwwwww.\n..wwwwwww..\n...wwwww...\n....www....`).dots(INK, [9, 13], [10, 13], [11, 13]);
    c.dots('#ffffff', [7, 7], [8, 7], [12, 7], [13, 7]).ring(8, 10, 1.6, 1.6, 1, '#dc9a1f').ring(12, 10, 1.6, 1.6, 1, '#dc9a1f');
    return c.rect(20, 10, 1, 13, R.wood[2]).dots(R.wood[2], [19, 9], [18, 9], [17, 10], [20, 9]);
  },
  // Time Loop: an arrow running around a clock
  timemachine5: () => {
    const c = icon().ring(11.5, 11.5, 11, 11, 2.2, R.teal[1]).rect(12, 0, 5, 5, null).poly([[12, -2], [12, 5], [17, 2]], R.teal[2]);
    return clock(c, 11.5, 12, 6.5, R.gold);
  },
  // Future Fries: neon fries in a chrome box
  timemachine6: () => {
    const c = backdrop(icon(), '#191c42');
    c.rect(0, 15, 24, 1, '#cb5b85').line(11, 15, 3, 23, '#6c41a5').line(12, 15, 20, 23, '#6c41a5').rect(0, 19, 24, 1, '#6c41a5');
    return friesBox(c, 6, 3, R.steel, ['#ffffff', '#8fe3cf', '#45b8a5', '#2b8a84']).rect(9, 13, 6, 3, '#ee87a8');
  },
  // Prehistoric Potatoes: a long-necked potato dinosaur
  timemachine7: () => {
    const c = grass(icon(), 21);
    c.line(14, 13, 19, 4, '#c8a462', 3).ell(20, 4, 3, 2, R.potato).dots(INK, [21, 3]).line(5, 15, 1, 11, '#af8a4c', 2).rect(6, 17, 3, 5, R.potato[2]).rect(13, 17, 3, 5, R.potato[2]);
    spud(c, 10.5, 14, 6.5, 5);
    c.dots('#6bb03f', [6, 9], [9, 8], [12, 8], [7, 9], [10, 8]);
    return sun(c, 4, 4, 1.6, R.orange);
  },
  // Clockwork Roots: a plant growing gears
  timemachine8: () => {
    const c = soil(icon(), 10);
    plant(c, 12, 10);
    c.line(12, 10, 12, 13, '#a4d65e').line(12, 13, 6, 16, '#d9a066').line(12, 13, 17, 17, '#d9a066').line(12, 13, 12, 19, '#d9a066');
    gear(c, 5, 17, 3, R.gold);
    gear(c, 18.5, 17.5, 3, R.gold);
    return gear(c, 12, 20, 2.5, R.steel);
  },
  // Temporal Compost: an hourglass with soil instead of sand
  timemachine9: () => {
    const c = hourglass(icon(), 6, 2, 2, R.green, R.soil);
    c.dots('#a4d65e', [10, 17], [13, 18], [11, 9], [12, 19]);
    return c.dots('#6bb03f', [2, 6], [21, 15], [3, 16]).dots('#8a5a35', [3, 5], [22, 14], [2, 17], [20, 5]);
  },
  // Butterfly Effect
  timemachine10: () => {
    const wing = icon().ell(5.5, 8, 5.5, 5.5, R.orange).ell(6.5, 17, 4.5, 4.5, R.purple).ell(5, 8, 2.2, 2.2, '#fff3a3').ell(6.5, 17, 1.8, 1.8, '#cda2f2').dots('#ffffff', [2, 5], [3, 12]);
    const c = icon().stamp(wing).stamp(wing.flip());
    c.line(11, 4, 8, 0, INK).line(12, 4, 15, 0, INK);
    return spud(c, 11.5, 12, 1.6, 8);
  },
  // End of Time: a broken clock in the dark
  timemachine11: () => {
    const c = clock(night(81, '#191c42', 8), 11.5, 11.5, 9.5, R.grey, '#d3cabf');
    c.line(11, 1, 13, 7, '#191c42').line(13, 7, 10, 11, '#191c42').line(10, 11, 14, 16, '#191c42').line(14, 16, 12, 22, '#191c42');
    return c.poly([[17, 13], [22, 12], [21, 20], [15, 19]], '#191c42').poly([[19, 16], [23, 15], [22, 21], [18, 21]], '#888b95');
  },
  // Eternal Now: a clock without hands, shining
  timemachine12: () => {
    const c = sun(icon(), 11.5, 11.5, 8);
    c.ell(11.5, 11.5, 6.5, 6.5, '#fff8e2').dots('#a56513', [11, 6], [12, 6], [11, 17], [12, 17], [6, 11], [6, 12], [17, 11], [17, 12]);
    return spud(c, 11.5, 11.5, 3, 2.5);
  },

  // ── Multiverses ──
  // Parallel Patches: one patch, two worlds
  multiverse1: () => {
    const patch = (sky: string, ground: Ramp, leaf: Ramp) => plant(plant(backdrop(icon(), sky).rect(0, 13, 24, 10, ground).rect(1, 23, 22, 1, ground[3]), 6, 13), 17, 13).tint(R.green, leaf);
    const spuds = (c: Canvas, ramp: Ramp) => spud(spud(c, 6, 18, 3, 2.3, ramp), 17, 18, 3, 2.3, ramp);
    return halves(spuds(patch('#9fd4f5', R.soil, R.green), R.potato), spuds(patch('#6c41a5', R.navy, R.pink), R.teal)).rect(11, 0, 2, 24, '#ffffff');
  },
  // Mirror Potatoes
  multiverse2: () => {
    const c = icon().ell(16, 11, 7.5, 10.5, R.gold).ell(16, 11, 6, 9, '#c9ecf2').rect(14, 21, 5, 2, R.gold[2]).line(12, 5, 14, 3, '#ffffff');
    spud(c, 16, 12, 3.2, 4.2, R.teal);
    face(c, 16, 11, 'sad');
    spud(c, 4.5, 14, 4.2, 5.2);
    return face(c, 5, 13);
  },
  // Infinite Tots: a tower of tater tots
  multiverse3: () => {
    const c = icon();
    const tot = (x: number, y: number) => c.rect(x, y, 6, 4, R.orange).dots(null, [x, y], [x + 5, y], [x, y + 3], [x + 5, y + 3]).dots('#934515', [x + 2, y + 2], [x + 4, y + 1]).set(x + 1, y + 1, '#ffc46b');
    for (let j = 0; j < 4; j++) for (let i = 0; i <= j; i++) tot(9 - j * 3 + i * 6, 1 + j * 4);
    return c.rect(0, 18, 24, 2, R.white).ring(9, 21, 2, 1.5, 1, '#d94a3a').ring(13, 21, 2, 1.5, 1, '#d94a3a');
  },
  // Alternate Mash: bowls of mash in strange colours
  multiverse4: () => {
    const c = icon();
    const mash = (x: number, y: number, ramp: Ramp, b: Ramp) => bowl(c.stamp(icon().ell(x + 5, y, 4.5, 4, ramp)), x, y, 11, b);
    mash(0, 6, R.peeled, R.blue);
    mash(13, 8, R.pink, R.teal);
    return mash(6, 17, R.green, R.purple);
  },
  // Portal Peeler: a peeler coming out of a portal
  multiverse5: () => {
    const c = portal(icon(), 16, 12, 7.5, 11.5, R.purple);
    const p = icon();
    const src = peeler(R.orange);
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (src.get(x, y)) p.set(y, 23 - x, src.get(x, y));
    return c.stamp(p.clip((x) => x < 17), -1, 0);
  },
  // Many-Worlds Farm: barns in bubbles
  multiverse6: () => {
    const c = icon();
    const world = (x: number, y: number, r: number, sky: string, wall: Ramp, ground: string) => {
      c.ell(x, y, r, r, '#ffffff').ell(x, y, r - 1, r - 1, sky).stamp(icon().ell(x, y, r - 1, r - 1, ground).clip((_, py) => py > y + r * 0.35));
      house(c, Math.round(x - 2.5), Math.round(y - 3), 6, 6, wall, R.brown);
    };
    world(7, 7, 6.8, '#9fd4f5', R.red, '#6bb03f');
    world(17.5, 11, 6, '#cda2f2', R.teal, '#cb5b85');
    world(8, 18, 5.5, '#ffc46b', R.blue, '#965d31');
    return c;
  },
  // Quantum Peel: an atom of peels
  multiverse7: () => {
    const c = icon();
    for (let k = 0; k < 3; k++) {
      for (let t = 0; t < 80; t++) {
        const a = (t / 80) * Math.PI * 2;
        const [x, y] = [Math.cos(a) * 11.3, Math.sin(a) * 4];
        const b = (k * Math.PI) / 3 + Math.PI / 2;
        c.set(11.5 + x * Math.cos(b) - y * Math.sin(b), 11.5 + x * Math.sin(b) + y * Math.cos(b), ['#539fdc', '#45b8a5', '#9561d1'][k]);
      }
    }
    c.ell(11, 1.5, 1, 1, '#d94a3a').ell(2.5, 16, 1, 1, '#d94a3a').ell(21, 16, 1, 1, '#d94a3a');
    return curl(c, 8, 8, R.potato);
  },
  // Rift Harvest: a hand basket pulled from a crack in the sky
  multiverse8: () => {
    const c = backdrop(icon(), '#292f63');
    c.poly([[10, 0], [15, 0], [13, 5], [17, 9], [12, 14], [8, 9], [11, 5]], '#8fe3cf').poly([[12, 0], [13, 0], [12, 5], [15, 9], [12, 12], [10, 9], [12, 5]], '#ffffff');
    for (const [x, y] of [[5, 16], [10, 15], [15, 16], [19, 16]]) spud(c, x, y, 2.8, 2.2);
    return crate(stars(c, 8, 33, (x, y) => y < 12 && (x < 7 || x > 17)), 3, 17, 18, 6);
  },
  // Dimension Hopper: a potato jumping from portal to portal
  multiverse9: () => {
    const c = portal(portal(icon(), 4.5, 17, 4.2, 6, R.blue), 19, 17, 4.2, 6, R.orange);
    for (const [x, y] of [[4, 8], [6, 5], [17, 5], [19, 8]]) c.set(x, y, '#8f9eab');
    spud(c, 11.5, 5.5, 4.2, 4.7);
    return face(c, 12, 5).line(9, 10, 7, 12, R.brown[2]).line(14, 10, 16, 12, R.brown[2]);
  },
  // Cosmic Gravy: a gravy boat pouring stars
  multiverse10: () => {
    const c = icon();
    c.ring(19, 7, 4, 4, 1.5, R.white[2]).poly([[2, 5], [19, 5], [17, 12], [7, 12], [4, 9], [0, 6]], R.white).ell(10.5, 5.5, 7, 1.2, '#643b1d').rect(8, 13, 8, 2, R.white);
    c.line(1, 7, 1, 15, '#6c41a5', 3).ell(6, 20, 6, 3, R.purple).ell(6, 19.5, 4, 1.5, '#472873');
    return c.dots('#ffffff', [1, 10], [3, 14], [5, 19], [8, 20]).dots('#fbce3c', [2, 12], [3, 20], [10, 20], [16, 20], [20, 17]);
  },
  // Omniverse: worlds inside an eye
  multiverse11: () => {
    const c = icon().poly([[0, 12], [6, 5], [12, 3], [17, 5], [23, 12], [17, 18], [12, 20], [6, 18]], '#ffffff').ell(11.5, 11.5, 7, 7, R.purple);
    spiral(c, 11.5, 11.5, 6, R.teal, 0.95);
    c.ell(11.5, 11.5, 1.8, 1.8, '#25222c').line(0, 12, 6, 5, '#472873').line(6, 5, 12, 3, '#472873').line(12, 3, 17, 5, '#472873').line(17, 5, 23, 12, '#472873');
    return c.line(4, 4, 2, 2, '#472873').line(11, 1, 11, 0, '#472873').line(19, 4, 21, 2, '#472873');
  },
  // The One True Potato: crowned, on a beam of light
  multiverse12: () => {
    const c = backdrop(icon(), '#472873').poly([[8, 0], [15, 0], [22, 23], [1, 23]], '#9561d1').poly([[10, 0], [13, 0], [18, 23], [5, 23]], '#cda2f2');
    spud(c, 11.5, 14.5, 6.5, 7);
    return crown(c, 6, 1).dots('#fff3a3', [2, 4], [21, 5], [3, 14], [20, 17]);
  },
};
