---
name: Split button
group: Actions
classes: [RuSplitButton]
selectors: [ru-split-button]
showcase: /act-split-button
summary: A main action joined to a menu toggle, for one primary action with a few related variants
layer: +1 (one group surface; the two halves share it)
related: [button, button-group, menu, icon-button]
---

# Split button

A main action and a menu toggle joined into one pill by a hairline seam. The toggle opens a
`<ru-menu>` on the shared overlay stack, aligned to the trailing edge.

## Use it when / not when

- One main action with a few related variants: Deploy and Schedule deploy, Export and Export as CSV.
- One action with no variants: [button](button.md).
- A set of equal choices that sit side by side (Left, Center, Right): [button-group](button-group.md).
- A menu with no main action: [menu](menu.md) on a plain button.
- A value that stays set (a view, a sort order): [select](select.md) or
  [segmented-control](segmented-control.md).

## Quick start

```ts
import { RuMenu, RuMenuItem, RuSplitButton } from '@reazndev/ruby-ui';
// imports: [RuSplitButton, RuMenu, RuMenuItem]
```

```html
<ru-split-button variant="primary" [menu]="more" menuLabel="More deploy options" (action)="deploy()">
  Deploy
</ru-split-button>

<ng-template #more>
  <ru-menu>
    <button ruMenuItem (click)="deployProd()">Deploy to production</button>
    <button ruMenuItem (click)="schedule()">Schedule deploy</button>
  </ru-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-split-button` | `variant: 'primary' \| 'secondary' \| 'raised' = 'primary'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`disabled: boolean = false`<br>`menu: NgpOverlayContent<unknown> = required`<br>`menuLabel: string = 'More options'`<br>`(action): void` |
<!-- api:end -->

## Options

| Variant | Use it for |
|---|---|
| `primary` (default) | The one main action of a view or dialog |
| `raised` | Toolbars and rows next to other controls |
| `secondary` | Quiet, in dense forms or dialogs that already have a primary action |

- `size`: `sm`, `md` (default), `lg`. Same as Button.
- `disabled` disables both halves.
- `menuLabel` (default `More options`) names the toggle. Say what it opens: "More deploy options".

## Patterns

```html
<!-- Save, with format options in the menu -->
<ru-split-button [menu]="formats" menuLabel="More save options" (action)="save()">Save</ru-split-button>

<!-- Quiet and small, inside a dense form row -->
<ru-split-button variant="secondary" size="sm" [menu]="exports" (action)="export()">Export</ru-split-button>

<!-- Disabled as a whole until the form is ready -->
<ru-split-button [disabled]="!ready()" [menu]="more">Publish</ru-split-button>
```

## Design advice

- Keep one `primary` split button per view, the same rule as Button.
- The main action is the most likely one. The menu holds the less common variants.
- Use full verbs in menu items: "Deploy to production", not "Production".
- Match the size of its neighbours.

## Accessibility and motion

- The toggle is a real button named by `menuLabel`. Its keyboard, focus and dismissal come from the
  ng-primitives menu trigger.
- The menu uses the shared overlay stack (6px offset, float layer), so it sits above sibling surfaces.
- The chevron turns 180° on the spring while the menu is open.
- Only the main half emits `(action)`. The toggle does not.
- Motion follows the global speed; nothing to configure.

## Gotchas

- Listen to `(action)`. There is no click output on the host.
- `menu` is required and takes an `ng-template` reference, not a component.
- Menu items must be `ruMenuItem` inside a `<ru-menu>`.
- `variant` defaults to `primary`, unlike Button (`secondary`).
