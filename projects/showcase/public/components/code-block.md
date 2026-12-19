---
name: Code block
group: Data display
classes: [RubyCodeBlock, RubyCodeFrame, RubyCodeTokens]
selectors: [ruby-code-block, ruby-code-frame, [rubyCodeTokens]]
showcase: /code-block
summary: Highlighted code in a well with optional line numbers, a file name tab and a copy button; reach for it to show code a reader will read or copy
layer: −1 (the well; the file name tab and copy button sit on it)
related: [diff-view, copy-button, surface-and-well]
---

# Code block

## Example structure

```text
ruby-code-block
```

Highlighted code in a −1 well, with line numbers, an optional file name tab and a copy button.

The global ruby-ui stylesheet loads the bundled Paper Mono font. Override `--font-mono` to use your own typeface.

Long lines scroll beside the copy button so you can read the last character without hiding it under the button.

## Use it when / not when

- Use it for code a reader reads or copies: snippets, install commands, config files.
- Showing a change between two versions of code: [diff-view](diff-view.md).
- Inline code inside a sentence: use a plain `<code>` element, not this block.
- Output that is not code, such as logs or a table: use [table](table.md) or plain text.

## Quick start

```ts
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
// imports: [RubyCodeBlock]
```

```html
<ruby-code-block lang="ts" filename="clamp.ts" [code]="source" />
<ruby-code-block lang="bash" [lineNumbers]="false" code="npm i @reazndev/ruby-ui" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-code-block` (RubyCodeBlock) | `code: string = required`<br>`lang: 'ts' \| 'html' \| 'scss' \| 'json' \| 'bash' \| 'text' = 'ts'`<br>`filename: string = –`<br>`languageIcon: boolean = true`<br>`lineNumbers: boolean = true`<br>`copyable: boolean = true`<br>`maxLines: number = –` |
| `ruby-code-frame` (RubyCodeFrame) | `filename: string = –`<br>`copy: string = –`<br>`languageIcon: boolean = true` |
| `[rubyCodeTokens]` (RubyCodeTokens) | `rubyCodeTokens: readonly RubyToken[] = required` |
<!-- api:end -->

## Options

The block strips common indentation and preserves tabs within the code. A negative `maxLines` acts like zero.

| Setting | Effect | Use it for |
|---|---|---|
| `filename="…"` | Adds a file name tab joined to the well | Source and config files |
| `languageIcon` (default on) | Shows the language's logo in its brand color in the file tab, picked from the extension. Unknown types and `false` show a plain file icon | Turn off for a quieter tab |
| `lineNumbers` (default on) | Numbers each line; the numbers are hidden from screen readers | Code the reader discusses by line. Turn off for one-line commands |
| `copyable` (default on) | Copy button that copies the dedented source | Commands and snippets people paste |
| `lang` | `ts` (default), `html`, `scss`, `json`, `bash`, `text` | Pick the language that matches the code. `text` has no highlighting |
| `[maxLines]` | Renders only the first lines; unset shows all. Copy still copies the whole source | Folded previews with a "Show more" button of your own |

## Patterns

```html
<!-- A command with no chrome -->
<ruby-code-block lang="bash" [lineNumbers]="false" code="npm i @reazndev/ruby-ui" />

<!-- A source file, with its name in the tab -->
<ruby-code-block filename="approach.ts" [code]="source" />

<!-- Several snippets in a responsive grid -->
<div class="grid">
  <ruby-code-block filename="card.html" lang="html" [code]="html" />
  <ruby-code-block filename="card.scss" lang="scss" [code]="scss" />
</div>
```

```ts
// Template literals may be indented inside the component: the shared indent is removed.
readonly source = `
  export function approach(value: number, target: number): number {
    return value + (target - value) * 0.2;
  }
`;
```

```css
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 16px; }
```

## Design advice

- Do show the file name whenever the snippet comes from a file; the tab tells the reader where it goes.
- Do keep snippets to the lines that matter. The block grows with its code and scrolls only sideways.
- Don't wrap the block in another well or a card. It already sits on −1.
- Don't pick `lang` by guess. The wrong language colors keywords that are not keywords.
- Don't use it for a change between two versions; a diff shows the change, a code block hides it.

## Accessibility and motion

- Tab reaches the code when it overflows. Use Left and Right to scroll. The `lang` input selects syntax highlighting and leaves the page language unchanged.
- The code is real text in a `<pre><code>`, so it can be selected and read in order.
- The copy button is labelled "Copy code". Its focus ring and keyboard come from the button.
- The body is a labelled group (the file name, or "Code"), so a keyboard user who tabs into a sideways scroll knows what the stop is.
- Motion: the copy icon morphs into a check with ease-out and back. Nothing else moves.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-code-block-padding` | Left and right padding of each line; the right side adds 8px | 16px |
| `--ruby-code-block-radius` | Well corner radius | `--r-card` minus 4px (16px) |
| `--ruby-code-block-font-size` | Code size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Unknown languages render as plain text. Highlighting also turns off for blocks over 65,536 characters or lines over 4,096 characters.

- Indentation is normalised: the indent shared by every line is removed, and tabs become two spaces.
- The copy button copies the dedented source, not the raw string you passed in.
- Lines past `maxLines` are not in the page at all, so find in page cannot reach them until you
  unfold. Count lines after dedenting (`dedent(code).split('\n').length`) to decide whether to
  offer "Show more".
- The built-in highlighter scans for tokens in one pass and leaves plain text alone. It is not a full parser, so unusual syntax can be colored loosely.
- Language logos cover common types: TypeScript, JavaScript, HTML, CSS, Sass, JSON, Bash, Python,
  Markdown, YAML, Go, Rust, Java, Ruby, PHP, Swift, Kotlin, C, C++, Svelte, Vue, GraphQL and
  Dockerfile. They come from Simple Icons (CC0) and are trademarks of their owners. The logo follows
  the file name, not `lang`.
- Both `copyable` and `lineNumbers` default to on. Turn one off with `[lineNumbers]="false"` or the static `lineNumbers="false"`.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';

const TS = `
  import { clamp } from './math';

  /** Eases a value toward its target. */
  export function approach(value: number, target: number, rate = 0.2): number {
    const next = value + (target - value) * rate;
    return clamp(next, 0, 1); // never past the end
  }
`;

@Component({
  selector: 'app-example',
  imports: [RubyCodeBlock],
  templateUrl: './example.html',
})
export class Example {
  protected readonly ts = TS;
}
```

```html
<ruby-code-block
  class="demo"
  filename="approach.ts"
  [code]="ts"
/>
```
