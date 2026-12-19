---
name: Hero
group: Page blocks
classes: [RubyHero]
selectors: [ruby-hero]
showcase: /hero
summary: The opening block of a site: eyebrow, title, lede and actions over a sunken art field; reach for it for the first screen of a landing page
layer: −1 (art stage); the copy sits on the page ground
related: [block-frame, ascii-art, text-loop, call-to-action]
---

# Hero

## Example structure

```text
ruby-hero
  ruby-ascii-art rubyHeroArt
  p rubyHeroEyebrow
  h1 rubyHeroTitle
    ruby-text-loop
  p rubyHeroLede
  div rubyHeroActions
    a rubyButton
    a rubyButton
```

The first block of a site. An art field (ASCII, shader or dither) fills a sunken stage behind the
copy, and the copy enters in order: eyebrow, title, lede, actions.

## Use it when / not when

- The first screen of a landing or product page.
- Not for a section further down: use [block-frame](block-frame.md) with its heading.
- For an app page, put the heading and actions in a `<header>`.
- Not for a closing band: [call-to-action](call-to-action.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyHero } from '@reazndev/ruby-ui/blocks';
import { RubyTextLoop } from '@reazndev/ruby-ui/effects';
import { RubyAsciiArt } from '@reazndev/ruby-ui/pixel';
// imports: [RubyHero, RubyAsciiArt, RubyTextLoop, RubyButtonImports]
```

```html
<ruby-hero>
  <ruby-ascii-art rubyHeroArt pattern="noise" />
  <p rubyHeroEyebrow>New</p>
  <h1 rubyHeroTitle>Feels <ruby-text-loop [words]="words" /></h1>
  <p rubyHeroLede>One line that says what it is.</p>
  <div rubyHeroActions>
    <a rubyButton variant="primary" size="lg" href="/start">Get started</a>
    <a rubyButton variant="ghost" size="lg" href="/docs">Read the docs</a>
  </div>
</ruby-hero>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-hero` | `align: 'center' \| 'start' = 'center'` |
<!-- api:end -->

## Options

- `align` `center` (default): copy centred over the art.
- `align` `start`: copy on the start edge; the art clears behind it.
- Slots, selected by attribute, in this order: `rubyHeroArt` (the backdrop), `rubyHeroEyebrow`,
  `rubyHeroTitle`, `rubyHeroLede`, `rubyHeroActions`. All are optional; without `rubyHeroArt` there is no
  backdrop.

## Patterns

```html
<!-- Start-aligned hero with a text loop in the title -->
<ruby-hero align="start">
  <ruby-ascii-art rubyHeroArt pattern="noise" />
  <h1 rubyHeroTitle>Interfaces that feel <ruby-text-loop class="word" [words]="words" /></h1>
  <div rubyHeroActions>…</div>
</ruby-hero>

<!-- Hero with no art: the copy alone -->
<ruby-hero>
  <h1 rubyHeroTitle>Ship the page this week</h1>
  <p rubyHeroLede>Blocks, motion and tokens in one library.</p>
</ruby-hero>
```

## Design advice

- One `h1` per page, in the title slot. Keep it to one or two lines at the largest size.
- Put one primary action and one quiet one in `rubyHeroActions`. Two ruby caps compete.
- Keep the art quiet: a neutral ASCII or noise field reads as texture. Busy art fights the copy.
- Pick `center` for short statements and `start` for longer copy with a sidebar-like rhythm.

## Accessibility and motion

- The art stage is `aria-hidden`. Give the art a `label` for its purpose only when it carries
  meaning; decorative art needs nothing else.
- Copy enters in sequence (stagger, about 80 ms steps at ×1), and the stage fades under the text.
  At Instant all copy shows at once.
- Animated art (text loop, shader) pauses off screen and at Instant, per its own guide.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-hero-radius` | Corner radius of the stage; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-hero-padding-x` | Left and right padding | 20px, `clamp(24px, 6cqi, 64px)` with `align="start"` |
| `--ruby-hero-padding-y` | Top and bottom padding | 56px |
| `--ruby-hero-min-height` | Minimum height of the stage | `clamp(420px, 56cqi, 600px)` |
| `--ruby-hero-gap` | Space between eyebrow, title, lede and actions | 18px |
| `--ruby-hero-font-size` | Title size; replaces the fluid size | 40px to 76px with the hero's width |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without `rubyHeroArt` there is no stage; the block is just the copy on the page ground.
- Content without one of the slot attributes is not projected and does not render. A plain `<h1>`
  needs `rubyHeroTitle`.

## Complete example

```ts
import { Component, input } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyHero, type RubyBlockAlign } from '@reazndev/ruby-ui/blocks';
import { RubyTextLoop } from '@reazndev/ruby-ui/effects';
import { RubyAsciiArt } from '@reazndev/ruby-ui/pixel';
import { rubyArrowRight } from '@reazndev/ruby-ui/icons';

const HERO_WORDS = ['tactile', 'quick', 'calm', 'yours'] as const;

@Component({
  selector: 'sc-hero-demo',
  imports: [RubyButtonImports, RubyHero, RubyTextLoop, RubyAsciiArt],
  styles: `
    :host {
      display: block;
    }
    .word {
      color: var(--accent-fg);
    }
  `,
  templateUrl: './example.html',
})
export class ScHeroDemo {
  readonly align = input<RubyBlockAlign>('center');
  protected readonly words = HERO_WORDS;
  protected readonly mist = ['--fg-3', '--ruby-900'];
  protected readonly arrow = rubyArrowRight;
}

@Component({
  selector: 'app-example',
  imports: [ScHeroDemo],
  template: '<sc-hero-demo class="wide" />',
})
export class Example {}
```

```html
<ruby-hero [align]="align()">
  <ruby-ascii-art
    rubyHeroArt
    pattern="noise"
    cell="12"
    [color]="mist"
    label="Drifting noise"
  />
  <p rubyHeroEyebrow>Ruby UI</p>
  <h1 rubyHeroTitle
    >Interfaces that feel
    <ruby-text-loop
      class="word"
      [words]="words"
  /></h1>
  <p rubyHeroLede>Angular components with G2 corners, soft depth and one global speed.</p>
  <div rubyHeroActions>
    <a
      rubyButton
      variant="primary"
      size="lg"
      href="#"
      [iconEnd]="arrow"
      >Get started</a
    >
    <a
      rubyButton
      variant="ghost"
      size="lg"
      href="#"
      >Read the docs</a
    >
  </div>
</ruby-hero>
```
