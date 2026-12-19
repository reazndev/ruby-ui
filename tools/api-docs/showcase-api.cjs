const fs = require('node:fs');
const path = require('node:path');

const ts = require('typescript');

const { out } = require('./api.json');
const { parseFront } = require('./guides.cjs');
const { defOf, typeOf } = require('./members.cjs');
const repo = path.resolve(__dirname, '../..');
const guidesDir = path.join(repo, 'docs/components');
const records = new Map(out.map((item) => [item.cls, item]));

// The primitive declarations describe types, but defaults can come from ruby-ui providers.
const notes = {
  RubyButton: {
    size: {
      description:
        'Use `sm` for compact controls, `md` for standard actions and `lg` for a larger target.',
    },
    variant: {
      description:
        'Use `primary` for the main action and `secondary` for supporting actions. Choose `ghost` for a transparent background, `float` over media or `danger` for destructive actions.',
    },
    type: {
      description:
        'Sets the native `type` on a `<button>`. Use `submit` to send a form or `reset` to restore its initial values. Links ignore this input.',
      example: '<button rubyButton type="submit">Save</button>',
    },
    icon: {
      description: 'Places an icon before the label. Use `iconEnd` to put it after the label.',
    },
    iconEnd: { description: 'Places an icon after the label.' },
  },
  RubyAccordion: {
    look: {
      description:
        'Use stack for separate cards, tray for a shared panel or compact for short settings rows.',
    },
    type: {
      defaultValue: "'single'",
      description: 'Choose whether one item or several items can stay open.',
    },
    value: {
      defaultValue: 'null',
      description:
        'Bind one item value in single mode or an array in multiple mode. Use two-way binding to follow changes.',
    },
    collapsible: {
      defaultValue: 'true',
      description: 'Allow the last open item to close in single mode.',
    },
    disabled: { defaultValue: 'false', description: 'Disable every item in the accordion.' },
  },
  RubyAccordionItem: {
    title: { description: 'Text of the button that opens this item.' },
    icon: { description: 'An optional icon before the title.' },
    value: {
      description:
        'Use a unique value to open this item from the parent. Omit it to generate an ID.',
    },
    disabled: { defaultValue: 'false', description: 'Prevent this item from opening or closing.' },
  },
};

function bindingDetails(field, entry, type) {
  const description = field.jsDoc?.[0]?.comment;
  const binding = { type };
  if (typeof description === 'string') {
    binding.description = description.replace(/\s+/g, ' ');
  }
  if (entry.type.members?.some((m) => m.name.text === 'required' && m.type.getText() === 'true')) {
    binding.required = true;
  }
  return binding;
}

function addBinding(entry, cls, aliases, bindings) {
  const alias =
    entry.type.literal?.text ??
    entry.type.members?.find((m) => m.name.text === 'alias')?.type.literal.text;
  const field = cls.members.find((m) => m.name?.text === entry.name.text);
  const type = field?.type?.typeArguments?.[0]?.getText();
  if (!alias || !type) {
    return;
  }
  const binding = bindingDetails(field, entry, aliases.get(type) ?? type);
  bindings.set(alias, binding);
}

function directiveBindings(metadata, cls, aliases) {
  const bindings = new Map();
  for (const map of [metadata[3], metadata[4]]) {
    for (const entry of map.members ?? []) {
      addBinding(entry, cls, aliases, bindings);
    }
  }
  return bindings;
}

// Read Angular's public aliases and their signal types from the installed primitives.
function readPrimitives() {
  const dir = path.join(repo, 'node_modules/ng-primitives/types');
  const directives = new Map();
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.d.ts'))) {
    const src = ts.createSourceFile(
      file,
      fs.readFileSync(path.join(dir, file), 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    const aliases = new Map(
      src.statements.filter(ts.isTypeAliasDeclaration).map((s) => [s.name.text, s.type.getText()]),
    );
    for (const cls of src.statements.filter(ts.isClassDeclaration)) {
      const metadata = cls.members.find((m) => m.name?.text === 'ɵdir')?.type?.typeArguments;
      if (!metadata) {
        continue;
      }
      const bindings = directiveBindings(metadata, cls, aliases);
      directives.set(cls.name.text, bindings);
    }
  }
  return directives;
}
const primitives = readPrimitives();

function hostMembers(record) {
  const bindings = [];
  for (const [, directive, options] of (record.meta.hostDirectives ?? '').matchAll(
    /\{\s*directive:\s*(\w+)([^}]*)\}/g,
  )) {
    for (const [, kind, list] of options.matchAll(/(input|output)s:\s*\[([^\]]*)\]/g)) {
      for (const [, value] of list.matchAll(/'([^']+)'/g)) {
        const [source, name = source] = value.split(':').map((part) => part.trim());
        const field =
          primitives.get(directive)?.get(source) ??
          records
            .get(directive)
            ?.members.map(memberFor)
            .find((m) => m.name === source);
        if (field) {
          bindings.push({ ...field, name, kind });
        }
      }
    }
  }
  return bindings;
}

function memberFor(member) {
  const kind = ['output', 'model'].find((prefix) => member.fn.startsWith(prefix)) ?? 'input';
  const alias = member.args.join(', ').match(/alias:\s*'([^']+)'/)?.[1];
  const type =
    typeOf(member).replace(/^\s*\|\s*/, '') ||
    (kind === 'output' && !member.fn.startsWith('outputFrom') ? 'void' : '');
  const result = { name: alias ?? member.name, type, kind };
  if (member.doc) {
    result.description = member.doc;
  }
  if (member.fn.endsWith('!')) {
    result.required = true;
  } else if (kind !== 'output' && defOf(member) !== '–') {
    result.defaultValue = defOf(member);
  }
  return result;
}

function groupFor(record) {
  const selector = (record.meta.selector ?? record.meta.name ?? record.cls).replace(
    /^['"]|['"]$/g,
    '',
  );
  const base = records.get(record.ext.match(/extends (Ruby\w+)/)?.[1]);
  const fields = [
    ...(base ? groupFor(base).members : []),
    ...hostMembers(record),
    ...record.members.map(memberFor),
  ];
  const byName = new Map(fields.filter((field) => field.type).map((field) => [field.name, field]));
  for (const [name, field] of byName) {
    if (field.kind === 'input' && byName.get(name + 'Change')?.kind === 'output') {
      field.kind = 'model';
      byName.delete(name + 'Change');
    }
    Object.assign(field, notes[record.cls]?.[name]);
  }
  return { selector, members: [...byName.values()] };
}

function buildReferences() {
  const result = {};
  const guideByClass = new Map();
  for (const file of fs
    .readdirSync(guidesDir)
    .filter((name) => name.endsWith('.md'))
    .sort()) {
    const { showcase, classes } = parseFront(fs.readFileSync(path.join(guidesDir, file), 'utf8'));
    if (!classes) {
      continue;
    }
    const names = classes
      .slice(1, -1)
      .split(',')
      .map((id) => id.trim());
    for (const name of names) {
      guideByClass.set(name, file);
    }
    if (!showcase) {
      continue;
    }
    const route = showcase.replace(/^\//, '');
    const page = (result[route] ??= { api: [], guides: [] });
    page.guides.push(file);
    for (const name of names) {
      const record = records.get(name);
      if (!record || (!record.meta.selector && !record.meta.name)) {
        continue;
      }
      const group = groupFor(record);
      if (!group.members.length) {
        continue;
      }
      if (!page.api.some((item) => item.selector === group.selector)) {
        page.api.push(group);
      }
    }
  }
  result['selectable-list'] = structuredClone(result.listbox);
  result.textarea = structuredClone(result.input);
  return { references: result, guideByClass };
}

module.exports = { buildReferences, hostMembers };
