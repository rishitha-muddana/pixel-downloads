// Everyone you can build. To add someone, copy one of these files, change the letters and add it here.
import girlLong from './girl-long.js';
import girlCurly from './girl-curly.js';
import girlBuns from './girl-buns.js';
import boySpiky from './boy-spiky.js';
import boyCurly from './boy-curly.js';
import boySwept from './boy-swept.js';
import trex from './trex.js';
import trike from './trike.js';
import stego from './stego.js';
import brachio from './brachio.js';
import ankylo from './ankylo.js';
import para from './para.js';
import golden from './golden.js';
import corgi from './corgi.js';
import husky from './husky.js';
import frenchie from './frenchie.js';
import dalmatian from './dalmatian.js';
import poodle from './poodle.js';
import shepherd from './shepherd.js';
import shiba from './shiba.js';
import siamese from './siamese.js';
import persian from './persian.js';
import mainecoon from './mainecoon.js';
import bengal from './bengal.js';
import british from './british.js';
import ragdoll from './ragdoll.js';
import sphynx from './sphynx.js';
import tabby from './tabby.js';

export const WIDTH = 48;
export const HEIGHT = 64;
export const HEAD = 16;

// The files are easy to read with one row per line. Drawing is easier without the line breaks.
const flat = pictures => Object.fromEntries(
  Object.entries(pictures).map(([pose, rows]) => [pose, rows.replace(/\s/g, '')]));

export const PICTURES = Object.fromEntries(Object.entries({
  'girl-long': girlLong, 'girl-curly': girlCurly, 'girl-buns': girlBuns,
  'boy-spiky': boySpiky, 'boy-curly': boyCurly, 'boy-swept': boySwept,
  trex, trike, stego, brachio, ankylo, para,
  golden, corgi, husky, frenchie, dalmatian, poodle, shepherd, shiba,
  siamese, persian, mainecoon, bengal, british, ragdoll, sphynx, tabby,
}).map(([name, pictures]) => [name, flat(pictures)]));

export const HAIRSTYLES = {
  girl: { long: 'Long', curly: 'Curly', buns: 'Buns' },
  boy: { spiky: 'Spiky', curly: 'Curly', swept: 'Swept' },
};

// Dinosaurs, dogs and cats come in different kinds.
export const KINDS = {
  dino: {
    trex: 'T. rex', trike: 'Triceratops', stego: 'Stegosaurus',
    brachio: 'Brachiosaurus', ankylo: 'Ankylosaurus', para: 'Parasaurolophus',
  },
  dog: {
    golden: 'Golden Retriever', corgi: 'Corgi', husky: 'Husky', frenchie: 'French Bulldog',
    dalmatian: 'Dalmatian', poodle: 'Poodle', shepherd: 'German Shepherd', shiba: 'Shiba Inu',
  },
  cat: {
    siamese: 'Siamese', persian: 'Persian', mainecoon: 'Maine Coon', bengal: 'Bengal',
    british: 'British Shorthair', ragdoll: 'Ragdoll', sphynx: 'Sphynx', tabby: 'Tabby',
  },
};
