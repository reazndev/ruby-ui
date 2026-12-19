---
name: Icon
group: Foundations
classes: [RubyIcon]
selectors: [ruby-icon]
showcase: /icons
summary: A stroke icon from the ruby-ui set that morphs point by point into any other icon, for every glyph in the UI
layer: none (badge mode draws a +1 circle)
related: [icon-state, icon-button, button]
---

# Icon

## Example structure

```text
div rubyHoverZone
  button rubyInteractive
    ruby-icon
```

A stroke icon from the ruby-ui set, 1em square and drawn in `currentColor`. When its `icon` changes,
the strokes morph point by point into the new one.

## Use it when / not when

- Use it for any glyph: in buttons, menus, fields, chips, list rows and headings.
- An action that shows busy, done or error: [icon-state](icon-state.md).
- An icon-only control: [icon-button](icon-button.md), which needs a label and a tooltip.
- To find an icon name, open the Icons page (`/icons`).
- A brand logo (GitHub, npm, Figma): the set has no filled marks. Use [Simple Icons](#brand-logos).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyIcon, rubyBell, rubyCheck, rubyMenu, rubyX } from '@reazndev/ruby-ui/icons';
// imports: [RubyIcon]

// In the component
protected readonly open = signal(false);
protected readonly rubyCheck = rubyCheck;
protected readonly rubyMenu = rubyMenu;
protected readonly rubyX = rubyX;
protected readonly rubyBell = rubyBell;
```

```html
<ruby-icon [icon]="rubyCheck" />
<ruby-icon [icon]="open() ? rubyX : rubyMenu" morph="stagger" />
<ruby-icon [icon]="rubyBell" badge />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-icon` | `icon: RubyIconData = required`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'ease'`<br>`badge: boolean = false`<br>`set: 'lucide' \| 'hugeicons' = –` |
<!-- api:end -->

## Options

| `morph` | Movement | Used for in the library |
|---|---|---|
| `ease` (default) | Ease-in-out between points | Plain swaps; the default for any change |
| `spring` | Eases out | Chevrons, switch glyphs, copy, file upload |
| `stagger` | Strokes start one after another and new strokes draw on | A menu turning into a close icon |

| Input | Default | What it does |
|---|---|---|
| `badge` | `false` | Draws the glyph inside a raised +1 circle, 2em across |
| `set` | app-wide `RubyIconSet` | Draws from `lucide` or `hugeicons`. An icon missing from that set uses the other drawing |

Set the app default with `provideRuby({ iconSet: 'hugeicons' })`, or with `provideRubyIconSet('hugeicons')`,
which wins over it. Both work at the root only; in a route or component they have no effect. Changing `RubyIconSet` morphs every icon on
screen into the other set.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyPlus, rubyHouse } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports]

// In the component
protected readonly rubyPlus = rubyPlus;
protected readonly rubyHouse = rubyHouse;
```

```html
<!-- Toggle an icon with a morph -->
<button rubyButton aria-label="Toggle menu" [attr.aria-expanded]="open()" (click)="open.set(!open())">
  <ruby-icon [icon]="open() ? rubyX : rubyMenu" morph="stagger" />
</button>

<!-- A leading glyph on a button: pass the icon as data, not as a child -->
<button rubyButton variant="primary" [icon]="rubyPlus">New issue</button>

<!-- One icon from the other set -->
<ruby-icon [icon]="rubyHouse" set="hugeicons" />
```

## Brand logos

The set holds stroke icons that morph, so it has no filled brand marks. For a logo, take its
path from [Simple Icons](https://simpleicons.org) (CC0, no attribution needed) and draw it inline.
Read the path from `simple-icons/icons/<slug>.svg` and the color from `data/simple-icons.json`.
Don't add the package to the library.

```html
<svg class="brand-icon" viewBox="0 0 24 24" aria-hidden="true" [style.color]="link.color">
  <path [attr.d]="link.path" />
</svg>
```

```scss
.brand-icon { width: 1em; height: 1em; fill: currentColor; }
```

- Use the brand's own hex. A brand color that is near-black or near-white (GitHub `#181717`)
  vanishes on one theme: use `var(--fg)` for it instead.
- Size it like `ruby-icon`, next to the same text. Keep the logo decorative; the link or button
  carries the name.
- Keep each logo's path and color next to its label and link in one list, not in the template.
- The showcase sidebar's GitHub and npm links are the reference
  (`projects/showcase/src/app/app.ts`).

## Design advice

- Use one set per app. Switch the app default with `provideRuby({ iconSet })` or `provideRubyIconSet`, not each icon.
- Size with `font-size`, not width or height. The icon is 1em square.
- Color with `color`; strokes are `currentColor`.
- Keep the default stroke (`--icon-stroke`, 1.5 in the 24-unit box) unless the design says otherwise.
- An icon-only control needs a label. The icon never carries the meaning alone.

## Accessibility and motion

- The host is `aria-hidden="true"`. The icon is decorative; the control supplies the name (an
  `aria-label`, or visible text).
- A morph runs when `icon` changes and ends on the new icon at rest. Bindings never fight the
  animation.
- Morph timing follows the global speed. At Instant the swap is immediate.

## Gotchas

- `icon` is required. An icon with no drawing in either set throws.
- A morph between unrelated icons looks busy. Pick pairs that read as one change (menu and close,
  copy and check).
- `badge` adds padding, so the badge is about 2em across. Size the container, not the glyph.

## Complete example

```ts
import {
  Component,
  computed,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RubyHoverZone, RubyInteractive } from '@reazndev/ruby-ui';
import {
  RubyIcon,
  rubyBell,
  rubyBellOff,
  rubyCheck,
  rubyCopy,
  rubyEye,
  rubyEyeOff,
  type RubyIconMorph,
  rubyMenu,
  rubyMic,
  rubyMicOff,
  rubyPause,
  rubyPlay,
  rubyPlus,
  rubyVolume2,
  rubyVolumeX,
  rubyX,
  type RubyIconData,
} from '@reazndev/ruby-ui/icons';
import { ActivatedRoute } from '@angular/router';

let all: Promise<RubyIconData[]> | undefined;

function loadIcons(): Promise<RubyIconData[]> {
  return (all ??= fetch(new URL('icons.json', document.baseURI)).then((r) => r.json()));
}

const PAIRS: ReadonlyArray<readonly [RubyIconData, RubyIconData]> = [
  [rubyMenu, rubyX],
  [rubyPlay, rubyPause],
  [rubyPlus, rubyX],
  [rubyCopy, rubyCheck],
  [rubyEye, rubyEyeOff],
  [rubyBell, rubyBellOff],
  [rubyMic, rubyMicOff],
  [rubyVolume2, rubyVolumeX],
];

const PAGE = 300;

const inBoth = (i: RubyIconData) => !!(i.lucide && i.hugeicons);

@Component({
  selector: 'app-example',
  imports: [RubyHoverZone, RubyInteractive, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly pairs = PAIRS;
  private readonly route = inject(ActivatedRoute);
  protected readonly morph = signal<RubyIconMorph>('ease');
  protected readonly flips = signal(PAIRS.map(() => 0));
  protected readonly all = signal<readonly RubyIconData[]>([]);
  protected readonly query = signal('');
  protected readonly bothOnly = signal(false);
  protected readonly limit = signal(PAGE);
  protected readonly selected = signal<RubyIconData | undefined>(undefined);
  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    const both = this.bothOnly();
    return this.all().filter(
      (i) =>
        (!both || inBoth(i)) &&
        (q === '' ||
          i.name.includes(q) ||
          i.lucide?.ref.includes(q) === true ||
          i.hugeicons?.ref.includes(q) === true),
    );
  });
  private readonly more = viewChild<ElementRef<HTMLElement>>('more');
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  constructor() {
    loadIcons()
      .then((icons) => {
        this.all.set(icons);
        const name = this.route.snapshot.queryParamMap.get('icon');
        this.selected.set(
          icons.find((i) => i.name === name) ?? icons.find((i) => i.name === 'house'),
        );
      })
      .catch(reportError);

    // Adds a page of tiles whenever the end of the grid comes near the viewport.
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting) && this.limit() < this.matches().length) {
                this.limit.update((n) => n + PAGE);
              }
            },
            { rootMargin: '600px' },
          );
    effect(() => {
      const el = this.more()?.nativeElement;
      observer?.disconnect();
      if (el) {
        observer?.observe(el);
      }
    });
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      this.timers.forEach(clearTimeout);
    });
  }
  protected flip(i: number): void {
    this.flips.update((f) => f.map((n, j) => (j === i ? n + 1 : n)));
  }
}
```

```html
<div
  class="row"
  rubyHoverZone=".demo"
>
  @for (pair of pairs; track $index; let i = $index) {
    <button
      class="demo"
      rubyInteractive
      [attr.aria-label]="pair[flips()[i] % 2].name"
      (click)="flip(i)"
    >
      <ruby-icon
        [icon]="pair[flips()[i] % 2]"
        [morph]="morph()"
      />
    </button>
  }
</div>
```
