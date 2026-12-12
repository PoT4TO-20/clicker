// Writes icons.txt: every shop item, upgrade and achievement, with the picture
// file it should get and whether that file exists yet.
// Run: npm run icons

import { existsSync, writeFileSync } from 'node:fs';
import { ACHIEVEMENTS, BUILDINGS, UPGRADES } from '../src/data.ts';

const KIND_TITLES: Record<string, string> = {
  clicks: 'Clicks',
  building: 'Buildings owned',
  cps: 'Potatoes per second',
  earned: 'Potatoes earned',
};

const lines: string[] = [];
let done = 0;
let total = 0;

function item(name: string, id: string, file: string, note = ''): void {
  const drawn = existsSync(`public/${file}`);
  total += 1;
  if (drawn) done += 1;
  lines.push(`  [${drawn ? 'x' : ' '}] ${name.padEnd(34)} ${file}${note ? `   (${note})` : ''}`);
}

function heading(title: string): void {
  lines.push('', title, '-'.repeat(title.length));
}

heading('Shop buildings');
for (const b of BUILDINGS) item(b.name, b.id, `icons/buildings/${b.id}.png`);

heading('Upgrades');
const groups: [string, typeof UPGRADES][] = [
  ['Clicks', UPGRADES.filter((u) => u.kind === 'click')],
  ...BUILDINGS.map((b): [string, typeof UPGRADES] => [b.name, UPGRADES.filter((u) => u.kind === 'building' && u.target === b.id)]),
];
for (const [title, list] of groups) {
  if (list.length === 0) continue;
  lines.push('', `  ${title}`);
  for (const u of [...list].sort((a, b) => a.cost - b.cost)) item(u.name, u.id, `icons/upgrades/${u.id}.png`, u.desc);
}

const shopOrder = (id: string | null) => BUILDINGS.findIndex((b) => b.id === id);

heading('Achievements');
for (const kind of Object.keys(KIND_TITLES)) {
  const list = ACHIEVEMENTS.filter((a) => a.kind === kind).sort(
    (a, b) => shopOrder(a.target) - shopOrder(b.target) || a.amount - b.amount,
  );
  if (list.length === 0) continue;
  lines.push('', `  ${KIND_TITLES[kind]}`);
  for (const a of list) item(a.name, a.id, `icons/achievements/${a.id}.png`, a.desc);
}

heading('Potato (shave stages)');
for (let i = 0; i <= 6; i++) item(i === 0 ? 'Whole potato' : `Shave stage ${i}`, `cookie${i}`, `icons/cookie${i}.png`);

const header = [
  'Potato Clicker: icons to draw',
  `${done} of ${total} done. [x] = the file exists in public/.`,
  'Made by `npm run icons` from src/data.ts. Run it again after adding pictures or content.',
  'Pictures are 192x192 PNG, like the potato. Save each one at the path shown, under public/.',
];
writeFileSync('icons.txt', [...header, ...lines, ''].join('\n'));
console.log(`icons.txt: ${done} of ${total} icons drawn`);
