import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  signal,
  TemplateRef,
  untracked,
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
import { RubyVideo } from './video';
import { RubyIconButton } from '../actions/button';
import { RubySlidingNumber } from '../effects/sliding-number';
import { cancelAnimations, isRtl } from '../foundations/dom';
import { drawnTranslate } from '../foundations/motion/drag';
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
  readonly group: RubyLightboxGroup | null;
}

/** What a lightbox item opens: its photo, or the video its `rubyLightbox` value points to. */
export type RubyLightboxKind = 'image' | 'video';

/** What a `rubyLightboxActions` template gets for the item the viewer shows. */
export interface RubyLightboxActionsContext {
  /** The full-size source of the photo or video on screen. */
  readonly $implicit: string;
  /** Its position in the group. */
  readonly index: number;
  /** Closes the viewer, morphing back into the thumbnail. */
  readonly close: () => void;
}

/** Room kept under a video in a group, so its controls clear the pager. */
const PAGER_ROOM = 72;

/** Elements inside the stage that are not the photo's drag or close area. */
const CONTROLS = 'button, .ruby-lightbox-pager, .ruby-lightbox-actions, .ruby-video-pill';

/** The natural size of the photo or video in the media box, once it is known. */
function sizeOf(box: HTMLElement): [number, number] | null {
  const video = box.querySelector('video');
  if (video) {
    return isNonZero(video.videoWidth) ? [video.videoWidth, video.videoHeight] : null;
  }
  const img = box.querySelector<HTMLImageElement>('.ruby-lightbox-img');
  return img?.complete === true && isNonZero(img.naturalWidth)
    ? [img.naturalWidth, img.naturalHeight]
    : null;
}

/** Two boxes less than a pixel apart: there is no move between them worth animating. */
const sameBox = (a: Box, b: Box) =>
  Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h)) < 1;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Opens the image inside this element full screen. The photo morphs out of its thumbnail (FLIP),
 * its corners easing from the card radius to square, and morphs back into the thumbnail it belongs
 * to on close. Escape, a click beside the photo, the close button or a vertical swipe close it;
 * focus returns to the thumbnail. Inside `rubyLightboxGroup` the viewer pages through the group with
 * arrow keys, buttons or a sideways swipe. With `rubyLightboxKind="video"` the value is a video,
 * played in the viewer with the video player's controls and the thumbnail as its poster.
 *
 *   <button rubyLightbox="full.jpg" aria-label="Open dunes"><ruby-image src="thumb.jpg" alt="Dunes" /></button>
 *   <button rubyLightbox="tour.mp4" rubyLightboxKind="video" aria-label="Play tour"><img src="tour.jpg" alt="Product tour" /></button>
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
  readonly referrerPolicy = input<ReferrerPolicy>('', {
    alias: 'rubyLightboxReferrerPolicy',
  });
  readonly crossOrigin = input<'anonymous' | 'use-credentials' | undefined>(undefined, {
    alias: 'rubyLightboxCrossOrigin',
  });
  readonly src = input<string>('', { alias: 'rubyLightbox' });
  readonly kind = input<RubyLightboxKind>('image', {
    alias: 'rubyLightboxKind',
  });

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

  /** The source the viewer shows. A video item has no fallback: the thumbnail is only its poster. */
  fullSrc(): string {
    if (this.kind() === 'video') {
      return this.src();
    }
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
    const data: LightboxData = {
      items,
      index: signal(Math.max(0, items.indexOf(this))),
      group: this.group,
    };
    const ref = this.manager.open(RubyLightboxView, {
      data,
      viewContainerRef: this.vcr,
      triggerElement: this.el,
      scrollStrategy: this.scroll.block(),
      closeOnOutsideClick: false,
    });
    this.open.set(true);
    this.group?.index.set(data.index());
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

/**
 * Buttons the viewer shows beside its close button, such as download or share. Put it inside
 * `rubyLightboxGroup`; a single photo can sit in a group of one.
 */
@Directive({ selector: 'ng-template[rubyLightboxActions]' })
export class RubyLightboxActions {
  static ngTemplateContextGuard(
    _dir: RubyLightboxActions,
    _context: unknown,
  ): _context is RubyLightboxActionsContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyLightboxActionsContext>>(TemplateRef);
}

/**
 * Groups `rubyLightbox` thumbnails so the viewer pages between them. Bind
 * `[(rubyLightboxGroupIndex)]` to open, page and close the viewer from code: a number opens or
 * pages to that item, `null` closes it.
 */
@Directive({ selector: '[rubyLightboxGroup]' })
export class RubyLightboxGroup {
  readonly items = contentChildren(RubyLightbox, { descendants: true });
  /** The position of the item the viewer shows; `null` while it is closed. */
  readonly index = model<number | null>(null, {
    alias: 'rubyLightboxGroupIndex',
  });
  readonly actions = contentChild(RubyLightboxActions, { descendants: true });
  /** The open viewer. The viewer sets it; not for app code. */
  viewer: RubyLightboxView | null = null;

  constructor() {
    effect(() => {
      const i = this.index();
      const items = this.items();
      untracked(() => {
        if (i === null) {
          this.viewer?.close();
        } else if (this.viewer) {
          this.viewer.goTo(i);
        } else if (Number.isInteger(i) && i >= 0) {
          items[i]?.show();
        }
      });
    });
  }
}

/** The full-screen viewer. Opened by `rubyLightbox`; not used directly. */
@Component({
  selector: 'ruby-lightbox-view',
  imports: [
    NgpDialog,
    NgTemplateOutlet,
    RubyIconButton,
    RubySlidingNumber,
    RubyShape,
    RubyLayer,
    RubyVideo,
  ],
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
      [attr.aria-label]="name()"
      (pointerdown)="onPointerDown($event)"
      (click)="onStageClick($event)"
      (keydown)="onKey($event)"
    >
      <div
        #media
        class="ruby-lightbox-media"
      >
        <!-- New elements per item, so paging never carries playback or the last photo over to the next. -->
        @for (item of [current()]; track item) {
          @if (item.kind() === 'video') {
            <ruby-video
              class="ruby-lightbox-video"
              [referrerPolicy]="item.referrerPolicy() || undefined"
              [crossOrigin]="item.crossOrigin()"
              [src]="item.fullSrc()"
              [poster]="item.image()?.currentSrc || item.image()?.src || ''"
              [label]="name()"
              [loop]="false"
            />
          } @else {
            <!-- The thumbnail's picture, already loaded, until the full-size file can be drawn. -->
            @if (!drawable() && item.image(); as thumb) {
              <img
                class="ruby-lightbox-preview"
                [attr.referrerpolicy]="thumb.referrerPolicy || null"
                [attr.crossorigin]="thumb.crossOrigin"
                [src]="thumb.currentSrc || thumb.src"
                alt=""
                decoding="sync"
                draggable="false"
              />
            }
            <img
              class="ruby-lightbox-img"
              [attr.referrerpolicy]="item.referrerPolicy() || item.image()?.referrerPolicy || null"
              [attr.crossorigin]="item.crossOrigin() ?? item.image()?.crossOrigin ?? null"
              [src]="item.fullSrc()"
              [alt]="alt()"
              draggable="false"
              (load)="reveal($event)"
            />
          }
        }
      </div>
      <div class="ruby-lightbox-actions">
        @if (data.group?.actions(); as actions) {
          <ng-container
            [ngTemplateOutlet]="actions.template"
            [ngTemplateOutletContext]="actionsContext()"
          />
        }
        <button
          rubyIconButton
          round
          variant="float"
          class="ruby-lightbox-close"
          [icon]="closeIcon"
          [aria-label]="labels.close"
          (click)="close()"
        ></button>
      </div>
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
  /** The item's accessible name: its thumbnail's alt text, else what kind of item it is. */
  protected readonly name = computed(() => {
    if (this.alt() !== '') {
      return this.alt();
    }
    return this.current().kind() === 'video' ? this.labels.video : this.labels.image;
  });
  /** The full-size photo on show is decoded, so it covers its preview without a blank frame. */
  protected readonly drawable = linkedSignal({ source: this.current, computation: () => false });
  protected readonly actionsContext = computed<RubyLightboxActionsContext>(() => ({
    $implicit: this.current().fullSrc(),
    index: this.data.index(),
    close: () => this.close(),
  }));
  protected readonly closeIcon = rubyX;
  protected readonly prevIcon = rubyChevronLeft;
  protected readonly nextIcon = rubyChevronRight;

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** The box that morphs and slides: it holds the photo or the video player. */
  private readonly media = viewChild.required<ElementRef<HTMLElement>>('media');
  private readonly backdrop = viewChild.required<ElementRef<HTMLElement>>('backdrop');
  private readonly motion = inject(RubyMotion);
  private smooth = 0.6;
  /** The box the photo is drawn in now, and the one it is heading for. */
  private drawn: Box = { x: 0, y: 0, w: 0, h: 0, r: 0 };
  private goal: Box = this.drawn;
  private closing = false;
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
      // The full-size file may have another shape than its thumbnail: the poster of a video, or a
      // photo cropped for the grid.
      this.fitWhenSized();
    });
    if (this.data.group) {
      this.data.group.viewer = this;
    }
    this.ref.closed.subscribe(() => {
      if (this.data.group?.viewer === this) {
        this.data.group.viewer = null;
        this.data.group.index.set(null);
      }
      this.morphBack();
    });
    const onResize = () => {
      if (this.closing) {
        return;
      }
      this.stop?.();
      this.goal = this.fitBox(this.current());
      this.place(this.goal, 1);
    };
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
  page(dir: 1 | -1): void {
    const n = this.data.items.length;
    this.slide((this.data.index() + dir + n) % n, dir);
  }

  /** Which way the next photo lies: to the right (`1`), or to the left in RTL, as in the carousel. */
  private forward(): 1 | -1 {
    return isRtl(this.host) ? -1 : 1;
  }

  /** Marks the full-size photo as ready to cover its preview. */
  protected reveal(event: Event): void {
    const img = requireElement(event.target, HTMLImageElement);
    const item = this.current();
    const show = () => item === this.current() && this.drawable.set(true);
    // A photo that cannot be decoded ahead still draws itself.
    img.decode().then(show, show);
  }

  /** Shows item `index` of the group, sliding in the direction of travel. */
  goTo(index: number): void {
    const now = this.data.index();
    if (Number.isInteger(index) && index >= 0 && index < this.data.items.length && index !== now) {
      this.slide(index, index > now ? 1 : -1);
    }
  }

  private slide(to: number, dir: 1 | -1): void {
    if (this.data.items.length < 2 || to === this.data.index()) {
      return;
    }
    const old = this.current();
    const el = this.media().nativeElement;
    const duration = this.motion.ms(RUBY_DURATION.morph);
    if (isNonZero(duration)) {
      const ghost = requireElement(el.cloneNode(true), HTMLElement);
      ghost.inert = true;
      ghost.setAttribute('aria-hidden', 'true');
      // A cloned video would load its file again; without a source it shows its poster.
      ghost.querySelectorAll('video').forEach((v) => v.removeAttribute('src'));
      el.after(ghost);
      const shift = window.innerWidth * 0.35 * this.forward();
      // The old photo leaves from where a swipe or an unfinished slide has it.
      const { opacity } = getComputedStyle(el);
      const at = drawnTranslate(el).x;
      cancelAnimations(el);
      ghost
        .animate(
          [
            { transform: `translateX(${at}px)`, opacity },
            {
              transform: `translateX(${at - dir * shift}px)`,
              opacity: 0,
            },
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
    this.data.index.set(to);
    this.data.group?.index.set(to);
    this.hideThumb(this.current(), true);
    el.style.transform = '';
    this.fitWhenSized();
  }

  /**
   * The new photo or video may have another aspect; once its size is known, the frame eases to it
   * instead of snapping.
   */
  private fitWhenSized(): void {
    this.cancelFit?.();
    const el = this.media().nativeElement;
    const fit = () => {
      // The preview loads too, before the photo itself has a size.
      if (!sizeOf(el)) {
        return;
      }
      cancel();
      const backdrop = parseFloat(nonEmpty(this.backdrop().nativeElement.style.opacity) ?? '1');
      const to = this.fitBox(this.current());
      if (!sameBox(this.goal, to)) {
        this.morph(this.drawn, to, [backdrop, 1]);
      }
    };
    // Checked after render: until then the box still holds the previous, already loaded media.
    // Load events do not bubble, so the box listens in the capture phase.
    let raf = 0;
    const rendered = afterNextRender(
      () => {
        if (sizeOf(el)) {
          raf = requestAnimationFrame(fit);
        } else {
          el.addEventListener('load', fit, { capture: true });
          el.addEventListener('loadedmetadata', fit, { capture: true });
        }
      },
      { injector: this.injector },
    );
    const cancel = () => {
      rendered.destroy();
      cancelAnimationFrame(raf);
      el.removeEventListener('load', fit, { capture: true });
      el.removeEventListener('loadedmetadata', fit, { capture: true });
      this.cancelFit = null;
    };
    this.cancelFit = cancel;
  }

  protected onKey(event: KeyboardEvent): void {
    // The video's scrubber seeks with the same keys.
    if (event.defaultPrevented) {
      return;
    }
    const forward = this.forward();
    const dir = new Map<string, 1 | -1>([
      ['ArrowRight', forward],
      ['ArrowLeft', forward === 1 ? -1 : 1],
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
    if (target.closest(CONTROLS) || this.media().nativeElement.contains(target)) {
      return;
    }
    this.close();
  }

  /** A vertical swipe dismisses; a sideways swipe pages through a group. */
  protected onPointerDown(event: PointerEvent): void {
    if (
      event.button !== 0 ||
      this.pointer !== null ||
      requireElement(event.target, Element).closest(CONTROLS)
    ) {
      return;
    }
    const id = (this.pointer = event.pointerId);
    const stage = requireElement(event.currentTarget, HTMLElement);
    const el = this.media().nativeElement;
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
        this.page(dx < 0 === (this.forward() === 1) ? 1 : -1);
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
    this.closing = true;
    this.cancelFit?.();
    const el = this.media().nativeElement;
    // Measured with its drag or slide, which then ends: the morph carries on from what is on screen.
    const r = el.getBoundingClientRect();
    const { opacity } = getComputedStyle(el);
    cancelAnimations(el);
    el.style.transform = '';
    const from: Box = { x: r.left, y: r.top, w: r.width, h: r.height, r: this.drawn.r };
    const backdrop = this.backdrop().nativeElement;
    const fade = parseFloat(nonEmpty(backdrop.style.opacity) ?? '1');
    const item = this.current();
    const duration = this.morph(from, this.thumbBox(item), [fade, 0], () =>
      this.hideThumb(item, false),
    );
    // ng-primitives waits for the overlay's animations before it removes the viewer.
    if (isNonZero(duration)) {
      if (Number(opacity) < 1) {
        el.animate([{ opacity }, { opacity: 1 }], { duration, easing: this.motion.spring });
      }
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
    this.goal = to;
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
      this.media().nativeElement,
      duration * 0.5,
      Math.min(1.8, Math.hypot(mx, my) / 160),
      mx >= my ? 'x' : 'y',
    );
    return duration;
  }

  private place(box: Box, fade: number): void {
    this.drawn = box;
    const el = this.media().nativeElement;
    Object.assign(el.style, {
      left: `${box.x}px`,
      top: `${box.y}px`,
      width: `${box.w}px`,
      height: `${box.h}px`,
    });
    el.style.clipPath = box.r > 0.5 ? roundedClip(box.w, box.h, box.r, this.smooth) : '';
    this.backdrop().nativeElement.style.opacity = `${Math.max(0, Math.min(1, fade))}`;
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

  /** The photo fitted into the screen, edge to edge; a paged video keeps clear of the pager. */
  private fitBox(item: RubyLightbox): Box {
    const thumb = item.image();
    const [nw, nh] = sizeOf(this.media().nativeElement) ?? [
      nonZeroOr(thumb?.naturalWidth, 4),
      nonZeroOr(thumb?.naturalHeight, 3),
    ];
    const room = item.kind() === 'video' && this.data.items.length > 1 ? PAGER_ROOM : 0;
    const [vw, vh] = [window.innerWidth, window.innerHeight - room];
    const s = Math.min(vw / nw, vh / nh);
    return {
      x: (vw - nw * s) / 2,
      y: (vh - nh * s) / 2,
      w: nw * s,
      h: nh * s,
      r: 0,
    };
  }

  private hideThumb(item: RubyLightbox, hidden: boolean): void {
    const img = item.image();
    if (img) {
      img.style.visibility = hidden ? 'hidden' : '';
    }
  }
}

export const RubyLightboxImports = [RubyLightbox, RubyLightboxGroup, RubyLightboxActions] as const;
