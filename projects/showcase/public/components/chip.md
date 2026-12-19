---
name: Chip
group: Data display
classes: [RubyChip]
selectors: [ruby-chip]
showcase: /chip
summary: A compact pill label for a tag, filter or person, optionally removable; reach for it when the user adds, filters or removes labels
layer: −1 field (sunken, default), none (tint)
related: [badge, tag-input, multi-select, avatar, toggle-button]
---

# Chip

## Example structure

```text
div
  ruby-chip rubyLayout
```

A compact pill label with an optional remove button; removal plays the chip out before the list
drops it.

## Use it when / not when

- Use it for tags, filters, applied values and labels the user can remove.
- Typing new tags into a field: [tag-input](tag-input.md), which holds chips inside.
- Picking many options from a list: [multi-select](multi-select.md).
- A count or a short status with no removal: [badge](badge.md).
- A chip that toggles on and off: [toggle-button](toggle-button.md). A plain chip is text, not a control.

## Quick start

```ts
import { RubyChip } from '@reazndev/ruby-ui/display';
// imports: [RubyChip]
// drop(tag) removes the tag from your list
```

```html
<ruby-chip variant="tint" tone="info" removable [removeLabel]="'Remove ' + tag" (removed)="drop(tag)">{{ tag }}</ruby-chip>
<ruby-chip>Draft</ruby-chip>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-chip` | `variant: 'sunken' \| 'tint' = 'sunken'`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`removable: boolean = false`<br>`removeLabel: string = 'Remove'`<br>`(removed): void` |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `sunken` (default) | −1 field pill, quiet text | Filters, tags, neutral labels |
| `tint` | Pill tinted in `tone` | Categories and statuses where colour helps: Bug, Ready |

- `tone`: only `tint` uses it. `sunken` ignores it.
- `removable`: adds the remove button. `removeLabel` sets its accessible name (default "Remove");
  set it per chip, such as "Remove Bug".
- `removed`: fires after the chip has played out. Drop the item from your list here.
- A leading avatar or icon: project it with the `rubyLead` attribute, such as `<ruby-avatar rubyLead ... />`.

## Patterns

Additional imports for these examples

```ts
import { RubyAvatar } from '@reazndev/ruby-ui/display';
// imports: [RubyAvatar]
```

```html
<!-- Removable tags: track by a stable key, name each remove button -->
@for (t of tags(); track t.label) {
  <ruby-chip variant="tint" [tone]="t.tone" removable [removeLabel]="'Remove ' + t.label" (removed)="drop(t.label)">
    {{ t.label }}
  </ruby-chip>
}

<!-- A person as the leading mark -->
<ruby-chip><ruby-avatar rubyLead name="Tess Ruby" [size]="20" />Tess</ruby-chip>

<!-- Read-only status: tint, not removable -->
<ruby-chip variant="tint" tone="success">Ready</ruby-chip>
```

## Design advice

- Put chips in a wrapping flex row with a gap (the showcase uses 8px).
- Use `tint` for categories and statuses, and `sunken` for tags and filters.
- The label lines up with the leading icon and remove button. A long label fades at the edge.
- Make `removable` true only when the data really can drop the item.

## Accessibility and motion

- Setting `removable` to false during removal cancels the animation and keeps the chip in place.
- The remove control is a real button with the `removeLabel` name. Keyboard removal moves focus to the
  next chip's remove button, else the previous one. With no neighbour, focus is not moved.
- A non-removable chip is plain text: no role, no focus.
- Motion: removal folds the chip to zero width with a fade, a slight shrink and a blur, so the chips
  after it slide along. At Instant it removes at once. Durations follow the global speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-chip-height` | Height | `--h-sm` (28px) |
| `--ruby-chip-padding` | Left and right padding | 12px |
| `--ruby-chip-gap` | Space between lead, label and remove button | 6px |
| `--ruby-chip-radius` | Corner radius | `--r` (pill) |
| `--ruby-chip-font-size` | Label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The chip does not remove itself. `removed` fires after the animation; if the handler does not drop
  the item, the chip stays, with pointer events off.
- `tone` has no effect on `sunken` chips.
- The default `removeLabel` is generic ("Remove"); set a name per chip for screen readers.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyChip, type RubyChipVariant, type RubyTone } from '@reazndev/ruby-ui/display';
import { RubyLayout } from '@reazndev/ruby-ui/effects';

const TAGS: Array<{ label: string; tone: RubyTone }> = [
  { label: 'Design', tone: 'accent' },
  { label: 'Motion', tone: 'info' },
  { label: 'Bug', tone: 'danger' },
  { label: 'Ready', tone: 'success' },
  { label: 'Review', tone: 'warning' },
];

@Component({
  selector: 'app-example',
  imports: [RubyChip, RubyLayout],
  templateUrl: './example.html',
})
export class Example {
  protected readonly versions: Array<{ name: string; label: string; variant: RubyChipVariant }> = [
    { name: 'sunken', label: 'Sunken pill · default', variant: 'sunken' },
    { name: 'tint', label: 'Tone tint', variant: 'tint' },
  ];
  protected readonly tags = signal<Record<string, typeof TAGS>>(this.fresh());
  protected drop(version: string, label: string): void {
    this.tags.update((all) => ({
      ...all,
      [version]: all[version].filter((t) => t.label !== label),
    }));
  }
  private fresh(): Record<string, typeof TAGS> {
    return { sunken: [...TAGS], tint: [...TAGS] };
  }
}
```

```html
@for (v of versions; track v.name) {

    <div class="chips">
      @for (t of tags()[v.name]; track t.label) {
        <ruby-chip
          rubyLayout
          [variant]="v.variant"
          [tone]="t.tone"
          removable
          [removeLabel]="'Remove ' + t.label"
          (removed)="drop(v.name, t.label)"
        >
          {{ t.label }}
        </ruby-chip>
      } @empty {
        <span class="s">All removed</span>
      }
    </div>

}
```
