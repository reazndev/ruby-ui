import { describe, expect, it } from 'vitest';
import { playgroundCode } from './playground';

const template = '<div rubyCollapsible [(open)]="open" [disabled]="disabled()" [size]="size()" [icon]="rubyChevronDown">';
const defaults = { open: false, disabled: false, size: 'md' };

describe('Playground code', () => {
  it('leaves out values that still equal their defaults', () => {
    expect(playgroundCode(template, defaults, defaults)).toBe('<div rubyCollapsible [icon]="rubyChevronDown">');
  });

  it('keeps required inputs even at their defaults', () => {
    expect(playgroundCode('<ruby-kbd [keys]="keys()" />', { keys: 'mod+k' }, { keys: 'mod+k' }, new Set(['keys'])))
      .toBe('<ruby-kbd keys="mod+k" />');
  });

  it('writes changed values as literals, strings as plain attributes', () => {
    expect(playgroundCode(template, { open: true, disabled: true, size: 'lg' }, defaults))
      .toBe('<div rubyCollapsible [open]="true" [disabled]="true" size="lg" [icon]="rubyChevronDown">');
  });
});
