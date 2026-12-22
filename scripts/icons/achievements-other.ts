// Achievements that aren't about one building: clicks, potatoes, upgrades, shaving and ascension.

import type { Canvas } from './canvas.ts';
import { R, type Ramp } from './palette.ts';
import {
  arrowUp, backdrop, bolt, bowl, clock, cloud, coin, coins, crate, crown, curl, face, flag, gear, grass, halo, hand, heart,
  icon, medal, moon, night, peeler, plant, sack, soil, sparkle, spiral, spud, spudman, star,
  sun, text, trophy, wings,
} from './parts.ts';

const INK = '#37333f';

/** A stream of little potatoes falling between two heights. */
const rain = (c: Canvas, pts: [number, number][], r = 2) => {
  for (const [x, y] of pts) spud(c, x, y, r, r * 0.8);
  return c;
};

/** A partly peeled potato: skin only below a wavy edge. */
const half = (c: Canvas, x: number, y: number, rx: number, ry: number, edge: number) =>
  spud(c, x, y, rx, ry, R.peeled).stamp(spud(icon(), x, y, rx, ry).clip((px, py) => py > edge + Math.sin(px) * 1.2));

/** A flame standing on its base, w wide and h high, its tip at the top. */
const blaze = (c: Canvas, x: number, bottom: number, w: number, h: number, [out, mid, core]: [string, string, string]) => {
  for (const [k, col] of [[1, out], [0.66, mid], [0.36, core]] as [number, string][]) {
    const [ww, hh] = [w * k, h * k];
    for (let j = 0; j < hh; j++) {
      const up = j / hh; // 0 at the base
      const half = (ww / 2) * Math.sqrt(Math.max(0, 1 - up)) * (0.75 + 0.5 * Math.min(1, up * 4)) * (1 - up * 0.35);
      const sway = Math.sin(up * 5) * w * 0.07;
      for (let i = Math.ceil(-half); i <= half; i++) c.set(x + i + sway, bottom - j, col);
    }
  }
  return c;
};
const WARM: [string, string, string] = ['#d94a3a', '#f0912f', '#fff3a3'];
const COLD: [string, string, string] = ['#3575b5', '#539fdc', '#ffffff'];

/** Soft golden sky for the holy ones. */
const heaven = () => backdrop(icon(), '#9fd4f5').rect(0, 14, 24, 9, '#c9ecf2').rect(1, 23, 22, 1, '#c9ecf2');

export const otherAchievements: Record<string, () => Canvas> = {
  // ── Click speed ──
  // Snail Mash: a potato snail with a spiral shell
  speed1: () => {
    const c = icon().ell(12, 19.5, 10, 2.5, R.potato).ell(20, 14.5, 2.5, 5, R.potato).line(19, 10, 18, 6, R.brown[1]).line(21, 10, 23, 6, R.brown[1]).dots(INK, [18, 6], [23, 6], [21, 13]);
    c.ell(10, 12, 7.5, 7.5, R.orange).ring(10, 12, 5, 5, 1, R.orange[3]).ring(10, 12, 2, 2, 1, R.orange[3]);
    return grass(c, 22);
  },
  // Quick Fingers: a hand with speed lines
  speed2: () => hand(icon(), 11, 5, R.teal).rect(1, 6, 9, 1, '#45b8a5').rect(4, 10, 6, 1, '#8fe3cf').rect(0, 14, 9, 1, '#45b8a5').rect(3, 18, 8, 1, '#8fe3cf'),
  // Double Digits: 10 on a stopwatch
  speed3: () => text(clock(icon().rect(10, 0, 4, 3, R.steel).rect(18, 3, 3, 3, R.steel), 11.5, 13.5, 10, R.steel).ell(11.5, 13.5, 8, 8, '#fff8e2'), 8, 11, '10', '#d94a3a').rect(8, 18, 7, 1, '#f0912f'),
  // Runaway Potato: a potato legging it
  speed4: () => {
    const c = face(spud(icon(), 14, 10, 6.5, 7.5), 16, 9, 'happy');
    c.line(12, 17, 8, 21, R.brown[2], 2).line(16, 17, 20, 19, R.brown[2], 2).rect(5, 21, 4, 2, R.red).rect(20, 19, 4, 2, R.red);
    return c.rect(0, 6, 6, 1, '#8f9eab').rect(1, 11, 5, 1, '#c3ced6').rect(0, 16, 6, 1, '#8f9eab');
  },
  // Smoking Finger: smoke curling off a fingertip
  speed5: () => cloud(hand(icon(), 6, 9, R.purple).dots('#f0912f', [9, 9], [10, 9]).dots('#b4b6bd', [10, 7], [11, 6], [11, 7], [10, 6]), 13, 3.5, 0.8, ['#d3d5db', '#b4b6bd', '#888b95', '#646772']),
  // Sizzling: a potato in a pan over small flames
  speed6: () => {
    const c = icon();
    for (const x of [4, 9, 14]) blaze(c, x, 23, 5, 7, WARM);
    return face(spud(c.rect(1, 13, 16, 4, R.black).rect(17, 13, 7, 2, R.wood), 9, 9, 6, 5), 9, 9, 'wow').line(2, 5, 3, 2, '#b4b6bd').line(16, 5, 17, 2, '#b4b6bd');
  },
  // Too Hot to Handle: a burning potato
  speed7: () => face(spud(blaze(icon(), 11, 22, 21, 23, WARM), 11.5, 16, 6, 6), 12, 16, 'wow'),
  // Into the Red: a rev counter with its needle in the red
  speed8: () => {
    const c = icon().ell(11.5, 12, 11.5, 11.5, R.black).ell(11.5, 12, 9.5, 9.5, '#55505f');
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI * 0.85 + k * 0.36;
      c.rect(Math.round(11 + Math.cos(a) * 8), Math.round(11.5 + Math.sin(a) * 8), 2, 2, k > 8 ? '#d94a3a' : k > 5 ? '#fbce3c' : '#ffffff');
    }
    return text(c.line(11, 12, 18, 14, '#f58a6c', 2).ell(11.5, 12.5, 1.5, 1.5, '#ffffff'), 8, 17, '25', '#ffffff');
  },
  // Blue Flame: a gas burner's blue flame
  speed9: () => {
    const c = blaze(blaze(blaze(icon(), 5, 18, 8, 13, COLD), 18, 18, 8, 13, COLD), 11, 18, 11, 19, COLD);
    return c.rect(3, 19, 18, 3, R.steel).rect(6, 22, 12, 2, R.grey);
  },
  // Faster than Light: a potato comet among the stars
  speed10: () => {
    const c = night(7, '#191c42', 16);
    c.poly([[1, 23], [13, 5], [19, 11]], '#3575b5').poly([[3, 21], [14, 7], [17, 10]], '#9fd4f5').poly([[6, 18], [14, 8], [16, 10]], '#ffffff');
    return sparkle(face(spud(c, 16.5, 7.5, 5, 5), 17, 7), 4, 5, '#fff3a3', true);
  },
  // ── Clicks ──
  // Getting a hang of it: a potato hanging from a branch by one arm
  clicks2: () => {
    const c = icon().rect(0, 2, 24, 3, R.wood).ell(4, 1.5, 3, 1.5, R.green).ell(20, 5, 3, 1.5, R.green);
    c.line(11, 5, 11, 9, R.brown[2], 2).rect(10, 3, 4, 3, R.brown[2]);
    return face(spud(c, 11.5, 14, 5, 6), 12, 14, 'wow').line(9, 19, 8, 22, R.brown[2]).line(14, 19, 15, 22, R.brown[2]).line(16, 13, 19, 16, R.brown[2]);
  },
  // Thousand Taps: 1K under a finger
  clicks4: () => hand(text(icon(), 1, 2, '1K', '#d94a3a').rect(1, 8, 7, 1, '#f0912f'), 9, 7, R.red),
  // Click Machine: a mechanical finger on a spring
  clicks6: () => {
    const c = icon().rect(1, 1, 12, 8, R.steel).dots('#d94a3a', [3, 3], [3, 5]).dots('#6bb03f', [5, 3], [5, 5]).rect(8, 3, 3, 4, '#25222c');
    for (let y = 9; y < 15; y++) c.line(5 + (y % 2), y, 9 + (y % 2), y, y % 2 ? '#8f9eab' : '#5d6b7a');
    c.rect(5, 15, 6, 2, R.grey).rect(6, 17, 4, 4, R.skin);
    return spud(c, 12, 22, 8, 2.5).line(13, 16, 15, 14, '#f0912f').line(14, 18, 17, 18, '#f0912f');
  },
  // Ten Thousand Taps: 10K on a worn button
  clicks7: () => text(icon().ell(11.5, 15, 11, 7, R.red[3]).ell(11.5, 12, 11, 7.5, R.red).ell(11.5, 11.5, 8.5, 5.5, '#d94a3a'), 6, 9, '10K', '#ffffff'),
  // Tendon Trouble: a hand in a sling of ice
  clicks8: () => {
    const c = hand(icon(), 6, 1, R.white, ['#fcc3d3', '#f58a6c', '#d94a3a', '#ac2f30']);
    c.rect(5, 14, 14, 8, R.blue).rect(7, 16, 4, 4, '#c9ecf2').rect(12, 17, 4, 4, '#ffffff').rect(9, 13, 6, 2, '#234e85');
    return c.line(2, 4, 4, 6, '#d94a3a').line(1, 9, 4, 9, '#d94a3a').line(20, 3, 18, 5, '#d94a3a');
  },
  // Unstoppable Finger: a finger breaking through a board
  clicks9: () => {
    const c = icon().rect(0, 9, 24, 7, R.wood).rect(0, 12, 24, 1, R.wood[3]);
    c.poly([[6, 8], [9, 10], [12, 7], [15, 10], [18, 8], [16, 13], [18, 17], [12, 15], [6, 17], [8, 13]], '#472812');
    hand(c, 7, 2, R.navy);
    return c.dots('#d9a066', [4, 5], [19, 4], [2, 3], [21, 7], [6, 20], [20, 20]);
  },
  // Hundred Thousand Taps: a medal with a finger
  clicks10: () => {
    const c = medal(icon(), R.steel, R.green);
    return c.rect(11, 11, 2, 5, R.skin).rect(10, 15, 6, 4, R.skin).dots('#d69363', [13, 15], [13, 16], [15, 17]).rect(9, 16, 1, 2, '#ffdcb8');
  },
  // Click Legend: a trophy with a hand on top
  clicks11: () => {
    const c = trophy(icon(), 12, 4, R.gold);
    return c.rect(11, 0, 2, 4, R.skin).rect(9, 3, 6, 2, R.skin).rect(8, 20, 8, 2, '#fbce3c');
  },
  // The Finger of Destiny: a giant hand from the clouds
  clicks12: () => {
    const c = night(301, '#472873', 10).poly([[8, 10], [15, 10], [21, 23], [2, 23]], '#9561d1');
    c.rect(8, 4, 8, 6, R.skin).rect(10, 9, 3, 7, R.skin).rect(8, 8, 2, 3, R.skin[2]).rect(13, 8, 3, 3, R.skin[2]);
    cloud(c, 11.5, 3, 1.8);
    return spud(c, 11.5, 20, 3.5, 2.6);
  },

  // ── Earned by clicking ──
  // Handmade: a hand holding a potato
  handmade1: () => {
    const c = icon().rect(8, 19, 9, 5, R.blue).poly([[1, 12], [4, 11], [8, 15], [16, 15], [20, 11], [22, 12], [17, 20], [7, 20]], R.skin);
    return spud(c, 11.5, 9, 6, 5.5).rect(5, 12, 3, 2, R.skin[0]).rect(16, 12, 3, 2, R.skin[2]);
  },
  // Homegrown: a potato plant on a window sill
  handmade2: () => {
    const c = icon().rect(1, 0, 22, 18, R.wood).rect(3, 2, 18, 14, '#9fd4f5').rect(11, 2, 2, 14, R.wood[1]).rect(3, 8, 18, 1, R.wood[1]);
    plant(c, 12, 13);
    return c.rect(8, 13, 9, 2, R.red).poly([[9, 15], [15, 15], [14, 20], [10, 20]], R.red).rect(0, 20, 24, 3, R.wood);
  },
  // Hand Harvester: a hand pulling up a plant
  handmade3: () => {
    const c = soil(icon(), 17);
    c.line(12, 9, 12, 16, '#458a35', 2);
    rain(c, [[9, 16], [15, 17], [12, 20]], 2.6);
    plant(c, 12, 9);
    return c.rect(0, 8, 5, 6, R.red).rect(5, 9, 6, 5, R.skin).rect(10, 9, 5, 1, R.skin[2]).rect(10, 11, 5, 1, R.skin[2]).rect(10, 10, 5, 1, R.skin[1]).rect(10, 12, 4, 2, R.skin);
  },
  // Manual Labour: a shovel and work gloves
  handmade4: () => {
    const c = icon().line(19, 1, 10, 12, R.wood[1], 2).rect(17, 0, 6, 2, R.wood[3]).poly([[8, 10], [13, 14], [8, 22], [2, 22], [2, 16]], R.steel);
    c.rect(14, 14, 7, 7, R.gold).rect(14, 10, 2, 5, R.gold).rect(17, 9, 2, 6, R.gold).rect(20, 11, 2, 5, R.gold).rect(12, 15, 2, 3, R.gold).rect(14, 21, 7, 2, '#d94a3a');
    return c;
  },
  // Millionaire Finger: a finger with a diamond ring
  handmade5: () => {
    const c = hand(icon(), 5, 8, R.black);
    c.rect(7, 12, 4, 2, R.gold).poly([[6, 5], [11, 5], [13, 8], [8.5, 13], [4, 8]], ['#ffffff', '#9fe6fa', '#5cbfe0', '#2f8fb8']);
    return sparkle(text(c, 16, 2, '1M', '#458a35'), 2, 3, '#9fe6fa', true);
  },
  // Click Capitalist: a cursor with a monocle and coins
  handmade6: () => {
    const c = icon().art(2, 1, `kk\nkwk\nkwwk\nkwwwk\nkwwwwk\nkwwwwwk\nkwwwwwwk\nkwwwwwwwk\nkwwwwwwwwk\nkwwwwwkkkkk\nkwwkwwk\nkwk.kwwk\nkk..kwwk\n.....kk`, { k: INK });
    return coins(coins(c, 8, 22, 3), 16, 22, 6);
  },
  // Finger of Gold: turning a potato to gold by touching it
  handmade7: () => {
    const c = spud(icon(), 8, 15, 7.5, 6.5);
    c.stamp(spud(icon(), 8, 15, 7.5, 6.5, R.gold).clip((x, y) => x - y > -6));
    c.rect(19, 2, 5, 7, R.purple).rect(15, 3, 4, 5, R.skin).line(11, 8, 15, 5, R.skin[1], 2);
    return sparkle(sparkle(c, 5, 5, '#fbce3c', true), 19, 14, '#fbce3c');
  },
  // Billion-Click Baron: a hand holding a fan of notes
  handmade8: () => {
    const c = icon();
    for (const [x0, y0, x1, y1] of [[2, 4, 10, 15], [8, 0, 12, 14], [17, 1, 13, 14], [22, 6, 14, 16]]) c.line(x0, y0, x1, y1, '#458a35', 4).line(x0 + 1, y0 + 1, x1, y1, '#a4d65e', 2);
    return text(c.rect(8, 14, 9, 6, R.skin).rect(8, 16, 9, 1, R.skin[2]).rect(8, 18, 9, 1, R.skin[2]).rect(7, 20, 11, 3, R.black), 19, 17, 'B', '#458a35');
  },
  // Hands of Plenty: two hands full of potatoes
  handmade9: () => {
    const c = icon();
    for (const [x, y] of [[6, 7], [12, 4], [17, 7], [9, 10], [15, 11]]) spud(c, x, y, 3.2, 2.7);
    return c.poly([[0, 10], [3, 9], [7, 14], [12, 15], [11, 21], [4, 20]], R.skin).poly([[23, 10], [20, 9], [16, 14], [12, 15], [12, 21], [19, 20]], R.skin).rect(3, 20, 7, 4, R.green).rect(14, 20, 7, 4, R.green);
  },
  // Click Deity: a golden hand with rays and a halo
  handmade10: () => {
    const c = icon().ell(11.5, 12, 11.5, 11.5, '#6c41a5').ell(11.5, 12, 10, 10, '#9561d1');
    hand(c, 6, 8, R.white, R.gold);
    halo(c, 9.5, 4.5, 4.5, 1.8);
    return sparkle(sparkle(c, 18, 7, '#fff3a3'), 4, 14, '#fff3a3');
  },

  // ── Potatoes earned ──
  // A small potato drawer
  potato1: () => {
    const c = icon().rect(2, 1, 20, 22, R.wood).rect(4, 3, 16, 5, R.wood[2]).rect(11, 5, 2, 1, '#fbce3c').rect(4, 17, 16, 4, R.wood[2]).rect(11, 19, 2, 1, '#fbce3c').rect(3, 9, 18, 3, R.brown[3]);
    rain(c, [[7, 11], [12, 10], [17, 11]], 2.6);
    return c.rect(1, 12, 22, 5, R.wood).rect(11, 14, 2, 1, '#fbce3c');
  },
  // A small potato shop
  potato2: () => {
    const c = icon().rect(2, 8, 20, 15, R.cream).rect(4, 13, 9, 6, '#9fd4f5').rect(15, 13, 5, 10, R.green);
    for (let x = 1; x < 23; x++) c.rect(x, 6, 1, 4, Math.floor((x - 1) / 3) % 2 ? '#ffffff' : '#6bb03f');
    rain(c, [[6, 18], [10, 18]], 2);
    return spud(c.rect(5, 0, 14, 6, R.brown), 11.5, 2.5, 3, 1.8).set(16, 18, '#fbce3c');
  },
  // Potato Cellar: barrels underground
  potato4: () => {
    const c = backdrop(icon(), '#52301a').rect(0, 0, 24, 4, R.steel[3]);
    for (const x of [2, 13]) c.rect(x, 9, 9, 12, R.wood).rect(x, 11, 9, 1, '#5d6b7a').rect(x, 18, 9, 1, '#5d6b7a');
    rain(c, [[5, 8], [8, 8], [16, 8], [19, 8]], 2.2);
    return c.rect(11, 4, 2, 3, INK).ell(11.5, 7, 1.6, 1.6, '#fbce3c').rect(1, 21, 22, 2, R.soil);
  },
  // Potato Millionaire: cash and 1M
  potato5: () => {
    const c = icon();
    for (const [x, y] of [[1, 15], [12, 15], [6, 10]]) c.rect(x, y, 11, 6, R.green).rect(x + 4, y, 3, 6, '#eaffc9');
    return text(c.ell(11.5, 4.5, 8, 4.5, R.potato), 8, 2, '1M', '#643b1d').rect(0, 21, 24, 1, '#458a35');
  },
  // Potato Tycoon: a skyscraper with a potato on top
  potato7: () => {
    const c = backdrop(icon(), '#9fd4f5').rect(1, 12, 6, 11, '#8f9eab').rect(17, 10, 6, 13, '#8f9eab').rect(6, 8, 12, 15, R.navy);
    for (let y = 10; y < 20; y += 3) for (let x = 8; x < 17; x += 3) c.rect(x, y, 2, 2, (x + y) % 4 ? '#fbce3c' : '#9fd4f5');
    return spud(c, 11.5, 5, 5, 3.6).rect(11, 20, 2, 3, '#25222c');
  },
  // Potato Billionaire: a yacht
  potato8: () => {
    const c = sun(backdrop(icon(), '#9fd4f5'), 19, 4, 2).rect(0, 17, 24, 6, '#3575b5').rect(1, 23, 22, 1, '#3575b5');
    c.poly([[1, 12], [23, 12], [19, 18], [4, 18]], R.white).rect(6, 8, 11, 4, R.white).rect(8, 5, 7, 3, R.white).rect(7, 9, 9, 2, '#234e85').rect(2, 14, 19, 1, '#d94a3a');
    return spud(c, 11.5, 3.5, 2, 1.8).dots('#9fd4f5', [3, 20], [4, 20], [10, 21], [11, 21], [18, 20], [19, 20]);
  },
  // Potato Trillionaire: a swimming pool of coins
  potato11: () => {
    const c = icon().rect(0, 10, 24, 13, R.blue).rect(2, 12, 20, 9, R.gold[1]);
    for (let y = 12; y < 21; y += 2) for (let x = 2 + (y % 4 ? 2 : 0); x < 21; x += 4) c.rect(x, y, 2, 1, '#fff3a3').set(x + 1, y + 1, '#dc9a1f');
    c.rect(1, 4, 8, 2, R.white).rect(1, 6, 2, 5, '#8f9eab');
    return face(spud(c, 14, 11, 4.5, 4.5), 14, 10).line(10, 10, 8, 7, R.brown[2]).line(18, 10, 20, 7, R.brown[2]).stamp(icon().rect(10, 14, 9, 2, R.gold[1]).dots('#fff3a3', [11, 14], [15, 15]));
  },
  // Quadrillion Potatoes: a 1Q rocket-high stack
  potato14: () => {
    const c = night(311);
    for (let k = 0; k < 8; k++) spud(c, 7 + (k % 2), 21 - k * 2.7, 4.2, 2.2);
    return text(c, 14, 9, '1Q', '#fbce3c').rect(14, 15, 7, 1, '#f0912f').dots(null, [0, 23], [23, 23]);
  },
  // Quintillion Potatoes: a planet-sized pile with a moon
  potato17: () => {
    const c = moon(night(321, '#191c42'), 19, 5, 3);
    c.stamp(icon().ell(10, 24, 13, 13, R.potato));
    rain(c, [[5, 15], [11, 13], [16, 17], [8, 20], [14, 21], [3, 20]], 2.4);
    return text(c, 3, 2, '1QI', '#8fe3cf').dots(null, [0, 23], [23, 23]);
  },
  // Sextillion Potatoes: a whole sky of them
  potato20: () => {
    const c = spiral(backdrop(icon(), '#472873'), 11.5, 11.5, 11, R.pink, 0.95);
    return text(rain(c, [[4, 4], [19, 4], [20, 18], [3, 18], [11, 20], [12, 3]], 2.2).ell(11.5, 11.5, 5.5, 4.2, '#25222c'), 7, 9, 'SX', '#fbce3c').dots('#fff3a3', [15, 10], [15, 12], [14, 11], [16, 11]);
  },

  // ── Per second ──
  // One extra every second: +1 and a watch
  cps1: () => text(clock(icon(), 8.5, 14, 8, R.steel), 15, 2, '+1', '#458a35').rect(7, 4, 3, 2, '#5d6b7a'),
  // A hundred per second?!: a surprised potato with 100
  cps2: () => face(spud(text(text(icon(), 2, 1, '100', '#d94a3a'), 16, 1, '?!', '#f0912f'), 11.5, 15.5, 7.5, 7.5), 12, 15, 'wow'),
  // Potato Stream: a brook with potatoes
  cps4: () => {
    const c = backdrop(icon(), R.green[1]).poly([[14, 0], [19, 0], [12, 8], [18, 15], [12, 23], [3, 23], [9, 15], [5, 8]], '#539fdc').dots('#9fd4f5', [15, 3], [10, 7], [13, 13], [8, 19], [11, 10]);
    return rain(c, [[13, 5], [10, 12], [13, 17], [8, 21]], 2).dots('#a4d65e', [2, 4], [20, 8], [4, 14], [20, 19], [2, 20], [8, 2]);
  },
  // Potato River: a boat on a wide river
  cps5: () => {
    const c = backdrop(icon(), '#9fd4f5').poly([[0, 10], [5, 4], [10, 10]], R.green[2]).poly([[9, 10], [16, 2], [23, 10]], R.green[1]).rect(0, 10, 24, 13, '#3575b5').rect(1, 23, 22, 1, '#3575b5');
    rain(c, [[4, 13], [20, 13], [3, 20], [20, 21], [11, 22]], 2);
    return face(spud(c, 11.5, 12, 3, 3.4), 12, 12).poly([[4, 14], [19, 14], [16, 19], [7, 19]], R.wood).line(17, 9, 21, 18, '#643b1d');
  },
  // Potato Torrent: a waterfall of potatoes
  cps6: () => {
    const c = icon().rect(0, 0, 8, 22, R.grey).rect(16, 0, 8, 22, R.grey).rect(8, 0, 8, 20, '#539fdc').rect(9, 0, 1, 18, '#9fd4f5').rect(13, 0, 1, 18, '#9fd4f5').rect(0, 0, 7, 2, R.green).rect(17, 0, 7, 2, R.green);
    c.ell(11.5, 21, 11, 2.6, '#9fd4f5').ell(11.5, 20, 6, 1.6, '#ffffff');
    return rain(c, [[10, 3], [13, 8], [10, 13], [13, 17]], 2.2);
  },
  // Million a Second: 1M on a speedometer
  cps7: () => {
    const c = icon().ell(11.5, 12, 11.5, 11.5, R.red).ell(11.5, 12, 9.5, 9.5, '#fff8e2');
    for (let k = 0; k <= 6; k++) c.rect(Math.round(11 + Math.cos(Math.PI + k * 0.5236) * 8), Math.round(12 + Math.sin(Math.PI + k * 0.5236) * 8), 2, 2, k > 4 ? '#d94a3a' : INK);
    return text(c.line(11, 12, 17, 8, '#d94a3a', 2), 8, 15, '1M', INK);
  },
  // Potato Tsunami: a huge wave
  cps9: () => {
    const c = backdrop(icon(), '#ffc46b');
    c.art(1, 2, `......wwwwwww.........
      ....wwcccccccww.......
      ...wccbbbbbbbccww.....
      ..wcbbbbbbbbbbbccw....
      .wcbbbbbBBBBbbbbbcw...
      .wbbbbBBBBBBBwwbbbcw..
      wcbbbBBBBBw.w.w.wbcw..
      wbbbBBBBBw........wbw.
      cbbbBBBBw..........ww.
      cbbBBBBBw...........w.
      bbbBBBBBw.............
      bbBBBBBBw.............
      bbBBBBBBBw............
      bbBBBBBBBBw...........
      bBBBBBBBBBBww.........
      bBBBBBBBBBBBBwwwwwwwww
      BBBBBBBBBBBBBBcccccccc
      BBBBBBBBBBBBBBBBBBBBBB
      BBBBBBBBBBBBBBBBBBBBBB`);
    return rain(c, [[6, 8], [4, 15], [10, 20], [18, 20]], 2.1).rect(17, 14, 4, 3, R.red).poly([[16, 14], [21, 14], [18.5, 11]], R.brown);
  },
  // Billion a Second: 1B with a rocket trail
  cps10: () => {
    const c = backdrop(icon(), '#c96a1e').poly([[0, 23], [0, 15], [15, 4], [19, 8], [8, 23]], '#f0912f').poly([[1, 23], [1, 18], [15, 5], [18, 8], [5, 23]], '#fbce3c');
    return text(spud(c, 17.5, 6, 4.5, 3.8), 14, 15, '1B', '#ffffff');
  },
  // Trillion a Second: 1T, potatoes pouring from a pipe
  cps13: () => {
    const c = text(icon().rect(0, 2, 12, 7, R.teal).rect(11, 1, 4, 9, R.teal), 2, 3, '1T', '#ffffff');
    return rain(c, [[17, 6], [20, 9], [18, 12], [21, 15], [17, 16], [20, 20], [14, 20], [9, 21], [16, 21], [4, 21], [11, 18]], 2.6);
  },
  // The Big Mash: an explosion of mash
  cps15: () => {
    const c = star(icon(), 11.5, 12, 12.5, R.red[1]).ell(11.5, 12, 8, 8, R.peeled);
    c.line(19, 2, 13, 10, R.wood[1], 2).rect(6, 10, 12, 2, R.steel);
    for (let x = 7; x < 18; x += 2) c.rect(x, 12, 1, 4, '#8f9eab');
    return c.dots('#eed471', [1, 4], [3, 8], [22, 10], [20, 20], [2, 18], [8, 1]);
  },

  // ── In the bank ──
  // Pocket Potatoes: a jeans pocket
  held8: () => {
    const c = icon();
    rain(c, [[8, 5], [14, 4], [11, 7]], 3.2);
    c.poly([[2, 7], [21, 7], [21, 18], [11.5, 23], [2, 18]], R.blue);
    for (let x = 3; x < 21; x += 2) c.set(x, 9, '#fbce3c');
    for (let y = 10; y < 18; y += 2) c.dots('#fbce3c', [4, y], [19, y]);
    return c.line(7, 13, 11, 16, '#fbce3c').line(12, 16, 16, 13, '#fbce3c');
  },
  // Potato Safe
  held9: () => {
    const c = icon().rect(1, 2, 22, 19, R.grey).rect(3, 4, 18, 15, R.steel).rect(3, 21, 4, 2, INK).rect(17, 21, 4, 2, INK).ring(12, 11.5, 4.5, 4.5, 1, '#5d6b7a').ell(12, 11.5, 1.5, 1.5, R.gold);
    for (let k = 0; k < 8; k++) c.set(12 + Math.cos(k * 0.785) * 3.2, 11.5 + Math.sin(k * 0.785) * 3.2, INK);
    return c.rect(18, 9, 2, 5, R.gold).rect(2, 6, 1, 3, INK).rect(2, 14, 1, 3, INK);
  },
  // Potato Piggy Bank
  held2: () => {
    const c = icon().rect(6, 18, 3, 4, R.pink[2]).rect(15, 18, 3, 4, R.pink[2]).ell(11.5, 14, 9, 6.5, R.pink).ell(20.5, 14, 2, 2.5, R.pink).dots('#963c67', [21, 13], [21, 15]).set(17, 11, INK).poly([[13, 5], [17, 8], [13, 10]], R.pink[2]).line(2, 12, 0, 9, '#cb5b85');
    c.rect(7, 8, 6, 1, '#963c67');
    return spud(c, 9.5, 4, 3.4, 2.8).dots('#8f9eab', [5, 5], [14, 3]);
  },
  // Potato Vault: a round vault door
  held3: () => {
    const c = icon().rect(0, 0, 24, 23, R.grey[2]).ell(11.5, 11.5, 11, 11, R.steel).ell(11.5, 11.5, 8, 8, R.grey).ring(11.5, 11.5, 5, 5, 1, '#fbce3c');
    c.line(6, 11, 17, 11, '#fbce3c').line(11, 6, 11, 17, '#fbce3c');
    for (let k = 0; k < 8; k++) c.rect(Math.round(11 + Math.cos(k * 0.785 + 0.39) * 9.4), Math.round(11 + Math.sin(k * 0.785 + 0.39) * 9.4), 2, 2, '#5d6b7a');
    return spud(c, 11.5, 11.5, 2.8, 2.3);
  },
  // Potato Trust Fund: a sealed deed with a baby potato
  held10: () => {
    const c = icon().rect(1, 2, 17, 20, '#fff8e2').rect(17, 2, 1, 20, '#d3cabf').rect(1, 21, 17, 1, '#d3cabf').rect(3, 4, 13, 2, '#458a35');
    for (const y of [8, 10, 12]) c.rect(3, y, 11, 1, '#a89c90');
    c.line(3, 17, 6, 15, INK).line(6, 15, 8, 18, INK).line(8, 18, 11, 16, INK);
    return face(spud(c, 18, 16, 5, 5.5), 18, 16).rect(14, 9, 9, 2, R.blue).ell(18, 9, 3, 1.5, R.blue);
  },
  // Fort Potato
  held4: () => {
    const c = backdrop(icon(), '#9fd4f5').rect(3, 10, 18, 13, R.steel);
    for (const x of [1, 17]) c.rect(x, 6, 6, 17, R.steel).rect(x, 4, 2, 2, '#c3ced6').rect(x + 4, 4, 2, 2, '#8f9eab').rect(x + 2, 10, 2, 3, INK);
    for (let x = 8; x < 16; x += 3) c.rect(x, 8, 2, 2, '#c3ced6');
    return spud(flag(c.rect(9, 15, 6, 8, R.brown), 11, 8, 6, R.red, 5), 11.5, 12.5, 2.2, 1.6);
  },
  // Potato Treasury: a treasure chest
  held5: () => {
    const c = icon().stamp(icon().ell(11.5, 9, 10.5, 7.5, R.brown).clip((_, y) => y < 8)).rect(1, 7, 22, 2, R.gold[2]).rect(2, 8, 20, 4, R.brown[3]);
    for (const [x, y] of [[5, 11], [9, 10], [17, 10], [20, 11]]) c.ell(x, y, 2, 2, R.gold);
    spud(c, 13, 10, 3, 2.5);
    return c.rect(1, 12, 22, 11, R.brown).rect(1, 12, 22, 2, R.gold).rect(4, 12, 2, 11, R.gold[2]).rect(18, 12, 2, 11, R.gold[2]).rect(10, 13, 4, 5, R.gold).rect(11, 15, 2, 2, INK);
  },
  // Starch Reserve: silos of white powder behind a fence
  held6: () => {
    const c = icon();
    for (const x of [1, 9, 17]) c.stamp(icon().ell(x + 2.5, 5, 2.8, 3.5, R.steel).clip((_, y) => y < 5)).rect(x, 5, 6, 17, R.steel).rect(x + 2, 8, 2, 10, '#25222c').rect(x + 2, x === 9 ? 10 : 12, 2, x === 9 ? 8 : 6, '#ffffff');
    c.rect(0, 18, 24, 1, '#dc9a1f').rect(0, 21, 24, 1, '#dc9a1f');
    for (let x = 0; x < 24; x += 3) c.rect(x, 16, 1, 7, '#fbce3c');
    return c;
  },
  // Hoarder Supreme: a dragon's hoard of potatoes
  held7: () => {
    const c = icon();
    rain(c, [[4, 21], [9, 20], [14, 21], [19, 20], [7, 17], [16, 17], [12, 18]], 3);
    c.line(4, 17, 4, 8, '#458a35', 3).ell(8, 5, 5, 3.2, R.green).rect(11, 5, 4, 3, R.green[1]).dots('#d94a3a', [9, 4]).dots('#2c6130', [14, 5], [14, 7]).poly([[4, 2], [2, -1], [7, 2]], R.gold[1]).line(5, 15, 18, 13, '#6bb03f', 3).line(18, 13, 22, 8, '#458a35', 2).poly([[7, 14], [13, 5], [17, 12]], R.green[2]);
    return c.line(15, 7, 18, 6, '#f0912f').line(18, 6, 20, 7, '#fbce3c');
  },

  // ── Upgrades ──
  // First Upgrade: one green arrow
  ups1: () => text(arrowUp(icon(), 8, 2, 20), 16, 9, '1', '#458a35'),
  // Tinkerer: a screwdriver and a potato with bolts
  ups2: () => {
    const c = spud(icon(), 9, 14, 8, 7).ell(6, 12, 1.5, 1.5, R.steel).ell(12, 17, 1.5, 1.5, R.steel).set(6, 12, INK).set(12, 17, INK);
    return c.line(22, 1, 17, 6, '#d94a3a', 3).line(17, 8, 11, 12, '#c3ced6').line(17, 9, 12, 13, '#8f9eab');
  },
  // Upgrader: a spanner and a gear
  ups3: () => {
    const c = gear(icon(), 15, 15, 7.5, R.orange);
    return c.line(3, 3, 13, 13, R.steel[1], 3).line(4, 5, 13, 15, R.steel[3]).ell(4, 4, 3.8, 3.8, R.steel).rect(0, 0, 4, 4, null);
  },
  // Improver: an old potato turned into a better one
  ups4: () => {
    const c = face(spud(icon(), 4.5, 14, 4, 4.5, R.grey), 5, 14, 'sad');
    c.rect(9, 13, 4, 2, '#6bb03f').poly([[12, 10], [16, 14], [12, 17]], R.green[1]);
    return sparkle(face(spud(c, 19, 12, 4.2, 6.5, R.gold), 19, 12), 12, 5, '#fbce3c', true);
  },
  // Half Century of Upgrades: 50 on a shield
  ups5: () => text(icon().poly([[1, 2], [22, 2], [22, 12], [11.5, 23], [1, 12]], R.steel).poly([[3, 4], [20, 4], [20, 11], [11.5, 20], [3, 11]], R.teal), 8, 8, '50', '#ffffff'),
  // Gadget Fiend: a pocket knife with every tool
  ups6: () => {
    const c = icon().poly([[3, 1], [6, 2], [9, 14], [6, 14]], R.steel).poly([[11, 0], [14, 0], [13, 14], [11, 14]], R.steel).line(20, 2, 16, 13, '#c3ced6', 2).ring(20, 3, 2.5, 2.5, 1, '#8f9eab').rect(1, 13, 22, 8, R.red).ell(4, 17, 1.2, 1.2, R.steel).ell(19, 17, 1.2, 1.2, R.steel);
    return spud(c, 11.5, 17, 3, 2.2, R.peeled).line(2, 9, 5, 14, '#8f9eab', 2);
  },
  // Century of Upgrades: 100 over arrows
  ups7: () => text(arrowUp(arrowUp(arrowUp(icon(), 4, 9, 14, R.green), 19, 9, 14, R.green), 11, 8, 15, R.teal), 6, 1, '100', '#c96a1e'),
  // Upgrade Addict: a potato with swirling eyes hugging arrows
  ups8: () => {
    const c = spud(icon(), 11.5, 13, 8, 8.5).ring(8, 11, 2.5, 2.5, 1, '#9561d1').set(8, 11, '#9561d1').ring(15, 11, 2.5, 2.5, 1, '#9561d1').set(15, 11, '#9561d1').rect(9, 17, 6, 2, INK).rect(10, 17, 4, 1, '#ffffff');
    return arrowUp(arrowUp(c, 3, 13, 10), 20, 13, 10).line(9, 1, 11, 3, '#f0912f').line(14, 1, 12, 3, '#f0912f');
  },
  // Fully Loaded: a cart piled with tools
  ups9: () => {
    const c = icon();
    gear(c, 8, 6, 4, R.gold);
    bolt(c, 14, 0, R.blue);
    c.rect(17, 5, 5, 7, R.red).rect(18, 3, 3, 2, '#8f9eab');
    spud(c, 12, 10, 3, 2.4);
    c.poly([[2, 11], [22, 11], [19, 18], [5, 18]], R.steel).line(0, 8, 3, 11, '#5d6b7a', 2);
    for (let x = 6; x < 20; x += 3) c.rect(x, 12, 1, 6, '#5d6b7a');
    return c.ell(8, 21, 2, 2, R.black).ell(16, 21, 2, 2, R.black);
  },
  // Maxed Out: full bars and MAX
  ups10: () => {
    const c = text(icon(), 6, 1, 'MAX', '#d94a3a');
    for (let k = 0; k < 4; k++) c.rect(2 + k * 5, 18 - k * 3, 4, 5 + k * 3, [R.red, R.orange, R.gold, R.green][k]);
    return c.rect(0, 23, 24, 1, INK);
  },

  // ── Shaving ──
  // First Shave: a potato with foam and a small peeler
  shave1: () => {
    const c = spud(icon(), 9, 13, 8, 8.5);
    c.ell(6, 16, 3.5, 2.5, '#ffffff').ell(11, 18, 4, 2.5, '#f0ebe3').ell(8, 18, 3, 2, '#ffffff').dots(INK, [6, 10], [6, 11], [11, 10], [11, 11]);
    return c.line(22, 3, 17, 13, '#539fdc', 2).rect(13, 13, 6, 2, '#c3ced6').rect(13, 15, 6, 1, '#5d6b7a');
  },
  // Smooth Skin: a peeled potato with a feather
  shave2: () => {
    const c = face(spud(icon(), 9.5, 14, 8.5, 8, R.peeled), 9, 14);
    return c.poly([[22, 0], [23, 5], [17, 12], [14, 10], [16, 4]], R.white).line(21, 2, 12, 14, '#8f9eab').dots('#ee87a8', [4, 15], [14, 16]);
  },
  // Peel Practice: lots of peel on the floor
  shave3: () => curl(curl(curl(curl(half(icon(), 11.5, 7, 6.5, 6, 8), 0, 14), 8, 16, R.peeled), 16, 14), 0, 4),
  // Shave Pro: a barber's pole
  shave4: () => {
    const c = icon().rect(6, 4, 12, 16, '#ffffff');
    for (let y = 4; y < 20; y++) for (let x = 6; x < 18; x++) if ((x + y) % 9 < 3) c.set(x, y, '#d94a3a'); else if ((x + y) % 9 > 5) c.set(x, y, '#3575b5');
    return spud(c.rect(17, 4, 1, 16, '#8f9eab').rect(4, 2, 16, 3, R.steel).rect(4, 19, 16, 3, R.steel), 11.5, 1.5, 3, 1.8);
  },
  // Golden Touch: a golden peeler with peel
  shave5: () => sparkle(curl(icon().stamp(peeler(R.gold, R.gold), -3, 1), 15, 10, R.gold), 19, 4, '#fbce3c', true),
  // Shaving Fanatic: a potato with two peelers
  shave6: () => {
    const c = spudman(icon(), 11.5, 13, 5.5, 'angry');
    for (const x of [1, 18]) c.art(x, 4, `sssss\nddddd\nr...r\n.r.r.\n..r..\n..r..\n..r..\n..r..`);
    return c.rect(6, 7, 12, 2, '#d94a3a').rect(17, 8, 3, 1, '#d94a3a');
  },
  // Hundred Shaves: 100 in shaving foam
  shave7: () => {
    const c = cloud(icon(), 11.5, 10, 2.2);
    text(c, 6, 8, '100', '#3575b5');
    return bowl(c, 3, 16, 18, R.teal);
  },
  // Peel Master: a black belt
  shave8: () => {
    const c = spudman(icon(), 11.5, 11, 6.5, 'cool');
    return c.rect(5, 15, 13, 2, INK).rect(10, 14, 4, 4, '#55505f').line(10, 18, 8, 21, INK, 2).line(13, 18, 14, 21, INK, 2).rect(5, 5, 13, 2, '#d94a3a').line(18, 6, 22, 4, '#d94a3a').line(18, 6, 22, 8, '#d94a3a');
  },
  // Skinless Wonder: a peeled hero with a cape
  shave9: () => {
    const c = icon().poly([[6, 6], [17, 6], [22, 22], [1, 22]], R.red);
    spudman(c, 11.5, 12, 6, 'happy', R.peeled);
    return star(c, 11.5, 16, 2.6, R.blue[1]).line(5, 13, 3, 10, '#eed471').line(17, 13, 20, 9, '#eed471').rect(6, 8, 11, 1, '#d94a3a');
  },
  // The Great Shaver: a portrait in a golden frame
  shave10: () => {
    const c = icon().rect(0, 0, 24, 24, R.gold).rect(2, 2, 20, 20, R.gold[3]).rect(3, 3, 18, 18, R.teal[3]);
    face(half(c, 11.5, 13, 5.5, 6.5, 14), 12, 12);
    return crown(c, 6, 3).dots('#fff3a3', [1, 1], [22, 1], [1, 22], [22, 22]);
  },

  // ── Ascensions ──
  // Ascended: a potato floating up with wings
  asc1: () => {
    const c = wings(heaven(), 12, 6);
    spud(c, 11.5, 11, 4.5, 6);
    return cloud(face(c, 12, 10), 11.5, 21, 1.6).dots('#ffffff', [3, 3], [20, 2]);
  },
  // Twice Risen: two suns of potato rising
  asc2: () => {
    const c = backdrop(icon(), '#ffc46b');
    for (const [x, y, r] of [[7, 12, 5], [17, 8, 4.5]]) spud(c.ell(x, y, r + 1.5, r + 1.5, '#fff3a3'), x, y, r, r);
    c.rect(0, 16, 24, 7, '#c96a1e').rect(1, 23, 22, 1, '#c96a1e').rect(3, 18, 9, 1, '#fbce3c').rect(13, 18, 8, 1, '#fbce3c').rect(5, 20, 5, 1, '#fbce3c').rect(15, 20, 4, 1, '#fbce3c');
    return c;
  },
  // Third Time Lucky: a three-leaf clover with a potato
  asc3: () => {
    const c = icon().line(12, 13, 9, 23, '#2c6130', 2);
    for (const [x, y] of [[11.5, 5], [6, 13], [17, 13]]) c.ell(x - 2, y, 3, 3.2, R.green).ell(x + 2, y, 3, 3.2, R.green).ell(x, y + 1.5, 3, 2.8, R.green[1]);
    return spud(c, 11.5, 10.5, 2.8, 2.5);
  },
  // High Five: two hands meeting
  asc4: () => {
    const open = icon().art(0, 0, `..a.a.....\n..b.b.a...\n.ab.b.b...\n.bbab.b...\n.bbbbabaa.\n.bbbbbbbbb\n.bbbbbbbb.\n..bbbbbc..\n...bbbc...\n...ddd....\n...ddd....\n...ddd....`, { a: R.skin[0], b: R.skin[1], c: R.skin[2], d: '#539fdc' });
    const c = icon().stamp(open.flip(), -14, 8).stamp(open.tint(R.skin, R.potato).swap('#539fdc', '#d94a3a'), 13, 8);
    return text(star(c, 11.5, 7, 7), 10, 5, '5', '#ac2f30');
  },
  // Ten Lives: ten hearts
  asc5: () => {
    const c = text(icon(), 9, 1, '10', '#d94a3a');
    for (const [x, y] of [[0, 1], [17, 1], [0, 9], [8, 8], [17, 9], [4, 16], [13, 16]]) heart(c, x, y);
    return c;
  },
  // Fifteen Farewells: a waving potato on a departing cloud
  asc9: () => {
    const c = heaven();
    face(spud(c, 11.5, 11, 5, 6), 12, 11, 'sad').line(16, 10, 20, 5, R.brown[2]).rect(19, 2, 4, 3, '#ffffff').line(6, 11, 4, 14, R.brown[2]);
    return text(cloud(c, 11.5, 19, 2), 8, 18, '15', '#3575b5');
  },
  // Reincarnated Root: a new sprout from an old potato
  asc6: () => {
    const c = spud(soil(icon(), 16), 11.5, 16, 7.5, 4.5, R.brown);
    plant(c.line(12, 8, 12, 12, '#6bb03f'), 12, 9);
    return c.ring(11.5, 8, 10, 7.5, 1, '#8fe3cf').rect(0, 16, 4, 1, null).rect(1, 16, 3, 1, R.soil[0]).dots('#fbce3c', [3, 3], [20, 3], [19, 12], [4, 12]);
  },
  // Eternal Potato: a potato-shaped eternal flame
  asc7: () => {
    const c = icon().poly([[4, 16], [19, 16], [16, 20], [7, 20]], R.steel).rect(10, 20, 4, 2, R.steel[2]).rect(6, 22, 12, 2, R.steel);
    c.ell(11.5, 11, 6, 6, '#539fdc').poly([[12, 0], [16, 8], [7, 8]], '#539fdc').ell(11.5, 12, 4.5, 4.5, '#9fd4f5').poly([[12, 4], [14, 9], [9, 9]], '#9fd4f5').rect(4, 16, 16, 1, '#f4f7f9');
    return spud(c, 11.5, 12.5, 2.8, 2.6);
  },
  // Circle of Potato: potatoes in a ring from raw to peeled
  asc10: () => {
    const c = icon();
    for (let k = 0; k < 8; k++) {
      const [x, y] = [11.5 + Math.cos(k * 0.785 - 1.57) * 8.5, 11.5 + Math.sin(k * 0.785 - 1.57) * 8.5];
      if (k < 3) spud(c, x, y, 2.8, 2.5);
      else if (k < 6) half(c, x, y, 2.8, 2.5, y);
      else spud(c, x, y, 2.8, 2.5, R.peeled);
    }
    return sparkle(c, 12, 12, '#fbce3c', true);
  },
  // Hundred Lives: 100 on a tombstone with a fresh plant
  asc8: () => {
    const c = grass(icon(), 20).stamp(icon().ell(11.5, 9, 8.5, 8, R.steel).clip((_, y) => y < 9)).rect(3, 9, 18, 12, R.steel);
    c.rect(20, 9, 1, 12, '#5d6b7a');
    return plant(text(c, 6, 9, '100', INK).rect(8, 16, 8, 1, '#8f9eab'), 4, 21);
  },

  // ── Ascended potatoes ──
  // Holy Potato
  holy1: () => halo(face(spud(icon().ell(11.5, 13.5, 11, 10, '#fff3a3').ell(11.5, 13.5, 9, 8.5, '#fbce3c'), 11.5, 14, 6.5, 7), 12, 13), 11.5, 2.5, 5.5, 2),
  // Halo Harvest: five halos on a line
  holy2: () => {
    const c = icon();
    for (let k = 0; k < 5; k++) c.ring(11.5, 3 + k * 3.4, 9 - k * 1.1, 2.2, 1, k % 2 ? '#fbce3c' : '#dc9a1f');
    return crate(c, 5, 18, 14, 6);
  },
  // Sacred Sack
  holy3: () => {
    const c = sack(icon(), 5, 22, R.cream);
    c.rect(10, 13, 3, 7, '#dc9a1f').rect(8, 15, 7, 2, '#dc9a1f');
    return sparkle(sparkle(c, 2, 8, '#fbce3c', true), 21, 11, '#fbce3c', true);
  },
  // Blessed Bushel: a basket with a ribbon of light
  holy4: () => {
    const c = icon().poly([[7, 0], [16, 0], [22, 14], [1, 14]], '#fff3a3');
    rain(c, [[6, 12], [11, 10], [17, 12], [8, 8], [14, 7]], 3.1);
    c.poly([[1, 14], [22, 14], [19, 23], [4, 23]], R.wood).rect(0, 13, 24, 2, R.wood[0]).rect(0, 17, 24, 2, '#ffffff').rect(0, 19, 24, 1, '#d3cabf').clip((x, y) => y < 15 || (x >= 1 + (y - 14) * 0.33 && x <= 22 - (y - 14) * 0.33));
    return c;
  },
  // Heavenly Heap: a pile on a cloud
  holy5: () => {
    const c = heaven();
    rain(c, [[6, 14], [11.5, 14], [17, 14], [8.5, 9.5], [14.5, 9.5], [11.5, 5]], 3.2);
    return cloud(c, 11.5, 19, 2);
  },
  // Celestial Crop: plants on clouds at night
  holy6: () => {
    const c = night(341);
    for (const [x, y] of [[6, 9], [17, 13], [8, 20]]) cloud(plant(c, x, y), x, y + 2, 0.9);
    return c;
  },
  // Angelic Acre: a field with a harp
  holy7: () => {
    const c = grass(heaven(), 18);
    for (const x of [2, 20]) plant(c, x, 19);
    c.line(6, 3, 6, 19, '#dc9a1f', 2).line(6, 3, 17, 2, '#fbce3c', 2).line(17, 3, 17, 8, '#fbce3c', 2).line(17, 9, 8, 19, '#fbce3c', 2);
    for (const [x, h] of [[9, 11], [11, 9], [13, 7], [15, 5]]) c.rect(x, 5, 1, h, '#ffffff');
    return c.rect(5, 20, 8, 2, '#dc9a1f');
  },
  // Potato Nirvana: meditating on a lotus
  holy8: () => {
    const c = icon().ell(11.5, 10, 10, 10, '#cda2f2').ell(11.5, 10, 8, 8, '#fff3a3');
    face(spud(c, 11.5, 11, 5, 6.5), 12, 10, 'sleep').line(6, 13, 4, 17, R.brown[2]).line(17, 13, 19, 17, R.brown[2]);
    for (const [x, ramp] of [[3, R.pink], [20, R.pink], [7, R.pink], [16, R.pink], [11.5, R.pink]] as [number, Ramp][]) c.ell(x, 20, 2.8, 2.8, ramp);
    return c.rect(3, 22, 18, 2, '#458a35');
  },
  // Pearly Potato Gates
  holy9: () => {
    const c = heaven();
    for (const x of [1, 19]) c.rect(x, 5, 4, 17, R.white).ell(x + 1.5, 3.5, 2, 2, R.gold);
    for (let x = 6; x < 18; x += 2) c.rect(x, 7 + Math.abs(x - 11) * 0.4, 1, 15, '#dc9a1f');
    c.rect(5, 12, 14, 1, '#fbce3c').rect(5, 18, 14, 1, '#fbce3c');
    return cloud(cloud(spud(c, 11.5, 9, 3, 2.5), 5, 22, 1), 18, 22, 1);
  },
  // Potato Pantheon: a temple with three gods
  holy10: () => {
    const c = backdrop(icon(), '#472873').poly([[11.5, 1], [22, 7], [1, 7]], R.gold).rect(2, 7, 20, 2, R.gold[2]).rect(2, 9, 20, 11, '#292f63');
    for (const x of [2, 8, 14, 20]) c.rect(x, 9, 2, 11, R.white);
    ([[6, R.potato], [12, R.gold], [18, R.teal]] as [number, Ramp][]).forEach(([x, ramp]) => spud(c, x - 0.5, 16, 1.8, 3.2, ramp).rect(x - 2, 11, 3, 1, '#fbce3c'));
    return c.rect(1, 20, 22, 3, R.white).rect(2, 23, 20, 1, '#a89c90');
  },

  // ── Ascension shop ──
  // First Blessing: a candle
  bless1: () => {
    const c = icon().ell(11.5, 6, 7, 6, '#fff3a3').rect(9, 10, 6, 10, R.white).rect(9, 10, 2, 4, '#ffffff').ell(11.5, 21, 8, 2, R.gold).rect(11, 8, 1, 2, INK);
    return c.ell(11.5, 5.5, 2, 3, '#f0912f').ell(11.5, 6.5, 1, 1.6, '#fbce3c').ring(20, 20, 2, 2, 1, '#dc9a1f');
  },
  // Small Offering: a potato on an altar
  bless2: () => {
    const c = spud(icon(), 11.5, 8, 5, 4);
    c.rect(3, 12, 18, 3, R.steel).rect(5, 15, 14, 6, R.steel).rect(3, 21, 18, 2, R.steel).rect(10, 16, 4, 4, '#dc9a1f').dots('#b4b6bd', [5, 8], [4, 6], [5, 4], [4, 2], [18, 8], [19, 6], [18, 4], [19, 2]);
    return c.rect(4, 10, 2, 2, R.red).rect(18, 10, 2, 2, R.red);
  },
  // Regular Pilgrim: a potato with a staff and a backpack
  bless3: () => {
    const c = grass(icon(), 21).rect(1, 8, 6, 9, R.green).rect(1, 6, 6, 2, R.blue);
    spudman(c, 10.5, 12, 5.5);
    return c.ell(10.5, 5.5, 6.5, 1.2, R.brown[1]).ell(10.5, 4, 3.5, 2.5, R.brown).line(20, 5, 20, 21, '#965d31').ell(20, 4, 1.5, 1.5, R.gold).line(16, 13, 20, 12, R.brown[2]);
  },
  // Temple Garden: a pagoda with plants
  bless4: () => {
    const c = grass(icon(), 20);
    for (const [y, w] of [[2, 10], [8, 14], [14, 18]]) c.poly([[12 - w / 2 - 2, y + 4], [12 - w / 2 + 2, y], [11 + w / 2 - 2, y], [11 + w / 2 + 2, y + 4]], R.red).rect(12 - w / 2 + 2, y + 4, w - 4, 2, R.cream);
    c.rect(5, 18, 14, 3, R.cream).rect(10, 17, 4, 4, INK).rect(11, 0, 2, 2, '#fbce3c');
    return plant(plant(c, 3, 22), 20, 22);
  },
  // Choir of Potatoes
  bless5: () => {
    const c = icon();
    for (const [x, y] of [[4, 10], [11.5, 7], [19, 10]]) {
      spud(c, x, y, 3.4, 4);
      c.dots(INK, [x - 1, y - 1], [x + 1, y - 1]).rect(Math.round(x) - 1, y + 1, 2, 2, '#7a1f28').poly([[x - 3, y + 4], [x + 3, y + 4], [x + 4, 22], [x - 4, 22]], R.white).rect(Math.round(x) - 1, y + 5, 2, 2, '#d94a3a');
    }
    return c.dots(INK, [7, 1], [7, 2], [7, 3], [6, 3], [8, 1], [17, 0], [17, 1], [17, 2], [16, 2], [1, 3], [1, 4], [0, 4], [22, 3], [22, 4], [21, 4]).dots('#f0912f', [12, 1], [11, 1]);
  },
  // Stairway to Starch
  bless6: () => {
    const c = night(351, '#3c4786', 9).ell(20, 3, 5, 4, '#fff3a3');
    for (let k = 0; k < 7; k++) c.rect(k * 3, 20 - k * 2.7, 4, 3 + k * 0.4, R.white).rect(k * 3, Math.round(20 - k * 2.7), 4, 1, '#ffffff');
    return spud(c, 20, 4, 2.2, 2).dots(null, [0, 0], [23, 0], [0, 23], [23, 23]);
  },
  // Cloud Nine
  bless7: () => {
    const c = cloud(cloud(heaven(), 4, 4, 0.8), 20, 20, 0.8);
    return text(cloud(c, 11.5, 11, 2.1), 10, 10, '9', '#d94a3a').rect(9, 16, 5, 1, '#d94a3a');
  },
  // Saint Tuber: a stained-glass window
  bless8: () => {
    const c = icon().ell(11.5, 10, 9.5, 10, INK).rect(2, 10, 20, 13, INK).stamp(icon().ell(11.5, 10, 8.5, 9, '#539fdc').rect(3, 10, 18, 12, '#3575b5'));
    c.poly([[3, 14], [11, 10], [20, 14], [20, 21], [3, 21]], '#9561d1').poly([[8, 14], [15, 14], [18, 21], [5, 21]], '#d94a3a').ell(11.5, 9.5, 6, 6, '#fbce3c');
    c.line(11, 1, 11, 4, INK).line(3, 9, 6, 9, INK).line(17, 9, 20, 9, INK).line(3, 15, 7, 15, INK).line(16, 15, 20, 15, INK).line(11, 15, 11, 21, INK);
    return face(spud(c, 11.5, 10, 4, 5), 12, 10);
  },
  // Seventh Heaven: 7 above layers of cloud
  bless9: () => {
    const c = backdrop(icon(), '#9561d1');
    ['#ee87a8', '#f0912f', '#fbce3c', '#6bb03f', '#45b8a5', '#539fdc'].forEach((col, k) => c.ring(11.5, 20, 13 - k * 1.2, 17 - k * 1.2, 1.2, col));
    c.rect(0, 20, 24, 3, '#e9f3fa').rect(1, 23, 22, 1, '#e9f3fa');
    return text(cloud(cloud(c, 4, 19, 1), 19, 19, 1), 10, 13, '7', '#ffffff').dots(null, [0, 0], [23, 0]);
  },
  // Divine Dividend: winged coins
  bless10: () => {
    const c = wings(icon(), 12, 5);
    coin(c, 11.5, 10, 7);
    return coins(coins(coins(c, 1, 23, 2, 6), 9, 23, 3, 6), 17, 23, 2, 6);
  },
};
