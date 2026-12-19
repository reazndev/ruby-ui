---
name: Diff view
group: Data display
classes: [RubyDiffView]
selectors: [ruby-diff]
showcase: /diff-view
summary: Added and removed lines with line-number gutters, unified or side by side; reach for it to show a change to code
layer: −1 (the code well it shares with the code block)
related: [code-block, copy-button]
---

# Diff view

## Example structure

```text
ruby-diff
```

Added and removed lines in the code block's −1 well, with gutters and a +/− mark on each changed row.

The global ruby-ui stylesheet loads the bundled Paper Mono font. Override `--font-mono` to use your own typeface.

## Use it when / not when

- Use it to show a change: a patch in a review, a before and after, an edit to a config file.
- Showing code that did not change: [code-block](code-block.md).
- Showing two values side by side that are not code versions: a table or [description-list](description-list.md).

## Quick start

```ts
import { RubyDiffView } from '@reazndev/ruby-ui/data';
// imports: [RubyDiffView]
```

```html
<ruby-diff lang="ts" filename="clamp.ts" [diff]="patch" view="split" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-diff` | `diff: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`languageIcon: boolean = true`<br>`view: 'unified' \| 'split' = 'unified'` |
<!-- api:end -->

## Options

| View | Looks like | Use it for |
|---|---|---|
| `unified` (default) | One column: removed lines above added lines, two number gutters | Small edits, narrow columns, phones |
| `split` | Old file left, new file right, rows paired | Rewrites where both sides matter |

- `split` falls back to `unified` below 560px of width, measured on the component itself.
- `lang`, `filename` and `languageIcon` work as on the [code block](code-block.md).

## Patterns

```html
<!-- A review of one file -->
<ruby-diff filename="clamp.ts" [diff]="patch" />

<!-- Side by side, with the view chosen by the reader -->
<ruby-diff [diff]="patch" [view]="view()" />
```

```ts
// A unified diff body: hunk headers are optional, the +, - and space prefixes are required.
readonly patch = `
  @@ -1,3 +1,3 @@
   export const ease = 'cubic-bezier(.23, 1, .32, 1)';
  -export const rate = 0.2;
  +export const rate = 0.25;
`;
```

## Design advice

- Do keep two or three context lines around each change, as `git diff` does, so the reader can place it.
- Keep the `+` and `−` marks: they are always drawn and are text, so a change reads without color.
- Don't use `split` in a narrow column; it will fall back anyway, so pick `unified` on purpose.
- Don't put a diff in a card. It sits on its own −1 well like a code block.
- Don't show a whole file as a diff to show one line; cut the patch to its hunks.

## Accessibility and motion

- In `split` the rows are a `role="table"` with cells, and the table is labelled "Changes, side by side".
- In `unified` the diff is a plain `<pre>`. Line numbers are hidden from screen readers.
- The `+` and `−` marks are real text, not only color.
- Motion: none of its own. Switching `view` swaps the layout at once; the rows do not animate.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-diff-view-radius` | Well corner radius | `--r-card` minus 4px (16px) |
| `--ruby-diff-view-font-size` | Code size, in both layouts | 13px |

A diff does not read the code block variables. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Unknown languages render as plain text. Highlighting also turns off for blocks over 65,536 characters or lines over 4,096 characters.

- `diff` must be a unified diff body. Without a hunk header, the line numbers start at 1.
- Each line is highlighted on its own, so a string or block comment that spans lines is colored
  wrongly after its first line.
- The shared indent is removed from the whole body. If every line starts with a context space, that
  space is stripped and the markers are lost. Keep at least one `@@`, `+` or `-` line.
- `split` needs 560px of width. On a phone, `view="split"` shows the unified view without warning.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyDiffView } from '@reazndev/ruby-ui/data';

const PATCH = `
  @@ -1,7 +1,8 @@
   import { RubyMotion } from './motion';
  -export function clamp(n, min, max) {
  -  return n;
  +export function clamp(n: number, min: number, max: number): number {
  +  // keep n inside [min, max]
  +  return Math.min(Math.max(n, min), max);
   }

   export const ease = 'cubic-bezier(.23, 1, .32, 1)';
`;

@Component({
  selector: 'app-example',
  imports: [RubyDiffView],
  templateUrl: './example.html',
})
export class Example {
  protected readonly patch = PATCH;
}
```

```html
<ruby-diff
  class="demo"
  filename="clamp.ts"
  [diff]="patch"
/>
```
