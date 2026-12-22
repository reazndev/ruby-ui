<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/banner-dark.png">
  <img alt="ruby-ui: opinionated Angular components with interactions that feel physical" src=".github/banner-light.png">
</picture>

<p align="center">
  <a href="https://ui.rubylabs.design/">Showcase</a> ·
  <a href="docs/components/README.md">Component guides</a> ·
  <a href="https://ui.rubylabs.design/changelog">Changelog</a>
</p>

Ruby UI is an Angular component library with smooth SVG corners, layered controls and a shared motion speed.

## Install

In an Angular app, run `ng add @reazndev/ruby-ui` to add the global stylesheet,
`provideRuby()` and the missing peer packages. In a workspace with more than one application,
add `--project <name>`. For manual setup, follow the steps below.

Ruby UI 1.0.0 uses the [MIT license](https://github.com/reazndev/ruby-ui/blob/main/LICENSE).
Keep the copyright and license notice with copies. Bundled fonts and icons retain their own licenses.

Use Angular 22.3 with Angular Router 22.3, Angular Forms 22.3, Angular CDK 22, ng-primitives 0.132
and RxJS 7.8.

Ruby UI supports the browsers that
[Angular 22 supports](https://angular.dev/reference/versions#browser-support). CI runs Chromium
only, so Firefox and Safari have no automated coverage. Image shaders use Canvas 2D when WebGL 2 is
unavailable. Living ASCII shows the original image.

```bash
bun add @reazndev/ruby-ui@1.0.0
# or
npm install @reazndev/ruby-ui@1.0.0
```

**Upgrading?** See the [upgrade guide](docs/upgrading.md).

Add the global styles once, at the top of your app's `styles.scss`.

```scss
@use '@reazndev/ruby-ui/styles/ruby';
```

Import the components you use in each template. Each component has its own path, such as
`@reazndev/ruby-ui/button`, and an app bundles only the components it imports.

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';

@Component({
  selector: 'app-save',
  imports: [RubyButtonImports],
  template: '<button rubyButton variant="primary">Save changes</button>',
})
export class SaveButton {}
```

Set up the app once in `app.config.ts`:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRuby } from '@reazndev/ruby-ui';

export const appConfig: ApplicationConfig = {
  providers: [provideRuby({ appearance: 'base' })],
};
```

Ruby UI has two appearances. [Base](docs/terms.md#base-and-ruby), the default, uses neutral
colors, the system font and 8px corners. [Ruby](docs/terms.md#base-and-ruby) is the original
design with warm colors, pill controls and Figtree Round. Pick it with
`provideRuby({ appearance: 'ruby' })`. Both share the same components and motion.

## Guides

- [Theming](docs/theming.md): appearance, light and dark, colors, radius and density
- [Configuration](docs/configuration.md): every `provideRuby` option
- [Forms](docs/forms.md) and [server rendering](docs/ssr.md)
- [Labels and languages](docs/labels.md)
- [Component guides](docs/components/README.md)

## Experimental entry points

`pixel`, `effects`, `showpiece`, `signature`, `gradient` and `ai` are experimental. This covers the
component paths that export from them too. A minor release can change their APIs.

## Opinions

- **G2 corners everywhere.** An SVG shape engine draws smooth corners in every browser,
  without CSS `corner-shape` or a squircle library.
- **Inverted corners.** Tabs join their panels and cards curve around corner buttons.
- **Build in layers.** Most elements sit in a well, lowered than the baseline. Only
  floats, knobs and primary buttons rise above it.
- **One motion speed.** One setting controls every animation, including Instant for reduced motion.

## Develop

Fixes for issues, yes please.

**New features -- please don't**, the chance that I'll accept a feature PR are slim, it has to match my exact opinions, if you want it to be yours, fork it. This my library with my taste and opinions that is public by chance so friends can use it.

But if you do, tell your agent to read [AGENTS.md](AGENTS.md) and [docs/README.md](docs/README.md) everything is nicely explained.

## License

[MIT](LICENSE)
