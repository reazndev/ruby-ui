import { describe, expect, it } from 'vitest';

import { highlightLines, type RubyToken } from './highlight';
import { parseAnswer } from '../ai/markdown';

const token = (text: string, kind: RubyToken['kind'] = '') => ({ text, kind });

describe('highlightLines', () => {
  it('honors rule priority at the same position and splits multiline tokens', () => {
    expect(highlightLines('/* if\n  else */\nconst X = `return\nnull`;\n', 'ts')).toEqual([
      [token('/* if', 'comment')],
      [token('  else */', 'comment')],
      [
        token('const', 'keyword'),
        token(' '),
        token('X', 'type'),
        token(' '),
        token('=', 'punct'),
        token(' '),
        token('`return', 'string'),
      ],
      [token('null`', 'string'), token(';', 'punct')],
      [],
    ]);
    expect(highlightLines('{"value": true, "str": "null"}', 'json')).toEqual([
      [
        token('{', 'punct'),
        token('"value"', 'prop'),
        token(':', 'punct'),
        token(' '),
        token('true', 'keyword'),
        token(',', 'punct'),
        token(' '),
        token('"str"', 'prop'),
        token(':', 'punct'),
        token(' '),
        token('"null"', 'string'),
        token('}', 'punct'),
      ],
    ]);
  });

  it('skips plain text without losing it, or the next call’s leading tokens', () => {
    expect(highlightLines('🦊 <!-- <b>\n ok --> <p>word</p>', 'html')).toEqual([
      [token('🦊 '), token('<!-- <b>', 'comment')],
      [
        token(' ok -->', 'comment'),
        token(' '),
        token('<p', 'tag'),
        token('>', 'tag'),
        token('word'),
        token('</p', 'tag'),
        token('>', 'tag'),
      ],
    ]);
    expect(highlightLines('<span>', 'html')).toEqual([[token('<span', 'tag'), token('>', 'tag')]]);
  });

  it('keeps multiline anchors and lookbehind in shell and stylesheet rules', () => {
    expect(highlightLines('   echo $HOME\nls --all # test', 'bash')).toEqual([
      [token('   '), token('echo', 'fn'), token(' '), token('$HOME', 'var')],
      [
        token('ls', 'fn'),
        token(' '),
        token('--all', 'attr'),
        token(' '),
        token('# test', 'comment'),
      ],
    ]);
    expect(highlightLines('--c: #abc;', 'scss')).toEqual([
      [
        token('--c', 'var'),
        token(':', 'punct'),
        token(' '),
        token('#abc', 'number'),
        token(';', 'punct'),
      ],
    ]);
    expect(highlightLines('🦊 <script>\n', 'text')).toEqual([[token('🦊 <script>')], []]);
  });
});

it.each(['constructor', '__proto__', 'unknown'])('renders %s as plain text', (lang) => {
  expect(parseAnswer(['```' + lang, '42', '```'].join('\n'))[0]).toMatchObject({
    kind: 'code',
    lang: 'text',
  });
  // @ts-expect-error -- Untrusted language names can arrive from JavaScript clients.
  expect(highlightLines('42', lang)).toEqual([[{ text: '42', kind: '' }]]);
});

it.each(['ts', 'scss', 'html', 'bash'] as const)(
  'keeps oversized %s input intact without parsing it',
  (lang) => {
    const line = 'a'.repeat(100000) + '()';
    expect(highlightLines(line + '\n', lang)).toEqual([[{ text: line, kind: '' }], []]);
  },
);

it.each([
  ['ts', '/*a'],
  ['scss', '/*a'],
  ['html', '<!--a'],
] as const)('keeps an open %s comment across lines', (lang, opener) => {
  const line = opener.repeat(800);
  const lines = Array<string>(16).fill(line);
  expect(highlightLines(lines.join('\n'), lang)).toEqual(
    lines.map((text) => [token(text, 'comment')]),
  );
});
