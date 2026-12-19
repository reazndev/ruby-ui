---
name: Call to action
group: Page blocks
classes: [RubyCtaBand]
selectors: [ruby-cta-band]
showcase: /call-to-action
summary: A closing band with a heading and one action, on a recessed band or a raised ruby surface; reach for it at the end of a landing page
layer: −1 (well) or +1 (ruby band)
related: [block-frame, hero, footer]
---

# Call to action

## Example structure

```text
ruby-cta-band
  a rubyButton
```

The closing band of a page: the shared block heading and the projected actions on one band,
either a recessed band or a raised ruby surface.

## Use it when / not when

- The last section of a landing page, after the proof and pricing, to ask for one action.
- Not for the first screen: use [hero](hero.md).
- Not for a banner or notice inside an app: use [banner](banner.md).
- Not for a modal ask: use [dialog-and-alert-dialog](dialog-and-alert-dialog.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyCtaBand } from '@reazndev/ruby-ui/blocks';
// imports: [RubyCtaBand, RubyButtonImports]
```

```html
<ruby-cta-band heading="Start building today" lede="Free while you try it. No card needed.">
  <a rubyButton variant="primary" size="lg" href="/start">Get started</a>
</ruby-cta-band>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-cta-band` | `look: 'well' \| 'ruby' = 'well'`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` |
<!-- api:end -->

Also takes the block heading inputs (`heading`, `eyebrow`, `lede`, `layout`, `align`) and the
`rubyBlockHead` slot.

## Options

| `look` | Surface | Use it for |
| --- | --- | --- |
| `well` (default) | Recessed band (−1) | Most pages; the band stays quiet |
| `ruby` | Raised ruby band (+1) with light text | The one strong closing moment of a page |

- `layout="aside"`: the heading takes the left and the actions sit on the right.
- Actions are projected into the default slot; put one primary action, optionally a quiet one
  beside it.

## Patterns

```html
<!-- Ruby band: the button is secondary, because the band is already ruby -->
<ruby-cta-band look="ruby" heading="Start building today" lede="Free while you try it.">
  <a rubyButton variant="secondary" size="lg" href="/start">Get started</a>
</ruby-cta-band>

<!-- Aside layout with two actions -->
<ruby-cta-band layout="aside" heading="Ready when you are" align="start">
  <a rubyButton variant="primary" href="/start">Get started</a>
  <a rubyButton variant="ghost" href="/contact">Talk to us</a>
</ruby-cta-band>
```

## Design advice

- Use one band per page. Two closing bands in a row dilute the ask.
- Make the lede one line that says what the visitor gets or what it costs ("No card needed").
- Keep the action label a verb ("Get started", "Book a demo").
- On the `well` band use `primary`. On the `ruby` band the showcase uses `secondary`.

## Accessibility and motion

- The ruby band's text colour is set by the component; keep action labels plain text.
- The heading enters on scroll.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-call-to-action-radius` | Corner radius of the band; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-call-to-action-padding-x` | Left and right padding | 28px, 40px from 720px wide |
| `--ruby-call-to-action-padding-y` | Top and bottom padding | 56px |
| `--ruby-call-to-action-gap` | Space between the copy and the actions | 22px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The band paints its own surface, so do not put it inside a card; it would sit two
  layers deep.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyCtaBand } from '@reazndev/ruby-ui/blocks';
import { rubyArrowRight } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyCtaBand],
  templateUrl: './example.html',
})
export class Example {
  protected readonly arrow = rubyArrowRight;
}
```

```html
<ruby-cta-band
  class="wide"
  heading="Start building today"
  lede="Free while you try it. No card needed."
>
  <a
    rubyButton
    variant="primary"
    size="lg"
    href="#"
    [iconEnd]="arrow"
    >Get started</a
  >
</ruby-cta-band>
```
