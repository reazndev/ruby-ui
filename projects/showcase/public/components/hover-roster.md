---
name: Hover roster
group: Data display
classes: [RubyRoster, RubyLetterRoll, RubyAutoFit]
selectors: [ruby-roster, ruby-letter-roll, [rubyAutoFit]]
showcase: /hover-roster
summary: An avatar group that names the person under the pointer with a rolling name; reach for it for team or people lists where names matter
layer: none (the tray variant sits in a −1 well; the stack tooltip is +1)
related: [avatar-group, hover-zone, auto-skeleton]
---

# Hover roster

## Example structure

```text
ruby-roster
```

An avatar group where the nearest avatar is always the hot one, and its name rolls in the direction
of travel. Three looks: a display name, a tray and a fanning stack.

## Use it when / not when

- Use it for a team, a set of owners or reviewers, where a name must show on hover.
- Avatars that only show who is here, with no interaction: [avatar-group](avatar-group.md).
- A list of people with columns or roles: [table](table.md) or [list](list.md).
- A selection the user makes from many people: [combobox](combobox.md) or [multi-select](multi-select.md).

## Quick start

```ts
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubyRoster, RubyRosterPerson } from '@reazndev/ruby-ui/signature';
// imports: [RubyRoster] (add RubyAutoSkeleton for [rubySkeleton])

team: RubyRosterPerson[] = [{ name: 'Tess Ruby' }, { name: 'Deniz Wiker', image: '/people/deniz.jpg' }];
```

```html
<ruby-roster [people]="team" variant="stack" label="Design" [max]="5" (picked)="open($event)" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-roster` (RubyRoster) | `people: readonly RubyRosterPerson[] = required`<br>`variant: 'display' \| 'tray' \| 'stack' = 'display'`<br>`label: string = ''`<br>`max: number = Infinity`<br>`(picked): RubyRosterPerson` |
| `ruby-letter-roll` (RubyLetterRoll) | `text: string = required`<br>`direction: number = 1` |
| `[rubyAutoFit]` (RubyAutoFit) | `rubyAutoFit: string = required`<br>`rubyAutoFitMax: number = 44`<br>`rubyAutoFitMin: number = 18` |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `display` (default) | A hero-sized name that rolls, with a ruby dot that slides to the hot avatar | A header or section where one name at a time is the point |
| `tray` | Round-square avatars in a −1 well; the hot one grows and the name rolls below | Dense panels, sidebars, cards with several people |
| `stack` | Overlapping circles that fan apart on hover, with a tooltip that slides between them | Rows and cards where the faces should read as a group |

- `max` shows that many avatars; the rest gather in a `+N` chip. The default shows all.
- `label` is the group's name. In `display` and `tray` it is the rolling name while no avatar is hot.
- `RubyRosterPerson.hue` takes a palette name (`ruby`, `teal`, `amber`…). Unset, the hues cycle.

## Patterns

```html
<!-- Header: one name at a time -->
<ruby-roster [people]="team" label="Team" />

<!-- Dense panel with overflow -->
<ruby-roster [people]="team" variant="tray" [max]="5" label="Design" />

<!-- Loading: avatars become bones, the label stays -->
<ruby-roster [people]="team" variant="stack" [rubySkeleton]="loading()" label="Design" />
```

## Design advice

- Do give the group a `label`. In `display` and `tray` it is the only name shown before anyone hovers.
- Do set `max` in rows that must stay on one line; the `+N` chip keeps the row short.
- Do keep names short. The `display` name fits its box, up to 60px, so long names shrink.
- Don't use the stack in a tight row with little room; the fan needs space to open.
- Don't set `hue` on every person unless the colors mean something. The default cycle reads as variety.

## Accessibility and motion

- Arrow keys move the label to the focused item. Move the pointer to resume hover. Enter activates the focused item.
- Each avatar is a button whose accessible name is the person's name. `picked` fires on click or Enter.
- Arrow keys move between avatars (roving focus). Focus shows the name the same way hover does.
- The rolling name is decorative. The group's `label` names the group for screen readers.
- The `+N` chip is an image labelled "N more"; it is not a button.
- The name rolls in the direction of travel. The display dot slides to the hovered avatar.
  The stack fans out. The tooltip grows from the hovered or focused avatar, slides between
  avatars and shrinks back faster on close. In the tray, the hovered avatar
  grows and stays enlarged during a press.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-hover-roster-size` | Avatar size, in every variant | 30px (display), 32px (tray), 40px (stack) |
| `--ruby-hover-roster-gap` | Space between avatars; in `stack`, the space once fanned out | 10px (display), 6px (tray, stack) |
| `--ruby-hover-roster-radius` | Corner radius of the avatars in `tray`; the well follows it. `display` and `stack` stay circles | 11px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `people` is tracked by `name`. Names must be unique or rows can be reused for the wrong person.
- Photos get `alt=""`: the avatar's button carries the name, so the photo is decoration.
- `picked` emits the person object, not an index.
- Loading needs `RubyAutoSkeleton` in `imports`; `[rubySkeleton]` is its input, not the roster's.
- `ruby-letter-roll` is the rolling text on its own. It is decorative (`aria-hidden`); put the accessible text on the control that drives it.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyRoster } from '@reazndev/ruby-ui/signature';

function person(first: string, last: string) {
  const id = first.toLowerCase();
  return {
    id,
    first,
    name: `${first} ${last}`,
    initials: first[0] + last[0],
    email: `${id}@ruby.dev`,
  };
}

const OWNER = person('Tess', 'Ruby');

const REVIEWER = person('Deniz', 'Wiker');

const GUEST = person('Jim', 'Bowman');

const TEAM = [
  OWNER,
  REVIEWER,
  GUEST,
  person('Luisa', 'Vargas'),
  person('Simon', 'Liu'),
  person('Nachiket', 'Holla'),
  person('Elli', 'Ramo'),
  person('Rasmus', 'Kristensen'),
  person('Koray', 'Çörekçi'),
  person('Florence', 'Lam'),
  person('Montserrat', 'Garrido'),
  person('Toivo', 'Laitinen'),
  person('Afet', 'Demirbaş'),
  person('Darpan', 'Fernandes'),
  person('Jade', 'Lucas'),
];

@Component({
  selector: 'app-example',
  imports: [RubyRoster],
  templateUrl: './example.html',
})
export class Example {
  protected readonly people = TEAM.slice(0, 10);
}
```

```html
<ruby-roster
  [people]="people"
  [max]="5"
  label="Team"
/>
```
