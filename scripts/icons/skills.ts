// The pictures in the two skill trees. The four skills from the old ascension shop keep
// theirs (upgrades-shared.ts).

import type { Canvas } from './canvas.ts';
import { R, type Ramp } from './palette.ts';
import {
  arrowUp, backdrop, bolt, book, bowl, clock, cloud, coin, coins, crate, crown, curl, flag, flame, halo, hand,
  heart, hourglass, house, icon, moon, night, peeler, planet, plant, portal, rocket, sack, spud,
  sparkle, spudman, star, stars, sun, text, wings,
} from './parts.ts';

const INK = '#37333f';

/** A price tag with a hole, pointing up left. */
const tag = (c: Canvas, ramp: Ramp) => c.poly([[2, 8], [8, 2], [13, 2], [22, 12], [12, 22], [2, 13]], ramp).ell(7, 7, 1.5, 1.5, INK);
/** Wavy lines of warmth above y. */
const warmth = (c: Canvas, y: number, ...xs: number[]) => {
  for (const x of xs) c.dots('#f0912f', [x, y], [x + 1, y - 1], [x + 1, y - 2], [x, y - 3], [x, y - 4]).dots('#d94a3a', [x + 1, y], [x, y - 1]);
  return c;
};
/** A wall of bricks. */
const bricks = (c: Canvas, x: number, y: number, w: number, rows: number, ramp: Ramp = R.red) => {
  for (let r = 0; r < rows; r++) {
    c.rect(x, y + r * 4, w, 4, '#d3cabf');
    for (let k = -1; k < w / 6; k++) {
      const from = Math.max(x, x + k * 6 + (r % 2 ? 3 : 0));
      const to = Math.min(x + w, x + k * 6 + (r % 2 ? 3 : 0) + 5);
      if (to > from) c.rect(from, y + r * 4, to - from, 3, ramp);
    }
  }
  return c;
};
/** Rings spreading from a point. */
const ripples = (c: Canvas, x: number, y: number, col: Ramp, ...radii: number[]) => {
  radii.forEach((r, i) => c.ring(x, y, r, r, 1, col[Math.min(i + 1, 3)]));
  return c;
};
/** A robot's head, 12 wide. */
const robot = (c: Canvas, x: number, y: number, ramp: Ramp = R.steel) =>
  c.rect(x + 5, y, 2, 3, ramp[2]).ell(x + 5.5, y, 1.5, 1.5, R.red).rect(x, y + 3, 12, 10, ramp).rect(x + 2, y + 5, 3, 3, '#9fd4f5').rect(x + 7, y + 5, 3, 3, '#9fd4f5')
    .dots(INK, [x + 3, y + 6], [x + 8, y + 6]).rect(x + 3, y + 10, 6, 1, INK);

export const skillIcons: Record<string, () => Canvas> = {
  // ── Money ──
  'pocket-change': () => coin(coin(coin(icon(), 7, 15, 5, R.orange), 16, 17, 5), 13, 7, 5, R.steel),
  'piggy-bank': () =>
    icon().ell(12, 12, 9, 7, R.pink).rect(5, 17, 3, 5, R.pink).rect(15, 17, 3, 5, R.pink).rect(0, 11, 4, 5, R.pink[2]).dots(INK, [1, 13], [2, 13], [5, 9])
      .poly([[5, 3], [9, 5], [6, 8]], R.pink[2]).rect(10, 5, 6, 1, INK).dots(R.pink[2], [21, 9], [22, 8], [22, 10]).ell(13, 1.5, 2, 2, R.gold),
  'spare-spuds': () => spud(spud(bowl(spud(spud(icon(), 7, 8, 4, 3), 16, 8, 4.5, 3.5), 2, 12, 20, R.teal), 12, 6, 4, 3), 12, 10, 4, 2).stamp(bowl(icon(), 2, 12, 20, R.teal)),
  'market-day': () => {
    const c = crate(icon(), 2, 14, 20, 9);
    for (let k = 0; k < 5; k++) c.rect(2 + k * 4, 1, 4, 6, k % 2 ? R.white[0] : R.red[1]).ell(3.5 + k * 4, 7, 1.5, 1.5, k % 2 ? R.white[1] : R.red[2]);
    c.rect(2, 8, 1, 6, R.brown[2]).rect(21, 8, 1, 6, R.brown[2]);
    return spud(spud(spud(c, 6, 13, 3, 2.2), 12, 12.5, 3, 2.5), 18, 13, 3, 2.2);
  },
  'compound-starch': () => arrowUp(coins(coins(coins(icon(), 1, 22, 2, 6), 8, 22, 4, 6), 15, 22, 7, 7), 5, 2, 10),
  'golden-ledger': () => coin(book(icon(), 3, 7, R.gold), 12, 5, 4.5),
  'spud-exchange': () => {
    const c = spud(coin(icon(), 17, 17, 5.5), 6.5, 6.5, 6, 5);
    c.line(14, 4, 20, 4, '#6bb03f', 2).poly([[17, 7], [23, 7], [20, 11]], R.green[1]);
    return c.line(3, 19, 9, 19, '#6bb03f', 2).poly([[1, 16], [7, 16], [4, 12]], R.green[1]);
  },
  'potato-mint': () => {
    const c = icon().rect(0, 9, 24, 14, R.white).poly([[0, 8], [12, 1], [23, 8]], R.white);
    for (const x of [2, 7, 15, 20]) c.rect(x, 10, 3, 10, R.white[2]).rect(x, 10, 1, 10, R.white[0]);
    return coin(c.rect(0, 20, 24, 3, R.grey), 11.5, 13, 6);
  },

  // ── Clicks ──
  'warm-fingers': () => warmth(hand(icon(), 6, 9, R.red), 8, 3, 15, 19),
  'steady-wrist': () => hand(icon(), 6, 1, R.green).rect(8, 16, 9, 7, R.white).rect(8, 18, 9, 1, R.white[3]).rect(8, 21, 9, 1, R.white[3]),
  'quick-tap': () => {
    const c = hand(icon(), 9, 9, R.orange);
    for (const [x, y, w] of [[1, 11, 7], [3, 15, 5], [0, 19, 7]]) c.rect(x, y, w, 1, '#539fdc');
    return c.dots('#fbce3c', [13, 2], [13, 3], [13, 4], [8, 4], [9, 5], [18, 4], [17, 5]);
  },
  'double-knuckle': () => hand(hand(icon(), 0, 2, R.teal), 11, 9, R.purple),
  'on-a-roll': () =>
    icon().ring(11.5, 14, 9, 9, 2.5, R.orange).poly([[11, 1], [15, 8], [18, 13], [16, 19], [12, 21], [7, 19], [6, 13], [9, 9]], R.red)
      .poly([[11, 9], [14, 14], [13, 19], [9, 19], [8, 15]], R.orange[1]).poly([[11, 14], [13, 18], [10, 19]], '#fff3a3'),
  'finger-tape': () => hand(icon(), 6, 8, R.blue).rect(8, 10, 4, 3, R.cream).dots('#b8935a', [9, 11], [10, 11]).ring(17, 6, 5, 5, 2.5, R.cream),
  'echo-tap': () => hand(ripples(icon(), 10, 10, R.blue, 4, 7, 10), 6, 9, R.navy),
  'iron-thumb': () => hand(icon(), 6, 1, R.grey, R.steel).stamp(sparkle(icon(), 4, 5, '#ffffff', true)).rect(9, 16, 7, 7, R.steel).dots('#5d6b7a', [10, 19], [14, 19]),

  // ── Buildings ──
  'oiled-hinges': () => icon().rect(1, 12, 10, 11, R.steel).rect(13, 12, 10, 11, R.steel).rect(10, 11, 4, 13, R.grey).dots(INK, [4, 15], [4, 20], [19, 15], [19, 20])
    .poly([[2, 4], [9, 2], [10, 6], [3, 8]], R.red).line(10, 4, 16, 2, '#8f9eab', 1).ell(16.5, 6, 1.5, 2, R.gold),
  'fresh-straw': () => {
    const c = icon().rect(2, 8, 20, 14, R.gold);
    for (let k = 0; k < 9; k++) c.line(3 + k * 2, 9 + (k % 3), 4 + k * 2, 20 - (k % 4), k % 2 ? '#dc9a1f' : '#fff3a3');
    return c.rect(6, 8, 2, 14, '#ac2f30').rect(16, 8, 2, 14, '#ac2f30').dots('#fbce3c', [3, 6], [5, 5], [9, 7], [13, 5], [18, 6], [21, 7], [0, 22], [23, 22]);
  },
  'space-suits': () => spud(icon().rect(4, 17, 16, 7, R.white).ell(11.5, 9.5, 9, 9, R.white).ell(11.5, 9.5, 7, 6.5, R.navy[1]), 11.5, 10, 5, 4).rect(10, 19, 4, 2, R.red).line(6, 6, 8, 4, '#ffffff'),
  'star-fuel': () => star(icon().rect(3, 5, 14, 18, R.red).rect(5, 2, 8, 3, R.red[2]).rect(17, 7, 4, 2, R.steel[2]).rect(20, 7, 2, 11, R.steel[2]).rect(4, 20, 12, 1, R.red[3]), 10, 13, 6),
  'rift-repairs': () => {
    const c = portal(icon(), 11.5, 11.5, 9, 11, R.purple);
    c.poly([[2, 8], [4, 5], [22, 15], [20, 18]], R.cream).poly([[2, 15], [20, 5], [22, 8], [4, 18]], R.cream);
    return c.rect(9, 9, 6, 6, R.cream[2]).dots(R.cream[3], [10, 10], [13, 10], [10, 13], [13, 13]);
  },
  'good-neighbours': () => heart(house(house(icon(), 0, 9, 11, 14, R.cream, R.red), 13, 9, 11, 14, R.cream, R.blue), 9, 1),
  'tidy-rows': () => {
    const c = backdrop(icon(), R.soil[1]);
    for (const y of [1, 8, 15]) {
      c.rect(1, y + 6, 22, 1, R.soil[3]);
      for (const x of [4, 11, 18]) plant(c, x, y + 6);
    }
    return c;
  },
  'master-builder': () => spud(bricks(icon(), 1, 16, 22, 2), 11.5, 11, 7, 5.5).ell(11.5, 6, 7, 5, R.gold).rect(3, 7, 18, 2, R.gold[2]).rect(10, 1, 3, 6, R.gold[0]),

  // ── Ascended (small) ──
  'night-light': () => moon(icon().rect(8, 18, 8, 5, R.wood).ell(11.5, 10, 9, 9, R.navy), 11, 10, 6),
  'soft-glow': () => spud(icon().ell(11.5, 12, 11, 10.5, '#fff3a3').ell(11.5, 12, 9, 8.5, '#fbce3c'), 11.5, 12, 6.5, 5),
  'halo-polish': () => {
    const c = icon().ring(11.5, 8, 10, 5, 2.5, R.gold);
    return sparkle(sparkle(c.poly([[8, 14], [20, 12], [22, 20], [11, 23]], R.blue).line(11, 17, 19, 15, '#9fd4f5'), 4, 4, '#ffffff', true), 19, 5, '#ffffff');
  },
  'eager-skin': () => curl(arrowUp(spud(icon(), 10, 14, 9, 7.5, R.peeled).stamp(spud(icon(), 10, 14, 9, 7.5).clip((_, y) => y > 13)), 19, 1, 11), 2, 1),
  'early-bird': () => icon().ell(11, 13, 8, 7, R.blue).ell(16, 7, 5, 5, R.blue).poly([[20, 6], [23.9, 8], [20, 9]], R.orange[1]).dots(INK, [17, 6]).ell(12, 15, 5, 4, R.blue[0])
    .poly([[0, 9], [5, 11], [5, 15]], R.blue[2]).line(9, 20, 9, 22, '#f0912f').line(13, 20, 13, 22, '#f0912f'),
  'long-night': () => stars(moon(night(4), 9, 9, 6), 5, 12).stamp(clock(icon(), 17, 17, 5.5)),
  'bright-peel': () => curl(sun(icon(), 11.5, 11.5, 7), 8, 8, R.orange),
  'higher-calling': () => halo(spud(wings(icon(), 12, 9), 12, 13, 5, 6), 12, 4, 5, 2),

  // ── Prices ──
  coupon: () => text(icon().rect(1, 6, 22, 12, R.cream).rect(15, 6, 1, 12, R.cream[3]).dots(null, [15, 7], [15, 10], [15, 13], [15, 16], [1, 11], [1, 12], [22, 11], [22, 12]), 5, 10, '1%', '#ac2f30'),
  'bulk-order': () => crate(crate(crate(icon(), 6, 1, 12, 8), 0, 11, 11, 12), 12, 11, 12, 12),
  clearance: () => text(tag(icon(), R.red), 10, 10, '%', '#ffffff'),
  'trade-fair': () => {
    const c = icon().poly([[1, 22], [12, 5], [22, 22]], R.red).poly([[7, 22], [12, 5], [12, 22]], R.white[0]).poly([[14, 22], [12, 5], [18, 22]], R.white[1]);
    return flag(c.rect(10, 16, 4, 7, INK), 11, 6, 5, R.gold, 6);
  },
  'flash-sale': () => bolt(tag(icon(), R.purple), 8, 7),
  wholesale: () => sack(sack(sack(icon(), 5, 16, R.wood), -1, 22, R.wood), 11, 22, R.wood),
  'loyalty-card': () => star(icon().rect(1, 4, 22, 16, R.blue).rect(1, 7, 22, 3, R.blue[3]).rect(11, 14, 10, 1, '#9fd4f5').rect(11, 16, 7, 1, '#9fd4f5'), 6, 15, 4),
  'factory-price': () => {
    const c = icon().rect(1, 12, 22, 11, R.grey);
    for (const x of [1, 8, 15]) c.poly([[x, 12], [x + 7, 7], [x + 7, 12]], R.red);
    c.rect(19, 1, 3, 10, R.red[2]).rect(4, 15, 3, 3, '#fbce3c').rect(9, 15, 3, 3, '#fbce3c');
    return coin(c, 17, 17, 5);
  },

  // ── Ascended tree: the middle ──
  'head-start': () => spudman(flag(icon().rect(0, 21, 24, 2, R.red), 20, 21, 16, R.green, 4).line(1, 8, 4, 8, '#8f9eab').line(0, 12, 3, 12, '#8f9eab'), 10, 11, 6, 'happy'),
  'bright-halo': () => halo(halo(sun(icon(), 11.5, 14, 6), 11.5, 3, 7, 2.5), 11.5, 3, 6, 1.8),
  'lasting-glow': () => hourglass(icon().ell(11.5, 12, 11.5, 11.5, '#fff3a3'), 6, 2, 3, R.gold, R.orange),
  'holy-peel': () => peeler(R.gold, R.gold).stamp(sparkle(sparkle(icon(), 4, 17, '#fff3a3', true), 20, 14, '#fff3a3', true)),

  // ── Ascended tree: clicks ──
  autoclicker: () => robot(icon(), 6, 0).rect(9, 13, 6, 3, R.steel[2]).stamp(icon().rect(3, 14, 3, 8, R.steel[2]).rect(18, 14, 3, 8, R.steel[2])).stamp(spud(icon(), 11.5, 19.5, 5.5, 3.5)),
  'heavy-hand': () => icon().poly([[4, 9], [19, 9], [22, 22], [1, 22]], R.black).ring(11.5, 6, 4.5, 4.5, 2, R.grey).stamp(hand(icon(), 6, 10, R.red, R.skin).clip((_, y) => y < 22)),
  'hot-streak': () => {
    const c = icon();
    c.poly([[11, 0], [16, 7], [20, 10], [20, 17], [16, 22], [7, 22], [3, 17], [4, 10], [8, 9]], R.red);
    return c.poly([[11, 7], [16, 13], [16, 18], [13, 21], [9, 21], [6, 18], [8, 13]], R.orange[1]).poly([[11, 13], [14, 17], [12, 21], [10, 21], [8, 17]], '#fff3a3');
  },
  'golden-share': () => {
    const c = coin(icon(), 11, 12, 10, R.gold, false);
    c.stamp(icon().poly([[12, 12], [12, 1], [22, 6], [22, 12]], '#ffffff').clip((x, y) => Math.hypot(x - 11, y - 12) < 10.5).swap('#ffffff', '#f0912f'), 1, -1);
    return spud(c, 8, 15, 4, 3);
  },
  'shaving-frenzy': () => curl(curl(curl(peeler(R.orange), 0, 13), 16, 12, R.peeled), 9, 0, R.peeled),
  'precise-robot': () => robot(icon().ring(11.5, 11.5, 11, 11, 1.5, R.red[1]).rect(11, 0, 2, 4, R.red[2]).rect(11, 20, 2, 4, R.red[2]).rect(0, 11, 4, 2, R.red[2]).rect(20, 11, 4, 2, R.red[2]), 6, 4, R.gold),
  'peeler-pals': () => {
    // Farm Power: a barn on its field, struck by a big bolt
    const c = house(icon().rect(0, 20, 24, 3, R.green), 1, 2, 18, 19, R.red, R.brown);
    c.rect(5, 13, 9, 8, R.white[0]).rect(6, 14, 7, 7, R.red[2]).line(6, 14, 12, 20, R.white[0]).line(12, 14, 6, 20, R.white[0]);
    return c.stamp(icon().poly([[17, 3], [23, 3], [19, 10], [23, 10], [13, 22], [16, 13], [12, 13]], R.gold));
  },
  'titan-thumb': () => icon().rect(6, 13, 13, 10, R.skin).poly([[7, 13], [7, 4], [9, 0], [12, 1], [13, 12]], R.skin).rect(13, 13, 7, 3, R.skin[0]).rect(13, 16, 7, 1, R.skin[3]).rect(13, 19, 7, 1, R.skin[3])
    .rect(1, 12, 5, 12, R.gold).dots('#dc9a1f', [3, 15], [3, 20]).stamp(star(icon(), 19, 6, 4)),
  'river-of-clicks': () => {
    const c = backdrop(icon(), R.green[1]);
    for (let y = 0; y < 24; y++) {
      const x = Math.round(8 + Math.sin(y / 4) * 4);
      c.rect(x, y, 9, 1, '#539fdc').set(x, y, '#9fd4f5').set(x + 8, y, '#3575b5');
      if (y % 5 === 1) c.rect(x + 3, y, 3, 1, '#ffffff');
    }
    return c.dots(null, [0, 0], [23, 0], [0, 23], [23, 23]).stamp(spud(spud(icon(), 14, 7, 2.6, 2), 8, 18, 2.6, 2));
  },
  'finger-of-gods': () => {
    const c = backdrop(icon(), '#292f63');
    c.poly([[9, 10], [14, 10], [20, 23], [3, 23]], '#fff3a3');
    const down = hand(icon(), 6, 0, R.gold);
    for (let y = 0; y < 14; y++) for (let x = 0; x < 24; x++) if (down.get(x, y)) c.set(x, 15 - y, down.get(x, y));
    return spud(cloud(c, 12, 3, 1.3), 11.5, 20, 4, 2.6);
  },

  'neglected-farm': () => {
    // a crooked house with a boarded window, weeds in front
    const c = house(icon(), 4, 4, 15, 16, R.grey, R.brown);
    c.rect(8, 11, 7, 6, INK).line(7, 11, 15, 16, '#b8935a', 2).line(15, 11, 7, 16, '#85522a', 2).rect(0, 20, 24, 4, R.soil);
    for (const [x, h] of [[1, 5], [4, 8], [17, 7], [21, 9]]) c.line(x, 20, x + 1, 20 - h, '#6bb03f').line(x + 1, 20, x - 1, 22 - h, '#4c8a2e');
    return c;
  },
  'all-or-nothing': () => {
    // a die: one half on fire, the other one frozen
    const c = icon().poly([[1, 12], [2, 5], [4, 8], [7, 0], [9, 7], [11, 4], [12, 12]], R.red).poly([[3, 12], [4, 9], [7, 5], [9, 10], [10, 12]], R.orange[1]);
    c.rect(1, 10, 11, 13, R.red).rect(12, 10, 11, 13, R.blue);
    for (const [x, y] of [[3, 12], [8, 12], [3, 19], [8, 19], [16, 16]]) c.rect(x, y, 2, 2, '#ffffff');
    return sparkle(sparkle(c, 16, 5, '#9fd4f5', true), 21, 8, '#9fd4f5');
  },
  'unplugged-robot': () =>
    robot(icon(), 1, 1, R.grey).rect(3, 6, 3, 3, INK).rect(8, 6, 3, 3, INK).line(7, 14, 7, 20, '#37333f', 2).line(7, 20, 13, 20, '#37333f', 2)
      .rect(13, 17, 5, 6, R.red).rect(18, 18, 4, 1, R.steel[1]).rect(18, 21, 4, 1, R.steel[1]).stamp(bolt(icon(), 15, 4)),

  // ── Ascended tree: buildings and upgrades ──
  'hands-off': () => hand(icon(), 6, 4, R.blue).ring(11.5, 11.5, 11.5, 11.5, 2.5, R.red).line(4, 4, 19, 19, '#d94a3a', 3),
  'quiet-fields': () => {
    const c = backdrop(icon(), '#9fd4f5');
    c.rect(0, 11, 24, 13, R.green);
    for (const y of [14, 18, 22]) c.rect(0, y, 24, 1, R.soil[2]);
    return text(text(moon(c, 6, 5, 4), 13, 2, 'Z'), 18, 6, 'Z').dots(null, [0, 0], [23, 0], [0, 23], [23, 23]);
  },
  'night-shift': () => {
    const c = night(7);
    moon(c, 18, 5, 4);
    return spudman(c.poly([[14, 14], [23, 8], [23, 22], [14, 17]], '#fff3a3'), 9, 15, 6, 'happy').rect(4, 7, 10, 3, R.gold).rect(6, 5, 6, 2, R.gold).rect(13, 14, 3, 3, R.steel);
  },
  'strong-foundations': () => bricks(house(icon(), 4, 0, 16, 13, R.cream, R.teal), 1, 13, 22, 3, R.grey),
  'field-hands': () => spudman(icon().rect(19, 3, 1, 19, R.wood[2]).rect(17, 2, 5, 1, R.steel[2]).rect(17, 3, 1, 3, R.steel[2]).rect(21, 3, 1, 3, R.steel[2]), 9, 12, 6, 'happy').rect(2, 5, 15, 2, R.gold).rect(6, 1, 7, 4, R.gold),
  'bargain-hunter': () => coin(icon().line(15, 15, 21, 21, '#85522a', 3).ell(9.5, 9.5, 9, 9, R.steel).ell(9.5, 9.5, 7, 7, '#d5eef2'), 9.5, 9.5, 5, R.gold, false).stamp(text(icon(), 8, 7, '%')),
  'space-crew': () => rocket(R.white, R.blue).stamp(planet(icon(), 3.5, 18, 3.5, R.orange, '#c96a1e')).stamp(star(icon(), 20, 4, 3)),
  'better-together': () => icon().ring(7.5, 11.5, 7, 6, 2.5, R.gold).ring(15.5, 11.5, 7, 6, 2.5, R.red).stamp(icon().ring(7.5, 11.5, 7, 6, 2.5, R.gold).clip((x, y) => x > 9 && y < 11)),
  'cheap-bricks': () => text(tag(bricks(icon(), 0, 12, 24, 3, R.orange), R.green).clip((x, y) => y > 1 || x > 0), 9, 10, '%', '#ffffff'),
  'neat-rows': () => {
    const c = backdrop(icon(), R.green[2]);
    for (const y of [1, 9, 17]) for (const x of [1, 9, 17]) house(c, x, y, 6, 6, R.cream, y === 9 ? R.blue : R.red);
    return c;
  },
  blueprints: () => {
    const c = icon().rect(1, 3, 22, 18, R.blue[2]).rect(0, 2, 2, 20, R.blue[0]).rect(22, 2, 2, 20, R.blue[0]);
    for (const x of [6, 11, 16]) c.rect(x, 3, 1, 18, R.blue[1]);
    for (const y of [8, 13, 18]) c.rect(2, y, 20, 1, R.blue[1]);
    return c.line(5, 11, 11, 5, '#ffffff').line(12, 5, 18, 11, '#ffffff').line(6, 11, 6, 18, '#ffffff').line(17, 11, 17, 18, '#ffffff').line(6, 18, 17, 18, '#ffffff').rect(10, 14, 3, 4, '#ffffff');
  },
  'spud-union': () => {
    const c = icon();
    for (const [x, y] of [[4, 17], [19, 17], [12, 15]]) spud(c, x, y, 4.5, 5.5);
    c.rect(1, 1, 22, 9, R.red).rect(2, 10, 1, 5, R.wood[2]).rect(21, 10, 1, 5, R.wood[2]);
    return heart(c, 8, 3, R.gold);
  },
  'potato-empire': () => crown(planet(stars(icon(), 8, 3), 11.5, 15, 8, R.potato, '#8f6420').ring(11.5, 15.5, 11, 3, 1.2, R.gold[2]).stamp(planet(icon(), 11.5, 15, 8, R.potato, '#8f6420').clip((_, y) => y < 15)), 6, 1),
};
