import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RuButton } from '../../actions/button';
import { motionBlur } from '../../foundations/motion/effects';
import { RU_DURATION, RuMotion } from '../../foundations/motion/motion';
import { RuLayer } from '../../foundations/shape/layer';
import { RuShape } from '../../foundations/shape/shape';
import { RuAnnouncer } from '../../services/announcer';
import { RuHotkeys } from '../hotkeys';

/**
 * - `pill`: a +2 pill that floats at the bottom centre: the note, Discard and Save.
 * - `bar`: a +2 bar across the bottom of the container, the note on the left and the actions on
 *   the right (a contextual save bar).
 */
export type RuSaveBarLook = 'pill' | 'bar';

/** How long a first Escape waits for the second one. */
const ARM_MS = 4000;

/**
 * Save or discard pending changes. Put it after the form: it rises from the bottom while `dirty` is
 * true and sticks to the bottom of the scroll container, floating over long content. While it
 * shows, ⌘S / Ctrl+S saves and Escape discards. With `confirmDiscard` (the default) the first
 * Escape only asks, and a second one within a few seconds discards.
 *
 *   <ru-save-bar [dirty]="dirty()" [saving]="saving()" (save)="save()" (discard)="discard()" />
 */
@Component({
  selector: 'ru-save-bar',
  imports: [RuButton, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './save-bar.scss',
  host: { class: 'ru-save-bar', '[attr.data-look]': 'look()' },
  template: `
    @if (dirty()) {
      <div #body class="ru-save-bar-body" ruShape ruLayer="2" role="region" aria-label="Unsaved changes" animate.enter="ru-save-bar-in" animate.leave="ru-save-bar-out">
        <span class="ru-save-bar-note" [attr.data-armed]="armed() ? '' : null">{{ armed() ? 'Discard changes?' : note() }}</span>
        <button ruButton [variant]="armed() ? 'danger' : 'ghost'" [disabled]="saving()" (click)="discardNow()">Discard</button>
        <button ruButton variant="primary" [loading]="saving()" (click)="save.emit()">Save</button>
      </div>
    }
  `,
})
export class RuSaveBar {
  readonly dirty = input(false, { transform: booleanAttribute });
  readonly saving = input(false, { transform: booleanAttribute });
  readonly look = input<RuSaveBarLook>('pill');
  readonly note = input('Unsaved changes');
  /** The first Escape asks before discarding. */
  readonly confirmDiscard = input(true, { transform: booleanAttribute });
  readonly save = output<void>();
  readonly discard = output<void>();

  protected readonly armed = signal(false);
  private readonly body = viewChild<ElementRef<HTMLElement>>('body');
  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(RuAnnouncer);
  private readonly injector = inject(Injector);
  private disarm: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const hotkeys = inject(RuHotkeys);
    effect((onCleanup) => {
      if (!this.dirty()) return;
      untracked(() => this.announcer.polite(this.note()));
      afterNextRender(
        () => {
          const el = this.body()?.nativeElement;
          if (el) motionBlur(el, this.motion.ms(RU_DURATION.enter), 3, 'y');
        },
        { injector: this.injector },
      );
      const offSave = hotkeys.bind('mod+s', () => this.saving() || this.save.emit(), { label: 'Save changes' });
      const offDiscard = hotkeys.bind('esc', () => this.escape(), { label: 'Discard changes' });
      onCleanup(() => {
        offSave();
        offDiscard();
        this.setArmed(false);
      });
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.disarm));
  }

  protected discardNow(): void {
    this.setArmed(false);
    this.discard.emit();
  }

  private escape(): void {
    if (this.saving()) return;
    if (!this.confirmDiscard() || this.armed()) {
      this.discardNow();
      return;
    }
    this.setArmed(true);
    this.announcer.polite('Discard changes? Press Escape again.');
  }

  private setArmed(armed: boolean): void {
    clearTimeout(this.disarm);
    this.armed.set(armed);
    if (armed) this.disarm = setTimeout(() => this.armed.set(false), ARM_MS);
  }
}
