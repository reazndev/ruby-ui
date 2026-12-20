const ts = require(require('path').join(__dirname, '../../node_modules/typescript'));

// A component default reads the app config first and falls back to a built-in value:
//   input(injectRubyDefaults('select').search ?? false)
//   input(this.defaults.search ?? false), with `defaults = injectRubyDefaults('select')`
// The docs show the fallback, so the type is inferred from it too.
const readsDefaults = (fields) =>
  new RegExp(
    String.raw`^(?:injectRubyDefaults\([^)]*\)` +
      (fields.length ? String.raw`|this\.(?:${fields.join('|')})` : '') +
      String.raw`)\??\.\w+ \?\? (.+)$`,
  );

/** The built-in fallback of a component default, or the argument unchanged. */
const builtInDefault = (arg, fields = []) => arg.match(readsDefaults(fields))?.[1] ?? arg;

const isLiteral = (node) =>
  ts.isLiteralExpression(node) ||
  [ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.NullKeyword].includes(
    node.kind,
  ) ||
  (ts.isPrefixUnaryExpression(node) &&
    node.operator === ts.SyntaxKind.MinusToken &&
    ts.isNumericLiteral(node.operand));

/** The file's top-level `const NAME = <literal>` values, as source text by name. */
const literalConstants = (src) =>
  new Map(
    src.statements
      .filter(ts.isVariableStatement)
      .filter((s) => s.declarationList.flags & ts.NodeFlags.Const)
      .flatMap((s) => [...s.declarationList.declarations])
      .filter((d) => ts.isIdentifier(d.name) && d.initializer && isLiteral(d.initializer))
      .map((d) => [d.name.text, d.initializer.getText(src)]),
  );

/** The function an input's options name as its transform: `{ transform: holdMs }`. */
const transformName = (options) =>
  options && ts.isObjectLiteralExpression(options)
    ? options.properties.find(
        (p) =>
          ts.isPropertyAssignment(p) &&
          p.name.getText() === 'transform' &&
          ts.isIdentifier(p.initializer),
      )?.initializer.text
    : undefined;

/**
 * Angular skips an input's transform for the initial value, so a component may run its default
 * through the transform by hand: `input(holdMs(x), { transform: holdMs })` documents `x`.
 */
const withoutTransform = (initial, options) => {
  const name = transformName(options);
  return name &&
    ts.isCallExpression(initial) &&
    ts.isIdentifier(initial.expression) &&
    initial.expression.text === name &&
    initial.arguments.length === 1
    ? initial.arguments[0]
    : initial;
};

/**
 * The default an `input()` call documents, as source text. It strips the hand-run transform and the
 * config lookup, then swaps a top-level constant in the fallback for its value:
 *   input(holdMs(injectRubyDefaults('holdButton').duration ?? HOLD_MS), { transform: holdMs })
 * documents `1200` when the file declares `const HOLD_MS = 1200`. A plain `input(SOME_CONSTANT)`
 * keeps the name, which users can import.
 */
const documentedDefault = (call, src, fields = []) => {
  const [initial, options] = call.arguments;
  const text = (node) => node.getText(src).replace(/\s+/g, ' ');
  const fallback = builtInDefault(text(withoutTransform(initial, options)), fields);
  return fallback === text(initial) ? fallback : (literalConstants(src).get(fallback) ?? fallback);
};

const fieldInitializers = (cls) =>
  cls.members.filter(
    (m) => ts.isPropertyDeclaration(m) && ts.isIdentifier(m.name) && m.initializer,
  );

/** A class's fields that hold a literal, as source text by name, so `input(this.empty)` documents it. */
const fieldLiterals = (cls) =>
  new Map(
    fieldInitializers(cls)
      .filter((m) => isLiteral(m.initializer))
      .map((m) => [m.name.text, m.initializer.getText()]),
  );

/**
 * Inputs that fall back to a live label, as label key by field name:
 *   readonly placeholder = input<string>();
 *   protected readonly placeholderText = injectLabelOr(this.placeholder, 'search');
 * The docs show the English label as the input's default.
 */
const labelledInputs = (cls) =>
  new Map(
    fieldInitializers(cls)
      .map((m) => m.initializer)
      .filter(
        (init) =>
          ts.isCallExpression(init) &&
          ts.isIdentifier(init.expression) &&
          init.expression.text === 'injectLabelOr',
      )
      .map(({ arguments: [own, key] }) => ({ own, key }))
      .filter(
        ({ own, key }) =>
          own &&
          key &&
          ts.isPropertyAccessExpression(own) &&
          own.expression.kind === ts.SyntaxKind.ThisKeyword &&
          ts.isStringLiteral(key),
      )
      .map(({ own, key }) => [own.name.text, key.text]),
  );

/**
 * An input left unset falls back to its live label, so the docs show the English text. The field
 * may be internal when an alias carries the public name:
 *   protected readonly placeholderOverride = input<string>(undefined, { alias: 'placeholder' });
 */
const withLiveLabel = (member, text) =>
  text && member.fn === 'input' && [undefined, 'undefined'].includes(member.args[0])
    ? {
        ...member,
        type: member.type.replace(/\s*\|\s*undefined\b/, ''),
        args: [text, ...member.args.slice(1)],
      }
    : member;

/** The name templates bind: the `alias` option when the field has one. */
const publicName = (member) =>
  member.args.join(', ').match(/alias:\s*'([^']+)'/)?.[1] ?? member.name;

module.exports = {
  builtInDefault,
  documentedDefault,
  fieldLiterals,
  labelledInputs,
  publicName,
  withLiveLabel,
};
