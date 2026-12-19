---
name: Avatar group
group: Data display
classes: [RubyAvatarGroup]
selectors: [ruby-avatar-group]
showcase: /avatar
summary: Overlapping avatars that fan out on hover or focus, with a "+n" count; reach for it for a team, assignees or viewers in a compact row
layer: none
related: [avatar, badge, chip, hover-roster]
---

# Avatar group

## Example structure

```text
div
  ruby-avatar-group
```

Overlapping avatars, each cut around the one before it, that fan out on hover or keyboard focus and
show a "+n" count for the rest.

## Use it when / not when

- Use it for a team, assignees, viewers or participants in a compact row.
- One person: [avatar](avatar.md).
- A full list with names and roles: [list](list.md) or [table](table.md).
- A roster that opens on hover to show names and details: [hover-roster](hover-roster.md).

## Quick start

```ts
import { RubyAvatarGroup, RubyAvatarPerson } from '@reazndev/ruby-ui/display';
// imports: [RubyAvatarGroup]

protected readonly team: RubyAvatarPerson[] = [
  { name: 'Tess Ruby' },
  { name: 'Deniz Wiker', src: '/deniz.jpg', status: 'away' },
];
```

```html
<ruby-avatar-group [people]="team.slice(0, 4)" [total]="team.length" [size]="32" aria-label="Team" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-avatar-group` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`people: readonly RubyAvatarPerson[] = []`<br>`total: number = 0`<br>`size: number = 36` |
<!-- api:end -->

## Options

Set `referrerPolicy` and `crossOrigin` on the group to apply the same request policy to each avatar.

- `people`: the faces shown. Each is `{ name, src?, status? }`; `src` is a photo URL, without it the
  person gets initials.
- `total`: everyone in the group. The difference from `people` becomes the "+n" avatar. Leave it at
  the default (0) to show no count.
- `size` (36): px, shared by every avatar in the group. The showcase uses 24, 28, 32, 40 and 56.

## Patterns

```html
<!-- Show a few, count the rest -->
<ruby-avatar-group [people]="team.slice(0, 4)" [total]="team.length" />

<!-- Everyone fits: no count -->
<ruby-avatar-group [people]="assignees" [size]="24" />

<!-- In a row with a label -->
<div class="row">
  <span>Assigned</span>
  <ruby-avatar-group [people]="assignees" [size]="28" aria-label="Assignees" />
</div>
```

## Design advice

- Show a few faces and put the rest in `total`. The showcase shows 12 faces out of 40.
- Use sizes 24 to 32 in rows and 40 or more in headers. Keep one size per row.
- Names appear only in tooltips and on the fan. If people must read the names, list them.
- Give each person a unique `name`; the names are the tooltips and the list keys.

## Accessibility and motion

- The host is `role="group"` and the avatars are roving-focus items: the arrow keys move between them.
- Each avatar has a tooltip with the person's name; the "+n" avatar reads "n more".
- Keyboard focus fans the stack. A click's focus does not.
- The component sets no name for the group: give it an `aria-label`, such as "Assignees".
- Motion: the stack fans with ease-out, one avatar a beat after the other, and the tooltip glides
  between them. The global speed applies.

## Gotchas

- `total` below the number of people shows no count; the "+n" needs `total` above `people.length`.
- The group tracks people by `name`, so names must be unique.
- The fan never grows past its container: when there is no room for full gaps, the avatars part less.
- Without `src` a person shows initials; a name is required for those initials and the tooltip.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyAvatarGroup, type RubyAvatarPerson } from '@reazndev/ruby-ui/display';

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

const PHOTOS: Record<number, string> = { 1: 'media/hills-after.jpg', 3: 'media/wide-1.jpg' };

const CREW: RubyAvatarPerson[] = TEAM.slice(0, 12).map(({ name }, i) => ({ name, src: PHOTOS[i] }));

@Component({
  selector: 'app-example',
  imports: [RubyAvatarGroup],
  templateUrl: './example.html',
})
export class Example {
  protected readonly crew = CREW;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<div class="groups">
  <ruby-avatar-group
    [people]="crew.slice(0, 5)"
    [total]="13"
    [size]="40"
  />
</div>
```
