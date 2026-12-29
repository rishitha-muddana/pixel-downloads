// The small panel that drops down when somebody clicks the head in the toolbar.
import { drawHead } from './draw.js';
import { Stage } from './stage.js';
import { DEFAULTS, isSame, nameOf } from './who.js';

const $ = id => document.getElementById(id);
const stage = new Stage($('stage'));
const tell = message => chrome.runtime.sendMessage(message);

let settings = DEFAULTS, batch = null;
let who = null; // who is on the stage
let shown = 0; // how much is built on the stage, which follows the real progress smoothly

// ---------------------------------------------------------------- words and buttons

const BUTTONS = {
  building: [['Pause', () => tell('pause')], ['Cancel', () => tell('stop')]],
  paused: [['Resume', goOn, 'main'], ['Cancel', () => tell('stop')]],
  check: [['See warning', allDownloads, 'main'], ['Cancel', () => tell('stop')]],
  ready: [['Open', openFile, 'main'], ['Show in folder', showFile]],
  stopped: [['Try again', goOn, 'main']],
};

/** The browser only tries a broken download again for a person who just clicked, and only this window knows about the click. */
function goOn() {
  for (const file of batch.files) if (file.paused || file.canResume) chrome.downloads.resume(file.id).catch(() => {});
}

const doneFiles = () => batch.files.filter(file => file.state === 'complete');

function allDownloads() {
  chrome.tabs.create({ url: 'chrome://downloads' });
  window.close();
}

async function openFile() {
  const [file] = doneFiles();
  try { await chrome.downloads.open(file.id); window.close(); } catch { $('line').textContent = 'It isn\'t there any more'; }
}

async function showFile() {
  const [file] = doneFiles();
  const [item] = await chrome.downloads.search({ id: file.id });
  if (item?.exists) chrome.downloads.show(file.id);
  else chrome.downloads.showDefaultFolder();
}

let buttonsFor = '';
function write() {
  const phase = batch?.phase;
  const [title, line] = batch?.words ?? [nameOf(who), 'Ready for your next download'];
  if ($('title').textContent !== title) { $('title').textContent = title; $('title').title = title; }
  if ($('line').textContent !== line) $('line').textContent = line;
  $('stage').setAttribute('aria-label', phase === 'building' ? `${nameOf(who)}, being built` : nameOf(who));

  let buttons = BUTTONS[phase] ?? [];
  if (batch?.pretend) buttons = phase === 'building' ? [buttons[1]] : [];
  else if (phase === 'ready' && doneFiles().length > 1) buttons = [['Show in folder', showFile, 'main']];
  else if (phase === 'stopped' && !batch.files.some(file => file.canResume)) buttons = [];
  const key = buttons.map(([label]) => label).join();
  if (key === buttonsFor) return;
  buttonsFor = key;
  $('actions').replaceChildren(...buttons.map(([label, run, look]) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.className = look ?? '';
    button.onclick = run;
    return button;
  }));
}

// ---------------------------------------------------------------- who gets built

function drawDice(canvas) {
  canvas.width = canvas.height = 16;
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffd35c';
  context.fillRect(2, 2, 12, 12);
  context.fillStyle = '#2b1c05';
  for (const [x, y] of [[4, 4], [10, 4], [7, 7], [4, 10], [10, 10]]) context.fillRect(x, y, 2, 2);
}

function drawChoices() {
  const choices = [['girl', 'Girl'], ['boy', 'Boy'], ['dino', 'Dinosaur'], ['dog', 'Dog'], ['cat', 'Cat'], ['random', 'Random every time']];
  $('choices').replaceChildren(...choices.map(([type, label]) => {
    const button = document.createElement('button'), canvas = document.createElement('canvas');
    const someone = settings.last[type];
    if (someone) drawHead(canvas, someone); else drawDice(canvas);
    button.append(canvas);
    button.title = button.ariaLabel = label;
    button.setAttribute('aria-pressed', type === 'random' ? settings.random : !settings.random && settings.who.type === type);
    button.onclick = () => chrome.storage.local.set(someone ? { who: someone, random: false } : { random: true });
    return button;
  }));
}

// "Change" swaps the words for the choices, in the same place.
function change(choosing) {
  $('now').hidden = choosing;
  $('choices').hidden = !choosing;
  $('change').textContent = choosing ? 'Done' : 'Change';
  $('more').textContent = choosing ? 'See everyone' : 'All downloads';
  $('change').onclick = () => change(!choosing);
  $('more').onclick = choosing ? () => { chrome.tabs.create({ url: 'choose.html' }); window.close(); } : allDownloads;
}
change(false);

// ---------------------------------------------------------------- the stage

let last = 0;
function frame(time) {
  requestAnimationFrame(frame);
  if (!who || time - last < 30) return;
  const passed = Math.min(100, time - last);
  last = time;
  const since = batch?.finished ? Date.now() - batch.finished : Infinity;
  if (!batch || batch.phase === 'ready') {
    // Finish the last few pixels first, even if the file was quicker than the drawing.
    if (batch && shown < 1) stage.build(shown = Math.min(1, shown + passed / 350));
    else stage.live(Date.now(), since);
  } else if (batch.phase === 'stopped') stage.crumble(batch.progress, since / 1100);
  else stage.build(shown += (batch.progress - shown) * Math.min(1, passed / 160));
}

function update() {
  const next = batch?.who ?? settings.who;
  if (!isSame(next, who)) { who = next; stage.cast(who); }
  if (!batch) shown = 0;
  write();
}

async function start() {
  const [stored, session] = await Promise.all([chrome.storage.local.get(), chrome.storage.session.get('batch')]);
  settings = { ...DEFAULTS, ...stored };
  batch = session.batch ?? null;
  shown = batch?.progress ?? 0;
  drawChoices();
  update();
  requestAnimationFrame(frame);
  tell('hello');
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'session' && changes.batch) {
    const before = batch;
    batch = changes.batch.newValue ?? null;
    if (batch && batch.started !== before?.started) shown = 0;
    if (['ready', 'stopped'].includes(batch?.phase) && !batch.seen) tell('hello');
    update();
  }
  if (area === 'local') {
    for (const [key, { newValue }] of Object.entries(changes)) settings = { ...settings, [key]: newValue ?? DEFAULTS[key] };
    drawChoices();
    update();
  }
});

start();
