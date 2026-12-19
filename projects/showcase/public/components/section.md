---
name: Section
group: Layout and surfaces
classes: [RubySection, RubyProse]
selectors: [ruby-section, [rubyProse]]
showcase: /section
summary: A titled page section with one line of description and its content, optionally with the heading in an aside column; reach for it to group a page or a settings panel
layer: none
related: [stack-cluster-grid, card-and-notch-card, description-list]
---

# Section

## Example structure

```text
ruby-section
  ng-container
ruby-card
  ruby-description-list
    div
      dt
      dd
    div
      dt
      dd
    div
      dt
      dd
```

A titled group: an `h2` heading, an optional one-line description and the content. It sets type and spacing only.

## Use it when / not when

- A block of a page with a title, such as Billing or Notifications.
- A settings group inside a page section: `size="sm"` on a nested section.
- A box with its own header and corner action: [card](card-and-notch-card.md).
- A dialog title: the dialog has its own title, see [dialog-and-alert-dialog](dialog-and-alert-dialog.md).

## Quick start

```ts
import { RubyCardImports, RubySection } from '@reazndev/ruby-ui/layout';
// imports: [RubyCardImports, RubySection]
```

```html
<ruby-section heading="Billing" description="Plan, seats and invoices.">
  <ruby-card>…</ruby-card>
</ruby-section>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-section` (RubySection) | `heading: string = required`<br>`description: string = –`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`size: 'md' \| 'sm' = 'md'` |
| `[rubyProse]` (RubyProse) | – |
<!-- api:end -->

## Options

| Input | Values, default | Meaning |
|---|---|---|
| `heading` | string, required | The `h2` text |
| `description` | string | One line under the heading, capped at 60ch wide |
| `layout` | `stacked` (default), `aside` | `aside` puts the heading in a left column when the section is at least 720px wide, and stacks below that |
| `size` | `md` (default), `sm` | `sm` is the smaller group heading for sections inside a page section |

CSS: `--sec-gap` is the space between heading and content.

## Patterns

Use `rubyProse` for an article with headings, links and lists. The text column is at most
68 characters wide. The directive styles HTML that already exists, including HTML rendered
from a CMS. Render Markdown to HTML before binding it. Angular sanitizes the normal
`[innerHTML]` binding.

```ts
import { RubyProse } from '@reazndev/ruby-ui/layout';
// imports: [RubyProse]
```

```html
<article rubyProse>
  <h2>Getting started</h2>
  <p>Follow the <a href="/installation">installation guide</a>.</p>
  <ol><li>Add the stylesheet.</li><li>Import a component.</li></ol>
</article>
```

```ts
import { RubyStack } from '@reazndev/ruby-ui/layout';
// imports: [RubyStack]
```

```html
<!-- Page: sections one step apart -->
<ruby-stack gap="6">
  <ruby-section heading="Profile">…</ruby-section>
  <ruby-section heading="Security">…</ruby-section>
</ruby-stack>

<!-- Settings page: aside headings, with a smaller group inside -->
<ruby-section heading="Notifications" layout="aside" description="Choose what reaches you.">
  <ruby-section heading="Email" size="sm">…</ruby-section>
</ruby-section>
```

## Design advice

- Give the page one `h1`. Each section's heading is an `h2`.
- Keep the description to one line. Longer text goes in the content.
- Use `aside` for settings pages on wide screens. Narrow sections stack on their own.
- Use `md` for page sections and `sm` for groups inside them.
- A section has no background or border. Put a card inside for a box.

## Accessibility and motion

- The heading is a real `h2`, so screen reader users get the outline.
- No motion. Spacing follows the density knob.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-section-gap` | Space between the heading and the body | `--space-6` (24px), `--space-4` (12px) at `sm` |
| `--ruby-section-title-font-size` | Heading size, at every size and layout | 22px, 16px (aside), 15px (`sm`) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- There is no heading-level input. The heading is always an `h2`.
- `aside` depends on the section's own width, not the viewport.
- The section is an inline-size container and takes its width from its parent. Inside a shrink-to-fit
  parent it collapses, so give it a width.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports, RubySection } from '@reazndev/ruby-ui/layout';
import { RubyDescriptionList } from '@reazndev/ruby-ui/display';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubyDescriptionList, RubySection, NgTemplateOutlet],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<ruby-section
    class="demo-wide"
    heading="Billing"
    description="Plan, seats and invoices."
  >
    <ng-container *ngTemplateOutlet="body" />
  </ruby-section>

<ng-template #body>
  <ruby-card>
    <ruby-description-list surface="none">
      <div><dt>Plan</dt><dd>Pro, yearly</dd></div>
      <div><dt>Seats</dt><dd>18 of 25</dd></div>
      <div><dt>Next invoice</dt><dd>Dec 1</dd></div>
    </ruby-description-list>
  </ruby-card>
</ng-template>
```
