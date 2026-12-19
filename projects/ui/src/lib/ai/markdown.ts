/*
 * A small markdown-ish parser for streamed answers: paragraphs, headings, lists, inline code,
 * bold and fenced code blocks. It is built for text that is still arriving, so an unclosed
 * marker already styles what follows it; when the closing marker lands nothing changes style,
 * and the words already on screen keep their DOM nodes.
 */
import { type RubyCodeLang } from '../data/highlight';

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
  | { readonly kind: 'ul' | 'ol'; readonly items: ReadonlyArray<readonly RubySegment[]> }
  | {
      readonly kind: 'code';
      readonly lang: RubyCodeLang;
      readonly code: string;
      readonly open: boolean;
    };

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

function rawBlocks(source: string, starts: number[]): RawBlock[] {
  const blocks: RawBlock[] = [];
  let code = null as Extract<RawBlock, { kind: 'code' }> | null;
  let last = null as RawBlock | null;

  let offset = 0;
  const push = (block: RawBlock, start: number) => {
    starts.push(start);
    blocks.push(block);
  };
  function appendLine(line: string, start: number): void {
    const item = ITEM.exec(line);
    if (item) {
      const kind = item[1] === '-' || item[1] === '*' ? 'ul' : 'ol';
      const body = line.slice(item[0].length);
      // A bare marker is an item still arriving; draw it once it has a word.
      if (body.trim() === '') {
        return;
      }
      if (last?.kind === kind) {
        last.items.push(body);
      } else {
        push((last = { kind, items: [body] }), start);
      }
      return;
    }
    if (HEADING.test(line)) {
      push({ kind: 'h', text: line.replace(HEADING, '') }, start);
      last = null;
      return;
    }
    // A plain line continues the open paragraph or the last list item.
    if (last?.kind === 'p') {
      last.text += ' ' + line.trim();
    } else if (last && 'items' in last) {
      last.items[last.items.length - 1] += ' ' + line.trim();
    } else {
      push((last = { kind: 'p', text: line.trim() }), start);
    }
  }
  for (const line of source.split('\n')) {
    const start = offset;
    offset += line.length + 1;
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
      code = {
        kind: 'code',
        lang: Object.hasOwn(LANGS, language) ? LANGS[language] : 'text',
        lines: [],
        open: true,
      };
      push(code, start);
      last = null;
      continue;
    }
    if (line.trim() === '') {
      last = null;
      continue;
    }
    appendLine(line, start);
  }
  return blocks;
}

class WordCounter {
  constructor(public i: number) {}

  advance(count = 1): number {
    const previous = this.i;
    this.i += count;
    return previous;
  }
}

function retainWords(
  text: string,
  previous: Extract<RubyBlock, { kind: 'p' | 'h' }> | undefined,
  segments: RubySegment[],
  counter: WordCounter,
): number {
  let offset = 0;
  // Keep complete plain-text chunks. Appending can still change the final word or marker.
  if (previous && !/[`*]/.test(text)) {
    for (const segment of previous.line.slice(0, -1)) {
      if (segment.style !== 'text') {
        break;
      }
      segments.push(segment);
      offset +=
        segment.lead.length +
        segment.words.reduce((n, word) => n + word.text.length + word.space.length, 0);
      counter.advance(segment.words.length);
    }
  }
  return offset;
}

function appendWords(segments: RubySegment[], segment: RubySegment): void {
  const { style, lead, words } = segment;
  if (style === 'text' && words.length > 64) {
    for (let i = 0; i < words.length; i += 64) {
      segments.push({ style, lead: i !== 0 ? '' : lead, words: words.slice(i, i + 64) });
    }
  } else {
    segments.push(segment);
  }
}

/** Splits a line into styled segments of words; `counter` numbers the words across blocks. */
function inline(
  text: string,
  counter: WordCounter,
  previous?: Extract<RubyBlock, { kind: 'p' | 'h' }>,
): RubySegment[] {
  // A lone trailing star is probably the first half of `**`; hold it back until the next token.
  const body = text.replace(/(^|[^*])\*$/, '$1');
  const segments: RubySegment[] = [];
  let style: RubySegment['style'] = 'text';
  const offset = retainWords(text, previous, segments, counter);
  for (const part of body.slice(offset).split(/(`|\*\*)/)) {
    if (part === '`' && style !== 'strong') {
      style = style === 'code' ? 'text' : 'code';
      continue;
    }
    if (part === '**' && style !== 'code') {
      style = style === 'strong' ? 'text' : 'strong';
      continue;
    }
    if (part === '') {
      continue;
    }
    const lead = /^\s*/.exec(part)![0];
    const words = [...part.slice(lead.length).matchAll(/(\S+)(\s*)/g)].map(([, t, s]) => ({
      text: t,
      space: s,
      i: counter.advance(),
    }));
    appendWords(segments, { style, lead, words });
  }
  return segments;
}

export function answerParser() {
  let source: string | undefined;
  let parsed: RubyBlock[] = [];
  let start = 0;
  let firstWord = 0;
  return (text: string): RubyBlock[] => {
    // Appending can extend only the last block, including an unfinished list or code fence.
    const append = source !== undefined && text.startsWith(source);
    if (!append) {
      parsed = [];
      start = firstWord = 0;
    }
    const previous = parsed.at(-1);
    const starts: number[] = [];
    const counter = new WordCounter(firstWord);
    const tail = rawBlocks(text.slice(start), starts).map((b, index): RubyBlock => {
      if (index === starts.length - 1) {
        firstWord = counter.i;
        start += starts[index];
      }
      if (b.kind === 'code') {
        return { kind: 'code', lang: b.lang, code: b.lines.join('\n'), open: b.open };
      }
      if ('items' in b) {
        return { kind: b.kind, items: b.items.map((t) => inline(t, counter)) };
      }
      return {
        kind: b.kind,
        line: inline(
          b.text,
          counter,
          index === 0 && previous?.kind === b.kind ? previous : undefined,
        ),
      };
    });
    source = tail.length > 0 ? text : undefined;
    parsed = [...parsed.slice(0, -1), ...tail];
    return parsed;
  };
}

export function parseAnswer(source: string): RubyBlock[] {
  return answerParser()(source);
}
