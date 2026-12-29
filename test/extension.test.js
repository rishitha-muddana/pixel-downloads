// The whole extension in a real browser, with real downloads.
import assert from 'node:assert/strict';
import { after, afterEach, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { start } from './browser.js';

let it;
before(async () => { it = await start(); console.log(await it.browser.version()); }, { timeout: 60000 });
after(() => it?.stop());
afterEach(() => it.tidyUp());
const each = { timeout: 60000 };

const is = phase => batch => batch?.phase === phase;
const button = async label => {
  const panel = await it.panel(300) ?? await it.openPanel();
  await (await panel.waitForSelector(`::-p-xpath(//button[text()="${label}"])`)).evaluate(button => button.click());
};

test('a file builds somebody, and the file is really there', each, async () => {
  await it.get('long', 'trip-photos.zip');
  const building = await it.until('half of it', batch => batch?.progress > 0.4);
  assert.equal(building.phase, 'building');
  assert.match(building.words[0], /^trip-photos.*zip$/);
  assert.equal(await it.panel(300), null, 'nothing opens by itself');
  const panel = await it.openPanel();
  assert.deepEqual(await panel.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight]), [280, 148, 148]);
  assert.match(await panel.$eval('#line', line => line.textContent), / of 1.9 MB/);

  await it.until('ready', is('ready'));
  await sleep(300);
  assert.equal(await panel.$eval('#line', line => line.textContent), 'Your file is ready');
  assert.deepEqual(await panel.$$eval('#actions button', all => all.map(one => one.textContent)), ['Open', 'Show in folder']);
  const [item] = await it.inside(() => chrome.downloads.search({}));
  assert.equal(item.state, 'complete');
  assert.equal(item.fileSize, 2_000_000);
  assert.ok(item.exists);
});

test('it only opens by itself for people who want that', each, async () => {
  await it.inside(() => chrome.storage.local.set({ openPanel: true }));
  await it.get('slow', 'show-me.zip');
  await it.until('building', is('building'));
  assert.ok(await it.panel());
  await it.inside(() => chrome.storage.local.set({ openPanel: false }));
});

test('"Change" picks somebody without making the panel bigger', each, async () => {
  const panel = await it.openPanel();
  await panel.click('#change');
  assert.deepEqual(await panel.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollHeight]), [280, 148, 148]);
  await panel.click('#choices [title=Cat]');
  await panel.waitForSelector('#choices [title=Cat][aria-pressed=true]');
  assert.equal((await it.inside(() => chrome.storage.local.get('who'))).who.type, 'cat');
});

test('a tiny file is still fun to watch', each, async () => {
  const began = Date.now();
  await it.get('quick', 'note.txt');
  await it.until('building', is('building'));
  await it.until('ready', is('ready'));
  assert.ok(Date.now() - began > 1500);
});

test('a file with an unknown size works too', each, async () => {
  await it.get('nosize', 'mystery.bin');
  const batch = await it.until('some of it', batch => batch?.files?.[0]?.got > 500_000);
  assert.match(batch.words[1], /so far$/);
  assert.ok(batch.progress < 1);
  await it.until('ready', is('ready'));
});

test('files at the same time build one character together', each, async () => {
  await it.get('slow', 'one.zip');
  await it.until('building', is('building'));
  await it.get('slow', 'two.zip');
  let last = 0;
  const batch = await it.until('ready', batch => {
    assert.ok((batch?.progress ?? 0) >= last, 'never backwards');
    last = batch.progress;
    return batch.phase === 'ready';
  });
  assert.deepEqual(batch.words, ['2 files', 'Your files are ready']);
});

test('pause, resume and cancel', each, async () => {
  await it.get('long', 'long.zip');
  await it.until('building', batch => batch?.progress > 0.1);
  await button('Pause');
  const paused = await it.until('paused', is('paused'));
  assert.match(paused.words[1], /^Paused at/);
  await sleep(700);
  assert.equal((await it.batch()).progress, paused.progress);
  await button('Resume');
  await it.until('building again', batch => batch?.phase === 'building' && batch.progress > paused.progress);
  await button('Cancel');
  await it.until('gone', batch => batch === null);
  const [item] = await it.inside(() => chrome.downloads.search({}));
  assert.equal(item.error, 'USER_CANCELED');
});

test('a lost connection is shown', each, async () => {
  await it.get('broken', 'half.zip');
  const batch = await it.until('stopped', is('stopped'));
  assert.equal(batch.words[1], 'The connection was lost');
  await it.redMark();
});

test('"Try again" goes on where it stopped, and brings the red mark and the gold tile back', each, async () => {
  await it.get('flaky', 'again.zip');
  await it.until('stopped', is('stopped'));
  await it.redMark();
  await button('Try again'); // opening the panel to click it takes the red mark away
  await it.until('further, and stopped again', batch => batch?.phase === 'stopped' && batch.files[0].got > 1_000_000);
  await sleep(300);
  assert.equal((await it.batch()).seen, true, 'the panel is still open, so somebody saw it');
  await it.closePanel();
  await it.inside(async () => { const [item] = await chrome.downloads.search({}); await chrome.downloads.resume(item.id); });
  const ready = await it.until('ready', is('ready'));
  assert.equal(ready.seen, false, 'nobody looked yet, so the tile is gold');
});

test('it goes on after Chrome put it to sleep', each, async () => {
  await it.get('slow', 'sleepy.zip');
  await it.until('building', batch => batch?.progress > 0.2);
  await it.putToSleep();
  const batch = await it.until('ready', is('ready'));
  assert.equal(batch.words[0], 'sleepy.zip');
});

test('a risky file waits for the person, with the browser\'s own warning', each, async () => {
  // Every browser has its own list of files it warns about.
  let batch;
  for (const kind of ['crx', 'command', 'terminal', 'inetloc', 'exe']) {
    await it.get('quick', `something.${kind}`);
    batch = await it.until('check or ready', batch => ['check', 'ready'].includes(batch?.phase) && batch.files.some(file => file.name.endsWith(kind)));
    if (batch.phase === 'check') break;
    console.log(`This browser doesn't warn about .${kind} files`);
    await it.tidyUp();
  }
  assert.equal(batch.phase, 'check');
  assert.equal(batch.words[1], 'This file may not be safe');
  await it.redMark();
  const [item] = await it.inside(() => chrome.downloads.search({}));
  assert.equal(item.state, 'in_progress');
});

test('the one you choose is the one you get', each, async () => {
  await it.welcome.bringToFront();
  await it.welcome.click('.tabs button:nth-child(3)');
  await it.welcome.waitForSelector('[title="Triceratops in blue"]');
  await it.welcome.click('[title="Triceratops in blue"]');
  await it.welcome.waitForSelector('[title="Triceratops in blue"][aria-pressed=true]');
  for (const name of ['a.txt', 'b.txt']) {
    await it.get('quick', name);
    const batch = await it.until('ready', batch => batch?.phase === 'ready' && batch.files[0].name.startsWith(name[0]));
    assert.deepEqual(batch.who, { type: 'dino', kind: 'trike', color: 'blue' });
  }
});

test('random builds somebody else every time', each, async () => {
  await it.welcome.bringToFront();
  await it.welcome.click('.tabs button:last-child');
  const seen = new Set();
  for (const name of ['c.txt', 'd.txt', 'e.txt', 'f.txt']) {
    await it.get('quick', name);
    seen.add(JSON.stringify((await it.until('ready', batch => batch?.phase === 'ready' && batch.files[0].name.startsWith(name[0]))).who));
  }
  assert.ok(seen.size > 1);
});

test('practice downloads nothing', each, async () => {
  await it.welcome.bringToFront();
  await it.welcome.click('#practice');
  const batch = await it.until('ready', is('ready'));
  assert.equal(batch.words[0], 'practice.zip');
  assert.deepEqual(await it.inside(() => chrome.downloads.search({})), []);
});

test('a real file ends the practice run', each, async () => {
  await it.welcome.bringToFront();
  await it.welcome.click('#practice');
  await it.until('practice', is('building'));
  await it.get('slow', 'real.zip');
  await it.until('the real file', batch => batch?.phase === 'building' && batch.files[0]?.name === 'real.zip');
  assert.equal((await it.until('ready', is('ready'))).words[0], 'real.zip');
});
