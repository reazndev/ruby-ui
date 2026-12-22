---
name: Model picker
group: AI
classes: [RubyModelPicker, RubyOptionTemplate]
selectors: [ruby-model-picker, ng-template[rubyOption]]
showcase: /prompt-composer
summary: One quiet trigger that picks a chat's model and its effort level; reach for it in the prompt composer's tools
layer: ghost trigger; +1 popover holding the model list and an effort segmented control
related: [prompt-composer, listbox, segmented-control, popover]
---

# Model picker

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A quiet text trigger, "Deep" plus a small gauge that fills one bar per effort level, opening a popover with the model list and an effort row.

On short screens the list and effort controls scroll inside the popover.

## Use it when / not when

- Use it in the tools slot of a [prompt composer](prompt-composer.md) to choose the model and how hard it thinks.
- A plain choice of one value from a list, outside a chat: [select](select.md).
- A setting that is always visible, not tucked in a popover: [segmented control](segmented-control.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyModelPicker } from '@reazndev/ruby-ui/model-picker';
import { RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyModelPicker]

models: RubyPickOption[] = [
  { value: 'swift', label: 'Swift', hint: 'Fast' },
  { value: 'deep', label: 'Deep', hint: 'Balanced' },
];
efforts: RubyPickOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'high', label: 'High' },
];
model = signal('deep');
effort = signal('high');
```

```html
<ruby-model-picker [models]="models" [(model)]="model" [efforts]="efforts" [(effort)]="effort" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-model-picker` (RubyModelPicker) | `models: ReadonlyArray<RubyPickOption<M>> = required`<br>`[(model)]: M \| null = null`<br>`efforts: ReadonlyArray<RubyPickOption<E>> = []`<br>`[(effort)]: E \| null = null`<br>`label: string = 'Model'`<br>`placeholder: string = 'Model'`<br>`placement: NgpPlacement = 'top-start'`<br>`compareWith: (a: M, b: M) => boolean = Object.is`<br>`loading: boolean = false` |
| `ng-template[rubyOption]` (RubyOptionTemplate) | `rubyOption: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
<!-- api:end -->

## Options

- `models` (required): the models, as `RubyPickOption`s. `hint` shows as quiet trailing text, a short tag such as "Fast".
- `efforts`: effort levels, lowest first. Leave it empty for models without an effort setting; the gauge and the effort row then do not show.
- `label` (default "Model"): accessible name of the trigger and the list. `placeholder` shows while no model is picked.
- `compareWith` matches model values that are objects but not the same instance, such as a model a server sends again. Default `Object.is`.
- `loading` shows skeleton rows in the open list while the models load.
- An `ng-template rubyOption` child draws each model row in place of the label and hint. Its context is the option and `selected`. Pass the models to type it: `[rubyOption]="models"`. Mark a title `[rubyOptionLabel]` and a second line `[rubyOptionHint]` for a two-line row.
- `placement` sets where the list opens: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Default `top-start`, above a composer.

## Patterns

```html
<!-- Efforts depend on the model: pass none for a model that has no effort setting -->
<ruby-model-picker [models]="models" [(model)]="model" [efforts]="model() === 'swift' ? [] : efforts" [(effort)]="effort" />
```

```ts
import { computed, signal } from '@angular/core';
import { RubyOptionTemplate } from '@reazndev/ruby-ui/option-template';
import { type RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyModelPicker, RubyOptionTemplate]

interface Model { id: string; name: string; context: string }

// In the component
readonly models = computed<RubyPickOption<Model>[]>(() =>
  (this.catalog.value() ?? []).map((m) => ({ value: m, label: m.name })),
);
readonly model = signal<Model | null>(null);
readonly byId = (a: Model, b: Model) => a.id === b.id;
```

```html
<!-- Models from a server: a second line with the context size -->
<ruby-model-picker [models]="models()" [(model)]="model" [compareWith]="byId" [loading]="catalog.isLoading()">
  <ng-template [rubyOption]="models()" let-option>
    <span rubyOptionLabel>{{ option.label }}</span>
    <span rubyOptionHint>{{ option.value.context }} context</span>
  </ng-template>
</ruby-model-picker>
```

## Design advice

- Keep model names short; the trigger sits among tool buttons.
- Use `hint` for one or two words that tell models apart. Longer descriptions belong in your docs, not the panel.
- Three to five effort levels read well in the gauge. More than five make the bars too thin to tell apart.

## Accessibility and motion

- The trigger reads "Model: Deep, High effort".
- A custom row keeps the option's `label` as its accessible name, whatever the template draws. While `loading`, the list is `aria-busy` and the skeleton rows cannot be picked.
- The popover opens with focus on the model list (arrow keys, Enter). Tab moves to the effort row, a radio group where arrow keys pick.
- Without efforts, picking a model closes the panel. With efforts it stays open so both can be set; Escape or a click outside closes it.
- The popover grows from the trigger, as every float does. A new model's name cross-fades into the trigger, and the trigger's width follows.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-model-picker-width` | Minimum width of the panel | 240px |
| `--ruby-model-picker-padding` | Padding inside the panel | 6px |
| `--ruby-model-picker-gap` | Space between the model list and the effort row | 8px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `model` and `effort` are plain values, not arrays, though the list inside is a listbox.
- The panel opens upward (`top-start`) because the composer sits at the bottom of the screen; floating-ui flips it when there is no room.
