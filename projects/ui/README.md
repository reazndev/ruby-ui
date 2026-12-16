# @reazndev/ruby-ui

[Component guides](https://github.com/reazndev/ruby-ui/tree/main/docs/components) · [Examples](https://ui.rubylabs.design/)

## Install

Use Angular 22.3 with Angular Router 22.3, Angular CDK 22, ng-primitives 0.132 and RxJS 7.8.

```bash
npm install @reazndev/ruby-ui
```

**Upgrading from 0.0.1?** The examples use the new names and entry points in 0.1.0.
Import `RubyButton` from `@reazndev/ruby-ui/actions` and change `ruButton` to `rubyButton`
in your templates. See the [migration guide](https://github.com/reazndev/ruby-ui/blob/main/docs/README.md#migrating-existing-apps)
for the other changes.

Add the global styles once, at the top of your app's `styles.scss`.

```scss
@use '@reazndev/ruby-ui/styles/ruby';
```

Import the components you use in each template.

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';

@Component({
  selector: 'app-save',
  imports: [RubyButtonImports],
  template: '<button rubyButton variant="primary">Save changes</button>',
})
export class SaveButton {}
```
