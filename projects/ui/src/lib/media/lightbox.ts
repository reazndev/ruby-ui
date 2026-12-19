import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
  type WritableSignal,
} from '@angular/core';
import {
  injectDialogRef,
  NgpDialog,
  NgpDialogManager,
  NgpDialogOverlay,
} from 'ng-primitives/dialog';

import { roundedClip } from './kinds';
import { RubyIconButton } from '../actions/button';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySpring } from '../foundations/motion/spring';
import { isNonZero, nonZeroOr } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { nonEmpty } from '../foundations/text';
import { rubyChevronLeft, rubyChevronRight, rubyX } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

interface LightboxData {
  readonly items: readonly RubyLightbox[];
  readonly index: WritableSignal<number>;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Opens the image inside this element full screen. The photo morphs out of its thumbnail (FLIP),
 * its corners easing from the card radius to square, and morphs back into the thumbnail it belongs
 * to on close. Escape, a click beside the photo, the close button or a vertical swipe close it;
 * focus returns to the thumbnail. Inside `rubyLightboxGroup` the viewer pages through the group with
 * arrow keys, buttons or a sideways swipe.
 *
 *   <button rubyLightbox="full.jpg" aria-label="Open dunes"><ruby-image src="thumb.jpg" alt="Dunes" /></button>
 */
@Directive({
  selector: '[rubyLightbox]',
  exportAs: 'rubyLightbox',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.data-ruby-open]': 'open() ? "" : null',
    '(click)': 'show()',
  },
})
export class RubyLightbox {
  /** The full-size source; empty uses the thumbnail's. */
  readonly referrerPolicy = input<ReferrerPolicy>('', { alias: 'rubyLightboxReferrerPolicy' });
  readonly crossOrigin = input<'anonymous' | 'use-credentials' | undefined>(undefined, {
    alias: 'rubyLightboxCrossOrigin',
  });
  readonly src = input<string>('', { alias: 'rubyLightbox' });

  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly open = signal(false);
  private readonly group = inject(RubyLightboxGroup, { optional: true });
  private readonly manager = inject(NgpDialogManager);
  private readonly scroll = inject(ScrollStrategyOptions);
  private readonly vcr = inject(ViewContainerRef);

  /** The thumbnail image: a `ruby-image` photo, any img inside, or the host itself. */
  image(): HTMLImageElement | null {
    if (this.el instanceof HTMLImageElement) {
      return this.el;
    }
    return (
      this.el.querySelector<HTMLImageElement>('.ruby-image-photo') ?? this.el.querySelector('img')
    );
  }

  fullSrc(): string {
    return (
      nonEmpty(this.src()) ??
      nonEmpty(this.image()?.currentSrc) ??
      nonEmpty(this.image()?.src) ??
      ''
    );
  }

  show(): void {
    if (this.open()) {
      return;
    }
    const items = this.group?.items() ?? [this];
    const data: LightboxData = { items, index: signal(Math.max(0, items.indexOf(this))) };
    const ref = this.manager.open(RubyLightboxView, {
      data,
      viewContainerRef: this.vcr,
      triggerElement: this.el,
      scrollStrategy: this.scroll.block(),
      closeOnOutsideClick: false,
    });
    this.open.set(true);
    ref.afterClosed.subscribe(() => {
      this.open.set(false);
      // After paging, focus goes to the thumbnail the viewer closed on.
      const current = items[data.index()];
      if (current !== this) {
        setTimeout(() => current.el.focus());
      }
    });
  }
}

/** Groups `rubyLightbox` thumbnails so the viewer pages between them. */
@Directive({ selector: '[rubyLightboxGroup]' })
export class RubyLightboxGroup {
  readonly items = contentChildren(RubyLightbox, { descendants: true });
}

/** The full-screen viewer. Opened by `rubyLightbox`; not used directly. */
@Component({
  selector: 'ruby-lightbox-view',
  imports: [NgpDialog, RubyIconButton, RubySlidingNumber, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpDialogOverlay],
  host: { class: 'ruby-lightbox', 'data-theme': 'dark' },
  template: `
    <div
      #backdrop
      class="ruby-lightbox-backdrop"
    ></div>
    <!-- template-disable-next-line interactive-supports-focus -- the dialog holds focus; a stage click is the pointer version of Escape -->
    <div
      class="ruby-lightbox-stage"
      ngpDialog
      [attr.aria-label]="alt() || labels.image"
      (pointerdown)="onPointerDown($event)"
      (click)="onStageClick($event)"
      (keydown)="onKey($event)"
    >
      <img
        #img
        class="ruby-lightbox-img"
        [attr.referrerpolicy]="
          current().referrerPolicy() || current().image()?.referrerPolicy || null
        "
        [attr.crossorigin]="current().crossOrigin() ?? current().image()?.crossOrigin ?? null"
        [src]="current().fullSrc()"
        [alt]="alt()"
        draggable="false"
      />
      <button
        rubyIconButton
        round
        variant="float"
        class="ruby-lightbox-close"
        [icon]="closeIcon"
        [aria-label]="labels.close"
        (click)="close()"
      ></button>
      @if (data.items.length > 1) {
        <div
          class="ruby-lightbox-pager"
          rubyShape
          rubyLayer="1"
        >
          <button
            rubyIconButton
            round
            size="sm"
            [icon]="prevIcon"
            [aria-label]="labels.previousImage"
            (click)="page(-1)"
          ></button>
          <span class="ruby-lightbox-count"
            ><ruby-sliding-number [value]="data.index() + 1" /><span
              >/ {{ data.items.length }}</span
            ></span
          >
          <button
            rubyIconButton
            round
            size="sm"
            [icon]="nextIcon"
            [aria-label]="labels.nextImage"
            (click)="page(1)"
          ></button>
        </div>
      }
    </div>
  `,
  styleUrl: './lightbox.scss',
})
export class RubyLightboxView {
  protected readonly labels = injectRubyLabels();
  protected readonly ref = injectDialogRef<LightboxData>();
  protected readonly data = this.ref.config.data!;
  protected readonly current = computed(() => this.data.items[this.data.index()]);
  protected readonly alt = computed(() => this.current().image()?.alt ?? '');
  protected readonly closeIcon = rubyX;
  protected readonly prevIcon = rubyChevronLeft;
  protected readonly nextIcon = rubyChevronRight;

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly img = viewChild.required<ElementRef<HTMLImageElement>>('img');
  private readonly backdrop = viewChild.required<ElementRef<HTMLElement>>('backdrop');
  private readonly motion = inject(RubyMotion);
  private smooth = 0.6;
  private readonly injector = inject(Injector);
  private stop: (() => void) | null = null;
  /** Cancels the wait for a paged-to photo's size, so a late load can't override a close. */
  private cancelFit: (() => void) | null = null;
  private dragged = false;
  /** The pointer that owns the current drag; other fingers are left to the browser's pinch zoom. */
  private pointer: number | null = null;

  constructor() {
    afterNextRender(() => {
      this.smooth = nonZeroOr(
        parseFloat(getComputedStyle(this.host).getPropertyValue('--smooth')),
        0.6,
      );
      this.hideThumb(this.current(), true);
      this.morph(this.thumbBox(this.current()), this.fitBox(this.current()), [0, 1]);
    });
    this.ref.closed.subscribe(() => this.morphBack());
    const onResize = () => this.place(this.fitBox(this.current()), 1);
    window.addEventListener('resize', onResize);
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('resize', onResize);
      this.cancelFit?.();
      this.stop?.();
      // The spring's tail can outlast the dialog's exit, so the landing callback may never run.
      this.data.items.forEach((item) => this.hideThumb(item, false));
    });
  }

  close(): void {
    this.ref.close().catch((error: unknown) => reportError(error));
  }

  /** Shows the next (`1`) or previous (`-1`) photo; the old one leaves the other way. */
  page(dir: 1 | -1, fromOffset = 0): void {
    const n = this.data.items.length;
    if (n < 2) {
      return;
    }
    const old = this.current();
    const el = this.img().nativeElement;
    const duration = this.motion.ms(RUBY_DURATION.morph);
    if (isNonZero(duration)) {
      const ghost = requireElement(el.cloneNode(), HTMLImageElement);
      ghost.removeAttribute('alt');
      ghost.setAttribute('aria-hidden', 'true');
      el.after(ghost);
      const shift = window.innerWidth * 0.35;
      ghost
        .animate(
          [
            { transform: `translateX(${fromOffset}px)`, opacity: 1 },
            { transform: `translateX(${-dir * shift + fromOffset}px)`, opacity: 0 },
          ],
          { duration: duration * 0.8, easing: RUBY_EASE.io, fill: 'forwards' },
        )
        .finished.finally(() => ghost.remove())
        .catch((error: unknown) => reportError(error));
      motionBlur(ghost, duration * 0.6, 1.8, 'x');
      el.animate(
        [
          { transform: `translateX(${dir * shift}px)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        {
          duration,
          easing: this.motion.spring,
        },
      );
      motionBlur(el, duration * 0.6, 1.8, 'x');
    }
    this.hideThumb(old, false);
    this.data.index.set((this.data.index() + dir + n) % n);
    this.hideThumb(this.current(), true);
    el.style.transform = '';
    // The new photo may have another aspect; once its size is known, the frame eases to it with
    // the slide instead of snapping.
    this.cancelFit?.();
    const fit = () => {
      this.cancelFit = null;
      const [from, to] = [this.placedBox(), this.fitBox(this.current())];
      if (Math.abs(from.w - to.w) < 1 && Math.abs(from.h - to.h) < 1) {
        this.place(to, 1);
      } else {
        this.morph(from, to, [1, 1]);
      }
    };
    // Checked after render: until then the img still holds the previous, already loaded photo.
    let raf = 0;
    const rendered = afterNextRender(
      () => {
        if (el.complete) {
          raf = requestAnimationFrame(fit);
        } else {
          el.addEventListener('load', fit, { once: true });
        }
      },
      { injector: this.injector },
    );
    this.cancelFit = () => {
      rendered.destroy();
      cancelAnimationFrame(raf);
      el.removeEventListener('load', fit);
      this.cancelFit = null;
    };
  }

  protected onKey(event: KeyboardEvent): void {
    const dir = new Map<string, 1 | -1>([
      ['ArrowRight', 1],
      ['ArrowLeft', -1],
    ]).get(event.key);
    if (dir === undefined || this.data.items.length < 2) {
      return;
    }
    event.preventDefault();
    this.page(dir);
  }

  protected onStageClick(event: MouseEvent): void {
    if (this.dragged) {
      return;
    }
    const target = requireElement(event.target, HTMLElement);
    if (target.closest('button, .ruby-lightbox-pager') || target === this.img().nativeElement) {
      return;
    }
    this.close();
  }

  /** A vertical swipe dismisses; a sideways swipe pages through a group. */
  protected onPointerDown(event: PointerEvent): void {
    if (
      event.button !== 0 ||
      this.pointer !== null ||
      requireElement(event.target, Element).closest('button, .ruby-lightbox-pager')
    ) {
      return;
    }
    const id = (this.pointer = event.pointerId);
    const stage = requireElement(event.currentTarget, HTMLElement);
    const el = this.img().nativeElement;
    const backdrop = this.backdrop().nativeElement;
    const [x0, y0] = [event.clientX, event.clientY];
    let samples: Array<[number, number, number]> = [[event.timeStamp, x0, y0]];
    let axis: 'x' | 'y' | null = null;
    let [dx, dy] = [0, 0];
    this.dragged = false;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      [dx, dy] = [e.clientX - x0, e.clientY - y0];
      if (nonEmpty(axis) === undefined) {
        if (Math.hypot(dx, dy) < 6) {
          return;
        }
        axis = Math.abs(dx) > Math.abs(dy) && this.data.items.length > 1 ? 'x' : 'y';
        this.dragged = true;
        stage.setPointerCapture(e.pointerId);
      }
      samples = [
        ...samples,
        [e.timeStamp, e.clientX, e.clientY] satisfies [number, number, number],
      ].filter(([t]) => e.timeStamp - t < 90);
      if (axis === 'x') {
        el.style.transform = `translateX(${dx}px)`;
        return;
      }
      const s = 1 - Math.min(0.3, Math.abs(dy) / window.innerHeight);
      el.style.transform = `translate(${dx * 0.6}px, ${dy}px) scale(${s})`;
      backdrop.style.opacity = `${1 - Math.min(1, Math.abs(dy) / (window.innerHeight * 0.45))}`;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      this.pointer = null;
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
      // The click that ends a drag is not a click beside the photo.
      setTimeout(() => (this.dragged = false));
      if (nonEmpty(axis) === undefined) {
        return;
      }
      const [t0, ax, ay] = samples[0];
      const [t1, bx, by] = samples[samples.length - 1];
      const dt = Math.max(1, t1 - t0);
      const [vx, vy] = [(bx - ax) / dt, (by - ay) / dt];
      if (axis === 'y' && (Math.abs(dy) > 90 || Math.abs(vy) > 0.6)) {
        this.close();
        return;
      }
      if (axis === 'x' && (Math.abs(dx) > 70 || Math.abs(vx) > 0.45)) {
        this.page(dx < 0 ? 1 : -1, dx);
        return;
      }
      // Not far enough: the photo and the backdrop ease back together.
      const duration = this.motion.ms(RUBY_DURATION.enter);
      const from = el.style.transform;
      const fade = nonEmpty(backdrop.style.opacity) ?? '1';
      el.style.transform = '';
      backdrop.style.opacity = '1';
      if (!isNonZero(duration)) {
        return;
      }
      el.animate([{ transform: from }, { transform: 'none' }], {
        duration,
        easing: this.motion.spring,
      });
      backdrop.animate([{ opacity: fade }, { opacity: 1 }], {
        duration,
        easing: this.motion.spring,
      });
    };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
  }

  /** Back into the thumbnail the viewer shows now. Holds the dialog open until it lands. */
  private morphBack(): void {
    this.cancelFit?.();
    const el = this.img().nativeElement;
    const r = el.getBoundingClientRect();
    el.style.transform = '';
    const from: Box = { x: r.left, y: r.top, w: r.width, h: r.height, r: 0 };
    const backdrop = this.backdrop().nativeElement;
    const fade = parseFloat(nonEmpty(backdrop.style.opacity) ?? '1');
    const item = this.current();
    const duration = this.morph(from, this.thumbBox(item), [fade, 0], () =>
      this.hideThumb(item, false),
    );
    // ng-primitives waits for the overlay's animations before it removes the viewer.
    if (isNonZero(duration)) {
      this.host.animate([{ opacity: 1 }, { opacity: 1 }], { duration });
    }
  }

  /**
   * Springs the photo from one box to another (position, size and corner radius together) and
   * fades the backdrop between the two `fade` values. Returns the duration; 0 at Instant.
   */
  private morph(
    from: Box,
    to: Box,
    [fadeFrom, fadeTo]: [number, number],
    done?: () => void,
  ): number {
    this.stop?.();
    const duration = this.motion.ms(RUBY_DURATION.morph * 1.1);
    if (!isNonZero(duration)) {
      this.place(to, fadeTo);
      done?.();
      return 0;
    }
    const spring = new RubySpring(0);
    spring.to(1, duration, performance.now());
    let raf = 0;
    const frame = (now: number) => {
      const p = spring.at(now);
      this.place(
        {
          x: lerp(from.x, to.x, p),
          y: lerp(from.y, to.y, p),
          w: lerp(from.w, to.w, p),
          h: lerp(from.h, to.h, p),
          r: lerp(from.r, to.r, p),
        },
        lerp(fadeFrom, fadeTo, Math.min(1, p)),
      );
      if (!spring.settled(now)) {
        raf = requestAnimationFrame(frame);
        return;
      }
      this.stop = null;
      done?.();
    };
    this.place(from, fadeFrom);
    raf = requestAnimationFrame(frame);
    this.stop = () => cancelAnimationFrame(raf);
    // Fast travel: blur along the longer axis of the move.
    const [mx, my] = [Math.abs(to.x - from.x), Math.abs(to.y - from.y)];
    motionBlur(
      this.img().nativeElement,
      duration * 0.5,
      Math.min(1.8, Math.hypot(mx, my) / 160),
      mx >= my ? 'x' : 'y',
    );
    return duration;
  }

  private place(box: Box, fade: number): void {
    const el = this.img().nativeElement;
    Object.assign(el.style, {
      left: `${box.x}px`,
      top: `${box.y}px`,
      width: `${box.w}px`,
      height: `${box.h}px`,
    });
    el.style.clipPath = box.r > 0.5 ? roundedClip(box.w, box.h, box.r, this.smooth) : '';
    this.backdrop().nativeElement.style.opacity = `${Math.max(0, Math.min(1, fade))}`;
  }

  /** Where the photo is placed now, before any drag or slide transform. */
  private placedBox(): Box {
    const el = this.img().nativeElement;
    return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, r: 0 };
  }

  private thumbBox(item: RubyLightbox): Box {
    const img = item.image();
    const r = (img ?? item.el).getBoundingClientRect();
    const shaped = (img ?? item.el).closest<HTMLElement>('[data-shape]') ?? item.el;
    const radius = nonZeroOr(parseFloat(getComputedStyle(shaped).borderTopLeftRadius), 0);
    return {
      x: r.left,
      y: r.top,
      w: r.width,
      h: r.height,
      r: Math.min(radius, r.width / 2, r.height / 2),
    };
  }

  /** The photo fitted into the screen, edge to edge. */
  private fitBox(item: RubyLightbox): Box {
    const thumb = item.image();
    const full = this.img().nativeElement;
    const [nw, nh] = isNonZero(full.naturalWidth)
      ? [full.naturalWidth, full.naturalHeight]
      : [nonZeroOr(thumb?.naturalWidth, 4), nonZeroOr(thumb?.naturalHeight, 3)];
    const [vw, vh] = [window.innerWidth, window.innerHeight];
    const s = Math.min(vw / nw, vh / nh);
    return { x: (vw - nw * s) / 2, y: (vh - nh * s) / 2, w: nw * s, h: nh * s, r: 0 };
  }

  private hideThumb(item: RubyLightbox, hidden: boolean): void {
    const img = item.image();
    if (img) {
      img.style.visibility = hidden ? 'hidden' : '';
    }
  }
}

export const RubyLightboxImports = [RubyLightbox, RubyLightboxGroup] as const;
