// Every character has every picture, in the right size, and only uses letters that have a color.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { HAIRSTYLES, HEAD, HEIGHT, KINDS, PICTURES, WIDTH } from '../extension/characters/index.js';
import { colorsFor } from '../extension/colors.js';
import { anybody, everyone, isSame, nameOf, picturesOf } from '../extension/who.js';

const EVERYONE = [
  ...['girl', 'boy'].flatMap(type => Object.keys(HAIRSTYLES[type]).flatMap(hair => everyone(type, hair))),
  ...Object.keys(KINDS).flatMap(type => everyone(type)),
];

test('every picture has the right size', async () => {
  for (const [name, pictures] of Object.entries(PICTURES)) {
    assert.deepEqual(Object.keys(pictures), ['stand', 'breathe', 'blink', 'wave', 'waveBack', 'head'], name);
    for (const [pose, letters] of Object.entries(pictures)) assert.equal(letters.length, pose === 'head' ? HEAD * HEAD : WIDTH * HEIGHT, `${name} ${pose}`);
  }
  // and every row is as wide as the others, so a missing letter can't shift the rest
  const folder = new URL('../extension/characters/', import.meta.url);
  for (const file of (await readdir(folder)).filter(file => file !== 'index.js')) {
    for (const [, rows] of (await readFile(new URL(file, folder), 'utf8')).matchAll(/`\s([^`]+)`/g)) {
      const widths = new Set(rows.trim().split(/\r?\n/).map(row => row.length));
      assert.ok(widths.size === 1 && (widths.has(WIDTH) || widths.has(HEAD)), file);
    }
  }
});

test('everyone can be drawn', () => {
  assert.equal(EVERYONE.length, 336);
  assert.equal(new Set(EVERYONE.map(who => JSON.stringify(who))).size, 336);
  for (const who of EVERYONE) {
    const colors = colorsFor(who);
    for (const letters of Object.values(picturesOf(who))) {
      for (const letter of new Set(letters)) if (letter !== '.') assert.ok(colors[letter]?.every(Number.isInteger), `${nameOf(who)}: ${letter}`);
    }
  }
});

test('random is never the same twice in a row, and reaches everyone', () => {
  const seen = new Set();
  let before;
  for (let i = 0; i < 30000; i++) {
    const who = anybody(before);
    assert.ok(!isSame(who, before));
    seen.add(JSON.stringify(who));
    before = who;
  }
  assert.equal(seen.size, EVERYONE.length);
});
