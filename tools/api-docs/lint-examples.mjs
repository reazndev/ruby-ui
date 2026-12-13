import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import ts from 'typescript';

const root = fileURLToPath(new URL('../../', import.meta.url));
// Lint as a block in the showcase: readers copy these, so the config allows the app prefix there.
const filePath = (lang) => path.join(root, 'projects/showcase/src/app/pages/blocks/example.' + lang);
// An example is in no tsconfig; give the typed rules the root tsconfig, which maps the package paths.
const overrideConfig = {
  languageOptions: {
    parserOptions: {
      projectService: { allowDefaultProject: ['projects/showcase/src/app/pages/blocks/example.ts'], defaultProject: 'tsconfig.json' },
    },
  },
};
const fixer = new ESLint({ cwd: root, fix: true, overrideConfig });
const checker = new ESLint({ cwd: root, overrideConfig });

// The generator matches names as words, so it can pull in an import or a constant the example
// never uses. Remove the module-level ones ESLint reports, until none are left.
function pruneUnused(code, messages) {
  const unused = messages.filter((m) => m.ruleId === '@typescript-eslint/no-unused-vars' && !m.message.includes('only used as a type'));
  if (!unused.length) return code;
  const src = ts.createSourceFile('example.ts', code, ts.ScriptTarget.Latest, true);
  const at = (m) => src.getPositionOfLineAndCharacter(m.line - 1, m.column - 1);
  const positions = new Set(unused.map(at));
  const cuts = src.statements.flatMap((stmt) => {
    if (ts.isImportDeclaration(stmt)) {
      const specifiers = stmt.importClause?.namedBindings?.elements ?? [];
      const dead = specifiers.filter((s) => positions.has(s.name.getStart()));
      return dead.length && dead.length === specifiers.length ? [stmt] : dead;
    }
    return (ts.isVariableStatement(stmt) || ts.isFunctionDeclaration(stmt)) && [...positions].some((p) => nameAt(stmt, p)) ? [stmt] : [];
  });
  const remove = cuts.sort((a, b) => b.pos - a.pos);
  if (!remove.length) return code;
  return remove.reduce((text, node) => {
    const end = text[node.end] === ',' ? node.end + 1 : node.end;
    return text.slice(0, node.getFullStart()) + text.slice(end);
  }, code);
}

const nameAt = (stmt, position) => ts.isFunctionDeclaration(stmt)
  ? stmt.name?.getStart() === position
  : stmt.declarationList.declarations.length === 1 && stmt.declarationList.declarations[0].name.getStart() === position;

/** Returns the example with ESLint's automatic fixes applied and unused module names removed. */
export async function lintExample(code, lang) {
  for (let pass = 0; pass < 5; pass++) {
    const [result] = await fixer.lintText(code, { filePath: filePath(lang) });
    const fixed = result.output ?? code;
    const next = lang === 'ts' ? pruneUnused(fixed, result.output ? (await checker.lintText(fixed, { filePath: filePath(lang) }))[0].messages : result.messages) : fixed;
    if (next === code) return code;
    code = next;
  }
  return code;
}

/** Lists the rule violations left in an example. */
export async function exampleLintProblems(code, lang) {
  const [result] = await checker.lintText(code, { filePath: filePath(lang) });
  return result.messages.map((m) => `${m.line}:${m.column} ${m.ruleId ?? 'parse'} ${m.message}`);
}
