import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, signal } from '@angular/core';
import { RuLayer, RuShape } from '../foundations/shape';
import { eventKeyName, isApplePlatform, shortcutKeys, shortcutLabels, shortcutSpoken } from './shortcut';

/**
 * - `split`: one −1 chip per key (the sketch).
 * - `joined`: the whole shortcut in one −1 chip.
 * - `cap`: raised +1 keycaps that go down while the key is held.
 */
export type RuKbdVariant = 'split' | 'joined' | 'cap';

/**
 * A keyboard shortcut hint. `mod` shows ⌘ on Apple platforms and Ctrl elsewhere. Each key goes
 * down while the user holds it, so the hint answers the keyboard.
 *
 *   <ru-kbd keys="mod+k" />
 *   <ru-kbd keys="shift+enter" variant="cap" />
 *   <ru-kbd keys="mod+k" platform="apple" />          always ⌘
 */
@Component({
  selector: 'ru-kbd',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-kbd',
    '[attr.data-variant]': 'variant()',
    '(document:keydown)': 'press($event, true)',
    '(document:keyup)': 'press($event, false)',
    '(window:blur)': 'held.set([])',
  },
  template: `
    <span class="ru-kbd-spoken">{{ spoken() }}</span>
    @if (variant() === 'joined') {
      <kbd class="ru-kbd-key" ruShape ruLayer="-1" aria-hidden="true" [attr.data-press]="held().length ? '' : null">{{ joined() }}</kbd>
    } @else {
      @for (key of keys(); track $index) {
        <kbd
          class="ru-kbd-key"
          ruShape
          [ruLayer]="variant() === 'cap' ? 1 : -1"
          ruPaint="control"
          aria-hidden="true"
          [attr.data-press]="held().includes(key.name) ? '' : null"
          >{{ key.label }}</kbd
        >
      }
    }
  `,
  styleUrl: './kbd.scss',
})
export class RuKbd {
  /** The shortcut, e.g. `mod+k`, `shift+enter`, `esc`. */
  readonly shortcut = input.required<string>({ alias: 'keys' });
  readonly variant = input<RuKbdVariant>('split');
  /** Which symbols to show; `auto` detects the platform. */
  readonly platform = input<'auto' | 'apple' | 'other'>('auto');

  private readonly apple = computed(() => (this.platform() === 'auto' ? isApplePlatform() : this.platform() === 'apple'));
  protected readonly keys = computed(() => {
    const labels = shortcutLabels(this.shortcut(), this.apple());
    return shortcutKeys(this.shortcut()).map((name, i) => ({ name, label: labels[i] }));
  });
  /** Keys of this shortcut the user is holding right now. */
  protected readonly held = signal<string[]>([]);
  protected readonly joined = computed(() => this.keys().map((k) => k.label).join(this.apple() ? '' : ' '));
  protected readonly spoken = computed(() => shortcutSpoken(this.shortcut(), this.apple()));

  protected press(event: KeyboardEvent, down: boolean): void {
    const name = eventKeyName(event, isApplePlatform());
    if (!name || !this.keys().some((k) => k.name === name)) return;
    this.held.update((held) => (down ? (held.includes(name) ? held : [...held, name]) : held.filter((k) => k !== name)));
  }
}
