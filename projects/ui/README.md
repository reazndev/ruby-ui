# @reazndev/ruby-ui

[Component guides](https://github.com/reazndev/ruby-ui/tree/main/docs/components) · [Examples](https://ui.rubylabs.design/)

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

**Upgrading?** See the [upgrade guide](https://github.com/reazndev/ruby-ui/blob/main/docs/upgrading.md).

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

Ruby UI has two appearances. [Base](https://github.com/reazndev/ruby-ui/blob/main/docs/terms.md#base-and-ruby), the default, uses neutral
colors, the system font and 8px corners. [Ruby](https://github.com/reazndev/ruby-ui/blob/main/docs/terms.md#base-and-ruby) is the original
design with warm colors, pill controls and Figtree Round. Pick it with
`provideRuby({ appearance: 'ruby' })`. Both share the same components and motion.

## Guides

- [Theming](https://github.com/reazndev/ruby-ui/blob/main/docs/theming.md): appearance, light and dark, colors, radius and density
- [Configuration](https://github.com/reazndev/ruby-ui/blob/main/docs/configuration.md): every `provideRuby` option
- [Forms](https://github.com/reazndev/ruby-ui/blob/main/docs/forms.md) and [server rendering](https://github.com/reazndev/ruby-ui/blob/main/docs/ssr.md)
- [Labels and languages](https://github.com/reazndev/ruby-ui/blob/main/docs/labels.md)
- [Component guides](https://github.com/reazndev/ruby-ui/blob/main/docs/components/README.md)

## Experimental entry points

`pixel`, `effects`, `showpiece`, `signature`, `gradient` and `ai` are experimental. This covers the
component paths that export from them too. A minor release can change their APIs.
