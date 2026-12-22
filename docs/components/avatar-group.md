---
name: Avatar group
group: Data display
classes: [RubyAvatarGroup, RubyAvatarGroupItem, RubyAvatarGroupMore]
selectors: [ruby-avatar-group, ng-template[rubyAvatarGroupItem], ng-template[rubyAvatarGroupMore]]
showcase: /avatar
summary: Overlapping avatars that fan out on hover or focus, with a "+n" count; reach for it for a team, assignees or viewers in a compact row
layer: none
related: [avatar, badge, chip, hover-roster]
---

# Avatar group

Overlapping avatars, each cut around the one before it, that fan out on hover or keyboard focus and
show a "+n" count for the rest.

## Use it when / not when

- Use it for a team, assignees, viewers or participants in a compact row.
- One person: [avatar](avatar.md).
- A full list with names and roles: [list](list.md) or [table](table.md).
- A roster that opens on hover to show names and details: [hover-roster](hover-roster.md).

## Quick start

```ts
import { RubyAvatarGroup } from '@reazndev/ruby-ui/avatar-group';
import { RubyAvatarPerson } from '@reazndev/ruby-ui/display';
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
| `ruby-avatar-group` (RubyAvatarGroup) | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`people: readonly RubyAvatarPerson[] = []`<br>`total: number = 0`<br>`size: number = 36`<br>`(picked): void`<br>`(pickedMore): void` |
| `ng-template[rubyAvatarGroupItem]` (RubyAvatarGroupItem) | – |
| `ng-template[rubyAvatarGroupMore]` (RubyAvatarGroupMore) | – |
<!-- api:end -->

## Options

Set `referrerPolicy` and `crossOrigin` on the group to apply the same request policy to each avatar.

- `people`: the faces shown. Each is `{ name, src?, status? }`; `src` is a photo URL, without it the
  person gets initials.
- `total`: everyone in the group. The difference from `people` becomes the "+n" avatar. Leave it at
  the default (0) to show no count.
- `size` (36): px, shared by every avatar in the group.
- `(picked)`: a person's avatar was clicked or pressed with Enter or Space. Listening to it turns
  every person's avatar into a button. Use it to open a profile.
- `(pickedMore)`: the "+n" count was clicked or pressed. Listening to it turns the count into a
  button. Use it to open the full list.
- `<ng-template rubyAvatarGroupItem let-person let-i="index">`: replaces each person's photo or
  initials. Each avatar keeps its shape, hue, tooltip, focus, role and the person's name as its
  accessible name, so keep the face visual. Put `rubyShapeClip` on a picture to clip it to the face.
- `<ng-template rubyAvatarGroupMore let-rest>`: replaces the "+n" text. `rest` is the number of people
  it stands for. The count keeps its gray hue and its "n more" name.

## Patterns

```html
<!-- Show a few, count the rest -->
<ruby-avatar-group [people]="team.slice(0, 4)" [total]="team.length" />

<!-- Everyone fits: no count -->
<ruby-avatar-group [people]="assignees" [size]="24" />

<!-- Custom faces: the photo, or an icon for people without one -->
<ruby-avatar-group [people]="members" [total]="count" aria-label="Members">
  <ng-template rubyAvatarGroupItem let-person>
    @if (person.src) {
      <img rubyShapeClip [src]="person.src" alt="" />
    } @else {
      <ruby-icon [icon]="rubyUser" />
    }
  </ng-template>
  <ng-template rubyAvatarGroupMore let-rest>{{ rest > 99 ? '99+' : rest }}</ng-template>
</ruby-avatar-group>

<!-- In a row with a label -->
<div class="row">
  <span>Assigned</span>
  <ruby-avatar-group [people]="assignees" [size]="28" aria-label="Assignees" />
</div>
```

The custom faces need more imports: `RubyAvatarGroupItem` and `RubyAvatarGroupMore` from
`@reazndev/ruby-ui/avatar-group`, `RubyShapeClip` from `@reazndev/ruby-ui/shape-clip` (without it the
photo is not clipped), and `RubyIcon` and `rubyUser` from `@reazndev/ruby-ui/icons`. Declare
`protected readonly rubyUser = rubyUser;` in your component.

## Design advice

- Show a few faces and put the rest in `total`.
- Use sizes 24 to 32 in rows and 40 or more in headers. Keep one size per row.
- Names appear only in tooltips and on the fan. If people must read the names, list them.
- Give each person a unique `name`; the names are the tooltips and the list keys.

## Accessibility and motion

- The host is `role="group"` and the avatars are roving-focus items: the arrow keys move between them.
- Each avatar has a tooltip with the person's name; the "+n" avatar reads "n more".
- Avatars are pictures (`role="img"`) until the app listens to `(picked)`; then they are buttons with
  the same name. The same goes for the count and `(pickedMore)`.
- Keyboard focus fans the stack. A click's focus does not.
- The component sets no name for the group: give it an `aria-label`, such as "Assignees".
- Motion: the stack fans with ease-out, one avatar a beat after the other, and the tooltip glides
  between them. The [global speed](../terms.md#speed-and-instant) applies.

## Gotchas

- `total` below the number of people shows no count; the "+n" needs `total` above `people.length`.
- The group tracks people by `name`, so names must be unique.
- The fan never grows past its container: when there is no room for full gaps, the avatars part less.
- Without `src` a person shows initials; a name is required for those initials and the tooltip.
