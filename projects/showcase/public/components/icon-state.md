---
name: Icon state
group: Foundations
classes: [RubyIconState]
selectors: [ruby-icon-state]
showcase: /icons
summary: An icon that shows what its action is doing (busy, done, error) and runs one-off reactions like a bell ring or a send fly
layer: none
related: [icon, copy-button, icon-button, toast-card]
---

# Icon state

## Example structure

```text
div rubyHoverZone
  button rubyInteractive
    ruby-icon-state
  button rubyInteractive
    ruby-icon-state
```

An icon that shows what its action is doing: `busy` spins, `done` pops to a check, `error` tilts
an X. `play()` runs a one-off reaction on demand.

## Use it when / not when

- Use it on a button or toast whose action has a result: save (busy, then done), copy (done),
  send (fly), notify (ring).
- A glyph that never changes: [icon](icon.md).
- A copy button with its own label swap: [copy-button](copy-button.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyIconState, rubyBell, rubyCopy } from '@reazndev/ruby-ui/icons';
// imports: [RubyIconState]

// In the component
protected readonly rubyCopy = rubyCopy;
protected readonly copied = signal(false);

async copy() {
  await navigator.clipboard.writeText(location.href);
  this.copied.set(true);
}
protected readonly rubyBell = rubyBell;
```

```html
<button type="button" class="icon" aria-label="Copy link" (click)="copy()">
  <ruby-icon-state [icon]="rubyCopy" [state]="copied() ? 'done' : 'idle'" />
</button>

<button type="button" aria-label="Notify" (click)="bell.play()">
  <ruby-icon-state #bell [icon]="rubyBell" />
</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-icon-state` | `icon: RubyIconData = required`<br>`state: 'idle' \| 'busy' \| 'done' \| 'error' = 'idle'`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'stagger'`<br>`reaction: 'spin' \| 'ring' \| 'pop' \| 'fly' \| 'shake' = –` |
<!-- api:end -->

## Options

| `state` | Shows | Movement |
|---|---|---|
| `idle` (default) | `icon` | None |
| `busy` | Loader circle, spinning a turn every 800 ms at speed 1 | Turns until the state ends, then lands upright |
| `done` | Check | Pops as the check lands |
| `error` | X | Shakes (-15°, +5°, -2°, rest) |

`play()` runs one reaction. Its default follows the icon name: bell rings, send flies, refresh-cw
and rotate-cw spin, anything else pops. The `reaction` input overrides that.

| `reaction` | Looks like | Use it for |
|---|---|---|
| `spin` | One full turn | Refresh, rotate |
| `ring` | Single tilt from the top | Bell, notifications |
| `pop` | Grow to full size | Confirmation, a count bump |
| `fly` | Out to the top right, back in from the bottom left | Send |
| `shake` | A single tilt | Rejected or failed |

## Patterns

```ts
import { rubyCheck } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly rubyCheck = rubyCheck;
```

```html
<!-- An async save: the state follows the request -->
<button type="button" class="icon" aria-label="Save" (click)="save()">
  <ruby-icon-state [icon]="rubyCheck"
    [state]="saving() ? 'busy' : failed() ? 'error' : saved() ? 'done' : 'idle'" />
</button>

<!-- A signal that is not a lasting state: play it when a message arrives -->
<ruby-icon-state #bell [icon]="rubyBell" reaction="ring" />
```

```ts
import { viewChild } from '@angular/core';

readonly bell = viewChild.required<RubyIconState>('bell');
notify() { this.bell().play(); }
```

## Design advice

- Use the state for a lasting condition, `play()` for a moment.
- Keep the icon that names the action (copy, save, send). Don't add a second label swap for the
  same event.
- Return to `idle` once the feedback has been seen. The component won't do it for you.
- Use `fly` only for send-like actions.

## Accessibility and motion

- The host is `aria-hidden`. The wrapping control needs an `aria-label` that names the action, not
  the state.
- Announce results that are not otherwise visible (a toast, or a live region).
- Motion follows the global speed. Reduced motion starts at Instant, where states change without
  any movement.

## Gotchas

- Leaving `busy` lands the spinner upright with an ease; don't reset the rotation yourself.
- An explicit `reaction` input replaces the icon-name default for `play()`. An argument to `play()`
  replaces both.
- Reactions need the Web Animations API. Without it the icon still changes state, with no motion.
- Only the glyph changes. Put the label outside it.

## Complete example

```ts
import {
  Component,
  computed,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RubyHoverZone, RubyInteractive } from '@reazndev/ruby-ui';
import {
  RubyIconState,
  rubyBell,
  rubyCopy,
  rubyHeart,
  type RubyIconStatus,
  rubyRefreshCw,
  rubySave,
  rubySend,
  rubyUpload,
  type RubyIconData,
} from '@reazndev/ruby-ui/icons';
import { ActivatedRoute } from '@angular/router';

let all: Promise<RubyIconData[]> | undefined;

function loadIcons(): Promise<RubyIconData[]> {
  return (all ??= fetch(new URL('icons.json', document.baseURI)).then((r) => r.json()));
}

const RUNS: ReadonlyArray<{ icon: RubyIconData; ends: RubyIconStatus; wait: number }> = [
  { icon: rubyCopy, ends: 'done', wait: 0 },
  { icon: rubyUpload, ends: 'done', wait: 1400 },
  { icon: rubySave, ends: 'error', wait: 1400 },
];

const REACTS = [rubySend, rubyRefreshCw, rubyBell, rubyHeart] as const;

const SETTLE_MS = 1600;

const PAGE = 300;

const inBoth = (i: RubyIconData) => !!(i.lucide && i.hugeicons);

@Component({
  selector: 'app-example',
  imports: [RubyHoverZone, RubyInteractive, RubyIconState],
  templateUrl: './example.html',
})
export class Example {
  protected readonly runs = RUNS;
  protected readonly reacts = REACTS;
  private readonly route = inject(ActivatedRoute);
  protected readonly states = signal<RubyIconStatus[]>(RUNS.map(() => 'idle'));
  protected readonly all = signal<readonly RubyIconData[]>([]);
  protected readonly query = signal('');
  protected readonly bothOnly = signal(false);
  protected readonly limit = signal(PAGE);
  protected readonly selected = signal<RubyIconData | undefined>(undefined);
  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    const both = this.bothOnly();
    return this.all().filter(
      (i) =>
        (!both || inBoth(i)) &&
        (q === '' ||
          i.name.includes(q) ||
          i.lucide?.ref.includes(q) === true ||
          i.hugeicons?.ref.includes(q) === true),
    );
  });
  private readonly more = viewChild<ElementRef<HTMLElement>>('more');
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  constructor() {
    loadIcons()
      .then((icons) => {
        this.all.set(icons);
        const name = this.route.snapshot.queryParamMap.get('icon');
        this.selected.set(
          icons.find((i) => i.name === name) ?? icons.find((i) => i.name === 'house'),
        );
      })
      .catch(reportError);

    // Adds a page of tiles whenever the end of the grid comes near the viewport.
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? undefined
        : new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting) && this.limit() < this.matches().length) {
                this.limit.update((n) => n + PAGE);
              }
            },
            { rootMargin: '600px' },
          );
    effect(() => {
      const el = this.more()?.nativeElement;
      observer?.disconnect();
      if (el) {
        observer?.observe(el);
      }
    });
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      this.timers.forEach(clearTimeout);
    });
  }
  protected start(i: number): void {
    if (this.states()[i] !== 'idle') {
      return;
    }
    const { ends, wait } = RUNS[i];
    const set = (state: RubyIconStatus) =>
      this.states.update((s) => s.map((v, j) => (j === i ? state : v)));
    if (wait !== 0) {
      set('busy');
    }
    this.later(() => {
      set(ends);
      this.later(() => set('idle'), SETTLE_MS);
    }, wait);
  }
  private later(run: () => void, ms: number): void {
    const id = setTimeout(() => {
      this.timers.delete(id);
      run();
    }, ms);
    this.timers.add(id);
  }
}
```

```html
<div
  class="row"
  rubyHoverZone=".demo"
>
  @for (run of runs; track $index; let i = $index) {
    <button
      class="demo"
      rubyInteractive
      [attr.aria-label]="run.icon.name + ', ' + states()[i]"
      (click)="start(i)"
    >
      <ruby-icon-state
        [icon]="run.icon"
        [state]="states()[i]"
      />
    </button>
  }
  @for (icon of reacts; track icon.name) {
    <button
      class="demo"
      rubyInteractive
      [attr.aria-label]="icon.name"
      (click)="glyph.play()"
    >
      <ruby-icon-state
        #glyph
        [icon]="icon"
      />
    </button>
  }
</div>
```
