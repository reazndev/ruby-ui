const fs = require('fs'),
  path = require('path');
const root = require('path').join(__dirname, '../../projects/ui/src/lib');

const { groups, out } = require('./api.json');
const { defOf, hostIO, typeOf } = require('./members.cjs');
const { hostMembers } = require('./showcase-api.cjs');
const spec = require('./spec.cjs');
const byCls = Object.fromEntries(out.map((c) => [c.cls, c]));
// examples from class JSDoc: first line that looks like markup
const examples = {};
for (const c of out) {
  const src = fs.readFileSync(path.join(root, c.file), 'utf8');
  let i = src.indexOf(`class ${c.cls} `);
  if (i < 0) {
    i = src.indexOf(`class ${c.cls}<`);
  }
  if (i < 0) {
    continue;
  }
  const dec = Math.max(
    ...['@Component(', '@Directive(', '@Pipe(', '@Injectable('].map((d) => src.lastIndexOf(d, i)),
  );
  const prevClass = src.lastIndexOf('\nexport class ', i - 9);
  if (dec > prevClass && dec > 0) {
    i = dec;
  }
  const before = src.slice(0, i);
  const j = before.lastIndexOf('/**');
  const k = before.lastIndexOf('*/');
  if (j < 0 || k < j || i - k > 40) {
    continue;
  }
  const doc = before.slice(j, k);
  const m = doc
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, ''))
    .find((l) => /^\s*<[a-z]/.test(l) && l.length < 150);
  if (m) {
    examples[c.cls] = m.trim().replace(/\s{3,}\S.*$/, '');
  }
}
const esc = (s) => s.replace(/\|/g, '\\|');
function inheritedMembers(c) {
  const base = byCls[c.ext.match(/extends (Ruby\w+)/)?.[1]];
  if (!base) {
    return c.members;
  }
  const own = new Set(c.members.map((m) => m.name));
  return [...inheritedMembers(base).filter((m) => !own.has(m.name)), ...c.members];
}
function memberParts(c) {
  const members = inheritedMembers(c);
  const parts = [];
  for (const m of members) {
    const alias = (m.args.join(',').match(/alias: '([^']+)'/) || [])[1];
    const name = alias || m.name;
    if (m.fn.startsWith('output')) {
      parts.push(`(${name}): ${esc(m.type || 'void')}`);
      continue;
    }
    const t = typeOf(m);
    const isModel = m.fn.startsWith('model');
    parts.push(
      `${isModel ? '[(' + name + ')]' : name}: ${esc(t || '?')} = ${esc(defOf(m))}`.replace(
        ': ? =',
        ' =',
      ),
    );
  }
  return parts;
}

function apiCell(cls) {
  const c = byCls[cls];
  if (!c) {
    throw new Error('missing ' + cls);
  }
  const parts = memberParts(c);
  const h = hostIO(c);
  if (h.ins.length) {
    parts.push('from primitive: ' + h.ins.join(', '));
  }
  const outputs = hostMembers(c).filter((member) => member.kind === 'output');
  for (const name of h.outs) {
    const type = outputs.find((field) => field.name === name)?.type;
    parts.push('(' + name + ')' + (type ? ': ' + esc(type) : ''));
  }
  return parts.length
    ? parts.map((p) => (p.includes('from primitive') ? p : '`' + p + '`')).join('<br>')
    : '–';
}
function sel(cls) {
  const c = byCls[cls];
  const s = (c.meta.selector || c.meta.name || '').replace(/^'|'$/g, '');
  return '`' + s + '`' + (c.meta.exportAs ? ` as ${c.meta.exportAs.replace(/'/g, '')}` : '');
}
let md = fs.readFileSync(path.join(__dirname, 'api-head.md'), 'utf8');
const seen = new Set();
for (const [group, rows] of spec) {
  md += `\n## ${group}\n\n| Component | Selector | Inputs, models, outputs | Example |\n|---|---|---|---|\n`;
  for (const r of rows) {
    const [label, classes, , ex] = r;
    for (const c of classes) {
      seen.add(c);
    }
    const s = classes.map(sel).join('<br>');
    const api =
      classes
        .map((c) => {
          const cell = apiCell(c);
          return classes.length > 1 && cell !== '–' ? `**${c}**<br>${cell}` : cell;
        })
        .filter((x) => x !== '–')
        .join('<br>') || '–';
    const e = ex ?? examples[classes[0]];
    md += `| ${label} | ${s} | ${api} | ${e ? '`' + esc(e) + '`' : '–'} |\n`;
  }
}
md += '\n## Import groups\n\n| Group | Includes |\n|---|---|\n';
for (const [name, members] of Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))) {
  md += '| `' + name + '` | ' + members.map((member) => '`' + member + '`').join(', ') + ' |\n';
}
md += fs.readFileSync(path.join(__dirname, 'api-tail.md'), 'utf8');
fs.writeFileSync(require('path').join(__dirname, '../../docs/api.md'), md);
const missing = out
  .filter((c) => c.kind && !seen.has(c.cls) && (c.meta.selector || c.meta.name))
  .map((c) => c.cls + ' ' + c.file);
console.log('unlisted:', missing.join('\n'));
console.log('examples found', Object.keys(examples).length);
require('./guides.cjs')({ spec, apiCell, sel });

const labels = fs.readFileSync(path.join(root, 'foundations/config/labels.ts'), 'utf8');
const labelGuide = path.join(__dirname, '../../docs/labels.md');
const keys = labels.split('export interface RubyLabels {')[1].split('\n}')[0].trimEnd();
const intro = fs.readFileSync(labelGuide, 'utf8').split('\n## Label keys')[0].trimEnd();
fs.writeFileSync(
  labelGuide,
  intro + '\n\n## Label keys\n\n```ts\ninterface RubyLabels {' + keys + '\n}\n```\n',
);
