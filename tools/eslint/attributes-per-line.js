// @ts-check
// A tag with more than `max` attributes puts each attribute on its own line, one indent deeper
// than the tag. A wrapped tag with `max` or fewer goes back on one line when that line fits.
// angular-eslint has no such rule, and the shown examples are fixed with the same config, so a
// snippet whose bindings were stripped for the docs unwraps too.

const PRINT_WIDTH = 100;

/** @param {{ sourceSpan: { start: { offset: number }, end: { offset: number } } }[][]} groups */
function attributeSpans(...groups) {
  // `[(x)]` yields an input and an output with the same span, so keep one per start offset.
  const byStart = new Map(groups.flat().map((a) => [a.sourceSpan.start.offset, a.sourceSpan]));
  return [...byStart.values()].sort((a, b) => a.start.offset - b.start.offset);
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'layout',
    docs: { description: 'One attribute per line past `max` attributes, one line up to it.' },
    fixable: 'whitespace',
    schema: [{ type: 'object', properties: { max: { type: 'integer', minimum: 1 } }, additionalProperties: false }],
    messages: {
      wrap: 'Put each of the {{count}} attributes on its own line (more than {{max}}).',
      join: 'Put the {{count}} attributes on one line ({{max}} or fewer).',
    },
  },
  create(context) {
    const max = context.options[0]?.max ?? 3;
    const text = context.sourceCode.text;

    /** @param {any} node */
    function check(node) {
      const spans = attributeSpans(
        node.attributes ?? [],
        node.inputs ?? [],
        node.outputs ?? [],
        node.references ?? [],
        node.variables ?? [],
      );
      if (!spans.length) return;

      const tagStart = node.startSourceSpan.start.offset;
      const lineStart = text.lastIndexOf('\n', tagStart - 1) + 1;
      // Read the name from the source: the AST names SVG children `:svg:path`.
      const nameEnd = tagStart + (text.slice(tagStart).match(/^<[^\s/>]+/)?.[0].length ?? 0);
      // The gap before each attribute: from the tag name, or from the previous attribute.
      const gaps = spans.map((span, i) => [i === 0 ? nameEnd : spans[i - 1].end.offset, span.start.offset]);
      if (gaps.some(([from, to]) => text.slice(from, to).trim())) return;

      const indent = text.slice(lineStart, tagStart).match(/^\s*/)?.[0] ?? '';
      const wrap = spans.length > max;
      const gap = wrap ? `\n${indent}  ` : ' ';
      const wrong = gaps.filter(([from, to]) => text.slice(from, to) !== gap);
      if (!wrong.length) return;
      if (!wrap) {
        const lastEnd = spans.at(-1).end.offset;
        const lineEnd = text.indexOf('\n', lastEnd);
        const tail = text.slice(lastEnd, lineEnd < 0 ? undefined : lineEnd);
        const joined = text.slice(lineStart, nameEnd).length
          + spans.reduce((n, s) => n + 1 + s.end.offset - s.start.offset, 0) + tail.length;
        // Keep it wrapped when `>` sits on its own line or the joined line would be too long.
        if (!/^\s*\/?>/.test(tail) || joined > PRINT_WIDTH) return;
      }

      context.report({
        loc: {
          start: context.sourceCode.getLocFromIndex(tagStart),
          end: context.sourceCode.getLocFromIndex(node.startSourceSpan.end.offset),
        },
        messageId: wrap ? 'wrap' : 'join',
        data: { count: String(spans.length), max: String(max) },
        fix: (fixer) => wrong.map(([from, to]) => fixer.replaceTextRange([from, to], gap)),
      });
    }

    return {
      Element: check,
      // A written <ng-template>; structural `*` templates share the element's start tag.
      Template(node) {
        if (node.tagName === 'ng-template') check(node);
      },
    };
  },
};

module.exports = { rules: { 'attributes-per-line': rule } };
