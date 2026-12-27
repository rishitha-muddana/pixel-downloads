// Who gets built: a small object like { type: 'girl', hair: 'long', color: 'pink', skin: 3 }
// or { type: 'dog', kind: 'corgi', color: 'orange' }.
import { HAIRSTYLES, KINDS, PICTURES } from './characters/index.js';
import { colorsOf, SKIN } from './colors.js';

export const FIRST = {
  girl: { type: 'girl', hair: 'long', color: 'pink', skin: 3 },
  boy: { type: 'boy', hair: 'curly', color: 'black', skin: 2 },
  dino: { type: 'dino', kind: 'trex', color: 'green' },
  dog: { type: 'dog', kind: 'corgi', color: 'orange' },
  cat: { type: 'cat', kind: 'siamese', color: 'seal' },
};

export const DEFAULTS = {
  who: FIRST.girl, // the one who gets built
  last: FIRST, // the last one of every type that somebody chose
  random: false, // somebody else every time
  openPanel: false, // open the panel by itself when a download starts
  hideChrome: true, // hide Chrome's own download button
};

export const picturesOf = who => PICTURES[who.kind ?? `${who.type}-${who.hair}`];

export const isSame = (a, b) => Boolean(a && b) &&
  ['type', 'kind', 'hair', 'color', 'skin'].every(key => a[key] === b[key]);

export function nameOf({ type, kind, color }) {
  if (type === 'dino') return `${KINDS.dino[kind]} in ${color}`;
  if (KINDS[type]) return `${KINDS[type][kind]} with a ${color} coat`;
  return `${type === 'girl' ? 'Girl' : 'Boy'} with ${color} hair`;
}

/** Everyone of one type, row by row: every skin with every hair color, or every color of every kind. */
export function everyone(type, hair) {
  if (!KINDS[type]) return [...SKIN.keys()].flatMap(skin => colorsOf({ type }).map(color => ({ type, hair, color, skin })));
  const kinds = Object.keys(KINDS[type]), rows = colorsOf({ type, kind: kinds[0] }).length;
  return Array.from({ length: rows }, (_, row) => kinds.map(kind => ({ type, kind, color: colorsOf({ type, kind })[row] }))).flat();
}

const oneOf = list => list[Math.floor(Math.random() * list.length)];

/** Anybody at all, but never the same one twice in a row. */
export function anybody(except) {
  const type = oneOf(Object.keys(FIRST));
  const who = oneOf(everyone(type, HAIRSTYLES[type] && oneOf(Object.keys(HAIRSTYLES[type]))));
  return isSame(who, except) ? anybody(except) : who;
}
