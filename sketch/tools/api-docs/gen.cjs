const ts = require(require('path').join(__dirname, '../../../node_modules/typescript'));
const fs = require('fs'), path = require('path');
const root = require('path').join(__dirname, '../../../projects/ui/src/lib');
const { out, aliases } = require('./api.json');
const byCls = Object.fromEntries(out.map(c => [c.cls, c]));
// examples from class JSDoc: first line that looks like markup
const examples = {};
for (const c of out) {
  const src = fs.readFileSync(path.join(root, c.file), 'utf8');
  let i = src.indexOf(`class ${c.cls} `); if (i < 0) i = src.indexOf(`class ${c.cls}<`); if (i < 0) continue;
  const dec = Math.max(...['@Component(', '@Directive(', '@Pipe(', '@Injectable('].map(d => src.lastIndexOf(d, i)));
  const prevClass = src.lastIndexOf('\nexport class ', i - 9);
  if (dec > prevClass && dec > 0) i = dec;
  const before = src.slice(0, i); const j = before.lastIndexOf('/**'); const k = before.lastIndexOf('*/');
  if (j < 0 || k < j || i - k > 40) continue;
  const doc = before.slice(j, k);
  const m = doc.split('\n').map(l => l.replace(/^\s*\*\s?/, '')).find(l => /^\s*<[a-z]/.test(l) && l.length < 150);
  if (m) examples[c.cls] = m.trim().replace(/\s{3,}\S.*$/, '');
}
Object.assign(aliases, { DotLoaderVariant: "'sweep' | 'pulse' | 'snake'", AsciiPatternName: "'torus' | 'noise' | 'wave'" });
Object.assign(aliases, {
  RuButtonGroupVariant: "'primary' | 'secondary' | 'raised'",
  DotTransition: "'auto' | 'touch' | 'dissolve' | 'wave' | 'scanline' | 'travel' | order function",
});
const expand = (t, depth = 0) => depth > 4 ? t : t.split('|').map(x => x.trim()).map(x => aliases[x] && !/[<(]|undefined/.test(aliases[x]) ? expand(aliases[x], depth + 1) : x).join(' | ');
for (const k of Object.keys(aliases)) aliases[k] = expand(aliases[k]);
const DEFAULTS = {
  'appFirstDayOfWeek()': '1 (Monday, or the app\'s provideDatePickerConfig)',
  'DITHER_DEFAULTS.algorithm': "'atkinson'",
  'ASCII_DEFAULTS.ramp': 'built-in ramp',
  'ASCII_DEFAULTS.color': "'sampled'",
  'ASCII_ART_DEFAULTS.ramp': 'built-in ramp',
  'ASCII_ART_DEFAULTS.pattern': "'noise'",
  'PIXEL_FX_DEFAULTS.mode': "'halftone'",
  'PIXEL_FX_DEFAULTS.color': "'--fg'",
  'GRADIENT_DEFAULTS.colors': 'page to ruby tokens',
  'GRADIENT_DEFAULTS.grain': '0.16',
};
// Every exported FOO_DEFAULTS object literal, so 'FOO_DEFAULTS.key' prints the real value.
(function readDefaults(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) { readDefaults(p); continue; }
    if (!p.endsWith('.ts')) continue;
    const src = ts.createSourceFile(p, fs.readFileSync(p, 'utf8'), ts.ScriptTarget.Latest, true);
    ts.forEachChild(src, (node) => {
      if (!ts.isVariableStatement(node)) return;
      for (const d of node.declarationList.declarations) {
        if (!/_DEFAULTS$/.test(d.name.getText(src)) || !d.initializer || !ts.isObjectLiteralExpression(d.initializer)) continue;
        for (const prop of d.initializer.properties) {
          if (!ts.isPropertyAssignment(prop)) continue;
          const key = d.name.getText(src) + '.' + prop.name.getText(src);
          if (!(key in DEFAULTS)) DEFAULTS[key] = prop.initializer.getText(src).replace(/\s+/g, ' ');
        }
      }
    });
  }
})(root);
DEFAULTS['ASCII_DEFAULTS.ramp'] = DEFAULTS['ASCII_ART_DEFAULTS.ramp'] = 'built-in ramp';
Object.assign(aliases, {
  "AsciiOptions['trigger']": "'none' | 'view' | 'hover'",
  "PixelFxOptions['trigger']": "'none' | 'hover' | 'scroll'",
});
const lit = v => /^'.*'$|^-?\d+$|^order function$/.test(v);
function typeOf(m) {
  let depth = 0, t = '';
  for (const ch of m.type) { if (ch === '<' || ch === '(' || ch === '[' || ch === '{') depth++; if (ch === '>' || ch === ')' || ch === ']' || ch === '}') depth--; if (ch === ',' && depth === 0) break; t += ch; }
  t = t.trim();
  const a0 = m.args[0] ?? '', opt = m.args.slice(1).join(',') + (m.fn.endsWith('!') ? a0 : '');
  if (!t) {
    if (/booleanAttribute/.test(opt) || /^(true|false)$/.test(a0)) t = 'boolean';
    else if (/numberAttribute|span\(/.test(opt) || /^-?[\d.]+$|Infinity/.test(a0)) t = 'number';
    else if (/^'/.test(a0)) t = 'string';
    else if (a0.startsWith('[')) t = 'array';
    else t = '';
  }
  const al = aliases[t];
  if (al && al.split('|').every(x => lit(x.trim()))) t = al;
  if (t.includes('Ru') && aliases[t.replace(' | null','')]) { const a = aliases[t.replace(' | null','')]; if (a.split('|').every(x=>lit(x.trim()))) t = a + (t.endsWith('| null')?' | null':''); }
  const DTYPES = { DITHER_DEFAULTS: { algorithm: "DitherAlgorithm" }, PIXEL_FX_DEFAULTS: { mode: "PixelFxMode", color: "string" }, ASCII_DEFAULTS: { ramp: "string", color: "string" }, ASCII_ART_DEFAULTS: { ramp: "string" } };
  const dm = !t && (m.args[0] || '').match(/^(\w+_DEFAULTS)\.(\w+)$/);
  if (dm && DTYPES[dm[1]]?.[dm[2]]) t = aliases[DTYPES[dm[1]][dm[2]]] || DTYPES[dm[1]][dm[2]];
  if (!t && m.args[0] === 'appFirstDayOfWeek()') t = 'number (1 Monday … 7 Sunday)';
  t = t.replace(/Extract<\w+, ([^>]+)>/g, '$1');
  const e = expand(t);
  if (e !== t && e.split("|").every(x => lit(x.trim()) || ["null", "undefined"].includes(x.trim()))) t = e;
  return t;
}
function defOf(m) {
  if (m.fn.endsWith('!')) return 'required';
  let a = m.args[0]; if (a === undefined) return '–';
  if (DEFAULTS[a]) return DEFAULTS[a];
  if (/^\{/.test(a)) return '–';
  return a.length > 40 ? a.slice(0, 37) + '…' : a;
}
const esc = s => s.replace(/\|/g, '\\|');
function hostIO(c) {
  const hd = c.meta.hostDirectives || ''; const ins = [], outs = [];
  for (const blk of hd.matchAll(/inputs: \[([^\]]*)\]/g)) for (const x of blk[1].matchAll(/'([^']+)'/g)) { const n = x[1].includes(':') ? x[1].split(':')[1].trim() : x[1]; if (!n.startsWith('ruShape')) ins.push(n); }
  if (/PROGRESS/.test(hd)) ins.push('value', 'min', 'max');
  if (/SHAPE_INPUTS/.test(hd)) ins.push('shape', 'shapeTarget');
  for (const blk of hd.matchAll(/outputs: \[([^\]]*)\]/g)) for (const x of blk[1].matchAll(/'([^']+)'/g)) outs.push(x[1].split(':').pop().trim());
  return { ins: [...new Set(ins)], outs };
}
function apiCell(cls) {
  const c = byCls[cls]; if (!c) throw new Error('missing ' + cls);
  let members = [...c.members];
  // inherit from base class in same file set
  const base = (c.ext.match(/extends (Ru\w+)/) || [])[1];
  if (base && byCls[base]) members = [...byCls[base].members.filter(b => !members.find(m => m.name === b.name)), ...members];
  const parts = [];
  for (const m of members) {
    const alias = (m.args.join(',').match(/alias: '([^']+)'/) || [])[1];
    const name = alias || m.name;
    if (m.fn.startsWith('output')) { parts.push(`(${name}): ${esc(m.type || 'void')}`); continue; }
    const t = typeOf(m); const isModel = m.fn.startsWith('model');
    parts.push(`${isModel ? '[(' + name + ')]' : name}: ${esc(t || '?')} = ${esc(defOf(m))}`.replace(': ? =', ' ='));
  }
  const h = hostIO(c);
  if (h.ins.length) parts.push('from primitive: ' + h.ins.join(', '));
  if (h.outs.length) parts.push('outputs from primitive: ' + h.outs.map(o => '(' + o + ')').join(', '));
  return parts.length ? parts.map(p => p.includes('from primitive') ? p : '`' + p + '`').join('<br>') : '–';
}
function sel(cls) { const c = byCls[cls]; const s = (c.meta.selector || c.meta.name || '').replace(/^'|'$/g, ''); return '`' + s + '`' + (c.meta.exportAs ? ` as ${c.meta.exportAs.replace(/'/g, '')}` : ''); }
const spec = require('./spec.cjs');
let md = fs.readFileSync(path.join(__dirname, 'api-head.md'), 'utf8');
const seen = new Set();
for (const [group, rows] of spec) {
  md += `\n## ${group}\n\n| Component | Selector | Inputs, models, outputs | Example |\n|---|---|---|---|\n`;
  for (const r of rows) {
    const [label, classes, , ex] = r;
    for (const c of classes) seen.add(c);
    const s = classes.map(sel).join('<br>');
    const api = classes.map(c => { const cell = apiCell(c); return classes.length > 1 && cell !== '–' ? `**${c}**<br>${cell}` : cell; }).filter(x => x !== '–').join('<br>') || '–';
    const e = ex ?? examples[classes[0]];
    md += `| ${label} | ${s} | ${api} | ${e ? '`' + esc(e) + '`' : '–'} |\n`;
  }
}
md += fs.readFileSync(path.join(__dirname, 'api-tail.md'), 'utf8');
fs.writeFileSync(require('path').join(__dirname, '../../../docs/api.md'), md);
const missing = out.filter(c => c.kind && !seen.has(c.cls) && (c.meta.selector||c.meta.name)).map(c => c.cls + ' ' + c.file);
console.log('unlisted:', missing.join('\n'));
console.log('examples found', Object.keys(examples).length);
require('./guides.cjs')({ spec, apiCell, sel });
