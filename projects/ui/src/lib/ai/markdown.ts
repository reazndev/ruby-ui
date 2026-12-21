/*
 * A small markdown-ish parser for streamed answers: paragraphs, headings, lists, quotes, tables,
 * inline code, bold, italics, links and fenced code blocks. It is built for text that is still
 * arriving, so an unclosed marker already styles what follows it; when the closing marker lands
 * nothing changes style, and the words already on screen keep their DOM nodes.
 *
 * The last block of a stream is "open": its unclosed link or trailing marker may still complete.
 * Every other block, and the whole answer once it is complete, reads unfinished syntax as text.
 */
import { type RubyCodeLang } from '../data/highlight';

/** One word and the whitespace after it. `i` counts words across the whole answer. */
interface RubyWord {
  readonly text: string;
  readonly space: string;
  readonly i: number;
}

export interface RubySegment {
  readonly style: 'text' | 'code' | 'strong' | 'em';
  /** Whitespace before the first word, so a space after inline code stays outside the code. */
  readonly lead: string;
  readonly words: readonly RubyWord[];
}

/**
 * A link's label. `href` is null while the link is still arriving or when its target is not
 * allowed, so the label shows as text and nothing is clickable.
 */
interface RubyLinkSegment {
  readonly style: 'link';
  readonly lead: string;
  readonly href: string | null;
  readonly parts: readonly RubySegment[];
}

export type RubyInline = RubySegment | RubyLinkSegment;
type RubyLine = readonly RubyInline[];
type RubyAlign = 'left' | 'center' | 'right' | null;

export type RubyBlock =
  | { readonly kind: 'p' | 'h'; readonly line: RubyLine }
  | { readonly kind: 'ul' | 'ol'; readonly items: readonly RubyLine[] }
  | { readonly kind: 'quote'; readonly paragraphs: readonly RubyLine[] }
  | {
      readonly kind: 'table';
      readonly align: readonly RubyAlign[];
      readonly head: readonly RubyLine[];
      readonly rows: ReadonlyArray<readonly RubyLine[]>;
    }
  | {
      readonly kind: 'code';
      readonly lang: RubyCodeLang;
      readonly code: string;
      readonly open: boolean;
    };

/**
 * A last line that holds only the start of a marker: `-`, `1.`, `##` or part of a code fence. Until
 * its first word arrives it could be any of them, so it is held back instead of flashing as text.
 */
const MARKER_ARRIVING = /(^|\n)[ \t]*(?:[-*]|\d+[.)]?|#{1,4}|`{1,2})[ \t]*$/;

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
const QUOTE = /^\s{0,3}>\s?/;
const TABLE_ROW = /^\s*\|/;
/** A table's divider row, or the start of one still arriving. */
const DIVIDER = /^[\s|:-]+$/;

/**
 * Returns `href` when it is safe to put on a link: http(s), mailto, or a path inside the app
 * (`/docs`, `./next`, `../up`, `#part`, `?q=1`). Anything else, including `javascript:`, `data:`,
 * protocol-relative `//host`, http(s) URLs with a user name or password, and text with spaces,
 * control characters or backslashes, is refused.
 */
export function safeHref(href: string): string | null {
  // eslint-disable-next-line no-control-regex
  if (href === '' || /[\s\\\u0000-\u001f\u007f]/.test(href)) {
    return null;
  }
  if (/^(?:\/(?!\/)|\.\.?\/|[#?])/.test(href)) {
    return href;
  }
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(href)?.[1].toLowerCase();
  if (scheme === 'mailto') {
    return href.length > 7 ? href : null;
  }
  return scheme === 'http' || scheme === 'https' ? webHref(href) : null;
}

function webHref(href: string): string | null {
  if (!URL.canParse(href)) {
    return null;
  }
  const url = new URL(href);
  // `https://user:pass@host` can disguise where a link goes, and leaks the credentials.
  return url.host === '' || url.username !== '' || url.password !== '' ? null : href;
}

/** Raw blocks before inline parsing: text lines grouped by kind. */
type RawBlock =
  | { kind: 'p' | 'h'; text: string }
  | { kind: 'ul' | 'ol' | 'quote'; items: string[] }
  | { kind: 'table'; head: string; divider: string | null; rows: string[] }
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
  function appendQuote(body: string, start: number): void {
    if (last?.kind === 'quote') {
      // A bare `>` line splits the quote into paragraphs.
      if (body.trim() === '') {
        last.items.push('');
      } else {
        const item = last.items.length - 1;
        last.items[item] = (last.items[item] + ' ' + body.trim()).trim();
      }
    } else if (body.trim() !== '') {
      // A bare marker is a quote still arriving; draw it once it has a word.
      push((last = { kind: 'quote', items: [body.trim()] }), start);
    }
  }
  function appendRow(line: string, start: number): void {
    if (last?.kind !== 'table') {
      // A bare `|` is a table still arriving; draw it once a cell has a word.
      if (line.replace(/[|\s]/g, '') === '') {
        return;
      }
      push((last = { kind: 'table', head: line, divider: null, rows: [] }), start);
    } else if (last.divider === null && DIVIDER.test(line)) {
      last.divider = line;
    } else if (last.divider === null) {
      // No divider under the first row: it was a paragraph after all.
      blocks[blocks.length - 1] = last = { kind: 'p', text: `${last.head.trim()} ${line.trim()}` };
    } else {
      last.rows.push(line);
    }
  }
  function appendItem(item: RegExpExecArray, line: string, start: number): void {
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
  }
  function appendLine(line: string, start: number): void {
    const item = ITEM.exec(line);
    if (item) {
      appendItem(item, line, start);
      return;
    }
    if (HEADING.test(line)) {
      push({ kind: 'h', text: line.replace(HEADING, '') }, start);
      last = null;
      return;
    }
    if (QUOTE.test(line)) {
      appendQuote(line.replace(QUOTE, ''), start);
      return;
    }
    if (TABLE_ROW.test(line) && (last === null || last.kind === 'table')) {
      appendRow(line, start);
      return;
    }
    // A plain line continues the open paragraph, the last list item or the quote.
    if (last?.kind === 'p') {
      last.text += ' ' + line.trim();
    } else if (last && 'items' in last) {
      const item = last.items.length - 1;
      last.items[item] = (last.items[item] + ' ' + line.trim()).trim();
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

/** Splits a table row into cell texts, ignoring pipes inside inline code or after a backslash. */
function cells(row: string): string[] {
  const out: string[] = [];
  let cell = '';
  let code = false;
  const body = row.trim().replace(/^\|/, '');
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '\\' && body[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (ch === '|' && !code) {
      out.push(cell.trim());
      cell = '';
    } else {
      code = ch === '`' ? !code : code;
      cell += ch;
    }
  }
  // A row ending in `|` leaves nothing after it; a row still arriving keeps its last cell.
  if (cell.trim() !== '' || !/\|\s*$/.test(body)) {
    out.push(cell.trim());
  }
  return out;
}

function alignments(divider: string | null, columns: number): RubyAlign[] {
  const marks = divider === null ? [] : cells(divider);
  return Array.from({ length: columns }, (_, i): RubyAlign => {
    const mark = marks.at(i) ?? '';
    const left = mark.startsWith(':');
    const right = mark.endsWith(':') && mark.length > 1;
    if (left && right) {
      return 'center';
    }
    if (right) {
      return 'right';
    }
    return left ? 'left' : null;
  });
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
  segments: RubyInline[],
  counter: WordCounter,
): number {
  let offset = 0;
  // Keep complete plain-text chunks. Appending can still change the final word or marker.
  if (previous && !/[`*_[]/.test(text)) {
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

/** A run of characters that share one style and one link. */
interface Run {
  readonly style: RubySegment['style'];
  readonly link: { readonly href: string | null } | null;
  readonly text: string;
}

/** Where a `[` opened link's label ends, where the markup after it ends, and its target. */
interface LinkSpan {
  readonly labelEnd: number;
  readonly end: number;
  readonly href: string | null;
}

/** Finds the first `]` after `from` that is not inside inline code. */
function labelEnd(text: string, from: number): number {
  let code = false;
  for (let i = from; i < text.length; i++) {
    if (text[i] === '`') {
      code = !code;
    } else if (!code && (text[i] === ']' || text[i] === '[')) {
      return text[i] === ']' ? i : -1;
    }
  }
  return text.length;
}

/** Finds the `)` that closes a link target, so `wiki/Ruby_(gem)` keeps its own parentheses. */
function targetEnd(text: string, from: number): number {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    if (text[i] === '(') {
      depth++;
    } else if (text[i] === ')' && depth-- === 0) {
      return i;
    }
  }
  return -1;
}

/**
 * Reads `[label](href)` from the `[` at `at`. In an open line, a link still arriving is returned
 * with no target, so its label shows as plain words that become a link once it completes.
 */
function linkAt(text: string, at: number, open: boolean): LinkSpan | null {
  const close = labelEnd(text, at + 1);
  // A `[` at the very end may still get its label.
  if (close < 0 || (close === at + 1 && close < text.length)) {
    return null;
  }
  const pending = { labelEnd: close, end: text.length, href: null };
  if (close === text.length || close + 1 === text.length) {
    return open ? pending : null;
  }
  if (text[close + 1] !== '(') {
    return null;
  }
  const end = targetEnd(text, close + 2);
  const target = text.slice(close + 2, end < 0 ? undefined : end);
  if (/\s/.test(target)) {
    return null;
  }
  if (end < 0) {
    return open ? pending : null;
  }
  return { labelEnd: close, end: end + 1, href: safeHref(target) };
}

const WORDISH = /[\p{L}\p{N}_]/u;

/** Whether the character at `j` can close a span that `marker` opened. */
function closesAt(text: string, j: number, marker: '*' | '**' | '_'): boolean {
  const before = text.at(j - 1) ?? ' ';
  const next = text.at(j + 1);
  if (marker === '**') {
    return text[j] === '*' && next === '*';
  }
  if (marker === '*') {
    return text[j] === '*' && next !== '*' && before !== '*' && before.trim() !== '';
  }
  return text[j] === '_' && before.trim() !== '' && !WORDISH.test(next ?? ' ');
}

/**
 * Splits a line into runs of one style. Markers are consumed; anything unmatched stays text.
 * Each marker method returns how many characters it consumed, or 0 to leave the character as text.
 */
class RunScanner {
  readonly runs: Run[] = [];
  private style: RubySegment['style'] = 'text';
  /** The style inline code returns to. */
  private outer: RubySegment['style'] = 'text';
  /** The character that opened the current italics. */
  private em = '';
  private link: (LinkSpan & { readonly run: Run['link'] }) | null = null;
  private buffer = '';

  constructor(
    private readonly text: string,
    private readonly open: boolean,
  ) {
    for (let i = 0; i < text.length;) {
      if (i === this.link?.labelEnd) {
        this.flush();
        i = this.link.end;
        this.link = null;
        continue;
      }
      const used = this.marker(i);
      if (used === 0) {
        this.buffer += text[i];
      }
      i += Math.max(used, 1);
    }
    this.flush();
  }

  private marker(i: number): number {
    const ch = this.text[i];
    if (this.style === 'code' || ch === '`') {
      return this.code(ch);
    }
    if (ch === '[') {
      return this.bracket(i);
    }
    if (ch === '*') {
      return this.star(i);
    }
    return ch === '_' ? this.underscore(i) : 0;
  }

  private code(ch: string): number {
    if (ch !== '`') {
      return 0;
    }
    if (this.style === 'code') {
      this.switchTo(this.outer);
    } else {
      this.outer = this.style;
      this.switchTo('code');
    }
    return 1;
  }

  private bracket(i: number): number {
    const span = this.link ? null : linkAt(this.text, i, this.open);
    if (!span) {
      return 0;
    }
    this.flush();
    this.link = { ...span, run: { href: span.href } };
    return 1;
  }

  private star(i: number): number {
    const next = this.text.at(i + 1);
    if (next === '*') {
      if (this.style === 'em' || (this.style === 'text' && !this.closes(i + 2, '**'))) {
        return 0;
      }
      this.switchTo(this.style === 'strong' ? 'text' : 'strong');
      return 2;
    }
    // A lone trailing star is probably the first half of `**`; hold it back until the next token.
    if (next === undefined && this.open) {
      return 1;
    }
    return this.singleStar(i, next);
  }

  private singleStar(i: number, next: string | undefined): number {
    if (this.style === 'em' && this.em === '*' && (this.text.at(i - 1) ?? ' ').trim() !== '') {
      this.switchTo('text');
      return 1;
    }
    return this.style === 'text' && next !== undefined && next.trim() !== ''
      ? this.openEm('*', i)
      : 0;
  }

  private underscore(i: number): number {
    const before = this.text.at(i - 1) ?? ' ';
    const next = this.text.at(i + 1);
    if (
      this.style === 'em' &&
      this.em === '_' &&
      before.trim() !== '' &&
      !WORDISH.test(next ?? ' ')
    ) {
      this.switchTo('text');
      return 1;
    }
    if (this.style !== 'text' || WORDISH.test(before)) {
      return 0;
    }
    // An underscore after a space may open italics once the next letter arrives.
    if (next === undefined) {
      return this.open ? 1 : 0;
    }
    return next.trim() !== '' ? this.openEm('_', i) : 0;
  }

  private openEm(marker: '*' | '_', i: number): number {
    if (!this.closes(i + 1, marker)) {
      return 0;
    }
    this.em = marker;
    this.switchTo('em');
    return 1;
  }

  /**
   * An open line may still receive the closing marker, so any opener styles what follows. In a
   * finished line an opener with no closer ahead, as in `2*3 = 6` or `src/*.ts`, stays text.
   */
  private closes(from: number, marker: '*' | '**' | '_'): boolean {
    if (this.open) {
      return true;
    }
    const end = this.link?.labelEnd ?? this.text.length;
    let code = false;
    for (let j = from; j < end; j++) {
      if (this.text[j] === '`') {
        code = !code;
      } else if (!code && closesAt(this.text, j, marker)) {
        return true;
      }
    }
    return false;
  }

  private switchTo(style: RubySegment['style']): void {
    this.flush();
    this.style = style;
  }

  private flush(): void {
    if (this.buffer !== '') {
      this.runs.push({ style: this.style, link: this.link?.run ?? null, text: this.buffer });
    }
    this.buffer = '';
  }
}

function words(part: string, counter: WordCounter): { lead: string; words: RubyWord[] } {
  const lead = /^\s*/.exec(part)![0];
  return {
    lead,
    words: [...part.slice(lead.length).matchAll(/(\S+)(\s*)/g)].map(([, t, s]) => ({
      text: t,
      space: s,
      i: counter.advance(),
    })),
  };
}

/** Cuts long plain text into chunks, so a finished chunk keeps its object while the text grows. */
function chunks(segment: RubySegment): RubySegment[] {
  const { style, lead, words } = segment;
  if (style !== 'text' || words.length <= 64) {
    return [segment];
  }
  return Array.from({ length: Math.ceil(words.length / 64) }, (_, n) => ({
    style,
    lead: n === 0 ? lead : '',
    words: words.slice(n * 64, n * 64 + 64),
  }));
}

/**
 * Splits a line into styled segments of words; `counter` numbers the words across blocks. `open`
 * marks the line the stream is still writing.
 */
function inline(
  text: string,
  counter: WordCounter,
  open: boolean,
  previous?: Extract<RubyBlock, { kind: 'p' | 'h' }>,
): RubyInline[] {
  const segments: RubyInline[] = [];
  const offset = retainWords(text, previous, segments, counter);
  let group = null as { link: Run['link']; parts: RubySegment[] } | null;
  for (const run of new RunScanner(text.slice(offset), open).runs) {
    let part = run.text;
    if (run.link !== group?.link) {
      group = run.link ? { link: run.link, parts: [] } : null;
      if (group && run.link) {
        // The lead sits outside the link, so the underline starts at the first word.
        const lead = /^\s*/.exec(part)![0];
        segments.push({ style: 'link', lead, href: run.link.href, parts: group.parts });
        part = part.slice(lead.length);
      }
    }
    const segment = { style: run.style, ...words(part, counter) };
    if (segment.words.length > 0 || segment.lead !== '') {
      (group?.parts ?? segments).push(...chunks(segment));
    }
  }
  return segments;
}

/** The last block of an open stream, and the block parsed before it. */
interface BlockContext {
  readonly open: boolean;
  readonly previous: RubyBlock | undefined;
}

function toTable(
  b: Extract<RawBlock, { kind: 'table' }>,
  counter: WordCounter,
  open: boolean,
): RubyBlock {
  // A lone row with no divider under it is a table only while the divider may still come.
  if (b.divider === null && !open) {
    return { kind: 'p', line: inline(b.head.trim(), counter, false) };
  }
  const head = cells(b.head);
  const rows = b.rows.map(cells);
  // The stream writes the last cell it has reached; missing cells stay empty.
  const reached = Math.min((rows.at(-1) ?? head).length, head.length) - 1;
  const fit = (row: readonly string[], r: number) =>
    head.map((_, c) =>
      inline(row.at(c) ?? '', counter, open && r === rows.length && c === reached),
    );
  return {
    kind: 'table',
    align: alignments(b.divider, head.length),
    head: fit(head, 0),
    rows: rows.map((row, r) => fit(row, r + 1)),
  };
}

function toBlock(b: RawBlock, counter: WordCounter, { open, previous }: BlockContext): RubyBlock {
  // Only the last line of an open block can still be arriving.
  const lines = (texts: readonly string[]) =>
    texts.map((t, i) => inline(t, counter, open && i === texts.length - 1));
  switch (b.kind) {
    case 'code':
      return { kind: 'code', lang: b.lang, code: b.lines.join('\n'), open: b.open };
    case 'ul':
    case 'ol':
      return { kind: b.kind, items: lines(b.items) };
    case 'quote':
      return { kind: 'quote', paragraphs: lines(b.items.filter((t) => t !== '')) };
    case 'table':
      return toTable(b, counter, open);
    case 'p':
    case 'h':
      return {
        kind: b.kind,
        line: inline(b.text, counter, open, previous?.kind === b.kind ? previous : undefined),
      };
  }
}

export function answerParser() {
  let source: string | undefined;
  let parsed: RubyBlock[] = [];
  let start = 0;
  let firstWord = 0;
  /**
   * Parses everything received so far. Pass `complete` once the stream has ended, so a link or
   * marker left unfinished at the very end reads as text.
   */
  return (received: string, complete = false): RubyBlock[] => {
    const text = complete ? received : received.replace(MARKER_ARRIVING, '$1');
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
      const last = index === starts.length - 1;
      if (last) {
        firstWord = counter.i;
        start += starts[index];
      }
      return toBlock(b, counter, {
        open: last && !complete,
        previous: index === 0 ? previous : undefined,
      });
    });
    source = tail.length > 0 ? text : undefined;
    parsed = [...parsed.slice(0, -1), ...tail];
    return parsed;
  };
}

export function parseAnswer(source: string, complete = false): RubyBlock[] {
  return answerParser()(source, complete);
}
