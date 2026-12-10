// Builds the sketch and the style builder from src/ partials, the palette and the variant files.
// Output: projects/showcase/public/sketch/{index,builder}.html for `ng serve showcase`, and dist/ copies for the published artifact.
// OUT=/some/dir node build.js writes the served pages there instead (used for parallel testing).
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const palette = JSON.parse(read('palette.json'));
const layers = require('./src/layers.js');

// The library's @font-face rules, with each font file inlined so the pages stay self-contained.
const stylesDir = path.join(dir, '../projects/ui/styles');
const fontFaces = require('sass')
  .compileString("@use 'fonts'; @include fonts.faces;", { loadPaths: [stylesDir] }).css
  .replace(/url\("?\.\.\/fonts\/([^")]+)"?\)/g, (_, f) =>
    `url(data:font/woff2;base64,${fs.readFileSync(path.join(stylesDir, '../fonts', f)).toString('base64')})`);

const decls = (obj) => Object.entries(obj)
  .map(([k, v]) => `  ${k}: ${Array.isArray(v) ? v.join(',\n    ') : v};`).join('\n');
const pal = (mode) => decls(palette[mode]);
const tokens = `
:root {
${pal('light')}
}
:root, .dir {
${decls(layers.light)}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { color-scheme: dark;
${pal('dark')}
  }
  :root:not([data-theme='light']), :root:not([data-theme='light']) .dir {
${decls(layers.dark)}
  }
}
:root[data-theme='dark'] { color-scheme: dark;
${pal('dark')}
}
:root[data-theme='dark'], :root[data-theme='dark'] .dir {
${decls(layers.dark)}
}`;

const GROUPS = ['buttons', 'actionbar', 'segmented', 'switch', 'tabs', 'field', 'card', 'toast'];
const variantFile = (g, ext) => path.join(dir, 'variants', `${g}.${ext}`);
const variantCss = GROUPS.filter((g) => fs.existsSync(variantFile(g, 'css')))
  .map((g) => `/* variants: ${g} */\n${fs.readFileSync(variantFile(g, 'css'), 'utf8')}`).join('\n');
const variantMeta = Object.fromEntries(GROUPS.filter((g) => fs.existsSync(variantFile(g, 'json')))
  .map((g) => [g, JSON.parse(fs.readFileSync(variantFile(g, 'json'), 'utf8'))]));

// Global option stylesheets load after the variants so they can adjust them.
const OPTION_CSS = []
  .map((f) => path.join(dir, 'src', `${f}.css`))
  .filter((f) => fs.existsSync(f))
  .map((f) => `/* ${path.basename(f)} */\n${fs.readFileSync(f, 'utf8')}`).join('\n');
const fill = (src, extraBar = '') => src
  .replace('/*@TOKENS*/', () => tokens)
  .replace('/*@BASE*/', () => fontFaces + '\n' + read('src/base.css') + '\n' + read('src/shape.css'))
  .replace('/*@VARIANTS*/', () => variantCss + '\n' + OPTION_CSS)
  .replace('/*@VARIANT_META*/', () => JSON.stringify(variantMeta))
  .replace('/*@SHARED*/', () => [read('src/shape.js'), ...GROUPS.map((g) => variantFile(g, 'shape.js')).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8')), read('src/shared.js')].join('\n'))
  .replace('/*@HUES*/', () => JSON.stringify(palette.hues))
  .replace('<!--@SPRITE-->', () => read('src/sprite.html'))
  .replace('<!--@BAR-->', () => read('src/bar.html').replace('<!--@BAR_EXTRA-->', extraBar));

const pages = {
  index: fill(read('index.src.html'), read('src/jump.html')),
  builder: fill(read('builder.src.html')),
};
const wrap = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${body}</body></html>`;
const out = process.env.OUT || path.join(dir, '../projects/showcase/public/sketch');
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
for (const [name, body] of Object.entries(pages)) {
  fs.writeFileSync(path.join(out, `${name}.html`), wrap(body));
  fs.writeFileSync(path.join(dir, 'dist', `${name}.html`), body);
  fs.writeFileSync(path.join(dir, 'dist', `${name}.full.html`), wrap(body));
}
console.log(`built ${Object.keys(pages).join(', ')} → ${out}; variants: ${Object.keys(variantMeta).join(', ') || 'none'}`);
