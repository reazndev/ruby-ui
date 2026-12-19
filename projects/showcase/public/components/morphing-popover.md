---
name: Morphing popover
group: Showpieces
classes: [RubyMorphPopover]
selectors: [ruby-morph-popover]
showcase: /morphing-popover
summary: A trigger that grows its own shape into a popover card and folds back on close; for share menus and quick forms, not for choosing from a long list
layer: trigger as its button, card +1
related: [morphing-dialog, popover]
---

# Morphing popover

## Example structure

```text
div
  ruby-morph-popover
    div
      div
        button rubyIconButton
        button rubyIconButton
        button rubyIconButton
      div
        span
        button rubyButton
div
  ruby-morph-popover
    div
      button rubyButton
      button rubyButton
      button rubyButton
```

A pill or round button that eases open into a card anchored at its own corner, with the content
fading in after the shape has grown.

## Use it when / not when

- A compact action that opens a small card: share targets, a new-item menu, a quick form.
- Not for a plain anchored panel with no morph: use [popover](popover.md).
- Not for a long choice list: use [select](select.md) or [menu](menu.md).
- Not for a full modal task: use [morphing-dialog](morphing-dialog.md) or a dialog.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyShare, rubyPlus, rubyListChecks, rubyFolder } from '@reazndev/ruby-ui/icons';
import { RubyMorphPopover } from '@reazndev/ruby-ui/showpiece';
// imports: [RubyMorphPopover, RubyButtonImports]
// in the class
protected readonly rubyShare = rubyShare;
protected readonly rubyPlus = rubyPlus;
protected readonly rubyListChecks = rubyListChecks;
protected readonly rubyFolder = rubyFolder;
protected readonly open = signal(false);
protected readonly newOpen = signal(false);
```

```html
<ruby-morph-popover label="Share" [icon]="rubyShare">
  <div class="share">…share targets…</div>
</ruby-morph-popover>

<ruby-morph-popover variant="corner" label="New" [icon]="rubyPlus" [(open)]="open">
  <div class="menu">…items…</div>
</ruby-morph-popover>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-morph-popover` | `variant: 'pill' \| 'corner' = 'pill'`<br>`label: string = required`<br>`icon: RubyIconData = required`<br>`[(open)]: boolean = false` |
<!-- api:end -->

## Options

| `variant` | Trigger | Card | Use it for |
| --- | --- | --- | --- |
| `pill` (default) | Labelled pill with the icon; the pill's face stays on as the card heading | Card grows from the pill's position | Share, Filter, Add with a small form |
| `corner` | Round icon button; the card grows out of its corner and stays docked in a notch around it, turning into the close button | Card with a notch cut around the button | A floating "New" or "More" menu in a corner |

- `label`: the pill's text in `pill`; the accessible name of the button in `corner`. It is also the
  card's heading and its `aria-label`.
- `icon`: the trigger's icon. In `corner` it stays on the button while closed and becomes a close
  mark once the content shows.
- `[(open)]`: two-way, so the parent can open it or read the state.
- Card width is `--mp-width` (300px by default).

## Patterns

```html
<!-- Parent controls the open state, for example to close after an action -->
<ruby-morph-popover variant="corner" label="New" [icon]="rubyPlus" [(open)]="newOpen">
  <div class="menu">
    <button rubyButton variant="ghost" [icon]="rubyListChecks" (click)="newIssue(); newOpen.set(false)">Issue</button>
    <button rubyButton variant="ghost" [icon]="rubyFolder">Project</button>
  </div>
</ruby-morph-popover>

<!-- A pill at the end of a toolbar: the card opens toward the roomier side of the viewport -->
<div class="stage-row end">
  <ruby-morph-popover label="Share" [icon]="rubyShare">…</ruby-morph-popover>
</div>
```

## Design advice

- Keep the card to one or two groups. It is a small surface; long content makes it feel like a
  second page.
- Use `corner` only where the trigger sits in a corner with room for a card hanging down and to
  the side. The card always hangs down and left from it.
- Put secondary icon buttons (`variant="secondary"`) inside the card for icon targets; use ghost buttons
  for text rows.
- Use one morph popover per corner or toolbar, not a stack of them.

## Accessibility and motion

- The trigger is a button with `aria-haspopup="dialog"` and `aria-expanded`; the card is a
  `role="dialog"` labelled by `label`.
- Focus moves into the card and is trapped (CDK). Escape, an outside pointer press or the close
  button fold it back and return focus to the trigger.
- Give icon-only content its own labels (`aria-label` on each icon button), as the showcase does.
- Motion: the shell slides from the trigger's box to the card (corner radius goes from pill to the
  card radius), the content fades in at 55% of the way, and the close runs back along the same
  path with the content leaving first. Everything scales with the global speed; at Instant the
  card appears at once.

## Gotchas

- The card is placed when it opens and re-placed on window resize for half a second after each
  resize. It does not track scrolling while open.
- Setting `open` from outside animates the card too; `[(open)]` and `(openChange)` both work.
- The `pill` card has no close button: it closes on Escape or an outside press only. The `corner`
  card has one. If an action inside should close the card, bind `[(open)]` and set it to false.

- A select inside the card can open its own panel. Choosing an option keeps the card open.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyMorphPopover } from '@reazndev/ruby-ui/showpiece';
import {
  rubyCopy,
  rubyFileText,
  rubyFolder,
  rubyLink,
  rubyListChecks,
  rubyMail,
  rubyMessageCircle,
  rubyPlus,
  rubyShare,
} from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyMorphPopover],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubyShare = rubyShare;
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyMail = rubyMail;
  protected readonly rubyMessageCircle = rubyMessageCircle;
  protected readonly rubyLink = rubyLink;
  protected readonly rubyCopy = rubyCopy;
  protected readonly rubyListChecks = rubyListChecks;
  protected readonly rubyFolder = rubyFolder;
  protected readonly rubyFileText = rubyFileText;
}
```

```html
<div class="stage-row">
  <ruby-morph-popover
    label="Share"
    [icon]="rubyShare"
  >
    <div class="share">
      <div class="targets">
        <button
          rubyIconButton
          round
          variant="secondary"
          [icon]="rubyMail"
          aria-label="Email"
        ></button>
        <button
          rubyIconButton
          round
          variant="secondary"
          [icon]="rubyMessageCircle"
          aria-label="Message"
        ></button>
        <button
          rubyIconButton
          round
          variant="secondary"
          [icon]="rubyLink"
          aria-label="Link"
        ></button>
      </div>
      <div class="link">
        <span>ruby.dev/p/dunes</span>
        <button
          rubyButton
          size="sm"
          variant="primary"
          [icon]="rubyCopy"
          >Copy</button
        >
      </div>
    </div>
  </ruby-morph-popover>
</div>

<div class="stage-row end">
  <ruby-morph-popover
    variant="corner"
    label="New"
    [icon]="rubyPlus"
  >
    <div class="menu">
      <button
        rubyButton
        variant="ghost"
        [icon]="rubyListChecks"
        >Issue</button
      >
      <button
        rubyButton
        variant="ghost"
        [icon]="rubyFolder"
        >Project</button
      >
      <button
        rubyButton
        variant="ghost"
        [icon]="rubyFileText"
        >Document</button
      >
    </div>
  </ruby-morph-popover>
</div>
```
