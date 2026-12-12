---
name: Accordion
group: Disclosure and lists
classes: [RuAccordion, RuAccordionItem]
selectors: [ru-accordion, ru-accordion-item]
showcase: /disp-accordion
summary: A stack of titled sections that open and close in place, for FAQs and grouped settings where the reader picks what to see
layer: −1 (stack and compact items), −1 well with a sunken open card (tray)
related: [collapsible, list, tree, tabs, description-list]
---

# Accordion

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
import { RU_ACCORDION } from '@reazndev/ruby-ui';
// imports: [RU_ACCORDION]
```

```html
<ru-accordion look="stack" type="multiple" [(value)]="open">
  <ru-accordion-item value="payments" title="Payments" [icon]="ruCreditCard">
    Cards, invoices and refunds.
  </ru-accordion-item>
  <ru-accordion-item value="alerts" title="Alerts" [icon]="ruBell">
    Choose what pings you and when.
  </ru-accordion-item>
</ru-accordion>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-accordion` (RuAccordion) | `look: 'stack' \| 'tray' \| 'compact' = 'stack'`<br>from primitive: type, value, collapsible, disabled<br>outputs from primitive: (valueChange) |
| `ru-accordion-item` (RuAccordionItem) | `title: string = required`<br>`icon: RuIconData = –`<br>`level: number = 3`<br>from primitive: value, disabled |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `stack` (default) | Split cards: the open item breaks away, closed runs fuse into one card | Most cases: FAQs, grouped settings |
| `tray` | Flat rows in a recessed well; the open item sinks into a recessed card | Sections that belong to one panel or settings group |
| `compact` | Dense rows; the chevron morphs into a minus | Long settings lists where space is tight |

- `type="single"` (default) opens one item at a time. `type="multiple"` lets several stay open.
- `collapsible` (default true) lets the open item close again. Set `[collapsible]="false"` to
  keep one item open at all times.
- `disabled` on an item (or on the accordion) locks it; it stays in the list.

## Patterns

```html
<!-- Single open, the first item open by default -->
<ru-accordion [(value)]="open">
  @for (q of faq; track q.id) {
    <ru-accordion-item [value]="q.id" [title]="q.question">{{ q.answer }}</ru-accordion-item>
  }
</ru-accordion>

<!-- Settings group in the tray look, with one locked item -->
<ru-accordion look="tray" type="multiple" [value]="['alerts']">
  <ru-accordion-item value="alerts" title="Alerts" [icon]="ruBell">Choose what pings you.</ru-accordion-item>
  <ru-accordion-item value="vault" title="Vault" [icon]="ruLock" disabled>Locked by your admin.</ru-accordion-item>
</ru-accordion>

<!-- Heading level follows the page outline -->
<ru-accordion-item [level]="2" value="billing" title="Billing">Invoices and refunds.</ru-accordion-item>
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

## Gotchas

- The `title` input is required. Body content is projected, so it is not a title.
- Don't set `margin-top`, `height` or `opacity` on items or bodies yourself; the animation writes
  those per frame and clears them when it settles.
- `value` is the item's `value`, not its index. Use stable ids so `[(value)]` survives a reorder.
