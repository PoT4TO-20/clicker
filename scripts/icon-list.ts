// Writes icons.txt: every shop building, upgrade and achievement, in the same
// sections and order as the game, with the picture file it should get and
// whether that file exists yet.
// Run: npm run icons

import { existsSync, writeFileSync } from 'node:fs';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_SECTIONS,
  BUILDINGS,
  UPGRADES,
  UPGRADE_SECTIONS,
  achievementSection,
  upgradeSection,
  type Section,
} from '../src/data.ts';
import { ACHIEVEMENT_SKILLS, ASCENDED_SKILLS, OPEN_SKILLS, effectText } from '../src/skills.ts';

const lines: string[] = [];
const summary: string[] = [];
let done = 0;
let total = 0;

function item(name: string, file: string, note = ''): boolean {
  const drawn = existsSync(`public/${file}`);
  total += 1;
  if (drawn) done += 1;
  lines.push(`  [${drawn ? "x" : " "}] ${name.padEnd(32)} ${file.padEnd(44)}${note}`.trimEnd());
  return drawn;
}

function heading(title: string): void {
  lines.push('', '', title.toUpperCase(), '='.repeat(title.length));
}

/** A group of items under a sub-heading; adds "Title: drawn / total" to the summary. */
function group<T>(title: string, items: T[], draw: (x: T) => boolean, prefix: string): void {
  if (items.length === 0) return;
  lines.push('', `  ${title} (${items.length})`);
  let drawn = 0;
  for (const x of items) if (draw(x)) drawn += 1;
  summary.push(`  ${`${prefix}${title}`.padEnd(34)} ${drawn} / ${items.length}`);
}

function sections<T extends { id: string }>(
  list: Section[],
  items: T[],
  sectionOf: (x: T) => string,
  draw: (x: T) => boolean,
  prefix: string,
): void {
  for (const sec of list) group(sec.title, items.filter((x) => sectionOf(x) === sec.id), draw, prefix);
}

heading('Shop buildings');
group('Buildings', BUILDINGS, (b) => item(b.name, `icons/buildings/${b.id}.png`), '');

heading('Skills');
group('Achievement tree', ACHIEVEMENT_SKILLS, (k) => item(k.name, `icons/skills/${k.id}.png`, effectText(k, 1)), 'Skills: ');
group('Ascended tree', ASCENDED_SKILLS, (k) => item(k.name, `icons/${OPEN_SKILLS.includes(k.id) ? 'shop' : 'skills'}/${k.id}.png`, effectText(k, 1)), 'Skills: ');

heading('Upgrades');
const byCost = [...UPGRADES].sort((a, b) => a.cost - b.cost);
sections(UPGRADE_SECTIONS, byCost, upgradeSection, (u) => item(u.name, `icons/upgrades/${u.id}.png`, u.desc), 'Upgrades: ');

heading('Achievements');
sections(ACHIEVEMENT_SECTIONS, ACHIEVEMENTS, achievementSection, (a) => item(a.name, `icons/achievements/${a.id}.png`, a.desc), 'Achievements: ');

heading('Potato (shave stages)');
group(
  'Potato',
  [0, 1, 2, 3, 4, 5, 6],
  (i) => item(i === 0 ? 'Whole potato' : i === 6 ? 'Fully shaved (boost)' : `Shave stage ${i}`, `icons/cookie${i}.png`),
  '',
);

const header = [
  'Potato Clicker: icons to draw',
  `${done} of ${total} done. [x] = the file exists in public/.`,
  'Made by `npm run icons` from src/data.ts. Run it again after adding pictures or content.',
  'Pictures are 192x192 PNG, like the potato. Save each one at the path shown, under public/.',
  '',
  'Done per section:',
  ...summary,
];
writeFileSync('icons.txt', [...header, ...lines, ''].join('\n'));
console.log(`icons.txt: ${done} of ${total} icons drawn`);
