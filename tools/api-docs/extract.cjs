const ts = require(require('path').join(__dirname, '../../node_modules/typescript'));
const fs = require('fs'),
  path = require('path');
const root = require('path').join(__dirname, '../../projects/ui/src/lib');

const {
  documentedDefault,
  fieldLiterals,
  labelledInputs,
  publicName,
  withLiveLabel,
} = require('./defaults.cjs');

const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) {
      walk(p);
    } else if (p.endsWith('.ts') && !p.endsWith('.spec.ts')) {
      files.push(p);
    }
  }
})(root);
const aliases = {};
// Text defaults read the labels (`input(this.t.close)`); the docs show the English value.
const english = (() => {
  const file = path.join(root, 'services/labels.ts');
  const src = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const decl = src.statements
    .filter(ts.isVariableStatement)
    .flatMap((s) => [...s.declarationList.declarations])
    .find((d) => d.name.getText(src) === 'RUBY_LABELS_EN');
  return Object.fromEntries(
    decl.initializer.properties.map((p) => [p.name.getText(src), p.initializer.getText(src)]),
  );
})();
const label = (arg) =>
  arg.replace(/^this\.(t|labels)\.(\w+)$/, (raw, _, key) => english[key] ?? raw);
/** `this.empty` as the literal the class field holds. */
const fieldValue = (arg, literals) => literals.get(arg.match(/^this\.(\w+)$/)?.[1]) ?? arg;
const out = [];
const groups = {};
function recordGroup(node, t) {
  for (const decl of node.declarationList.declarations) {
    if (!/^Ruby\w+Imports$/.test(decl.name.text)) {
      continue;
    }
    const array = decl.initializer.expression ?? decl.initializer;
    if (!ts.isArrayLiteralExpression(array)) {
      throw new Error('Expected an import array for ' + decl.name.text);
    }
    groups[decl.name.text] = array.elements.map(t);
  }
}

function classMetadata(node, t, src) {
  const decs = ts.getDecorators ? ts.getDecorators(node) || [] : node.decorators || [];
  let kind = null;
  const meta = {};
  for (const d of decs) {
    if (!ts.isCallExpression(d.expression)) {
      continue;
    }
    kind = t(d.expression.expression);
    const arg = d.expression.arguments[0];
    if (!arg || !ts.isObjectLiteralExpression(arg)) {
      continue;
    }
    for (const p of arg.properties) {
      if (!ts.isPropertyAssignment(p)) {
        continue;
      }
      const k = t(p.name);
      if (['selector', 'exportAs', 'name', 'providedIn'].includes(k)) {
        meta[k] = t(p.initializer);
      }
      if (k === 'hostDirectives') {
        meta.hostDirectives = t(p.initializer).replace(
          /(inputs|outputs): (\w+)/g,
          (raw, key, name) => {
            const list = src.statements
              .filter(ts.isVariableStatement)
              .flatMap((s) => [...s.declarationList.declarations])
              .find((d) => t(d.name) === name)?.initializer;
            return list && ts.isArrayLiteralExpression(list) ? key + ': ' + t(list) : raw;
          },
        );
      }
    }
  }
  return { kind, meta };
}

function classMembers(node, t, src) {
  const members = [];
  const defaultsFields = node.members
    .filter(
      (m) =>
        ts.isPropertyDeclaration(m) &&
        m.initializer &&
        ts.isCallExpression(m.initializer) &&
        t(m.initializer.expression) === 'injectRubyDefaults',
    )
    .map((m) => t(m.name));
  const labelled = labelledInputs(node);
  const literals = fieldLiterals(node);
  for (const m of node.members) {
    if (!ts.isPropertyDeclaration(m) || !m.initializer) {
      continue;
    }
    const init = m.initializer;
    if (!ts.isCallExpression(init)) {
      continue;
    }
    const callee = t(init.expression);
    const fn = callee.replace(/^(input|model|output|outputFromObservable)\.required$/, '$1!');
    if (
      !/^(input|model|output|outputFromObservable)!?$/.test(fn) &&
      !/^(input|model)\.required$/.test(callee)
    ) {
      continue;
    }
    const typeArgs = (init.typeArguments || []).map(t).join(', ');
    const args = init.arguments
      .map((arg, i) => (i === 0 ? documentedDefault(init, src, defaultsFields) : t(arg)))
      .map(label)
      .map((arg, i) => (i === 0 ? fieldValue(arg, literals) : arg));
    const member = {
      name: t(m.name),
      fn,
      type: typeArgs,
      args,
      doc: (ts.getJSDocCommentsAndTags(m) || [])
        .map((j) => t(j))
        .join(' ')
        .replace(/\/\*\*|\*\//g, '')
        .replace(/\s*\*\s*/g, ' ')
        .trim(),
    };
    members.push(withLiveLabel(member, english[labelled.get(member.name)]));
  }
  return members;
}

for (const file of files.sort()) {
  const src = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const t = (n) => (n ? n.getText(src).replace(/\s+/g, ' ') : '');
  ts.forEachChild(src, function visit(node) {
    if (
      ts.isVariableStatement(node) &&
      node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      recordGroup(node, t);
    }
    if (ts.isTypeAliasDeclaration(node)) {
      aliases[node.name.text] = t(node.type);
    }
    if (ts.isClassDeclaration(node) && node.name) {
      const { kind, meta } = classMetadata(node, t, src);
      const members = classMembers(node, t, src);
      // Injectable services: list public methods briefly
      if (kind || members.length) {
        out.push({
          file: path.relative(root, file),
          cls: node.name.text,
          kind,
          meta,
          members,
          exported: !!(node.modifiers || []).find((x) => x.kind === ts.SyntaxKind.ExportKeyword),
          ext: node.heritageClauses ? t(node.heritageClauses[0]) : '',
        });
      }
    }
  });
}
// Block inputs come from a shared host directive, including the blocks without local inputs.
const blockOptions = out.find((item) => item.cls === 'RubyBlockOptions');
for (const record of out) {
  if (record.meta.hostDirectives?.includes('RUBY_BLOCK_OPTIONS')) {
    record.members.push(
      ...blockOptions.members.filter((field) => !record.members.some((m) => m.name === field.name)),
    );
  }
}
// The CDK declares these bindings on the base classes, including aliases such as "interacted".
const stepperFile = path.resolve(root, '../../../../node_modules/@angular/cdk/types/stepper.d.ts');
const stepper = ts.createSourceFile(
  stepperFile,
  fs.readFileSync(stepperFile, 'utf8'),
  ts.ScriptTarget.Latest,
  true,
);
for (const cls of stepper.statements.filter(ts.isClassDeclaration)) {
  const record = out.find((item) => item.ext.split(' ')[1] === cls.name.text);
  if (!record) {
    continue;
  }
  const metadata = cls.members.find((m) => ['ɵdir', 'ɵcmp'].includes(m.name?.text)).type
    .typeArguments;
  for (const [fn, map] of [
    ['input', metadata[3]],
    ['output', metadata[4]],
  ]) {
    for (const entry of map.members) {
      const name =
        entry.type.literal?.text ??
        entry.type.members.find((m) => m.name.text === 'alias').type.literal.text;
      const field = cls.members.find((m) => m.name?.text === entry.name.text && m.type);
      const type = fn === 'output' ? field.type.typeArguments[0] : field.type;
      record.members.push({
        name,
        fn,
        type: type.getText(),
        args: [],
        doc: '',
      });
    }
  }
}
fs.writeFileSync(
  require('path').join(__dirname, 'api.json'),
  JSON.stringify({ out, aliases, groups }, null, 1),
);
// readable dump
let s = '';
for (const c of out) {
  s += `\n## ${c.file} :: ${c.cls} ${c.kind || ''} ${c.meta.selector || c.meta.name || ''} ${c.meta.exportAs ? 'as ' + c.meta.exportAs : ''} ${c.ext}${c.meta.hostDirectives ? ' HD:' + c.meta.hostDirectives : ''}\n`;
  for (const m of c.members) {
    s += `  ${m.fn} ${publicName(m)}<${m.type}>(${m.args.join(', ')})${m.doc ? '  // ' + m.doc : ''}\n`;
  }
}
fs.writeFileSync(require('path').join(__dirname, 'api.txt'), s);
console.log(out.length, 'classes', Object.keys(aliases).length, 'aliases', s.length, 'chars');
