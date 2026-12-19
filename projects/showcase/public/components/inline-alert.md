---
name: Inline alert
group: Feedback and status
classes: [RubyAlert]
selectors: [ruby-alert]
showcase: /inline-alert
summary: A status message inside content, in a recessed field, for a problem or note about one part of the page; use banner for page-wide notices
layer: -1 (a recessed field)
related: [banner, toast-card, status-dot, empty-state-block, dialog-and-alert-dialog]
---

# Inline alert

## Example structure

```text
div
  ruby-alert
    button rubyButton rubyAlertAction
```

A message box inside a form, card or section, in a −1 field with a status icon, an optional heading
and an optional action.

## Use it when / not when

- Use it for a message about one part of the page: a form error, a warning about unsaved changes,
  a status line in a card.
- For a page-wide message, [Banner](banner.md) adds dismissal and announces routine updates. Both controls use the same status icons.
- A transient result of an action: [toast-card](toast-card.md).
- A question that needs an answer before the user continues: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- Nothing to show yet: [empty-state-block](empty-state-block.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyAlert } from '@reazndev/ruby-ui/feedback';
// imports: [RubyAlert, RubyButtonImports]
```

```html
<ruby-alert status="warning" heading="Unsaved changes">Leaving now discards them.</ruby-alert>
<ruby-alert variant="compact" status="info">
  Synced 2 min ago
  <button rubyButton size="sm" variant="ghost" rubyAlertAction>Sync</button>
</ruby-alert>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-alert` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`icon: RubyIconData = –`<br>`variant: 'block' \| 'compact' = 'block'`<br>`heading: string = –` |
<!-- api:end -->

## Options

- `variant` `block` (default): the status icon sits beside the heading and text. Use it for a
  message that needs an explanation.
- `variant` `compact`: one line in a −1 pill with the colored icon and an optional action at the end.
  Use it for status lines in dense UI such as toolbars and table footers.
- `status`: `info` (default), `success`, `warning`, `danger` or `neutral`. Each has its own icon,
  the same as [banner](banner.md).
- `heading`: a short bold line. Shown in `block` only.
- `icon`: replaces the status icon, for example `[icon]="rubyInbox"`.

## Patterns

```ts
import { rubyInbox } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly rubyInbox = rubyInbox;
```

```html
<!-- Form-level error, above the submit button -->
<ruby-alert status="danger" heading="Couldn't save">The name is already taken.</ruby-alert>

<!-- Dense status line inside a card -->
<ruby-alert variant="compact" status="success">Deploy finished</ruby-alert>

<!-- Own icon, same status colors -->
<ruby-alert status="neutral" [icon]="rubyInbox" heading="No webhooks yet">Add one to receive events.</ruby-alert>
```

## Design advice

- Place it next to the thing it is about, not at the top of the page. Page-wide notices are banners.
- Use `block` with a heading for an explanation, and `compact` for one line of status.
- Write one alert per cause. For a form with three errors, list them in one alert instead of three.
- Use `danger` for errors the user must fix. Use `warning` for consequences they should know about.
- Don't add a colored border. The border stays neutral by design; the icon carries the status.
- Keep the heading to one short line and say what to do in the body.

## Accessibility and motion

- `danger` alerts have `role="alert"` and are announced when they appear. Other statuses have no
  live role. If an info or success alert appears after an action and must be heard, announce it
  yourself with a toast or a live region.
- The component manages no focus. Move focus to the field the user must fix if that helps.
- The alert has no motion of its own. Animate its appearance with the container, for example
  [animate-height](animate-height.md), if it needs one.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-inline-alert-gap` | Space between the icon, text and action | 14px (8px compact) |
| `--ruby-inline-alert-radius` | Corner radius; the G2 shape follows it | `min(--r-card, 14px)`, `--r` (pill) compact |
| `--ruby-inline-alert-font-size` | Text size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `heading` is ignored in `compact`.
- Put the action in an element with `rubyAlertAction`. Other projected content goes in the text.
- `status` sets the icon and color together. Use `icon` to change only the glyph.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyAlert, type RubyAlertVariant, type RubyStatus } from '@reazndev/ruby-ui/feedback';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyAlert],
  templateUrl: './example.html',
})
export class Example {
  protected readonly variants: Array<{ variant: RubyAlertVariant; title: string }> = [
    { variant: 'block', title: 'Block' },
    { variant: 'compact', title: 'Compact' },
  ];
  protected readonly statuses: Array<{ status: RubyStatus; heading: string; text: string }> = [
    { status: 'info', heading: 'Read only', text: 'Ask an owner for edit access.' },
    { status: 'warning', heading: 'Unsaved changes', text: 'Leaving now discards them.' },
    { status: 'danger', heading: 'Key revoked', text: 'Requests with it now fail.' },
    { status: 'success', heading: 'Connected', text: 'GitHub syncs every push.' },
    { status: 'neutral', heading: 'Archived', text: 'No new events are recorded.' },
  ];
}
```

```html
@for (v of variants; track v.variant) {
  <div class="stack">
    @for (s of statuses; track s.status) {
      <ruby-alert
        [variant]="v.variant"
        [status]="s.status"
        [heading]="s.heading"
      >
        {{ s.text }}
        @if (v.variant === 'compact' && s.status === 'warning') {
          <button
            rubyButton
            size="sm"
            variant="ghost"
            rubyAlertAction
            >Review</button
          >
        }
      </ruby-alert>
    }
  </div>
}
```
