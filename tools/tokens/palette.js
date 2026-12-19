// Geist-style 10-step scales generated in OKLCH, written out as hex.
const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const lin = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const toLin = (value) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
function oklchToRgb(L, C, H) {
  const h = (H * Math.PI) / 180,
    a = C * Math.cos(h),
    b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
function hex(L, C, H) {
  let c = C,
    rgb;
  for (;;) {
    rgb = oklchToRgb(L, c, H);
    if (rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4) || c <= 0) {
      break;
    }
    c -= 0.002;
  }
  return (
    '#' +
    rgb
      .map((v) =>
        Math.round(Math.min(1, Math.max(0, lin(Math.min(1, Math.max(0, v))))) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
function lum(h) {
  const n = parseInt(h.slice(1), 16);
  return 0.2126 * toLin(n >> 16) + 0.7152 * toLin((n >> 8) & 255) + 0.0722 * toLin(n & 255);
}
const contrast = (a, b) => {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
// Lightness per step; 700/800 come from the hue's solid.
const Ls = {
  light: [0.975, 0.962, 0.94, 0.91, 0.85, 0.74, null, null, 0.5, 0.27],
  dark: [0.215, 0.245, 0.285, 0.315, 0.37, 0.6, null, null, 0.76, 0.965],
};
// Chroma as a fraction of the hue's solid chroma.
const Cs = {
  light: [0.07, 0.1, 0.16, 0.25, 0.4, 0.62, 1, 1, 0.85, 0.45],
  dark: [0.13, 0.17, 0.24, 0.29, 0.36, 0.75, 1, 1, 0.62, 0.12],
};
const HUES = {
  gray: [0.62, 0.012, 264],
  ruby: [0.46, 0.179, 26.3],
  pink: [0.525, 0.199, 4],
  orange: [0.68, 0.19, 45],
  amber: [0.82, 0.17, 76],
  yellow: [0.88, 0.17, 98],
  red: [0.6, 0.205, 33],
  lime: [0.8, 0.19, 128],
  green: [0.62, 0.17, 148],
  teal: [0.64, 0.12, 182],
  cyan: [0.7, 0.13, 215],
  blue: [0.576, 0.25, 258],
  indigo: [0.52, 0.22, 276],
  violet: [0.55, 0.24, 293],
  purple: [0.56, 0.23, 318],
};
const PINS = { ruby: { 700: '#a50f18', 800: '#8a0c14' } };
const out = { light: {}, dark: {} },
  meta = {};
for (const [name, [sL, sC, H]] of Object.entries(HUES)) {
  for (const mode of ['light', 'dark']) {
    STEPS.forEach((s, i) => {
      let L = Ls[mode][i];
      const C = sC * Cs[mode][i];
      if (s === 700) {
        L = sL;
      }
      if (s === 800) {
        L = sL - (sL > 0.75 ? 0.04 : 0.06);
      }
      if (name === 'gray') {
        // warm off-white neutrals in both themes
        const gc =
          mode === 'light'
            ? [0.003, 0.004, 0.006, 0.008, 0.01, 0.012, 0.012, 0.014, 0.02, 0.032][i]
            : [0.003, 0.003, 0.004, 0.004, 0.005, 0.007, 0.008, 0.008, 0.008, 0.004][i];
        // Dark fills ride up with the lifted ground so the layer steps keep their size; secondary text
        // sits closer to the softened primary text.
        if (mode === 'dark' && s <= 500) {
          L += 0.023;
        }
        if (mode === 'dark' && s === 900) {
          L = 0.74;
        }
        out[mode][`--${name}-${s}`] = hex(L, gc, 70);
        return;
      }
      out[mode][`--${name}-${s}`] = PINS[name]?.[s] ?? hex(L, C, H);
    });
  }
  const solid = out.light[`--${name}-700`];
  meta[name] = {
    onSolid: contrast(solid, '#ffffff') >= contrast(solid, '#111111') ? '#ffffff' : '#111111',
  };
}
// Primary text is a soft deep gray in light and an off-white in dark, so text never glares.
out.light['--gray-1000'] = '#2b2621';
out.dark['--gray-1000'] = '#dad8d5';
Object.assign(out.light, {
  '--bg-100': '#f9f7f3',
  '--bg-200': '#eceae6',
  '--ruby-bright': '#dc1826',
  '--ruby-deep': '#760810',
});
Object.assign(out.dark, {
  '--bg-100': '#1b1a17',
  '--bg-200': '#161513',
  '--ruby-bright': '#dc1826',
  '--ruby-deep': '#760810',
});
for (const n in meta) {
  out.light[`--${n}-on`] = meta[n].onSolid;
  out.dark[`--${n}-on`] = meta[n].onSolid;
}
require('fs').writeFileSync(
  __dirname + '/palette.json',
  JSON.stringify({ hues: Object.keys(HUES), light: out.light, dark: out.dark }, null, 1),
);
// Report contrast for text steps.
for (const n of Object.keys(HUES)) {
  const L = out.light,
    D = out.dark;
  console.log(
    n.padEnd(7),
    STEPS.map((s) => L[`--${n}-${s}`]).join(' '),
    '| t900 L',
    contrast(L[`--${n}-900`], '#ffffff').toFixed(1),
    'D',
    contrast(D[`--${n}-900`], '#191a1b').toFixed(1),
    'on',
    meta[n].onSolid,
    contrast(L[`--${n}-700`], meta[n].onSolid).toFixed(1),
  );
}
