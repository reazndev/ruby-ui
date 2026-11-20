import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { RuIconButton } from '../actions';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, RuIconData, ruX } from '../icons';
import { RU_STATUS_ICON, RuStatus } from './status';

/**
 * A message across the top of a page or panel: a +1 card with the status in a small disc.
 * Dismissing collapses its height, so the content below moves up instead of jumping. `open` is two-way; setting it back to true opens it again.
 *
 *   <ru-banner status="warning" dismissible>
 *     Billing fails in 3 days.
 *     <button ruButton size="sm" ruBannerAction>Update card</button>
 *   </ru-banner>
 */
@Component({
  selector: 'ru-banner',
  imports: [RuIcon, RuIconButton, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bar" ruShape ruLayer="1">
      <span class="icon"><ru-icon [icon]="shownIcon()" /></span>
      <div class="text"><ng-content /></div>
      <span class="action"><ng-content select="[ruBannerAction]" /></span>
      @if (dismissible()) {
        <button ruIconButton round size="sm" class="close" [icon]="closeIcon" aria-label="Dismiss" (click)="open.set(false)"></button>
      }
    </div>
  `,
  styleUrl: './banner.scss',
  host: {
    '[attr.role]': 'status() === "danger" ? "alert" : "status"',
    '[attr.data-status]': 'status()',
  },
})
export class RuBanner {
  readonly status = input<RuStatus>('info');
  /** Replaces the status icon. */
  readonly icon = input<RuIconData>();
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly open = model(true);

  protected readonly shownIcon = computed(() => this.icon() ?? RU_STATUS_ICON[this.status()]);
  protected readonly closeIcon = ruX;

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private anim?: Animation;
  private shown = true;

  constructor() {
    effect(() => {
      const open = this.open();
      untracked(() => this.toggle(open));
    });
  }

  /** Collapses or expands the height (and the outer margin) with the content fading along. */
  private toggle(open: boolean): void {
    if (open === this.shown) return;
    this.shown = open;
    // Mid-way through a previous toggle: start from where it is now.
    const frame = (cs: CSSStyleDeclaration, height: string, opacity: string) => ({
      height,
      marginTop: cs.marginTop,
      marginBottom: cs.marginBottom,
      opacity,
    });
    const live = getComputedStyle(this.host);
    const start = this.anim ? frame(live, live.height, live.opacity) : null;
    this.anim?.cancel();
    this.host.hidden = false;
    const full = frame(getComputedStyle(this.host), `${this.host.offsetHeight}px`, '1');
    const gone = { height: '0px', marginTop: '0px', marginBottom: '0px', opacity: '0' };
    const duration = this.motion.ms(RU_DURATION.move);
    if (!duration) {
      this.host.hidden = !open;
      return;
    }
    this.host.style.overflow = 'clip';
    this.anim = this.host.animate(open ? [start ?? gone, full] : [start ?? full, gone], { duration, easing: RU_EASE.out });
    this.anim.onfinish = () => {
      this.host.hidden = !open;
      this.host.style.overflow = '';
      this.anim = undefined;
    };
  }
}
