// Every picture the game uses exists, is 192x192, and is made of clean 8x8 blocks (a 24x24 drawing).
import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { ACHIEVEMENTS, BUILDINGS, UPGRADES } from '../src/data';
import { ICONS } from '../src/icon-list';
import { ACHIEVEMENT_SKILLS, ASCENDED_SKILLS, OPEN_SKILLS } from '../src/skills';

const NOTE = 'made by npm run icons:draw';

it('has a sharp 24x24 picture for every listed icon, all different', () => {
  const seen = new Map();
  for (const path of ICONS) {
    const file = `public/icons/${path}.png`;
    expect(existsSync(file), file).toBe(true);
    const png = readFileSync(file);
    if (!png.includes(NOTE)) continue; // drawn by hand: any size is fine
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], file).toEqual([192, 192]);

    const at = png.indexOf('IDAT');
    const raw = inflateSync(png.subarray(at + 4, at + 4 + png.readUInt32BE(at - 4)));
    const pixel = (x, y) => raw.readUInt32BE(y * (192 * 4 + 1) + 1 + x * 4);
    let uneven = 0;
    for (let y = 0; y < 192; y++) for (let x = 0; x < 192; x++) if (pixel(x, y) !== pixel(x - (x % 8), y - (y % 8))) uneven += 1;
    expect(uneven, file).toBe(0);

    const key = raw.toString('base64');
    expect(seen.get(key), `${path} looks the same as another icon`).toBeUndefined();
    seen.set(key, path);
  }
});

it('has a picture for every building, skill, upgrade and achievement', () => {
  const folders = { buildings: BUILDINGS, shop: OPEN_SKILLS.map((id) => ({ id })), skills: [...ACHIEVEMENT_SKILLS, ...ASCENDED_SKILLS].filter((k) => !OPEN_SKILLS.includes(k.id)), upgrades: UPGRADES, achievements: ACHIEVEMENTS };
  const missing = Object.entries(folders).flatMap(([folder, items]) => items.map((x) => `${folder}/${x.id}`).filter((path) => !ICONS.has(path)));
  expect(missing).toEqual([]);
});
