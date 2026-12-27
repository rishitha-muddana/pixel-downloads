// Puts the page together in dist/site. It uses the same drawings and code as the extension.
import { cp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..'), to = join(root, 'dist/site');
await rm(to, { recursive: true, force: true });
await mkdir(to, { recursive: true });
await cp(join(root, 'site'), to, { recursive: true });
for (const part of ['characters', 'fonts', 'icons', 'batch.js', 'colors.js', 'draw.js', 'stage.js', 'wall.js', 'who.js', 'look.css', 'wall.css']) {
  await cp(join(root, 'extension', part), join(to, 'extension', part), { recursive: true });
}
console.log('dist/site is ready');
