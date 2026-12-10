// The 4 elevation layers (−1…+2) for light and dark. Every shadow has 6 entries in a fixed order,
// so any layer animates into any other. Knobs set per direction: --depth, --hl (top highlight), --ring.
const off = 'var(--off)';
const ink = (a, k = 'depth') => `rgb(var(--ink) / calc(${a} * var(--${k})))`;
const white = (a, k = 'hl') => `rgb(255 255 255 / calc(${a} * var(--${k})))`;
const black = (a, k = 'depth') => `rgb(0 0 0 / calc(${a} * var(--${k})))`;

// Warm off-white neutrals: a darker ground so raised cards lift by tone, and a light, soft −1 well.
// The dark ground sits a little above Linear's so softened text keeps its contrast. The −1 values in
// `light` are the wells inside raised surfaces; WELLS_ON_GROUND below sets the ones cut into the ground.
const light = {
    '--ink': '36 30 24',
    /* Shape-engine paint bundles: fill top/bottom, inner ring, edge highlight/shade, inner shadow, outer drop. */
    '--n1-top': '#f2efea', '--n1-bot': '#f4f1ed', '--n1-ring': `${ink(.05, 'ring')}`, '--n1-hl': 'transparent', '--n1-shade': 'transparent', '--n1-inset': `${ink(.05)}`, '--n1-drop': `drop-shadow(0 1px 0 ${white(.9)})`,
    '--g0-top': '#eceae6', '--g0-bot': '#eceae6', '--g0-ring': `${ink(.065, 'ring')}`, '--g0-hl': 'transparent', '--g0-shade': 'transparent', '--g0-inset': 'transparent', '--g0-drop': 'drop-shadow(0 0 0 transparent)',
    '--p1-top': '#f9f7f3', '--p1-bot': 'color-mix(in oklab, #f9f7f3, #e6e3df calc(var(--grad) * 26%))', '--p1-ring': `${ink(.1, 'ring')}`, '--p1-hl': `${white(1)}`, '--p1-shade': `${ink(.06)}`, '--p1-inset': 'transparent',
    '--p1-drop': `drop-shadow(0 1px 1px ${ink(.07)}) drop-shadow(0 3px 5px ${ink(.06)})`,
    '--p1-drop-hover': `drop-shadow(0 1px 1px ${ink(.09)}) drop-shadow(0 2px 4px ${ink(.08)})`,
    '--p1-hover-top': '#f9f7f3', '--p1-hover-bot': 'color-mix(in oklab, #f9f7f3, #dedbd7 calc(var(--grad) * 40% + 6%))',
    '--p1-hover-ring': `${ink(.13, 'ring')}`, '--p1-hover-hl': `${white(1)}`, '--p1-hover-shade': `${ink(.1)}`,
    '--s1-top': '#f9f7f3', '--s1-bot': '#f9f7f3', '--s1-ring': `${ink(.085, 'ring')}`, '--s1-hl': `${white(1)}`, '--s1-shade': `${ink(.03)}`, '--s1-inset': 'transparent',
    '--s1-drop': `drop-shadow(0 1px 1px ${ink(.05)}) drop-shadow(0 6px 12px ${ink(.07)})`,
    '--p2-top': '#f9f7f3', '--p2-bot': '#f9f7f3', '--p2-ring': `${ink(.09, 'ring')}`, '--p2-hl': `${white(1)}`, '--p2-shade': 'transparent', '--p2-inset': 'transparent',
    '--p2-drop': `drop-shadow(0 2px 3px ${ink(.06)}) drop-shadow(0 14px 22px ${ink(.13)})`,
    '--l-n1-bg': '#f3f0eb',
    '--l-n1': [`inset 0 1px 0 0 ${ink(.025)}`, `inset 0 1px 2px 0 ${ink(.03)}`, `inset 0 0 0 1px ${ink(.05, 'ring')}`, `0 1px 0 0 ${white(.9)}`, off, off],
    '--l-0-bg': '#eceae6',
    '--l-0': [off, off, `inset 0 0 0 1px ${ink(.06, 'ring')}`, off, off, off],
    '--l-p1-bg': 'linear-gradient(#f9f7f3, color-mix(in oklab, #f9f7f3, #e6e3df calc(var(--grad) * 22%)))',
    '--l-p1-surface': '#f9f7f3',
    '--l-p1': [`inset 0 1px 0 0 ${white(1)}`, `inset 0 -1px 0 0 ${ink(.04)}`, off, `0 0 0 1px ${ink(.085, 'ring')}`, `0 1px 2px 0 ${ink(.06)}`, `0 4px 10px -4px ${ink(.09)}`],
    '--l-p1-hover': [`inset 0 1px 0 0 ${white(1)}`, `inset 0 -1px 0 0 ${ink(.04)}`, off, `0 0 0 1px ${ink(.13, 'ring')}`, `0 1px 2px 0 ${ink(.07)}`, `0 6px 12px -4px ${ink(.11)}`],
    '--l-p2-bg': '#f9f7f3',
    '--l-p2': [`inset 0 1px 0 0 ${white(1)}`, off, off, `0 0 0 1px ${ink(.08, 'ring')}`, `0 2px 4px 0 ${ink(.05)}`, `0 16px 32px -8px ${ink(.14)}`],
    '--hover-fill': 'rgb(36 30 24 / .05)',
    '--row-line': 'rgb(36 30 24 / .07)',
    '--shape-filter': 'drop-shadow(0 0 .5px rgb(36 30 24 / calc(.32 * var(--ring)))) drop-shadow(0 1px 1px rgb(36 30 24 / calc(.05 * var(--depth)))) drop-shadow(0 5px 8px rgb(36 30 24 / calc(.06 * var(--depth))))',
  };

const dark = {
    '--ink': '0 0 0',
    '--n1-top': '#131210', '--n1-bot': '#151412', '--n1-ring': `${black(.5, 'ring')}`, '--n1-hl': 'transparent', '--n1-shade': 'transparent', '--n1-inset': `${black(.5)}`, '--n1-drop': `drop-shadow(0 1px 0 ${white(.055)})`,
    '--g0-top': '#161513', '--g0-bot': '#161513', '--g0-ring': 'rgb(255 255 255 / calc(.055 * var(--ring)))', '--g0-hl': 'transparent', '--g0-shade': 'transparent', '--g0-inset': 'transparent', '--g0-drop': 'drop-shadow(0 0 0 transparent)',
    '--p1-top': 'color-mix(in oklab, #201e1c, #343230 calc(var(--grad) * 50%))', '--p1-bot': '#1d1b19', '--p1-ring': 'rgb(255 255 255 / calc(.06 * var(--ring)))', '--p1-hl': `${white(.09)}`, '--p1-shade': `${black(.3)}`, '--p1-inset': 'transparent',
    '--p1-drop': `drop-shadow(0 0 .5px ${black(.9, 'ring')}) drop-shadow(0 1px 2px ${black(.45)}) drop-shadow(0 3px 6px ${black(.3)})`,
    '--p1-drop-hover': `drop-shadow(0 0 .5px ${black(.9, 'ring')}) drop-shadow(0 1px 2px ${black(.5)}) drop-shadow(0 2px 5px ${black(.4)})`,
    '--p1-hover-top': 'color-mix(in oklab, #272523, #42403e calc(var(--grad) * 60% + 10%))', '--p1-hover-bot': '#201e1c',
    '--p1-hover-ring': 'rgb(255 255 255 / calc(.1 * var(--ring)))', '--p1-hover-hl': `${white(.2)}`, '--p1-hover-shade': `${black(.4)}`,
    '--s1-top': '#1d1b19', '--s1-bot': '#1a1916', '--s1-ring': 'rgb(255 255 255 / calc(.055 * var(--ring)))', '--s1-hl': `${white(.06)}`, '--s1-shade': `${black(.2)}`, '--s1-inset': 'transparent',
    '--s1-drop': `drop-shadow(0 0 .5px ${black(.9, 'ring')}) drop-shadow(0 2px 4px ${black(.35)}) drop-shadow(0 8px 16px ${black(.3)})`,
    '--p2-top': '#22201d', '--p2-bot': '#201e1c', '--p2-ring': 'rgb(255 255 255 / calc(.07 * var(--ring)))', '--p2-hl': `${white(.08)}`, '--p2-shade': 'transparent', '--p2-inset': 'transparent',
    '--p2-drop': `drop-shadow(0 0 .5px ${black(.9, 'ring')}) drop-shadow(0 2px 4px ${black(.35)}) drop-shadow(0 16px 28px ${black(.5)})`,
    '--l-n1-bg': '#141311',
    '--l-n1': [`inset 0 1px 0 0 ${black(.3)}`, `inset 0 1px 2px 0 ${black(.3)}`, `inset 0 0 0 1px ${black(.5, 'ring')}`, `0 1px 0 0 ${white(.06)}`, off, off],
    '--l-0-bg': '#161513',
    '--l-0': [off, off, `inset 0 0 0 1px rgb(255 255 255 / calc(.05 * var(--ring)))`, off, off, off],
    '--l-p1-bg': 'linear-gradient(color-mix(in oklab, #1e1d1a, #32302d calc(var(--grad) * 45%)), #1c1b18)',
    '--l-p1-surface': '#1b1a17',
    '--l-p1': [`inset 0 1px 0 0 ${white(.07)}`, `inset 0 -1px 0 0 ${black(.25)}`, `inset 0 0 0 1px rgb(255 255 255 / calc(.045 * var(--ring)))`, `0 0 0 1px ${black(.55, 'ring')}`, `0 1px 2px 0 ${black(.4)}`, `0 4px 10px -4px ${black(.45)}`],
    '--l-p1-hover': [`inset 0 1px 0 0 ${white(.1)}`, `inset 0 -1px 0 0 ${black(.25)}`, `inset 0 0 0 1px rgb(255 255 255 / calc(.06 * var(--ring)))`, `0 0 0 1px ${black(.6, 'ring')}`, `0 1px 2px 0 ${black(.45)}`, `0 6px 12px -4px ${black(.5)}`],
    '--l-p2-bg': '#201e1c',
    '--l-p2': [`inset 0 1px 0 0 ${white(.08)}`, off, `inset 0 0 0 1px rgb(255 255 255 / calc(.07 * var(--ring)))`, `0 0 0 1px ${black(.6, 'ring')}`, `0 2px 4px 0 ${black(.3)}`, `0 20px 40px -12px ${black(.6)}`],
    '--hover-fill': 'rgb(255 255 255 / .06)',
    '--row-line': 'rgb(255 255 255 / .06)',
    '--shape-filter': 'drop-shadow(0 0 .5px rgb(0 0 0 / calc(.9 * var(--ring)))) drop-shadow(0 1px 1px rgb(0 0 0 / calc(.3 * var(--depth)))) drop-shadow(0 6px 10px rgb(0 0 0 / calc(.3 * var(--depth))))',
};

// A well sits a step below whatever it is cut into. On the ground that is darker than the ground,
// as in dark mode; inside a card it stays light, or it turns into a grey box. Raised surfaces
// (+1, +2) point the well tokens at the --raised-* copies (_shape.scss), so the nearest theme
// decides. Dark wells are dark everywhere, so its copies equal its base values.
const WELL_TOKENS = ['--n1-top', '--n1-bot', '--n1-drop', '--l-n1-bg', '--l-n1'];
const raisedCopies = (theme) => Object.fromEntries(WELL_TOKENS.map((k) => [`--raised-${k.slice(2)}`, theme[k]]));
const WELLS_ON_GROUND = {
  '--n1-top': '#e7e4df', '--n1-bot': '#e9e6e1', '--n1-drop': `drop-shadow(0 1px 0 ${white(.6)})`,
  '--l-n1-bg': '#e8e5e0',
  '--l-n1': [`inset 0 1px 0 0 ${ink(.025)}`, `inset 0 1px 2px 0 ${ink(.03)}`, `inset 0 0 0 1px ${ink(.05, 'ring')}`, `0 1px 0 0 ${white(.6)}`, off, off],
};

module.exports = {
  light: { ...light, ...raisedCopies(light), ...WELLS_ON_GROUND },
  dark: { ...dark, ...raisedCopies(dark) },
};
