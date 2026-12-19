// Showcase pages defer the sections below the first screen with *rubyLazy (projects/ui/src/lib/layout/lazy.ts).
// Readers never see it: the docs build reads each template with the wrapper taken out.
import { parseTemplate } from '@angular/compiler';

const OPEN = /^( *)<ng-container \*rubyLazy(?:="[^"]*")?>$/;
const ATTRIBUTE = / \*rubyLazy(?:="[^"]*")?(?=[\s>/])/g;

function* nodesOf(nodes) {
  for (const node of nodes) {
    yield node;
    yield* nodesOf(node.children ?? node.branches ?? node.groups ?? node.cases ?? []);
  }
}

/**
 * Indexes of the lines that start inside text whose whitespace counts: attribute values and the
 * contents of <pre> and <textarea>. Wrapping and unwrapping leave their indentation alone.
 */
export function rigidLines(html) {
  const spans = [];
  for (const node of nodesOf(
    parseTemplate(html, 'page.html', { preserveWhitespaces: true }).nodes,
  )) {
    for (const attr of [...(node.attributes ?? []), ...(node.inputs ?? [])]) {
      if (attr.valueSpan) {
        spans.push([attr.valueSpan.start.offset, attr.valueSpan.end.offset]);
      }
    }
    if (['pre', 'textarea'].includes(node.name) && node.endSourceSpan) {
      spans.push([node.startSourceSpan.end.offset, node.endSourceSpan.start.offset]);
    }
  }
  const rigid = new Set();
  let offset = 0;
  html.split('\n').forEach((line, i) => {
    if (spans.some(([start, end]) => start < offset && offset < end)) {
      rigid.add(i);
    }
    offset += line.length + 1;
  });
  return rigid;
}

/** The template as written before *rubyLazy: wrappers removed, their content one level out. */
export function withoutLazy(html) {
  if (!html.includes('*rubyLazy')) {
    return html;
  }
  const lines = html.split('\n');
  const rigid = rigidLines(html);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(OPEN);
    if (!open) {
      out.push(lines[i]);
      continue;
    }
    const close = lines.indexOf(open[1] + '</ng-container>', i + 1);
    if (close < 0) {
      throw new Error('Unclosed *rubyLazy wrapper: ' + lines[i].trim());
    }
    for (let j = i + 1; j < close; j++) {
      out.push(rigid.has(j) ? lines[j] : lines[j].replace(/^ {2}/, ''));
    }
    i = close;
  }
  return out.join('\n').replace(ATTRIBUTE, '');
}
