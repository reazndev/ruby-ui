import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { NgpButton } from 'ng-primitives/button';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { RuIconData } from '../icons/format';
import { ruHeart } from '../icons/icons';

/** The pop of a heart that turns on: squash, overshoot, settle. Scaled by the global speed. */
const POP: Keyframe[] = [
  { transform: 'scale(1)' },
  { transform: 'scale(0.72)', offset: 0.18 },
  { transform: 'scale(1.22)', offset: 0.5 },
  { transform: 'scale(0.95)', offset: 0.76 },
  { transform: 'scale(1)' },
];
const COMPACT = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/** A count as social apps write it: 940, 1.2K, 3.4M. */
export const ruCompactCount = (n: number): string => COMPACT.format(n);

/**
 * A toggle for liking or saving: a ghost button whose icon fills when on, with a pop and a small
 * burst. With `count` it shows the number beside the icon; the number rolls when it changes.
 *
 *   <button ruLike [(liked)]="liked" [(count)]="likes"></button>          heart, ruby when on
 *   <button ruLike [icon]="ruBookmark" tone="neutral" label="Save" [(liked)]="saved"></button>
 *
 * Toggling also moves `count` by one, so bind both to keep them in step.
 */
@Component({
  selector: 'button[ruLike]',
  imports: [RuIcon, RuSlidingNumber],
  template: `
    <span class="ru-like-icon">
      <ru-icon #glyph [icon]="icon()" />
      <span class="ru-like-burst" aria-hidden="true">
        @for (i of burst; track i) {
          <i [style.--a]="i * 60 + 'deg'"></i>
        }
      </span>
    </span>
    @if (count() !== null) {
      <span class="ru-like-count">
        @if (compact()) {
          {{ compactCount(count()!) }}
        } @else {
          <ru-sliding-number [value]="count()!" [announce]="false" />
        }
      </span>
    }
  `,
  hostDirectives: [{ directive: NgpButton, inputs: ['disabled'] }, RuShape],
  host: {
    class: 'ru-like ru-interactive',
    type: 'button',
    '[attr.data-size]': 'size()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-liked]': 'liked() ? "" : null',
    '[attr.data-count]': 'count() !== null ? "" : null',
    '[attr.aria-pressed]': 'liked()',
    '[attr.aria-label]': 'ariaLabel()',
    '(click)': 'toggle()',
  },
  styleUrl: './like.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuLike {
  readonly liked = model(false);
  /** The count next to the icon; `null` shows the icon alone. */
  readonly count = model<number | null>(null);
  readonly icon = input<RuIconData>(ruHeart);
  /** The accessible name; the pressed state is announced with it. */
  readonly label = input('Like');
  /** `accent`: ruby when on (likes). `neutral`: the text color (saves, bookmarks). */
  readonly tone = input<'accent' | 'neutral'>('accent');
  readonly size = input<'sm' | 'md'>('md');
  /** Shows 1.2K instead of a rolling 1,204. */
  readonly compact = input(false, { transform: booleanAttribute });

  protected readonly burst = [0, 1, 2, 3, 4, 5];
  protected readonly compactCount = ruCompactCount;
  protected readonly ariaLabel = computed(() => {
    const n = this.count();
    return n === null ? this.label() : `${this.label()}, ${n.toLocaleString('en')}`;
  });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly glyph = viewChild.required('glyph', { read: ElementRef<HTMLElement> });
  private readonly motion = inject(RuMotion);

  /** Turns it on or off, as a click does. */
  toggle(): void {
    const on = !this.liked();
    this.liked.set(on);
    const n = this.count();
    if (n !== null) this.count.set(Math.max(0, n + (on ? 1 : -1)));
    if (on) this.pop();
  }

  /** Plays the pop and burst without changing the state, e.g. after a double tap on a photo. */
  pop(): void {
    const ms = this.motion.ms(RU_DURATION.morph);
    if (!ms) return;
    this.glyph().nativeElement.animate(POP, { duration: ms, easing: 'linear' });
    this.host.removeAttribute('data-burst');
    void this.host.offsetWidth;
    this.host.setAttribute('data-burst', '');
    setTimeout(() => this.host.removeAttribute('data-burst'), ms);
  }
}

