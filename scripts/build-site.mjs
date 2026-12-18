// Build the game into the portfolio site (demo-site), ready to commit there.
//   npm run build:site
// Optional: SITE_GAME_DIR to build somewhere else
// (default: ../demo-site/public/games/potato-clicker next to this repo).

import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(process.env.SITE_GAME_DIR ?? join(root, '..', 'demo-site', 'public', 'games', 'potato-clicker'));
const cover = join(root, 'site', 'cover.webp');

if (!existsSync(resolve(outDir, '..'))) {
  console.error(`Can't find ${resolve(outDir, '..')}. Set SITE_GAME_DIR to the site's public/games/potato-clicker folder.`);
  process.exit(1);
}
if (!existsSync(cover)) {
  console.error(`Can't find ${cover}.`);
  process.exit(1);
}

await build({ root, build: { outDir, emptyOutDir: true } });
copyFileSync(cover, join(outDir, 'cover.webp'));

// the achievements, for the site's profiles: src/clickerAchievements.js (not for a build somewhere else)
if (!process.env.SITE_GAME_DIR) {
  const server = await createServer({ root, server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true }, appType: 'custom', logLevel: 'error' });
  const { ACHIEVEMENTS } = await server.ssrLoadModule('/src/data.ts');
  await server.close();
  // each kind has its goals from small to big: bronze, silver, gold, then platinum
  const groups = Map.groupBy(ACHIEVEMENTS, (a) => `${a.kind}:${a.target}`);
  const tier = (a) => {
    const group = groups.get(`${a.kind}:${a.target}`);
    return 1 + Math.floor((group.indexOf(a) / group.length) * 4);
  };
  const rows = ACHIEVEMENTS.map((a) => `  ${JSON.stringify([a.id, a.name, a.desc, tier(a)])},\n`).join('');
  writeFileSync(
    resolve(outDir, '..', '..', '..', 'src', 'clickerAchievements.js'),
    `// Potato Clicker's achievements: [id, name, what to do, tier 1–4].\n// Written by the clicker repo's \`npm run build:site\` from its src/data.ts: don't edit by hand.\nexport const CLICKER_ACHIEVEMENTS = [\n${rows}]\n`,
  );
}

console.log('\nDone. In the site repo, check public/games/potato-clicker/ and src/clickerAchievements.js, then commit.');
