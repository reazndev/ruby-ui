# API reference

Every public component, directive and pipe in `@reazndev/ruby-ui`, grouped like `components-v1.md`.
Import by component, for example `@reazndev/ruby-ui/button`, or by category.
Kbd comes from `/fields`, Hotkey from `/patterns`. Chart frame is internal.
The card slots `[rubyCardHeader]` and `[rubyCardFooter]` are projection selectors.
For category imports,
import a component from `@reazndev/ruby-ui/<folder>`, such as `@reazndev/ruby-ui/actions`. The root,
`@reazndev/ruby-ui`, holds the foundations: motion speed, theme, shape engine and interactions.

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyButtonImports, RubyCardImports]
```

Each import group includes the parts of a component. For example, `RubyCardImports`
contains `RubyCard` and `RubyCardAction`. You can also import either on its own.

## How to read the tables

| Mark                   | Meaning                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `name: type = default` | An input. `required` means `input.required()`. A union of quoted values lists every value the input takes. |
| `[(name)]`             | A model: bind it two-way, or listen to `(nameChange)`.                                                     |
| `(name): T`            | An output and its payload.                                                                                 |
| from primitive         | Inputs and outputs forwarded from an ng-primitives or CDK host directive, under the name shown.            |

Inputs named `look` choose between the named options a component kept after the picks (for
example `ruby-accordion look="tray"`); the default is the picked default. Button `variant` sets the
kind of button: `secondary` is the quiet everyday button, `primary` and `danger` are the call to
action, `float` is the popup paint for controls over photos and video, `ghost` has no fill.

Inputs with a `ruby` alias are directive inputs: `[rubyTooltip]="'Save'"` sets the tooltip's label.
Components that can load take `loading` and forward it to the auto skeleton (`[rubySkeleton]`), so
`rubySkeletonDelay` and `rubySkeletonMinDuration` appear under "from primitive".
