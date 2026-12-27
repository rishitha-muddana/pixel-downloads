// Which color each letter in a character file gets. This is how one drawing turns into many people.

// Outline, shadow, skin, light
export const SKIN = [
  ['#8f4a3c', '#e8b49a', '#fbd9c3', '#ffeadb'],
  ['#87432f', '#dc9f78', '#f3c79f', '#ffdcb8'],
  ['#7a3c26', '#c08355', '#dda672', '#f0bf8c'],
  ['#6a3120', '#a4683d', '#c4864f', '#dba168'],
  ['#4f2318', '#7f4a2c', '#9f633b', '#b97c4e'],
  ['#34170f', '#573020', '#74452c', '#8d5a3b'],
];

// Outline, shadow, hair, light, shine
export const HAIR = {
  black: ['#120f1f', '#241f38', '#38304f', '#5b5078', '#8a80ab'],
  brown: ['#2e160f', '#54291a', '#7a4024', '#a5602f', '#d18f4e'],
  blonde: ['#6b3d10', '#c98a2c', '#efbd4a', '#ffdf7f', '#fff3bd'],
  red: ['#4f1210', '#96301c', '#cf5228', '#ee7f3d', '#ffb26b'],
  pink: ['#6b1748', '#cf4a8c', '#f57fb4', '#ffabd0', '#ffdcec'],
  blue: ['#17265e', '#2f5cb8', '#4c8fe8', '#7fbcff', '#c4e4ff'],
  purple: ['#35165e', '#6a3bb0', '#9560dc', '#bb8df5', '#e2c8ff'],
};

// Outline, shadow, scales, light, then the shadow, color and light of the spikes
export const SCALES = {
  green: ['#1d4a35', '#3f9a5a', '#63c471', '#a1e58b', '#c2502c', '#f58a3c', '#ffb765'],
  blue: ['#1b3768', '#3674c4', '#56a4ea', '#9ad4ff', '#b8406a', '#ff7f97', '#ffb4bd'],
  pink: ['#702048', '#d9588f', '#f98db6', '#ffc4d8', '#5e3aa8', '#9a70e0', '#c5a5f7'],
  teal: ['#0e4247', '#218c8c', '#3fbfb4', '#8ee8d8', '#b3452f', '#ee7350', '#ffab86'],
  purple: ['#37206b', '#7550c2', '#9d7ce6', '#c9b0fb', '#c08416', '#f5c244', '#ffe28a'],
  yellow: ['#6b4a0e', '#d1a02a', '#f4cd4c', '#ffe993', '#a33428', '#e8604a', '#ff9a7c'],
};

// The real coat colors of each breed: the coat, its markings (both outline, shadow, color, light),
// the white parts (shadow, white), and the eyes (color, light). `dark` coats get a light line for closed eyes.
const BLACK = ['#0f0d16', '#1f1b2b', '#332d44', '#544b6b'];
const WHITE = ['#e6dccd', '#fffaf0'];
const BROWN_EYES = ['#4a2a1a', '#8a5a34'];
const BLUE_EYES = ['#2f6fb8', '#8fd0ff'];
const COPPER_EYES = ['#9a4a12', '#f0a03a'];
const GREEN_EYES = ['#3f7a34', '#a6d45a'];
const YELLOW_EYES = ['#a87414', '#f4cf4a'];

export const COATS = {
  golden: {
    golden: { coat: ['#6b3a10', '#c98a34', '#e9b257', '#ffd98c'], marks: ['#6b3a10', '#a8692a', '#cf8e3c', '#eab865'], white: ['#ecd3a0', '#fff0cf'], eyes: BROWN_EYES },
    cream: { coat: ['#7a5a34', '#d9bd8a', '#f3dfb6', '#fff4da'], marks: ['#7a5a34', '#c09c64', '#e0c08a', '#f3dcae'], white: WHITE, eyes: BROWN_EYES },
    red: { coat: ['#54210c', '#a8521e', '#cf7630', '#f0a259'], marks: ['#54210c', '#87401a', '#ab5c26', '#d1823f'], white: ['#e8c08c', '#fbe0b8'], eyes: BROWN_EYES },
  },
  corgi: {
    orange: { coat: ['#6b2f10', '#cc7430', '#f09a48', '#ffc27c'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    black: { coat: BLACK, marks: ['#6b3010', '#b06428', '#d98a42', '#f3b26c'], white: WHITE, eyes: BROWN_EYES, dark: true },
    fawn: { coat: ['#6a4a24', '#c79a5c', '#e6c088', '#f8deb0'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
  },
  husky: {
    gray: { coat: ['#2e3546', '#5b667e', '#8492ab', '#b2bed2'], marks: ['#2e3546', '#5b667e', '#8492ab', '#b2bed2'], white: ['#d3dbe8', '#ffffff'], eyes: BLUE_EYES },
    black: { coat: BLACK, marks: BLACK, white: ['#d0d3e0', '#ffffff'], eyes: BLUE_EYES, dark: true },
    copper: { coat: ['#54220f', '#9a4c26', '#c46f3e', '#e59d68'], marks: ['#54220f', '#9a4c26', '#c46f3e', '#e59d68'], white: WHITE, eyes: BLUE_EYES },
  },
  frenchie: {
    fawn: { coat: ['#6a4828', '#c69a68', '#e8c294', '#f9dfb9'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    black: { coat: ['#120f18', '#2b2636', '#443d54', '#6a6180'], marks: ['#0e0c14', '#1c1824', '#2d2739', '#443c55'], white: WHITE, eyes: BROWN_EYES, dark: true },
    blue: { coat: ['#2b3140', '#565f74', '#7a859c', '#a5b0c4'], marks: ['#20242f', '#3a4152', '#535c70', '#727c92'], white: WHITE, eyes: YELLOW_EYES },
  },
  dalmatian: {
    black: { coat: ['#4a4658', '#c9c6d6', '#f4f2fa', '#ffffff'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    brown: { coat: ['#5c4334', '#d6c8ba', '#faf4ec', '#ffffff'], marks: ['#3a1a0e', '#5e2f1b', '#824a2e', '#a8704f'], white: WHITE, eyes: COPPER_EYES },
    lemon: { coat: ['#6b5a3c', '#dccfae', '#fbf5e4', '#ffffff'], marks: ['#8a5a14', '#c48e34', '#e6b558', '#f6d48c'], white: WHITE, eyes: BROWN_EYES },
  },
  poodle: {
    white: { coat: ['#5a5468', '#cfcadc', '#f3f0f9', '#ffffff'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    apricot: { coat: ['#6e3c1c', '#cc8c58', '#eab37e', '#fbd6a8'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    black: { coat: ['#100e16', '#262233', '#3e384e', '#645c7a'], marks: BLACK, white: WHITE, eyes: BROWN_EYES, dark: true },
  },
  shepherd: {
    tan: { coat: ['#56300f', '#b0722e', '#d69a4c', '#f0c07a'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    red: { coat: ['#54200c', '#a2501e', '#cc7431', '#eba05a'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    silver: { coat: ['#3a3a42', '#8d8d96', '#b9b9c0', '#dcdce2'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
  },
  shiba: {
    red: { coat: ['#6b2a0e', '#cc6a2a', '#ee9244', '#ffbb78'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
    black: { coat: BLACK, marks: ['#6b3010', '#b06428', '#d98a42', '#f3b26c'], white: ['#ecc896', '#fff0d8'], eyes: BROWN_EYES, dark: true },
    cream: { coat: ['#7a5a34', '#dcbf90', '#f5e3bf', '#fff6e0'], marks: BLACK, white: WHITE, eyes: BROWN_EYES },
  },
  siamese: {
    seal: { coat: ['#5a4030', '#d8c2a0', '#f4e6cc', '#fff8ea'], marks: ['#22130e', '#3c2419', '#573628', '#7a523f'], white: WHITE, eyes: BLUE_EYES },
    blue: { coat: ['#4a5260', '#ccd2da', '#eef1f4', '#ffffff'], marks: ['#2c3546', '#4c586e', '#6c7a94', '#94a3bb'], white: WHITE, eyes: BLUE_EYES },
    flame: { coat: ['#6e4a30', '#ead0b0', '#fdf0dc', '#fffaf0'], marks: ['#6b2a0e', '#c06a30', '#e08e4c', '#f6b67c'], white: WHITE, eyes: BLUE_EYES },
  },
  persian: {
    white: { coat: ['#5e586c', '#d0cbdb', '#f4f1f8', '#ffffff'], marks: BLACK, white: WHITE, eyes: COPPER_EYES },
    gray: { coat: ['#343846', '#6d7488', '#98a0b4', '#c3cad8'], marks: BLACK, white: WHITE, eyes: COPPER_EYES },
    ginger: { coat: ['#6b300f', '#d07c38', '#f2a458', '#ffcb8c'], marks: BLACK, white: WHITE, eyes: COPPER_EYES },
  },
  mainecoon: {
    brown: { coat: ['#3a2413', '#7e5630', '#a87a48', '#cfa470'], marks: ['#22130a', '#3f2614', '#5c3a20', '#7e5634'], white: ['#e4d2b4', '#fdf3de'], eyes: GREEN_EYES },
    silver: { coat: ['#33363f', '#82868f', '#aeb2ba', '#d8dbe0'], marks: ['#1c1e25', '#363a44', '#535864', '#7b808d'], white: WHITE, eyes: GREEN_EYES },
    red: { coat: ['#5e240c', '#bd6428', '#e08a40', '#f8b46c'], marks: ['#541c08', '#8f3f14', '#b55a22', '#d57f3f'], white: WHITE, eyes: COPPER_EYES },
  },
  bengal: {
    gold: { coat: ['#5a3310', '#c48a3c', '#e8b45c', '#fbd68c'], marks: ['#2c1408', '#4c2710', '#6b3a1a', '#8f5628'], white: ['#f0dcb0', '#fff4d8'], eyes: GREEN_EYES },
    silver: { coat: ['#34363e', '#9a9ea6', '#c6c9cf', '#e8eaed'], marks: ['#121318', '#25272f', '#3b3e49', '#5b5f6c'], white: WHITE, eyes: GREEN_EYES },
    snow: { coat: ['#6b5640', '#d9c6a8', '#f3e7d2', '#fffaf0'], marks: ['#5a3c24', '#8a6442', '#ad865e', '#c9a780'], white: WHITE, eyes: BLUE_EYES },
  },
  british: {
    blue: { coat: ['#2c3344', '#5c6980', '#8492aa', '#adb9cc'], marks: BLACK, white: WHITE, eyes: COPPER_EYES },
    cream: { coat: ['#735231', '#d8b888', '#f2dab0', '#fff0d4'], marks: BLACK, white: WHITE, eyes: COPPER_EYES },
    black: { coat: ['#100e16', '#26222f', '#3e384a', '#625a74'], marks: BLACK, white: WHITE, eyes: COPPER_EYES, dark: true },
  },
  ragdoll: {
    seal: { coat: ['#5a4030', '#d8c4a6', '#f3e7d0', '#fff9ee'], marks: ['#2c1a12', '#54382a', '#775545', '#9d7a68'], white: WHITE, eyes: BLUE_EYES },
    blue: { coat: ['#4a5262', '#c8d0da', '#ecf0f4', '#ffffff'], marks: ['#333d50', '#5f6d86', '#8595ae', '#aebacd'], white: ['#dfe5ec', '#ffffff'], eyes: BLUE_EYES },
    flame: { coat: ['#6e4a30', '#ead2b4', '#fdf1de', '#fffaf0'], marks: ['#6b2a0e', '#d07c3e', '#efa462', '#fcc994'], white: WHITE, eyes: BLUE_EYES },
  },
  sphynx: {
    pink: { coat: ['#7a4038', '#d99c8e', '#f3c1b2', '#ffdfd4'], marks: BLACK, white: WHITE, eyes: GREEN_EYES },
    gray: { coat: ['#3a3a48', '#7c7c90', '#a6a6ba', '#cdcddc'], marks: BLACK, white: WHITE, eyes: YELLOW_EYES },
    cream: { coat: ['#7a5a40', '#dcb894', '#f5d9ba', '#ffeeda'], marks: BLACK, white: WHITE, eyes: BLUE_EYES },
  },
  tabby: {
    ginger: { coat: ['#6b2c0c', '#d5782c', '#f59f48', '#ffc87e'], marks: ['#6b2408', '#a84e16', '#cf6c24', '#eb9242'], white: WHITE, eyes: GREEN_EYES },
    gray: { coat: ['#2f333e', '#767c8a', '#a1a8b6', '#ccd1da'], marks: ['#1a1d25', '#3c414d', '#5a606e', '#80879a'], white: WHITE, eyes: GREEN_EYES },
    brown: { coat: ['#3c2412', '#8a6038', '#b3854f', '#d8ae78'], marks: ['#23130a', '#452a16', '#644022', '#885c36'], white: WHITE, eyes: YELLOW_EYES },
  },
};

const BANDANAS = [
  ['#5c1c33', '#c33f5c', '#ee6a78', '#ffa29c'],
  ['#17265e', '#2f5cb8', '#4c8fe8', '#7fbcff'],
  ['#0f4048', '#1f8a8c', '#39bdb2', '#86e6d2'],
];

const HOODIES = {
  lilac: ['#33265e', '#6a52b0', '#8f77d8', '#b7a3f2'],
  coral: ['#5c1c33', '#c33f5c', '#ee6a78', '#ffa29c'],
  teal: ['#0f4048', '#1f8a8c', '#39bdb2', '#86e6d2'],
  yellow: ['#6b3d10', '#cf8a2a', '#f5b83f', '#ffdd7d'],
};

// A hoodie that looks good next to the hair
const HOODIE_FOR = { black: 'coral', brown: 'teal', blonde: 'lilac', red: 'lilac', pink: 'teal', blue: 'yellow', purple: 'yellow' };

const EYES = [['#23507a', '#6fb4e8'], ['#2f6340', '#7cc48a'], ['#5a2f1c', '#b87842'], ['#54301a', '#b0743c'], ['#4a2614', '#a5683a'], ['#3f2012', '#9a6038']];
const CHEEKS = ['#f58a94', '#ee7f7c', '#e0705f', '#c9573f', '#a8432f', '#8f3a30'];

/** The colors somebody can have: hair for people, scales for dinosaurs, coats for dogs and cats. */
export const colorsOf = ({ type, kind }) => Object.keys({ girl: HAIR, boy: HAIR, dino: SCALES }[type] ?? COATS[kind]);

const rgb = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));

/** Every letter and its color, for one character. */
export function colorsFor(who) {
  const colors = { w: '#ffffff', x: '#1c1530', D: '#c9a878', E: '#fff1d2', F: '#ffffff', V: '#ff8a96' };
  const fill = (letters, list) => [...letters].forEach((letter, i) => { colors[letter] = list[i]; });

  if (who.type === 'dino') {
    fill('abcdABC', SCALES[who.color]);
    fill('GHvuyz', ['#e6cfa0', '#fff0cc', '#ff9aa0', '#6e2438', '#4a3a8f', '#8f86e8']);
  } else if (who.type === 'dog' || who.type === 'cat') {
    const { coat, marks, white, eyes, dark } = COATS[who.kind][who.color];
    fill('abcd', coat);
    fill('npqP', marks);
    fill('GH', white);
    fill('yz', eyes);
    fill('jklm', BANDANAS[colorsOf(who).indexOf(who.color)]);
    fill('ABvVuro', ['#c25f74', '#f39aa6', '#ff9d9a', '#ff7f92', '#4a1a24', '#6a6078', dark ? '#a79dc4' : '#1c1530']);
  } else {
    fill('abcd', SKIN[who.skin]);
    fill('efghi', HAIR[who.color]);
    fill('jklm', HOODIES[HOODIE_FOR[who.color]]);
    fill('npqP', ['#1a2146', '#2c3a78', '#40539f', '#5b70c2']);
    fill('ABC', ['#a82e5c', '#ff6f9c', '#ffb0c8']);
    fill('yz', EYES[who.skin]);
    const orange = (who.skin + Object.keys(HAIR).indexOf(who.color)) % 2;
    fill('rst', ['#3a3350', orange ? '#ff8f3f' : '#f2f0ff', '#ffffff']);
    colors.v = CHEEKS[who.skin];
    colors.u = who.skin > 3 ? '#33101a' : '#7a2a38';
  }
  return Object.fromEntries(Object.entries(colors).map(([letter, hex]) => [letter, rgb(hex)]));
}
