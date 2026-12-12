---
name: Page header
group: Page-level patterns
classes: [RubyPageHeader, RubyPageAction]
selectors: [ruby-page-header, [rubyPageAction]]
showcase: /pat-page-header
summary: The title, an optional description, one primary action and an overflow menu at the top of a page; reach for it on every page that has a heading
layer: none
related: [button, icon-button, menu, toolbar, state-view]
---

# Page header

The top of a page, drawn on the ground: a level-one title, an optional description, one primary action marked `rubyPageAction`, and an overflow menu for the rest.

## Use it when / not when

- The top of any app page that has a title.
- A heading inside a page, above a group: [section](section.md).
- A dialog's title: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- An empty or failed page: [state-view](state-view.md) carries its own line and action.

## Quick start

```ts
import { RubyButtonImports, RubyMenu, RubyMenuItem, RubyPageHeaderImports, rubyPlus } from '@reazndev/ruby-ui';
// imports: [RubyPageHeaderImports, RubyButtonImports]
```

```html
<ruby-page-header heading="Issues" description="Everything assigned to the team this cycle." [menu]="more">
  <button rubyButton variant="primary" rubyPageAction [icon]="rubyPlus">New issue</button>
</ruby-page-header>

<ng-template #more>
  <ruby-menu>
    <button rubyMenuItem>Export</button>
    <button rubyMenuItem>Archive</button>
  </ruby-menu>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-page-header` (RubyPageHeader) | `heading: string = required`<br>`description: string = –`<br>`menu: TemplateRef<any> \| null = null` |
| `[rubyPageAction]` (RubyPageAction) | – |
<!-- api:end -->

## Options

| Input | Meaning |
|---|---|
| `heading` (required) | The page title, one line |
| `description` | One line under the title. Optional |
| `menu` | An `ng-template` holding a `ruby-menu`. Adds a "More actions" icon button after the action |
| `[rubyPageAction]` | Marks the one primary action, projected into the header's action area |

Title only: leave out the action and the menu. The header then holds the title and description alone.

## Patterns

```html
<!-- Title only: a section landing page -->
<ruby-page-header heading="Inbox" />
```

```html
<!-- Narrow containers (440px and below) keep the action as an icon -->
<ruby-page-header heading="Issues" [menu]="more">
  <button rubyButton variant="primary" rubyPageAction [icon]="rubyPlus">New issue</button>
</ruby-page-header>
```

## Design advice

- One `rubyPageAction` per page. Everything else goes in the menu.
- Use a sentence-case noun phrase as the title ("Issues", "Billing"). Keep the description to one sentence.
- Keep the header on the ground with no card behind it. It sits on the page.
- Write menu items as the verb ("Export", "Archive"). Do not repeat them as buttons.

## Accessibility and motion

- The title is an `h1`. A page should have one, so do not add another `h1` above the header.
- The overflow trigger is an icon button labelled "More actions". The menu opens below the trigger, aligned to its end edge, with the `ruby-menu` keyboard behaviour.
- The header itself does not move. The action is your button, with its own press and hover.

## Gotchas

- Only an element with `rubyPageAction` is projected into the action area. Any other child is dropped without an error.
- The menu must be an `ng-template` containing a `ruby-menu`, passed as a `TemplateRef`. A `ruby-menu` element directly in the template will not work.
- Below a 440px container the action keeps its icon and hides its label text, so give it an `[icon]`. Without one it stays a text button.
