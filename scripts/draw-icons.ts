// Draws the icons into public/icons/ and lists the finished ones in src/icon-list.ts.
// Run: npm run icons:draw
// With --sheet <file.png> [text]: also writes a preview of all icons (or those whose path contains the text).
// Pictures you drew yourself (files without our hidden note) are never overwritten.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { ACHIEVEMENTS, BUILDINGS, UPGRADES } from '../src/data.ts';
import { ACHIEVEMENT_SKILLS, ASCENDED_SKILLS, OPEN_SKILLS } from '../src/skills.ts';
import { achievementIcons } from './icons/achievements.ts';
import { buildingIcons } from './icons/buildings.ts';
import { Canvas, NOTE, SIZE, iconPng, png } from './icons/canvas.ts';
import { menuIcons } from './icons/menu.ts';
import { skillIcons } from './icons/skills.ts';
import { shopIcons } from './icons/upgrades-shared.ts';
import { upgradeIcons } from './icons/upgrades.ts';

const groups: [string, { id: string }[], Record<string, () => Canvas>][] = [
  ['buildings', BUILDINGS, buildingIcons],
  ['shop', OPEN_SKILLS.map((id) => ({ id })), shopIcons], // the four from the old ascension shop
  ['skills', [...ACHIEVEMENT_SKILLS, ...ASCENDED_SKILLS].filter((k) => !OPEN_SKILLS.includes(k.id)), skillIcons],
  ['upgrades', UPGRADES, upgradeIcons],
  ['achievements', ACHIEVEMENTS, achievementIcons],
  ['menu', Object.keys(menuIcons).map((id) => ({ id })), menuIcons], // buttons and prices: not in src/data.ts
];

const finished: string[] = [];
const drawn: [string, Canvas][] = [];
const seen = new Map<string, string>();
let kept = 0;

for (const [folder, items, icons] of groups) {
  const known = new Set(items.map((x) => x.id));
  for (const id of Object.keys(icons)) if (!known.has(id)) throw new Error(`${folder}: no "${id}" in src/data.ts`);
  mkdirSync(`public/icons/${folder}`, { recursive: true });

  // our own pictures of things that are no longer in the game
  for (const name of readdirSync(`public/icons/${folder}`)) {
    const file = `public/icons/${folder}/${name}`;
    if (name.endsWith('.png') && !known.has(name.slice(0, -4)) && readFileSync(file).includes(NOTE)) rmSync(file);
  }

  for (const { id } of items) {
    const path = `${folder}/${id}`;
    const file = `public/icons/${path}.png`;
    const byHand = existsSync(file) && !readFileSync(file).includes(NOTE);
    if (byHand) kept += 1;
    else if (icons[id]) {
      const canvas = icons[id]();
      const key = canvas.px.join();
      if (seen.has(key)) throw new Error(`${path} is the same picture as ${seen.get(key)}`);
      seen.set(key, path);
      drawn.push([path, canvas]);
      writeFileSync(file, iconPng(canvas));
    } else continue;
    finished.push(path);
  }
}

writeFileSync(
  'src/icon-list.ts',
  `// Made by \`npm run icons:draw\`: pictures that exist in public/icons/. Don't edit by hand.\nexport const ICONS = new Set<string>([\n${finished.map((p) => `  '${p}',\n`).join('')}]);\n`,
);
console.log(`${drawn.length} icons drawn, ${kept} hand-drawn ones kept`);

const at = process.argv.indexOf('--sheet');
if (at > 0) {
  const filter = new RegExp(process.argv[at + 2] ?? '');
  const list = drawn.filter(([path]) => filter.test(path));
  // each cell: the icon at 5x, and at the real size (2x) beside it on the light and the dark tile colour
  const [cols, cw, ch] = [8, 176, 128];
  const rows = Math.ceil(list.length / cols);
  writeFileSync(
    process.argv[at + 1],
    png(cols * cw, rows * ch, (x, y) => {
      const icon = list[Math.floor(y / ch) * cols + Math.floor(x / cw)]?.[1];
      const [cx, cy] = [(x % cw) - 4, (y % ch) - 4];
      const bg = '#fff7e6';
      if (!icon) return bg;
      if (cx >= 0 && cy >= 0 && cx < SIZE * 5 && cy < SIZE * 5) return icon.get(Math.floor(cx / 5), Math.floor(cy / 5)) ?? bg;
      const sx = cx - 122;
      if (sx >= 0 && sx < SIZE * 2 && cy >= 0 && cy < SIZE * 2) return icon.get(Math.floor(sx / 2), Math.floor(cy / 2)) ?? bg;
      const dy = cy - 60;
      if (sx >= -2 && sx < SIZE * 2 + 2 && dy >= -2 && dy < SIZE * 2 + 2) return icon.get(Math.floor(sx / 2), Math.floor(dy / 2)) ?? '#3b2c22';
      return bg;
    }),
  );
  console.log(list.map(([p], i) => (i % cols ? '' : '\n') + p.split('/')[1]).join('  '));
}
