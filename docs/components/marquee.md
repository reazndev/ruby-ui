---
name: Marquee
group: Media
classes: [RubyMarquee]
selectors: [ruby-marquee]
showcase: /marquee
summary: A looping row of logos, quotes or cards that slows to a stop on hover
layer: none (strip and rail sit on the ground); −1 for the tray look
related: [carousel, image, logos-and-quotes, scroll-fade]
---

# Marquee

A row of items that loops sideways forever, copied to fill the width, and stops while someone points at it or focuses inside.

## Use it when / not when

- A logo strip or a row of brand names.
- A rail of photo or card items that keeps moving.
- Content people must read in order or act on: [carousel](carousel.md).
- Interactive controls: the copies are inert, and the loop moves items out from under the pointer.
- A fixed list of testimonials or logos that should not move: [logos-and-quotes](logos-and-quotes.md).

## Quick start

```ts
import { RubyMarquee } from '@reazndev/ruby-ui/marquee';
// imports: [RubyMarquee]
```

```html
<ruby-marquee>
  <span>Shapes</span><span>Motion</span><span>Layers</span>
</ruby-marquee>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-marquee` | `look: 'strip' \| 'rail' \| 'tray' = 'strip'`<br>`speed: number = 40`<br>`reverse: boolean = false` |
<!-- api:end -->

## Options

A speed of zero or less holds the row still.

| Look | Looks like | Use it for |
|---|---|---|
| `strip` (default) | Items spaced wide (32px gap), faded at both ends | Logo strips and short phrases |
| `rail` | Items packed close (10px gap), faded at the ends | Card and photo rails |
| `tray` | Items in a [−1 well](../terms.md#layers), faded inside it (22px gap) | Short labels on a shared background |

- `speed` is pixels per second at the default speed; the [global speed](../terms.md#speed-and-instant) scales it.
- `reverse` travels right instead of left. It does not change the speed.
- `hold(on)` is a method on `RubyMarquee` for holding the row from code, for example while a dialog
  is open. `hold(true)` eases it to a stop and `hold(false)` releases your hold. The row moves again
  only when no pointer, focus, tap or `hold` call is holding it.
- The gap and fade are `--marquee-gap` and `--marquee-fade` on the element. Each look sets its own.

Set an app-wide default with `provideRuby({ defaults: { marquee: { speed: 30 } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

Additional imports for these examples

```ts
import { RubyImage } from '@reazndev/ruby-ui/image';
// imports: [RubyImage]
```

```html
<!-- Logo strip: slower and readable -->
<ruby-marquee class="wide" [speed]="36">
  @for (l of logos; track l.word) {
    <span class="logo">{{ l.word }}</span>
  }
</ruby-marquee>

<!-- Card rail, travelling the other way -->
<ruby-marquee class="wide" look="rail" [reverse]="true">
  @for (c of covers; track c.src) {
    <ruby-image class="card" [lazy]="false" [src]="c.src" [alt]="c.alt" ratio="4/3" />
  }
</ruby-marquee>
```

Size the items in your own CSS: the host is a block that fills its parent, so give it a width, and set the card width on the items.

## Design advice

- Keep a logo strip quiet: grey text, not full brand colour, so it reads as background.
- Use `strip` for logos, `rail` for items people look at, `tray` for short labels.
- Keep the gap and fade at their look defaults unless a design needs otherwise.
- Repeat nothing by hand: the component copies the items to fill the row.

## Accessibility and motion

- Copies are `aria-hidden` and `inert`, so screen readers and the keyboard reach only the original items.
- Pointer: a mouse over the row eases it to a stop; leaving eases it back. Keyboard focus inside holds it still too.
- Touch: a tap stops the loop, the next tap starts it again (WCAG 2.2.2).
- The loop pauses when it is off screen or in a hidden tab, so it never runs unseen.
- Motion: stopping and restarting ease over about 1.5 times the enter duration. At Instant the row holds still; reduced motion starts at Instant.
- Any essential information in a marquee needs another way to read it, since the loop keeps moving.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-marquee-gap` | Space between items, at every look; a `--marquee-gap` on the element still wins | 32 / 10 / 22px (plain / rail / tray) |
| `--ruby-marquee-radius` | Corner radius of the tray | `--r` (pill) |
| `--ruby-marquee-padding` | Padding inside the tray | `8px 0` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The copies are snapshots. They omit image loading animations. Changes to the items reach them only when the row resizes or an image inside loads.
- `speed` is in pixels per second, so a longer row at the same `speed` takes longer per lap.
- Images in a rail re-copy when they load. Set `[lazy]="false"` so they load at once instead of as the row scrolls past.
