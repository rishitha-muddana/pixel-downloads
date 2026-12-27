// The page where people choose who gets built. It also says hello after installing.
import { Wall } from './wall.js';
import { DEFAULTS } from './who.js';

const $ = id => document.getElementById(id);
const read = async () => ({ ...DEFAULTS, ...await chrome.storage.local.get() });
const change = settings => chrome.storage.local.set(settings);

const settings = await read();
const wall = new Wall($('wall'), settings, change);
for (const name of ['openPanel', 'hideChrome']) $(name).onchange = () => change({ [name]: $(name).checked });

function showSettings(now) {
  for (const name of ['openPanel', 'hideChrome']) $(name).checked = now[name];
}
showSettings(settings);

chrome.storage.local.onChanged.addListener(async () => {
  const now = await read();
  wall.show(now);
  showSettings(now);
});

$('practice').onclick = () => chrome.runtime.sendMessage('practice');

// The head has to be on the toolbar, or there is nothing to watch.
async function checkPin() {
  const { isOnToolbar } = await chrome.action.getUserSettings();
  $('pin').hidden = isOnToolbar;
  if (!isOnToolbar) setTimeout(checkPin, 1000);
}
checkPin();
