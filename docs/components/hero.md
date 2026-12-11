---
name: Hero
group: Page blocks
classes: [RuHero]
selectors: [ru-hero]
showcase: /blk-hero
summary: The opening block of a site: eyebrow, title, lede and actions over a sunken art field; reach for it for the first screen of a landing page
layer: −1 (art stage); the copy sits on the page ground
related: [block-frame, ascii-art, text-loop, call-to-action]
---

# Hero

The first block of a site. An art field (ASCII, shader or dither) fills a sunken stage behind the
copy, and the copy enters in order: eyebrow, title, lede, actions.

## Use it when / not when

- The first screen of a landing or product page.
- Not for a section further down: use [block-frame](block-frame.md) with its heading.
- Not for an app's page header with a back button and actions: use [page-header](page-header.md).
- Not for a closing band: [call-to-action](call-to-action.md).

## Quick start

```ts
import { RuHero, RuAsciiArt, RuTextLoop } from '@reazndev/ruby-ui';
// imports: [RuHero, RuAsciiArt, RuTextLoop]
```

```html
<ru-hero>
  <ru-ascii-art ruHeroArt pattern="noise" label="Drifting noise" />
  <p ruHeroEyebrow>New</p>
  <h1 ruHeroTitle>Feels <ru-text-loop [words]="words" /></h1>
  <p ruHeroLede>One line that says what it is.</p>
  <div ruHeroActions>
    <a ruButton variant="primary" size="lg" href="/start">Get started</a>
    <a ruButton variant="ghost" size="lg" href="/docs">Read the docs</a>
  </div>
</ru-hero>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-hero` | `align: 'center' \| 'start' = 'center'` |
<!-- api:end -->

## Options

- `align` `center` (default): copy centred over the art.
- `align` `start`: copy on the start edge; the art clears behind it.
- Slots, selected by attribute, in this order: `ruHeroArt` (the backdrop), `ruHeroEyebrow`,
  `ruHeroTitle`, `ruHeroLede`, `ruHeroActions`. All are optional; without `ruHeroArt` there is no
  backdrop.

## Patterns

```html
<!-- Start-aligned hero with a text loop in the title -->
<ru-hero align="start">
  <ru-ascii-art ruHeroArt pattern="noise" label="Drifting noise" />
  <h1 ruHeroTitle>Interfaces that feel <ru-text-loop class="word" [words]="words" /></h1>
  <div ruHeroActions>…</div>
</ru-hero>

<!-- Hero with no art: the copy alone -->
<ru-hero>
  <h1 ruHeroTitle>Ship the page this week</h1>
  <p ruHeroLede>Blocks, motion and tokens in one library.</p>
</ru-hero>
```

## Design advice

- One `h1` per page, in the title slot. Keep it to one or two lines at the largest size.
- Put one primary action and one quiet one in `ruHeroActions`. Two ruby caps compete.
- Keep the art quiet: a neutral ASCII or noise field reads as texture. Busy art fights the copy.
- Pick `center` for short statements and `start` for longer copy with a sidebar-like rhythm.

## Accessibility and motion

- The art stage is `aria-hidden`. Give the art a `label` for its purpose only when it carries
  meaning; decorative art needs nothing else.
- Copy enters in sequence (stagger, about 80 ms steps at ×1), and the stage fades under the text.
  At Instant all copy shows at once.
- Animated art (text loop, shader) pauses off screen and at Instant, per its own guide.

## Gotchas

- Without `ruHeroArt` there is no stage; the block is just the copy on the page ground.
- Content without one of the slot attributes is not projected and does not render. A plain `<h1>`
  needs `ruHeroTitle`.
