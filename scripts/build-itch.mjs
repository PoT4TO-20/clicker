// The game for itch.io, where it runs on its own in a frame: a ZIP to upload there.
//   npm run build:itch
// Optional: ITCH_DIR, the folder it's written to (default: ../clicker-itch next to this repo).

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(process.env.ITCH_DIR ?? join(root, '..', 'clicker-itch'));
const game = join(outDir, 'game');
const zip = join(outDir, 'potato-clicker.zip');

mkdirSync(outDir, { recursive: true });
await build({ root, build: { outDir: game, emptyOutDir: true } });

// A browser that blocks third-party data refuses localStorage in itch.io's frame. The game
// then runs without saving instead of not at all.
const page = join(game, 'index.html');
const html = readFileSync(page, 'utf8');
const shim = `<head>
  <script>
    try { localStorage.getItem('x'); } catch (e) {
      const kept = {};
      Object.defineProperty(window, 'localStorage', { value: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); }, removeItem: (k) => { delete kept[k]; } } });
    }
  </script>`;
if (!html.includes('<head>')) throw new Error('index.html has no <head>');
writeFileSync(page, html.replace('<head>', () => shim));

const files = readdirSync(game, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).length;
if (files > 1000) throw new Error(`${files} files: itch.io takes 1,000 at most`);
rmSync(zip, { force: true });
// Windows' own tar: it makes ZIPs with the / paths itch.io needs (Compress-Archive may not)
const tar = process.platform === 'win32' ? 'C:/Windows/System32/tar.exe' : 'bsdtar';
execFileSync(tar, ['-a', '-cf', zip, '-C', game, ...readdirSync(game)]);
console.log(`\nDone: ${zip} (${files} files). Upload it on itch.io as an HTML game.`);
