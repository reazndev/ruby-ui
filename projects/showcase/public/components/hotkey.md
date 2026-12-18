---
name: Hotkey
group: Foundations
classes: [RubyHotkey, RubyHotkeyScope]
selectors: [[rubyHotkey], [rubyHotkeyScope]]
showcase: /command-menu
summary: App-wide keyboard shortcuts with scopes, so an open command menu or dialog takes its keys before the page does
layer: none
related: [kbd, command-menu, button, menu]
---

# Hotkey

## Example structure

```text
div
  span
  div
    ruby-kbd
```

App-wide keyboard shortcuts with scopes. An open overlay pushes its own scope, so its keys win over
the page's while it is open.

## Use it when / not when

- Use it for app-level keys: open search (`mod+k`), save (`mod+s`), send (`mod+enter`), or keys that
  work only while an overlay is open.
- A visible button or menu item that should also answer its key: `rubyHotkey` on the button. It clicks
  the host, so there is one handler.
- Showing the key: [kbd](kbd.md).
- A full command palette with its own shortcut and actions: [command-menu](command-menu.md).
- Arrow keys inside one list or grid: that component's own keyboard handling, not hotkeys.

## Quick start

```ts
import { inject, signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import { RubyHotkeyImports, RubyHotkeys, injectHotkey } from '@reazndev/ruby-ui/patterns';
// imports: [RubyHotkeyImports, RubyButtonImports]
// Add RubyKbd to imports for the shortcut list below.
readonly searchOpen = signal(false);

constructor() {
  injectHotkey('mod+k', () => this.searchOpen.set(true));
}
```

```html
<button rubyButton variant="primary" rubyHotkey="mod+enter">Send</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyHotkey]` as rubyHotkey (RubyHotkey) | `rubyHotkey: string = required`<br>`rubyHotkeyIn: string = RUBY_GLOBAL_SCOPE` |
| `[rubyHotkeyScope]` (RubyHotkeyScope) | `rubyHotkeyScope: string = required`<br>`rubyHotkeyScopeModal: boolean = true` |
<!-- api:end -->

## Options

| Option | Default | What it does |
|---|---|---|
| `scope` (`bind` and `injectHotkey`) | `global` | The scope the binding lives in. It fires only while that scope is reachable |
| `inInputs` | `true` for `mod`, `ctrl`, `alt` and `esc`; `false` for plain keys | Whether it fires while typing in a field |
| `label` | none | The name shown in shortcut lists |
| `rubyHotkeyIn` (on `rubyHotkey`) | `global` | The scope the element's shortcut belongs to |
| `rubyHotkeyScopeModal` (on `rubyHotkeyScope`) | `true` | Whether the scope hides the scopes below it |

`RubyHotkeys` (inject it) also offers `bind()`, which returns the function that unbinds, `enter()`, which
pushes a scope, `active()`, the bindings that can fire now, and `text('mod+k')`, which returns `⌘K`
on Apple and `Ctrl+K` elsewhere.

## Patterns

```ts
// Unbind by hand when the binding is not tied to the component's lifetime
protected readonly hotkeys = inject(RubyHotkeys);
private off = this.hotkeys.bind('mod+shift+c', () => this.copyLink(), { label: 'Copy link' });
```

```html
<!-- An overlay owns its keys while it is open -->
<div class="panel" rubyHotkeyScope="rename">
  <input (keydown.enter)="save()" />
</div>

<!-- Shortcut list from the bindings that can fire right now -->
@for (b of hotkeys.active(); track b.shortcut) {
  <div class="key"><ruby-kbd [keys]="b.shortcut" />{{ b.label }}</div>
}
```

## Design advice

- Write `mod`, not Ctrl or Cmd. It maps to ⌘ on Apple and Ctrl elsewhere.
- Give every global shortcut a `label`, so shortcut lists can show it.
- Use `mod` combinations for global actions. Plain letters belong in a scope (an overlay or a list)
  so they never hijack typing.
- Every action must also work from the visible control. The key is a shortcut, not the only way.

## Accessibility and motion

- Dialogs and alert dialogs suspend page shortcuts until they close. To bind shortcuts inside a dialog, give it a `rubyHotkeyScope` and use that name with `rubyHotkeyIn`.
- `rubyHotkey` sets `aria-keyshortcuts` on the element, so assistive technology can announce the key.
- No motion of its own. Overlays it opens animate under their own rules.

## Gotchas

- A handler that calls `preventDefault()` first wins over every binding, so a focused component's own
  keys come first.
- A modal scope hides every scope below it, including global. While a dialog or the command menu is
  open, page shortcuts stop working.
- Plain keys (`g`, `?`) skip text fields. `mod`, `ctrl`, `alt` and `esc` fire in fields unless you pass
  `inInputs: false`.
- `rubyHotkey` does nothing when the host is `:disabled`.
- `bind()` returns an unbind function you must call yourself. `injectHotkey()` unbinds with the
  component's lifetime.
- There is no page of its own. The command menu page shows it in use.

## Complete example

```ts
import { Component, inject } from '@angular/core';
import { RubyKbd } from '@reazndev/ruby-ui/fields';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { RubyHotkeys, injectHotkey } from '@reazndev/ruby-ui/patterns';

@Component({
  selector: 'app-example',
  imports: [RubyKbd],
  templateUrl: './example.html',
})
export class Example {
  protected readonly hotkeys = inject(RubyHotkeys);
  private readonly toaster = inject(RubyToaster);
  constructor() {
    // The same shortcut the menu shows works on the page too.
    injectHotkey('mod+shift+o', () => this.toaster.show('New issue'), { label: 'New issue' });
  }
}
```

```html
<div class="keys">
  <span class="scope">{{ hotkeys.scope() }}</span>
  @for (b of hotkeys.active(); track b.shortcut + b.scope) {
    <div class="key"><ruby-kbd [keys]="b.shortcut" />{{ b.label }}</div>
  }
</div>
```
