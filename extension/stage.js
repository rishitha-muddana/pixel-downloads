// The little stage in the panel: pixels fall down and stack up into somebody, who then jumps and waves.
import { WIDTH } from './characters/index.js';
import { colorsFor } from './colors.js';
import { stamp } from './draw.js';
import { picturesOf } from './who.js';

export const STAGE_WIDTH = 56;
export const STAGE_HEIGHT = 74;
const LEFT = 4, TOP = 5, GRASS = 65; // room above the tallest ears, for jumping
const FALL = 0.07; // how much of the download one pixel needs to fall
const PARTY = 3000; // how long somebody jumps and waves, in milliseconds

const hex = color => [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16));
const SKY = ['#1f1838', '#281f49', '#33285c', '#41336f', '#523f80'].map(hex);
const GROUND = ['#8fe0a0', '#4fb87a', '#2f8a66', '#5a3b46', '#46303d'].map(hex);
const STARS = [[6, 6], [13, 12], [49, 8], [44, 17], [4, 27], [52, 30], [2, 45], [53, 48], [38, 3], [22, 4]];
const SPARKLES = ['#ffe27a', '#ffffff', '#ff9ac0'].map(hex);

export class Stage {
  constructor(canvas) {
    canvas.width = STAGE_WIDTH;
    canvas.height = STAGE_HEIGHT;
    this.context = canvas.getContext('2d');
    this.scenery = this.#paintScenery();
    this.calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  /** Picks who is on the stage, and in which order the pixels arrive. */
  cast(who) {
    this.who = who;
    this.colors = colorsFor(who);
    const letters = picturesOf(who).stand;
    this.pixels = [...letters]
      .map((letter, i) => ({ letter, x: i % WIDTH, y: Math.floor(i / WIDTH) }))
      .filter(pixel => pixel.letter !== '.')
      .map(pixel => ({ ...pixel, color: this.colors[pixel.letter], order: pixel.y + Math.random() * 4.5 }))
      .sort((a, b) => b.order - a.order);
    this.pixels.forEach((pixel, i) => { pixel.starts = i / this.pixels.length * (1 - FALL); });
  }

  /** The character, built up to `progress` (0 to 1). */
  build(progress) {
    const image = this.#blank();
    const landed = pixel => (progress - pixel.starts) / FALL;
    for (const pixel of this.pixels) if (landed(pixel) < 1) this.#mix(image, pixel.x + LEFT, pixel.y + TOP, [190, 176, 240], 0.17);
    for (const pixel of this.pixels) {
      const at = landed(pixel);
      if (at >= 1) this.#mix(image, pixel.x + LEFT, pixel.y + TOP, pixel.color, 1);
      else if (at > 0 && !this.calm) this.#mix(image, pixel.x + LEFT, TOP + Math.round(pixel.y - (1 - at * at) * (pixel.y + 14)), pixel.color, 1);
    }
    this.context.putImageData(image, 0, 0);
  }

  /** The character falls apart, for a download that failed. `at` goes from 0 to 1. */
  crumble(progress, at) {
    const image = this.#blank();
    for (const pixel of this.pixels) {
      if (pixel.starts > progress) continue;
      const drop = this.calm ? (at < 1 ? 0 : 60) : Math.max(0, at * 1.5 - pixel.y / 130) ** 2 * 70;
      const y = pixel.y + TOP + drop;
      if (y < GRASS + 1) this.#mix(image, pixel.x + LEFT, Math.round(y), pixel.color, 1);
    }
    this.context.putImageData(image, 0, 0);
  }

  /** The finished character. `since` is how long ago it was finished, or Infinity for one that just stands there. */
  live(time, since = Infinity) {
    const image = this.#blank(), pictures = picturesOf(this.who);
    const party = since < PARTY;
    let pose = 'stand', lift = 0;
    if (party) {
      pose = Math.floor(since / 190) % 2 ? 'wave' : 'waveBack';
      if (!this.calm && since > 130 && since < 1570) lift = Math.round(Math.sin((since - 130) % 720 / 720 * Math.PI) * 6);
    } else if (!this.calm) {
      if (time % 3300 < 130) pose = 'blink';
      else if (Math.floor(time / 620) % 2) pose = 'breathe';
    }
    const narrow = lift > 2 ? 3 : 0;
    for (let x = LEFT + 10 + narrow; x < LEFT + 38 - narrow; x++) this.#mix(image, x, GRASS, GROUND[2], 1);
    const flash = party && since < 130 && !this.calm;
    stamp(image, pictures[pose], WIDTH, this.colors, LEFT, TOP - lift, flash ? () => [255, 255, 255] : null);
    if (party && !this.calm) this.#sparkle(image, since);
    this.context.putImageData(image, 0, 0);
  }

  #sparkle(image, since) {
    for (let i = 0; i < 9; i++) {
      const age = (since / 900 + i * 0.37) % 1;
      if (age > 0.7) continue;
      const angle = i * 2.4, far = 20 + i % 3 * 3 + age * 4;
      const x = Math.round(28 + Math.cos(angle) * far * 1.05), y = Math.round(34 + Math.sin(angle) * far * 0.9);
      const points = age > 0.15 && age < 0.5 ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0]];
      for (const [dx, dy] of points) if (y + dy < GRASS) this.#mix(image, x + dx, y + dy, SPARKLES[i % 3], 1);
    }
  }

  #blank() {
    return new ImageData(new Uint8ClampedArray(this.scenery.data), STAGE_WIDTH, STAGE_HEIGHT);
  }

  #mix(image, x, y, color, amount) {
    if (x < 0 || y < 0 || x >= STAGE_WIDTH || y >= STAGE_HEIGHT) return;
    const at = (y * STAGE_WIDTH + x) * 4;
    for (let i = 0; i < 3; i++) image.data[at + i] += (color[i] - image.data[at + i]) * amount;
    image.data[at + 3] = 255;
  }

  #paintScenery() {
    const image = new ImageData(STAGE_WIDTH, STAGE_HEIGHT);
    for (let y = 0; y < STAGE_HEIGHT; y++) for (let x = 0; x < STAGE_WIDTH; x++) {
      if (y < GRASS) {
        const band = y / (GRASS + 1) * 4.6, whole = Math.floor(band), rest = band - whole;
        const next = rest > 0.8 || (rest > 0.5 && (x + y) % 2);
        this.#mix(image, x, y, SKY[Math.min(4, whole + (next ? 1 : 0))], 1);
      } else {
        const deep = y - GRASS;
        const color = [x * 7 % 5 < 2 ? 0 : 1, 1, x * 3 % 4 ? 2 : 1, x * 5 % 7 < 3 ? 2 : 3][deep] ?? ((x * 11 + y * 5) % 9 < 2 ? 4 : 3);
        this.#mix(image, x, y, GROUND[color], 1);
      }
    }
    STARS.forEach(([x, y], i) => this.#mix(image, x, y, i % 3 ? [143, 130, 196] : [233, 224, 255], 1));
    return image;
  }
}
