import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  OnChanges,
  SimpleChanges,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { loadEffectStyles } from './styles';
import { playSwap, snapshotSwap } from './swap';

/**
 * Swaps the projected content when `key` changes: the old content leaves and the new one arrives
 * in `direction` (1 forward, -1 back, 0 cross-fade), and the slot's width follows. Use it for
 * button labels, icon swaps (copy → check) and panels.
 *
 *   <ru-content-swap [key]="copied()" [direction]="0">
 *     @if (copied()) { Copied } @else { Copy }
 *   </ru-content-swap>
 */
@Component({
  selector: 'ru-content-swap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span #body class="ru-swap-body"><ng-content /></span>`,
  host: { class: 'ru-content-swap', '[attr.data-axis]': 'axis()' },
})
export class RuContentSwap implements OnChanges {
  readonly key = input.required<unknown>();
  readonly direction = input(1);
  readonly axis = input<'x' | 'y'>('x');
  /** Travel distance as a CSS length. */
  readonly distance = input('12px');

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly motion = inject(RuMotion);

  constructor() {
    loadEffectStyles();
  }

  /** Runs before the projected content updates, so the old content can still be cloned. */
  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['key'] || changes['key'].firstChange || this.motion.instant()) return;
    const body = this.body().nativeElement;
    const snap = snapshotSwap(this.host, body);
    afterNextRender(
      {
        write: () => {
          const dir = Math.sign(this.direction());
          playSwap(this.host, body, snap, {
            dir,
            axis: this.axis(),
            distance: this.distance(),
            duration: this.motion.ms(dir ? RU_DURATION.move : RU_DURATION.enter),
            easing: dir ? RU_EASE.io : RU_EASE.out,
          });
        },
      },
      { injector: this.injector },
    );
  }
}
