import { readFileSync } from 'node:fs';

import ts from 'typescript';

import { attributes } from './attributes.mjs';
import { checkSource, recommended } from '../angular-ts/check.mjs';
import { checkTemplate } from '../bun-angular/templates.mjs';

export function checkMarkup(text, filename) {
  const messages = [];
  const onNodes = (nodes) => messages.push(...attributes(nodes, text, filename).messages);
  return [...checkTemplate(text, filename, { ruby: true, onNodes }), ...messages];
}

function angularRules(path, example) {
  const library = path.startsWith('projects/ui/');
  const specialRoot = path === 'projects/showcase/src/app/app.ts';
  const nav = path === 'projects/ui/src/lib/navigation/nav-menu/nav-item.ts';
  const block = example || path.startsWith('projects/showcase/src/app/pages/blocks/');
  let prefix = 'sc';
  if (library) {
    prefix = 'ruby';
  }
  if (block) {
    prefix = ['sc', 'app'];
  }
  const rules = {
    ...recommended,
    // Examples have always failed on warnings, including the lifecycle interface hint.
    'use-lifecycle-interface': example ? 'error' : 'warn',
    'no-input-rename': 'off',
    'no-output-rename': 'off',
    'prefer-signals': 'error',
    'prefer-output-emitter-ref': 'error',
    'no-uncalled-signals': 'error',
    'directive-selector': ['error', { type: 'attribute', prefix, style: 'camelCase' }],
  };
  if (!library) {
    rules['component-selector'] = [
      'error',
      { type: ['element', 'attribute'], prefix, style: 'kebab-case' },
    ];
  }
  const element = { type: 'element', prefix: 'ruby', style: 'kebab-case' };
  if (specialRoot) {
    rules['component-selector'] = ['error', { ...element, exact: 'ruby-root' }];
  }
  if (nav) {
    rules['directive-selector'] = ['error', { ...element, exact: 'ruby-nav-item' }];
  }
  return rules;
}

export function checkTypescript(files, example = false) {
  const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
  if (config.error) {
    throw new Error(String(config.error.messageText));
  }
  const { options, errors } = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
  if (errors.length) {
    throw new Error(ts.flattenDiagnosticMessageText(errors[0].messageText, '\n'));
  }
  const program = ts.createProgram(files, { ...options, noEmit: true });
  const checker = program.getTypeChecker();
  return files.flatMap((file) => {
    const source = program.getSourceFile(file);
    if (!source) {
      throw new Error('Missing source ' + file);
    }
    const rules = angularRules(file, example);
    return checkSource(source, { rules, checker, checkTemplate: checkMarkup });
  });
}

if (import.meta.main) {
  const paths = [...new Bun.Glob('projects/{ui,showcase}/**/*.{ts,html}').scanSync('.')];
  const files = paths.filter(
    (path) => path.endsWith('.ts') && !path.startsWith('projects/ui/src/lib/icons/set/'),
  );
  const html = paths.filter((path) => path.endsWith('.html') && !path.endsWith('/index.html'));
  const errors = [
    ...checkTypescript(files),
    ...html.flatMap((file) => checkMarkup(readFileSync(file, 'utf8'), file)),
  ];
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
  console.log(
    'Checked ' + files.length + ' TypeScript files and ' + html.length + ' external templates.',
  );
}
