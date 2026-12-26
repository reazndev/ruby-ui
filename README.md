<p><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/banner-dark.webp"><img src=".github/readme/banner-light.webp" alt="Ruby UI: tactile components for Angular" width="100%"></picture></p>

<p>
  <a href="https://ui.rubylabs.design/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/button-showcase-dark.webp"><img src=".github/readme/button-showcase-light.webp" alt="Showcase" height="48"></picture></a>
  <a href="docs/components/README.md"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/button-guides-dark.webp"><img src=".github/readme/button-guides-light.webp" alt="Component guides" height="48"></picture></a>
  <a href="https://ui.rubylabs.design/changelog/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/button-changelog-dark.webp"><img src=".github/readme/button-changelog-light.webp" alt="Changelog" height="48"></picture></a>
</p>

Ruby UI is an Angular component library with smooth SVG corners, layered controls and a shared motion speed.

<h2 id="components"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/heading-components-dark.webp"><img src=".github/readme/heading-components-light.webp" alt="Components" height="30"></picture></h2>

<p><a href="https://ui.rubylabs.design/tabs/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/card-tabs-dark.webp"><img src=".github/readme/card-tabs-light.webp" alt="Tabs: the active tab joins its panel" width="278"></picture></a><a href="https://ui.rubylabs.design/card/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/card-card-dark.webp"><img src=".github/readme/card-card-light.webp" alt="Card: the corner curves around its button" width="278"></picture></a><a href="https://ui.rubylabs.design/menu/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/card-menu-dark.webp"><img src=".github/readme/card-menu-light.webp" alt="Menu: grows from the button that opened it" width="278"></picture></a><a href="https://ui.rubylabs.design/calendar/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/card-calendar-dark.webp"><img src=".github/readme/card-calendar-light.webp" alt="Calendar: pick one day or a range" width="278"></picture></a><a href="https://ui.rubylabs.design/line-chart/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/card-charts-dark.webp"><img src=".github/readme/card-charts-light.webp" alt="Charts: line, area, bar and donut" width="278"></picture></a><a href="https://ui.rubylabs.design/prompt-composer/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/card-composer-dark.webp"><img src=".github/readme/card-composer-light.webp" alt="Prompt composer: text, files and dictation" width="278"></picture></a></p>

<p><a href="https://ui.rubylabs.design/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/button-browse-dark.webp"><img src=".github/readme/button-browse-light.webp" alt="Browse all components" height="48"></picture></a></p>

<h2 id="install"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/heading-install-dark.webp"><img src=".github/readme/heading-install-light.webp" alt="Install" height="30"></picture></h2>

In an Angular app, run:

```bash
ng add @reazndev/ruby-ui
```

It adds the global stylesheet, `provideRuby()` and the missing peer packages. In a workspace with
more than one application, add `--project <name>`.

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

<details>
<summary>Set it up by hand</summary>

<br>

Install the package.

```bash
bun add @reazndev/ruby-ui@1.0.0
# or
npm install @reazndev/ruby-ui@1.0.0
```

Add the global styles once, at the top of your app's `styles.scss`.

```scss
@use '@reazndev/ruby-ui/styles/ruby';
```

Set up the app once in `app.config.ts`.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRuby } from '@reazndev/ruby-ui';

export const appConfig: ApplicationConfig = {
  providers: [provideRuby({ appearance: 'base' })],
};
```

</details>

Use Angular 22.3 with Angular Router 22.3, Angular Forms 22.3, Angular CDK 22, ng-primitives 0.132
and RxJS 7.8. Ruby UI supports the browsers that
[Angular 22 supports](https://angular.dev/reference/versions#browser-support). CI runs Chromium
only, so Firefox and Safari have no automated coverage. Image shaders use Canvas 2D when WebGL 2 is
unavailable. Living ASCII shows the original image.

**Upgrading?** See the [upgrade guide](docs/upgrading.md).

<h2 id="guides"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/heading-guides-dark.webp"><img src=".github/readme/heading-guides-light.webp" alt="Guides" height="30"></picture></h2>

Ruby UI has two appearances. [Base](docs/terms.md#base-and-ruby), the default, uses neutral
colors, the system font and 8px corners. [Ruby](docs/terms.md#base-and-ruby) is the original
design with warm colors, pill controls and Figtree Round. The pictures on this page use it. Pick it
with `provideRuby({ appearance: 'ruby' })`. Both share the same components and motion.

- [Theming](docs/theming.md): appearance, light and dark, colors, radius and density
- [Configuration](docs/configuration.md): every `provideRuby` option
- [Forms](docs/forms.md) and [server rendering](docs/ssr.md)
- [Labels and languages](docs/labels.md)

`pixel`, `effects`, `showpiece`, `signature`, `gradient` and `ai` are experimental. This covers the
component paths that export from them too. A minor release can change their APIs.

<h2 id="opinions"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/heading-opinions-dark.webp"><img src=".github/readme/heading-opinions-light.webp" alt="Opinions" height="30"></picture></h2>

- **G2 corners everywhere.** An SVG shape engine draws smooth corners in every browser,
  without CSS `corner-shape` or a squircle library.
- **Inverted corners.** Tabs join their panels and cards curve around corner buttons.
- **Build in layers.** Most elements sit in a well, lowered than the baseline. Only
  floats, knobs and primary buttons rise above it.
- **One motion speed.** One setting controls every animation, including Instant for reduced motion.

<h2 id="develop"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/heading-develop-dark.webp"><img src=".github/readme/heading-develop-light.webp" alt="Develop" height="30"></picture></h2>

Fixes for issues, yes please.

**New features -- please don't**, the chance that I'll accept a feature PR are slim, it has to match my exact opinions, if you want it to be yours, fork it. This my library with my taste and opinions that is public by chance so friends can use it.

But if you do, tell your agent to read [AGENTS.md](AGENTS.md) and [docs/README.md](docs/README.md) everything is nicely explained.

<h2 id="license"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/heading-license-dark.webp"><img src=".github/readme/heading-license-light.webp" alt="License" height="30"></picture></h2>

Ruby UI 1.0.0 uses the [MIT license](LICENSE). Keep the copyright and license notice with copies.
Bundled fonts and icons retain their own licenses.
