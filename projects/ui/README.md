# @reazndev/ruby-ui

[Component guides](https://github.com/reazndev/ruby-ui/tree/main/docs/components) · [Examples](https://ui.rubylabs.design/)

## Install

In an Angular app, run `ng add @reazndev/ruby-ui` to add the global stylesheet,
app defaults and missing peer packages. For manual setup, follow the steps below.

These docs target 0.1.0. Until it reaches npm, run `npm ci`, `npm run ng -- build ui`
and `npm pack ./dist/ui` in the repository. Install the resulting tarball in your app.
Version 0.0.1 uses the old selectors and imports.

Ruby UI 0.1.0 uses the [MIT license](https://github.com/reazndev/ruby-ui/blob/main/LICENSE).
Keep the copyright and license notice with copies. Bundled fonts and icons retain their own licenses.

CI tests rendering in Chromium. Firefox and Safari have no automated visual coverage.
Image shaders use Canvas 2D when WebGL 2 is unavailable. Living ASCII shows the original image.

Use Angular 22.3 with Angular Router 22.3, Angular CDK 22, ng-primitives 0.132 and RxJS 7.8.

```bash
bun add @reazndev/ruby-ui@0.1.0
# or
npm install @reazndev/ruby-ui@0.1.0
```

**Upgrading from 0.0.1?** The examples use the new names and entry points in 0.1.0.
Import `RubyButton` from `@reazndev/ruby-ui/button` and change `ruButton` to `rubyButton`
in your templates. See the [migration guide](https://github.com/reazndev/ruby-ui/blob/main/docs/README.md#migrating-existing-apps)
for the other changes.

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
