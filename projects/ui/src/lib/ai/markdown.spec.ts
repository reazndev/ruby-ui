import { describe, expect, it } from 'vitest';

import { answerParser, parseAnswer, type RubyBlock, type RubyInline, safeHref } from './markdown';

/** The words of a line as `style:text`, links as `link(href):…`, to compare shapes briefly. */
function shape(line: readonly RubyInline[]): string[] {
  return line.flatMap((s) =>
    s.style === 'link'
      ? [`link(${s.href ?? ''}):${shape(s.parts).join(' ')}`]
      : s.words.map((w) => `${s.style}:${w.text}`),
  );
}

function line(block: RubyBlock | undefined): readonly RubyInline[] {
  if (block?.kind !== 'p' && block?.kind !== 'h') {
    throw Error(`Expected a paragraph, got ${String(block?.kind)}`);
  }
  return block.line;
}

const first = (text: string, complete = false) => shape(line(parseAnswer(text, complete)[0]));

it('matches a fresh parse at every token boundary, including partial fences and list markers', () => {
  expect.hasAssertions();
  const parse = answerParser();
  const text =
    'hello\n\n- foo\n- bar\n\n# chapter\n\n```ts\nconst a = 1;\n\n```\n\n**end** *it* _too_ ' +
    'see [the `docs`](/docs) now\n\n> quoted **line**\n>\n> second\n\n' +
    '| Name | Value |\n|:-----|------:|\n| a [b](https://x.dev) | `1|2` |\n| c |\n\nafter';
  for (let i = 0; i <= text.length; i++) {
    const prefix = text.slice(0, i);
    expect(parse(prefix)).toEqual(parseAnswer(prefix));
    expect(parse(prefix, true)).toEqual(parseAnswer(prefix, true));
  }
  expect(parse('new answer')).toEqual(parseAnswer('new answer'));
});

it('reuses complete blocks and chunks of a long plain paragraph', () => {
  const parse = answerParser();
  const text = '# title\n\n' + 'word '.repeat(160);
  const before = parse(text);
  const after = parse(text + 'again');
  expect(after[0]).toBe(before[0]);
  expect(line(after[1])[0]).toBe(line(before[1])[0]);
  expect(after).toEqual(parseAnswer(text + 'again'));
});

describe('links', () => {
  it('links a complete label with an allowed target, styles inside the label included', () => {
    expect(first('read [the **guide**](https://ruby.dev/a?b=1#c) first')).toEqual([
      'text:read',
      'link(https://ruby.dev/a?b=1#c):text:the strong:guide',
      'text:first',
    ]);
    expect(first('**[Docs](/docs)**')).toEqual(['link(/docs):strong:Docs']);
    expect(first('[`run()`](./api)')).toEqual(['link(./api):code:run()']);
    expect(first('[gem](https://en.wikipedia.org/wiki/Ruby_(gem)).')).toEqual([
      'link(https://en.wikipedia.org/wiki/Ruby_(gem)):text:gem',
      'text:.',
    ]);
  });

  it('keeps the label as words without a target while the link streams in', () => {
    expect.hasAssertions();
    expect(first('see [the gu')).toEqual(['text:see', 'link():text:the text:gu']);
    for (const text of ['see [the guide]', 'see [the guide](', 'see [the guide](/do']) {
      expect(first(text)).toEqual(['text:see', 'link():text:the text:guide']);
    }
  });

  it('keeps word indices while a link completes, so the words keep their nodes', () => {
    const parse = answerParser();
    const pending = line(parse('see [the guide](/do')[0]);
    const done = line(parse('see [the guide](/docs) ok')[0]);
    const indices = (l: readonly RubyInline[]) =>
      l.flatMap((s) =>
        (s.style === 'link' ? s.parts : [s]).flatMap((p) => p.words.map((w) => w.i)),
      );
    expect(indices(done).slice(0, 3)).toEqual(indices(pending));
  });

  it('reads an unfinished link as text once the stream is complete or a later block starts', () => {
    expect(first('see [the guide](/do', true)).toEqual([
      'text:see',
      'text:[the',
      'text:guide](/do',
    ]);
    expect(first('a [b', true)).toEqual(['text:a', 'text:[b']);
    expect(first('a [b\n\nnext')).toEqual(['text:a', 'text:[b']);
  });

  it('shows plain brackets that are not links as they are', () => {
    expect(first('array[0] and [note] here')).toEqual([
      'text:array[0]',
      'text:and',
      'text:[note]',
      'text:here',
    ]);
    expect(first('[a b](not a url) []() x')).toEqual([
      'text:[a',
      'text:b](not',
      'text:a',
      'text:url)',
      'text:[]()',
      'text:x',
    ]);
    expect(first('`[a](/b)`')).toEqual(['code:[a](/b)']);
  });

  it('never gives a refused target a link, but keeps its label', () => {
    expect.hasAssertions();
    for (const href of [
      'javascript:alert(1)',
      'JaVaScRiPt:x',
      'data:text/html,x',
      '//evil.dev',
      'vbscript:x',
    ]) {
      expect(first(`[click](${href})`)).toEqual(['link():text:click']);
    }
  });
});

describe('safeHref', () => {
  it('allows http(s), mailto and in-app paths', () => {
    expect.hasAssertions();
    for (const href of [
      'https://ruby.dev',
      'HTTP://ruby.dev/a',
      'mailto:hi@ruby.dev',
      '/docs/a?b#c',
      './next',
      '../up',
      '#part',
      '?q=1',
    ]) {
      expect(safeHref(href)).toBe(href);
    }
  });

  it('refuses other schemes, hosts without a scheme and hidden characters', () => {
    expect.hasAssertions();
    for (const href of [
      '',
      'javascript:alert(1)',
      'java\tscript:alert(1)',
      ' javascript:x',
      'data:text/html,x',
      'blob:https://x',
      'file:///etc/passwd',
      '//evil.dev',
      '/\\evil.dev',
      'https:',
      'https://',
      'mailto:',
      'docs/page',
      'https://ruby.dev/a b',
      'https://ruby.dev/\u0000',
      'https://user@ruby.dev',
      'https://user:pass@ruby.dev/a',
      'HTTP://:pass@ruby.dev',
    ]) {
      expect(safeHref(href)).toBeNull();
    }
  });
});

describe('italics and markers', () => {
  it('reads single stars and word-edge underscores as italics', () => {
    expect(first('an *idea* and _another_ one')).toEqual([
      'text:an',
      'em:idea',
      'text:and',
      'em:another',
      'text:one',
    ]);
    expect(first('**bold** then *it*')).toEqual(['strong:bold', 'text:then', 'em:it']);
  });

  it('leaves intraword underscores and spaced stars as text', () => {
    expect(first('snake_case_name and 2 * 3 * 4')).toEqual([
      'text:snake_case_name',
      'text:and',
      'text:2',
      'text:*',
      'text:3',
      'text:*',
      'text:4',
    ]);
  });

  it('styles what follows an open marker and holds back a trailing star only while streaming', () => {
    expect(first('an *ide')).toEqual(['text:an', 'em:ide']);
    expect(first('it costs 5*')).toEqual(['text:it', 'text:costs', 'text:5']);
    expect(first('it costs 5*', true)).toEqual(['text:it', 'text:costs', 'text:5*']);
  });

  it('keeps an unmatched marker as text in finished lines, and styles it while streaming', () => {
    expect(first('so 2*3 = 6', true)).toEqual(['text:so', 'text:2*3', 'text:=', 'text:6']);
    expect(first('lint src/*.ts files', true)).toEqual([
      'text:lint',
      'text:src/*.ts',
      'text:files',
    ]);
    expect(first('a **loose start', true)).toEqual(['text:a', 'text:**loose', 'text:start']);
    expect(first('call _private now', true)).toEqual(['text:call', 'text:_private', 'text:now']);
    expect(first('`a*b` then 2*3', true)).toEqual(['code:a*b', 'text:then', 'text:2*3']);
    expect(first('[x *y](/z) *w*', true)).toEqual(['link(/z):text:x text:*y', 'em:w']);
    expect(shape(line(parseAnswer('2*3 = 6\n\nnext')[0]))).toEqual([
      'text:2*3',
      'text:=',
      'text:6',
    ]);
    expect(first('so 2*3 = 6')).toEqual(['text:so', 'text:2', 'em:3', 'em:=', 'em:6']);
  });

  it('opens code inside bold and returns to bold after it', () => {
    expect(first('**use `x` here**')).toEqual(['strong:use', 'code:x', 'strong:here']);
    expect(first('`a*b*c` and `_x_`')).toEqual(['code:a*b*c', 'text:and', 'code:_x_']);
  });
});

describe('blocks', () => {
  it('builds tables with alignment, pipes in code and padded rows', () => {
    const [table] = parseAnswer(
      '| Name | Value | Note |\n|:--|--:|:-:|\n| a | `1|2` |\n| b \\| c | 3 | ok |',
      true,
    );
    if (table.kind !== 'table') {
      throw Error('Expected a table');
    }
    expect(table.align).toEqual(['left', 'right', 'center']);
    expect(table.head.map(shape)).toEqual([['text:Name'], ['text:Value'], ['text:Note']]);
    expect(table.rows.map((row) => row.map(shape))).toEqual([
      [['text:a'], ['code:1|2'], []],
      [['text:b', 'text:|', 'text:c'], ['text:3'], ['text:ok']],
    ]);
  });

  it('shows a header row as a table while its divider may still come, and as text after', () => {
    expect(parseAnswer('| a | b |')[0].kind).toBe('table');
    expect(parseAnswer('| a | b |\n|--')[0].kind).toBe('table');
    expect(first('| a | b |', true)).toEqual(['text:|', 'text:a', 'text:|', 'text:b', 'text:|']);
    expect(parseAnswer('| a | b |\nplain')[0].kind).toBe('p');
    expect(parseAnswer('| a |\n| b |')[0].kind).toBe('p');
    expect(parseAnswer('|')).toEqual([]);
  });

  it('groups quote lines into paragraphs and waits for a bare marker', () => {
    expect(parseAnswer('>')).toEqual([]);
    const [quote] = parseAnswer('> one\ncontinued\n>\n> two');
    if (quote.kind !== 'quote') {
      throw Error('Expected a quote');
    }
    expect(quote.paragraphs.map(shape)).toEqual([['text:one', 'text:continued'], ['text:two']]);
  });
});

describe('markers that are still arriving', () => {
  it.each(['-', '- ', '*', '1', '1.', '2)', '#', '## ', '`', '``'])(
    'holds back %j on a line of its own',
    (marker) => {
      expect(parseAnswer(`Intro\n\n${marker}`)).toEqual(parseAnswer('Intro\n\n'));
    },
  );

  it('shows a marker the finished answer ends with', () => {
    expect(first('1.', true)).toEqual(['text:1.']);
    expect(first('#', true)).toEqual(['text:#']);
  });

  it('shows the marker as soon as its first word arrives', () => {
    expect(parseAnswer('Intro\n\n- a').map((b) => b.kind)).toEqual(['p', 'ul']);
    expect(parseAnswer('In 2024')).toEqual(parseAnswer('In 2024', true));
  });

  it('holds back a bracket at the very end until its label starts', () => {
    expect(first('see [')).toEqual(['text:see']);
    expect(first('see []')).toEqual(['text:see', 'text:[]']);
  });
});
