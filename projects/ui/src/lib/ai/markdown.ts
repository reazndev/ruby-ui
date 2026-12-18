/*
 * A small markdown-ish parser for streamed answers: paragraphs, headings, lists, inline code,
 * bold and fenced code blocks. It is built for text that is still arriving, so an unclosed
 * marker already styles what follows it; when the closing marker lands nothing changes style,
 * and the words already on screen keep their DOM nodes.
 */
import { RubyCodeLang } from '../data/highlight';

/** One word and the whitespace after it. `i` counts words across the whole answer. */
export interface RubyWord {
  readonly text: string;
  readonly space: string;
  readonly i: number;
}

export interface RubySegment {
  readonly style: 'text' | 'code' | 'strong';
  /** Whitespace before the first word, so a space after inline code stays outside the code. */
  readonly lead: string;
  readonly words: readonly RubyWord[];
}

export type RubyBlock =
  | { readonly kind: 'p' | 'h'; readonly line: readonly RubySegment[] }
  | { readonly kind: 'ul' | 'ol'; readonly items: readonly (readonly RubySegment[])[] }
  | { readonly kind: 'code'; readonly lang: RubyCodeLang; readonly code: string; readonly open: boolean };

const LANGS: Record<string, RubyCodeLang> = {
  ts: 'ts',
  typescript: 'ts',
  js: 'ts',
  javascript: 'ts',
  html: 'html',
  scss: 'scss',
  css: 'scss',
  json: 'json',
  bash: 'bash',
  sh: 'bash',
  shell: 'bash',
};

const ITEM = /^\s*(?:([-*])|(\d+)[.)])\s+/;
const HEADING = /^#{1,4}\s+/;

/** Raw blocks before inline parsing: text lines grouped by kind. */
type RawBlock =
  | { kind: 'p' | 'h'; text: string }
  | { kind: 'ul' | 'ol'; items: string[] }
  | { kind: 'code'; lang: RubyCodeLang; lines: string[]; open: boolean };

function rawBlocks(source: string): RawBlock[] {
  const blocks: RawBlock[] = [];
  let code = null as Extract<RawBlock, { kind: 'code' }> | null;
  let last = null as RawBlock | null;

  for (const line of source.split('\n')) {
    if (code) {
      if (line.trimStart().startsWith('```')) {
        code.open = false;
        code = null;
        last = null;
      } else {
        code.lines.push(line);
      }
      continue;
    }
    const fence = /^\s*```\s*(\w*)/.exec(line);
    if (fence) {
      const language = fence[1].toLowerCase();
      code = { kind: 'code', lang: Object.hasOwn(LANGS, language) ? LANGS[language] : 'text', lines: [], open: true };
      blocks.push(code);
      last = null;
      continue;
    }
    if (!line.trim()) {
      last = null;
      continue;
    }
    const item = ITEM.exec(line);
    if (item) {
      const kind = item[1] ? 'ul' : 'ol';
      const body = line.slice(item[0].length);
      // A bare marker is an item still arriving; draw it once it has a word.
      if (!body.trim()) continue;
      if (last?.kind === kind) last.items.push(body);
      else blocks.push((last = { kind, items: [body] }));
      continue;
    }
    if (HEADING.test(line)) {
      blocks.push({ kind: 'h', text: line.replace(HEADING, '') });
      last = null;
      continue;
    }
    // A plain line continues the open paragraph or the last list item.
    if (last?.kind === 'p') last.text += ' ' + line.trim();
    else if (last?.kind === 'ul' || last?.kind === 'ol') last.items[last.items.length - 1] += ' ' + line.trim();
    else blocks.push((last = { kind: 'p', text: line.trim() }));
  }
  return blocks;
}

/** Splits a line into styled segments of words; `counter` numbers the words across blocks. */
function inline(text: string, counter: { i: number }): RubySegment[] {
  // A lone trailing star is probably the first half of `**`; hold it back until the next token.
  const body = text.replace(/(^|[^*])\*$/, '$1');
  const segments: RubySegment[] = [];
  let style: RubySegment['style'] = 'text';
  for (const part of body.split(/(`|\*\*)/)) {
    if (part === '`' && style !== 'strong') {
      style = style === 'code' ? 'text' : 'code';
      continue;
    }
    if (part === '**' && style !== 'code') {
      style = style === 'strong' ? 'text' : 'strong';
      continue;
    }
    if (!part) continue;
    const lead = /^\s*/.exec(part)![0];
    const words = [...part.slice(lead.length).matchAll(/(\S+)(\s*)/g)].map(([, t, s]) => ({ text: t, space: s, i: counter.i++ }));
    segments.push({ style, lead, words });
  }
  return segments;
}

/** Parses streamed markdown into blocks of numbered words. */
export function parseAnswer(source: string): RubyBlock[] {
  const counter = { i: 0 };
  return rawBlocks(source).map((b): RubyBlock => {
    switch (b.kind) {
      case 'code':
        return { kind: 'code', lang: b.lang, code: b.lines.join('\n'), open: b.open };
      case 'ul':
      case 'ol':
        return { kind: b.kind, items: b.items.map((t) => inline(t, counter)) };
      default:
        return { kind: b.kind, line: inline(b.text, counter) };
    }
  });
}
