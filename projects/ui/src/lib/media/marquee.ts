import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
  numberAttribute,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { onScreen } from '../effects/on-screen';

/**
 * - `strip`: items spaced wide on the ground, faded at both ends (a logo strip).
 * - `rail`: items packed close, for cards and photos.
 * - `tray`: items in a −1 well, faded inside it (a ticker).
 */
export type RuMarqueeLook = 'strip' | 'rail' | 'tray';

/**
 * A row of items that loops sideways. The items are copied as often as needed to fill the row;
 * the copies are hidden from screen readers and the keyboard. Pointing at it (or focusing inside)
 * eases it to a stop, and leaving eases it back up. On touch, a tap stops it and the next tap
 * starts it again (WCAG 2.2.2). At Instant it holds still, and off screen it pauses.
 *
 *   <ru-marquee speed="40"><span>Linear</span><span>Figma</span>…</ru-marquee>
 *   <ru-marquee look="rail" reverse>…</ru-marquee>      cards, travels right
 *
 * The gap and the fade are `--marquee-gap` and `--marquee-fade`; each look sets its own.
 */
@Component({
  selector: 'ru-marquee',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-marquee',
    '[attr.data-look]': 'look()',
    '(pointerenter)': '$event.pointerType === "mouse" && hold(true)',
    '(pointerleave)': 'hold(false)',
    '(pointerup)': '$event.pointerType !== "mouse" && toggleLatch()',
    '(focusin)': 'hold(true)',
    '(focusout)': 'hold(false)',
  },
  template: `
    @if (look() === 'tray') {
      <span class="ru-marquee-well" ruShape ruLayer="-1" aria-hidden="true"></span>
    }
    <div class="ru-marquee-viewport">
      <div #track class="ru-marquee-track">
        <div #group class="ru-marquee-group"><ng-content /></div>
      </div>
    </div>
  `,
  styleUrl: './marquee.scss',
})
export class RuMarquee {
  readonly look = input<RuMarqueeLook>('strip');
  /** Pixels per second at the default speed; the global speed scales it. */
  readonly speed = input(40, { transform: numberAttribute });
  /** Travel right instead of left. */
  readonly reverse = input(false, { transform: booleanAttribute });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly group = viewChild.required<ElementRef<HTMLElement>>('group');
  private readonly motion = inject(RuMotion);
  /** Off screen or in a hidden tab the loop pauses, so it never runs where nobody sees it. */
  private readonly visible = onScreen(this.host);
  private anim: Animation | null = null;
  private rate = 1;
  private raf = 0;
  private ready = false;
  /** Stopped by a tap; hover and focus leaving do not restart it. */
  private latched = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.ready = true;
      const observer = new ResizeObserver(() => this.build());
      observer.observe(this.host);
      observer.observe(this.group().nativeElement);
      // Copies are snapshots: take them again once images inside have loaded. A capturing
      // listener runs before the image marks itself loaded, so wait for that render first.
      const group = this.group().nativeElement;
      let pending: ReturnType<typeof setTimeout> | undefined;
      const reload = () => {
        clearTimeout(pending);
        pending = setTimeout(() => requestAnimationFrame(() => this.build()), 30);
      };
      group.addEventListener('load', reload, true);
      destroyRef.onDestroy(() => {
        clearTimeout(pending);
        group.removeEventListener('load', reload, true);
        observer.disconnect();
        cancelAnimationFrame(this.raf);
        this.anim?.cancel();
      });
    });
    effect(() => {
      const visible = this.visible();
      untracked(() => (visible ? this.anim?.play() : this.anim?.pause()));
    });
    effect(() => {
      this.motion.factor();
      this.speed();
      this.reverse();
      if (this.ready) this.build();
    });
  }

  /** A tap stops the loop until the next tap. */
  protected toggleLatch(): void {
    this.latched = !this.latched;
    this.hold(this.latched);
  }

  /** Eases the loop to a stop (`true`) or back to full speed. */
  hold(on: boolean): void {
    const anim = this.anim;
    if (!anim) return;
    cancelAnimationFrame(this.raf);
    const from = this.rate;
    const to = on || this.latched ? 0 : 1;
    const duration = this.motion.ms(RU_DURATION.enter * 1.5);
    const t0 = performance.now();
    const step = (now: number) => {
      const t = duration ? Math.min(1, (now - t0) / duration) : 1;
      // Ease out: quick to react, soft to settle.
      this.rate = from + (to - from) * (1 - (1 - t) ** 3);
      anim.updatePlaybackRate(Math.max(0.0001, this.rate));
      if (t < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  /** Copies the group to fill the row and restarts the loop for the current size and speed. */
  private build(): void {
    const track = this.track().nativeElement;
    const group = this.group().nativeElement;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const span = group.offsetWidth + gap;
    if (span <= gap) return;
    const copies = Math.ceil(this.host.offsetWidth / span) + 1;
    track.querySelectorAll(':scope > .ru-marquee-copy').forEach((c) => c.remove());
    Array.from({ length: copies }, () => {
      const copy = group.cloneNode(true) as HTMLElement;
      copy.classList.add('ru-marquee-copy');
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      return copy;
    }).forEach((copy) => track.append(copy));
    const progress = this.anim?.effect?.getComputedTiming().progress ?? 0;
    this.anim?.cancel();
    this.anim = null;
    const duration = (span / this.speed()) * 1000 * this.motion.factor();
    if (!duration) return;
    this.anim = track.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-span}px)` }], {
      duration,
      iterations: Infinity,
      direction: this.reverse() ? 'reverse' : 'normal',
    });
    this.anim.currentTime = (progress ?? 0) * duration;
    this.anim.updatePlaybackRate(Math.max(0.0001, this.rate));
    if (!untracked(this.visible)) this.anim.pause();
  }
}
