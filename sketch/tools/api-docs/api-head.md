# API reference

Every public component, directive and pipe in `@reazndev/ruby-ui`, grouped like `components-v1.md`.
Generated from the `input()`, `model()` and `output()` declarations in `projects/ui/src/lib` on
2026-11-20, after the picks were applied. Import everything from `@reazndev/ruby-ui`.

```ts
import { RuButton, RuIcon, ruCheck } from '@reazndev/ruby-ui';
```

## How to read the tables

| Mark | Meaning |
| --- | --- |
| `name: type = default` | An input. `required` means `input.required()`. A union of quoted values lists every value the input takes. |
| `[(name)]` | A model: bind it two-way, or listen to `(nameChange)`. |
| `(name): T` | An output and its payload. |
| from primitive | Inputs and outputs forwarded from an ng-primitives or CDK host directive, under the name shown. |

Inputs named `look` choose between the named options a component kept after the picks (for
example `ru-accordion look="tray"`); the default is the picked default. Button `variant` sets the
kind of button: `secondary` is the quiet everyday button, `primary` and `danger` are the call to
action, `float` is the popup paint for controls over photos and video, `ghost` has no fill.

Inputs with a `ru` alias are directive inputs: `[ruTooltip]="'Save'"` sets the tooltip's label.
Components that can load take `loading` and forward it to the auto skeleton (`[ruSkeleton]`), so
`ruSkeletonDelay` and `ruSkeletonMinDuration` appear under "from primitive".
