// The sums and the words, without a browser.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { look, partOf, phaseOf, progressOf, SHORTEST, size, toFile, wordsFor } from '../extension/batch.js';

const file = (more = {}) => toFile({ id: 1, filename: '/home/me/Downloads/trip.zip', bytesReceived: 50, totalBytes: 100, state: 'in_progress', danger: 'safe', ...more });
const done = { state: 'complete', bytesReceived: 100 };
const lost = { state: 'interrupted', error: 'NETWORK_FAILED' };

test('finds the file name on Windows and on a Mac', () => {
  assert.equal(file({ filename: 'C:\\Users\\me\\Downloads\\a b.pdf' }).name, 'a b.pdf');
  assert.equal(file({ filename: '/Users/me/Downloads/a b.pdf' }).name, 'a b.pdf');
  assert.equal(file({ filename: '' }).name, '');
});

test('knows how much of a file is here', () => {
  assert.equal(partOf(file()), 0.5);
  assert.equal(partOf(file(done)), 1);
  // Chrome says -1 when a site doesn't say how big a file is
  const parts = [1e6, 1e7, 1e9, 1e12].map(bytesReceived => partOf(file({ totalBytes: -1, bytesReceived })));
  assert.deepEqual(parts, [...parts].sort());
  assert.ok(parts.at(-1) < 1);
});

test('adds up several files by their size', () => {
  assert.equal(progressOf([file({ totalBytes: 300, bytesReceived: 0 }), file(done)]), 0.25);
  assert.equal(progressOf([file(), file(lost)]), 0.5);
  assert.equal(progressOf([file(lost)]), 0);
  assert.equal(progressOf([]), 0);
});

test('knows what is going on', () => {
  assert.equal(phaseOf([file(), file(done)]), 'building');
  assert.equal(phaseOf([file({ paused: true }), file(done)]), 'paused');
  assert.equal(phaseOf([file({ paused: true }), file()]), 'building');
  assert.equal(phaseOf([file({ danger: 'file' })]), 'check');
  assert.equal(phaseOf([file({ danger: 'somethingNewAndBad' })]), 'check');
  assert.equal(phaseOf([file({ danger: 'accepted' })]), 'building');
  assert.equal(phaseOf([file(done), file(lost)]), 'ready');
  assert.equal(phaseOf([file(lost)]), 'stopped');
  assert.equal(phaseOf([file({ state: 'interrupted', error: 'USER_CANCELED' })]), 'gone');
});

test('never builds backwards, and never says ready too early', () => {
  assert.equal(look([file()], 0.8).progress, 0.8);
  assert.equal(look([file(done)], 0, 0).phase, 'building');
  assert.equal(look([file(done)], 0, SHORTEST / 2).progress, 0.5);
  assert.deepEqual(look([file(done)], 0.5, SHORTEST), { phase: 'ready', progress: 1 });
  assert.ok(look([file({ bytesReceived: 100 })]).progress < 1);
});

test('writes sizes the way people do', () => {
  assert.deepEqual([0, 999, 1000, 1536, 48 * 1024 ** 2, 5.5 * 1024 ** 3].map(size), ['0 bytes', '999 bytes', '1 KB', '1.5 KB', '48 MB', '5.5 GB']);
});

test('leaves out the files that somebody cancelled', () => {
  const cancelled = file({ state: 'interrupted', error: 'USER_CANCELED', totalBytes: 900, filename: 'big.zip' });
  assert.deepEqual(wordsFor('building', [file(), cancelled]), ['trip.zip', '50 bytes of 100 bytes']);
  assert.deepEqual(wordsFor('paused', [file({ paused: true }), cancelled]), ['trip.zip', 'Paused at 50 bytes of 100 bytes']);
  assert.deepEqual(wordsFor('stopped', [file(lost), cancelled]), ['trip.zip', 'The connection was lost']);
});

test('says what is happening in plain words', () => {
  const now = Date.now(), ends = new Date(now + 119_000).toISOString();
  assert.deepEqual(wordsFor('building', [file()], now), ['trip.zip', '50 bytes of 100 bytes']);
  assert.deepEqual(wordsFor('building', [file({ estimatedEndTime: ends })], now), ['trip.zip', '50 bytes of 100 bytes\n2 min left']);
  assert.deepEqual(wordsFor('building', [file({ totalBytes: -1 })], now), ['trip.zip', '50 bytes so far']);
  assert.deepEqual(wordsFor('building', [file(), file(done)], now), ['2 files', '150 bytes of 200 bytes']);
  assert.deepEqual(wordsFor('ready', [file(done)]), ['trip.zip', 'Your file is ready']);
  assert.deepEqual(wordsFor('ready', [file(done), file({ ...lost, filename: 'b.pdf' })]), ['trip.zip', 'Your file is ready, but b.pdf didn\'t arrive']);
  assert.deepEqual(wordsFor('stopped', [file(lost)]), ['trip.zip', 'The connection was lost']);
  assert.deepEqual(wordsFor('stopped', [file({ ...lost, error: 'SOMETHING_NEW' })]), ['trip.zip', 'The download stopped']);
  assert.deepEqual(wordsFor('building', [file({ estimatedEndTime: new Date(now + 3_600_000).toISOString() })], now), ['trip.zip', '50 bytes of 100 bytes\n1 hour left']);
  assert.deepEqual(wordsFor('building', [file({ estimatedEndTime: new Date(now + 5_400_000).toISOString() })], now), ['trip.zip', '50 bytes of 100 bytes\n1.5 hours left']);
});
