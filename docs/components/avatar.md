---
name: Avatar
group: Data display
classes: [RubyAvatar]
selectors: [ruby-avatar]
showcase: /avatar
summary: A user picture or initials in a circle or square, with an optional status dot; reach for it to show who someone is
layer: none
related: [avatar-group, chip, badge, status-dot]
---

# Avatar

A user picture or initials on the ng-primitives avatar, drawn by the shape engine, with an optional
status dot cut into its edge.

## Use it when / not when

- Use it to show one person: a photo or initials, with a status dot where presence matters.
- Several people in a compact row: [avatar-group](avatar-group.md).
- A count in the same shape: pass `label`, such as `+4`. For a plain count, use [badge](badge.md).
- A thing that is not a person: [icon](icon.md) or [status-dot](status-dot.md).

## Quick start

```ts
import { RubyAvatar } from '@reazndev/ruby-ui/avatar';
// imports: [RubyAvatar]
```

```html
<ruby-avatar name="Tess Ruby" src="/tess.jpg" status="online" />
<ruby-avatar name="Deniz" shape="square" [size]="48" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-avatar` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`fallbackDelay: number = 0`<br>`(loadingStatus): NgpAvatarStatus`<br>`name: string = ''`<br>`src: string = –`<br>`label: string = –`<br>`size: number = 36`<br>`shape: 'circle' \| 'square' = 'circle'`<br>`status: 'online' \| 'away' \| 'busy' \| 'offline' \| null = null` |
<!-- api:end -->

## Options

Set `fallbackDelay` in milliseconds to delay initials while the image loads. Listen to `(loadingStatus)` for changes. The image accepts `referrerPolicy` and `crossOrigin`.

- `src`: photo URL. Without it, the avatar shows initials.
- `name`: source of the initials (first and last word), of the colour (picked by name, so a person
  keeps it), and of the accessible name.
- `label`: replaces the initials, such as `+4`. It also turns the background gray.
- Content: anything inside the element replaces the initials, such as an icon for a bot. A loaded
  photo still covers it. The name stays the accessible name, so keep the content visual.
- `size` (36): diameter or side in px.
- `shape`: `circle` (default) or `square`. A square with a status dot gets a corner notch.

| `status` | Dot | Meaning |
|---|---|---|
| `online` | Green | Available now |
| `away` | Amber | Away for a while |
| `busy` | Red | Unavailable, do not interrupt |
| `offline` | Gray | Not available |

Set an app-wide default with `provideRuby({ defaults: { avatar: { fallbackDelay: 300 } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

```html
<!-- Team list: photo or initials, status only where presence matters -->
@for (p of people; track p.name) {
  <ruby-avatar [name]="p.name" [src]="p.src" [status]="p.status" [size]="40" />
}

<!-- Square, for the same content in a dense layout -->
<ruby-avatar name="Deniz Wiker" shape="square" [size]="48" />

<!-- A count in the same shape -->
<ruby-avatar label="+4" />

<!-- An icon in place of initials -->
<ruby-avatar name="Build bot"><ruby-icon [icon]="rubyBot" /></ruby-avatar>
```

For the icon, import `RubyIcon` and `rubyBot` from `@reazndev/ruby-ui/icons`, and declare
`protected readonly rubyBot = rubyBot;` in your component.

## Design advice

- Give every avatar a `name`. Initials and colour come from it, and the name is what screen readers hear.
- Use sizes 24 to 40 in lists and 56 to 72 on profile headers.
- Use the status dot only where the status changes a decision, such as assigning or messaging.
- Keep one shape per list.
- Don't add your own ring or border; the cut around the status dot is drawn by the component.

## Accessibility and motion

- The avatar is `role="img"` with an `aria-label` built from the name and the status, such as
  "Tess Ruby, online". The dot itself is hidden from screen readers.
- The photo has an empty `alt`; the name carries the meaning.
- Without a `name` or `label` there is no accessible name.
- The avatar has no motion of its own. Inside a group, it fans out; see [avatar-group](avatar-group.md).

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-avatar-radius` | Corner radius of the square shape; circles stay round | 30% of the size |

Size is the `size` input. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `label` replaces the initials and makes the background gray. Use it for counts, not for people.
- The status is only in the accessible name; the dot is decorative, so colour alone never carries it.
- Two people with the same `name` get the same colour.
- The photo is clipped to the same outline as the initials, so the status cut shows what lies behind it.
