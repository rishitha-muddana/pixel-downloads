// The page: a small browser to play with, the wall of characters and the install steps.
import { drawHead, drawWhole } from './extension/draw.js';
import { Stage } from './extension/stage.js';
import { Wall } from './extension/wall.js';
import { anybody, DEFAULTS } from './extension/who.js';

const $ = id => document.getElementById(id);

// ---------------------------------------------------------------- the small browser

const TAKES = 5200; // how long a pretend download takes, in milliseconds
const stage = new Stage($('stage')), head = $('head').firstElementChild;
const files = [...document.querySelectorAll('[data-file]')];
let settings = DEFAULTS, who = settings.who;
let download = null; // { name, size, started }
let finished = null;

function open(yes) {
  $('panel').classList.toggle('closed', !yes);
  $('head').ariaExpanded = yes;
}

function write(title, line) {
  if ($('title').textContent !== title) $('title').textContent = title;
  if ($('line').textContent !== line) $('line').textContent = line;
}

function begin(name = 'trip-photos.zip', size = 48) {
  if (settings.random) who = anybody(who);
  else who = settings.who;
  stage.cast(who);
  download = { name, size, started: performance.now() };
  finished = null;
  $('head').classList.remove('ready');
  files.forEach(file => { file.disabled = true; });
}

function frame(now) {
  requestAnimationFrame(frame);
  if (download) {
    const time = Math.min(1, (now - download.started) / TAKES);
    const progress = Math.max(0, Math.min(1, time + 0.02 * Math.sin(time * 19) * (1 - time)));
    stage.build(progress);
    drawHead(head, who, { progress });
    write(download.name, `${Math.round(progress * download.size)} MB of ${download.size} MB`);
    if (time === 1) {
      write(download.name, 'Your file is ready');
      $('head').classList.add('ready');
      files.forEach(file => { file.disabled = false; });
      download = null;
      finished = Date.now();
      setTimeout(() => { if (away && !download) open(false); }, 4500);
    }
  } else stage.live(Date.now(), finished ? Date.now() - finished : Infinity);
}

files.forEach(file => { file.onclick = () => begin(file.dataset.file, Number(file.dataset.size)); });
$('head').onclick = () => open($('panel').classList.contains('closed'));

// ---------------------------------------------------------------- the wall

// The panel comes along when the small browser is out of sight, so nobody misses the building.
let away = false;
new IntersectionObserver(([{ isIntersecting }]) => {
  away = !isIntersecting;
  $('panel').classList.toggle('away', away);
  if (!download) open(false);
}).observe(document.querySelector('.browser'));

const wall = new Wall($('wall'), settings, change => {
  settings = { ...settings, ...change };
  wall.show(settings);
  begin();
  open(true);
});

for (const someone of [settings.last.cat, settings.last.girl, settings.last.boy, settings.last.dog]) {
  drawWhole($('crew').appendChild(document.createElement('canvas')), someone);
}
begin();
requestAnimationFrame(frame);

// ---------------------------------------------------------------- how to install it

const UNZIP = {
  windows: 'Right-click <b>PixelDownloads.zip</b> in your Downloads folder, choose <b>Extract All</b>, then <b>Extract</b>.',
  mac: 'Double-click <b>PixelDownloads.zip</b> in your Downloads folder. Safari may have done this for you already.',
  chromebook: 'Open the <b>Files</b> app, right-click <b>PixelDownloads.zip</b> and choose <b>Extract all</b>.',
  linux: 'Right-click <b>PixelDownloads.zip</b> in your file manager and choose <b>Extract</b>.',
};
const PIN = 'Click the puzzle piece next to the address bar, then the pin next to <b>Pixel Downloads</b>.';
const BROWSERS = {
  chrome: { address: 'chrome://extensions', switch: 'It\'s a switch at the top right of the page.', pin: PIN },
  edge: { address: 'edge://extensions', switch: 'It\'s a switch in the menu on the left side of the page.', pin: 'Click the puzzle piece next to the address bar, then the eye next to <b>Pixel Downloads</b>.' },
  brave: { address: 'brave://extensions', switch: 'It\'s a switch at the top right of the page.', pin: PIN },
  opera: { address: 'opera://extensions', switch: 'It\'s a switch at the top right of the page.', pin: 'Click the cube next to the address bar, then the pin next to <b>Pixel Downloads</b>.' },
  vivaldi: { address: 'vivaldi://extensions', switch: 'It\'s a switch at the top right of the page.', pin: 'The head shows up next to the address bar by itself.' },
};

function guess() {
  const agent = navigator.userAgent;
  $('system').value = /CrOS/.test(agent) ? 'chromebook' : /Mac/.test(agent) ? 'mac' : /Linux|X11/.test(agent) && !/Android/.test(agent) ? 'linux' : 'windows';
  $('browser').value = /Edg\//.test(agent) ? 'edge' : /OPR\//.test(agent) ? 'opera' : navigator.brave ? 'brave' : 'chrome';
}

function showSteps() {
  const browser = BROWSERS[$('browser').value];
  $('unzip').innerHTML = UNZIP[$('system').value];
  $('copy').textContent = browser.address;
  $('switch').textContent = browser.switch;
  $('pin').innerHTML = browser.pin;
}

$('system').onchange = $('browser').onchange = showSteps;
$('copy').onclick = async () => {
  const { address } = BROWSERS[$('browser').value];
  try {
    await navigator.clipboard.writeText(address);
    $('copy').textContent = 'Copied. Now paste it above';
  } catch { getSelection().selectAllChildren($('copy')); }
  setTimeout(showSteps, 2200);
};
guess();
showSteps();
