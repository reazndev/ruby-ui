---
name: Model picker
group: AI
classes: [RubyModelPicker]
selectors: [ruby-model-picker]
showcase: /prompt-composer
summary: One quiet trigger that picks a chat's model and its effort level; reach for it in the prompt composer's tools
layer: ghost trigger; +1 popover holding the model list and an effort segmented control
related: [prompt-composer, listbox, segmented-control, popover]
---

# Model picker

A quiet text trigger, "Deep" plus a small gauge that fills one bar per effort level, opening a popover with the model list and an effort row.

On short screens the list and effort controls scroll inside the popover.

## Use it when / not when

- Use it in the tools slot of a [prompt composer](prompt-composer.md) to choose the model and how hard it thinks.
- A plain choice of one value from a list, outside a chat: [select](select.md).
- A setting that is always visible, not tucked in a popover: [segmented control](segmented-control.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyModelPicker } from '@reazndev/ruby-ui/ai';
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
| `ruby-model-picker` | `models: ReadonlyArray<RubyPickOption<M>> = required`<br>`[(model)]: M \| null = null`<br>`efforts: ReadonlyArray<RubyPickOption<E>> = []`<br>`[(effort)]: E \| null = null`<br>`label: string = 'Model'`<br>`placeholder: string = 'Model'`<br>`placement: NgpPlacement = 'top-start'` |
<!-- api:end -->

## Options

- `models` (required): the models, as `RubyPickOption`s. `hint` shows as quiet trailing text, a short tag such as "Fast".
- `efforts`: effort levels, lowest first. Leave it empty for models without an effort setting; the gauge and the effort row then do not show.
- `label` (default "Model"): accessible name of the trigger and the list. `placeholder` shows while no model is picked.
- `placement` sets where the list opens: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Default `top-start`, above a composer.

## Patterns

```html
<!-- Efforts depend on the model: pass none for a model that has no effort setting -->
<ruby-model-picker [models]="models" [(model)]="model" [efforts]="model() === 'swift' ? [] : efforts" [(effort)]="effort" />
```

## Design advice

- Keep model names short; the trigger sits among tool buttons.
- Use `hint` for one or two words that tell models apart. Longer descriptions belong in your docs, not the panel.
- Three to five effort levels read well in the gauge. More than five make the bars too thin to tell apart.

## Accessibility and motion

- The trigger reads "Model: Deep, High effort".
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
