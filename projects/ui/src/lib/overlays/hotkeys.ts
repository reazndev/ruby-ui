import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injectable,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NgpOverlayRegistry } from 'ng-primitives/portal';

import { isApplePlatform, matchesShortcut, shortcutKeys, shortcutLabels } from './shortcut';

/** The scope every binding lives in unless it names another one. */
export const RUBY_GLOBAL_SCOPE = 'global';

export interface RubyHotkeyOptions {
  /** The scope the binding belongs to. It fires only while that scope is reachable. */
  scope?: string;
  /**
   * Fire while the user types in a text field. Defaults to true for shortcuts with mod, ctrl or alt
   * and for Escape, false for plain keys such as `g` or `?`.
   */
  inInputs?: boolean;
  /** What the shortcut does, for shortcut lists. */
  label?: string;
  /**
   * Turns the binding off while true. A signal or function is read on every key, so the binding
   * follows the app's state. A disabled binding lets the key through to the bindings below it.
   */
  disabled?: boolean | (() => boolean);
}

/** A registered shortcut, as shortcut lists and the command menu read it. */
export interface RubyHotkeyBinding {
  readonly shortcut: string;
  readonly scope: string;
  readonly label?: string;
}

interface Entry extends RubyHotkeyBinding {
  readonly id: number;
  /** The chords to press one after another; one step for a plain shortcut. */
  readonly steps: readonly string[];
  readonly inInputs: boolean;
  readonly disabled: () => boolean;
  readonly handler: (event: KeyboardEvent) => void;
}

interface Scope {
  readonly id: number;
  readonly name: string;
  /** A modal scope hides every scope below it. */
  readonly modal: boolean;
}

const MODIFIED = ['mod', 'ctrl', 'alt'];
const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock'];

/** `aria-keyshortcuts` names keys as `KeyboardEvent.key` does, where the shortcut name differs. */
const ARIA_KEYS: Partial<Record<string, string>> = {
  ctrl: 'Control',
  esc: 'Escape',
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};

/** How long a sequence such as `g o` waits for its next key. */
const SEQUENCE_MS = 1000;

/**
 * Splits `g o` into its steps, one chord each. Spaces around `+` belong to the chord, so
 * `mod + k` is still one step.
 */
function shortcutSteps(shortcut: string): string[] {
  return shortcut
    .trim()
    .replace(/\s*\+\s*/g, '+')
    .split(/\s+/)
    .filter(Boolean)
    .map((step) => shortcutKeys(step).join('+'));
}

/** Text fields where plain keys must type instead of trigger. */
function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  if (target.isContentEditable) {
    return true;
  }
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
    return true;
  }
  return (
    target instanceof HTMLInputElement &&
    !['checkbox', 'radio', 'button', 'submit', 'range', 'color'].includes(target.type)
  );
}

/**
 * App-wide keyboard shortcuts with scopes. Shortcuts are written as the Kbd chip takes them
 * (`mod+k`, `shift+enter`, `esc`), so one string drives both the binding and its label.
 *
 * Scopes form a stack. A key goes to the top scope first; a modal scope (the default for
 * overlays) stops it there, so an open command menu or dialog takes priority over the page.
 * The newest binding in a scope wins. Handlers that already called `preventDefault()` win over
 * every binding, so a focused component's own keys come first.
 *
 * A shortcut with spaces is a sequence, pressed one key after another: `g o` waits a second after
 * G for O. A complete shortcut wins over a longer sequence that starts the same way.
 *
 *   const hotkeys = inject(RubyHotkeys);
 *   const off = hotkeys.bind('mod+k', () => menu.show());
 *   const leave = hotkeys.enter('command-menu');      // while the overlay is open
 */
@Injectable({ providedIn: 'root' })
export class RubyHotkeys {
  /** True where `mod` is ⌘. */
  readonly apple = isApplePlatform();

  private readonly entries = signal<readonly Entry[]>([]);
  private readonly scopes = signal<readonly Scope[]>([
    { id: 0, name: RUBY_GLOBAL_SCOPE, modal: false },
  ]);
  private nextId = 1;
  /** Steps of a sequence pressed so far, such as `['g']` while `g o` waits for `o`. */
  private pending: readonly string[] = [];
  private pendingTimer: ReturnType<typeof setTimeout> | undefined;

  /** The top scope's name. */
  readonly scope = computed(() => this.scopes().at(-1)!.name);

  /** Scope names a key can reach right now, top first. */
  private readonly reachable = computed(() => {
    const names: string[] = [];
    for (const scope of [...this.scopes()].reverse()) {
      names.push(scope.name);
      if (scope.modal) {
        break;
      }
    }
    return names;
  });

  /** Bindings that can fire right now, top scope first, one per shortcut. For shortcut lists. */
  readonly active = computed<RubyHotkeyBinding[]>(() => {
    const entries = this.entries();
    const seen = new Set<string>();
    return this.reachable()
      .flatMap((name) => entries.filter((e) => e.scope === name).reverse())
      .filter((e) => !e.disabled())
      .filter((e) => {
        if (seen.has(e.shortcut)) {
          return false;
        }
        seen.add(e.shortcut);
        return true;
      })
      .map(({ shortcut, scope, label }) => ({ shortcut, scope, label }));
  });

  constructor() {
    const doc = inject(DOCUMENT);
    const overlays = inject(NgpOverlayRegistry);
    // At Instant the document capture listener can remove the popup before the key bubbles.
    const popupEscapes = new WeakSet<KeyboardEvent>();
    const capture = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') {
        return;
      }
      const popup = overlays.getTopmost();
      // A dismissal guard owns this Escape even when it refuses to close the popup.
      if (!popup || popup.dismissPolicy.escapeKey === false) {
        return;
      }
      if (
        popup.escapeKeyInsideOnly === true &&
        !popup.getElements().some((el) => e.composedPath().includes(el))
      ) {
        return;
      }
      popupEscapes.add(e);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!popupEscapes.has(e)) {
        this.dispatch(e);
      }
    };
    doc.defaultView?.addEventListener('keydown', capture, true);
    doc.addEventListener('keydown', onKey);
    inject(DestroyRef).onDestroy(() => {
      doc.defaultView?.removeEventListener('keydown', capture, true);
      doc.removeEventListener('keydown', onKey);
      this.resetSequence();
    });
  }

  /**
   * Binds one shortcut or several to a handler. Returns the function that unbinds it. A shortcut
   * with spaces is a sequence: `g o` fires on G, then O within a second.
   */
  bind(
    shortcut: string | readonly string[],
    handler: (event: KeyboardEvent) => void,
    options: RubyHotkeyOptions = {},
  ): () => void {
    const { disabled } = options;
    const isDisabled = typeof disabled === 'function' ? disabled : (): boolean => disabled === true;
    const added = (typeof shortcut === 'string' ? [shortcut] : shortcut).map((s): Entry => {
      const steps = shortcutSteps(s);
      return {
        id: this.nextId++,
        shortcut: s,
        steps,
        scope: options.scope ?? RUBY_GLOBAL_SCOPE,
        label: options.label,
        inInputs:
          options.inInputs ??
          steps.every(
            (step) => step === 'esc' || shortcutKeys(step).some((k) => MODIFIED.includes(k)),
          ),
        disabled: isDisabled,
        handler,
      };
    });
    this.entries.update((list) => [...list, ...added]);
    const ids = new Set(added.map((e) => e.id));
    return () => this.entries.update((list) => list.filter((e) => !ids.has(e.id)));
  }

  /** Pushes a scope on top. Returns the function that removes it again. */
  enter(name: string, options: { modal?: boolean } = {}): () => void {
    const scope: Scope = {
      id: this.nextId++,
      name,
      modal: options.modal ?? true,
    };
    this.scopes.update((list) => [...list, scope]);
    return () => this.scopes.update((list) => list.filter((s) => s !== scope));
  }

  /**
   * What each key shows on this platform: `mod+k` → ['⌘', 'K'] or ['Ctrl', 'K']. A sequence lists
   * the keys of every step: `g o` → ['G', 'O'].
   */
  labels(shortcut: string): string[] {
    return shortcutSteps(shortcut).flatMap((step) => shortcutLabels(step, this.apple));
  }

  /** The shortcut as one string: `⌘K` on Apple platforms, `Ctrl+K` elsewhere, `G O` for a sequence. */
  text(shortcut: string): string {
    return shortcutSteps(shortcut)
      .map((step) => shortcutLabels(step, this.apple).join(this.apple ? '' : '+'))
      .join(' ');
  }

  private dispatch(e: KeyboardEvent): void {
    // A modifier on its own is part of the next chord, so it must not break a sequence.
    if (e.defaultPrevented || e.isComposing || MODIFIER_KEYS.includes(e.key)) {
      return;
    }
    // A key that continues no pending sequence starts over, so `g x g o` still reaches `g o`.
    if (this.pending.length > 0 && this.press(e, this.pending)) {
      return;
    }
    this.resetSequence();
    this.press(e, []);
  }

  /** Looks for bindings that continue `done` with this key. Returns whether one took the key. */
  private press(e: KeyboardEvent, done: readonly string[]): boolean {
    const editing = isEditable(e.target);
    const entries = this.entries();
    const step = done.length;
    for (const name of this.reachable()) {
      const hits = entries
        .filter(
          (entry) =>
            entry.scope === name &&
            entry.steps.length > step &&
            (!editing || entry.inInputs) &&
            done.every((s, i) => entry.steps[i] === s) &&
            matchesShortcut(e, entry.steps[step], this.apple) &&
            !untracked(entry.disabled),
        )
        .reverse();
      if (hits.length === 0) {
        continue;
      }
      e.preventDefault();
      // A shortcut that is complete wins over a longer sequence that starts the same way.
      const hit = hits.find((entry) => entry.steps.length === step + 1);
      if (hit) {
        this.resetSequence();
        hit.handler(e);
      } else {
        this.waitFor([...done, hits[0].steps[step]]);
      }
      return true;
    }
    return false;
  }

  private waitFor(steps: readonly string[]): void {
    clearTimeout(this.pendingTimer);
    this.pending = steps;
    this.pendingTimer = setTimeout(() => this.resetSequence(), SEQUENCE_MS);
  }

  private resetSequence(): void {
    clearTimeout(this.pendingTimer);
    this.pending = [];
  }
}

/** Binds a shortcut for the lifetime of the calling component or service. */
export function injectHotkey(
  shortcut: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  options?: RubyHotkeyOptions,
): void {
  const off = inject(RubyHotkeys).bind(shortcut, handler, options);
  inject(DestroyRef).onDestroy(off);
}

/**
 * Clicks the host when its shortcut is pressed, so a button and its shortcut do the same thing.
 *
 *   <button rubyButton rubyHotkey="mod+enter">Send</button>
 */
@Directive({
  selector: '[rubyHotkey]',
  exportAs: 'rubyHotkey',
  host: { '[attr.aria-keyshortcuts]': 'aria()' },
})
export class RubyHotkey {
  readonly shortcut = input.required<string>({ alias: 'rubyHotkey' });
  readonly scope = input<string>(RUBY_GLOBAL_SCOPE, { alias: 'rubyHotkeyIn' });
  /** What the shortcut does, for shortcut lists. */
  readonly label = input<string | undefined>(undefined, {
    alias: 'rubyHotkeyLabel',
  });
  /** Turns the shortcut off and lets the key through to other bindings. */
  readonly disabled = input(false, {
    alias: 'rubyHotkeyDisabled',
    transform: booleanAttribute,
  });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly hotkeys = inject(RubyHotkeys);
  /**
   * `aria-keyshortcuts` wants modifier names, with Meta for ⌘. It has no way to say "then": spaces
   * in it separate alternatives, so a sequence gets none. A disabled shortcut is not advertised.
   */
  protected readonly aria = computed(() => {
    if (this.disabled() || shortcutSteps(this.shortcut()).length !== 1) {
      return null;
    }
    return shortcutKeys(this.shortcut())
      .map((k) => {
        if (k === 'mod') {
          if (this.hotkeys.apple) {
            return 'Meta';
          }
          return 'Control';
        }
        return ARIA_KEYS[k] ?? k[0].toUpperCase() + k.slice(1);
      })
      .join('+');
  });

  constructor() {
    effect((onCleanup) => {
      const off = this.hotkeys.bind(
        this.shortcut(),
        () => !this.host.matches(':disabled, [aria-disabled="true"]') && this.host.click(),
        { scope: this.scope(), label: this.label(), disabled: this.disabled },
      );
      onCleanup(off);
    });
  }
}

/**
 * Pushes a hotkey scope while the host is in the page. Put it on an overlay's panel so its keys
 * win over the page's. Modal by default; `rubyHotkeyScopeModal="false"` lets other keys fall through.
 *
 *   <div rubyDialog rubyHotkeyScope="rename">…</div>
 */
@Directive({ selector: '[rubyHotkeyScope]' })
export class RubyHotkeyScope {
  readonly name = input.required<string>({ alias: 'rubyHotkeyScope' });
  readonly modal = input(true, {
    alias: 'rubyHotkeyScopeModal',
    transform: booleanAttribute,
  });

  constructor() {
    const hotkeys = inject(RubyHotkeys);
    effect((onCleanup) => onCleanup(hotkeys.enter(this.name(), { modal: this.modal() })));
  }
}

export const RubyHotkeyImports = [RubyHotkey, RubyHotkeyScope] as const;
