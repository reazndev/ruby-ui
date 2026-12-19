---
name: Accordion
group: Disclosure and lists
classes: [RubyAccordion, RubyAccordionItem, RubyAccordionTitle, RubyAccordionBody]
selectors: [ruby-accordion, ruby-accordion-item, ng-template[rubyAccordionTitle], ng-template[rubyAccordionBody]]
showcase: /accordion
summary: A stack of titled sections that open and close in place, for FAQs and grouped settings where the reader picks what to see
layer: −1 (stack items), −1 well with a sunken open card (tray)
related: [collapsible, list, tree, tabs, description-list]
---

# Accordion

## Example structure

```text
ruby-accordion
  ruby-accordion-item
  ruby-accordion-item
  ruby-accordion-item
```

A stack of collapsible items on the ng-primitives accordion, where one transition opens an item,
splits the stack and rounds every corner it touches.

## Use it when / not when

- Use it for a list of titled sections the reader opens one at a time or a few at a time: FAQs,
  grouped settings, long details.
- A single section that shows and hides on its own: [collapsible](collapsible.md).
- Sections the reader switches between, each showing a full view: [tabs](tabs.md).
- Rows that navigate to another page: [list](list.md).
- Nested hierarchy of files or folders: [tree](tree.md).
- Label and value facts with no open or close: [description-list](description-list.md).

## Quick start

```ts
import { RubyAccordionImports } from '@reazndev/ruby-ui/display';
import { rubyCreditCard, rubyBell, rubyLock } from '@reazndev/ruby-ui/icons';
// imports: [RubyAccordionImports]

// In the component
open: string | string[] | null = [];
readonly faq = [{ id: 'billing', question: 'When do I pay?', answer: 'On the first day of each month.' }];
readonly rubyCreditCard = rubyCreditCard;
readonly rubyBell = rubyBell;
readonly rubyLock = rubyLock;
```

```html
<ruby-accordion look="stack" type="multiple" [(value)]="open">
  <ruby-accordion-item value="payments" title="Payments" [icon]="rubyCreditCard">
    Cards, invoices and refunds.
  </ruby-accordion-item>
  <ruby-accordion-item value="alerts" title="Alerts" [icon]="rubyBell">
    Choose what pings you and when.
  </ruby-accordion-item>
</ruby-accordion>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-accordion` (RubyAccordion) | `look: 'stack' \| 'tray' = 'stack'`<br>`bodyAlign: 'start' \| 'title' = 'start'`<br>from primitive: type, value, collapsible, disabled<br>`(valueChange): T \| T[] \| null` |
| `ruby-accordion-item` (RubyAccordionItem) | `title: string = ''`<br>`keepMounted: boolean = true`<br>`icon: RubyIconData = –`<br>`level: number = 3`<br>from primitive: value, disabled |
| `ng-template[rubyAccordionTitle]` (RubyAccordionTitle) | – |
| `ng-template[rubyAccordionBody]` (RubyAccordionBody) | – |
<!-- api:end -->

## Options

For a richer heading, project `<ng-template rubyAccordionTitle>Billing</ng-template>` inside the item. It replaces the plain `title`. Keep interactive controls out of the heading button.

| Look | Looks like | Use it for |
|---|---|---|
| `stack` (default) | Split cards: the open item breaks away, closed runs fuse into one card | Most cases: FAQs, grouped settings |
| `tray` | Flat rows in a recessed well; the open item sinks into a recessed card | Sections that belong to one panel or settings group |

- `type="single"` (default) opens one item at a time. `type="multiple"` lets several stay open.
- `collapsible` (default true) lets the open item close again. Set `[collapsible]="false"` to
  keep one item open at all times.
- `disabled` on an item (or on the accordion) locks it; it stays in the list.
- `bodyAlign="start"` (default) starts the body at the row's left edge, under the icon if there is
  one. `bodyAlign="title"` indents it past the icon so it lines up with the title text. Without
  icons both give the same result.

## Patterns

### Mount expensive content only while open

`RubyAccordionImports` includes both templates. Leave `keepMounted` at its default of `true` to preserve local form state and let browser search find text inside a closed item. In browsers that support `hidden="until-found"`, a match opens the item. Set `[keepMounted]="false"` to create the body on open and destroy it after the closing animation. This applies only to a `rubyAccordionBody` template. Angular creates ordinary projected content with its parent.

```html
<ruby-accordion>
  <ruby-accordion-item value="billing" [keepMounted]="false">
    <ng-template rubyAccordionTitle>Billing ({{ invoices().length }})</ng-template>
    <ng-template rubyAccordionBody>
      @for (invoice of invoices(); track invoice.id) {
        <p>{{ invoice.name }}</p>
      }
    </ng-template>
  </ruby-accordion-item>
</ruby-accordion>
```

### Headings and groups

```html
<!-- Single open, the first item open by default -->
<ruby-accordion [(value)]="open">
  @for (q of faq; track q.id) {
    <ruby-accordion-item [value]="q.id" [title]="q.question">{{ q.answer }}</ruby-accordion-item>
  }
</ruby-accordion>

<!-- Settings group in the tray look, with one locked item -->
<ruby-accordion look="tray" type="multiple" [value]="['alerts']">
  <ruby-accordion-item value="alerts" title="Alerts" [icon]="rubyBell">Choose what pings you.</ruby-accordion-item>
  <ruby-accordion-item value="vault" title="Vault" [icon]="rubyLock" disabled>Locked by your admin.</ruby-accordion-item>
</ruby-accordion>

<!-- Heading level follows the page outline -->
<ruby-accordion-item [level]="2" value="billing" title="Billing">Invoices and refunds.</ruby-accordion-item>
```

## Design advice

- Use `stack` for standalone sections and `tray` when the accordion sits inside a panel that
  already has a surface; don't mix looks in one view.
- Keep titles short and sentence case. A title that needs a sentence belongs in the body.
- Keep the bodies to a few lines. Long reference text in an accordion is hard to scan; use a page.
- Use `icon` only when every item has one, or none. Mixed icons make the stack look uneven.

## Accessibility and motion

- The title row is a button from ng-primitives with `aria-expanded` and `aria-controls`, and its
  keyboard comes from ng-primitives too. Nothing to add.
- Each title sits in a heading. `level` (default 3) sets its heading level; match the page outline.
- Pressing the heading scales the title and chevron together. Hover only changes the background.
- The body eases open at the morph speed, the chevron rotates, the body blurs in as it
  opens, and the neighbouring cards split apart. Instant turns all of it off.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-accordion-row-height` | Height of each header row, in every look | 44px |
| `--ruby-accordion-radius` | Corner radius of each item; tray rows stay concentric | `--r-card` (20px) |
| `--ruby-accordion-gap` | Space around an open item | 10px, 5px (tray) |
| `--ruby-accordion-font-size` | Title size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Give each item either a `title` or a `rubyAccordionTitle` template. A template takes precedence.
- Don't set `margin-top`, `height` or `opacity` on items or bodies yourself; the animation writes
  those per frame and clears them when it settles.
- `value` is the item's `value`, not its index. Use stable ids so `[(value)]` survives a reorder.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyAccordionImports } from '@reazndev/ruby-ui/display';

@Component({
  selector: 'app-example',
  imports: [RubyAccordionImports],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<ruby-accordion value="shipping">
  <ruby-accordion-item
    value="shipping"
    title="When will my order arrive?"
  >
    Orders ship within two business days. Standard delivery takes three to five business
    days.
  </ruby-accordion-item>
  <ruby-accordion-item
    value="returns"
    title="How do I return an item?"
  >
    Start a return within 30 days of delivery. We email a prepaid label after your request.
  </ruby-accordion-item>
  <ruby-accordion-item
    value="refunds"
    title="When will I get my refund?"
  >
    Refunds go back to your original payment method within five business days after we
    receive the return.
  </ruby-accordion-item>
</ruby-accordion>
```
