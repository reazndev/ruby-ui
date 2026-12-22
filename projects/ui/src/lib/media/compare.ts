import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  effect,
  type ElementRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { NgpSlider, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';

import { cancelFrame } from '../foundations/dom';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySpring } from '../foundations/motion/spring';
import { isNonZero } from '../foundations/numeric';
import { edgeNotchShape } from '../foundations/shape/joins';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyIcon } from '../icons/icon';
import { rubyGripVertical } from '../icons/icons';
import { RubyShapeClip } from '../layout/shape-clip';
import { injectLabelOr } from '../services/labels';

/** The "before" media of `ruby-compare`. */
@Directive({ selector: '[rubyBefore]', host: { class: 'ruby-compare-img' } })
export class RubyBefore {}

/** The "after" media of `ruby-compare`. */
@Directive({ selector: '[rubyAfter]', host: { class: 'ruby-compare-img' } })
export class RubyAfter {}

/**
 * Drag the handle (or anywhere on the photo) to compare a before and an after image. The two
 * images are separate G2 tiles with a gap between them, each cut around the handle with an
 * inverted-corner notch, so the handle sits in a socket. Arrow keys, Home and End move the
 * handle. The ng-primitives slider handles grip drags, keys and ARIA.
 *
 *   <ruby-compare [(value)]="split" label="Colour grade">
 *     <img rubyBefore src="raw.jpg" alt="Before" />
 *     <img rubyAfter src="graded.jpg" alt="After" />
 *   </ruby-compare>
 */
@Component({
  selector: 'ruby-compare',
  imports: [
    NgpSlider,
    NgpSliderTrack,
    NgpSliderThumb,
    RubyShape,
    RubyShapeClip,
    RubyLayer,
    RubyInteractive,
    RubyIcon,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-compare',
    '[style.aspect-ratio]': 'ratio()',
    '[style.--pos]': 'shown()',
  },
  template: `
    <div
      #track
      class="ruby-compare-track"
      ngpSlider
      ngpSliderTrack
      [ngpSliderValue]="value()"
      (ngpSliderValueChange)="value.set($event)"
      (pointermove)="move($event)"
      (pointerup)="finish($event)"
      (pointercancel)="finish($event)"
      ngpSliderStep="1"
    >
      <div
        class="ruby-compare-layer ruby-compare-after"
        [rubyShape]="kind"
        [rubyShapeTarget]="grip"
        (pointerdown)="start($event)"
      >
        <div
          class="ruby-compare-media"
          rubyShapeClip
          ><ng-content select="[rubyAfter]"
        /></div>
      </div>
      <div
        class="ruby-compare-layer ruby-compare-before"
        [rubyShape]="kind"
        [rubyShapeTarget]="grip"
        (pointerdown)="start($event)"
      >
        <div
          class="ruby-compare-media"
          rubyShapeClip
          ><ng-content select="[rubyBefore]"
        /></div>
      </div>
      <span
        #grip
        class="ruby-compare-handle"
        ngpSliderThumb
        (ngpSliderThumbDragStart)="dragging = true"
        (ngpSliderThumbDragEnd)="dragging = false"
        rubyInteractive
        rubyShape
        rubyLayer="1"
        rubyPaint="control"
        [attr.aria-label]="label()"
      >
        <ruby-icon [icon]="gripIcon" />
      </span>
    </div>
  `,
  styleUrl: './compare.scss',
})
export class RubyCompare {
  /** Accessible name of the handle. */
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'compare');
  /** CSS aspect ratio of the frame. */
  readonly ratio = input<string | number>('3/2');
  /** How much of the before image shows, 0–100. */
  readonly value = model(50);

  protected readonly gripIcon = rubyGripVertical;
  protected readonly kind = edgeNotchShape;
  /** Where the split is drawn: it springs to `value`, except under a dragging pointer. */
  protected readonly shown = signal(this.value());
  /** Pointer state on the track: a drag follows the pointer, a click or a key glides. */
  protected dragging = false;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly grip = viewChild.required<ElementRef<HTMLElement>>('grip');
  private press?: PointerEvent;

  private readonly layers = viewChildren(RubyShape);
  private readonly motion = inject(RubyMotion);
  private readonly spring = new RubySpring(this.value());
  private frame = 0;
  /** When the last glide lands; a drag that starts before then joins it instead of cutting it off. */
  private landing = 0;

  constructor() {
    let first = true;
    effect(() => {
      const to = this.value();
      untracked(() => this.glide(to, first));
      first = false;
    });
    // The notch follows the handle, which moves without resizing.
    afterRenderEffect(() => {
      this.shown();
      this.layers().forEach((s) => s.redraw());
    });
    inject(DestroyRef).onDestroy(() => cancelFrame(this.frame));
  }

  // The primitive handles the grip. On the photos a touch can still turn into a page scroll.
  protected start(event: PointerEvent): void {
    event.stopPropagation();
    if (!event.isPrimary || event.button !== 0) {
      return;
    }
    this.press = event;
    this.track().nativeElement.setPointerCapture(event.pointerId);
    if (event.pointerType !== 'touch') {
      event.preventDefault();
      this.place(event);
    }
  }

  protected move(event: PointerEvent): void {
    if (event.pointerId !== this.press?.pointerId) {
      return;
    }
    if (!this.dragging && event.pointerType === 'touch') {
      const dx = Math.abs(event.clientX - this.press.clientX);
      const dy = Math.abs(event.clientY - this.press.clientY);
      if (Math.max(dx, dy) < 6) {
        return;
      }
      if (dy > dx) {
        this.press = undefined;
        return;
      }
    }
    this.dragging = true;
    this.place(event);
  }

  protected finish(event: PointerEvent): void {
    if (event.pointerId !== this.press?.pointerId) {
      return;
    }
    if (event.type === 'pointerup') {
      this.place(event);
    }
    this.dragging = false;
    this.press = undefined;
  }

  private place(event: PointerEvent): void {
    const rect = this.track().nativeElement.getBoundingClientRect();
    if (!isNonZero(rect.width)) {
      return;
    }
    this.grip().nativeElement.focus({ preventScroll: true });
    this.value.set(
      Math.max(0, Math.min(100, Math.round((100 * (event.clientX - rect.left)) / rect.width))),
    );
  }

  /**
   * Springs the drawn split to `to` (or jumps there), keeping its speed when retargeted mid-glide.
   * A drag follows the pointer exactly, once the glide its press started has caught up with it.
   */
  private glide(to: number, jump: boolean): void {
    cancelFrame(this.frame);
    const now = performance.now();
    if (jump || !this.dragging) {
      this.landing = now + (jump ? 0 : this.motion.ms(RUBY_DURATION.move));
    }
    this.spring.to(to, Math.max(0, this.landing - now), now);
    const step = (t: number) => {
      this.shown.set(this.spring.at(t));
      if (!this.spring.settled(t)) {
        this.frame = requestAnimationFrame(step);
      }
    };
    step(now);
  }
}

export const RubyCompareImports = [RubyCompare, RubyBefore, RubyAfter] as const;
