import { describe, expect, it } from 'vitest';

import { playgroundCode } from './playground';

const template =
  '<div rubyCollapsible [(open)]="open" [disabled]="disabled()" [size]="size()" [icon]="rubyChevronDown">';
const defaults = { open: false, disabled: false, size: 'md' };

describe('Playground code', () => {
  it('leaves out values that still equal their defaults', () => {
    expect(playgroundCode(template, defaults, defaults)).toBe(
      '<div rubyCollapsible [icon]="rubyChevronDown">',
    );
  });

  it('keeps required inputs even at their defaults', () => {
    expect(
      playgroundCode(
        '<ruby-kbd [keys]="keys()" />',
        { keys: 'mod+k' },
        { keys: 'mod+k' },
        new Set(['keys']),
      ),
    ).toBe('<ruby-kbd keys="mod+k" />');
  });

  it('writes changed values as literals, strings as plain attributes', () => {
    expect(playgroundCode(template, { open: true, disabled: true, size: 'lg' }, defaults)).toBe(
      '<div rubyCollapsible [open]="true" [disabled]="true" size="lg" [icon]="rubyChevronDown">',
    );
  });

  it('puts a wrapped tag back on one line once it is down to three attributes', () => {
    const wrapped =
      '<div\n  rubyCollapsible\n  class="demo"\n  [(open)]="open"\n  [disabled]="disabled()">\n  <p>Body</p>\n</div>';
    expect(playgroundCode(wrapped, defaults, defaults)).toBe(
      '<div rubyCollapsible class="demo">\n  <p>Body</p>\n</div>',
    );
    expect(playgroundCode(wrapped, { ...defaults, open: true, disabled: true }, defaults)).toBe(
      '<div\n  rubyCollapsible\n  class="demo"\n  [open]="true"\n  [disabled]="true">\n  <p>Body</p>\n</div>',
    );
  });

  it('unwraps a self-closing tag', () => {
    const wrapped =
      '<ruby-calendar\n  [(date)]="date"\n  [view]="view()"\n  [weekStartsOn]="first()"\n  [disabled]="disabled()" />';
    const values = { view: 'month', first: 1, disabled: false };
    expect(playgroundCode(wrapped, values, values)).toBe('<ruby-calendar [(date)]="date" />');
  });
});
