import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { dedent, RubyCodeBlock } from './code-block';
import { RubyDiffView } from './diff-view';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

@Component({
  imports: [RubyCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-code-block
    lang="html"
    [code]="code()"
    [maxLines]="maxLines()"
  />`,
})
class Host {
  readonly code = signal('<b>one</b>\ntwo\nthree');
  readonly maxLines = signal<number | undefined>(undefined);
}

function render() {
  // jsdom has no Web Animations; at Instant nothing animates.
  TestBed.inject(RubyMotion).setSpeed(0);
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = fixtureHost(fixture);
  const lines = () => [...el.querySelectorAll<HTMLElement>('.ruby-code-line')];
  const update = (change: (host: Host) => void) => {
    change(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { lines, update };
}

const text = (line: HTMLElement) => line.querySelector('.ruby-code-text')!.textContent;

describe('RubyCodeBlock', () => {
  it('renders each line with its number and highlighted tokens as text', () => {
    const { lines } = render();
    expect(lines().map(text)).toEqual(['<b>one</b>', 'two', 'three']);
    expect(lines().map((l) => l.querySelector('.ruby-code-no')!.textContent)).toEqual([
      '1',
      '2',
      '3',
    ]);
    const first = lines()[0];
    expect(first.querySelector('b')).toBeNull();
    expect(first.querySelector('.t-tag')!.textContent).toBe('<b');
  });

  it('renders only the first maxLines and adds the rest when unfolded', () => {
    const { lines, update } = render();
    update((host) => host.maxLines.set(2));
    const kept = lines();
    expect(kept.map(text)).toEqual(['<b>one</b>', 'two']);
    update((host) => host.maxLines.set(undefined));
    expect(lines().map(text)).toEqual(['<b>one</b>', 'two', 'three']);
    expect(lines().slice(0, 2)).toEqual(kept);
  });

  it('keeps every line it already drew when the code changes', () => {
    const { lines, update } = render();
    const [first, second] = lines();
    update((host) => host.code.set('<b>one</b>\ntwo!\nthree\nfour'));
    expect(lines().map(text)).toEqual(['<b>one</b>', 'two!', 'three', 'four']);
    expect(lines()[0]).toBe(first);
    // A line that was still being written keeps the fade it started with.
    expect(lines()[1]).toBe(second);
  });
});

it('preserves nested tabs, handles large inputs and clamps negative previews', () => {
  expect(dedent('root\n\tchild')).toBe('root\n\tchild');
  expect(dedent('  ok\n'.repeat(150000))).toBe('ok\n'.repeat(150000).trimEnd());
  const { lines, update } = render();
  update((host) => host.maxLines.set(-2));
  expect(lines()).toHaveLength(0);
});

it('reserves the gutter of the longest line number on every line, folded ones included', () => {
  const code = Array.from({ length: 120 }, (_, i) => `line ${i}`).join('\n');
  const block = TestBed.createComponent(RubyCodeBlock);
  block.componentRef.setInput('code', code);
  block.componentRef.setInput('maxLines', 5);
  block.detectChanges();
  const digits = (host: HTMLElement) =>
    host.querySelector<HTMLElement>('.ruby-code')?.style.getPropertyValue('--code-digits');
  expect(digits(fixtureHost(block))).toBe('3');

  const diff = TestBed.createComponent(RubyDiffView);
  diff.componentRef.setInput('diff', '@@ -98,2 +998,3 @@\n a\n-b\n+c\n+d');
  diff.detectChanges();
  expect(digits(fixtureHost(diff))).toBe('4');
});
