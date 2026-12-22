// Upgrades for clicks, Peelers, Potato Patches, Potato Farms and Fry Factories.

import type { Canvas } from './canvas.ts';
import { R, type Ramp } from './palette.ts';
import {
  backdrop, bolt, cloud, crate, crown, curl, flag, flame, friesBox, fry, grass, hand, heart, icon, moon, night, peeler, plant,
  soil, sparkle, spud, spudman, star, stars, sun, text,
} from './parts.ts';

const INK = '#37333f';

/** Motion lines to the left of something. */
const speed = (c: Canvas, x: number, y: number, n = 3, col = '#8f9eab') => {
  for (let k = 0; k < n; k++) c.rect(x + (k % 2) * 2, y + k * 4, 5 - (k % 2) * 2, 1, col);
  return c;
};

/** A small peeler, 7 wide and 11 tall. */
const mini = (c: Canvas, x: number, y: number, ramp: Ramp = R.red) =>
  c.art(x, y, `asssssb\nadddddb\na.....b\na.....b\n.a...b.\n..abb..\n..abb..\n..abb..\n..abb..\n..abb..\n..bbb..`, { a: ramp[0], b: ramp[1], s: '#f4f7f9', d: '#8f9eab' });

export const earlyUpgrades: Record<string, () => Canvas> = {
  // ── Clicks ──
  // Fast Tapper: speed lines
  tapper2: () => hand(speed(speed(icon(), 0, 4), 1, 14, 2), 9, 5, R.green),
  // Turbo Peelers: a peeler with a flame
  cursorers: () => flame(icon().stamp(peeler(R.orange), 0, -3).rect(9, 17, 6, 1, R.grey), 12, 18, 6),
  // Really Fast Tapper: so fast there are three hands
  tapper3: () => {
    const c = hand(icon(), 0, 6, R.grey, ['#f4f7f9', '#e3dcd2', '#d3cabf', '#a89c90']);
    hand(c, 5, 6, R.grey, ['#ffe9d2', '#f5d2b3', '#e0b494', '#a86a45']);
    return hand(c, 11, 5, R.red);
  },
  // Brutal Tapper: a fist cracking a stone
  tapper4: () => {
    const c = icon();
    c.poly([[1, 14], [22, 14], [20, 22], [3, 22]], R.steel);
    c.line(11, 14, 8, 17, INK).line(8, 17, 11, 19, INK).line(11, 19, 9, 22, INK).line(12, 14, 16, 18, INK).line(16, 18, 15, 22, INK);
    c.rect(9, 0, 6, 4, R.red).rect(7, 4, 10, 8, R.skin).rect(7, 10, 10, 2, R.skin[2]);
    for (const x of [9, 12, 14]) c.rect(x, 8, 1, 4, R.skin[2]);
    return c.line(3, 11, 5, 13, '#f0912f').line(20, 11, 18, 13, '#f0912f').line(1, 8, 2, 9, '#fbce3c').line(22, 8, 21, 9, '#fbce3c');
  },
  // Peeler Party: party hat and confetti
  cursorers2: () => {
    const c = icon().stamp(peeler(R.pink), 0, 2);
    c.poly([[11.5, 0], [16, 6], [7, 6]], R.purple).dots('#fbce3c', [11, 0], [12, 0], [10, 4], [13, 3], [14, 5]);
    c.dots('#d94a3a', [2, 3], [21, 15], [4, 18]).dots('#539fdc', [20, 2], [2, 12], [18, 20]).dots('#6bb03f', [1, 7], [22, 9], [7, 21]);
    return c.dots('#fbce3c', [3, 22], [20, 18], [22, 5]);
  },
  // True Tapper: a finger on a bullseye
  tapper5: () => {
    const c = icon();
    [9, 7, 5, 3, 1].forEach((r, i) => c.ell(10, 9, r, r, i % 2 ? '#f0ebe3' : '#d94a3a'));
    return hand(c, 7, 10, R.navy);
  },
  // Peeler Parade: three marching under a flag
  cursorers3: () => {
    const c = flag(grass(icon(), 20), 11, 20, 18, R.purple, 10);
    mini(c, 0, 10, R.red);
    mini(c, 9, 10, R.blue);
    return mini(c, 17, 10, R.green);
  },
  // Larp Tapper: a finger in a wizard hat with a wooden sword
  tapper6: () => {
    const c = hand(icon(), 2, 9, R.purple);
    c.poly([[6, 0], [10, 9], [2, 9]], R.purple).rect(1, 9, 11, 1, R.purple[3]).dots('#fbce3c', [6, 4], [5, 7], [8, 7]);
    return c.line(20, 2, 20, 14, R.wood[0]).line(21, 2, 21, 14, R.wood[2]).rect(18, 14, 6, 2, R.wood[2]).rect(20, 16, 2, 4, R.brown);
  },
  // Double Tap: two fingers at once
  tapper7: () => {
    const c = icon().ring(5, 5, 4, 4, 1, '#f0912f').ring(18, 5, 4, 4, 1, '#f0912f');
    return c.stamp(hand(icon(), 1, 8, R.teal).flip(), -11).stamp(hand(icon(), 1, 8, R.teal), 12);
  },
  // Peeler Army: a peeler with a helmet and a shield
  cursorers4: () => {
    const c = icon().stamp(peeler(R.green), -2, 1);
    c.ell(9.5, 3.5, 7, 3.5, R.green).rect(1, 4, 17, 2, R.green[3]);
    c.poly([[13, 10], [23, 10], [23, 16], [18, 22], [13, 16]], R.steel).poly([[15, 12], [21, 12], [21, 16], [18, 19], [15, 16]], R.red);
    return star(c, 18, 14.5, 2.5);
  },
  // Finger Gym: a finger lifting a barbell
  tapper8: () => {
    const c = hand(icon(), 6, 7, R.red);
    c.rect(1, 5, 22, 2, R.steel).rect(2, 1, 3, 10, R.black).rect(19, 1, 3, 10, R.black).rect(5, 3, 1, 6, R.grey[0]).rect(18, 3, 1, 6, R.grey[0]);
    return c.dots('#539fdc', [3, 14], [4, 16], [20, 14]);
  },
  // Carpal Tunnel: a bandaged hand in front of a tunnel
  tapper9: () => {
    const c = icon();
    c.ell(16, 15, 7.5, 9, R.grey).ell(16, 16, 5, 7, '#25222c').rect(8, 22, 16, 2, R.grey[3]).rect(15, 18, 2, 4, '#fbce3c');
    hand(c, 0, 4, R.white);
    c.rect(3, 11, 9, 2, '#ffffff').rect(3, 14, 9, 2, '#f0ebe3').rect(3, 13, 9, 1, '#d3cabf');
    return c.dots('#d94a3a', [7, 11], [6, 12], [7, 12], [8, 12], [7, 13]);
  },
  // Peeler Empire: a crowned peeler between columns
  cursorers5: () => {
    const c = icon().stamp(peeler(R.purple, R.gold), 0, 5).clip((_, y) => y < 21);
    crown(c, 6, 0);
    c.rect(0, 9, 4, 12, R.white).rect(20, 9, 4, 12, R.white).rect(0, 8, 5, 2, R.cream[2]).rect(19, 8, 5, 2, R.cream[2]);
    return c.rect(2, 9, 1, 12, R.white[2]).rect(22, 9, 1, 12, R.white[2]).rect(0, 21, 24, 2, R.cream);
  },
  // Mouse Wizard: a computer mouse in a wizard hat
  tapper10: () => {
    const c = icon().line(12, 21, 18, 23, '#8f9eab').line(18, 23, 23, 19, '#8f9eab');
    c.ell(10, 15, 6, 7.5, R.white).line(10, 9, 10, 14, R.white[3]).line(4, 14, 16, 14, R.white[2]).rect(9, 11, 2, 2, R.steel[3]);
    c.poly([[12, 0], [15, 9], [5, 9]], R.navy).ell(10, 9, 8, 1.3, R.navy[2]).dots('#fbce3c', [11, 4], [9, 7], [12, 7]);
    return sparkle(sparkle(c, 20, 6, '#fbce3c', true), 2, 4, '#cda2f2');
  },
  // Click Storm: a finger and lightning under a storm cloud
  tapper11: () => {
    const c = bolt(bolt(icon(), 1, 9), 16, 10);
    cloud(c, 11.5, 5, 1.9, ['#b4b6bd', '#888b95', '#646772', '#43454f']);
    return hand(c, 7, 10, R.navy);
  },
  // The Golden Finger: a golden hand on a pedestal
  tapper12: () => {
    const c = hand(icon(), 6, 3, R.gold, R.gold);
    c.rect(7, 16, 11, 2, R.white).rect(8, 18, 9, 3, R.white[1]).rect(6, 21, 13, 2, R.white);
    return sparkle(sparkle(sparkle(c, 4, 5, '#fbce3c', true), 18, 4, '#fbce3c'), 20, 13, '#fbce3c');
  },
  // Thunder Thumbs: a thumb up with lightning
  tapper13: () => {
    const c = bolt(bolt(icon(), 0, 1), 17, 3);
    c.poly([[10, 2], [13, 1], [14, 9], [9, 11]], R.skin).rect(9, 9, 9, 10, R.skin).rect(4, 10, 5, 10, R.navy);
    for (const y of [11, 14, 17]) c.rect(13, y, 5, 1, R.skin[2]);
    return c.rect(11, 2, 2, 2, '#fff8e2');
  },
  // Ten Fingers at Once: two open hands
  tapper14: () => {
    const open = icon().art(
      0, 4,
      `....a.a...\n..a.ab.ab.\n..abab.ab.\n..ababaab.\na.ababbab.\nabbbbbbbb.\n.bbbbbbbbc\n..bbbbbbbc\n...bbbbbc.\n....bbbbc.\n....dddde.\n....dddde.`,
      { a: R.skin[0], b: R.skin[1], c: R.skin[2], d: '#d94a3a', e: '#ac2f30' },
    );
    const c = icon().stamp(open.flip(), -13, 3).stamp(open, 13, 3);
    for (const [x, y] of [[3, 3], [8, 2], [15, 2], [20, 3]]) c.line(x, y, x, y - 2, '#f0912f');
    return c;
  },
  // Touch of Creation: two fingertips and a spark between them
  tapper15: () => {
    const c = stars(backdrop(icon(), '#292f63'), 10, 5);
    const arm = icon().rect(0, 11, 6, 5, R.blue).rect(5, 11, 3, 4, R.skin).rect(7, 11, 3, 2, R.skin).rect(7, 14, 2, 2, R.skin[2]);
    c.stamp(arm, 0, 2).stamp(arm.flip().tint(R.blue, R.gold), 0, -2);
    return sparkle(c, 12, 12, '#fbce3c', true);
  },

  // ── Peelers ──
  // Matvey's Peeler: green camouflage
  cursorer2: () => peeler(R.green).dots('#2c6130', [10, 14], [11, 15], [12, 18], [13, 17], [10, 20], [5, 5], [18, 7], [17, 4], [6, 9]),
  // Anton's Peeler: racing stripes and speed lines
  cursorer3: () => speed(icon().stamp(peeler(R.orange), 3, 0).rect(14, 13, 1, 9, '#ffffff').rect(16, 13, 1, 9, '#ffffff'), 0, 13, 3, '#f0912f'),
  // Maxim's Peeler: extra wide
  cursorer4: () => {
    const c = icon().rect(1, 3, 22, 1, R.steel[0]).rect(1, 4, 22, 2, R.steel[1]).rect(1, 6, 22, 1, R.steel[3]);
    c.rect(0, 2, 2, 9, R.navy).rect(22, 2, 2, 9, R.navy).line(1, 10, 9, 13, R.navy[1], 2).line(21, 10, 13, 13, R.navy[2], 2);
    return c.rect(9, 12, 6, 11, R.navy).rect(10, 15, 4, 1, '#fbce3c').rect(10, 18, 4, 1, '#fbce3c');
  },
  // Dima's Peeler: steel, with a heart on the grip
  cursorer5: () => heart(peeler(R.steel, R.steel), 9, 14),
  // David's Peeler: purple, with stars
  cursorer6: () => star(star(peeler(R.purple), 12, 17, 3.5), 12, 9.5, 2.2, '#fbce3c'),
  // Ceramic Blade: white with a painted blue pattern
  click7: () => {
    const c = peeler(R.blue, ['#ffffff', '#ffffff', '#d3cabf', '#d3cabf']).dots('#3575b5', [8, 4], [10, 4], [12, 4], [14, 4], [9, 6], [11, 6], [13, 6], [15, 6]);
    return sparkle(c.rect(10, 14, 4, 1, '#ffffff').rect(10, 18, 4, 1, '#ffffff'), 21, 3, '#9fd4f5');
  },
  // Ergonomic Grip: a fat, bumpy handle
  click8: () => {
    const c = icon().stamp(peeler(R.grey), 0, -1);
    return c.ell(11.5, 14, 3.2, 2.5, R.teal).ell(11.5, 17.5, 3.2, 2.5, R.teal).ell(11.5, 21, 3, 2.2, R.teal);
  },
  // Double-edged Peeler: a blade at both ends
  click9: () => {
    const half = icon().rect(6, 1, 12, 1, R.steel[0]).rect(6, 2, 12, 2, R.steel[1]).rect(6, 4, 12, 1, R.steel[3]).rect(4, 0, 2, 7, R.red).rect(18, 0, 2, 7, R.red);
    half.line(5, 7, 10, 9, R.red[1], 2).line(17, 7, 12, 9, R.red[2], 2);
    const c = icon();
    for (let y = 0; y < 12; y++) for (let x = 0; x < 24; x++) if (half.get(x, y)) c.set(x, y, half.get(x, y)).set(x, 23 - y, half.get(x, y));
    return c.rect(10, 8, 4, 8, R.red).rect(10, 11, 4, 2, '#fbce3c');
  },
  // Laser Peeler: a red beam instead of a blade
  click10: () => {
    const c = peeler(R.grey).rect(7, 3, 10, 4, null);
    c.rect(7, 4, 10, 1, '#f58a6c').rect(7, 5, 10, 1, '#ffffff').rect(7, 6, 10, 1, '#f58a6c').dots('#d94a3a', [8, 2], [11, 1], [15, 2], [12, 8], [9, 9]);
    return c.rect(11, 15, 2, 2, '#d94a3a').rect(11, 18, 2, 1, '#6bb03f');
  },
  // Diamond Peeler
  click11: () => {
    const c = peeler(R.steel, ['#ffffff', '#b8f1ff', '#7fd3ee', '#3a9cc4']);
    c.poly([[8, 12], [15, 12], [18, 15], [11.5, 22], [5, 15]], ['#ffffff', '#9fe6fa', '#5cbfe0', '#2f8fb8']);
    return sparkle(c.line(5, 15, 18, 15, '#ffffff').line(9, 15, 11, 21, '#5cbfe0').line(14, 15, 12, 21, '#2f8fb8'), 20, 10, '#9fe6fa', true);
  },
  // Peeler of Legends: golden, stuck in a stone
  click12: () => {
    const c = icon();
    for (const [x, y] of [[1, 3], [22, 3], [1, 12], [22, 12]]) c.line(11, 8, x, y, '#dc9a1f');
    c.stamp(peeler(R.gold, R.steel).clip((_, y) => y < 18));
    return c.ell(11.5, 20, 10.5, 3.5, R.grey).rect(10, 16, 4, 2, R.gold[2]).dots('#646772', [5, 19], [16, 21], [18, 19]);
  },

  // ── Potato Patches ──
  // Rich Soil: a trowel in dark soil
  mine1: () => {
    const c = icon().ell(10, 20, 10, 5, R.soil).rect(0, 22, 24, 2, R.soil[2]).dots('#a4d65e', [5, 17], [13, 18]).dots('#d7b988', [8, 19], [3, 20], [15, 20]);
    return c.line(21, 1, 15, 7, R.red[1], 2).line(20, 1, 15, 6, R.red[0]).poly([[14, 7], [17, 10], [10, 17], [7, 14]], R.steel);
  },
  // Compost: a heap with peels, an apple core and flies
  mine3: () => {
    const c = crate(icon(), 2, 12, 20, 11);
    c.stamp(icon().ell(11.5, 12, 8, 6, R.soil).clip((_, y) => y < 12));
    curl(c, 6, 5);
    c.art(14, 5, `.g.\nrrr\n.w.\n.w.\nrrr`);
    return c.dots('#a4d65e', [5, 11], [12, 10]).dots('#5d6b7a', [3, 4], [12, 2], [20, 6]).dots('#c3ced6', [4, 3], [13, 1], [21, 5]);
  },
  // Sprinklers
  mine4: () => {
    const c = grass(icon(), 19);
    c.rect(11, 9, 2, 10, R.steel).rect(8, 8, 8, 2, R.steel).rect(9, 17, 6, 2, R.steel[3]);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 9; k++) c.set(11.5 + s * (4 + k), 7 - k * 0.9 + k * k * 0.13, '#539fdc').set(11.5 + s * (3 + k * 0.6), 5 - k * 0.6 + k * k * 0.17, '#9fd4f5');
    }
    return plant(plant(c, 3, 19), 20, 19);
  },
  // Greenhouse
  mine5: () => {
    const c = icon().poly([[12, 1], [22, 9], [22, 21], [1, 21], [1, 9], [11, 1]], '#c9ecf2');
    plant(plant(c, 5, 20), 18, 20);
    c.line(11, 1, 1, 9, '#ffffff').line(12, 1, 22, 9, '#8f9eab').rect(1, 9, 22, 1, '#ffffff').rect(1, 9, 1, 13, '#ffffff').rect(22, 9, 1, 13, '#8f9eab');
    c.rect(9, 12, 6, 9, '#8fe3cf').rect(9, 12, 6, 1, '#ffffff').rect(9, 12, 1, 9, '#ffffff').rect(14, 12, 1, 9, '#8f9eab').set(13, 17, INK);
    return c.rect(0, 21, 24, 2, R.soil);
  },
  // Golden Seeds: a torn packet spilling gold
  mine6: () => {
    const c = icon().rect(6, 2, 12, 14, R.green).rect(6, 2, 12, 2, '#fff8e2').rect(8, 6, 8, 6, '#fff8e2');
    spud(c, 11.5, 8.5, 3, 2);
    c.poly([[6, 14], [17, 14], [14, 18], [12, 16], [9, 18]], R.green[2]);
    for (const [x, y] of [[4, 20], [8, 21], [12, 20], [15, 22], [18, 19], [21, 21]]) c.ell(x, y, 1, 0.6, '#fbce3c').set(x - 1, y, '#fff3a3').set(x + 1, y, '#dc9a1f');
    return sparkle(c, 21, 14, '#fbce3c');
  },
  // Earthworm Union: a worm with a hard hat and a sign
  minesweeper7: () => {
    const c = soil(icon(), 16);
    c.line(6, 17, 6, 9, R.pink[1], 4).rect(9, 9, 1, 10, R.pink[2]).ell(8, 8, 4, 3.5, R.pink).dots(INK, [7, 8], [10, 8], [8, 10], [9, 10]).dots('#cb5b85', [6, 13], [7, 13], [8, 13], [6, 16], [7, 16], [8, 16]);
    c.ell(8, 4.5, 4.5, 2.5, R.gold).rect(3, 6, 11, 1, R.gold[2]);
    c.rect(18, 9, 2, 8, R.wood[2]).rect(14, 2, 10, 7, R.cream);
    return c.dots('#d94a3a', [16, 4], [17, 4], [18, 4], [16, 6], [17, 6], [18, 6], [19, 6], [20, 4], [21, 4]);
  },
  // Scarecrow
  minesweeper8: () => {
    const c = soil(icon(), 20);
    c.rect(11, 6, 2, 15, R.wood).rect(2, 11, 20, 2, R.wood);
    c.poly([[6, 10], [17, 10], [16, 18], [7, 18]], R.red).rect(3, 10, 4, 3, R.red).rect(17, 10, 4, 3, R.red[2]).rect(10, 14, 3, 3, '#3575b5');
    c.dots('#fbce3c', [1, 11], [1, 13], [2, 14], [22, 11], [22, 13], [21, 14], [8, 19], [11, 19], [15, 19]);
    spud(c, 11.5, 6.5, 3.5, 3.5);
    c.dots(INK, [10, 6], [13, 6], [10, 8], [11, 9], [12, 9], [13, 8]);
    return c.rect(6, 3, 12, 1, R.brown[3]).rect(8, 0, 8, 3, R.brown).rect(8, 2, 8, 1, '#d94a3a');
  },
  // Raised Beds
  minesweeper9: () => {
    const c = icon().rect(6, 5, 16, 3, R.soil[1]);
    for (const x of [9, 14, 19]) plant(c, x, 6);
    c.rect(5, 7, 18, 4, R.wood).rect(2, 15, 20, 3, R.soil[1]);
    for (const x of [5, 11, 18]) plant(c, x, 16);
    return c.rect(1, 17, 22, 6, R.wood).rect(1, 20, 22, 1, R.wood[3]).rect(3, 17, 2, 6, R.brown).rect(19, 17, 2, 6, R.brown);
  },
  // Moonlight Planting: a shovel under the moon
  minesweeper10: () => {
    const c = moon(night(3), 16, 6, 4.5);
    c.rect(0, 17, 24, 6, R.soil[2]).rect(1, 17, 22, 1, R.soil[0]).rect(1, 23, 22, 1, R.soil[3]);
    c.line(4, 8, 9, 16, R.wood[1]).line(5, 8, 10, 16, R.wood[2]).poly([[8, 15], [12, 14], [13, 19], [11, 21]], R.steel);
    return plant(c, 18, 17).set(18, 17, '#a4d65e');
  },
  // Enchanted Mulch: a glowing purple heap with mushrooms
  minesweeper11: () => {
    const c = icon().rect(6, 11, 2, 6, '#fff8e2').rect(14, 8, 2, 8, '#f7e5b8');
    c.stamp(icon().ell(6.5, 11, 4, 4, R.red).ell(14.5, 9, 5, 5, R.teal).clip((x, y) => y <= (x < 10 ? 10 : 8))).dots('#ffffff', [5, 9], [8, 9], [13, 6], [16, 6], [17, 8], [11, 8]);
    c.stamp(icon().ell(11.5, 22, 11, 7.5, R.purple).clip((_, y) => y < 23)).dots('#cda2f2', [5, 19], [10, 20], [16, 18], [19, 21], [13, 17]);
    return sparkle(sparkle(sparkle(c, 2, 5, '#cda2f2', true), 21, 4, '#fbce3c'), 8, 3, '#45b8a5');
  },
  // Eternal Garden: a plant under a glass dome
  minesweeper12: () => {
    const dome = (rx: number, ry: number, col: string) => icon().ell(11.5, 11, rx, ry, col).rect(11.5 - rx, 11, rx * 2 + 1, 9, col);
    const c = dome(9.5, 10.5, '#ffffff').stamp(dome(8.5, 9.5, '#c9ecf2'));
    c.rect(11, 8, 2, 10, '#458a35');
    for (const [x, y] of [[8, 8], [15, 9], [12, 5], [7, 13], [16, 14]]) c.ell(x, y, 2.4, 1.6, R.green);
    c.dots('#ee87a8', [8, 7], [15, 8], [12, 4], [11, 5], [13, 5]).dots('#fbce3c', [7, 12], [16, 13]).rect(3, 17, 18, 3, R.soil).line(5, 6, 4, 10, '#ffffff');
    return c.rect(1, 20, 22, 3, R.gold);
  },

  // ── Potato Farms ──
  // Bigger Fields: furrows stretching to the hills, with an arrow both ways
  tetris2: () => {
    const c = sun(backdrop(icon(), '#9fd4f5'), 19, 4, 2);
    c.ell(6, 12, 8, 4, R.green[2]).ell(17, 12, 8, 3, R.green[1]).rect(0, 12, 24, 11, R.soil[1]).rect(1, 23, 22, 1, R.soil[1]);
    for (const x of [-12, -4, 4, 12, 20, 28, 36]) c.line(11.5 + (x - 11.5) * 0.15, 12, x, 23, '#6bb03f');
    return c.art(3, 15, `..w............w..\n.ww............ww.\nwwwwwwwwwwwwwwwwww\n.ww............ww.\n..w............w..`);
  },
  // Crop Rotation: crops in a circle of arrows
  tetris3: () => {
    const c = icon().ring(11.5, 11.5, 11, 11, 2, R.green[1]);
    c.rect(9, 0, 4, 3, null).rect(11, 21, 4, 3, null).poly([[9, 0], [13, 2], [9, 5]], R.green[2]).poly([[14, 18], [10, 21], [14, 23]], R.green[2]);
    spud(c, 11.5, 7.5, 3, 2.3);
    c.poly([[5, 12], [9, 12], [7, 18]], R.orange).dots('#6bb03f', [6, 11], [7, 10], [8, 11]);
    return c.ell(16, 15, 2.5, 2.5, R.green).dots('#2c6130', [16, 14], [15, 16], [17, 16]);
  },
  // Irrigation: a channel between the rows
  tetris4: () => {
    const c = backdrop(icon(), R.soil[1]);
    for (let j = 0; j < 5; j++) for (const x of [1, 4, 18, 21]) c.dots('#6bb03f', [x, 4 + j * 4], [x + 1, 4 + j * 4]).dots('#a4d65e', [x, 3 + j * 4]).set(x + 1, 5 + j * 4, '#458a35');
    c.poly([[9, 0], [14, 0], [16, 23], [7, 23]], R.soil[3]).poly([[10, 0], [13, 0], [15, 23], [8, 23]], '#539fdc');
    c.dots('#9fd4f5', [11, 3], [12, 11], [10, 13], [13, 15], [9, 19], [12, 21]);
    return c.rect(8, 6, 8, 3, R.steel).rect(11, 3, 2, 3, R.red).rect(9, 2, 6, 1, '#d94a3a');
  },
  // Combine Harvester
  tetris5: () => {
    const c = icon().rect(0, 20, 24, 3, R.gold[2]);
    for (let x = 0; x < 7; x++) c.rect(x, 14 + (x % 2), 1, 7, R.gold[x % 3 ? 1 : 0]);
    c.rect(9, 6, 13, 11, R.green).rect(11, 2, 6, 6, '#9fd4f5').rect(10, 1, 8, 1, R.green[3]).line(12, 6, 15, 3, '#ffffff').rect(18, 3, 2, 3, R.grey).rect(10, 12, 11, 1, '#fbce3c');
    c.rect(6, 13, 3, 3, R.grey).ell(5, 17, 3, 3, R.red).dots('#7a1f28', [5, 14], [5, 20], [2, 17], [8, 17]).set(5, 17, '#fbce3c');
    return c.ell(12, 19, 3.6, 3.6, R.black).ell(12, 19, 1.4, 1.4, '#fbce3c').ell(20, 20, 2.4, 2.4, R.black).set(20, 20, '#fbce3c');
  },
  // Farmhands: a potato in a straw hat with a pitchfork
  tetris6: () => {
    const c = spudman(icon(), 10, 13, 6);
    c.ell(10, 6, 9, 1.5, R.gold[2]).ell(10, 4.5, 4.5, 3, R.gold).rect(6, 5, 9, 1, '#d94a3a');
    return c.rect(20, 8, 1, 15, R.wood[2]).art(18, 2, `s.s.s\ns.s.s\ns.s.s\nsssss\n..s..\n..s..`);
  },
  // Barn Cats
  tetris7: () => {
    const c = icon().rect(0, 20, 24, 3, R.wood);
    c.ell(13, 15, 5.5, 5, R.orange).line(18, 18, 21, 16, '#f0912f', 2).line(21, 16, 21, 9, '#f0912f', 2).rect(21, 8, 2, 2, '#fff8e2');
    c.ell(8, 10, 5, 4.5, R.orange).poly([[3, 3], [7, 6], [3, 9]], R.orange[1]).poly([[13, 3], [9, 6], [13, 9]], R.orange[2]).dots('#fcc3d3', [4, 5], [12, 5]);
    c.dots(INK, [6, 9], [6, 10], [10, 9], [10, 10]).set(8, 11, '#ee87a8').dots('#fff8e2', [7, 12], [9, 12], [8, 13]).dots('#c96a1e', [8, 6], [8, 7], [14, 11], [16, 13], [17, 15]);
    return c.rect(9, 18, 2, 2, '#fff8e2').rect(13, 18, 2, 2, '#fff8e2');
  },
  // Silo Tower
  tetris8: () => {
    const c = grass(icon(), 21);
    c.rect(5, 6, 9, 16, R.steel).stamp(icon().ell(9, 6, 4.5, 5, R.red).clip((_, y) => y < 6)).rect(5, 6, 9, 1, R.red[3]).rect(5, 11, 9, 1, R.steel[3]).rect(5, 16, 9, 1, R.steel[3]);
    c.rect(16, 12, 6, 10, R.steel).stamp(icon().ell(18.5, 12, 3, 3, R.red).clip((_, y) => y < 12)).rect(16, 12, 6, 1, R.red[3]).rect(16, 17, 6, 1, R.steel[3]);
    for (let y = 7; y < 21; y += 2) c.rect(7, y, 3, 1, '#5d6b7a');
    return c.rect(7, 7, 1, 14, '#5d6b7a').rect(9, 7, 1, 14, '#5d6b7a');
  },
  // Weather Vane: a rooster on an arrow
  tetris9: () => {
    const c = icon().poly([[12, 18], [22, 23], [2, 23]], R.red).rect(11, 11, 2, 8, R.steel[3]);
    c.rect(2, 13, 19, 1, R.gold[2]).poly([[20, 10], [23, 13], [20, 16]], R.gold[1]).poly([[1, 10], [4, 13], [1, 16]], R.gold[2]);
    c.poly([[8, 10], [3, 8], [2, 1], [5, 2], [9, 5]], R.gold[2]).line(4, 3, 6, 6, R.gold[1]).ell(11, 8, 4.5, 3.5, R.gold).rect(13, 2, 3, 6, R.gold);
    return c.dots('#f0912f', [17, 4], [16, 4]).dots('#d94a3a', [13, 1], [14, 0], [15, 1], [16, 6], [14, 1]).set(15, 3, INK);
  },
  // Drone Sprayers
  tetris10: () => {
    const c = icon();
    c.rect(1, 2, 8, 1, '#c3ced6').rect(15, 2, 8, 1, '#c3ced6').rect(4, 3, 2, 2, R.grey[2]).rect(18, 3, 2, 2, R.grey[2]).rect(2, 5, 20, 1, R.grey[2]);
    c.rect(8, 4, 8, 5, R.orange).rect(11, 6, 2, 2, '#25222c').rect(9, 9, 6, 2, R.blue);
    for (let y = 12; y < 19; y += 2) for (let x = 11 - (y - 10); x <= 13 + (y - 10); x += 3) c.set(x + (y % 4 ? 1 : 0), y, '#539fdc');
    soil(c, 21);
    return plant(plant(plant(c, 5, 21), 12, 21), 19, 21);
  },
  // Robot Farmhands
  tetris11: () => {
    const c = icon().rect(5, 4, 12, 8, R.steel).rect(7, 6, 8, 4, '#25222c').dots('#8fe3cf', [8, 7], [9, 7], [12, 7], [13, 7], [10, 9], [11, 9]);
    c.ell(11, 3.5, 8.5, 1.2, R.gold[2]).ell(11, 2, 4, 2, R.gold).rect(6, 12, 10, 7, R.blue).rect(8, 12, 1, 3, '#fbce3c').rect(13, 12, 1, 3, '#fbce3c').rect(6, 19, 3, 4, R.grey).rect(13, 19, 3, 4, R.grey);
    c.line(4, 13, 2, 17, '#8f9eab', 2).line(16, 13, 19, 14, '#8f9eab', 2);
    return c.rect(21, 6, 1, 17, R.wood[2]).rect(19, 5, 5, 2, R.steel).dots('#5d6b7a', [19, 7], [21, 7], [23, 7]);
  },
  // Infinite Acres: a field bent into an infinity sign
  tetris12: () => {
    const c = backdrop(icon(), '#9fd4f5');
    c.ring(6.5, 13, 6, 6.5, 3, R.green[2]).ring(16.5, 13, 6, 6.5, 3, R.green[2]);
    c.ring(6.5, 12, 6, 6.5, 3, R.soil[1]).ring(16.5, 12, 6, 6.5, 3, R.soil[1]);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const col = k % 2 ? '#a4d65e' : '#6bb03f';
      c.set(6.5 + Math.cos(a) * 4.7, 12 + Math.sin(a) * 5.2, col).set(16.5 + Math.cos(a) * 4.7, 12 + Math.sin(a) * 5.2, col);
    }
    return c.dots('#ffffff', [3, 2], [4, 2], [5, 2], [4, 1], [18, 2], [19, 2], [20, 2], [19, 1]);
  },

  // ── Fry Factories ──
  // Hotter Oil: a pan over a big flame
  faceit1: () => {
    const c = icon();
    for (const [x, h] of [[5, 7], [11, 9], [17, 7]]) c.ell(x, 23 - h / 2, 2.6, h / 2, '#d94a3a').ell(x, 24 - h / 2, 1.8, h / 2.6, '#f0912f').ell(x, 22, 1, 2, '#fbce3c');
    c.rect(1, 5, 19, 9, R.grey).rect(2, 5, 17, 3, R.gold[1]).rect(2, 5, 17, 1, R.gold[0]).rect(20, 6, 4, 2, R.black);
    return c.ell(6, 3, 1, 1, '#dc9a1f').ell(11, 2, 1.4, 1.4, '#fbce3c').ell(16, 4, 1, 1, '#dc9a1f').dots('#dc9a1f', [8, 6], [13, 7], [4, 7]);
  },
  // Crinkle Cutter: a wavy blade and zigzag fries
  faceit2: () => {
    const c = icon().rect(3, 1, 18, 4, R.red).rect(4, 5, 16, 4, R.steel);
    const wave = [0, 1, 2, 1];
    for (let x = 4; x < 20; x++) c.rect(x, 9, 1, wave[x % 4] + 1, '#8f9eab');
    for (const x of [3, 9, 15]) for (let y = 13; y < 23; y++) c.rect(x + wave[y % 4], y, 3, 1, '#fbce3c').set(x + wave[y % 4] + 2, y, '#dc9a1f').set(x + wave[y % 4], y, '#fff3a3');
    return c;
  },
  // Conveyor Belts: from potato to fries to box
  faceit3: () => {
    const c = spud(icon(), 4.5, 9, 3.5, 3);
    fry(fry(fry(c, 11, 6, 6), 13, 5, 7), 15, 6, 6);
    c.rect(19, 6, 5, 6, R.red).dots('#fbce3c', [19, 5], [20, 4], [20, 5], [21, 5], [22, 5], [22, 4], [23, 5]);
    c.rect(0, 12, 24, 3, R.black).rect(0, 18, 24, 2, R.black[2]);
    for (const x of [2, 9, 16, 22]) c.ell(x, 16, 2.4, 2.4, R.steel).set(x, 16, INK);
    for (let x = 1; x < 24; x += 4) c.rect(x, 13, 2, 1, '#888b95');
    return c.rect(3, 20, 2, 3, R.grey[2]).rect(19, 20, 2, 3, R.grey[2]);
  },
  // Double Fry: a fry basket, times two
  faceit5: () => {
    const c = icon();
    for (let i = 0; i < 6; i++) fry(c, 2 + i * 2, 3 + ((i * 3) % 4), 9);
    c.rect(1, 10, 14, 9, R.steel[1]);
    for (let x = 2; x < 15; x += 2) c.rect(x, 11, 1, 8, '#5d6b7a');
    for (let y = 12; y < 19; y += 2) c.rect(1, y, 14, 1, '#5d6b7a');
    c.rect(1, 10, 14, 1, '#f4f7f9').line(15, 11, 21, 7, '#8f9eab', 2).rect(20, 5, 4, 4, R.red);
    return text(c.ell(17.5, 18, 5.7, 5, R.red[1]), 14, 16, 'X2', '#ffffff');
  },
  // Curly Fries Line
  faceit6: () => {
    const c = icon();
    const swirl = (cx: number, cy: number, r: number) => {
      for (const pass of [0, 1]) {
        for (let k = 0; k < 120; k++) {
          const a = k * 0.13;
          const [x, y] = [Math.round(cx + Math.cos(a) * (0.6 + (k / 120) * r)), Math.round(cy + Math.sin(a) * (0.6 + (k / 120) * r))];
          if (pass) c.set(x, y, '#ffc46b');
          else c.rect(x, y, 2, 2, '#c96a1e');
        }
      }
    };
    swirl(5, 5, 5);
    swirl(17, 8, 5);
    swirl(7, 16, 6);
    return c.line(15, 18, 18, 20, '#f0912f', 2).line(18, 20, 21, 17, '#f0912f', 2).line(21, 17, 22, 18, '#ffc46b');
  },
  // Waffle Fries
  faceit7: () => {
    const c = icon();
    for (const [x, y] of [[8, 8], [15, 15]]) {
      c.ell(x, y, 6.8, 6.8, R.gold);
      for (const j of [-4, -1, 2]) for (const i of [-4, -1, 2]) if (!(i && j) || (i + j) % 8) c.rect(x + i, y + j, 2, 2, '#c96a1e').set(x + i, y + j, '#a56513');
    }
    return c;
  },
  // Ketchup Pipeline
  faceit8: () => {
    const c = icon();
    c.rect(2, 1, 6, 3, '#d3cabf').rect(1, 4, 8, 11, R.red).rect(2, 7, 6, 4, '#fff8e2').rect(3, 15, 4, 3, R.red[2]);
    c.rect(3, 17, 13, 4, R.steel).rect(14, 8, 4, 13, R.steel).rect(14, 8, 9, 4, R.steel).rect(12, 16, 2, 6, R.steel[3]).rect(17, 7, 2, 6, R.steel[3]);
    c.rect(20, 12, 3, 2, R.steel[3]).rect(21, 14, 1, 4, '#d94a3a').ell(21, 20, 1.6, 2, R.red);
    return c.rect(4, 8, 2, 2, '#d94a3a');
  },
  // Night Shift: the factory under the moon, windows lit
  faceit9: () => {
    const c = moon(night(8), 18, 5, 3.5);
    c.rect(4, 7, 3, 7, R.grey[2]).rect(9, 9, 3, 5, R.grey[2]).ell(6, 5, 2, 1.2, '#5c6bb0').ell(9, 3, 1.6, 1, '#5c6bb0');
    c.rect(1, 13, 22, 10, '#646772').rect(1, 13, 22, 1, '#888b95').rect(2, 23, 20, 1, '#43454f');
    for (const x of [3, 8, 13, 18]) c.rect(x, 16, 3, 3, '#fbce3c').rect(x, 16, 1, 3, '#fff3a3');
    return c.rect(10, 20, 4, 4, '#25222c');
  },
  // Golden Fryer
  faceit10: () => {
    const c = icon().rect(4, 22, 3, 1, INK).rect(17, 22, 3, 1, INK);
    for (const [x, y] of [[7, 3], [9, 2], [11, 3], [13, 2], [15, 4]]) fry(c, x, y, 8, 2, R.orange);
    c.rect(3, 8, 18, 14, R.gold).rect(5, 10, 14, 3, R.gold[3]).ell(7, 17.5, 1.5, 1.5, R.red).ell(12, 17.5, 1.5, 1.5, R.green).rect(15, 16, 4, 4, '#fff8e2').line(16, 19, 18, 17, '#d94a3a');
    return sparkle(sparkle(c, 3, 4, '#fbce3c', true), 21, 4, '#fbce3c');
  },
  // Fry Robots: a robot arm holding a fry box
  faceit11: () => {
    const c = icon();
    c.rect(1, 20, 10, 3, R.grey).rect(3, 16, 6, 4, R.orange).line(5, 15, 4, 7, '#f0912f', 3).line(6, 5, 14, 2, '#f0912f', 3).ell(5.5, 16, 2, 2, R.steel).ell(5, 6, 2.4, 2.4, R.steel).ell(16, 3.5, 2, 2, R.steel);
    friesBox(c, 11, 7, R.blue);
    return c.rect(10, 5, 1, 7, '#5d6b7a').rect(23, 5, 1, 7, '#5d6b7a').rect(10, 5, 14, 1, '#5d6b7a');
  },
  // The Eternal Fryer: a fryer inside a ring of fire, with an infinity sign
  faceit12: () => {
    const c = icon().ring(11.5, 12, 11, 11, 2, R.orange);
    for (let k = 0; k < 10; k++) c.ell(11.5 + Math.cos(k * 0.63) * 10.8, 12 + Math.sin(k * 0.63) * 10.8, 1, 1, k % 2 ? '#d94a3a' : '#fbce3c');
    for (const [x, y] of [[7, 5], [9, 4], [11, 6], [13, 4], [15, 5]]) fry(c, x, y, 7);
    c.rect(5, 10, 14, 10, R.steel).rect(5, 10, 14, 1, R.steel[3]);
    return c.ring(9.5, 15.5, 2.5, 2, 1, '#d94a3a').ring(14, 15.5, 2.5, 2, 1, '#d94a3a');
  },
};
