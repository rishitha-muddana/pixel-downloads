// The sums and decisions about downloads, without touching the browser, so they are easy to test.
//
// Everything that downloads at the same time is one "batch" and builds one character together.
// A batch is in one of these phases:
//   building  files are on their way
//   paused    every file that is left is paused
//   check     Chrome is worried about a file and waits for the person to decide
//   ready     the files are there
//   stopped   nothing arrived, and it wasn't the person who cancelled
//   gone      the person cancelled, so there is nothing to show

export const SHORTEST = 1800; // even a tiny file takes this long to build, or nobody would see it

// Everything else is a reason for Chrome to ask first. The "async" ones are still being looked at.
const FINE = new Set(['safe', 'accepted', 'allowlistedByPolicy', 'deepScannedSafe', 'asyncScanning', 'asyncLocalPasswordScanning']);

/** What we need to know about one of Chrome's download items. */
export const toFile = item => ({
  id: item.id,
  name: (item.filename || '').split(/[\\/]/).pop(),
  got: item.bytesReceived ?? 0,
  total: item.totalBytes > 0 ? item.totalBytes : 0,
  state: item.state,
  paused: Boolean(item.paused),
  risky: item.state === 'in_progress' && Boolean(item.danger) && !FINE.has(item.danger),
  cancelled: ['USER_CANCELED', 'USER_SHUTDOWN'].includes(item.error),
  problem: item.error ?? '',
  canResume: Boolean(item.canResume),
  ends: item.estimatedEndTime ? Date.parse(item.estimatedEndTime) : 0,
});

/** How much of one file is here, from 0 to 1. Some sites don't say how big a file is, so then it's a guess that never says "done". */
export function partOf(file) {
  if (file.state === 'complete') return 1;
  if (file.total) return Math.min(1, file.got / file.total);
  return 0.9 * (1 - 1 / (1 + file.got / 8e6));
}

/** How much of the whole batch is here, from 0 to 1. */
export function progressOf(files) {
  const counting = files.filter(file => file.state !== 'interrupted');
  if (!counting.length) return 0;
  if (counting.every(file => file.total)) {
    const total = counting.reduce((sum, file) => sum + file.total, 0);
    return counting.reduce((sum, file) => sum + partOf(file) * file.total, 0) / total;
  }
  return counting.reduce((sum, file) => sum + partOf(file), 0) / counting.length;
}

export function phaseOf(files) {
  const waiting = files.filter(file => file.state === 'in_progress');
  if (waiting.some(file => file.risky)) return 'check';
  if (waiting.length) return waiting.every(file => file.paused) ? 'paused' : 'building';
  if (files.some(file => file.state === 'complete')) return 'ready';
  return files.some(file => !file.cancelled) ? 'stopped' : 'gone';
}

/**
 * What the toolbar and the panel show. The progress never runs backwards, not even when another
 * download joins in, and it never runs ahead of the clock, so small files are still fun to watch.
 */
export function look(files, before = 0, elapsed = Infinity) {
  const real = progressOf(files), phase = phaseOf(files);
  const progress = Math.max(before, Math.min(real, elapsed / SHORTEST));
  if (phase === 'ready' && elapsed < SHORTEST) return { phase: 'building', progress };
  return { phase, progress: phase === 'ready' ? 1 : Math.min(progress, 0.995) };
}

const UNITS = ['bytes', 'KB', 'MB', 'GB', 'TB'];

/** 1536 becomes "1.5 KB". */
export function size(bytes) {
  let unit = 0;
  while (bytes >= 1000 && unit < UNITS.length - 1) { bytes /= 1024; unit++; }
  return `${unit && bytes < 10 ? Math.round(bytes * 10) / 10 : Math.round(bytes)} ${UNITS[unit]}`;
}

function timeLeft(files, now) {
  const seconds = (Math.max(...files.map(file => file.ends)) - now) / 1000;
  if (!(seconds > 2)) return '';
  if (seconds < 60) return `\n${Math.ceil(seconds)} sec left`;
  if (seconds < 3600) return `\n${Math.ceil(seconds / 60)} min left`;
  const hours = Math.ceil(seconds / 360) / 10;
  return `\n${hours} ${hours === 1 ? 'hour' : 'hours'} left`;
}

const PROBLEMS = {
  NETWORK: 'The connection was lost',
  FILE_NO_SPACE: 'Your computer is full',
  FILE_ACCESS_DENIED: 'It can\'t be saved in that folder',
  FILE_VIRUS_INFECTED: 'Your virus scanner stopped it',
  FILE_BLOCKED: 'This file was blocked',
  FILE_SECURITY_CHECK_FAILED: 'It didn\'t pass a security check',
  SERVER_CONTENT_LENGTH_MISMATCH: 'The connection was lost',
  SERVER: 'The website couldn\'t send it',
};

/** The name of the file, and what is happening to it. */
export function wordsFor(phase, files, now = Date.now()) {
  const waiting = files.filter(file => file.state === 'in_progress'), done = files.filter(file => file.state === 'complete');
  const showing = { ready: done, stopped: files.filter(file => !file.cancelled), check: waiting.filter(file => file.risky) }[phase] ?? waiting.concat(done);
  const title = showing.length === 1 ? showing[0].name || 'Your download' : `${showing.length} files`;

  if (phase === 'ready') {
    const lost = files.filter(file => file.state === 'interrupted' && !file.cancelled);
    const but = lost.length ? `, but ${lost.length === 1 ? lost[0].name || 'one file' : `${lost.length} files`} didn't arrive` : '';
    return [title, (showing.length === 1 ? 'Your file is ready' : 'Your files are ready') + but];
  }
  if (phase === 'check') return [title, 'This file may not be safe'];
  if (phase === 'stopped') {
    const problem = files.find(file => !file.cancelled)?.problem ?? '';
    const why = Object.keys(PROBLEMS).find(key => problem.startsWith(key));
    return [title, PROBLEMS[why] ?? 'The download stopped'];
  }
  const got = showing.reduce((sum, file) => sum + file.got, 0);
  const total = showing.every(file => file.total) && showing.reduce((sum, file) => sum + file.total, 0);
  const amount = total ? `${size(got)} of ${size(total)}` : `${size(got)} so far`;
  return [title, phase === 'paused' ? `Paused at ${amount}` : amount + timeLeft(waiting, now)];
}
