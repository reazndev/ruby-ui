---
name: Split button
group: Actions
classes: [RubySplitButton]
selectors: [ruby-split-button]
showcase: /split-button
summary: A main action joined to a menu toggle, for one primary action with a few related variants
layer: one group surface the two halves share, the +1 ruby cap (primary) or a quiet fill (secondary)
related: [button, button-group, menu, icon-button]
---

# Split button

## Example structure

```text
ruby-split-button
ruby-split-button
ruby-menu
  button rubyMenuItem
    ruby-icon
```

A main action and a menu toggle joined into one pill by a hairline seam. The toggle opens a
`<ruby-menu>` on the shared overlay stack, aligned to the trailing edge.

## Use it when / not when

- One main action with a few related variants: Deploy and Schedule deploy, Export and Export as CSV.
- One action with no variants: [button](button.md).
- A set of equal choices that sit side by side (Left, Center, Right): [button-group](button-group.md).
- A menu with no main action: [menu](menu.md) on a plain button.
- A value that stays set (a view, a sort order): [select](select.md) or
  [segmented-control](segmented-control.md).

## Quick start

```ts
import { RubySplitButton } from '@reazndev/ruby-ui/actions';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
// imports: [RubySplitButton, RubyMenuImports]
```

```html
<ruby-split-button variant="primary" [menu]="more" menuLabel="More deploy options" (action)="deploy()">
  Deploy
</ruby-split-button>

<ng-template #more>
  <ruby-menu>
    <button rubyMenuItem (click)="deployProd()">Deploy to production</button>
    <button rubyMenuItem (click)="schedule()">Schedule deploy</button>
  </ruby-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-split-button` | `variant: 'primary' \| 'secondary' = 'primary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`disabled: boolean = false`<br>`menu: NgpOverlayContent<unknown> = required`<br>`placement: NgpPlacement = 'bottom-end'`<br>`menuLabel: string = 'More options'`<br>`(action): void` |
<!-- api:end -->

## Options

| Variant | Use it for |
|---|---|
| `primary` (default) | The one main action of a view or dialog |
| `secondary` | Quiet, in dense forms or dialogs that already have a primary action |

- `size`: `sm`, `md` (default), `lg`. Same as Button.
- `disabled` disables both halves.
- `menuLabel` (default `More options`) names the toggle. Say what it opens: "More deploy options".
- `placement` sets where the menu opens: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Default `bottom-end`, under the chevron.

## Patterns

```html
<!-- Save, with format options in the menu -->
<ruby-split-button [menu]="formats" menuLabel="More save options" (action)="save()">Save</ruby-split-button>

<!-- Quiet and small, inside a dense form row -->
<ruby-split-button variant="secondary" size="sm" [menu]="exports" (action)="export()">Export</ruby-split-button>

<!-- Disabled as a whole until the form is ready -->
<ruby-split-button [disabled]="!ready()" [menu]="more">Publish</ruby-split-button>
```

## Design advice

- Keep one `primary` split button per view, the same rule as Button.
- The main action is the most likely one. The menu holds the less common variants.
- Use full verbs in menu items: "Deploy to production", not "Production".
- Match the size of its neighbours.

## Accessibility and motion

- The toggle is a real button named by `menuLabel`. Its keyboard, focus and dismissal come from the
  ng-primitives menu trigger.
- The menu uses the shared overlay stack (6px offset, +1 float paint), so it sits above sibling surfaces.
- The chevron turns 180° with ease-out while the menu is open.
- Only the main half emits `(action)`. The toggle does not.
- On primary buttons, hovering either half expands the shared highlight.

## Gotchas

- Listen to `(action)`. There is no click output on the host.
- `menu` is required and takes an `ng-template` reference, not a component.
- Menu items must be `rubyMenuItem` inside a `<ruby-menu>`.
- `variant` defaults to `primary`, unlike Button (`secondary`).

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
import { RubySplitButton } from '@reazndev/ruby-ui/actions';
import { RubyIcon, rubyCalendar, rubyGlobe, rubyZap } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyMenuImports, RubySplitButton, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly items = [
    { label: 'Deploy to production', icon: rubyZap },
    { label: 'Schedule deploy', icon: rubyCalendar },
    { label: 'Open preview', icon: rubyGlobe },
  ];
  protected readonly last = signal('');
}
```

```html
<ruby-split-button
  [menu]="menu"
  menuLabel="More deploy options"
  (action)="last.set('Deploy')"
  >Deploy</ruby-split-button
>
<ruby-split-button
  variant="secondary"
  [menu]="menu"
  (action)="last.set('Export')"
  >Export</ruby-split-button
>

<ng-template #menu>
  <ruby-menu>
    @for (item of items; track item.label) {
      <button
        rubyMenuItem
        (click)="last.set(item.label)"
        ><ruby-icon [icon]="item.icon" />{{ item.label }}</button
      >
    }
  </ruby-menu>
</ng-template>
```
