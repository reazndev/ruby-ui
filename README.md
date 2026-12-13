<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/banner-dark.png">
  <img alt="ruby-ui: opinionated Angular components with interactions that feel physical" src=".github/banner-light.png">
</picture>

<p align="center">
  <a href="https://ui.rubylabs.design/">Showcase</a> ·
  <a href="docs/components/README.md">Component guides</a> ·
  <a href="https://ui.rubylabs.design/changelog">Changelog</a>
</p>

Angular component set that doesn't feel tries not to look generic, offer character and interactions. It was made with interactions in mind, a smooth feel and basic components that try to stand out in the sea of AI slop. It's heavily opinionated as it started as a small project trying to combine my general design language from the various pages I operate. 


## Install

```bash
npm i @reazndev/ruby-ui
```

Add the global styles once, in your app's main stylesheet:

```scss
@use '@reazndev/ruby-ui/styles/ruby';
```

Then import components where you use them:

```ts
import { RubyButton, rubyPlus } from '@reazndev/ruby-ui';

@Component({
  imports: [RubyButton],
  template: `<button rubyButton variant="primary" [icon]="plus">New issue</button>`,
})
export class Toolbar {
  readonly plus = rubyPlus;
}
```

## Opinions 

- **G2 corners everywhere** A SVG shape engine draws smooth corners in every browser,
  without CSS `corner-shape` or a squircle library.
- **Inverted corners** Making everythign feel more connected and polished. 
- **Build in layers** Most elements sit in a well, lowered than the baseline. Only
  floats, knobs and primary buttons rise above it.
- **One motion speed.** Interactiosn should feel consistent, hence one speed setting to rule them all.

## Develop

Fixes for issues, yes please.

**New features -- please don't**, the chance that I'll accept a feature PR are slim, it has to match my exact opinions, if you want it to be yours, fork it. This my library with my taste and opinions that is public by chance so friends can use it.

But if you do, tell your agent to read [AGENTS.md](AGENTS.md) and [docs/README.md](docs/README.md) everything is nicely explained.

## License

[AGPL-3.0](LICENSE)
