---
name: Badge
group: Data display
classes: [RubyBadge]
selectors: [ruby-badge]
showcase: /badge
summary: A small raised pill for a count or a short status word, for showing how many or what state, not a label
layer: +1 (raised gradient cap)
related: [chip, status-dot, avatar, sliding-number]
---

# Badge

## Example structure

```text
ruby-badge
```

A small raised pill for a count or a short status, with a gradient cap and a top highlight; counts
roll to their new value.

## Use it when / not when

- Use it for an unread count on an icon, a tab or a menu item (`count`).
- Use it for a short status word on an item: Draft, Live, Failed (`tone` plus content).
- A label the user can remove or filter by: [chip](chip.md).
- A state dot with no text: [status-dot](status-dot.md).
- A person's presence: [avatar](avatar.md), which has its own status dot.

## Quick start

```ts
import { RubyBadge } from '@reazndev/ruby-ui/display';
// imports: [RubyBadge]
```

```html
<ruby-badge [count]="unread()" tone="accent" />
<ruby-badge tone="success">Live</ruby-badge>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-badge` | `count: number \| undefined = undefined`<br>`max: number = 99`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'` |
<!-- api:end -->

## Options

| Tone | Colour | Use it for |
|---|---|---|
| `neutral` (default) | Gray | Draft, idle, anything without a state |
| `accent` | Ruby | New, unread: the thing the user should look at |
| `success` | Green | Live, done, passed |
| `warning` | Amber | Building, waiting, needs a look |
| `info` | Blue | Queued, scheduled, informational |
| `danger` | Red | Failed, blocked |

- `count`: the number shown. Leave it unset to show only the projected content.
- `max` (99): above it the badge shows `max+`, such as `99+`.

## Patterns

```ts
import { RubyIcon, rubyBell } from '@reazndev/ruby-ui/icons';
// imports: [RubyIcon]

// In the component
protected readonly rubyBell = rubyBell;
```

```html
<!-- On an icon: the caller positions the badge (absolute, top right of the icon) -->
<span class="bell">
  <ruby-icon [icon]="rubyBell" />
  <ruby-badge class="on-icon" tone="accent" [count]="count()" />
</span>

<!-- Hide at zero: an undefined count shows no number -->
<ruby-badge [count]="unread() || undefined" tone="accent" />

<!-- A status word beside a title -->
<h3>Deploy <ruby-badge tone="warning">Building</ruby-badge></h3>
```

## Design advice

- Give one tone one meaning, and use the same tone for the same status everywhere on the page.
- Keep `accent` for new or unread. A ruby count next to a ruby primary button competes for attention.
- Keep labels to one or two words.
- Don't put a badge on every row. A badge should mean that something needs a look.
- Don't use a badge as a control. It is not focusable and has no role.

## Accessibility and motion

- The count is real text: the sliding number keeps a screen-reader copy of the value.
- The badge does not say what it counts. Put that in the surrounding text or the control's label
  (for example a button's `aria-label`).
- Colour is not the only cue: status badges also carry a word.
- Motion: counts roll to the new value and the global speed applies.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-badge-height` | Height and minimum width | 20px |
| `--ruby-badge-padding` | Left and right padding | 7px |
| `--ruby-badge-radius` | Corner radius | `--r` (pill) |
| `--ruby-badge-font-size` | Label size | 11px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- A count of `0` still shows `0`. Pass `undefined` (for example `unread() || undefined`) to hide it.
- Without `count`, `tone` only changes the colour of the projected content.
- The badge does not position itself on an icon; the absolute position is the caller's CSS.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyBadge, type RubyTone } from '@reazndev/ruby-ui/display';

@Component({
  selector: 'app-example',
  imports: [RubyBadge],
  templateUrl: './example.html',
})
export class Example {
  protected readonly tones: Array<{ tone: RubyTone; label: string }> = [
    { tone: 'neutral', label: 'Draft' },
    { tone: 'accent', label: 'New' },
    { tone: 'success', label: 'Live' },
    { tone: 'warning', label: 'Building' },
    { tone: 'info', label: 'Queued' },
    { tone: 'danger', label: 'Failed' },
  ];
}
```

```html
@for (t of tones; track t.tone) {
  <ruby-badge
    [tone]="t.tone"
    [count]="8"
  />
}
```
