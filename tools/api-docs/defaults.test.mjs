import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'bun:test';
import ts from 'typescript';

import {
  builtInDefault,
  documentedDefault,
  fieldLiterals,
  labelledInputs,
  publicName,
  withLiveLabel,
} from './defaults.cjs';
// members.cjs reads api.json, which is gitignored: extract it first, as component-paths.cjs does.
import './extract.cjs';
import { defOf, typeOf } from './members.cjs';

// The extract import above writes api.json before this module runs.
const api = JSON.parse(readFileSync(new URL('./api.json', import.meta.url), 'utf8'));

/** The documented default of the first input in a source snippet. */
const snippetDefault = (code) => {
  const src = ts.createSourceFile('snippet.ts', code, ts.ScriptTarget.Latest, true);
  let call;
  ts.forEachChild(src, function find(node) {
    if (!call && ts.isCallExpression(node) && node.expression.getText(src) === 'input') {
      call = node;
    }
    ts.forEachChild(node, find);
  });
  return documentedDefault(call, src);
};

const member = (args, type = '') => ({ fn: 'input', type, args, doc: '' });
const documented = (arg, options, fields) => {
  const m = member([builtInDefault(arg, fields), ...(options ? [options] : [])]);
  return { type: typeOf(m), def: defOf(m) };
};

describe('component defaults', () => {
  it('show the built-in boolean', () => {
    expect(documented("injectRubyDefaults('select').search ?? false")).toEqual({
      type: 'boolean',
      def: 'false',
    });
    expect(
      documented("injectRubyDefaults('select').search ?? false", '{ transform: booleanAttribute }'),
    ).toEqual({ type: 'boolean', def: 'false' });
  });

  it('show the built-in number', () => {
    expect(documented("injectRubyDefaults('tooltip').delay ?? 300")).toEqual({
      type: 'number',
      def: '300',
    });
    expect(documented("injectRubyDefaults('slider').step ?? 0.5")).toEqual({
      type: 'number',
      def: '0.5',
    });
  });

  it('show the built-in string', () => {
    expect(documented("injectRubyDefaults('select').placement ?? 'bottom-start'")).toEqual({
      type: 'string',
      def: "'bottom-start'",
    });
  });

  it('keep an explicit type argument', () => {
    const m = member(
      [builtInDefault("injectRubyDefaults('button').size ?? 'md'")],
      "'sm' | 'md' | 'lg'",
    );
    expect(typeOf(m)).toBe("'sm' | 'md' | 'lg'");
    expect(defOf(m)).toBe("'md'");
  });

  it('read a field that holds the defaults', () => {
    expect(documented('this.defaults.search ?? true', '', ['defaults'])).toEqual({
      type: 'boolean',
      def: 'true',
    });
  });

  it('accept optional chaining', () => {
    expect(builtInDefault("injectRubyDefaults('select')?.search ?? false")).toBe('false');
  });

  it('leave other arguments alone', () => {
    for (const arg of [
      'false',
      "'auto'",
      'this.other.search ?? false',
      'inject(RUBY_CONFIG).dates?.hour12 ?? false',
    ]) {
      expect(builtInDefault(arg, ['defaults'])).toBe(arg);
    }
  });
});

describe('normalized defaults', () => {
  const normalizer = `
    const HOLD_MS = 1200;
    const holdMs = (value: number) => (Number.isFinite(value) ? Math.max(300, value) : HOLD_MS);
  `;

  it('show the constant behind a default run through its transform', () => {
    expect(
      snippetDefault(`${normalizer}
        class A {
          readonly duration = input(holdMs(injectRubyDefaults('holdButton').duration ?? HOLD_MS), {
            transform: holdMs,
          });
        }`),
    ).toBe('1200');
  });

  it('keep a call that is not the transform', () => {
    expect(
      snippetDefault(`${normalizer}
        class A {
          readonly duration = input(holdMs(injectRubyDefaults('holdButton').duration ?? HOLD_MS));
        }`),
    ).toBe("holdMs(injectRubyDefaults('holdButton').duration ?? HOLD_MS)");
  });

  it('keep the name of a plain constant default', () => {
    expect(
      snippetDefault(`${normalizer}
        class A { readonly duration = input(HOLD_MS); }`),
    ).toBe('HOLD_MS');
  });

  it('document the hold button duration as a number', () => {
    const duration = api.out
      .find((c) => c.cls === 'RubyHoldButton')
      .members.find((m) => m.name === 'duration');
    const value = String(holdMsSource());
    expect(duration.args[0]).toBe(value);
    expect({ type: typeOf(duration), def: defOf(duration) }).toEqual({
      type: 'number',
      def: value,
    });
  });
});

/** HOLD_MS as the hold button source declares it, so the test holds no copy of the value. */
function holdMsSource() {
  const file = new URL('../../projects/ui/src/lib/actions/hold-button.ts', import.meta.url);
  return Number(readFileSync(file, 'utf8').match(/^const HOLD_MS = (\d+);$/m)[1]);
}

/** The first class declared in a source snippet. */
const classOf = (code) => {
  const src = ts.createSourceFile('snippet.ts', code, ts.ScriptTarget.Latest, true);
  return src.statements.find(ts.isClassDeclaration);
};

describe('class fields behind defaults', () => {
  it('read a literal field', () => {
    const fields = fieldLiterals(
      classOf(`class A { protected readonly empty = '#000'; readonly value = model(this.empty); }`),
    );
    expect(fields.get('empty')).toBe("'#000'");
    expect(fields.has('value')).toBe(false);
  });

  it('find inputs that fall back to a live label, aliased or not', () => {
    const labelled = labelledInputs(
      classOf(`class A {
        readonly placeholder = input<string>();
        readonly label = input<string | undefined>(undefined, { alias: 'aria-label' });
        protected readonly placeholderText = injectLabelOr(this.placeholder, 'search');
        protected readonly labelText = injectLabelOr(this.label, 'close');
        protected readonly other = injectLabelOr(() => this.label(), 'close');
      }`),
    );
    expect([...labelled]).toEqual([
      ['placeholder', 'search'],
      ['label', 'close'],
    ]);
  });

  it('document the date picker placeholder in English', () => {
    const placeholder = api.out
      .find((c) => c.cls === 'RubyDatePicker')
      .members.find((m) => publicName(m) === 'placeholder');
    const labels = readFileSync(
      new URL('../../projects/ui/src/lib/services/labels.ts', import.meta.url),
      'utf8',
    );
    expect({ type: typeOf(placeholder), def: defOf(placeholder) }).toEqual({
      type: 'string',
      def: labels.match(/^  pickDate: ('[^']+'),$/m)[1],
    });
  });

  it('leak no internal expression into a documented default', () => {
    const leaks = api.out.flatMap((c) =>
      c.members
        .filter((m) => /^(input|model)/.test(m.fn))
        .filter((m) =>
          /^(this\.(?!transitions\.defaultAxis$)|inject(Ruby|Label))/.test(m.args[0] ?? ''),
        )
        .map((m) => `${c.cls}.${m.name}: ${m.args[0]}`),
    );
    expect(leaks).toEqual([]);
  });
});

describe('aliased live-label inputs', () => {
  it('document an internal override field by its public alias and English label', () => {
    const cls = classOf(`class A {
      protected readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
      readonly placeholder = injectLabelOr(this.placeholderOverride, 'selectPlaceholder');
    }`);
    expect([...labelledInputs(cls)]).toEqual([['placeholderOverride', 'selectPlaceholder']]);
    const m = withLiveLabel(
      {
        name: 'placeholderOverride',
        fn: 'input',
        type: 'string',
        args: ['undefined', "{ alias: 'placeholder' }"],
        doc: '',
      },
      "'Select'",
    );
    expect({ name: publicName(m), type: typeOf(m), def: defOf(m) }).toEqual({
      name: 'placeholder',
      type: 'string',
      def: "'Select'",
    });
  });

  it('document every live-label input in English under its public name', () => {
    const labels = readFileSync(
      new URL('../../projects/ui/src/lib/services/labels.ts', import.meta.url),
      'utf8',
    );
    const english = (key) => labels.match(new RegExp(`^  ${key}: ('[^']*'),$`, 'm'))[1];
    const documentedAs = (cls, name) => {
      const m = api.out.find((c) => c.cls === cls).members.find((x) => publicName(x) === name);
      return { type: typeOf(m), def: defOf(m) };
    };
    expect(documentedAs('RubySelect', 'placeholder')).toEqual({
      type: 'string',
      def: english('selectPlaceholder'),
    });
    expect(documentedAs('RubyOtp', 'aria-label')).toEqual({
      type: 'string',
      def: english('oneTimeCode'),
    });
  });

  it('leak no internal override field name', () => {
    const leaks = api.out.flatMap((c) =>
      c.members
        .filter((m) => /Override$/.test(publicName(m)))
        .map((m) => `${c.cls}.${publicName(m)}`),
    );
    expect(leaks).toEqual([]);
  });
});
