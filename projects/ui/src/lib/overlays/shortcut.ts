import { keyOf } from '../foundations/dom';
import { nonEmpty } from '../foundations/text';
/*
 * Keyboard shortcuts written as `mod+k`, `shift+enter`, `esc`. `mod` is ⌘ on Apple platforms and
 * Ctrl elsewhere. Framework-free; shared by the Kbd chip and the search field.
 */

interface KeyName {
  /** Symbol on Apple platforms. */
  mac: string;
  /** Label elsewhere. */
  other: string;
  /** Spoken name for screen readers. */
  spoken: string;
}

const KEYS: Partial<Record<string, KeyName>> = {
  mod: { mac: '⌘', other: 'Ctrl', spoken: 'Command' },
  ctrl: { mac: '⌃', other: 'Ctrl', spoken: 'Control' },
  alt: { mac: '⌥', other: 'Alt', spoken: 'Option' },
  shift: { mac: '⇧', other: 'Shift', spoken: 'Shift' },
  enter: { mac: '↵', other: 'Enter', spoken: 'Enter' },
  esc: { mac: 'Esc', other: 'Esc', spoken: 'Escape' },
  tab: { mac: '⇥', other: 'Tab', spoken: 'Tab' },
  backspace: { mac: '⌫', other: '⌫', spoken: 'Backspace' },
  up: { mac: '↑', other: '↑', spoken: 'Up' },
  down: { mac: '↓', other: '↓', spoken: 'Down' },
  left: { mac: '←', other: '←', spoken: 'Left' },
  right: { mac: '→', other: '→', spoken: 'Right' },
  space: { mac: 'Space', other: 'Space', spoken: 'Space' },
};

/** `event.key` values for the named keys, for matching. */
const EVENT_KEYS: Partial<Record<string, string>> = {
  enter: 'enter',
  esc: 'escape',
  tab: 'tab',
  backspace: 'backspace',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  space: ' ',
};

const MODIFIERS = ['mod', 'ctrl', 'alt', 'shift'];

/** True on macOS and iOS, where `mod` means ⌘. */
export function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /mac|iphone|ipad|ipod/i.test(
    nonEmpty(nav.userAgentData?.platform) ?? nonEmpty(nav.platform) ?? nav.userAgent,
  );
}

/** Splits `mod+shift+k` into its keys, lower case. */
export function shortcutKeys(shortcut: string): string[] {
  return shortcut
    .toLowerCase()
    .split('+')
    .map((k) => k.trim())
    .filter(Boolean);
}

/** What each key shows on this platform: `mod+k` → ['⌘', 'K'] or ['Ctrl', 'K']. */
export function shortcutLabels(shortcut: string, apple = isApplePlatform()): string[] {
  return shortcutKeys(shortcut).map((k) => {
    if (KEYS[k]) {
      if (apple) {
        return KEYS[k].mac;
      }
      return KEYS[k].other;
    }
    return k.toUpperCase();
  });
}

/** The shortcut spoken in words: `mod+k` → "Command K". */
export function shortcutSpoken(shortcut: string, apple = isApplePlatform()): string {
  return shortcutKeys(shortcut)
    .map((k) => (k === 'mod' && !apple ? 'Control' : (KEYS[k]?.spoken ?? k.toUpperCase())))
    .join(' ');
}

/** The shortcut key a keyboard event is about (`Meta` → `mod` on Apple), or null. */
export function eventKeyName(event: KeyboardEvent, apple = isApplePlatform()): string | null {
  const key = keyOf(event);
  if (key === '') {
    return null;
  }
  if (key === 'Meta') {
    return apple ? 'mod' : null;
  }
  if (key === 'Control') {
    return apple ? 'ctrl' : 'mod';
  }
  if (key === 'Alt') {
    return 'alt';
  }
  if (key === 'Shift') {
    return 'shift';
  }
  const lower = key.toLowerCase();
  return Object.keys(EVENT_KEYS).find((k) => EVENT_KEYS[k] === lower) ?? lower;
}

/** Whether a keydown is exactly this shortcut (modifiers included). */
export function matchesShortcut(
  event: KeyboardEvent,
  shortcut: string,
  apple = isApplePlatform(),
): boolean {
  const keys = shortcutKeys(shortcut);
  const key = keys.find((k) => !MODIFIERS.includes(k));
  if (key === undefined || key === '' || keyOf(event).toLowerCase() !== (EVENT_KEYS[key] ?? key)) {
    return false;
  }
  const wants = (m: string) => keys.includes(m);
  const meta = wants('mod') && apple;
  const ctrl = wants('ctrl') || (wants('mod') && !apple);
  return (
    event.metaKey === meta &&
    event.ctrlKey === ctrl &&
    event.altKey === wants('alt') &&
    event.shiftKey === wants('shift')
  );
}
