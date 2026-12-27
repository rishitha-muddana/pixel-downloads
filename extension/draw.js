// Turns the letters of a character into pixels.
import { HEAD, HEIGHT, WIDTH } from './characters/index.js';
import { colorsFor } from './colors.js';
import { picturesOf } from './who.js';

/** Puts a picture into an ImageData. `tint` can change a pixel's color, or leave it out with null. */
export function stamp(image, letters, width, colors, left, top, tint) {
  const { data, width: W, height: H } = image;
  for (let i = 0; i < letters.length; i++) {
    if (letters[i] === '.') continue;
    const column = i % width, row = Math.floor(i / width);
    const x = left + column, y = top + row;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const color = tint ? tint(colors[letters[i]], column, row) : colors[letters[i]];
    if (!color) continue;
    const at = (y * W + x) * 4;
    data[at] = color[0];
    data[at + 1] = color[1];
    data[at + 2] = color[2];
    data[at + 3] = 255;
  }
}

/** The whole character, standing still. */
export function drawWhole(canvas, who) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  const image = context.createImageData(WIDTH, HEIGHT);
  stamp(image, picturesOf(who).stand, WIDTH, colorsFor(who), 0, 0);
  context.putImageData(image, 0, 0);
}

/**
 * The small head for the toolbar, 16 by 16 pixels. It fills up from the bottom as `progress` goes
 * from 0 to 1. `lift` moves it up by a few pixels, and `glow` puts a gold tile behind it.
 */
export function headImage(who, { progress = 1, lift = 0, glow = false } = {}) {
  const image = new ImageData(HEAD, HEAD);
  const letters = picturesOf(who).head;
  const filled = [...letters].flatMap((letter, i) => letter === '.' ? [] : [Math.floor(i / HEAD)]);
  const first = Math.min(...filled), last = Math.max(...filled), tall = last - first + 1;

  if (glow) {
    for (let y = 0; y < HEAD; y++) for (let x = 0; x < HEAD; x++) {
      const corner = (x === 0 || x === 15) && (y === 0 || y === 15);
      if (!corner) image.data.set([255, 211, 92, 255], (y * HEAD + x) * 4);
    }
  }
  stamp(image, letters, HEAD, colorsFor(who), 0, Math.floor((HEAD - tall) / 2) - first - lift, (color, _, row) => {
    if (1 - (row - first) / tall <= progress + 1e-6) return color;
    const gray = (color[0] + color[1] + color[2]) / 3 * 0.35 + 96;
    return [gray, gray - 6, gray + 4];
  });
  return image;
}

/** The same head on a canvas, with every pixel `size` pixels big so it stays sharp. */
export function drawHead(canvas, who, options, size = 1) {
  canvas.width = canvas.height = HEAD * size;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const image = headImage(who, options);
  for (let y = 0; y < HEAD; y++) for (let x = 0; x < HEAD; x++) {
    const [r, g, b, a] = image.data.slice((y * HEAD + x) * 4, (y * HEAD + x) * 4 + 4);
    if (!a) continue;
    context.fillStyle = `rgb(${r} ${g} ${b})`;
    context.fillRect(x * size, y * size, size, size);
  }
  return context;
}
