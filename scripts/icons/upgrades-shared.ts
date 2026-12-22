// Upgrades that aren't about one building: synergies, global production and shaving.

import type { Canvas } from './canvas.ts';
import { R, type Ramp } from './palette.ts';
import {
  arrowUp, backdrop, bolt, clock, cloud, coin, crate, curl, face, flame, flask, friesBox, fry, grass, halo,
  house, icon, moon, night, peeler, planet, plant, portal, rocket, soil, sparkle, spiral, spud, spudman,
  star, stars, sun, text, wings,
} from './parts.ts';

const INK = '#37333f';

/** A knife: blade to the top left, handle to the bottom right. */
const knife = (c: Canvas, x: number, y: number, ramp: Ramp = R.wood) =>
  c.poly([[x, y], [x + 3, y], [x + 12, y + 9], [x + 9, y + 12]], R.steel).line(x + 11, y + 11, x + 16, y + 16, ramp[1], 3).line(x + 11, y + 13, x + 16, y + 18, ramp[2]);

/** A potato peeled above a wavy edge at height y. */
const half = (c: Canvas, x: number, y: number, rx: number, ry: number, edge: number) =>
  spud(c, x, y, rx, ry, R.peeled).stamp(spud(icon(), x, y, rx, ry).clip((px, py) => py > edge + Math.sin(px) * 1.2));

/** A little truck or van body facing right. */
const truck = (c: Canvas, y: number, box: Ramp, cab: Ramp) =>
  c.rect(1, y, 14, 10, box).poly([[15, y + 3], [19, y + 3], [22, y + 7], [22, y + 10], [15, y + 10]], cab).rect(17, y + 4, 3, 3, '#9fd4f5')
    .ell(5.5, y + 11, 2.5, 2.5, R.black).ell(17.5, y + 11, 2.5, 2.5, R.black).set(5, y + 11, '#c3ced6').set(17, y + 11, '#c3ced6');

export const sharedUpgrades: Record<string, () => Canvas> = {
  // ── Synergies ──
  // Peel Compost: peels falling on a patch
  'syn-click-minesweeper-2': () => plant(curl(curl(soil(icon(), 15), 2, 1), 13, 3, R.peeled), 12, 15).dots('#c8a462', [3, 14], [4, 13], [19, 14], [20, 14], [6, 12]),
  // Patch Expansion: a fence moved outwards
  'syn-minesweeper-tetris-1': () => {
    const c = grass(icon(), 14);
    c.rect(6, 15, 12, 8, R.soil);
    plant(plant(c, 9, 18), 15, 18);
    for (const x of [0, 4, 18, 22]) c.rect(x, 5, 2, 10, R.wood);
    c.rect(0, 7, 6, 1, R.wood[2]).rect(18, 7, 6, 1, R.wood[2]).rect(0, 11, 6, 1, R.wood[2]).rect(18, 11, 6, 1, R.wood[2]);
    return c.art(6, 4, `..o......o..\n.oo......oo.\nooooo..ooooo\n.oo......oo.\n..o......o..`);
  },
  // Seedling Exchange: two pots swapping places
  'syn-minesweeper-tetris-2': () => {
    const c = icon();
    for (const [x, ramp] of [[1, R.orange], [14, R.blue]] as [number, Ramp][]) {
      plant(c, x + 4, 14);
      c.rect(x, 14, 9, 2, ramp).poly([[x + 1, 16], [x + 7, 16], [x + 6, 22], [x + 2, 22]], ramp);
    }
    return c.rect(5, 3, 12, 2, '#6bb03f').poly([[17, 0], [21, 3], [17, 7]], R.green[1]).rect(10, 18, 4, 2, '#dc9a1f').dots('#dc9a1f', [10, 17], [10, 20]);
  },
  // Farm-to-Fryer: a barn, an arrow and fries
  'syn-tetris-faceit-1': () => {
    const c = house(icon(), 0, 2, 11, 12, R.red, R.brown);
    friesBox(c, 12, 7, R.blue);
    return c.line(3, 16, 3, 20, '#6bb03f', 2).line(3, 20, 8, 20, '#6bb03f', 2).poly([[8, 17], [12, 20], [8, 23]], R.green[1]);
  },
  // Fresh Harvest Deliveries: a truck full of potatoes
  'syn-tetris-faceit-2': () => {
    const c = icon();
    for (const [x, y] of [[4, 7], [8, 5], [12, 7], [6, 4], [10, 8]]) spud(c, x, y, 3, 2.3);
    return truck(c, 9, R.wood, R.green).rect(0, 23, 24, 1, '#888b95');
  },
  // Fries in Orbit
  'syn-faceit-basket-1': () => {
    const c = icon().ring(11.5, 12, 11.5, 5, 1, '#8f9eab');
    planet(c, 11.5, 13, 7, R.blue, '#6bb03f').stamp(icon().ring(11.5, 12, 11.5, 5, 1, '#c3ced6').clip((_, y) => y > 13));
    fry(fry(c, 2, 4, 7), 4, 2, 7);
    return fry(fry(c, 18, 13, 7), 20, 15, 7);
  },
  // Planetary Drive-Thru: a window on a planet, and a rocket waiting
  'syn-faceit-basket-2': () => {
    const c = night(101).stamp(icon().ell(8, 22, 12, 7, R.potato));
    c.rect(2, 8, 10, 10, R.red).rect(4, 10, 6, 4, '#fff3a3').rect(1, 6, 12, 3, '#f0ebe3');
    for (let x = 1; x < 13; x += 4) c.rect(x, 6, 2, 3, '#d94a3a');
    c.art(16, 5, `...a...\n..www..\n..wcw..\n..www..\n.awwwb.\n.awwwb.\n..yoy..\n...o...`, { a: '#539fdc', b: '#3575b5' });
    return fry(fry(c, 5, 11, 3, 1), 7, 11, 3, 1);
  },
  // Alien Samples: an alien in a jar
  'syn-basket-lab-1': () => {
    const c = icon().rect(4, 4, 16, 19, '#d5eef2').rect(4, 4, 1, 19, '#ffffff').rect(19, 4, 1, 19, '#8f9eab').rect(5, 1, 14, 3, R.wood).rect(5, 8, 14, 14, '#c9ecf2');
    c.ell(11.5, 13, 4.5, 4, R.green).rect(9, 16, 2, 5, R.green[1]).rect(13, 16, 2, 5, R.green[2]).line(9, 9, 8, 6, '#6bb03f').line(14, 9, 15, 6, '#6bb03f');
    return c.ell(9.5, 13, 1.2, 1.6, INK).ell(13.5, 13, 1.2, 1.6, INK).set(9, 12, '#ffffff').set(13, 12, '#ffffff').rect(4, 22, 16, 1, '#8f9eab');
  },
  // Planet-wide Experiments: a planet inside a flask
  'syn-basket-lab-2': () => {
    const c = icon().rect(9, 0, 6, 2, R.steel).rect(10, 2, 4, 5, '#d5eef2').ell(11.5, 14.5, 9, 9, '#d5eef2');
    planet(c, 11.5, 15, 6.5, R.green, '#539fdc');
    return c.line(4, 12, 6, 8, '#ffffff').dots('#9561d1', [10, 5], [12, 3], [13, 6]).rect(5, 23, 13, 1, '#8f9eab');
  },
  // Rocket Science: a book with a rocket on it
  'syn-lab-rocket-1': () => {
    const c = icon().rect(3, 2, 18, 20, R.navy).rect(5, 20, 16, 2, '#fff8e2').rect(3, 2, 3, 20, R.navy[3]);
    return c.stamp(rocket(R.white, R.red).clip((_, y) => y < 17), 1, 3).rect(8, 19, 11, 1, '#fbce3c');
  },
  // Lab-grown Fuel: a flask feeding a flame
  'syn-lab-rocket-2': () => {
    const c = flask(icon(), 0, 4, R.purple);
    c.rect(6, 5, 9, 2, '#8f9eab').rect(13, 5, 2, 5, '#8f9eab').rect(10, 10, 12, 4, R.steel).rect(12, 14, 8, 2, R.grey);
    return flame(flame(c, 14, 16, 7), 18, 16, 8).dots('#cda2f2', [3, 1], [5, 2], [2, 0]);
  },
  // Interstellar Freight: a container between the stars
  'syn-rocket-galaxy-1': () => {
    const c = night(111);
    c.rect(7, 7, 14, 10, R.orange);
    for (let x = 9; x < 20; x += 2) c.rect(x, 8, 1, 8, '#c96a1e');
    spud(c.rect(11, 9, 6, 6, '#fff8e2'), 13.5, 11.5, 2.2, 1.8);
    return c.rect(3, 9, 4, 6, R.steel).rect(0, 10, 3, 4, '#f0912f').rect(1, 11, 2, 2, '#fff3a3').poly([[21, 8], [23, 11], [23, 13], [21, 16]], R.steel);
  },
  // Galactic Supply Lines: dotted routes between planets
  'syn-rocket-galaxy-2': () => {
    const c = backdrop(icon(), '#292f63');
    const route = (x0: number, y0: number, x1: number, y1: number) => {
      for (let k = 0; k < 10; k += 2) c.set(x0 + ((x1 - x0) * k) / 10, y0 + ((y1 - y0) * k) / 10, '#fbce3c');
    };
    route(5, 6, 19, 6);
    route(5, 6, 8, 19);
    route(19, 6, 8, 19);
    route(8, 19, 20, 18);
    planet(c, 5, 6, 3.5, R.green, '#458a35');
    planet(c, 19, 6, 3, R.red, '#7a1f28');
    planet(c, 20, 18, 2.4, R.teal, '#1d5f63');
    return spud(c, 8, 18.5, 4, 3.4);
  },
  // Starlight Clocks: a star with clock hands
  'syn-galaxy-timemachine-1': () => star(icon(), 11.5, 12.5, 12.5).ell(11.5, 13, 4.8, 4.8, '#fff8e2').line(11, 13, 11, 10, INK).line(12, 13, 14, 13, '#d94a3a').dots('#539fdc', [2, 2], [21, 3], [21, 20], [2, 20]),
  // Cosmic Calendar: a calendar page with a galaxy
  'syn-galaxy-timemachine-2': () => {
    const c = icon().rect(2, 3, 20, 20, R.navy).rect(2, 3, 20, 5, R.red).rect(6, 1, 2, 4, '#8f9eab').rect(16, 1, 2, 4, '#8f9eab');
    return spiral(c, 11.5, 15, 6.5, R.purple).dots('#ffffff', [4, 10], [19, 10], [19, 20], [4, 20]);
  },
  // Timeline Branching: one line splitting into three
  'syn-timemachine-multiverse-1': () => {
    const c = icon();
    for (const [y, col] of [[3, '#45b8a5'], [11, '#fbce3c'], [19, '#ee87a8']] as [number, string][]) c.line(5, 11, 12, y, col, 2).line(12, y, 19, y, col, 2);
    clock(c, 5, 12, 4.8, R.gold);
    return spud(spud(spud(c, 20, 4, 3, 3, R.teal), 20, 12, 3, 3), 20, 20, 3, 3, R.pink);
  },
  // Paradox Portals: two portals facing each other, one arrow through both
  'syn-timemachine-multiverse-2': () => {
    const c = portal(portal(icon(), 5, 12, 4.8, 11, R.teal), 18.5, 12, 4.8, 11, R.pink);
    return c.rect(6, 11, 10, 2, '#fbce3c').poly([[15, 8], [20, 12], [15, 15]], R.gold[1]).rect(6, 13, 9, 1, '#dc9a1f');
  },
  // Peelers from Beyond: ghostly peelers drifting out of a purple sky
  'syn-multiverse-click-1': () => {
    const c = stars(backdrop(icon(), '#472873'), 12, 121);
    const p = peeler(R.teal, ['#ffffff', '#c9ecf2', '#8fe3cf', '#45b8a5']);
    return c.stamp(p.clip((_, y) => y < 18 || y % 2 === 0)).dots('#cda2f2', [3, 14], [20, 14], [4, 18], [19, 18]);
  },
  // Infinite Peeling: a peel ribbon in an infinity sign
  'syn-multiverse-click-2': () => {
    const c = icon().ring(6.5, 12, 6, 5.5, 2.5, R.potato).ring(16.5, 12, 6, 5.5, 2.5, R.potato);
    c.line(9, 9, 14, 15, '#eed471', 3).line(9, 9, 14, 15, '#fcf18e');
    return sparkle(sparkle(c, 4, 3, '#9561d1', true), 20, 21, '#9561d1', true);
  },

  // ── Global ──
  // Root Cellar: steps down to a wooden door in a hill
  global2: () => {
    const c = icon().ell(11.5, 16, 11.5, 13, R.green).rect(0, 20, 24, 4, R.soil[1]).rect(0, 20, 24, 1, R.soil[0]);
    c.ell(11.5, 13, 6.5, 6.5, R.steel[2]).rect(5, 13, 14, 8, R.steel[2]).ell(11.5, 13, 5, 5, R.wood[1]).rect(7, 13, 10, 8, R.wood[1]).rect(11, 8, 1, 13, R.wood[3]).dots('#fbce3c', [10, 15], [13, 15]);
    return c.rect(5, 21, 14, 1, R.steel[1]).rect(3, 22, 18, 2, R.steel[2]);
  },
  // Farmers' Market: a stall with a striped awning
  global3: () => {
    const c = icon().rect(2, 8, 2, 15, R.wood[2]).rect(20, 8, 2, 15, R.wood[2]);
    for (let x = 0; x < 24; x++) c.rect(x, 1, 1, 7 + (x % 4 === 0 || x % 4 === 3 ? 0 : 1), Math.floor(x / 4) % 2 ? '#e0c284' : '#d94a3a');
    for (const [x, ramp] of [[5, R.potato], [9, R.potato], [14, R.red], [18, R.orange]] as [number, Ramp][]) c.ell(x, 14, 2.3, 2, ramp);
    return crate(c, 2, 16, 20, 6);
  },
  // Potato Festival: fireworks and bunting over a tent
  global4: () => {
    const c = night(131, '#292f63', 5);
    for (const [x, y, col] of [[6, 6, '#ee87a8'], [17, 5, '#8fe3cf']] as [number, number, string][]) for (let k = 0; k < 8; k++) c.line(x + Math.cos(k * 0.785) * 2, y + Math.sin(k * 0.785) * 2, x + Math.cos(k * 0.785) * 4, y + Math.sin(k * 0.785) * 4, col);
    c.poly([[12, 9], [21, 17], [3, 17]], R.red).poly([[12, 9], [14, 17], [10, 17]], '#fff8e2').rect(4, 17, 17, 6, R.red).rect(10, 17, 5, 6, '#fff8e2').rect(11, 19, 3, 5, INK);
    return c.dots(null, [0, 23], [23, 23]);
  },
  // Potato Bank
  global5: () => {
    const c = icon().poly([[11.5, 0], [23, 8], [0, 8]], R.white).rect(1, 8, 22, 2, R.white[2]);
    for (const x of [2, 7, 14, 19]) c.rect(x, 10, 3, 9, R.white);
    return spud(c.rect(0, 19, 24, 4, R.white).rect(0, 21, 24, 1, '#a89c90').rect(11, 12, 2, 7, INK), 11.5, 5, 2.6, 1.8);
  },
  // Tater Tots Brand: a red box with a star
  global6: () => {
    const c = icon().rect(3, 4, 18, 19, R.red).poly([[3, 4], [6, 1], [17, 1], [20, 4]], R.red[2]).rect(5, 6, 14, 5, '#fff8e2');
    text(c, 6, 6, 'T0T', '#ac2f30');
    for (const [x, y] of [[6, 14], [12, 13], [9, 18], [15, 18]]) c.rect(x, y, 5, 3, R.orange);
    return star(c, 19.5, 5, 4);
  },
  // Potato Stocks: a rising chart
  global7: () => {
    const c = icon().rect(1, 1, 22, 22, '#fff8e2').rect(1, 1, 1, 22, INK).rect(1, 22, 22, 1, INK);
    for (const [x, h] of [[4, 5], [8, 8], [12, 7], [16, 12]]) c.rect(x, 22 - h, 3, h, R.potato[1]).rect(x + 2, 22 - h, 1, h, R.potato[2]);
    return c.line(3, 14, 8, 9, '#458a35', 2).line(8, 9, 12, 11, '#458a35', 2).line(12, 11, 19, 3, '#458a35', 2).rect(16, 2, 5, 2, '#458a35').rect(20, 2, 2, 6, '#458a35');
  },
  // Mash Monopoly: a top hat and moustache on a pile of mash
  global8: () => {
    const c = icon();
    spud(c, 11.5, 14, 7, 7.5, R.peeled);
    c.rect(5, 6, 14, 2, R.black).rect(7, 0, 10, 7, R.black).rect(7, 5, 10, 1, '#d94a3a').dots(INK, [9, 11], [9, 12], [14, 11], [14, 12]);
    c.art(6, 14, `.www....www.\nwwwwwwwwwwww\nw.www..www.w`).ring(14.5, 11.5, 2, 2, 1, '#dc9a1f').line(16, 13, 18, 19, '#dc9a1f');
    return coin(c, 4, 20, 3.5, R.gold, false);
  },
  // Global Potato Day: the globe on a calendar
  global9: () => {
    const c = icon().rect(1, 3, 22, 20, '#ffffff').rect(1, 3, 22, 5, R.blue).rect(5, 1, 2, 4, INK).rect(17, 1, 2, 4, INK).rect(22, 8, 1, 15, '#d3cabf').rect(1, 22, 22, 1, '#d3cabf');
    return planet(c, 11.5, 15, 6, R.potato, '#6bb03f');
  },
  // Potato Republic: a flag with a potato
  global10: () => {
    const c = icon().rect(2, 1, 2, 22, R.wood).ell(2.5, 1, 1.3, 1.3, '#fbce3c');
    c.rect(4, 2, 19, 4, '#6bb03f').rect(4, 6, 19, 5, '#fff8e2').rect(4, 11, 19, 4, '#d94a3a').rect(22, 2, 1, 13, '#a89c90');
    return spud(c, 13, 8.5, 4, 3);
  },
  // Potato Council: three potatoes around a table
  global11: () => {
    const c = icon();
    for (const [x, y, ramp] of [[5, 9, R.potato], [18.5, 9, R.potato], [11.5, 6, R.gold]] as [number, number, Ramp][]) face(spud(c, x, y, 4, 5, ramp), Math.round(x), y - 1);
    c.ell(11.5, 17, 11.5, 4.5, R.wood).rect(10, 20, 3, 4, R.wood[3]);
    return c.rect(8, 15, 3, 2, '#ffffff').rect(14, 16, 3, 2, '#ffffff').rect(4, 16, 2, 2, '#539fdc');
  },
  // Starch Standard: ingots of starch
  global12: () => {
    const c = icon();
    const bar = (x: number, y: number) => c.poly([[x + 2, y], [x + 8, y], [x + 10, y + 5], [x, y + 5]], R.cream).rect(x, y + 5, 11, 1, R.cream[3]).rect(x + 3, y + 2, 4, 1, R.cream[2]);
    bar(6, 4);
    bar(0, 11);
    bar(12, 11);
    return c.rect(0, 18, 24, 3, R.wood).rect(3, 21, 3, 2, R.wood[3]).rect(18, 21, 3, 2, R.wood[3]).dots('#fbce3c', [3, 4], [20, 3], [2, 8], [21, 7]);
  },
  // Universal Tuber: a potato with stars inside
  global13: () => {
    const c = icon().ell(11.5, 11.5, 11, 8.5, R.potato[2]).ell(11.5, 11.5, 9.5, 7, '#292f63');
    stars(c, 40, 141, (x, y) => ((x - 11.5) / 9) ** 2 + ((y - 11.5) / 6) ** 2 < 1);
    return spiral(c, 11.5, 11.5, 5, R.purple, 0.8).dots('#8f6420', [3, 8], [20, 14], [8, 19], [16, 4]);
  },
  // Cosmic Crop: plants growing on an asteroid
  global14: () => {
    const c = night(151).stamp(icon().ell(11.5, 18, 10, 5, R.grey));
    plant(plant(plant(c, 6, 15), 12, 13), 18, 15);
    return c.ell(7, 19, 1.3, 0.8, '#43454f').ell(15, 20, 1.6, 0.8, '#43454f');
  },
  // Potato Prophecy: a crystal ball
  global15: () => {
    const c = icon().ell(11.5, 10, 9.5, 9.5, R.purple).ell(11.5, 10.5, 7.5, 7.5, '#cda2f2');
    spud(c, 11.5, 11, 4, 3.5);
    c.dots('#ffffff', [6, 6], [7, 5], [5, 8], [16, 7], [15, 15]).rect(5, 19, 14, 2, R.gold).rect(3, 21, 18, 2, R.gold);
    return sparkle(sparkle(c, 21, 3, '#fbce3c'), 2, 16, '#fbce3c');
  },
  // Infinite Pantry: shelves with jars and potatoes
  global16: () => {
    const c = icon().rect(0, 0, 24, 24, R.brown).rect(2, 1, 20, 21, R.brown[3]);
    for (const y of [7, 14, 21]) c.rect(1, y, 22, 1, R.wood[0]).rect(1, y + 1, 22, 1, R.wood[2]);
    const jar = (x: number, y: number, col: string) => c.rect(x, y, 4, 5, col).rect(x, y - 1, 4, 1, '#c3ced6').set(x, y, '#ffffff');
    [['#d94a3a', 3, 2], ['#6bb03f', 8, 2], ['#fbce3c', 13, 2], ['#f0912f', 18, 2], ['#ee87a8', 3, 16], ['#539fdc', 18, 16]].forEach(([col, x, y]) => jar(x as number, y as number, col as string));
    return spud(spud(spud(spud(spud(c, 5, 12, 2.5, 1.8), 11, 12, 2.5, 1.8), 17.5, 12, 2.7, 1.8), 10, 19, 2.2, 1.8), 14, 19, 2.2, 1.8);
  },
  // Golden Age of Potatoes: a golden potato in a laurel wreath
  global17: () => {
    const c = icon();
    for (const s of [0, 1]) {
      const l = icon();
      for (let k = 0; k < 8; k++) {
        const a = 1.9 + k * 0.33;
        l.ell(11.5 + Math.cos(a) * 10, 12 + Math.sin(a) * 10, 1.5, 1.2, k % 2 ? '#6bb03f' : '#458a35');
      }
      c.stamp(s ? l.flip() : l);
    }
    return sparkle(spud(c, 11.5, 11.5, 5.5, 6.5, R.gold), 17, 4, '#fbce3c', true);
  },
  // Potatopia: a city of potato towers
  global18: () => {
    const c = sun(backdrop(icon(), '#9fd4f5'), 19, 4, 2);
    for (const [x, y, r, h] of [[5, 10, 3.2, 5], [12, 6, 4, 6], [19, 12, 3, 4]]) {
      c.rect(x - 2, y + h - 2, 4, 23 - y - h, R.white);
      spud(c, x - 0.5, y, r, h);
      c.dots('#fff3a3', [x - 2, y - 1], [x, y - 1], [x - 2, y + 2], [x, y + 2]);
    }
    c.stamp(grass(icon(), 20));
    return cloud(c, 5, 3, 0.7);
  },
  // Potatoverse Treaty: a sealed scroll
  global19: () => {
    const c = icon().rect(4, 2, 16, 20, R.cream).rect(2, 1, 20, 3, R.cream).rect(2, 20, 20, 3, R.cream).rect(2, 3, 20, 1, R.cream[3]).rect(2, 22, 20, 1, R.cream[3]);
    for (const [y, w] of [[7, 11], [9, 9], [11, 11], [13, 6]]) c.rect(6, y, w, 1, '#a56513');
    return spud(c.poly([[14, 17], [18, 17], [19, 23], [16, 21], [13, 23]], R.red[2]).ell(16, 16, 3.5, 3.5, R.red), 16, 16, 1.8, 1.4);
  },
  // The Final Potato: alone on a hill at sunset
  global20: () => {
    const c = backdrop(icon(), '#963c67').rect(0, 8, 24, 5, '#d94a3a').rect(0, 13, 24, 4, '#f0912f').rect(0, 17, 24, 6, '#fbce3c');
    c.ell(11.5, 15, 8, 8, '#fff3a3').stamp(icon().ell(11.5, 26, 15, 7, R.black).clip((_, y) => y < 23)).rect(1, 23, 22, 1, '#25222c').dots(null, [0, 23], [23, 23]);
    return face(spud(c, 11.5, 14.5, 4.5, 5), 12, 13);
  },

  // ── Shaving ──
  // Slow Peel: a snail with a potato shell
  'shave-time1': () => {
    const c = icon().rect(2, 19, 19, 3, R.peeled).rect(17, 12, 4, 8, R.peeled[1]).line(18, 12, 17, 8, '#dcb955').line(20, 12, 22, 8, '#dcb955').dots(INK, [17, 8], [22, 8], [20, 14]);
    spud(c, 9.5, 12.5, 7, 7);
    for (let k = 0; k < 40; k++) c.set(9.5 + Math.cos(k * 0.3) * k * 0.13, 12.5 + Math.sin(k * 0.3) * k * 0.13, '#7f5a2b');
    return c.rect(0, 22, 24, 1, '#d3cabf');
  },
  // Lingering Glow: an ember-lit potato
  'shave-time2': () => half(icon().ell(11.5, 12, 11.5, 11, '#ffc46b').ell(11.5, 12, 9.5, 9, '#fbce3c').ell(11.5, 12, 8, 7.5, '#fff3a3'), 11.5, 12, 6.5, 5.5, 13),
  // Golden Hour: a sun setting behind a clock
  'shave-time3': () => {
    const c = backdrop(icon(), '#f0912f').rect(0, 5, 24, 5, '#ffc46b').rect(0, 10, 24, 8, '#fff3a3').ell(11.5, 15, 6, 6, R.gold).rect(0, 17, 24, 6, '#a56513').rect(1, 23, 22, 1, '#a56513').dots('#fbce3c', [8, 18], [10, 18], [12, 18], [14, 18], [9, 20], [13, 20], [11, 22]);
    return c.line(11, 14, 11, 10, INK).line(12, 14, 14, 12, '#d94a3a');
  },
  // Endless Shine: a peeled potato orbited by sparkles
  'shave-time4': () => {
    const c = spud(icon(), 11.5, 12, 6.5, 6, R.peeled);
    for (let k = 0; k < 6; k++) sparkle(c, Math.round(11.5 + Math.cos(k * 1.047) * 9.5), Math.round(11.5 + Math.sin(k * 1.047) * 9.5), k % 2 ? '#fbce3c' : '#f0912f');
    return c;
  },
  // Sunlit Skin: a potato sunbathing under a parasol
  'shave-time5': () => {
    const c = sun(icon(), 4, 4, 2.2);
    c.rect(0, 20, 24, 4, R.cream).line(15, 4, 12, 20, '#a89c90');
    c.poly([[8, 7], [11, 2], [17, 1], [22, 4], [23, 10]], R.red).line(13, 7, 14, 1, '#e0c284', 2).line(18, 8, 18, 1, '#e0c284', 2);
    return spud(c, 8, 17, 6, 3).rect(4, 15, 2, 1, INK).rect(7, 15, 2, 1, INK).set(6, 15, INK);
  },
  // Never-ending Peel: one long peel hanging from a potato
  'shave-time6': () => {
    const c = half(icon(), 7, 6, 6, 5, 6);
    let last = 12;
    for (let k = 0; k < 14; k++) {
      const x = Math.round(14 + Math.sin(k * 0.95) * 5);
      c.line(last, 9 + k, x, 10 + k, k % 4 < 2 ? '#c8a462' : '#8f6420', 2);
      last = x;
    }
    return c;
  },
  // Quick Regrowth: an arrow up beside skin growing back
  'shave-cool1': () => arrowUp(half(icon(), 8.5, 13, 8, 8, 12), 20, 4, 16),
  // Fast Skin: a running potato
  'shave-cool2': () => {
    const c = icon().rect(0, 6, 6, 1, '#8f9eab').rect(1, 11, 4, 1, '#8f9eab').rect(0, 16, 6, 1, '#8f9eab');
    c.line(12, 16, 7, 21, R.brown[2], 2).line(16, 16, 20, 20, R.brown[2], 2).line(19, 10, 23, 7, R.brown[2]).line(9, 11, 6, 13, R.brown[2]).rect(5, 21, 3, 2, R.red).rect(20, 20, 4, 2, R.red);
    return face(spud(c, 14, 10, 5.5, 7.5), 15, 8, 'angry');
  },
  // Potato Recovery: a potato in bed with a plaster
  'shave-cool3': () => {
    const c = icon().rect(0, 6, 2, 16, R.wood).rect(22, 12, 2, 10, R.wood).rect(2, 17, 20, 3, R.wood);
    c.rect(2, 11, 8, 5, R.white);
    spud(c, 7.5, 10, 4.5, 4.5, R.peeled);
    face(c, 8, 10, 'sleep').rect(8, 6, 3, 2, '#ee87a8');
    return text(c.rect(10, 12, 12, 6, R.blue).rect(10, 12, 12, 2, '#ffffff'), 14, 2, 'Z', '#3575b5').dots('#3575b5', [19, 1], [20, 1], [20, 0], [19, 2]);
  },
  // Instant Skin: a potato in a tea cup of instant powder
  'shave-cool4': () => {
    const c = icon().rect(3, 9, 15, 13, R.red).rect(18, 12, 4, 7, R.red[1]).rect(18, 14, 2, 3, null).rect(5, 13, 11, 5, '#fff8e2').ell(10.5, 9, 7.5, 2, R.potato[1]).rect(5, 22, 11, 1, R.red[3]);
    bolt(c, 7, 11).rect(7, 22, 7, 1, R.red[3]);
    return c.dots('#8f9eab', [6, 5], [7, 4], [6, 3], [7, 2], [11, 5], [12, 4], [11, 3], [12, 2]);
  },
  // Overnight Skin: a potato asleep in a nightcap
  'shave-cool5': () => {
    const c = moon(night(161), 18, 5, 3.5);
    spud(c, 10, 16, 7, 5.5);
    face(c, 10, 16, 'sleep');
    return c.poly([[4, 11], [15, 11], [12, 6], [4, 4], [1, 9]], R.blue).rect(4, 11, 12, 2, '#ffffff').ell(1.5, 10, 1.3, 1.3, '#ffffff');
  },
  // Skin on Demand: a vending machine
  'shave-cool6': () => {
    const c = icon().rect(3, 0, 18, 23, R.blue).rect(5, 2, 10, 14, '#25222c').rect(5, 18, 10, 3, '#191c42').rect(17, 4, 2, 3, '#fbce3c').rect(17, 8, 2, 1, '#f58a6c').rect(17, 10, 2, 1, '#a4d65e').rect(17, 13, 2, 3, INK);
    for (const y of [4, 9, 14]) for (const x of [7, 12]) spud(c, x, y, 1.7, 1.4);
    return curl(c, 6, 15).rect(4, 23, 3, 1, INK).rect(17, 23, 3, 1, INK);
  },
  // Sharp Knife
  'shave-stage1': () => sparkle(knife(icon(), 3, 2), 18, 4, '#9fd4f5', true),
  // Swift Strokes: three quick cuts
  'shave-stage2': () => {
    const c = half(icon(), 9, 14, 8.5, 8, 14);
    for (const x of [7, 13, 19]) c.line(x + 3, 1, x - 6, 13, '#8f9eab', 2).line(x + 3, 1, x - 6, 13, '#ffffff');
    return c;
  },
  // One-Two-Three Peel: the three stages side by side
  'shave-stage3': () => {
    const c = icon();
    spud(c, 4, 7, 3.5, 5);
    half(c, 11.5, 7, 3.5, 5, 7);
    spud(c, 19, 7, 3.5, 5, R.peeled);
    return text(text(text(c, 3, 16, '1', '#c96a1e'), 10, 16, '2', '#c96a1e'), 18, 16, '3', '#c96a1e').rect(1, 22, 6, 1, '#dc9a1f').rect(9, 22, 6, 1, '#dc9a1f').rect(17, 22, 6, 1, '#dc9a1f');
  },
  // Shiny Potato: a polishing cloth on a potato
  'shave-mult2': () => {
    const c = half(icon(), 10, 13, 9, 8, 15);
    c.poly([[12, 3], [22, 1], [23, 10], [15, 12], [11, 9]], R.blue).line(14, 5, 20, 8, '#3575b5').line(13, 8, 18, 10, '#9fd4f5');
    return sparkle(c, 4, 4, '#fbce3c', true);
  },
  // Radiant Potato: rays behind a peeled potato
  'shave-mult3': () => {
    const c = icon();
    for (let k = 0; k < 12; k += 2) {
      const [a, b] = [k * 0.5236, (k + 1) * 0.5236];
      c.poly([[11.5, 11.5], [11.5 + Math.cos(a) * 12, 11.5 + Math.sin(a) * 12], [11.5 + Math.cos(b) * 12, 11.5 + Math.sin(b) * 12]], '#fbce3c');
    }
    return spud(c, 11.5, 11.5, 6, 6.5, R.peeled);
  },
  // Blinding Potato: so bright it needs sunglasses
  'shave-mult4': () => {
    const c = sun(icon(), 11.5, 12, 8.5, R.orange).ell(11.5, 12, 8, 8, '#fff3a3');
    spud(c, 11.5, 12, 6, 7, R.peeled);
    return c.rect(5, 9, 14, 1, INK).rect(6, 9, 5, 4, INK).rect(13, 9, 5, 4, INK).dots('#888b95', [7, 10], [14, 10]).line(9, 16, 13, 16, INK).set(14, 15, INK);
  },
  // Naked Truth: a blushing peeled potato behind a towel
  'shave-mult5': () => {
    const c = spudman(icon(), 11.5, 11, 7, 'wow', R.peeled);
    c.dots('#ee87a8', [7, 12], [8, 12], [15, 12], [16, 12]);
    return c.rect(4, 14, 16, 6, R.white).rect(4, 16, 16, 1, '#ee87a8').rect(17, 14, 3, 8, R.white[2]);
  },
};

export const shopIcons: Record<string, () => Canvas> = {
  // Night Watch: an owl on a branch under the moon
  'night-watch': () => {
    const c = icon();
    c.ell(18, 5, 4.5, 4.5, R.gold).dots('#ffffff', [2, 3], [5, 1], [22, 14]);
    c.ell(10, 12, 6, 8, R.brown).dots(R.brown[1], [5, 3], [5, 4], [6, 4], [14, 4], [15, 3], [15, 4]);
    c.ell(10, 15, 3, 4, R.wood).dots(R.brown[1], [9, 13], [11, 14], [9, 16], [11, 17]);
    c.ell(7.5, 8.5, 2.2, 2.2, '#fff3a3').ell(12.5, 8.5, 2.2, 2.2, '#fff3a3');
    c.rect(7, 8, 2, 2, '#25222c').rect(12, 8, 2, 2, '#25222c').rect(10, 10, 1, 2, '#f0912f');
    return c.rect(0, 20, 23, 2, R.wood).rect(8, 19, 2, 2, '#f0912f').rect(11, 19, 2, 2, '#f0912f');
  },
  // Heavenly Harvest: a winged potato with a halo
  harvest: () => halo(face(spud(wings(icon(), 12, 8), 11.5, 13, 5.5, 7.5), 12, 12), 11.5, 2.5, 5, 1.8),
  // Blessed Finger: a hand in a beam of light
  finger: () => {
    const c = icon().poly([[8, 0], [15, 0], [21, 23], [2, 23]], '#fbce3c').poly([[9, 0], [14, 0], [18, 23], [5, 23]], '#fff3a3');
    c.art(6, 7, `...12.......\n...12.......\n...12.......\n...12.......\n...12212....\n...122122123\n11.122122123\n121122222223\n.12222222223\n..1222222223\n..122222223.\n...12222233.\n...abbbbbc..\n...abbbbbc..`, { 1: R.skin[0], 2: R.skin[1], 3: R.skin[2], a: '#ffffff', b: '#f0ebe3', c: '#d3cabf' });
    return halo(c, 9.5, 4, 4, 1.5).stamp(icon().ring(9.5, 4, 4, 1.5, 1, '#dc9a1f'));
  },
  // Bulk Blessing: a glowing stack of crates with a price tag
  bulk: () => {
    const c = crate(crate(crate(icon(), 0, 14, 11, 9), 12, 14, 11, 9), 6, 5, 11, 9);
    halo(c, 11.5, 2, 5, 1.6);
    c.poly([[17, 4], [23, 7], [23, 14], [17, 14]], R.red).set(19, 7, '#ffffff').line(19, 12, 22, 9, '#ffffff').dots('#ffffff', [19, 9], [22, 12]);
    return c;
  },
};
