import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, signal } from '@angular/core';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyControlShape } from '../foundations/shape/control-shape';
import { RubyIcon, RubyIconData, rubyDelete } from '../icons';
import { eventKeyName, isApplePlatform, shortcutKeys, shortcutLabels, shortcutSpoken } from './shortcut';

/**
 * A keyboard shortcut hint: one quiet keycap per key. `mod` shows ⌘ on Apple platforms and Ctrl
 * elsewhere. Each key pushes in while the user holds it, so the hint answers the keyboard.
 *
 *   <ruby-kbd keys="mod+k" />
 *   <ruby-kbd keys="mod+k" platform="apple" />          always ⌘
 */
/** Keys whose font glyph reads poorly; they draw from the icon set instead. */
const KEY_ICONS: Record<string, RubyIconData> = { backspace: rubyDelete };

@Component({
  selector: 'ruby-kbd',
  imports: [RubyControlShape, RubyLayer, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-kbd',
    '(document:keydown)': 'press($event, true)',
    '(document:keyup)': 'press($event, false)',
    '(window:blur)': 'held.set([])',
  },
  template: `
    <span class="ruby-kbd-spoken">{{ spoken() }}</span>
    @for (key of keys(); track $index) {
      <kbd
        class="ruby-kbd-key"
        rubyControlShape
        rubyLayer="1"
        rubyPaint="quiet"
        aria-hidden="true"
        [attr.data-press]="held().includes(key.name) ? '' : null">
        @if (key.icon; as icon) {
          <ruby-icon [icon]="icon" />
        } @else {
          <span class="ruby-kbd-label">{{ key.label }}</span>
        }
      </kbd>
    }
  `,
  styleUrl: './kbd.scss',
})
export class RubyKbd {
  /** The shortcut, e.g. `mod+k`, `shift+enter`, `esc`. */
  readonly shortcut = input.required<string>({ alias: 'keys' });
  /** Which symbols to show; `auto` detects the platform. */
  readonly platform = input<'auto' | 'apple' | 'other'>('auto');

  private readonly apple = computed(() => (this.platform() === 'auto' ? isApplePlatform() : this.platform() === 'apple'));
  protected readonly keys = computed(() => {
    const labels = shortcutLabels(this.shortcut(), this.apple());
    return shortcutKeys(this.shortcut()).map((name, i) => ({ name, label: labels[i], icon: KEY_ICONS[name] }));
  });
  /** Keys of this shortcut the user is holding right now. */
  protected readonly held = signal<string[]>([]);
  protected readonly spoken = computed(() => shortcutSpoken(this.shortcut(), this.apple()));

  protected press(event: KeyboardEvent, down: boolean): void {
    const name = eventKeyName(event, isApplePlatform());
    if (!name || !this.keys().some((k) => k.name === name)) return;
    this.held.update((held) => (down ? (held.includes(name) ? held : [...held, name]) : held.filter((k) => k !== name)));
  }
}
