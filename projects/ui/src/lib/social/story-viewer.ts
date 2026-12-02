import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injectable,
  ViewContainerRef,
  ViewEncapsulation,
  WritableSignal,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpDialog, NgpDialogManager, NgpDialogOverlay, injectDialogRef } from 'ng-primitives/dialog';
import { RuIconButton } from '../actions/button';
import { RuRelativeTimePipe } from '../data/relative-time';
import { RuAvatar } from '../display/avatar';
import { RU_BOUNCE, RU_DURATION, RU_EASE, RuMotion, RuSpring } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { ruChevronLeft, ruChevronRight, ruPause, ruPlay, ruVolume2, ruVolumeX, ruX } from '../icons/icons';
import { RuStoryItem, RuStorySeen, RuStoryUser, boxClip } from './kinds';

/** How to open the story viewer. */
export interface RuStoryOpen {
  readonly users: readonly RuStoryUser[];
  /** Index into `users` to start with. Starts at that person's first unseen story. */
  readonly start?: number;
  /**
   * The element showing a person's avatar, for the viewer to grow out of and land back in. Return
   * null when the person is not on screen; the viewer then fades instead.
   */
  readonly origin?: (index: number, user: RuStoryUser) => HTMLElement | null;
  /** Called the first time each story is shown. */
  readonly seen?: (seen: RuStorySeen) => void;
  /** Called once the viewer has closed. */
  readonly closed?: () => void;
  readonly viewContainerRef?: ViewContainerRef;
}

interface ViewerData {
  readonly config: RuStoryOpen;
  readonly user: WritableSignal<number>;
}

const DEFAULT_MS = 5000;
/** Holding a press this long pauses instead of stepping. */
const HOLD_MS = 220;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Opens stories full screen. `ru-story-rail` uses it; call it directly for rings of your own. */
@Injectable({ providedIn: 'root' })
export class RuStories {
  private readonly manager = inject(NgpDialogManager);
  private readonly scroll = inject(ScrollStrategyOptions);

  open(config: RuStoryOpen): void {
    if (!config.users.some((u) => u.items.length)) return;
    const start = Math.max(0, Math.min(config.users.length - 1, config.start ?? 0));
    const ref = this.manager.open(RuStoryViewer, {
      data: { config, user: signal(start) } satisfies ViewerData,
      viewContainerRef: config.viewContainerRef,
      triggerElement: config.origin?.(start, config.users[start]) ?? undefined,
      scrollStrategy: this.scroll.block(),
      closeOnOutsideClick: false,
    });
    ref.afterClosed.subscribe(() => config.closed?.());
  }
}

/**
 * The story viewer: a 9:16 card that grows out of the avatar that opened it, with one progress bar
 * per story. Tap the right side for the next story, the left for the previous one; hold to pause;
 * swipe sideways to change person and down to close. Arrow keys step, Space pauses, M mutes.
 * Opened by `RuStories.open()`; not used directly.
 */
@Component({
  selector: 'ru-story-viewer',
  imports: [NgpDialog, RuIconButton, RuAvatar, RuRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpDialogOverlay],
  host: { class: 'ru-stories', 'data-theme': 'dark' },
  template: `
    <div #backdrop class="ru-stories-backdrop"></div>
    <div
      class="ru-stories-stage"
      ngpDialog
      [attr.aria-label]="'Stories from ' + user().name"
      (keydown)="onKey($event)"
      (click)="onStageClick($event)"
    >
      <button
        ruIconButton
        round
        variant="raised"
        class="ru-stories-nav"
        data-dir="prev"
        [icon]="prevIcon"
        aria-label="Previous story"
        [disabled]="atStart()"
        (click)="prev()"
      ></button>

      <div #card class="ru-stories-card" [attr.data-held]="held() ? '' : null" (pointerdown)="onPointerDown($event)">
        <div #slide class="ru-stories-slide">
          @for (it of [item()]; track it.id) {
            @if (it.kind === 'video') {
              <video
                #video
                class="ru-stories-media"
                [src]="it.src"
                [muted]="muted()"
                [attr.aria-label]="it.alt"
                playsinline
                preload="auto"
                (loadeddata)="ready.set(true)"
                (waiting)="ready.set(false)"
                (playing)="ready.set(true)"
                (error)="ready.set(true)"
                (ended)="next()"
              ></video>
            } @else {
              <img class="ru-stories-media" [src]="it.src" [alt]="it.alt" draggable="false" (load)="ready.set(true)" (error)="ready.set(true)" />
            }
          }
          <div class="ru-stories-shade"></div>
          <div #chrome class="ru-stories-chrome">
            <div class="ru-stories-bars" aria-hidden="true">
              @for (it of user().items; track it.id; let i = $index) {
                <span class="ru-stories-bar" [attr.data-state]="i < index() ? 'done' : i === index() ? 'now' : null"><i></i></span>
              }
            </div>
            <div class="ru-stories-head">
              <ru-avatar [name]="user().name" [src]="user().avatar" [size]="32" />
              <span class="ru-stories-name">{{ user().name }}</span>
              @if (item().postedAt !== undefined) {
                <span class="ru-stories-time">{{ item().postedAt! | ruRelativeTime }}</span>
              }
              <span class="ru-stories-spacer"></span>
              @if (item().kind === 'video') {
                <button ruIconButton round size="sm" [icon]="muted() ? unmuteIcon : muteIcon" [aria-label]="muted() ? 'Unmute' : 'Mute'" (click)="muted.set(!muted())"></button>
              }
              <button ruIconButton round size="sm" [icon]="paused() ? playIcon : pauseIcon" [aria-label]="paused() ? 'Play' : 'Pause'" (click)="paused.set(!paused())"></button>
              <button ruIconButton round size="sm" [icon]="closeIcon" aria-label="Close stories" (click)="close()"></button>
            </div>
          </div>
        </div>
        <div #face class="ru-stories-face" aria-hidden="true">
          <ru-avatar [name]="user().name" [src]="user().avatar" [size]="faceSize()" />
        </div>
      </div>

      <button
        ruIconButton
        round
        variant="raised"
        class="ru-stories-nav"
        data-dir="next"
        [icon]="nextIcon"
        aria-label="Next story"
        (click)="next()"
      ></button>
      <span class="ru-stories-live" aria-live="polite">{{ announce() }}</span>
    </div>
  `,
  styleUrl: './story-viewer.scss',
})
export class RuStoryViewer {
  protected readonly ref = injectDialogRef<ViewerData>();
  private readonly data = this.ref.config.data!;
  private readonly config = this.data.config;
  private readonly users = this.config.users;
  /** Stories seen so far, per person: starts from the data and only grows. */
  private readonly seenCount = this.users.map((u) => u.seen ?? 0);

  protected readonly userIndex = this.data.user;
  protected readonly user = computed(() => this.users[this.userIndex()]);
  protected readonly index = signal(this.firstUnseen(this.userIndex()));
  protected readonly item = computed<RuStoryItem>(() => this.user().items[Math.min(this.index(), this.user().items.length - 1)]);
  protected readonly atStart = computed(() => this.userIndex() === 0 && this.index() === 0);

  /** The media can play. */
  protected readonly ready = signal(false);
  /** Paused with the button or Space. */
  protected readonly paused = signal(false);
  /** Paused by a held press; the chrome hides so the photo shows whole. */
  protected readonly held = signal(false);
  protected readonly muted = signal(true);
  protected readonly faceSize = signal(0);
  protected readonly announce = computed(() => {
    const u = this.user();
    return `${u.name}, story ${this.index() + 1} of ${u.items.length}`;
  });

  protected readonly prevIcon = ruChevronLeft;
  protected readonly nextIcon = ruChevronRight;
  protected readonly closeIcon = ruX;
  protected readonly pauseIcon = ruPause;
  protected readonly playIcon = ruPlay;
  protected readonly muteIcon = ruVolume2;
  protected readonly unmuteIcon = ruVolumeX;

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly slide = viewChild.required<ElementRef<HTMLElement>>('slide');
  private readonly slideReady = viewChild<ElementRef<HTMLElement>>('slide');
  private readonly chrome = viewChild.required<ElementRef<HTMLElement>>('chrome');
  private readonly face = viewChild.required<ElementRef<HTMLElement>>('face');
  private readonly backdrop = viewChild.required<ElementRef<HTMLElement>>('backdrop');
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');
  private readonly motion = inject(RuMotion);

  private readonly hiddenDoc = signal(false);
  private readonly morphing = signal(true);
  private elapsed = 0;
  private last = 0;
  private raf = 0;
  private stopMorph: (() => void) | null = null;
  private hidden: HTMLElement | null = null;
  private smooth = 0.6;
  private dragged = false;

  /** The clock runs only while the story can actually be watched. */
  private readonly running = computed(
    () => this.ready() && !this.paused() && !this.held() && !this.hiddenDoc() && !this.morphing(),
  );

  constructor() {
    const onVisibility = () => this.hiddenDoc.set(document.hidden);
    const onResize = () => this.settle();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize);

    // A new story: reset the clock and mark it seen.
    effect(() => {
      const u = this.userIndex();
      const i = this.index();
      untracked(() => {
        this.elapsed = 0;
        this.ready.set(false);
        this.setProgress(0);
        this.markSeen(u, i);
      });
    });
    // Videos follow the clock.
    effect(() => {
      const v = this.video()?.nativeElement;
      if (!v) return;
      if (this.running() || (!this.ready() && !this.paused() && !this.held() && !this.morphing())) void v.play().catch(() => {});
      else v.pause();
    });

    afterNextRender(() => {
      this.smooth = parseFloat(getComputedStyle(this.host).getPropertyValue('--smooth')) || 0.6;
      this.openMorph();
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    });
    this.ref.closed.subscribe(() => this.closeMorph());

    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.raf);
      this.stopMorph?.();
      this.reveal(null);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    });
  }

  close(): void {
    this.ref.close();
  }

  /** The next story, or the next person's, or close after the last. */
  next(): void {
    if (this.index() < this.user().items.length - 1) this.index.update((i) => i + 1);
    else if (this.userIndex() < this.users.length - 1) this.changeUser(1);
    else this.close();
  }

  /** The previous story, or the previous person's; on the very first story, start it over. */
  prev(): void {
    if (this.index() > 0) this.index.update((i) => i - 1);
    else if (this.userIndex() > 0) this.changeUser(-1);
    else {
      this.elapsed = 0;
      const v = this.video()?.nativeElement;
      if (v) v.currentTime = 0;
    }
  }

  protected onKey(event: KeyboardEvent): void {
    const onButton = (event.target as HTMLElement).closest('button');
    if (event.key === 'ArrowRight') this.next();
    else if (event.key === 'ArrowLeft') this.prev();
    else if ((event.key === ' ' && !onButton) || event.key === 'k') this.paused.update((p) => !p);
    else if (event.key === 'm' && this.item().kind === 'video') this.muted.update((m) => !m);
    else return;
    event.preventDefault();
  }

  /** A click on the dark area beside the card closes the viewer. */
  protected onStageClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.dragged) this.close();
  }

  /**
   * A tap steps (left third back, the rest forward), a held press pauses, a sideways swipe changes
   * person and a swipe down closes.
   */
  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
    const card = this.card().nativeElement;
    const slide = this.slide().nativeElement;
    const backdrop = this.backdrop().nativeElement;
    const [x0, y0, t0] = [event.clientX, event.clientY, event.timeStamp];
    let axis: 'x' | 'y' | null = null;
    let [dx, dy] = [0, 0];
    let samples: [number, number, number][] = [[t0, x0, y0]];
    this.dragged = false;
    const hold = setTimeout(() => !axis && this.held.set(true), HOLD_MS);
    const move = (e: PointerEvent) => {
      [dx, dy] = [e.clientX - x0, e.clientY - y0];
      if (!axis) {
        if (Math.hypot(dx, dy) < 8) return;
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        this.dragged = true;
        this.held.set(true);
        card.setPointerCapture(e.pointerId);
      }
      samples = [...samples, [e.timeStamp, e.clientX, e.clientY] as [number, number, number]].filter(([t]) => e.timeStamp - t < 90);
      if (axis === 'x') {
        slide.style.transform = `translateX(${dx * 0.6}px)`;
        return;
      }
      const down = Math.max(0, dy);
      card.style.transform = `translateY(${down}px) scale(${1 - Math.min(0.25, down / window.innerHeight)})`;
      backdrop.style.opacity = `${1 - Math.min(1, down / (window.innerHeight * 0.5))}`;
    };
    const up = (e: PointerEvent) => {
      clearTimeout(hold);
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerup', up);
      card.removeEventListener('pointercancel', up);
      setTimeout(() => (this.dragged = false));
      const wasHeld = this.held();
      this.held.set(false);
      if (!axis) {
        if (wasHeld || e.type === 'pointercancel') return;
        const box = card.getBoundingClientRect();
        if (e.clientX - box.left < box.width / 3) this.prev();
        else this.next();
        return;
      }
      const [ta, ax, ay] = samples[0];
      const [tb, bx, by] = samples[samples.length - 1];
      const dt = Math.max(1, tb - ta);
      const [vx, vy] = [(bx - ax) / dt, (by - ay) / dt];
      if (axis === 'y' && (dy > 90 || vy > 0.6)) {
        this.close();
        return;
      }
      if (axis === 'x' && (Math.abs(dx) > 70 || Math.abs(vx) > 0.45)) {
        const dir = dx < 0 ? 1 : -1;
        const target = this.userIndex() + dir;
        if (target >= 0 && target < this.users.length) {
          this.changeUser(dir, dx * 0.6);
          return;
        }
      }
      // Not far enough: spring back.
      const duration = this.motion.ms(RU_DURATION.enter);
      const targets: [HTMLElement, string][] = [
        [card, card.style.transform],
        [slide, slide.style.transform],
      ];
      card.style.transform = '';
      slide.style.transform = '';
      backdrop.style.opacity = '1';
      if (duration) targets.forEach(([el, from]) => from && el.animate([{ transform: from }, { transform: 'none' }], { duration, easing: this.motion.spring }));
    };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
  }

  /** Moves to the next (`1`) or previous (`-1`) person; the old card leaves the other way. */
  private changeUser(dir: 1 | -1, fromOffset = 0): void {
    const target = this.userIndex() + dir;
    if (target < 0 || target >= this.users.length) return;
    const slide = this.slide().nativeElement;
    const duration = this.motion.ms(RU_DURATION.morph);
    if (duration) {
      const shift = slide.offsetWidth * 0.7;
      const ghost = slide.cloneNode(true) as HTMLElement;
      ghost.setAttribute('aria-hidden', 'true');
      ghost.querySelectorAll('button').forEach((b) => b.setAttribute('tabindex', '-1'));
      ghost.querySelector('video')?.pause();
      ghost.classList.add('ru-stories-ghost');
      slide.after(ghost);
      ghost
        .animate(
          [
            { transform: `translateX(${fromOffset}px)`, opacity: 1 },
            { transform: `translateX(${-dir * shift + fromOffset}px)`, opacity: 0 },
          ],
          { duration: duration * 0.8, easing: RU_EASE.io, fill: 'forwards' },
        )
        .finished.finally(() => ghost.remove());
      motionBlur(ghost, duration * 0.6, 1.8, 'x');
      slide.style.transform = '';
      slide.animate([{ transform: `translateX(${dir * shift}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], {
        duration,
        easing: this.motion.spring,
      });
      motionBlur(slide, duration * 0.6, 1.8, 'x');
    }
    slide.style.transform = '';
    this.userIndex.set(target);
    this.index.set(this.firstUnseen(target));
    this.reveal(this.originOf(target));
  }

  private readonly tick = (now: number): void => {
    const dt = Math.min(100, now - this.last);
    this.last = now;
    if (this.running()) {
      const v = this.video()?.nativeElement;
      if (v && this.item().kind === 'video') {
        if (v.duration) this.setProgress(v.currentTime / v.duration);
      } else {
        this.elapsed += dt;
        const total = this.item().duration ?? DEFAULT_MS;
        this.setProgress(this.elapsed / total);
        if (this.elapsed >= total) this.next();
      }
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  private setProgress(p: number): void {
    // The first story starts before the view exists; its bars start empty anyway.
    this.slideReady()?.nativeElement.style.setProperty('--p', `${clamp01(p)}`);
  }

  private firstUnseen(u: number): number {
    const n = this.users[u].items.length;
    const seen = this.seenCount[u];
    return seen >= n ? 0 : seen;
  }

  private markSeen(u: number, i: number): void {
    if (i < this.seenCount[u]) return;
    this.seenCount[u] = i + 1;
    const user = this.users[u];
    this.config.seen?.({ user, item: user.items[i], index: i });
  }

  private originOf(u: number): HTMLElement | null {
    const given = this.config.origin?.(u, this.users[u]) ?? null;
    // A story ring grows from its picture; any other element from itself.
    const el = given?.querySelector<HTMLElement>('.ru-story-face') ?? given;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const onScreen = r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
    return onScreen ? el : null;
  }

  /** Hides the avatar the card stands in for, and shows the one hidden before. */
  private reveal(el: HTMLElement | null): void {
    if (this.hidden) this.hidden.style.visibility = '';
    this.hidden = el;
    if (el) el.style.visibility = 'hidden';
  }

  // Grow and shrink. The card keeps its final layout; a transform and a clip path take it from
  // the avatar's circle to the full card, so nothing inside reflows while it grows.

  private openMorph(): void {
    const origin = this.originOf(this.userIndex());
    const duration = this.motion.ms(RU_DURATION.morph * 1.1);
    if (!duration) {
      this.apply(1, null);
      this.morphing.set(false);
      return;
    }
    if (!origin) {
      this.fade(true, duration).then(() => this.morphing.set(false));
      return;
    }
    this.reveal(origin);
    this.run(0, 1, origin, duration, () => this.morphing.set(false));
  }

  private closeMorph(): void {
    this.morphing.set(true);
    const duration = this.motion.ms(RU_DURATION.morph);
    const origin = this.originOf(this.userIndex());
    let total = 0;
    if (duration && origin) {
      this.card().nativeElement.style.transform = '';
      this.slide().nativeElement.style.transform = '';
      const from = parseFloat(this.backdrop().nativeElement.style.opacity || '1');
      total = this.run(1, 0, origin, duration, () => this.reveal(null), from);
    } else if (duration) {
      total = duration * 0.6;
      void this.fade(false, total).then(() => this.reveal(null));
    } else this.reveal(null);
    // ng-primitives waits for the overlay's animations before it removes the viewer.
    if (total) this.host.animate([{ opacity: 1 }, { opacity: 1 }], { duration: total });
  }

  /** Springs the morph progress from `p0` to `p1`. Returns the duration. */
  private run(p0: number, p1: number, origin: HTMLElement, duration: number, done: () => void, fadeFrom = p0): number {
    this.stopMorph?.();
    const spring = new RuSpring(0, RU_BOUNCE.calm);
    spring.to(1, duration, performance.now());
    let raf = 0;
    const box = origin.getBoundingClientRect();
    const frame = (now: number) => {
      const t = spring.at(now);
      this.apply(lerp(p0, p1, t), box, lerp(fadeFrom, p1, clamp01(t)));
      if (!spring.settled(now)) {
        raf = requestAnimationFrame(frame);
        return;
      }
      this.stopMorph = null;
      if (p1 === 1) this.settle();
      done();
    };
    this.apply(p0, box, fadeFrom);
    raf = requestAnimationFrame(frame);
    this.stopMorph = () => cancelAnimationFrame(raf);
    motionBlur(this.card().nativeElement, duration * 0.45, 1.4, Math.abs(box.top - innerHeight / 2) > Math.abs(box.left - innerWidth / 2) ? 'y' : 'x');
    return duration;
  }

  /**
   * Places the card at morph progress `p`: 0 is the avatar's circle at `from`, 1 the full card.
   * The avatar face covers the photo early on and fades as the card opens; the chrome fades in last.
   */
  private apply(p: number, from: DOMRect | null, fade = p): void {
    const card = this.card().nativeElement;
    const face = this.face().nativeElement;
    const chrome = this.chrome().nativeElement;
    this.backdrop().nativeElement.style.opacity = `${clamp01(fade)}`;
    this.host.style.setProperty('--fade', `${clamp01(fade)}`);
    if (!from || p >= 1) {
      this.settle();
      face.style.opacity = '0';
      chrome.style.opacity = '';
      return;
    }
    const [W, H] = [card.offsetWidth, card.offsetHeight];
    const R = parseFloat(getComputedStyle(card).getPropertyValue('--stories-r')) || 0;
    const side = Math.min(W, H);
    const [sx, sy] = [(W - side) / 2, (H - side) / 2];
    const s0 = from.width / side;
    const left = card.offsetLeft;
    const top = card.offsetTop;
    const t0x = from.left - left - s0 * sx;
    const t0y = from.top - top - s0 * sy;
    const s = lerp(s0, 1, p);
    card.style.transformOrigin = '0 0';
    card.style.transform = `translate(${lerp(t0x, 0, p)}px, ${lerp(t0y, 0, p)}px) scale(${s})`;
    card.style.clipPath = boxClip(lerp(sx, 0, p), lerp(sy, 0, p), lerp(side, W, p), lerp(side, H, p), lerp(side / 2, R, p), this.smooth);
    if (this.faceSize() !== Math.round(side)) this.faceSize.set(Math.round(side));
    Object.assign(face.style, { left: `${sx}px`, top: `${sy}px`, width: `${side}px`, height: `${side}px` });
    face.style.opacity = `${1 - clamp01((p - 0.08) / 0.4)}`;
    chrome.style.opacity = `${clamp01((p - 0.6) / 0.4)}`;
  }

  /** The card at rest: no transform, clipped to its own G2 outline. */
  private settle(): void {
    const card = this.card().nativeElement;
    const R = parseFloat(getComputedStyle(card).getPropertyValue('--stories-r')) || 0;
    card.style.transform = '';
    card.style.clipPath = R ? boxClip(0, 0, card.offsetWidth, card.offsetHeight, R, this.smooth) : '';
  }

  /** In or out without an avatar to grow from: a small scale and a fade. */
  private fade(enter: boolean, duration: number): Promise<unknown> {
    this.settle();
    this.face().nativeElement.style.opacity = '0';
    const card = this.card().nativeElement;
    const frames = [
      { opacity: 0, transform: 'scale(0.94)' },
      { opacity: 1, transform: 'none' },
    ];
    const backdrop = this.backdrop().nativeElement;
    backdrop.style.opacity = enter ? '1' : '0';
    this.host.style.setProperty('--fade', enter ? '1' : '0');
    backdrop.animate([{ opacity: enter ? 0 : 1 }, { opacity: enter ? 1 : 0 }], { duration, easing: RU_EASE.out });
    return card.animate(enter ? frames : frames.reverse(), {
      duration,
      easing: enter ? this.motion.spring : RU_EASE.out,
      fill: enter ? 'none' : 'forwards',
    }).finished;
  }
}
