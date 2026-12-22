---
name: Suggestions
group: AI
classes: [RubySuggestions, RubySuggestion]
selectors: [ruby-suggestions, button[rubySuggestion]]
showcase: /suggestions
summary: Starter prompt pills for an empty or early chat, placed above the composer; reach for them when a new chat needs a first step
layer: −1 pills
related: [prompt-composer, thread, button, chip]
---

# Suggestions

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A wrapping row of starter-prompt pills that stagger in. Picking one fills the thread's composer with the full prompt and focuses it, so the user can edit it before sending.

## Use it when / not when

- Suggestions need a [thread](thread.md) around them, with a composer to fill.
- Use it in an empty or early chat, above the composer, with a few starter prompts.
- Navigation or actions on the page: [button](button.md) or [menu](menu.md).
- A choice that sets a value: [segmented-control](segmented-control.md) or [select](select.md).
- A chip showing a tag or filter: [chip](chip.md).

## Quick start

```ts
import { RubySuggestionsImports } from '@reazndev/ruby-ui/suggestions';
import { RubyThread } from '@reazndev/ruby-ui/thread';
import { RubyPromptComposerImports } from '@reazndev/ruby-ui/prompt-composer';
import { RubyIcon, rubyCode, rubyPaperclip } from '@reazndev/ruby-ui/icons';
// imports: [RubySuggestionsImports, RubyIcon, RubyThread, RubyPromptComposerImports]

protected readonly rubyCode = rubyCode;
protected readonly rubyPaperclip = rubyPaperclip;

protected ask(prompt: string): void {}
```

```html
<!-- Suggestions need a ruby-thread around them: a pick fills its composer -->
<ruby-thread>
  <div rubyThreadFooter>
    <ruby-suggestions aria-label="Starter prompts">
      <button rubySuggestion="How should the composer handle attachments?"><ruby-icon [icon]="rubyPaperclip" />Attachments</button>
      <button rubySuggestion="Show the composer API in Angular."><ruby-icon [icon]="rubyCode" />API</button>
    </ruby-suggestions>
    <ruby-prompt-composer (send)="ask($event)" />
  </div>
</ruby-thread>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-suggestions` (RubySuggestions) | from primitive: step |
| `button[rubySuggestion]` (RubySuggestion) | from primitive: rubySuggestion |
<!-- api:end -->

## Options

There are no look options; the pills are always [−1](../terms.md#layers).

- The label is what the user sees (`<button>` content). Keep it to a word or two.
- `rubySuggestion="…"` is the full prompt that goes into the composer.
- An optional leading `<ruby-icon>` lines up with the label and takes the accent colour on hover and focus.

## Patterns

Additional imports for these examples

```ts
import { RubyThread } from '@reazndev/ruby-ui/thread';
import { RubyMessageImports } from '@reazndev/ruby-ui/message';
import { RubyPromptComposerImports } from '@reazndev/ruby-ui/prompt-composer';
// imports: [RubyThread, RubyMessageImports, RubyPromptComposerImports]
```

```html
<!-- Empty chat: starters above the composer, gone once the chat has started -->
<ruby-thread>
  @for (m of messages(); track m.id) {
    <ruby-message [from]="m.from">{{ m.text }}</ruby-message>
  }
  <div rubyThreadFooter class="foot">
    @if (!messages().length) {
      <ruby-suggestions aria-label="Starter prompts">
        <button rubySuggestion="Summarize this thread in five bullets">Summarize</button>
        <button rubySuggestion="Draft a reply to the last message">Reply</button>
      </ruby-suggestions>
    }
    <ruby-prompt-composer (send)="ask($event)" />
  </div>
</ruby-thread>
```

## Design advice

- Keep the label short and the prompt complete. The user reads the label; the model gets the prompt.
- Offer two to four suggestions. A longer list reads as a menu.
- Write prompts in the words a user would type.
- Hide the group once the conversation has started.
- A pick does not send. If you want a one-click send, handle that in your own code.

## Accessibility and motion

- Each pill is a real button. Tab reaches it, and Enter or Space picks it, with a focus ring.
- `ruby-suggestions` is a group with no name by default. Give it an `aria-label` such as "Starter prompts".
- Picking a suggestion moves focus to the composer's text box, so typing continues the prompt.
- The pills appear in sequence the first time the group comes into view. At [Instant](../terms.md#speed-and-instant) they appear
  together. The icon and label scale with the pill on hover and press.
- A label too long for its pill fades out at the edge.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-suggestions-height` | Height of each suggestion | `--h-md` (34px) |
| `--ruby-suggestions-padding` | Left and right padding; 3px less on the icon side | 14px |
| `--ruby-suggestions-radius` | Corner radius; the G2 shape follows it | `--r` (pill) |
| `--ruby-suggestions-gap` | Space between suggestions | 8px |
| `--ruby-suggestions-font-size` | Label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `button[rubySuggestion]` only works inside a `ruby-thread`: outside one it throws `NG0201`. A pick
  fills that thread's composer, so put a `ruby-prompt-composer` in the thread too.
- Do not wrap the pills in a button group. The group already spaces them 8px apart.
