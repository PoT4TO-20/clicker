// Achievements for owning buildings: ten per building, in shop order.

import type { Canvas } from './canvas.ts';
import { R, type Ramp } from './palette.ts';
import {
  backdrop, bolt, book, bowl, clock, cloud, coins, crown, curl, face, flag, flame, flask, friesBox, fry, gear, grass, 
  hourglass, house, icon, night, peeler, planet, plant, portal, rocket, sparkle, spiral, spud,
  spudman, star, stars, sun, text, 
} from './parts.ts';

const INK = '#37333f';

const mini = (c: Canvas, x: number, y: number, ramp: Ramp = R.red) =>
  c.art(x, y, `asssssb\nadddddb\na.....b\n.a...b.\n..abb..\n..abb..\n..abb..\n..bbb..`, { a: ramp[0], b: ramp[1], s: '#f4f7f9', d: '#8f9eab' });

const dart = (c: Canvas, x: number, y: number, ramp: Ramp = R.red) =>
  c.art(x, y, `..a..\n.www.\n.wcw.\n.www.\nawwwb\nawwwb\n.yoy.\n..o..`, { a: ramp[1], b: ramp[2], w: '#f0ebe3' });

/** A pitched-roof barn, 11 wide and 11 tall. */
const barn = (c: Canvas, x: number, y: number, ramp: Ramp = R.red) => house(c, x, y, 11, 11, ramp, R.brown).rect(x + 3, y + 7, 5, 4, '#fff8e2').rect(x + 4, y + 8, 3, 3, '#643b1d');

/** Ten pictures in milestone order: 1, 10, 20, 50, 75, 100, 125, 150, 200, 250. */
const ten = (id: string, old: string | null, draw: (() => Canvas)[]): Record<string, () => Canvas> =>
  Object.fromEntries([1, 10, 20, 50, 75, 100, 125, 150, 200, 250].map((n, i) => [old && n === 1 ? `${old}1` : old && n === 20 ? `${old}2` : `own-${id}-${n}`, draw[i]]));

/** The big finish: something exploding in the middle of rays and smoke. */
const boom = (ramp: Ramp = R.orange) => {
  const c = icon();
  for (let k = 0; k < 14; k++) {
    const r = k % 2 ? 8.5 : 12;
    c.poly([[11.5, 11.5], [11.5 + Math.cos(k * 0.449 - 0.16) * 6, 11.5 + Math.sin(k * 0.449 - 0.16) * 6], [11.5 + Math.cos(k * 0.449) * r, 11.5 + Math.sin(k * 0.449) * r], [11.5 + Math.cos(k * 0.449 + 0.16) * 6, 11.5 + Math.sin(k * 0.449 + 0.16) * 6]], ramp[1]);
  }
  return c.ell(11.5, 11.5, 7.5, 7.5, ramp[1]).ell(11.5, 11.5, 6, 6, '#fbce3c');
};

export const buildingAchievements: Record<string, () => Canvas> = {
  ...ten('click', 'cursors', [
    // Another peeler??: a peeler with two question marks
    () => text(mini(mini(icon(), 2, 14), 14, 14, R.blue), 5, 2, '??', '#d94a3a').rect(0, 23, 24, 1, '#d3cabf').dots('#f0912f', [2, 5], [20, 5], [3, 10], [19, 10]),
    // Peel Squad: four peelers in a diamond
    () => mini(mini(mini(mini(icon(), 8, 0, R.red), 0, 8, R.blue), 16, 8, R.green), 8, 15, R.gold),
    // A whole band of peelers: a peeler at a microphone, with notes
    () => {
      const c = icon().stamp(peeler(R.purple), -3, 1).rect(19, 12, 1, 10, '#8f9eab').rect(16, 22, 7, 1, '#5d6b7a').ell(19, 9, 2.2, 2.8, R.grey);
      return c.art(17, 0, `.kkk\n.k.k\n.k.k\nkkkk\nkk.k`, { k: '#d94a3a' });
    },
    // Peel Club: a club badge
    () => mini(star(icon().poly([[2, 2], [21, 2], [21, 14], [11.5, 23], [2, 14]], R.navy).poly([[4, 4], [19, 4], [19, 13], [11.5, 20], [4, 13]], R.blue), 11.5, 5, 0.1), 8, 7),
    // Peelapalooza: a festival stage
    () => {
      const c = backdrop(icon(), '#472873').poly([[4, 0], [6, 0], [13, 17], [3, 17]], '#9561d1').poly([[18, 0], [20, 0], [21, 17], [11, 17]], '#6c41a5');
      mini(c, 8, 7, R.gold).rect(0, 16, 24, 3, R.wood);
      for (const x of [2, 7, 12, 17, 21]) c.ell(x, 22, 2, 2.4, '#25222c');
      return c.line(7, 20, 6, 17, '#25222c').line(17, 20, 19, 17, '#25222c').dots('#fbce3c', [2, 2], [12, 1], [21, 3]);
    },
    // Century of Peels: 100 on a peel wreath
    () => text(icon().ring(11.5, 11.5, 11, 11, 2.5, R.potato).ell(11.5, 11.5, 9, 9, '#eed471').ell(11.5, 11.5, 8, 8, '#fff8e2'), 6, 9, '100', '#ac2f30').rect(6, 15, 11, 1, '#dc9a1f'),
    // Peeler Nation: a flag with a peeler
    () => mini(icon().rect(1, 1, 2, 22, R.wood).rect(3, 2, 20, 14, R.teal).rect(3, 4, 20, 10, '#f7e5b8').rect(22, 2, 1, 14, '#1d5f63'), 9, 5),
    // Peel Planet: a planet wrapped in peel
    () => {
      const c = icon().ell(11.5, 11.5, 10.5, 10.5, R.peeled);
      const wrap = icon().ell(11.5, 11.5, 10.5, 10.5, R.potato).clip((x, y) => (y + x * 0.4) % 8 < 4.5);
      return c.stamp(wrap).line(20, 18, 23, 22, '#af8a4c', 2);
    },
    // Bicentennial Blade: a long blade on a plaque with 200
    () => text(icon().rect(1, 1, 22, 22, R.wood).rect(3, 3, 18, 18, R.red[2]).rect(4, 6, 16, 1, '#ffffff').rect(4, 7, 16, 2, R.steel[1]).rect(4, 9, 16, 1, R.steel[3]).rect(3, 5, 2, 6, R.gold).rect(19, 5, 2, 6, R.gold), 6, 13, '200', '#fbce3c'),
    // Peelmageddon
    () => curl(curl(curl(boom().stamp(peeler(R.red), 0, 0), 0, 1), 16, 1, R.potato), 16, 15),
  ]),

  ...ten('minesweeper', 'sweeper', [
    // Green thumb
    () => icon().poly([[10, 2], [13, 1], [14, 9], [9, 11]], R.green).rect(9, 9, 10, 10, R.green).rect(13, 11, 6, 1, '#458a35').rect(13, 14, 6, 1, '#458a35').rect(13, 17, 6, 1, '#458a35').rect(3, 10, 6, 10, R.brown).rect(11, 2, 2, 2, '#eaffc9').dots('#ee87a8', [20, 4], [21, 3], [22, 4], [21, 5]).set(21, 4, '#fbce3c').line(21, 6, 20, 9, '#458a35'),
    // Garden Variety: carrot, beet and potato
    () => {
      const c = icon().poly([[2, 9], [7, 9], [4, 21]], R.orange).line(2, 11, 4, 11, '#c96a1e').line(5, 14, 6, 14, '#c96a1e').dots('#6bb03f', [3, 7], [5, 7], [4, 8], [4, 6], [2, 5], [6, 5]);
      spud(c, 11.5, 16, 3.5, 5);
      return c.ell(19, 15, 3.5, 3.8, R.pink).line(19, 18, 20, 22, '#cb5b85').line(18, 11, 16, 6, '#cb5b85').line(19, 11, 19, 5, '#cb5b85').line(20, 11, 22, 6, '#cb5b85').ell(16, 5, 1.5, 1.5, '#6bb03f').ell(19, 4, 1.5, 1.5, '#6bb03f').ell(22, 5, 1.5, 1.5, '#458a35');
    },
    // Patchwork: a quilt
    () => {
      const c = icon();
      const cols = [R.red[1], R.gold[1], R.green[1], R.blue[1], R.cream[1], R.pink[1], R.teal[1], R.orange[1], R.purple[1]];
      cols.forEach((col, i) => c.rect(1 + (i % 3) * 7, 1 + Math.floor(i / 3) * 7, 8, 8, col));
      for (let k = 1; k < 23; k += 2) for (const p of [1, 8, 15, 22]) c.set(k, p, '#ffffff').set(p, k, '#ffffff');
      return plant(spud(c, 11.5, 11.5, 2.5, 2), 5, 8);
    },
    // Sprout Scout: a sprout with a scout hat and scarf
    () => {
      const c = spudman(icon(), 11.5, 14, 5);
      c.ell(11.5, 8, 8.5, 1.5, R.green[2]).ell(11.5, 6, 4.5, 3.5, R.green).rect(7, 7, 10, 1, '#d94a3a').poly([[8, 17], [15, 17], [11.5, 21]], R.red);
      return c.line(12, 2, 12, 0, '#458a35').dots('#a4d65e', [10, 0], [11, 1], [13, 1], [14, 0]);
    },
    // Field Day: a sack race
    () => {
      const c = grass(icon(), 20);
      for (const [x, ramp, y] of [[6, R.wood, 10], [17, R.blue, 7]] as [number, Ramp, number][]) face(spud(c.rect(x - 4, y + 3, 8, 8, ramp), x - 0.5, y, 3.5, 4), x, y, 'happy');
      return c.line(1, 5, 1, 19, '#ffffff').line(23, 2, 23, 19, '#d94a3a').rect(11, 22, 2, 1, '#ffffff').dots('#8f9eab', [12, 10], [11, 14], [12, 18]);
    },
    // Hundred Hills
    () => {
      const c = sun(backdrop(icon(), '#9fd4f5'), 12, 5, 2.4);
      c.stamp(icon().ell(4, 16, 7, 6, R.teal).ell(20, 16, 7, 6, R.teal).ell(12, 19, 8, 6, R.green).ell(2, 23, 8, 6, R.green).ell(22, 23, 8, 6, R.green));
      return c.dots('#a4d65e', [10, 15], [14, 16], [4, 19], [20, 19]).dots(null, [0, 23], [23, 23]);
    },
    // Mud Pie Empire: a crowned pie
    () => crown(icon().stamp(icon().ell(11.5, 13, 9, 5, R.soil).clip((_, y) => y < 14)).poly([[0, 14], [23, 14], [19, 21], [4, 21]], R.wood).rect(0, 13, 24, 2, R.wood[0]).dots('#3b2111', [8, 10], [12, 9], [15, 11]), 6, 1),
    // Soil Sovereign: a king mole in a mound
    () => {
      const c = icon().ell(11.5, 12, 6, 6.5, R.grey).ell(11.5, 14, 2.5, 2, R.pink[0]).rect(11, 13, 2, 1, '#cb5b85').dots('#16141b', [9, 10], [14, 10]).stamp(icon().ell(11.5, 22, 12, 6, R.soil).clip((_, y) => y < 24));
      c.ell(5, 17, 2, 1.5, R.pink).ell(18, 17, 2, 1.5, R.pink);
      return crown(c, 6, 0);
    },
    // Root Network: roots joining potatoes
    () => {
      const c = backdrop(icon(), R.soil[1]);
      c.rect(0, 0, 24, 3, R.green);
      for (const [a, b] of [[[12, 3], [5, 9]], [[12, 3], [18, 10]], [[5, 9], [10, 18]], [[18, 10], [10, 18]], [[18, 10], [20, 19]], [[5, 9], [3, 18]]]) c.line(a[0], a[1], b[0], b[1], '#f7e5b8');
      for (const [x, y, r] of [[5, 9, 3], [18, 10, 3.2], [10, 18, 3.2], [20, 19, 2.4], [3, 19, 2.2]]) spud(c, x, y, r, r * 0.8);
      return c;
    },
    // Patchageddon: giant vines bursting out of the ground
    () => {
      const c = boom(R.red);
      c.rect(0, 18, 24, 5, R.soil).line(6, 19, 3, 11, '#458a35', 2).line(3, 11, 7, 5, '#6bb03f', 2).line(17, 19, 20, 11, '#458a35', 2).line(20, 11, 16, 4, '#6bb03f', 2);
      c.line(10, 18, 12, 22, '#3b2111').line(14, 18, 13, 21, '#3b2111').dots('#a4d65e', [2, 9], [8, 4], [22, 9], [15, 3], [4, 14], [20, 15]);
      return face(spud(c, 11.5, 13, 4.5, 5), 12, 12, 'angry');
    },
  ]),

  ...ten('tetris', 'tetris', [
    // Old McPotato: a farmer potato
    () => {
      const c = spudman(icon(), 11.5, 12, 6);
      c.ell(11.5, 5, 8, 1.4, R.gold[2]).ell(11.5, 3.5, 4.2, 3, R.gold).rect(7, 4, 9, 1, '#6bb03f').rect(8, 15, 7, 4, R.blue).rect(8, 13, 1, 3, '#3575b5').rect(14, 13, 1, 3, '#3575b5');
      return c.line(14, 13, 18, 12, '#b97c45').dots('#fbce3c', [19, 11], [20, 10]);
    },
    // Barnyard Buddies: a cow and a chick
    () => {
      const c = grass(icon(), 20);
      c.rect(2, 8, 13, 9, R.white).rect(3, 17, 2, 4, '#d3cabf').rect(11, 17, 2, 4, '#a89c90').rect(5, 8, 4, 4, INK).rect(10, 12, 4, 3, INK).rect(12, 4, 8, 8, R.white).rect(13, 9, 7, 3, R.pink).dots(INK, [14, 6], [18, 6]).dots('#cb5b85', [15, 10], [17, 10]).dots('#8f6420', [12, 2], [19, 2], [12, 3], [19, 3]);
      return c.ell(19, 18, 2.2, 2.2, R.gold).dots('#f0912f', [22, 18], [18, 21], [20, 21]).set(20, 17, INK);
    },
    // Amber waves of potato: golden wheat at sunset
    () => {
      const c = sun(backdrop(icon(), '#ffc46b'), 12, 7, 3, R.orange);
      for (let x = 1; x < 23; x += 3) {
        const y = 10 + ((x * 5) % 4);
        c.rect(x, y, 1, 14, '#a56513').dots('#fbce3c', [x - 1, y], [x + 1, y], [x - 1, y + 2], [x + 1, y + 2], [x, y - 1], [x - 1, y + 4], [x + 1, y + 4]).dots('#dc9a1f', [x, y], [x, y + 2], [x, y + 4]);
      }
      return c.dots(null, [0, 23], [23, 23]);
    },
    // County Fair: a ferris wheel
    () => {
      const c = icon().line(11, 10, 5, 23, '#5d6b7a', 2).line(12, 10, 17, 23, '#8f9eab', 2).ring(11.5, 10, 9, 9, 1, '#d94a3a');
      for (let k = 0; k < 8; k++) {
        const [x, y] = [11.5 + Math.cos(k * 0.785) * 9, 10 + Math.sin(k * 0.785) * 9];
        c.line(11.5, 10, x, y, '#c3ced6').rect(Math.round(x) - 1, Math.round(y), 3, 2, [R.blue[1], R.gold[1], R.green[1], R.pink[1]][k % 4]);
      }
      return spud(c, 11.5, 10, 2.5, 2).rect(2, 22, 20, 1, '#458a35');
    },
    // Farm Baron: top hat and monocle in front of a barn
    () => {
      const c = barn(grass(icon(), 20), 12, 9);
      face(spud(c, 7, 14, 5.5, 7), 7, 14);
      return c.rect(2, 7, 11, 2, R.black).rect(4, 1, 7, 6, R.black).rect(4, 5, 7, 1, '#9561d1').ring(9, 13, 1.8, 1.8, 1, '#dc9a1f').line(11, 14, 12, 20, '#dc9a1f');
    },
    // Agri-Mogul: a tractor of gold coins
    () => {
      const c = icon();
      coins(coins(coins(c, 0, 22, 3), 8, 22, 6), 16, 22, 4);
      return c.rect(9, 3, 6, 4, R.green).rect(10, 0, 3, 3, '#9fd4f5').ell(9, 8, 2, 2, R.black).ell(15, 8, 1.5, 1.5, R.black).rect(14, 1, 1, 2, '#646772');
    },
    // Crop Circles: patterns pressed into a field under a saucer
    () => {
      const c = backdrop(icon(), R.gold[2]);
      for (let y = 1; y < 24; y += 2) for (let x = y % 4; x < 24; x += 4) c.set(x, y, R.gold[1]);
      c.ring(11.5, 15, 7, 7, 1.5, R.gold[3]).ell(11.5, 15, 3, 3, R.gold[3]).rect(17, 14, 5, 2, R.gold[3]).rect(1, 14, 5, 2, R.gold[3]);
      return c.poly([[9, 5], [14, 5], [17, 12], [6, 12]], '#eaffc9').ell(11.5, 3.5, 8, 1.6, R.steel).ell(11.5, 2, 3.5, 2, R.teal).dots('#d94a3a', [6, 4], [11, 5], [17, 4]).dots(null, [0, 0], [23, 0], [0, 23], [23, 23]);
    },
    // Breadbasket of the World: the globe in a basket
    () => {
      const c = planet(icon(), 11.5, 9, 8, R.blue, '#6bb03f');
      spud(spud(c, 4, 13, 3.5, 2.5), 19, 13, 3.5, 2.5);
      c.poly([[1, 14], [22, 14], [19, 23], [4, 23]], R.wood);
      for (let y = 16; y < 23; y += 2) for (let x = 3 + (y % 4 ? 0 : 2); x < 21; x += 4) c.rect(x, y, 2, 1, R.wood[3]);
      return c.rect(0, 13, 24, 2, R.wood[0]);
    },
    // Potato Ranch Empire: a ranch gate
    () => {
      const c = backdrop(icon(), '#ffc46b').stamp(icon().ell(6, 17, 8, 5, R.orange).ell(19, 18, 7, 5, R.orange)).rect(0, 19, 24, 5, R.cream[3]);
      c.rect(3, 4, 3, 19, R.brown).rect(18, 4, 3, 19, R.brown).rect(0, 2, 24, 4, R.brown).rect(7, 6, 10, 5, R.cream).rect(8, 6, 1, 1, INK);
      return spud(c, 11.5, 8.5, 3, 1.8).dots(null, [0, 23], [23, 23]);
    },
    // Farmageddon: a tornado over the barn
    () => {
      const c = backdrop(icon(), '#646772').rect(0, 20, 24, 4, R.soil);
      for (let k = 0; k < 9; k++) c.ell(14 + Math.sin(k * 0.9) * 2, 2 + k * 2, 9 - k, 1.4, k % 2 ? '#b4b6bd' : '#d3cabf');
      house(c, 2, 12, 8, 8, R.red, R.brown);
      spud(c, 20, 7, 2, 1.6);
      return spud(bolt(c, 2, 1), 11, 5, 2, 1.5).dots(null, [0, 23], [23, 23]);
    },
  ]),

  ...ten('faceit', 'faceit', [
    // Would you like fries with that?: a cashier's speech bubble
    () => friesBox(icon().rect(1, 0, 15, 8, '#ffffff').rect(1, 7, 15, 1, '#d3cabf').poly([[4, 7], [8, 7], [4, 11]], '#ffffff').rect(3, 2, 11, 1, '#8f9eab').rect(3, 4, 8, 1, '#8f9eab'), 12, 6).rect(0, 22, 24, 2, R.wood).ell(5, 17, 3.5, 4.5, R.potato).rect(2, 12, 7, 2, '#d94a3a').dots(INK, [4, 16], [7, 16]),
    // Side of Fries: fries on a plate next to a burger
    () => {
      const c = icon().ell(11.5, 20, 11.5, 3, '#d3cabf').ell(11.5, 19, 11, 2.6, '#ffffff');
      c.stamp(icon().ell(6, 12, 5.5, 5, R.orange).clip((_, y) => y < 12)).rect(0, 12, 12, 1, '#6bb03f').rect(1, 13, 11, 2, '#643b1d').rect(1, 15, 11, 1, '#fbce3c').rect(1, 16, 11, 3, R.orange).dots('#fff3a3', [4, 9], [7, 8], [8, 10]);
      for (const [x, y] of [[13, 11], [15, 9], [17, 12], [19, 10], [21, 13]]) fry(c, x, y, 19 - y);
      return c;
    },
    // Fry-day every day: a calendar full of fries
    () => {
      const c = icon().rect(1, 3, 22, 20, '#ffffff').rect(1, 3, 22, 4, R.red).rect(6, 1, 2, 4, INK).rect(16, 1, 2, 4, INK).rect(22, 7, 1, 16, '#d3cabf');
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) c.rect(3 + i * 5, 9 + j * 5, 4, 3, '#f0ebe3').rect(3 + i * 5, 8 + j * 5, 1, 4, '#fbce3c').rect(5 + i * 5, 8 + j * 5, 1, 4, '#dc9a1f').rect(4 + i * 5, 9 + j * 5, 1, 3, '#f0912f');
      return c;
    },
    // Deep Fried Dreams: sleeping and dreaming of fries
    () => {
      const c = cloud(icon(), 14, 6, 1.9);
      for (const [x, y] of [[11, 3], [13, 2], [15, 4]]) fry(c, x, y, 6);
      return face(spud(c.ell(8, 12, 1.2, 1.2, '#ffffff').ell(6, 14, 0.8, 0.8, '#e9f3fa'), 6.5, 19, 6, 4), 7, 19, 'sleep').rect(13, 20, 10, 3, R.blue);
    },
    // Grease Lightning: an oily bolt
    () => {
      const c = icon().ell(11.5, 20, 11, 3.5, R.gold[2]).ell(11, 19.5, 8.5, 2.2, R.gold[1]);
      c.poly([[13, 0], [5, 11], [11, 11], [8, 20], [19, 8], [13, 8], [17, 0]], R.gold).line(13, 0, 6, 10, '#fff3a3');
      return c.ell(4, 4, 1.2, 1.8, '#dc9a1f').ell(20, 14, 1.2, 1.8, '#dc9a1f').ell(21, 4, 0.8, 1.2, '#fbce3c');
    },
    // Fry Tycoon: a briefcase of fries
    () => {
      const c = icon().rect(8, 5, 8, 3, R.brown[3]).rect(10, 6, 4, 2, null);
      for (let i = 0; i < 9; i++) fry(c, 3 + i * 2, 7 + ((i * 5) % 3), 6);
      return c.rect(1, 11, 22, 12, R.brown).rect(1, 15, 22, 1, R.brown[3]).rect(10, 13, 4, 4, R.gold).dots('#d9a066', [3, 12], [20, 12]).rect(3, 20, 18, 1, '#472812');
    },
    // Upsized: a small box and a huge one
    () => {
      const c = icon();
      for (const [x, y] of [[9, 4], [12, 1], [15, 0], [18, 2], [21, 5]]) fry(c, x, y, 12, 2);
      c.poly([[8, 10], [23, 10], [21, 22], [10, 22]], R.red).rect(13, 13, 6, 5, '#fff8e2');
      for (const x of [1, 3, 5]) fry(c, x, 13 + (x % 2 ? 0 : 1), 5, 1);
      return c.poly([[0, 17], [6, 17], [5, 22], [1, 22]], R.red).rect(15, 14, 2, 3, '#d94a3a').dots('#d94a3a', [14, 15], [17, 15]);
    },
    // Oil Baron: an oil pump
    () => {
      const c = icon().rect(0, 21, 24, 2, R.cream[3]).poly([[12, 8], [17, 21], [8, 21]], R.grey).poly([[12, 12], [14, 21], [11, 21]], null);
      c.line(3, 4, 21, 9, '#d94a3a', 2).ell(3.5, 6.5, 2.5, 4, R.red).line(2, 10, 2, 20, '#5d6b7a').rect(0, 18, 5, 3, R.black).rect(18, 9, 5, 5, R.black).rect(19, 14, 3, 7, R.grey[2]);
      return c.ell(8, 18, 1.2, 1.7, '#dc9a1f');
    },
    // Fry Galaxy Brain: a glowing brain of curly fries
    () => {
      const c = backdrop(icon(), '#292f63');
      stars(c, 12, 171);
      c.ell(11.5, 10, 9, 7.5, '#c96a1e').ell(8, 8.5, 5, 5, R.gold[1]).ell(15, 8.5, 5, 5, R.gold[1]).ell(11.5, 12, 6, 4, R.gold[1]);
      c.line(11, 4, 11, 15, '#a56513').ring(7.5, 9, 3, 2.5, 1, '#dc9a1f').ring(15.5, 9, 3, 2.5, 1, '#dc9a1f').line(6, 13, 9, 13, '#dc9a1f').line(14, 13, 17, 13, '#dc9a1f');
      return c.rect(10, 16, 3, 5, '#dc9a1f');
    },
    // Fryageddon: fries raining like meteors
    () => {
      const c = backdrop(icon(), '#7a1f28').rect(0, 15, 24, 8, '#ac2f30').rect(0, 20, 24, 3, '#25222c').rect(1, 23, 22, 1, '#25222c');
      for (const [x, y] of [[3, 2], [11, 5], [19, 1], [17, 11], [5, 12]]) c.line(x + 3, y - 3, x + 1, y - 1, '#f0912f', 2).line(x, y, x - 3, y + 5, '#fbce3c', 2).line(x, y, x - 3, y + 5, '#fff3a3');
      return c.ell(10, 20, 3.5, 2, '#f0912f').ell(10, 20, 2, 1, '#fff3a3');
    },
  ]),

  ...ten('basket', 'basket', [
    // One small step for potato: a footprint on the moon
    () => {
      const c = night(181).stamp(icon().ell(11.5, 24, 17, 13, R.white).clip((_, y) => y < 24));
      c.ell(10, 16, 3, 4, '#a89c90').ell(11, 21, 2, 1.5, '#a89c90');
      for (const y of [14, 16, 18]) c.rect(8, y, 5, 1, '#d3cabf');
      return planet(c, 19, 5, 3, R.blue, '#6bb03f').dots(null, [0, 23], [23, 23]);
    },
    // Moon Landing: a lander and a flag
    () => {
      const c = night(191).stamp(icon().ell(11.5, 26, 18, 8, R.white));
      c.rect(5, 8, 8, 6, R.steel).rect(7, 10, 3, 2, '#9fd4f5').rect(4, 14, 10, 2, R.gold).line(5, 16, 2, 20, '#8f9eab').line(13, 16, 15, 20, '#8f9eab').rect(1, 20, 3, 1, '#c3ced6').rect(14, 20, 3, 1, '#c3ced6').rect(8, 5, 2, 3, '#8f9eab');
      return flag(c, 18, 20, 11, R.red, 5).dots(null, [0, 23], [23, 23]);
    },
    // The potato system: planets around a potato sun
    () => {
      const c = backdrop(icon(), '#191c42').ring(11.5, 11.5, 7, 7, 1, '#5c6bb0').ring(11.5, 11.5, 10.8, 10.8, 1, '#3c4786').ell(11.5, 11.5, 4.5, 4.5, '#f0912f');
      spud(c, 11.5, 11.5, 3.5, 3.3, R.gold);
      return c.ell(17, 7, 1.3, 1.3, R.blue).ell(5, 13, 1, 1, R.red).ell(4, 4, 1.8, 1.8, R.teal).ell(18, 20, 2, 2, R.pink);
    },
    // Planet Hopper: a rabbit-eared potato hopping between planets
    () => {
      const c = planet(planet(icon(), 4, 19, 4.5, R.teal, '#1d5f63'), 20, 18, 4, R.red, '#7a1f28');
      for (const [x, y] of [[5, 11], [7, 9], [17, 9], [19, 11]]) c.set(x, y, '#8f9eab');
      c.ell(10, 3, 1.2, 3, R.potato).ell(14, 3, 1.2, 3, R.potato).dots('#ee87a8', [10, 2], [10, 3], [14, 2], [14, 3]);
      return face(spud(c, 12, 10, 4.5, 4.5), 12, 10);
    },
    // Potato Cluster: many planets close together
    () => {
      const c = night(201);
      for (const [x, y, r, ramp, p] of [[7, 7, 4.5, R.blue, '#6bb03f'], [16, 6, 3.5, R.orange, '#934515'], [6, 17, 3.6, R.pink, '#963c67'], [17, 16, 5, R.potato, '#8f6420']] as [number, number, number, Ramp, string][]) planet(c, x, y, r, ramp, p);
      return planet(c, 12, 12, 2, R.teal, '#1d5f63');
    },
    // Gravity Well: a planet sinking into a grid
    () => {
      const c = backdrop(icon(), '#191c42');
      for (let k = 0; k <= 6; k++) {
        for (let x = 0; x < 24; x++) {
          const dip = 7 * Math.exp(-(((x - 11.5) / 5) ** 2)) * (1 - Math.abs(k - 3) / 4);
          c.set(x, 8 + k * 2 + dip, '#539fdc');
        }
      }
      for (const x of [2, 7, 16, 21]) c.line(x, 8, x + (x < 12 ? 2 : -2), 20, '#3575b5');
      return spud(c, 11.5, 12, 4.5, 4).dots(null, [0, 0], [23, 0], [0, 23], [23, 23]);
    },
    // Orbital Mechanic: a wrench across a planet
    () => {
      const c = planet(icon(), 11.5, 12, 8.5, R.potato, '#6bb03f');
      return c.line(6, 17, 17, 6, R.steel[1], 3).line(6, 19, 18, 7, R.steel[3]).ell(19, 5, 3.5, 3.5, R.steel).rect(19, 1, 3, 4, null).ell(5, 19, 3, 3, R.steel).ell(5, 19, 1, 1, INK);
    },
    // Star Farmer: planting stars in furrows
    () => {
      const c = backdrop(icon(), '#292f63').rect(0, 15, 24, 8, R.soil[1]).rect(0, 15, 24, 1, R.soil[0]).rect(1, 23, 22, 1, R.soil[3]);
      for (const [x, y] of [[4, 11], [12, 8], [20, 11]]) star(c.line(x, y, x, 16, '#6bb03f').dots('#a4d65e', [x - 1, 14], [x + 1, 13]), x, y - 2, 3.6);
      return c.dots('#ffffff', [1, 3], [8, 2], [17, 3], [22, 5]).dots('#3b2111', [3, 19], [9, 20], [15, 19], [21, 20]);
    },
    // Planet Collector: planets on shelves
    () => {
      const c = icon().rect(0, 0, 24, 23, R.wood).rect(2, 2, 20, 9, '#472812').rect(2, 13, 20, 8, '#472812');
      ([[6, 7, R.blue, '#6bb03f'], [13, 7, R.red, '#7a1f28'], [19, 7.5, R.teal, '#1d5f63'], [5, 17.5, R.purple, '#472873'], [12, 17, R.potato, '#8f6420'], [19, 17.5, R.pink, '#963c67']] as [number, number, Ramp, string][]).forEach(([x, y, ramp, p]) => planet(c, x, y, 2.9, ramp, p));
      return c;
    },
    // Planetageddon: a planet cracking apart
    () => {
      const c = boom(R.red);
      const p = planet(icon(), 11.5, 11.5, 8, R.blue, '#6bb03f');
      c.stamp(p.clip((x, y) => x + Math.sin(y) < 11), -2, 0).stamp(planet(icon(), 11.5, 11.5, 8, R.blue, '#6bb03f').clip((x, y) => x + Math.sin(y) > 12), 2, 0);
      return c.dots('#539fdc', [3, 2], [20, 2], [21, 21], [2, 20]).line(11, 4, 12, 19, '#fff3a3');
    },
  ]),

  ...ten('lab', null, [
    // Eureka!: a light bulb with a potato in it
    () => {
      const c = icon().ell(11.5, 9, 7.5, 7.5, R.gold).ell(11.5, 9, 6, 6, '#fff3a3').rect(8, 16, 8, 5, R.steel).rect(8, 18, 8, 1, '#5d6b7a').rect(10, 21, 4, 2, INK);
      spud(c, 11.5, 9, 3.5, 3);
      return c.line(0, 2, 2, 4, '#f0912f').line(23, 2, 21, 4, '#f0912f').rect(0, 10, 3, 1, '#f0912f').rect(21, 10, 3, 1, '#f0912f');
    },
    // Lab Rats
    () => {
      const c = icon().ell(13, 15, 8, 6, R.white).ell(6, 15, 4.5, 3.5, R.white).ell(8, 9, 2.8, 2.8, R.pink).ell(12, 8.5, 2.8, 2.8, R.pink).set(5, 14, '#d94a3a').set(1, 16, '#ee87a8').set(2, 16, '#cb5b85');
      c.line(20, 17, 23, 13, '#ee87a8').line(23, 13, 21, 9, '#ee87a8').rect(7, 20, 3, 1, '#ee87a8').rect(14, 20, 3, 1, '#ee87a8').line(1, 18, 4, 17, '#a89c90').rect(0, 22, 24, 1, '#8f9eab');
      return c.ell(3, 20, 2, 1.5, R.gold);
    },
    // Peer Reviewed: a paper with a tick
    () => {
      const c = icon().rect(3, 1, 15, 21, '#ffffff').rect(17, 1, 1, 21, '#d3cabf').rect(3, 21, 15, 1, '#d3cabf');
      for (let y = 4; y < 19; y += 3) c.rect(5, y, y === 13 ? 6 : 10, 1, '#8f9eab');
      return spud(c, 8, 18, 2.5, 1.6).ell(17.5, 16.5, 6, 6, R.green).line(14, 16, 17, 19, '#ffffff', 2).line(17, 19, 21, 13, '#ffffff', 2);
    },
    // Research Grant: a cheque with a flask
    () => flask(coins(icon().rect(0, 4, 24, 13, R.green).rect(2, 6, 20, 9, '#eaffc9').rect(4, 8, 9, 1, '#458a35').rect(4, 10, 7, 1, '#458a35').rect(4, 12, 9, 1, '#458a35'), 1, 22, 3, 7), 13, 8, R.purple),
    // Mad Science: lightning between two coils
    () => {
      const c = icon();
      for (const x of [1, 17]) c.rect(x + 2, 8, 2, 12, R.gold[2]).rect(x + 1, 10, 4, 1, R.gold[1]).rect(x + 1, 13, 4, 1, R.gold[1]).rect(x + 1, 16, 4, 1, R.gold[1]).ell(x + 2.5, 5.5, 3, 3, R.steel).rect(x, 20, 6, 3, R.grey);
      c.line(7, 5, 10, 2, '#9561d1').line(10, 2, 12, 8, '#9561d1').line(12, 8, 16, 4, '#9561d1').line(7, 6, 10, 10, '#cda2f2').line(10, 10, 13, 5, '#cda2f2').line(13, 5, 16, 7, '#cda2f2');
      return face(spud(c, 11.5, 17, 4.2, 5, R.green), 12, 16, 'angry');
    },
    // Breakthrough: a flask smashing a wall
    () => {
      const c = icon();
      for (let y = 0; y < 24; y += 4) for (let x = (y % 8 ? -3 : 0); x < 24; x += 6) c.rect(x, y, 5, 3, R.red[(x + y) % 4 ? 1 : 2]);
      c.ell(11.5, 12, 8, 8, '#fff3a3').poly([[2, 12], [7, 8], [5, 4], [11, 5], [13, 1], [15, 6], [20, 5], [18, 10], [22, 13], [17, 16], [17, 21], [12, 18], [6, 21], [7, 16]], '#fff3a3');
      return flask(c, 7, 6, R.teal);
    },
    // Science Fair Champion: a ribbon on a volcano model
    () => {
      const c = icon().rect(1, 19, 22, 4, R.wood).poly([[9, 8], [13, 8], [19, 19], [3, 19]], R.brown).rect(9, 7, 5, 2, '#d94a3a').line(11, 9, 9, 15, '#f0912f', 2).dots('#f0912f', [8, 4], [11, 3], [14, 5], [10, 5]);
      return star(c.poly([[16, 16], [19, 16], [19, 23], [17, 21]], R.blue[2]).poly([[20, 16], [23, 16], [22, 22], [20, 23]], R.blue[1]).ell(19, 13, 4.5, 4.5, R.blue), 19, 13, 3);
    },
    // Potato Institute: a domed observatory
    () => {
      const c = grass(icon(), 21);
      c.stamp(icon().ell(11.5, 10, 7, 7, R.teal).clip((_, y) => y < 10)).line(13, 6, 19, 1, R.steel[1], 3).rect(3, 10, 18, 11, R.white).rect(3, 10, 18, 1, '#a89c90').rect(10, 16, 4, 5, R.brown);
      for (const x of [5, 17]) c.rect(x, 13, 3, 4, '#539fdc').set(x, 13, '#9fd4f5');
      return spud(c, 11.5, 13, 2, 1.5);
    },
    // Tuber Theory: an open book with a formula and a potato
    () => {
      const c = book(icon(), 3, 9, R.teal);
      spud(c, 7.5, 14, 3, 2.3);
      text(c, 13, 12, '?', '#d94a3a');
      spud(c, 11.5, 4.5, 4, 3.3);
      return sparkle(sparkle(c, 4, 3, '#45b8a5'), 19, 4, '#45b8a5', true);
    },
    // Labageddon: a shattered flask and a green cloud
    () => {
      const c = boom(R.green);
      c.ell(11.5, 11.5, 6, 6, '#a4d65e').poly([[7, 14], [16, 14], [19, 22], [4, 22]], '#d5eef2').poly([[5, 18], [18, 18], [19, 22], [4, 22]], R.purple).line(11, 14, 9, 18, INK).line(9, 18, 12, 20, INK).rect(2, 22, 20, 1, '#8f9eab');
      return c.ell(11.5, 8, 4, 3.5, '#ffffff').rect(9, 10, 6, 3, '#ffffff').rect(9, 7, 2, 2, INK).rect(13, 7, 2, 2, INK).dots(INK, [11, 10], [12, 10], [10, 12], [13, 12]).dots('#d5eef2', [1, 10], [22, 8], [3, 4], [20, 18]);
    },
  ]),

  ...ten('rocket', null, [
    // Liftoff: a rocket leaving a cloud of smoke
    () => cloud(cloud(icon().stamp(rocket(R.white, R.red), 0, -3), 5, 20, 1.2), 18, 20, 1.2, R.white).rect(10, 18, 4, 4, '#fbce3c'),
    // Fleet of Fries: fry rockets
    () => {
      const c = night(211);
      for (const [x, y] of [[4, 8], [11, 2], [18, 8]]) fry(c, x, y, 9).dots('#d94a3a', [x - 1, y + 7], [x - 1, y + 8], [x + 2, y + 7], [x + 2, y + 8]).rect(x, y + 9, 2, 3, '#f0912f').set(x, y + 9, '#fff3a3');
      return c;
    },
    // Rocket Garage
    () => {
      const c = icon().poly([[11.5, 0], [23, 7], [0, 7]], R.red).rect(1, 7, 22, 16, R.steel).rect(4, 9, 16, 14, '#25222c');
      c.rect(4, 9, 16, 1, '#8f9eab').rect(4, 11, 16, 1, '#8f9eab');
      return dart(c, 9, 13, R.orange).rect(4, 21, 16, 2, '#fbce3c').dots(INK, [5, 21], [8, 21], [11, 21], [14, 21], [17, 21], [6, 22], [9, 22], [12, 22], [15, 22], [18, 22]);
    },
    // Space Program: a round mission patch
    () => {
      const c = icon().ell(11.5, 11.5, 11.5, 11.5, R.red[1]).ell(11.5, 11.5, 10, 10, '#292f63');
      c.line(3, 16, 19, 5, '#ffffff', 2).line(4, 17, 20, 6, '#539fdc');
      return dart(stars(c, 9, 221, (x, y) => (x - 11.5) ** 2 + (y - 11.5) ** 2 < 80), 9, 6, R.gold);
    },
    // Launch Window: a window with a rocket outside
    () => dart(night(231), 9, 7, R.red).rect(0, 0, 24, 2, R.wood).rect(0, 20, 24, 3, R.wood).rect(0, 0, 2, 23, R.wood).rect(22, 0, 2, 23, R.wood).poly([[2, 2], [7, 2], [4, 12], [2, 15]], R.pink).poly([[21, 2], [16, 2], [19, 12], [21, 15]], R.pink),
    // Escape Velocity: a speedometer at the limit
    () => {
      const c = icon().ell(11.5, 13, 11, 11, R.steel).ell(11.5, 13, 9, 9, '#25222c');
      for (let k = 0; k <= 8; k++) c.rect(Math.round(11 + Math.cos(Math.PI + k * 0.393) * 7), Math.round(13 + Math.sin(Math.PI + k * 0.393) * 7), 2, 2, k > 5 ? '#d94a3a' : k > 3 ? '#fbce3c' : '#6bb03f');
      return c.line(11, 13, 17, 9, '#f58a6c', 2).ell(11.5, 13.5, 1.5, 1.5, '#ffffff').rect(7, 17, 10, 3, '#8fe3cf').rect(0, 22, 24, 2, null);
    },
    // Mission to Mash: a map from a rocket to a bowl of mash
    () => {
      const c = icon().rect(0, 2, 24, 20, R.cream).rect(8, 2, 1, 20, R.cream[2]).rect(16, 2, 1, 20, R.cream[2]);
      dart(c, 2, 12, R.red);
      for (const [x, y] of [[8, 13], [10, 11], [12, 12], [14, 10]]) c.set(x, y, '#d94a3a').set(x + 1, y, '#d94a3a');
      return bowl(c.ell(18, 8, 3.5, 3, R.gold), 14, 8, 8, R.blue);
    },
    // Orbit Jam: satellites and rockets stuck in a queue
    () => {
      const c = night(241);
      c.stamp(icon().ell(11.5, 30, 16, 13, R.green));
      dart(c, 1, 4, R.red);
      dart(c, 7, 2, R.blue);
      dart(c, 13, 2, R.gold);
      dart(c, 19, 4, R.purple);
      return c.rect(10, 12, 4, 5, INK).set(11, 13, '#d94a3a').set(12, 13, '#d94a3a').dots('#646772', [11, 15], [12, 15]).rect(11, 17, 2, 3, '#5d6b7a').dots(null, [0, 23], [23, 23]);
    },
    // Rocket Empire: a crowned rocket
    () => crown(icon().stamp(rocket(R.gold, R.purple).clip((_, y) => y < 18), 0, 6), 6, 0).dots('#fbce3c', [2, 10], [21, 10], [3, 18], [20, 18]),
    // Rocketageddon: rockets crashing down
    () => {
      const c = backdrop(icon(), '#472873').rect(0, 19, 24, 4, '#25222c').rect(1, 23, 22, 1, '#25222c');
      c.stamp(icon().ell(12, 20, 9, 6, '#f0912f').ell(12, 20, 6, 4, '#fbce3c').clip((_, y) => y < 20));
      const down = (x: number, y: number, ramp: Ramp) => {
        const d = dart(icon(), 0, 0, ramp);
        for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) if (d.get(i, j)) c.set(x + i, y + 7 - j, d.get(i, j));
      };
      down(2, 2, R.red);
      down(10, 6, R.green);
      down(18, 1, R.blue);
      return c.dots('#fbce3c', [3, 14], [20, 13]);
    },
  ]),

  ...ten('galaxy', null, [
    // Galaxy Brain: a potato with a galaxy for a head
    () => {
      const c = spiral(icon().ell(11.5, 8, 8.5, 7.5, '#292f63'), 11.5, 8, 7, R.purple, 0.85);
      return face(spud(c, 11.5, 17.5, 6, 5.5), 12, 18).dots('#ffffff', [6, 4], [17, 11], [16, 4]);
    },
    // Star Gazer: a telescope
    () => {
      const c = night(251);
      c.line(10, 14, 6, 23, '#b97c45').line(11, 14, 11, 23, '#b97c45').line(12, 14, 16, 23, '#b97c45');
      c.poly([[4, 14], [6, 18], [20, 9], [17, 4]], R.gold).poly([[17, 3], [20, 1], [23, 8], [20, 10]], R.gold[2]).line(2, 16, 4, 18, '#25222c', 2);
      return sparkle(c, 5, 5, '#fff3a3', true);
    },
    // Milky Way Mash: a chocolate-bar-like wrapper of mash
    () => {
      const c = icon().poly([[0, 6], [3, 8], [3, 16], [0, 18]], R.purple[2]).poly([[23, 6], [20, 8], [20, 16], [23, 18]], R.purple[2]).rect(3, 6, 18, 12, R.purple);
      stars(c, 30, 261, (x, y) => x > 3 && x < 20 && y > 6 && y < 17);
      return c.ell(11.5, 12, 6.5, 3.5, '#fff8e2').ell(11.5, 12, 5, 2.4, R.peeled[1]).line(8, 12, 14, 11, '#b9944b');
    },
    // Starry Starch: a starry night painting
    () => {
      const c = icon().rect(0, 1, 24, 21, R.gold).rect(2, 3, 20, 17, '#3575b5');
      for (const [x, y, r] of [[7, 8, 3], [15, 6, 2], [19, 10, 1.6]]) c.ring(x, y, r, r, 1, '#9fd4f5').ell(x, y, r - 1.4, r - 1.4, '#fbce3c');
      c.line(3, 13, 9, 12, '#539fdc').line(9, 12, 14, 13, '#9fd4f5').line(14, 13, 21, 13, '#539fdc').stamp(icon().ell(8, 21, 8, 5, R.green).ell(18, 21, 6, 4, R.teal).clip((x, y) => y < 20 && x > 1 && x < 22));
      return c.poly([[5, 9], [7, 19], [4, 19]], '#191c42');
    },
    // Cosmic Landlord: a key with a planet
    () => {
      const c = planet(icon().ell(7, 8, 7, 7, R.gold).ell(7, 8, 5.2, 5.2, '#292f63'), 7, 8, 3.8, R.potato, '#8f6420');
      return c.line(12, 12, 21, 21, R.gold[1], 3).line(11, 14, 20, 23, R.gold[2]).line(20, 17, 22, 15, '#dc9a1f', 2).line(17, 14, 19, 12, '#dc9a1f', 2).dots('#9561d1', [18, 4], [20, 6], [4, 19]);
    },
    // Nebula Neighbour: two houses in pink clouds
    () => {
      const c = backdrop(icon(), '#472873').ell(6, 18, 7, 4, '#ee87a8').ell(18, 19, 7, 4, '#cb5b85').ell(12, 20, 6, 3, '#fcc3d3').rect(1, 23, 22, 1, '#472873');
      stars(c, 9, 271, (_, y) => y < 8);
      house(c, 2, 6, 8, 11, R.cream, R.teal);
      return house(c, 14, 8, 8, 10, R.white, R.gold).dots('#fbce3c', [4, 11], [16, 13]).dots(null, [0, 23], [23, 23]);
    },
    // Galactic Gardener: watering stars
    () => {
      const c = backdrop(icon(), '#292f63');
      c.rect(11, 3, 8, 7, R.teal).ring(19, 6, 3, 3, 1, '#45b8a5').line(10, 8, 5, 4, '#45b8a5', 2).rect(3, 3, 3, 2, '#8fe3cf').dots('#9fd4f5', [3, 7], [5, 8], [2, 10], [4, 12]);
      star(c.line(4, 22, 4, 17, '#6bb03f'), 4, 16, 3);
      star(c.line(12, 22, 12, 19, '#6bb03f'), 12, 17, 2.6, R.pink);
      return star(c.line(19, 22, 19, 18, '#6bb03f'), 19, 16, 3, R.gold).rect(1, 22, 22, 2, R.purple[1]);
    },
    // Constellation Collector: a potato made of star lines
    () => {
      const c = backdrop(icon(), '#191c42');
      const pts = [[8, 4], [15, 3], [20, 9], [18, 17], [11, 20], [4, 15], [4, 9]];
      pts.forEach(([x, y], i) => c.line(x, y, pts[(i + 1) % 7][0], pts[(i + 1) % 7][1], '#5c6bb0'));
      c.line(8, 4, 11, 11, '#3c4786').line(11, 11, 18, 17, '#3c4786');
      pts.forEach(([x, y]) => sparkle(c, x, y, '#9fd4f5'));
      return c.dots('#fff3a3', [11, 11], [22, 2], [2, 21]);
    },
    // Universe Owner: holding a galaxy in a hand
    () => {
      const c = spiral(icon(), 11.5, 7.5, 7.5, R.purple, 0.75);
      c.rect(8, 19, 8, 5, R.navy).poly([[2, 13], [5, 12], [8, 16], [15, 16], [18, 12], [21, 13], [16, 20], [7, 20]], R.skin).rect(8, 14, 2, 3, R.skin[1]).rect(13, 14, 2, 3, R.skin[1]);
      return c.dots('#fbce3c', [2, 3], [21, 2]);
    },
    // Galaxageddon: a galaxy being swallowed by darkness
    () => {
      const c = spiral(boom(R.purple), 11.5, 11.5, 11, R.pink, 0.95);
      return c.ell(11.5, 11.5, 5, 5, '#16141b').ring(11.5, 11.5, 5.5, 5.5, 1, '#f0912f').dots('#ffffff', [9, 10], [14, 13]);
    },
  ]),

  ...ten('timemachine', null, [
    // Time Traveller: a potato with goggles and a pocket watch
    () => {
      const c = spudman(icon(), 10, 12, 6.5);
      c.rect(4, 6, 12, 2, R.brown).ell(7, 8, 2.4, 2.4, R.gold).ell(13, 8, 2.4, 2.4, R.gold).ell(7, 8, 1.2, 1.2, '#8fe3cf').ell(13, 8, 1.2, 1.2, '#8fe3cf');
      return clock(c, 19.5, 19, 4, R.gold).line(17, 15, 14, 14, '#dc9a1f');
    },
    // Déjà Potato: the same potato twice
    () => {
      const c = face(spud(icon(), 7, 8, 6, 6.5, ['#f0ebe3', '#e3dcd2', '#d3cabf', '#a89c90']), 7, 7, 'wow', '#a89c90');
      return face(spud(c, 15, 15, 7, 7.5), 15, 14, 'wow');
    },
    // Potato O'Clock: a wall clock with a pendulum
    () => {
      const c = icon().poly([[11.5, 0], [19, 5], [4, 5]], R.brown).rect(4, 5, 16, 11, R.wood).rect(11, 16, 2, 5, '#dc9a1f').ell(11.5, 21, 2.2, 2.2, R.gold).ell(11.5, 10.5, 4.6, 4.6, '#fff8e2');
      return spud(c, 11.5, 10.5, 2.4, 2).dots(INK, [11, 6], [12, 6], [11, 15], [12, 15], [7, 10], [16, 10]).rect(6, 16, 1, 5, '#8f9eab').rect(17, 16, 1, 3, '#8f9eab').rect(5, 21, 3, 2, R.green[2]).rect(16, 19, 3, 2, R.green[2]);
    },
    // Tick Tock Potato: a ticking alarm clock
    () => {
      const c = icon().ell(6, 4, 3.5, 3, R.red).ell(17, 4, 3.5, 3, R.red).rect(11, 1, 2, 3, '#8f9eab').line(5, 20, 3, 23, '#5d6b7a', 2).line(17, 20, 19, 23, '#5d6b7a', 2);
      clock(c, 11.5, 13, 9, R.red);
      return c.line(1, 9, 0, 7, '#f0912f').line(22, 9, 23, 7, '#f0912f').line(0, 12, 0, 14, '#f0912f').line(23, 12, 23, 14, '#f0912f');
    },
    // Time Keeper: a potato guarding an hourglass
    () => face(spud(hourglass(icon(), 11, 2, 3), 5.5, 14, 5, 7), 6, 13).rect(1, 6, 10, 2, R.navy).rect(3, 3, 6, 3, R.navy).rect(5, 4, 2, 2, '#fbce3c').rect(0, 23, 24, 1, '#d3cabf'),
    // Century Potato: a 100-candle cake
    () => {
      const c = text(icon().rect(2, 13, 20, 9, R.pink).rect(2, 13, 20, 3, '#ffffff').rect(0, 22, 24, 1, '#8f9eab'), 6, 4, '100', '#539fdc');
      for (const x of [4, 8, 13, 17]) c.set(x, 16, '#ffffff').set(x + 1, 16, '#ffffff').set(x, 17, '#ffffff');
      for (const x of [7, 11, 15]) c.rect(x, 9, 1, 4, '#fbce3c').set(x, 2, '#f0912f').set(x, 1, '#fbce3c');
      return spud(c, 11.5, 19, 2.5, 1.6);
    },
    // Paradox Collector: an impossible triangle
    () => {
      const c = icon();
      const tri = (pts: [number, number][], col: string) => c.poly(pts, col);
      tri([[10, 1], [13, 1], [23, 19], [21, 22]], R.teal[1]);
      tri([[10, 1], [12, 5], [4, 19], [0, 19]], R.purple[1]);
      tri([[0, 19], [2, 22], [21, 22], [19, 19]], R.gold[1]);
      c.poly([[12, 5], [14, 9], [8, 19], [4, 19]], R.purple[0]).poly([[8, 19], [10, 15], [17, 15], [19, 19]], R.gold[0]).poly([[14, 9], [12, 11], [15, 15], [17, 15]], R.teal[0]);
      return spud(c, 11.5, 13.5, 2, 1.8);
    },
    // Timeline Tangle: a knot of coloured lines
    () => {
      const c = icon();
      [['#45b8a5', 0, 5, 1], ['#ee87a8', 2, 7, 1.3], ['#fbce3c', 4, 8, 0.8], ['#9561d1', 1, 4, 1.7]].forEach(([col, p, a, f]) => {
        for (let k = 0; k < 160; k++) {
          const t = k / 160;
          c.rect(Math.round(t * 22), Math.round(11 + Math.sin(t * 9 * (f as number) + (p as number)) * (a as number) * Math.sin(t * Math.PI) * 1.2), 2, 2, col as string);
        }
      });
      return clock(c, 11.5, 11.5, 4, R.brown);
    },
    // Potato of All Ages: seedling, young and old
    () => {
      const c = grass(icon(), 19);
      spud(c, 3.5, 17, 2, 1.8).line(3, 15, 3, 13, '#6bb03f').dots('#a4d65e', [2, 13], [4, 12]);
      face(spud(c, 10, 14.5, 3.6, 4.5), 10, 14);
      face(spud(c, 18.5, 11.5, 4.8, 7.5), 18, 10);
      return c.art(15, 14, `wwwwwww\n.wwwww.\n..www..`).dots('#ffffff', [16, 7], [17, 7], [20, 7], [19, 7]);
    },
    // Timegeddon: clocks exploding
    () => {
      const c = clock(boom(R.teal), 11.5, 11.5, 6.5, R.gold);
      c.line(11, 5, 13, 9, INK).line(13, 9, 10, 13, INK).line(10, 13, 13, 18, INK);
      return gear(gear(gear(c, 3, 3, 2.4, R.gold, null), 20, 4, 2.4, R.steel, null), 20, 20, 2.4, R.gold, null);
    },
  ]),

  ...ten('multiverse', null, [
    // Many Worlds: worlds nested like dolls
    () => {
      const c = icon();
      ([[11, R.purple], [8.5, R.blue], [6.2, R.teal], [4.2, R.gold]] as [number, Ramp][]).forEach(([r, ramp]) => c.ell(11.5, 11.5, r, r, ramp).ell(11.5, 11.5, r - 1, r - 1, ramp[3]));
      return spud(c, 11.5, 11.5, 2.6, 2.2);
    },
    // Parallel Potatoes: two rails of potatoes
    () => {
      const c = icon().line(7, 0, 1, 23, '#9561d1', 2).line(21, 0, 15, 23, '#45b8a5', 2);
      for (let k = 0; k < 3; k++) {
        spud(c, 10 - k * 1.8, 4 + k * 7.5, 2.8, 2.6);
        spud(c, 18 - k * 1.8 + 0.8, 4 + k * 7.5, 2.4, 2.6, k % 2 ? R.pink : R.teal);
      }
      return c;
    },
    // Mirror Mash: a bowl and its reflection
    () => {
      const top = bowl(icon().ell(11.5, 7, 7, 5, R.peeled), 3, 7, 18, R.blue).clip((_, y) => y < 12);
      const c = icon().rect(0, 12, 24, 12, '#c9ecf2').stamp(top);
      for (let y = 0; y < 12; y++) for (let x = 0; x < 24; x++) if (top.get(x, y)) c.set(x, 23 - y, top.get(x, y));
      c.tint(R.blue, R.blue);
      for (let x = 0; x < 24; x++) for (let y = 13; y < 24; y += 3) if (c.get(x, y)) c.set(x, y, '#9fd4f5');
      return c.rect(0, 12, 24, 1, '#3575b5').dots(null, [0, 23], [23, 23]);
    },
    // Rift Walker: a potato stepping out of a tear
    () => {
      const c = backdrop(icon(), '#191c42').poly([[14, 0], [17, 5], [23, 11], [17, 17], [15, 23], [12, 16], [7, 11], [12, 6]], '#9561d1').poly([[14, 3], [16, 7], [20, 11], [16, 16], [14, 20], [13, 15], [9, 11], [13, 7]], '#cda2f2');
      return spudman(c, 9, 11, 5, 'cool').dots('#8fe3cf', [3, 3], [20, 3], [21, 20]);
    },
    // Dimension Hoarder: portals stacked in a closet
    () => {
      const c = icon().rect(1, 0, 22, 23, R.brown).rect(3, 2, 18, 19, '#25222c').rect(3, 11, 18, 1, R.wood[1]);
      [[6, 6.5, R.purple], [12, 6.5, R.teal], [18, 6.5, R.pink], [6, 16.5, R.orange], [12, 16.5, R.blue], [18, 16.5, R.green]].forEach(([x, y, ramp]) => portal(c, x as number, y as number, 2.4, 3.8, ramp as Ramp));
      return c;
    },
    // Infinite Potatoes: smaller and smaller potatoes in a spiral
    () => {
      const c = icon();
      for (let k = 0; k < 15; k++) {
        const r = 10 - k * 0.65;
        const a = k * 0.75 + 0.6;
        spud(c, 11.5 + Math.cos(a) * r * 0.85, 11.5 + Math.sin(a) * r * 0.85, 3.6 - k * 0.2, 3 - k * 0.17);
      }
      return c;
    },
    // Potato Multiverse: a comic cover with a masked hero
    () => {
      const c = icon().rect(1, 0, 22, 24, '#fbce3c');
      for (let y = 1; y < 24; y += 3) for (let x = 2 + (y % 2); x < 22; x += 3) c.set(x, y, '#f0912f');
      c.poly([[5, 11], [18, 11], [22, 23], [1, 23]], R.red);
      spud(c, 11.5, 13, 6, 7.5);
      return c.rect(5, 9, 14, 4, R.navy).rect(8, 10, 2, 2, '#ffffff').rect(14, 10, 2, 2, '#ffffff').line(10, 16, 14, 16, INK).rect(1, 0, 22, 4, R.red[1]).rect(3, 1, 18, 2, '#ffffff');
    },
    // Multiverse Mogul: a top-hatted potato juggling worlds
    () => {
      const c = spudman(icon(), 11.5, 16, 4.5);
      c.rect(7, 10, 9, 1, INK).rect(9, 6, 5, 4, R.black).rect(9, 9, 5, 1, '#d94a3a');
      return planet(planet(planet(c, 3.5, 8, 3, R.teal, '#1d5f63'), 11.5, 2.5, 2.6, R.pink, '#963c67'), 20, 8, 3, R.purple, '#472873');
    },
    // All the Potatoes: a heap
    () => {
      const c = icon();
      const ramps = [R.potato, R.potato, R.gold, R.pink, R.teal, R.potato, R.purple, R.green];
      let n = 0;
      for (let j = 0; j < 4; j++) for (let i = 0; i <= j; i++) spud(c, 11.5 + (i - j / 2) * 6, 4 + j * 5.3, 3.4, 3, ramps[(n++ * 3) % 8]);
      return c;
    },
    // Multiversageddon: bubbles of worlds popping
    () => {
      const c = boom(R.pink);
      const burst = (x: number, y: number, r: number, ramp: Ramp) => c.ell(x, y, r, r, ramp).ell(x - 0.3, y - 0.3, r - 1.4, r - 1.4, ramp[0]);
      burst(6, 7, 4.5, R.purple);
      burst(17, 6, 3.6, R.teal);
      burst(17, 17, 4.5, R.blue);
      burst(6, 18, 3.4, R.green);
      return face(spud(c, 11.5, 12, 4, 4.5), 12, 12, 'sad').line(3, 4, 8, 9, '#ffffff').line(15, 14, 19, 19, '#ffffff');
    },
  ]),
};
