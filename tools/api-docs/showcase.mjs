import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createCssSelectorFromNode,
  CssSelector,
  ImplicitReceiver,
  parseTemplate,
  RecursiveAstVisitor,
  SelectorMatcher,
  TmplAstElement,
} from '@angular/compiler';
import { format } from 'prettier';
import ts from 'typescript';

import { componentEntryOf, entryOf } from './entries.cjs';
import { parseFront, showcaseRoutes } from './guides.cjs';
import { withoutLazy } from './lazy.mjs';
import { fixExamples } from './lint-examples.mjs';
import './extract.cjs';
import { buildReferences } from './showcase-api.cjs';
import { addImport, includeFixtures, nameOf } from './showcase-fixtures.mjs';
import { usageFor } from './usage.mjs';
import { formatAttributes } from '../lint/attributes.mjs';

const root = fileURLToPath(new URL('../../projects/showcase/', import.meta.url));
const pages = path.join(root, 'src/app/pages');
const { references, guideByClass } = buildReferences();
const { out, groups } = JSON.parse(fs.readFileSync(new URL('api.json', import.meta.url)));
const directives = out
  .filter((item) => item.exported && item.meta.selector)
  .map(({ cls, meta }) => {
    const selectors = meta.selector
      .slice(1, -1)
      .split(',')
      .map((part) => {
        if (part.trim().startsWith('ng-template[')) {
          return part.trim();
        }
        const attribute = part.match(/\[(\w+)\]/);
        return attribute ? attribute[1] : part.trim();
      });
    return { cls, selectors };
  });

// Prefer the family with the most matching parts. A shared part alone
// (e.g. RubyToggle) must never pull in an unrelated family.
const owners = new Map();
for (const parts of Object.values(groups)) {
  for (const part of parts) {
    owners.set(part, (owners.get(part) ?? 0) + 1);
  }
}
function groupedImports(classes) {
  const remaining = new Set(classes);
  const selected = [];
  const families = Object.entries(groups)
    .map(([name, parts]) => ({
      name,
      parts,
      matches: parts.filter((part) => remaining.has(part)).length,
    }))
    .sort((a, b) => b.matches - a.matches);
  for (const { name, parts } of families) {
    if (
      !remaining.has(parts[0]) &&
      !parts.some((part) => remaining.has(part) && owners.get(part) === 1)
    ) {
      continue;
    }
    selected.push(name);
    for (const part of parts) {
      remaining.delete(part);
    }
  }
  return [...selected, ...remaining];
}

function dedent(text) {
  const lines = text
    .replace(/^\s*\n/, '')
    .trimEnd()
    .split('\n');
  const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.search(/\S/)));
  return lines.map((line) => line.slice(indent)).join('\n');
}

function* descendants(nodes) {
  for (const node of nodes) {
    yield node;
    yield* descendants(node.children ?? node.branches ?? node.groups ?? node.cases ?? []);
  }
}

function matchedDirectives(nodes) {
  const selectors = new Set();
  for (const node of descendants(nodes)) {
    selectors.add(node.name);
    for (const attr of [
      ...(node.attributes ?? []),
      ...(node.inputs ?? []),
      ...(node.templateAttrs ?? []),
    ]) {
      selectors.add(attr.name);
      if (node.tagName === 'ng-template') {
        selectors.add('ng-template[' + attr.name + ']');
      }
    }
  }
  return {
    selectors,
    classes: directives.filter((d) => d.selectors.some((s) => selectors.has(s))).map((d) => d.cls),
  };
}

const words = (s) => new Set(s.match(/[\w$]+/g));
function collectNames(nodes, names) {
  const visitor = new (class extends RecursiveAstVisitor {
    visitPropertyRead(node, context) {
      if (node.receiver instanceof ImplicitReceiver) {
        names.add(node.name);
      }
      return super.visitPropertyRead(node, context);
    }
  })();
  for (const node of descendants(nodes)) {
    for (const expr of [
      node.expression,
      node.value,
      ...[...(node.inputs ?? []), ...(node.templateAttrs ?? [])].map((i) => i.value),
      ...(node.outputs ?? []).map((o) => o.handler),
    ]) {
      if (expr?.source) {
        expr.visit(visitor);
      }
    }
  }
  // Template references shadow fields, e.g. #dialog and a viewChild named dialog.
  for (const node of descendants(nodes)) {
    for (const ref of node.references ?? []) {
      names.delete(ref.name);
    }
  }
}

function exampleMembers(src, component, names, usage) {
  const members = new Set();
  const declarations = src.statements.filter(
    (s) => !ts.isImportDeclaration(s) && s !== component && nameOf(s),
  );
  const include = (node) => {
    if (members.has(node)) {
      return;
    }
    members.add(node);
    const code = node.getText(src);
    for (const word of words(code)) {
      names.add(word);
    }
    for (const match of code.matchAll(/this\.(\w+)/g)) {
      const dep = component.members.find((m) => nameOf(m) === match[1]);
      if (dep) {
        include(dep);
      }
    }
    for (const dep of declarations) {
      if (names.has(nameOf(dep))) {
        include(dep);
      }
    }
  };
  const bindings = component.members.filter((m) => names.has(nameOf(m)));
  bindings.forEach(include);
  if (!usage) {
    component.members.filter(ts.isConstructorDeclaration).forEach(include);
  }
  return { members, declarations, bindings };
}

function frameworkImports(html, imports, add) {
  add('@angular/core', 'Component');
  for (const id of imports) {
    add(entryOf(id), id);
  }
  for (const [pattern, from, id] of [
    [/\[form(Control|Group)\]|formControlName/, '@angular/forms', 'ReactiveFormsModule'],
    [/\[formField\]/, '@angular/forms/signals', 'FormField'],
    [/\bngModel\b/, '@angular/forms', 'FormsModule'],
    [/\bngTemplateOutlet\b/, '@angular/common', 'NgTemplateOutlet'],
    [/\brouterLink\b/, '@angular/router', 'RouterLink'],
    [/<router-outlet\b/, '@angular/router', 'RouterOutlet'],
    [/\|\s*json\b/, '@angular/common', 'JsonPipe'],
    [/\|\s*number\b/, '@angular/common', 'DecimalPipe'],
    [/\|\s*date\b/, '@angular/common', 'DatePipe'],
    [/\|\s*rubyRelativeTime\b/, entryOf('RubyRelativeTimePipe'), 'RubyRelativeTimePipe'],
  ]) {
    if (!pattern.test(html)) {
      continue;
    }
    imports.push(id);
    add(from, id);
  }
}

function demoImports(selectors, imports, add, example, modules) {
  const { origin } = example;
  const helpers = [];
  for (const tag of selectors) {
    const block = blocks.get(tag);
    if (block) {
      imports.push(block.name);
      const file = path.relative(path.dirname(origin.getSourceFile().fileName), block.file);
      add(file.startsWith('.') ? file : './' + file, block.name);
      continue;
    }
    const demo = demos.get(tag);
    if (!demo) {
      continue;
    }
    imports.push(demo.component.name.text);
    helpers.push(typescript(demo, example, modules).code);
  }
  return helpers;
}

function sourceImports(src, names, origin, add) {
  for (const stmt of src.statements.filter(ts.isImportDeclaration)) {
    const from = stmt.moduleSpecifier.text;
    for (const item of stmt.importClause?.namedBindings?.elements ?? []) {
      const id = item.name.text;
      if (!names.has(id)) {
        continue;
      }
      const relative = from.startsWith('.') && origin.getSourceFile() !== src;
      add(
        relative
          ? path.relative(
              path.dirname(origin.getSourceFile().fileName),
              path.resolve(path.dirname(src.fileName), from),
            )
          : from,
        item.getText(src),
      );
    }
  }
}

function setupSnippet(modules, imports, fields) {
  const setup = [];
  for (const [from, ids] of modules) {
    const used = [...ids].filter((id) => id !== 'Component');
    if (used.length) {
      setup.push(`import { ${used.join(', ')} } from '${from}';`);
    }
  }
  if (imports.length) {
    setup.push('', '// imports: [' + imports.join(', ') + ']');
  }
  if (fields.length) {
    setup.push('', ...fields.map((field) => dedent(field)));
  }
  return setup.join('\n');
}

// Follow the bindings back to the signals, handlers and data used by this example.
function typescript({ html, src, component }, example, modules = new Map()) {
  const { origin, templateOwner } = example;
  const embedded = origin !== component;
  const metadata = componentMeta(component);
  const options = example.usage
    ? []
    : metadata.properties.filter(
        (p) =>
          ['providers', 'host', 'styles'].includes(p.name.text) &&
          (embedded || p.name.text === 'providers'),
      );
  const { nodes } = parseTemplate(html, src.fileName);
  const { selectors, classes } = matchedDirectives(nodes);
  const names = words(options.map((p) => p.getText(src)).join(' '));
  const imports = groupedImports(classes);
  collectNames(nodes, names);
  const templateNames = [...names];
  const { members, declarations, bindings } = exampleMembers(src, component, names, example.usage);
  const add = (from, id) => addImport(modules, from, id);
  frameworkImports(html, imports, add);
  const helpers = demoImports(selectors, imports, add, example, modules);
  sourceImports(src, names, origin, add);
  const constants = example.usage
    ? templateNames.filter(
        (name) =>
          (/^ruby[A-Z]/.test(name) || name.endsWith('Shape')) &&
          !bindings.some((m) => nameOf(m) === name),
      )
    : [];
  for (const name of constants) {
    add(entryOf(name), name);
  }
  return renderExample({
    modules,
    origin,
    embedded,
    helpers,
    declarations,
    members,
    src,
    component,
    example,
    constants,
    imports,
    metadata,
    templateOwner,
    html,
    options,
  });
}

function renderExample({
  modules,
  origin,
  embedded,
  helpers,
  declarations,
  members,
  src,
  component,
  example,
  constants,
  imports,
  metadata,
  templateOwner,
  html,
  options,
}) {
  const fixtures = embedded ? [] : includeFixtures(modules, origin.getSourceFile().fileName);
  const lines = embedded
    ? []
    : [...modules].map(([from, ids]) => `import { ${[...ids].join(', ')} } from '${from}';`);
  lines.push(...fixtures, ...helpers);
  for (const declaration of declarations.filter((s) => members.has(s))) {
    lines.push('', declaration.getText(src));
  }
  const fields = component.members
    .filter((m) => members.has(m))
    .map((m) => {
      const field = m.getText(src);
      return '  ' + (example.usage ? field.replace(/^private /, 'protected ') : field);
    });
  for (const name of constants) {
    fields.push(`  protected readonly ${name} = ${name};`);
  }
  let snippet;
  // Leave the Angular file wrapper in the complete example. For small examples,
  // show what to add to an existing component.
  if (
    !embedded &&
    [options, helpers, fixtures].every((list) => !list.length) &&
    !declarations.some((s) => members.has(s))
  ) {
    snippet = setupSnippet(modules, imports, fields);
  }
  const selector = embedded ? prop(metadata, 'selector').text : 'app-example';
  const template =
    component === templateOwner
      ? "templateUrl: './example.html'"
      : 'template: ' + JSON.stringify(formatAttributes(dedent(html)));
  const name = embedded ? component.name.text : 'Example';
  lines.push(
    '',
    '@Component({',
    `  selector: '${selector}',`,
    `  imports: [${imports.join(', ')}],`,
    ...options.map((p) => '  ' + p.getText(src) + ','),
    '  ' + template + ',',
    '})',
    `export class ${name} {` + (fields.length ? '\n' + fields.join('\n') + '\n' : '') + '}',
  );
  return { code: lines.join('\n'), snippet };
}

const prop = (meta, name) => meta.properties.find((p) => p.name?.text === name)?.initializer;
const componentMeta = (component) =>
  ts.getDecorators(component)?.find((d) => d.expression.expression?.text === 'Component')
    ?.expression.arguments[0];

// Keep local demo components in the TypeScript example that uses them.
const demos = new Map();
// Copy standalone blocks and their dependencies into the example using the same traversal as fixtures.
const blocks = new Map();
const documents = new Map();
for (const file of fs
  .readdirSync(pages, { recursive: true })
  .filter((file) => file.endsWith('.ts'))
  .sort()) {
  const filename = path.join(pages, file);
  const text = fs.readFileSync(filename, 'utf8');
  if (!text.includes('@Component(')) {
    continue;
  }
  const src = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true);
  for (const component of src.statements.filter(ts.isClassDeclaration)) {
    const meta = componentMeta(component);
    if (!meta) {
      continue;
    }
    const templateUrl = prop(meta, 'templateUrl')?.text;
    const template = templateUrl
      ? fs.readFileSync(path.resolve(path.dirname(filename), templateUrl), 'utf8')
      : prop(meta, 'template')?.text;
    if (!template) {
      continue;
    }
    const html = withoutLazy(template);
    const selector = prop(meta, 'selector')?.text;
    if (html.includes('<sc-page')) {
      documents.set(path.dirname(file), { src, component, html });
    } else if (selector?.startsWith('app-') && path.dirname(file) === 'blocks') {
      blocks.set(selector, { file: filename.slice(0, -3), name: component.name.text });
    } else if (selector?.startsWith('sc-')) {
      demos.set(selector, { src, component, html });
    }
  }
}

async function exampleSource(page, demo, usage = false) {
  const { component, html } = page;
  const example = { origin: component, templateOwner: demo?.component ?? component, usage };
  const { code, snippet } = typescript(page, example);
  const template = demo ? dedent(demo.html) : html;
  const assets = /['"`](?:media|sig)\//.test(template + code);
  return {
    html: assets
      ? "<!-- Replace demo image paths with files in your app's public folder. -->\n" + template
      : template,
    snippet: snippet || undefined,
    ts: (
      await format(code, { parser: 'typescript', singleQuote: true, printWidth: 100 })
    ).trimEnd(),
  };
}

const controlsOf = (section) =>
  section.children.filter((node) => {
    const classes = node.attributes?.find((attr) => attr.name === 'class')?.value.split(/\s+/);
    return classes?.some((name) => /^(?:[\w-]+-)?controls$/.test(name));
  });

// A playground binds the preview to the values its controls write. The default example leaves
// those bindings out, except on required inputs; the showcase writes them back in as the controls change.
const BINDING = /\s+\[\(?([\w.-]+)\)?\]="(\w+)(?:\(\))?"/g;
function playgroundDefault(section, html, required) {
  const names = new Set(
    controlsOf(section).flatMap((node) =>
      [...node.sourceSpan.toString().matchAll(BINDING)].map((m) => m[2]),
    ),
  );
  return html.replace(BINDING, (binding, input, name) =>
    names.has(name) && !required.has(input) ? '' : binding,
  );
}

// Exclude the settings projected above the preview before tracing bindings and imports.
function previewMarkup(section, template) {
  const controls = controlsOf(section);
  const start = section.startSourceSpan.end.offset;
  let html = template.slice(start, section.endSourceSpan.start.offset);
  for (const node of controls.reverse()) {
    html =
      html.slice(0, node.sourceSpan.start.offset - start) +
      html.slice(node.sourceSpan.end.offset - start);
  }
  if (controls.length) {
    const content = section.children.filter((node) => !controls.includes(node));
    let wrapper = content.length === 1 ? content[0] : undefined;
    while (
      wrapper?.startSourceSpan &&
      /^<div class="(?:tweak|sig-tweak|stack|stage|col|lane|auto)">$/.test(
        wrapper.startSourceSpan.toString(),
      )
    ) {
      html = template.slice(wrapper.startSourceSpan.end.offset, wrapper.endSourceSpan.start.offset);
      wrapper = wrapper.children.length === 1 ? wrapper.children[0] : undefined;
    }
  }
  return dedent(html);
}

function sectionMarkup(node, template, key, all, templates) {
  let html = previewMarkup(node, template);
  html = html
    .replace(/<\/?sc-versions?\b[^>]*>/g, '')
    .replace(/<sc-readout\b[^>]*\/>/g, '')
    .trimEnd();
  if (key === '*' && !node.attributes.find((a) => a.name === 'title')?.value) {
    // Wrap every loop around the section, innermost first, so nested loop variables stay defined.
    for (
      let child = node, loop;
      (loop = all.find((n) => n.children?.includes(child)));
      child = loop
    ) {
      if (loop.item && loop.expression) {
        html = `@for (${loop.item.name} of ${loop.expression.source}; track ${loop.trackBy.source}) {\n${html.replace(/^/gm, '  ')}\n}`;
      }
    }
  }
  // A menu or dialog often declares its panel outside the section that opens it.
  const included = new Set();
  for (let count = -1; count !== included.size;) {
    count = included.size;
    for (const panel of templates) {
      const ref = panel.references[0].name;
      if (!included.has(ref) && !html.includes('#' + ref) && words(html).has(ref)) {
        html +=
          '\n\n' + dedent(' '.repeat(panel.sourceSpan.start.col) + panel.sourceSpan.toString());
        included.add(ref);
      }
    }
  }
  html = dedent(
    html
      .replace(/<sc-nav-(diff|usage|readme)\s*\/>/g, (_, name) =>
        dedent(demos.get('sc-nav-' + name).html),
      )
      .replace(/^[ \t]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n'),
  );
  return html;
}

async function sectionExample({ route, node, key, html, src, component, required, primary }) {
  // If a section only mounts a demo, show the markup inside it first.
  const tags = new Set(html.match(/\bsc-[\w-]+(?=[\s/>])/g));
  const demo = tags.size === 1 && !/\bruby[-A-Z]/.test(html) ? demos.get([...tags][0]) : undefined;
  if (node.inputs.some((input) => input.name === 'values')) {
    const plain = playgroundDefault(node, html, required);
    return { ...(await exampleSource({ html: plain, src, component })), playground: html };
  }
  const full = await exampleSource({ html, src, component }, demo);
  const usage = usageFor(route, key, html, primary);
  if (usage && usage !== html) {
    const small = await exampleSource({ html: usage, src, component }, undefined, true);
    return { ...small, full: { html: full.html, ts: full.ts } };
  }
  return full;
}

async function examplesFor(route, { src, component, html: template }, required = new Set()) {
  const file = src.fileName;
  const { nodes, errors } = parseTemplate(template, file);
  if (errors?.length) {
    throw new Error(errors.join('\n'));
  }
  const all = [...descendants(nodes)];
  const templates = all.filter((n) => n.tagName === 'ng-template' && n.references.length);
  const examples = {};
  const sections = all.filter((n) => n.name === 'sc-section');
  for (const node of all.filter((n) => ['sc-section', 'sc-versions'].includes(n.name))) {
    if (
      node.name === 'sc-versions' &&
      sections.some(
        (s) =>
          s.sourceSpan.start.offset < node.sourceSpan.start.offset &&
          s.sourceSpan.end.offset > node.sourceSpan.end.offset,
      )
    ) {
      continue;
    }
    const title = node.attributes.find((a) => a.name === 'title')?.value;
    const key =
      node.name === 'sc-versions' ? '@versions' : (title ?? (node.inputs.length ? '*' : ''));
    const html = sectionMarkup(node, template, key, all, templates);
    if (!html) {
      continue;
    }
    examples[key] = await sectionExample({
      route,
      node,
      key,
      html,
      src,
      component,
      required,
      primary: !Object.keys(examples).length,
    });
  }
  return examples;
}

// Match each binding to a short usage from this page. A nested button's size, for
// example, belongs to the button, not to the card around it.
async function addMemberExamples(api, examples) {
  const matcher = new SelectorMatcher();
  for (const group of api) {
    matcher.addSelectables(CssSelector.parse(group.selector), group.members);
  }
  for (const { html } of examples) {
    const { nodes } = parseTemplate(html, 'example.html');
    for (const node of descendants(nodes)) {
      if (!(node instanceof TmplAstElement)) {
        continue;
      }
      const source = dedent(' '.repeat(node.sourceSpan.start.col) + node.sourceSpan.toString());
      if (source.length > 260 || source.split('\n').length > 7 || source.includes('<sc-')) {
        continue;
      }
      matcher.match(createCssSelectorFromNode(node), (_, members) => {
        const inputs = [...node.attributes, ...node.inputs];
        for (const member of members) {
          const bindings = member.kind === 'output' ? node.outputs : inputs;
          if (!bindings.some((binding) => binding.name === member.name)) {
            continue;
          }
          if (!member.example || source.length < member.example.length) {
            member.example = source;
          }
        }
      });
    }
  }
  for (const { members } of api) {
    for (const member of members) {
      if (!member.example) {
        continue;
      }
      member.example = (
        await format(member.example, {
          parser: 'angular',
          printWidth: 76,
          singleQuote: true,
          htmlWhitespaceSensitivity: 'ignore',
        })
      ).trimEnd();
    }
  }
}

const guidesDir = fileURLToPath(new URL('../../docs/components/', import.meta.url));

/**
 * The import line a page's Installation section shows: the guide's classes that live at the page's
 * own component path, else its first class. Parts such as RubyButtonBody stay in the guide.
 */
function pageImport(route, guide) {
  const file = path.join(guidesDir, guide ?? '');
  if (!guide || !fs.existsSync(file)) {
    return undefined;
  }
  const classes = parseFront(fs.readFileSync(file, 'utf8')).classes?.match(/\bRuby\w+/g) ?? [];
  const names = groupedImports(classes);
  const own = names.filter((name) => componentEntryOf(name).endsWith('/' + route));
  const modules = new Map();
  for (const name of own.length ? own : names.slice(0, 1)) {
    addImport(modules, componentEntryOf(name), name);
  }
  const lines = [...modules].map(
    ([from, ids]) => `import { ${[...ids].join(', ')} } from '${from}';`,
  );
  return lines.length ? lines.join('\n') : undefined;
}

const docs = {};
const shown = [];
const routeByFolder = showcaseRoutes();
for (const [folder, page] of documents) {
  if (['home', 'changelog', 'installation', 'not-found'].includes(folder)) {
    continue;
  }
  const route = routeByFolder.get(folder);
  if (!route) {
    throw new Error('Missing showcase route for ' + folder);
  }
  const required = new Set(
    references[route]?.api
      ?.flatMap((group) => group.members)
      .filter((m) => m.required)
      .map((m) => m.name),
  );
  const examples = await examplesFor(folder, page, required);
  if (!Object.keys(examples).length) {
    continue;
  }
  for (const example of Object.values(examples)) {
    for (const files of [example, example.full].filter(Boolean)) {
      files.html = formatAttributes(files.html);
      shown.push(files);
    }
    if (example.playground) {
      example.playground = formatAttributes(example.playground);
    }
  }
  const reference = references[route];
  if (reference?.api) {
    await addMemberExamples(reference.api, Object.values(examples));
  }
  const first = Object.values(examples)[0];
  const { nodes } = parseTemplate((first?.full ?? first)?.html ?? '', 'example.html');
  const used = matchedDirectives(nodes)
    .classes.map((name) => guideByClass.get(name))
    .filter(Boolean);
  const related = reference?.guides ?? [];
  const primary = related.filter((file) => file === route + '.md');
  const parents = route === 'prompt-composer' ? ['thread.md'] : [];
  const guides = [...new Set([...primary, ...parents, ...related, ...used])];
  const imports = pageImport(route, primary[0] ?? related[0]);
  docs[route] = { examples, ...reference, guides, ...(imports && { imports }) };
}
fixExamples(shown);
const output = path.join(root, 'public/component-docs.json');
// Keep one page per line so a change to a single example produces a small diff.
const entries = Object.entries(docs).map(
  ([key, value]) => JSON.stringify(key) + ':' + JSON.stringify(value),
);
fs.writeFileSync(output, '{\n' + entries.join(',\n') + '\n}\n');
console.log(`Generated ${entries.length} documentation pages.`);
