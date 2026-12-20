// The four layers (−2…+1) for light and dark: −1 is the default surface, −2 is a −1 cut into a −1,
// +1 is for what floats and for knobs. Every shadow has 6 entries in a fixed order,
// so any layer animates into any other. Knobs set per direction: --depth, --hl (top highlight), --ring.
const off = 'var(--off)';
const ink = (a, k = 'depth') => `rgb(var(--ink) / calc(${a} * var(--${k})))`;
const white = (a, k = 'hl') => `rgb(255 255 255 / calc(${a} * var(--${k})))`;
const black = (a, k = 'depth') => `rgb(0 0 0 / calc(${a} * var(--${k})))`;

// Warm off-white neutrals: a mid ground, wells a step darker, and light floats above it. The dark
// ground sits a little above Linear's so softened text keeps its contrast. The −1 fills come from
// CONTEXTS below, because a well's tone depends on what it is cut into.
const light = {
  '--ink': '36 30 24',
  /* Shape-engine paint bundles: fill top/bottom, inner ring, edge highlight/shade, inner shadow, outer drop. */
  '--n1-ring': `${ink(0.05, 'ring')}`,
  '--n1-hl': 'transparent',
  '--n1-shade': 'transparent',
  '--g0-top': '#eceae6',
  '--g0-bot': '#eceae6',
  '--g0-ring': `${ink(0.065, 'ring')}`,
  '--g0-hl': 'transparent',
  '--g0-shade': 'transparent',
  '--g0-inset': 'transparent',
  '--g0-drop': 'drop-shadow(0 0 0 transparent)',
  '--p1-top': '#f9f7f3',
  '--p1-bot': 'color-mix(in oklab, #f9f7f3, #e6e3df calc(var(--grad) * 26%))',
  '--p1-ring': `${ink(0.1, 'ring')}`,
  '--p1-hl': `${white(1)}`,
  '--p1-shade': `${ink(0.06)}`,
  '--p1-inset': 'transparent',
  '--p1-drop': `drop-shadow(0 1px 1px ${ink(0.07)}) drop-shadow(0 3px 5px ${ink(0.06)})`,
  '--p1-drop-hover': `drop-shadow(0 1px 1px ${ink(0.09)}) drop-shadow(0 2px 4px ${ink(0.08)})`,
  '--p1-hover-top': '#f9f7f3',
  '--p1-hover-bot': 'color-mix(in oklab, #f9f7f3, #dedbd7 calc(var(--grad) * 40% + 6%))',
  '--p1-hover-ring': `${ink(0.13, 'ring')}`,
  '--p1-hover-hl': `${white(1)}`,
  '--p1-hover-shade': `${ink(0.1)}`,
  '--f1-top': '#f4f2ee',
  '--f1-bot': '#f4f2ee',
  '--f1-ring': `${ink(0.09, 'ring')}`,
  '--f1-hl': `${white(1)}`,
  '--f1-shade': 'transparent',
  '--f1-inset': 'transparent',
  '--f1-drop': `drop-shadow(0 1px 2px ${ink(0.06)}) drop-shadow(0 3px 6px ${ink(0.05)})`,
  // Modal floats (dialogs, drawers) share the float fill; a deeper shadow keeps menus opened from them apart.
  '--f1-drop-lift': `drop-shadow(0 1px 3px ${ink(0.06)}) drop-shadow(0 10px 20px ${ink(0.08)})`,
  '--l-0-bg': '#eceae6',
  '--l-0': [off, off, `inset 0 0 0 1px ${ink(0.06, 'ring')}`, off, off, off],
  '--l-p1-bg':
    'linear-gradient(#f9f7f3, color-mix(in oklab, #f9f7f3, #e6e3df calc(var(--grad) * 22%)))',
  '--l-p1': [
    `inset 0 1px 0 0 ${white(1)}`,
    `inset 0 -1px 0 0 ${ink(0.04)}`,
    off,
    `0 0 0 1px ${ink(0.085, 'ring')}`,
    `0 1px 2px 0 ${ink(0.06)}`,
    `0 4px 10px -4px ${ink(0.09)}`,
  ],
  '--l-p1-hover': [
    `inset 0 1px 0 0 ${white(1)}`,
    `inset 0 -1px 0 0 ${ink(0.04)}`,
    off,
    `0 0 0 1px ${ink(0.13, 'ring')}`,
    `0 1px 2px 0 ${ink(0.07)}`,
    `0 6px 12px -4px ${ink(0.11)}`,
  ],
  '--l-f1-bg': '#f4f2ee',
  '--l-f1': [
    `inset 0 1px 0 0 ${white(1)}`,
    off,
    off,
    `0 0 0 1px ${ink(0.08, 'ring')}`,
    `0 1px 2px 0 ${ink(0.06)}`,
    `0 3px 6px -2px ${ink(0.05)}`,
  ],
  // Hairlines, hover fills and shadows take --ink, so a ground-tinted palette tints them too.
  '--hover-fill': 'rgb(var(--ink) / .05)',
  '--row-line': 'rgb(var(--ink) / .07)',
  '--shape-filter': `drop-shadow(0 0 .5px ${ink(0.32, 'ring')}) drop-shadow(0 1px 1px ${ink(0.05)}) drop-shadow(0 5px 8px ${ink(0.06)})`,
};

const darkFloatBottom = '#1e1c19';
const darkFloatTop = `color-mix(in srgb, #23211e 30%, ${darkFloatBottom})`;
// At the default highlight and ring settings, the edges are 3.5% and 1.5% white.
const darkFloatHighlight = white(0.0583);
const darkFloatRing = white(0.013, 'ring');
const dark = {
  '--ink': '0 0 0',
  '--n1-ring': `${black(0.2, 'ring')}`,
  '--n1-hl': 'transparent',
  '--n1-shade': 'transparent',
  '--g0-top': '#161513',
  '--g0-bot': '#161513',
  '--g0-ring': 'rgb(255 255 255 / calc(.055 * var(--ring)))',
  '--g0-hl': 'transparent',
  '--g0-shade': 'transparent',
  '--g0-inset': 'transparent',
  '--g0-drop': 'drop-shadow(0 0 0 transparent)',
  '--p1-top': 'color-mix(in oklab, #201e1c, #343230 calc(var(--grad) * 50%))',
  '--p1-bot': '#1d1b19',
  '--p1-ring': 'rgb(255 255 255 / calc(.06 * var(--ring)))',
  '--p1-hl': `${white(0.09)}`,
  '--p1-shade': `${black(0.3)}`,
  '--p1-inset': 'transparent',
  '--p1-drop': `drop-shadow(0 0 .5px ${black(0.9, 'ring')}) drop-shadow(0 1px 2px ${black(0.45)}) drop-shadow(0 3px 6px ${black(0.3)})`,
  '--p1-drop-hover': `drop-shadow(0 0 .5px ${black(0.9, 'ring')}) drop-shadow(0 1px 2px ${black(0.5)}) drop-shadow(0 2px 5px ${black(0.4)})`,
  '--p1-hover-top': 'color-mix(in oklab, #272523, #42403e calc(var(--grad) * 60% + 10%))',
  '--p1-hover-bot': '#201e1c',
  '--p1-hover-ring': 'rgb(255 255 255 / calc(.1 * var(--ring)))',
  '--p1-hover-hl': `${white(0.2)}`,
  '--p1-hover-shade': `${black(0.4)}`,
  '--f1-top': darkFloatTop,
  '--f1-bot': darkFloatBottom,
  '--f1-ring': darkFloatRing,
  '--f1-hl': darkFloatHighlight,
  '--f1-shade': 'transparent',
  '--f1-inset': 'transparent',
  '--f1-drop': `drop-shadow(0 0 .5px ${black(0.9, 'ring')}) drop-shadow(0 1px 3px ${black(0.35)}) drop-shadow(0 3px 8px ${black(0.25)})`,
  '--f1-drop-lift': `drop-shadow(0 0 .5px ${black(0.9, 'ring')}) drop-shadow(0 2px 4px ${black(0.35)}) drop-shadow(0 12px 24px ${black(0.35)})`,
  '--l-0-bg': '#161513',
  '--l-0': [off, off, `inset 0 0 0 1px rgb(255 255 255 / calc(.05 * var(--ring)))`, off, off, off],
  '--l-p1-bg':
    'linear-gradient(color-mix(in oklab, #1e1d1a, #32302d calc(var(--grad) * 45%)), #1c1b18)',
  '--l-p1': [
    `inset 0 1px 0 0 ${white(0.07)}`,
    `inset 0 -1px 0 0 ${black(0.25)}`,
    `inset 0 0 0 1px rgb(255 255 255 / calc(.045 * var(--ring)))`,
    `0 0 0 1px ${black(0.55, 'ring')}`,
    `0 1px 2px 0 ${black(0.4)}`,
    `0 4px 10px -4px ${black(0.45)}`,
  ],
  '--l-p1-hover': [
    `inset 0 1px 0 0 ${white(0.1)}`,
    `inset 0 -1px 0 0 ${black(0.25)}`,
    `inset 0 0 0 1px rgb(255 255 255 / calc(.06 * var(--ring)))`,
    `0 0 0 1px ${black(0.6, 'ring')}`,
    `0 1px 2px 0 ${black(0.45)}`,
    `0 6px 12px -4px ${black(0.5)}`,
  ],
  '--l-f1-bg': `linear-gradient(${darkFloatTop}, ${darkFloatBottom})`,
  '--l-f1': [
    `inset 0 1px 0 0 ${darkFloatHighlight}`,
    off,
    `inset 0 0 0 1px ${darkFloatRing}`,
    `0 0 0 1px ${black(0.6, 'ring')}`,
    `0 1px 3px 0 ${black(0.35)}`,
    `0 3px 8px -2px ${black(0.25)}`,
  ],
  '--hover-fill': 'rgb(255 255 255 / .06)',
  '--row-line': 'rgb(255 255 255 / .06)',
  '--shape-filter':
    'drop-shadow(0 0 .5px rgb(0 0 0 / calc(.9 * var(--ring)))) drop-shadow(0 1px 1px rgb(0 0 0 / calc(.3 * var(--depth)))) drop-shadow(0 6px 10px rgb(0 0 0 / calc(.3 * var(--depth))))',
};

// A well sits a step below whatever it is cut into. Four contexts, each a copy of the well tokens:
// on the ground (the base values), inside a −1 surface (deep: the −2 step), inside a +1 surface
// (raised: light, or the well turns into a grey box) and inside a −1 that sits in a +1 (raised-deep).
// _shape.scss points the base tokens at the right copy on each surface's children, so the nearest
// surface decides. `--deeper-*` is what a −1 surface hands its children; +1 surfaces repoint it.
const WELL_TOKENS = ['--n1-top', '--n1-bot', '--n1-inset', '--n1-drop', '--l-n1-bg', '--l-n1'];
const wells = (inset, edge) => ({
  inset: ink(inset),
  l: [
    `inset 0 1px 0 0 ${ink(inset * 0.5)}`,
    `inset 0 1px 2px 0 ${ink(inset * 0.6)}`,
    `inset 0 0 0 1px var(--n1-ring)`,
    `0 1px 0 0 ${edge}`,
    off,
    off,
  ],
});
const lightWell = (top, bot, bg, inset, edge) => {
  const w = wells(inset, edge);
  return {
    '--n1-top': top,
    '--n1-bot': bot,
    '--n1-inset': w.inset,
    '--n1-drop': `drop-shadow(0 1px 0 ${edge})`,
    '--l-n1-bg': bg,
    '--l-n1': w.l,
  };
};
const darkWellEdge = white(0.02);
const darkWell = (top, bot, bg, inset) => ({
  '--n1-top': top,
  '--n1-bot': bot,
  '--n1-inset': `${black(inset)}`,
  '--n1-drop': `drop-shadow(0 1px 0 ${darkWellEdge})`,
  '--l-n1-bg': bg,
  '--l-n1': [
    `inset 0 1px 0 0 ${black(inset * 0.6)}`,
    `inset 0 1px 2px 0 ${black(inset * 0.6)}`,
    `inset 0 0 0 1px var(--n1-ring)`,
    `0 1px 0 0 ${darkWellEdge}`,
    off,
    off,
  ],
});
const CONTEXTS = {
  light: {
    ground: lightWell('#e7e4df', '#e9e6e1', '#e8e5e0', 0.05, white(0.24)),
    deep: lightWell('#e0ddd7', '#e2dfda', '#e1ded8', 0.08, white(0.2)),
    raised: lightWell('#f2efea', '#f4f1ed', '#f3f0eb', 0.05, white(0.36)),
    'raised-deep': lightWell('#eae7e2', '#ece9e4', '#ebe8e3', 0.07, white(0.32)),
  },
  dark: {
    ground: darkWell('#131210', '#151412', '#141311', 0.5),
    deep: darkWell('#0e0d0b', '#100f0d', '#0f0e0c', 0.65),
    raised: darkWell('#131210', '#151412', '#141311', 0.5),
    'raised-deep': darkWell('#0e0d0b', '#100f0d', '#0f0e0c', 0.65),
  },
};
const copies = (prefix, well) =>
  Object.fromEntries(WELL_TOKENS.map((k) => [`--${prefix}-${k.slice(2)}`, well[k]]));
const contextTokens = (theme) => ({
  ...CONTEXTS[theme].ground,
  ...Object.fromEntries(
    Object.entries(CONTEXTS[theme]).flatMap(([name, well]) => Object.entries(copies(name, well))),
  ),
  ...Object.fromEntries(
    WELL_TOKENS.map((k) => [`--deeper-${k.slice(2)}`, `var(--deep-${k.slice(2)})`]),
  ),
});

module.exports = {
  light: { ...light, ...contextTokens('light') },
  dark: { ...dark, ...contextTokens('dark') },
};
