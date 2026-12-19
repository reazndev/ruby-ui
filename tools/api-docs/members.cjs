const ts = require(require('path').join(__dirname, '../../node_modules/typescript'));
const fs = require('fs'),
  path = require('path');
const root = require('path').join(__dirname, '../../projects/ui/src/lib');

const { aliases } = require('./api.json');
Object.assign(aliases, {
  DotLoaderVariant: "'sweep' | 'pulse' | 'snake'",
  AsciiPatternName: "'torus' | 'noise' | 'wave'",
});
Object.assign(aliases, {
  RubyButtonGroupVariant: "'primary' | 'secondary'",
  DotTransition: "'auto' | 'touch' | 'dissolve' | 'wave' | 'scanline' | 'travel' | order function",
});
const expand = (t, depth = 0) =>
  depth > 4
    ? t
    : t
        .split('|')
        .map((x) => x.trim())
        .map((x) =>
          aliases[x] && !/[<(]|undefined/.test(aliases[x]) ? expand(aliases[x], depth + 1) : x,
        )
        .join(' | ');
for (const k of Object.keys(aliases)) {
  aliases[k] = expand(aliases[k]);
}
const DEFAULTS = {
  '!inject(RubyDialogTrigger, { self: true, optional: true })':
    'false for dialog triggers, true otherwise',
  'appFirstDayOfWeek()': "1 (Monday, or the app's provideRuby dates or provideDatePickerConfig)",
  'inject(RUBY_CONFIG).dates?.hour12 ?? false': "false (or the app's provideRuby dates.hour12)",
  'appCurrency()': "'EUR' (or the app's provideRuby dates.currency)",
  'this.transitions.defaultAxis': "'x' (or the app's provideRuby transitions.defaultAxis)",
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
    if (fs.statSync(p).isDirectory()) {
      readDefaults(p);
      continue;
    }
    if (!p.endsWith('.ts')) {
      continue;
    }
    const src = ts.createSourceFile(p, fs.readFileSync(p, 'utf8'), ts.ScriptTarget.Latest, true);
    ts.forEachChild(src, (node) => {
      if (!ts.isVariableStatement(node)) {
        return;
      }
      for (const d of node.declarationList.declarations) {
        if (
          !/_DEFAULTS$/.test(d.name.getText(src)) ||
          !d.initializer ||
          !ts.isObjectLiteralExpression(d.initializer)
        ) {
          continue;
        }
        for (const prop of d.initializer.properties) {
          if (!ts.isPropertyAssignment(prop)) {
            continue;
          }
          const key = d.name.getText(src) + '.' + prop.name.getText(src);
          if (!(key in DEFAULTS)) {
            DEFAULTS[key] = prop.initializer.getText(src).replace(/\s+/g, ' ');
          }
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
const lit = (v) => /^'.*'$|^-?\d+$|^order function$/.test(v);
function firstType(type) {
  let depth = 0,
    t = '';
  for (const ch of type) {
    if ('<([{'.includes(ch)) {
      depth++;
    }
    if ('>)]}'.includes(ch)) {
      depth--;
    }
    if (ch === ',' && depth === 0) {
      break;
    }
    t += ch;
  }
  return t.trim();
}

function inferredType(m) {
  let t = firstType(m.type);
  const a0 = m.args[0] ?? '',
    opt = m.args.slice(1).join(',') + (m.fn.endsWith('!') ? a0 : '');
  if (!t) {
    if (/booleanAttribute/.test(opt) || /^(true|false)$/.test(a0)) {
      t = 'boolean';
    } else if (/numberAttribute|span\(/.test(opt) || /^-?[\d.]+$|Infinity/.test(a0)) {
      t = 'number';
    } else if (/^'/.test(a0)) {
      t = 'string';
    } else if (a0.startsWith('[')) {
      t = 'array';
    } else {
      t = '';
    }
  }
  return t;
}

function resolvedType(m) {
  let t = inferredType(m);
  const al = aliases[t];
  if (al && al.split('|').every((x) => lit(x.trim()))) {
    t = al;
  }
  if (t.includes('Ruby') && aliases[t.replace(' | null', '')]) {
    const a = aliases[t.replace(' | null', '')];
    if (a.split('|').every((x) => lit(x.trim()))) {
      t = a + (t.endsWith('| null') ? ' | null' : '');
    }
  }
  return t;
}

function typeOf(m) {
  let t = resolvedType(m);
  const DTYPES = {
    DITHER_DEFAULTS: { algorithm: 'DitherAlgorithm' },
    PIXEL_FX_DEFAULTS: { mode: 'PixelFxMode', color: 'string' },
    ASCII_DEFAULTS: { ramp: 'string', color: 'string' },
    ASCII_ART_DEFAULTS: { ramp: 'string' },
  };
  const dm = !t && (m.args[0] || '').match(/^(\w+_DEFAULTS)\.(\w+)$/);
  if (dm && DTYPES[dm[1]]?.[dm[2]]) {
    t = aliases[DTYPES[dm[1]][dm[2]]] || DTYPES[dm[1]][dm[2]];
  }
  const APP_TYPES = {
    'appFirstDayOfWeek()': 'number (1 Monday … 7 Sunday)',
    'appCurrency()': 'string',
  };
  if (!t && APP_TYPES[m.args[0]]) {
    t = APP_TYPES[m.args[0]];
  }
  t = t.replace(/Extract<\w+, ([^>]+)>/g, '$1');
  const e = expand(t);
  if (
    e !== t &&
    e.split('|').every((x) => lit(x.trim()) || ['null', 'undefined'].includes(x.trim()))
  ) {
    t = e;
  }
  return t;
}
function defOf(m) {
  if (m.fn.endsWith('!')) {
    return 'required';
  }
  const a = m.args[0];
  if (a === undefined) {
    return '–';
  }
  if (DEFAULTS[a]) {
    return DEFAULTS[a];
  }
  if (/^\{/.test(a)) {
    return '–';
  }
  return a.length > 40 ? a.slice(0, 37) + '…' : a;
}
function hostIO(c) {
  const hd = c.meta.hostDirectives || '';
  const ins = [],
    outs = [];
  for (const blk of hd.matchAll(/inputs: \[([^\]]*)\]/g)) {
    for (const x of blk[1].matchAll(/'([^']+)'/g)) {
      const n = x[1].includes(':') ? x[1].split(':')[1].trim() : x[1];
      if (!n.startsWith('rubyShape')) {
        ins.push(n);
      }
    }
  }
  if (/PROGRESS/.test(hd)) {
    ins.push('value', 'min', 'max');
  }
  if (/SHAPE_INPUTS/.test(hd)) {
    ins.push('shape', 'shapeTarget');
  }
  for (const blk of hd.matchAll(/outputs: \[([^\]]*)\]/g)) {
    for (const x of blk[1].matchAll(/'([^']+)'/g)) {
      outs.push(x[1].split(':').pop().trim());
    }
  }
  return { ins: [...new Set(ins)], outs };
}

module.exports = { defOf, hostIO, typeOf };
