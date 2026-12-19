import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';

import { formatAttributes } from '../lint/attributes.mjs';

export function lintFiles(dir, fix = false) {
  const args = [
    'lint',
    '--no-script',
    '--config=bun-lint-project.json',
    '--type-aware',
    '--format=json',
  ];
  if (fix) {
    args.push('--fix');
  }
  // Git ignores the temporary example tree, so pass every file explicitly.
  const files = [...new Bun.Glob('**/*.ts').scanSync(dir)].map((file) => join(dir, file));
  if (!files.length) {
    throw new Error('No examples in ' + dir);
  }
  const result = Bun.spawnSync([process.execPath, ...args, ...files]);
  if (!result.stdout.length || result.exitCode > 1) {
    throw new Error(result.stderr.toString());
  }
  const report = JSON.parse(result.stdout.toString());
  if (report.number_of_files !== files.length) {
    throw new Error('Incomplete example lint in ' + dir);
  }
  if (result.exitCode && !report.diagnostics.length) {
    throw new Error(result.stderr.toString());
  }
  return report;
}

// A helper selected by name may leave an unused import or constant in the generated module.
function pruneUnused(code, messages) {
  const unused = messages.filter(
    (m) => m.code === 'eslint(no-unused-vars)' && !m.message.includes('only used as a type'),
  );
  if (!unused.length) {
    return code;
  }
  const src = ts.createSourceFile('example.ts', code, ts.ScriptTarget.Latest, true);
  const at = (m) => Buffer.from(code).subarray(0, m.labels[0].span.offset).toString().length;
  const positions = new Set(unused.map(at));
  const cuts = src.statements.flatMap((stmt) => {
    if (ts.isImportDeclaration(stmt)) {
      const specifiers = stmt.importClause?.namedBindings?.elements ?? [];
      const dead = specifiers.filter((s) => positions.has(s.name.getStart()));
      return dead.length && dead.length === specifiers.length ? [stmt] : dead;
    }
    return (ts.isVariableStatement(stmt) || ts.isFunctionDeclaration(stmt)) &&
      [...positions].some((p) => nameAt(stmt, p))
      ? [stmt]
      : [];
  });
  const remove = cuts.sort((a, b) => b.pos - a.pos);
  if (!remove.length) {
    return code;
  }
  return remove.reduce((text, node) => {
    const end = text[node.end] === ',' ? node.end + 1 : node.end;
    let start = node.getFullStart();
    if (ts.isImportSpecifier(node) && end === node.end && text[start - 1] === ',') {
      start--;
    }
    return text.slice(0, start) + text.slice(end);
  }, code);
}

const nameAt = (stmt, position) =>
  ts.isFunctionDeclaration(stmt)
    ? stmt.name?.getStart() === position
    : stmt.declarationList.declarations.length === 1 &&
      stmt.declarationList.declarations[0].name.getStart() === position;

// Prettier may join attributes in a component copied from a fixture.
function formatInline(code) {
  const source = ts.createSourceFile('example.ts', code, ts.ScriptTarget.Latest, true);
  let result = code;
  const templates = [];
  function visit(node) {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.text === 'template' &&
      ts.isNoSubstitutionTemplateLiteral(node.initializer)
    ) {
      templates.push(node.initializer);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  for (const template of templates.reverse()) {
    const start = template.getStart() + 1;
    const end = template.end - 1;
    result = result.slice(0, start) + formatAttributes(code.slice(start, end)) + result.slice(end);
  }
  return result;
}

// Batch all snippets into a single Bun pass. Removing an unused helper can uncover unused imports.
export function fixExamples(examples) {
  const dir = mkdtempSync('.docs-check-');
  try {
    const paths = examples.map((example, i) => {
      const path = join(dir, i + '.ts');
      writeFileSync(path, formatInline(example.ts));
      return path;
    });
    for (let pass = 0; pass < 5; pass++) {
      const { diagnostics } = lintFiles(dir, true);
      const byFile = Map.groupBy(diagnostics, (issue) => issue.filename);
      let changed = false;
      for (const [path, issues] of byFile) {
        const text = readFileSync(path, 'utf8');
        const next = pruneUnused(text, issues);
        if (text !== next) {
          writeFileSync(path, next);
          changed = true;
        }
      }
      if (!changed) {
        break;
      }
    }
    for (const [i, path] of paths.entries()) {
      const example = examples[i];
      example.ts = readFileSync(path, 'utf8');
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
