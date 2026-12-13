import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ViewEncapsulation,
  afterRenderEffect,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { NgpSlider, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RUBY_BOUNCE, RubySpring } from '../foundations/motion/spring';
import { edgeNotchShape } from '../foundations/shape/joins';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyIcon } from '../icons/icon';
import { rubyGripVertical } from '../icons/icons';
import { RubyShapeClip } from '../signature/shape-clip/shape-clip';
import { injectRubyLabels } from '../services/labels';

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
 * handle; dragging, keys and ARIA come from ng-primitives' slider.
 *
 *   <ruby-compare [(value)]="split" label="Colour grade">
 *     <img rubyBefore src="raw.jpg" alt="Before" />
 *     <img rubyAfter src="graded.jpg" alt="After" />
 *   </ruby-compare>
 */
@Component({
  selector: 'ruby-compare',
  imports: [NgpSlider, NgpSliderTrack, NgpSliderThumb, RubyShape, RubyShapeClip, RubyLayer, RubyInteractive, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-compare',
    '[style.aspect-ratio]': 'ratio()',
    '[style.--pos]': 'shown()',
  },
  template: `
    <div
      class="ruby-compare-track"
      ngpSlider
      ngpSliderTrack
      [ngpSliderValue]="value()"
      (ngpSliderValueChange)="value.set($event)"
      (pointerdown)="pressed = true; dragging = false"
      (pointermove)="dragging = pressed"
      (pointerup)="pressed = dragging = false"
      (pointercancel)="pressed = dragging = false"
      ngpSliderStep="1"
    >
      <div class="ruby-compare-layer ruby-compare-after" [rubyShape]="kind" [rubyShapeTarget]="grip">
        <div class="ruby-compare-media" rubyShapeClip><ng-content select="[rubyAfter]" /></div>
      </div>
      <div class="ruby-compare-layer ruby-compare-before" [rubyShape]="kind" [rubyShapeTarget]="grip">
        <div class="ruby-compare-media" rubyShapeClip><ng-content select="[rubyBefore]" /></div>
      </div>
      <span
        #grip
        class="ruby-compare-handle"
        ngpSliderThumb
        rubyInteractive
        rubyShape
        rubyLayer="1"
        rubyPaint="control"
        [attr.aria-label]="label()">
        <ruby-icon [icon]="gripIcon" />
      </span>
    </div>
  `,
  styleUrl: './compare.scss',
})
export class RubyCompare {
  private readonly t = injectRubyLabels();
  /** Accessible name of the handle. */
  readonly label = input<string>(this.t.compare);
  /** CSS aspect ratio of the frame. */
  readonly ratio = input<string | number>('3/2');
  /** How much of the before image shows, 0–100. */
  readonly value = model(50);

  protected readonly gripIcon = rubyGripVertical;
  protected readonly kind = edgeNotchShape;
  /** Where the split is drawn: it springs to `value`, except under a dragging pointer. */
  protected readonly shown = signal(this.value());
  /** Pointer state on the track: a drag follows the pointer, a click or a key glides. */
  protected pressed = false;
  protected dragging = false;

  private readonly layers = viewChildren(RubyShape);
  private readonly motion = inject(RubyMotion);
  private readonly spring = new RubySpring(this.value(), RUBY_BOUNCE.calm);
  private frame = 0;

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
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** Springs the drawn split to `to` (or jumps there), keeping its speed when retargeted mid-glide. */
  private glide(to: number, jump: boolean): void {
    cancelAnimationFrame(this.frame);
    const now = performance.now();
    this.spring.to(to, jump || this.dragging ? 0 : this.motion.ms(RUBY_DURATION.move), now);
    const step = (t: number) => {
      this.shown.set(this.spring.at(t));
      if (!this.spring.settled(t)) this.frame = requestAnimationFrame(step);
    };
    step(now);
  }
}

export const RubyCompareImports = [RubyCompare, RubyBefore, RubyAfter] as const;
