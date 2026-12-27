// Follows the downloads, draws the head in the toolbar and tells the panel what to show.
import { look, size, toFile, wordsFor } from './batch.js';
import { drawHead } from './draw.js';
import { anybody, DEFAULTS } from './who.js';

const EVERY = 200; // look at the downloads this often while something is on its way, in milliseconds
const PRETEND = 6500; // how long a practice run takes
const GLOW = 20000; // how long the gold tile stays when nobody looks

let batch = null; // what is going on now, see `fresh`
let settings = DEFAULTS;
let timer = null, hopping = null, glowing = null, painted = '';

// Chrome puts this script to sleep when nothing happens and starts it again later, so everything
// it has to remember is in storage.
const loaded = (async () => {
  settings = { ...DEFAULTS, ...await chrome.storage.local.get() };
  batch = (await chrome.storage.session.get('batch')).batch ?? null;
  await hideChromeButton();
  const running = await chrome.downloads.search({ state: 'in_progress' });
  if (running.length || batch?.phase === 'building') {
    batch ??= fresh();
    for (const { id } of running) if (!batch.ids.includes(id)) batch.ids.push(id);
    turn();
  }
  paint();
})();

const fresh = () => ({ ids: [], files: [], who: settings.random ? anybody(settings.who) : settings.who, phase: 'building', progress: 0, started: Date.now(), seen: false });
const isOver = () => !batch || ['ready', 'stopped', 'gone'].includes(batch.phase);

async function hideChromeButton() {
  try {
    await chrome.downloads.setUiOptions({ enabled: !settings.hideChrome });
  } catch { /* some browsers can't hide it, and that's fine */ }
}

// ---------------------------------------------------------------- downloads

chrome.downloads.onCreated.addListener(async item => {
  await loaded;
  if (item.state !== 'in_progress') return;
  begin();
  if (!batch.ids.includes(item.id)) batch.ids.push(item.id);
  // A file gets its name once the person has decided where to save it. Opening the panel before
  // that would get in the way of the "Save as" window.
  if (item.filename) openPanel();
  turn();
});

chrome.downloads.onChanged.addListener(async change => {
  await loaded;
  if (!batch?.ids.includes(change.id)) {
    if (change.state?.current !== 'in_progress') return;
    begin(); // an old download that somebody resumed
    batch.ids.push(change.id);
  }
  if (change.filename?.current && !change.filename.previous) openPanel();
  turn();
});

chrome.downloads.onErased.addListener(async id => {
  await loaded;
  if (batch?.ids.includes(id)) turn();
});

/** Starts a new character, unless one is still being built. */
function begin() {
  if (!isOver()) return;
  clearTimeout(hopping);
  clearTimeout(glowing);
  batch = fresh();
}

/** Looks at the downloads once, and again a moment later while something is on its way. */
async function turn() {
  clearTimeout(timer);
  timer = null;
  const mine = batch;
  const files = mine.pretend ? pretend(mine) : (await Promise.all(
    mine.ids.map(id => chrome.downloads.search({ id })))).flat().map(toFile);
  if (mine !== batch) return;

  const before = mine.phase;
  const now = files.length ? look(files, mine.progress, Date.now() - mine.started) : { phase: 'gone', progress: 0 };
  Object.assign(mine, now, { files, words: wordsFor(now.phase, files) });

  if (before !== mine.phase) {
    if (mine.phase === 'ready') { mine.finished = Date.now(); hop(); glowing = setTimeout(lookedAt, GLOW); }
    if (mine.phase === 'stopped') mine.finished = Date.now();
    if (mine.phase === 'gone') batch = null;
  }
  await chrome.storage.session.set({ batch });
  paint();
  // Paused files and files that wait for an answer can take hours. An event wakes us up again.
  if (mine.phase === 'building') { clearTimeout(timer); timer = setTimeout(turn, EVERY); }
}

/** A practice run, so people can see it without downloading anything. */
function pretend(mine) {
  const total = 48 * 1024 ** 2, part = Math.min(1, (Date.now() - mine.started) / PRETEND);
  return [toFile({ id: -1, filename: 'practice.zip', bytesReceived: total * part, totalBytes: total, state: part < 1 ? 'in_progress' : 'complete' })];
}

async function openPanel() {
  if (!settings.openPanel) return;
  try { await chrome.action.openPopup(); } catch { /* it's already open, or the browser is in the background */ }
}

// ---------------------------------------------------------------- the toolbar

function paint(lift = 0) {
  const who = batch?.who ?? settings.who;
  const building = batch && ['building', 'paused', 'check'].includes(batch.phase);
  const options = { progress: building ? batch.progress : 1, lift, glow: batch?.phase === 'ready' && !batch.seen };
  const key = JSON.stringify([who, Math.floor(options.progress * 16), lift, options.glow]);
  if (key !== painted) {
    painted = key;
    const imageData = Object.fromEntries([1, 2, 3].map(scale => [16 * scale,
      drawHead(new OffscreenCanvas(1, 1), who, options, scale).getImageData(0, 0, 16 * scale, 16 * scale)]));
    chrome.action.setIcon({ imageData });
  }
  // The panel is closed most of the time, so the head has to say it when something needs a person.
  chrome.action.setBadgeText({ text: ['check', 'stopped'].includes(batch?.phase) && !(batch.phase === 'stopped' && batch.seen) ? '!' : '' });
  const [title, line] = batch?.words ?? ['Pixel Downloads', ''];
  chrome.action.setTitle({ title: line ? `${title}\n${line}` : title });
}

/** The head jumps twice when a file is ready. */
function hop(step = 0) {
  const lifts = [1, 2, 3, 2, 1, 0, 0, 1, 2, 3, 2, 1, 0];
  paint(lifts[step] ?? 0);
  if (step < lifts.length) hopping = setTimeout(hop, 70, step + 1);
}

/** Somebody saw that the file is ready, or that it stopped. The gold tile and the red mark can go. */
function lookedAt() {
  if (!['ready', 'stopped'].includes(batch?.phase) || batch.seen) return;
  batch.seen = true;
  chrome.storage.session.set({ batch });
  paint();
}

// ---------------------------------------------------------------- messages from the panel and the page

const answers = {
  /** The panel is open. Look right away, because this script may have been asleep. */
  hello() {
    lookedAt();
    if (batch?.phase === 'building') turn();
  },
  practice() {
    if (!isOver()) return;
    begin();
    batch.pretend = true;
    openPanel();
    turn();
  },
  async stop() {
    if (batch?.pretend) { batch.pretend = false; batch.ids = []; return turn(); }
    await Promise.all((batch?.ids ?? []).map(id => chrome.downloads.cancel(id).catch(() => {})));
  },
  async pause() {
    await Promise.all(batch.files.filter(file => file.state === 'in_progress').map(file => chrome.downloads.pause(file.id).catch(() => {})));
    turn();
  },
  async resume() {
    const files = batch.files.filter(file => file.paused || file.canResume);
    if (batch.phase === 'stopped') Object.assign(batch, { phase: 'building', started: 0 });
    await Promise.all(files.map(file => chrome.downloads.resume(file.id).catch(() => {})));
    turn();
  },
};

chrome.runtime.onMessage.addListener(message => {
  loaded.then(() => answers[message]?.());
});

chrome.storage.local.onChanged.addListener(async () => {
  await loaded;
  settings = { ...DEFAULTS, ...await chrome.storage.local.get() };
  hideChromeButton();
  // Somebody new was chosen. The one who is being built gets finished first.
  if (!isOver()) return;
  if (batch?.phase !== 'ready' || batch.seen) {
    batch = null;
    await chrome.storage.session.set({ batch });
  }
  paint();
});

chrome.action.setBadgeBackgroundColor({ color: '#d8264f' });
chrome.action.setBadgeTextColor({ color: '#ffffff' });

// These wake the script up when the browser starts, so the head and Chrome's button are right from the start.
chrome.runtime.onStartup.addListener(() => {});
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: 'choose.html?welcome' });
});
