import { parseTemplate, TmplAstRecursiveVisitor, tmplAstVisitAll } from '@angular/compiler';

const PRINT_WIDTH = 100;

/** @param {{ sourceSpan: { start: { offset: number }, end: { offset: number } } }[][]} groups */
function attributeSpans(...groups) {
  // `[(x)]` yields an input and an output with the same span, so keep one per start offset.
  const byStart = new Map(groups.flat().map((a) => [a.sourceSpan.start.offset, a.sourceSpan]));
  return [...byStart.values()].sort((a, b) => a.start.offset - b.start.offset);
}

function gapsToFix(node, text, max) {
  const spans = nodeSpans(node);
  if (!spans.length) {
    return;
  }

  const tagStart = node.startSourceSpan.start.offset;
  const lineStart = text.lastIndexOf('\n', tagStart - 1) + 1;
  // Read the name from the source: the AST names SVG children `:svg:path`.
  const nameEnd = tagStart + (text.slice(tagStart).match(/^<[^\s/>]+/)?.[0].length ?? 0);
  // The gap before each attribute: from the tag name, or from the previous attribute.
  const gaps = spans.map((span, i) => [
    i === 0 ? nameEnd : spans[i - 1].end.offset,
    span.start.offset,
  ]);
  if (gaps.some(([from, to]) => text.slice(from, to).trim())) {
    return;
  }

  const indent = text.slice(lineStart, tagStart).match(/^\s*/)?.[0] ?? '';
  const wrap = spans.length > max;
  const gap = wrap ? `\n${indent}  ` : ' ';
  const wrong = gaps.filter(([from, to]) =>
    wrap ? !text.slice(from, to).includes('\n') : text.slice(from, to) !== gap,
  );
  if (!wrong.length) {
    return;
  }
  if (!wrap && !canJoin(spans, lineStart, nameEnd, text)) {
    return;
  }

  return { gap, wrong, wrap };
}

function canJoin(spans, lineStart, nameEnd, text) {
  const lastEnd = spans.at(-1).end.offset;
  const lineEnd = text.indexOf('\n', lastEnd);
  const tail = text.slice(lastEnd, lineEnd < 0 ? undefined : lineEnd);
  const joined =
    text.slice(lineStart, nameEnd).length +
    spans.reduce((n, s) => n + 1 + s.end.offset - s.start.offset, 0) +
    tail.length;
  // Keep it wrapped when `>` sits on its own line or the joined line would be too long.
  return /^\s*\/?>/.test(tail) && joined <= PRINT_WIDTH;
}

function nodeSpans(node) {
  return attributeSpans(
    node.attributes ?? [],
    node.inputs ?? [],
    node.outputs ?? [],
    node.references ?? [],
    node.variables ?? [],
  );
}

export function attributes(nodes, text, filename) {
  const changes = [];
  const messages = [];
  const max = 1;
  function check(node) {
    const fix = gapsToFix(node, text, max);
    if (!fix) {
      return;
    }
    const { line, col } = node.startSourceSpan.start;
    const hint = fix.wrap
      ? 'Put each attribute on its own line.'
      : 'Join these attributes on one line.';
    messages.push(filename + ':' + (line + 1) + ':' + (col + 1) + ' attributes-per-line ' + hint);
    for (const [from, to] of fix.wrong) {
      changes.push({ from, to, gap: fix.gap });
    }
  }
  class Visitor extends TmplAstRecursiveVisitor {
    visitElement(node) {
      check(node);
      super.visitElement(node);
    }
    visitTemplate(node) {
      if (node.tagName === 'ng-template') {
        check(node);
      }
      super.visitTemplate(node);
    }
  }
  tmplAstVisitAll(new Visitor(), nodes);
  return { changes, messages };
}

export function formatAttributes(text) {
  const { nodes } = parseTemplate(text, 'example.html', { preserveWhitespaces: true });
  const { changes } = attributes(nodes, text, 'example.html');
  return changes
    .sort((a, b) => b.from - a.from)
    .reduce((code, { from, to, gap }) => code.slice(0, from) + gap + code.slice(to), text);
}
