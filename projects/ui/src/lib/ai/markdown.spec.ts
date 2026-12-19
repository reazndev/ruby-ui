import { expect, it } from 'vitest';

import { answerParser, parseAnswer } from './markdown';

it('matches a fresh parse at every token boundary, including partial fences and list markers', () => {
  expect.hasAssertions();
  const parse = answerParser();
  const text = 'hello\n\n- foo\n- bar\n\n# chapter\n\n```ts\nconst a = 1;\n\n```\n\n**end**';
  for (let i = 0; i <= text.length; i++) {
    const prefix = text.slice(0, i);
    expect(parse(prefix)).toEqual(parseAnswer(prefix));
  }
  expect(parse('new answer')).toEqual(parseAnswer('new answer'));
});

it('reuses complete blocks and chunks of a long plain paragraph', () => {
  const parse = answerParser();
  const text = '# title\n\n' + 'word '.repeat(160);
  const before = parse(text);
  const after = parse(text + 'again');
  expect(after[0]).toBe(before[0]);
  if (before[1].kind !== 'p' || after[1].kind !== 'p') {
    throw Error('Expected paragraphs');
  }
  expect(after[1].line[0]).toBe(before[1].line[0]);
  expect(after).toEqual(parseAnswer(text + 'again'));
});
