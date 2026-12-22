---
name: Streaming text
group: AI
classes: [RubyStreamingText]
selectors: [ruby-streaming-text]
showcase: /streaming-text
summary: Markdown-lite text that reveals each new word with a soft blur as a stream grows, with safe links, quotes and tables; reach for it for any answer that arrives token by token
layer: none
related: [message, thread, reasoning-and-tool-call, prompt-composer]
---

# Streaming text

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

Text that grows while a model answers: each new word blurs in once, words already on screen stay where they are, and paragraphs, headings, lists, quotes, tables, bold, italics, links, inline code and fenced code blocks render as they arrive.

## Use it when / not when

- Use it for model output, or any text that arrives over time.
- Static text: plain markup is simpler. Text already there when the component appears shows at once.
- Thinking shown before an answer: [reasoning-and-tool-call](reasoning-and-tool-call.md).
- The chat turn around it, with actions: [message](message.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyStreamingText } from '@reazndev/ruby-ui/streaming-text';
// imports: [RubyStreamingText]

protected readonly answer = signal('Ruby UI draws its own corners.');
protected readonly busy = signal(false);
```

```html
<ruby-streaming-text [text]="answer()" [streaming]="busy()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-streaming-text` | `text: string = required`<br>`streaming: boolean = false`<br>`(linkClick): RubyStreamLinkClick` |
<!-- api:end -->

## Options

Append new text to the previous value. The renderer reuses completed blocks and reparses the unfinished part, including an open code fence.

| Input | Meaning |
|---|---|
| `text` (required) | Everything received so far. Pass the whole string on every token, not the new part |
| `streaming` | On while the stream runs: new words reveal, and empty text shows skeleton lines. Turn it off when the stream ends |
| `(linkClick)` | Emits `{ href, event }` when a link in the answer is clicked. Call `event.preventDefault()` to route the link yourself; without that, the browser follows it |

### Links

`[label](target)` becomes a link once the closing `)` arrives. Until then the label shows as plain words and nothing is clickable; the words keep their nodes when the link completes. Only these targets become links:

- `http:` and `https:` URLs with a host and no `user:password@`
- `mailto:` addresses
- paths inside the app: `/docs`, `./next`, `../up`, `#part`, `?q=1`

Any other target, such as `javascript:`, `data:` or `//host`, keeps its label as plain text with no link. Web links get `rel="noopener noreferrer"`. A link still unfinished when `streaming` turns off shows as its source text.

There is no look option. Code blocks inside an answer use [code-block](code-block.md) without line numbers, with a copy button once the block is closed.

## Patterns

Additional imports for these examples

```ts
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { RubyReasoning } from '@reazndev/ruby-ui/reasoning';
import { type RubyStreamLinkClick } from '@reazndev/ruby-ui/ai';
// imports: [RubyReasoning]
```

```html
<!-- Thinking first, then the answer -->
<ruby-reasoning [running]="thinking()">
  <ruby-streaming-text [text]="thoughts()" [streaming]="thinking()" />
</ruby-reasoning>
<ruby-streaming-text [text]="answer()" [streaming]="streaming() && !thinking()" />
```

```html
<!-- Route in-app links with the router, let the browser open the rest -->
<ruby-streaming-text [text]="answer()" [streaming]="busy()" (linkClick)="follow($event)" />
```

```ts
private readonly router = inject(Router);

follow({ href, event }: RubyStreamLinkClick): void {
  const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey;
  if (plain && href.startsWith('/')) {
    event.preventDefault();
    void this.router.navigateByUrl(href);
  }
}
```

```html
<!-- Stored history: no streaming, so every word shows at once -->
<ruby-streaming-text [text]="savedAnswer" />
```

## Design advice

- Feed the full text on each token. The component works out what is new.
- Do not add a typing caret. The word reveal already marks the stream's head.
- Keep answers to the markdown the parser knows: paragraphs, headings (`#` to `####`), lists, quotes (`>`), tables (a `|` header row with a `|---|` divider under it), inline code, bold (`**`), italics (`*` or `_`), links and fenced code. Other syntax, such as images and nested lists, shows as plain text.
- Leave modified clicks (Ctrl, Cmd, Shift, middle button) to the browser in your `(linkClick)` handler, so people can still open a link in a new tab.
- Turn `streaming` off as soon as the stream ends, or the skeleton and the reveal keep running.

## Accessibility and motion

- The words are plain text; the reveal changes how they appear, not what they say. Screen readers read the final text.
- The component announces "Reply ready" politely when `streaming` goes from on to off.
- Links are real `<a href>` elements, so they take focus, open with Enter and show in the screen reader's link list. A link still arriving has no `href`, so it is not focusable yet.
- Tables use `<th scope="col">` header cells. A table wider than the answer scrolls sideways, fades at the cut edge, and takes keyboard focus only while it can scroll.
- While streaming with no text, skeleton lines hold the answer's place.
- Motion: each new word fades and blurs in (5px at its peak), spaced so a burst flows rather than pops. When a burst is too big to flow in, the words that wait for the queue only fade in, so dozens of blurs never run at once. Code lines fade in. At [Instant](../terms.md#speed-and-instant), words appear at once; reduced motion starts at Instant.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-streaming-text-font-size` | Text and heading size | 15px |
| `--ruby-streaming-text-gap` | Space between paragraphs, lists and code blocks | 10px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- A single `*` holds back at the very end of a streaming text, since it may be the first half of `**`. So does a list, heading or code fence marker until its first word arrives. Underscores inside a word, as in `snake_case`, stay text.
- A `|` row with no divider under it shows as a table only while it is the last line of a stream; once more text follows, it reads as a paragraph.
- Unknown languages render as plain text. Highlighting also turns off for blocks over 65,536 characters or lines over 4,096 characters.

- A value that does not start with the previous text is treated as a new answer: the reveal restarts from the first word.
- `streaming` with empty `text` shows skeleton lines, not an empty element.
- Text already there when the component appears shows at once; only words that arrive later reveal.
- Only http(s), mailto and in-app paths become links. An http(s) URL with a user name or password stays plain text. http(s) links get `rel="noopener noreferrer"` in any letter case.
- In-app paths come from the model's text. Before you route one in `(linkClick)`, check it against the pages the user may open, and call `event.preventDefault()` either way.
