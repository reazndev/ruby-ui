import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  Injectable,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';

import {
  eventKeyName,
  isApplePlatform,
  shortcutKeys,
  shortcutLabels,
  shortcutSpoken,
} from './shortcut';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { listen } from '../foundations/dom';
import { RubyControlShape } from '../foundations/shape/control-shape';
import { RubyLayer } from '../foundations/shape/layer';
import { rubyDelete, RubyIcon, type RubyIconData } from '../icons';

/**
 * A keyboard shortcut hint: one quiet keycap per key. `mod` shows ⌘ on Apple platforms and Ctrl
 * elsewhere. Each key pushes in while the user holds it, so the hint answers the keyboard.
 *
 *   <ruby-kbd keys="mod+k" />
 *   <ruby-kbd keys="mod+k" platform="apple" />          always ⌘
 */
/** Keys whose font glyph reads poorly; they draw from the icon set instead. */
const KEY_ICONS: Record<string, RubyIconData> = { backspace: rubyDelete };

@Injectable({ providedIn: 'root' })
class HeldKeys {
  readonly held = signal<readonly string[]>([]);

  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      listen<KeyboardEvent>(document, 'keydown', (event) => this.press(event, true), {
        destroyRef,
      });
      listen<KeyboardEvent>(document, 'keyup', (event) => this.press(event, false), { destroyRef });
      if (document.defaultView) {
        listen(document.defaultView, 'blur', () => this.held.set([]), { destroyRef });
      }
    });
  }

  private press(event: KeyboardEvent, down: boolean): void {
    const name = eventKeyName(event);
    if (name === null || name === '' || this.held().includes(name) === down) {
      return;
    }
    this.held.update((held) => (down ? [...held, name] : held.filter((key) => key !== name)));
  }
}

@Component({
  selector: 'ruby-kbd',
  imports: [RubyControlShape, RubyLayer, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-kbd',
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
        [attr.data-press]="held().includes(key.name) ? '' : null"
      >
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
  readonly platform = input<'auto' | 'apple' | 'other'>(
    injectRubyDefaults('kbd').platform ?? 'auto',
  );

  private readonly apple = computed(() =>
    this.platform() === 'auto' ? isApplePlatform() : this.platform() === 'apple',
  );
  protected readonly keys = computed(() => {
    const labels = shortcutLabels(this.shortcut(), this.apple());
    return shortcutKeys(this.shortcut()).map((name, i) => ({
      name,
      label: labels[i],
      icon: KEY_ICONS[name],
    }));
  });
  /** Keys of this shortcut the user is holding right now. */
  private readonly pressed = inject(HeldKeys).held;
  protected readonly held = computed(
    () =>
      this.keys()
        .filter((key) => this.pressed().includes(key.name))
        .map((key) => key.name),
    { equal: (a, b) => a.length === b.length && a.every((key, i) => key === b[i]) },
  );
  protected readonly spoken = computed(() => shortcutSpoken(this.shortcut(), this.apple()));
}
