// Build the game into the portfolio site (demo-site), ready to commit there.
//   npm run build:site
// Optional: SITE_GAME_DIR to build somewhere else
// (default: ../demo-site/public/games/potato-clicker next to this repo).

import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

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
console.log('\nDone. In the site repo, check the changes in public/games/potato-clicker/, then commit.');
