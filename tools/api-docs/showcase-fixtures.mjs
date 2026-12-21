import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

import { componentEntryOf } from './entries.cjs';

const root = fileURLToPath(new URL('../../projects/showcase/', import.meta.url));
const nameOf = (node) => node.name?.text ?? node.declarationList?.declarations[0]?.name?.text;

// Include the demo data a reader needs, even when several pages share the same fixture.
const sources = new Map();
function readSource(file) {
  if (!sources.has(file)) {
    sources.set(
      file,
      ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true),
    );
  }
  return sources.get(file);
}

// A value import also provides the type used by a shared fixture. Library names move to their
// component entry point, so readers copy the narrowest import.
function addImport(modules, library, id) {
  const from = library.startsWith('@reazndev/ruby-ui')
    ? componentEntryOf(id.replace(/^type /, ''), library)
    : library;
  if (!modules.has(from)) {
    modules.set(from, new Set());
  }
  const ids = modules.get(from);
  const name = id.replace(/^type /, '');
  if (ids.has(name)) {
    return;
  }
  ids.delete('type ' + name);
  ids.add(id);
}

function fixtureFile(file, from) {
  if (from.startsWith('@showcase/')) {
    return path.resolve(root, 'src/app', from.slice('@showcase/'.length) + '.ts');
  }
  if (from.startsWith('.')) {
    return path.resolve(path.dirname(file), from + '.ts');
  }
  return undefined;
}

function includeFixtures(modules, page) {
  const visited = new Set();
  const lines = [];
  function include(file, id) {
    const key = file + '#' + id;
    if (visited.has(key)) {
      return;
    }
    visited.add(key);
    const src = readSource(file);
    const locals = src.statements.filter((stmt) => nameOf(stmt));
    const declaration = locals.find((stmt) => nameOf(stmt) === id);
    if (!declaration) {
      throw new Error(`Missing ${id} in ${file}`);
    }
    const names = new Set();
    function visit(node) {
      if (ts.isIdentifier(node) && node.parent.name !== node) {
        names.add(node.text);
      }
      ts.forEachChild(node, visit);
    }
    visit(declaration);
    for (const dep of locals) {
      if (names.has(nameOf(dep))) {
        include(file, nameOf(dep));
      }
    }
    for (const stmt of src.statements.filter(ts.isImportDeclaration)) {
      const from = stmt.moduleSpecifier.text;
      for (const item of stmt.importClause?.namedBindings?.elements ?? []) {
        if (!names.has(item.name.text)) {
          continue;
        }
        const fixture = fixtureFile(file, from);
        if (fixture) {
          include(fixture, item.name.text);
        } else {
          addImport(modules, from, item.getText(src));
        }
      }
    }
    lines.push('', declaration.getText(src).replace(/^export /, ''));
  }
  for (const [from, ids] of modules) {
    const fixture = fixtureFile(page, from);
    if (!fixture) {
      continue;
    }
    for (const id of ids) {
      include(fixture, id.replace(/^type /, ''));
    }
    modules.delete(from);
  }
  return lines;
}

export { addImport, includeFixtures, nameOf };
