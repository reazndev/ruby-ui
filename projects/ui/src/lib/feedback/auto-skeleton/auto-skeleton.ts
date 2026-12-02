import {
  ApplicationRef,
  ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  EnvironmentInjector,
  Injector,
  afterRenderEffect,
  booleanAttribute,
  createComponent,
  inject,
  input,
  numberAttribute,
  untracked,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { RuSkeletonStyleLoader } from '../skeleton-styles';
import { RuBones } from './bones';
import { COVERED_ATTR, Rect, SKIP_ATTR, measureBones, revealPieces } from './measure';

/** Host state for the global skeleton CSS: `pending` hides initial sample data, `loading` shows bones, `reveal` lets content in. */
const STATE_ATTR = 'data-ru-skeleton';
/** A blurred glyph sharpens into the text: the text shadow's blur radius at the start, in px. */
const TEXT_BLUR = 3;
/** Blocks (buttons, images, avatars) come in from this blur, in px. */
const BLOCK_BLUR = 1.8;
const FOCUSABLE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary']);

/** The side the content comes in from when loading ends; `center` spreads out from the middle. */
export type RuSkeletonFrom = 'top' | 'bottom' | 'left' | 'right' | 'center';

/** How far along the reveal a box starts, 0 to 1: its nearest edge's distance from where the reveal starts. */
function revealAt(box: Rect, from: RuSkeletonFrom, width: number, height: number): number {
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  switch (from) {
    case 'bottom':
      return clamp((height - box.bottom) / height);
    case 'left':
      return clamp(box.left / width);
    case 'right':
      return clamp((width - box.right) / width);
    case 'center': {
      const cx = width / 2;
      const cy = height / 2;
      const dx = Math.max(box.left - cx, 0, cx - box.right);
      const dy = Math.max(box.top - cy, 0, cy - box.bottom);
      return clamp(Math.hypot(dx, dy) / Math.hypot(cx, cy));
    }
    default:
      return clamp(box.top / height);
  }
}

/**
 * Sample items for content that does not exist yet, so a list or table can lay out its rows while
 * loading. Each sample's text sets the length of its bar.
 *
 *   rows = computed(() => this.data() ?? skeletonSamples(5, (i) => ({ name: 'Mara Ruiz', role: 'Design engineer' })));
 */
export function skeletonSamples<T>(count: number, sample: T | ((index: number) => T)): T[] {
  return Array.from({ length: count }, (_, i) => (typeof sample === 'function' ? (sample as (index: number) => T)(i) : sample));
}

/**
 * Regions whose delay ran out show their bones together in the next frame. Each region measures
 * its content, which is slow enough that separate timers would let a paint fall between regions
 * that started loading together.
 */
const dueRegions = new Set<() => void>();
function showNextFrame(show: () => void): void {
  if (!dueRegions.size) {
    requestAnimationFrame(() => {
      const due = [...dueRegions];
      dueRegions.clear();
      due.forEach((fn) => fn());
    });
  }
  dueRegions.add(show);
}

/** Highest positive z-index on `el` or its ancestors (minimum 1 = `--z-raised`), so portaled bones match dialogs and popovers. */
function stackZIndex(el: HTMLElement): number {
  let z = 1;
  for (let cur: HTMLElement | null = el; cur && cur !== document.documentElement; cur = cur.parentElement) {
    const val = parseInt(getComputedStyle(cur).zIndex, 10);
    if (!Number.isNaN(val) && val > z) z = val;
  }
  return z;
}

/** Intersects the viewport bounds of every overflow-clipping ancestor of `el`. */
function ancestorClip(el: HTMLElement): { left: number; top: number; right: number; bottom: number } | null {
  let clip: { left: number; top: number; right: number; bottom: number } | null = null;
  for (let cur = el.parentElement; cur && cur !== document.documentElement; cur = cur.parentElement) {
    const cs = getComputedStyle(cur);
    if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
    const r = cur.getBoundingClientRect();
    clip = clip
      ? {
          left: Math.max(clip.left, r.left),
          top: Math.max(clip.top, r.top),
          right: Math.min(clip.right, r.right),
          bottom: Math.min(clip.bottom, r.bottom),
        }
      : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }
  return clip;
}

/**
 * Turns real content into its own skeleton while `ruSkeleton` is true. The content keeps its layout,
 * invisible, and each line of text, image, icon, avatar and control is drawn as a bone of the same
 * size and corners, so nothing moves when the data arrives. Render the content with sample data
 * while loading (see `skeletonSamples`). One light sweep crosses every bone of the region; it holds
 * still at Instant. When loading ends, the bones dissolve from one side (`ruSkeletonFrom`, top by
 * default) and the content sharpens in where each bone was.
 *
 *   <article [ruSkeleton]="loading()">…</article>
 *   <span ruSkeletonSkip>Revenue</span>     stays as it is while loading
 *   <div ruBone="50%">…</div>               one bone for the whole element, with its own radius
 *
 * A short delay (`ruSkeletonDelay`, default 150 ms) prevents fast loads from flashing bones, and
 * `ruSkeletonMinDuration` (default 400 ms) keeps bones visible long enough not to blink once shown.
 * Both remain active at Instant so reduced-motion users never get rapid flicker. The bone layer is
 * portaled onto `document.body` so the host's child list (`:last-child`) and stacking are untouched.
 *
 * The region is `aria-busy` while loading; the sample content is inert and the bones are hidden
 * from assistive tech.
 */
@Directive({
  selector: '[ruSkeleton]',
  exportAs: 'ruSkeleton',
})
export class RuAutoSkeleton {
  readonly loading = input(false, { alias: 'ruSkeleton', transform: booleanAttribute });
  /** Wait this long (ms) before showing bones, so fast loads never flash. */
  readonly delay = input(150, { alias: 'ruSkeletonDelay', transform: numberAttribute });
  /** Once bones appear, keep them at least this long (ms) so they never blink. */
  readonly minDuration = input(400, { alias: 'ruSkeletonMinDuration', transform: numberAttribute });
  /** Where the content comes in from when loading ends: a side, or `center` to spread out from the middle. */
  readonly from = input<RuSkeletonFrom>('top', { alias: 'ruSkeletonFrom' });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  private bones: ComponentRef<RuBones> | null = null;
  private covered: HTMLElement[] = [];
  private inert: HTMLElement[] = [];
  private savedTabIndex: string | null | undefined;
  private animations: Animation[] = [];
  private frame = 0;
  private delayTimer: ReturnType<typeof setTimeout> | undefined;
  private minTimer: ReturnType<typeof setTimeout> | undefined;
  private shownAt = 0;
  private tracking = false;
  /** The first run hides sample data during the delay; later loads keep existing content calm until delay elapses. */
  private initial = true;

  private readonly resize = new ResizeObserver(() => this.schedule());
  private readonly layoutShift = new ResizeObserver(() => this.syncLayer());
  private readonly mutations = new MutationObserver(() => this.schedule());
  private readonly onScroll = () => this.syncLayer();
  private readonly onResize = () => this.schedule();

  constructor() {
    inject(RuSkeletonStyleLoader).load();
    afterRenderEffect({
      write: () => {
        const loading = this.loading();
        untracked(() => (loading ? this.startLoad() : this.endLoad()));
        this.initial = false;
      },
    });
    inject(DestroyRef).onDestroy(() => this.finish());
  }

  private get state(): string | null {
    return this.host.getAttribute(STATE_ATTR);
  }

  /** Bones are up: fully (`loading`) or still fading in over the content (`cover`). */
  private get boned(): boolean {
    const state = this.state;
    return state === 'loading' || state === 'cover';
  }

  private setState(state: 'pending' | 'cover' | 'loading' | 'reveal-measure' | 'reveal' | null): void {
    if (state) this.host.setAttribute(STATE_ATTR, state);
    else this.host.removeAttribute(STATE_ATTR);
    if (state === 'pending' || state === 'cover' || state === 'loading') this.host.setAttribute('aria-busy', 'true');
    else this.host.removeAttribute('aria-busy');
  }

  private startLoad(): void {
    this.clearMinTimer();
    const cur = this.state;
    if (this.boned) return;
    if (cur === 'reveal') {
      // Mid-reveal: bones are still on screen, so go straight back to loading without a delay.
      this.showBones(false);
      return;
    }
    const wait = Math.max(0, this.delay());
    if (!wait) {
      this.showBones(!this.initial);
      return;
    }
    if (this.delayTimer) return;
    // Initial mount likely renders placeholder sample data: hide it during the delay so fake text never flashes.
    // Later reloads keep the already-shown real content calm until the delay elapses.
    const fadeIn = !this.initial;
    if (this.initial) {
      this.setState('pending');
      this.setInert();
    } else {
      this.host.setAttribute('aria-busy', 'true');
    }
    // The timer stays set until the frame that shows the bones, so a load that ends in between is
    // still read as one that never showed them.
    const timer = setTimeout(
      () =>
        showNextFrame(() => {
          if (this.delayTimer !== timer) return;
          this.delayTimer = undefined;
          if (this.loading()) this.showBones(fadeIn);
        }),
      wait,
    );
    this.delayTimer = timer;
  }

  private endLoad(): void {
    if (this.delayTimer) {
      this.clearDelayTimer();
      this.release();
      this.setState(null);
      return;
    }
    if (!this.boned) return;
    const min = Math.max(0, this.minDuration());
    const remaining = min - (performance.now() - this.shownAt);
    if (remaining > 0) {
      this.clearMinTimer();
      this.minTimer = setTimeout(() => {
        this.minTimer = undefined;
        if (!this.loading()) this.reveal();
      }, remaining);
      return;
    }
    this.reveal();
  }

  private showBones(fadeIn: boolean): void {
    this.clearDelayTimer();
    this.stopAnimations();
    const fade = fadeIn ? this.motion.ms(RU_DURATION.hover) : 0;
    this.setState(fade ? 'cover' : 'loading');
    this.shownAt = performance.now();
    this.bones ??= this.createBones();
    this.startTracking();
    this.measure();
    this.resize.observe(this.host);
    this.mutations.observe(this.host, { childList: true, subtree: true, characterData: true });
    document.fonts?.ready.then(() => this.schedule());
    if (fade) this.crossFade(this.bones.location.nativeElement, fade);
  }

  /**
   * A reload: the bones fade in over the content while it fades out beneath them, so the region is
   * never empty. The loading CSS hides content with `!important`, which animations cannot override,
   * so it applies only once the fade is done.
   */
  private crossFade(layer: HTMLElement, duration: number): void {
    const options = { duration, easing: RU_EASE.out, fill: 'forwards' as const };
    const bones = layer.animate([{ opacity: 0 }, {}], options);
    this.track(bones);
    revealPieces(this.host, layer).forEach((piece) =>
      this.track(piece.el.animate(piece.block ? [{}, { opacity: 0 }] : [{}, { color: 'transparent' }], options)),
    );
    bones.finished.then(() => {
      if (this.state !== 'cover') return;
      this.setState('loading');
      this.stopAnimations();
    }, () => {});
  }

  private createBones(): ComponentRef<RuBones> {
    const el = document.createElement('ru-bones');
    const ref = createComponent(RuBones, { environmentInjector: this.environmentInjector, elementInjector: this.injector, hostElement: el });
    ref.setInput('ruShape', ref.instance.kind);
    this.appRef.attachView(ref.hostView);
    document.body.append(el);
    ref.changeDetectorRef.detectChanges();
    return ref;
  }

  private startTracking(): void {
    if (this.tracking) return;
    this.tracking = true;
    window.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
    window.addEventListener('resize', this.onResize, { passive: true });
    this.layoutShift.observe(document.body);
  }

  private stopTracking(): void {
    if (!this.tracking) return;
    this.tracking = false;
    window.removeEventListener('scroll', this.onScroll, { capture: true });
    window.removeEventListener('resize', this.onResize);
    this.layoutShift.disconnect();
  }

  /** Positions the portaled bone layer over the host, clipped to scrolling ancestors, mirroring theme and stacking. */
  private syncLayer(): void {
    const layer = this.bones?.location.nativeElement as HTMLElement | undefined;
    if (!layer) return;
    if (!this.host.isConnected) {
      layer.style.visibility = 'hidden';
      return;
    }
    const rect = this.host.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      layer.style.visibility = 'hidden';
      return;
    }
    const clip = ancestorClip(this.host);
    let clipPath = '';
    if (clip) {
      if (clip.right <= rect.left || clip.left >= rect.right || clip.bottom <= rect.top || clip.top >= rect.bottom) {
        layer.style.visibility = 'hidden';
        return;
      }
      const ct = Math.max(0, clip.top - rect.top);
      const cr = Math.max(0, rect.right - clip.right);
      const cb = Math.max(0, rect.bottom - clip.bottom);
      const cl = Math.max(0, clip.left - rect.left);
      if (ct > 0 || cr > 0 || cb > 0 || cl > 0) clipPath = `inset(${ct}px ${cr}px ${cb}px ${cl}px)`;
    }
    layer.style.visibility = 'visible';
    layer.style.left = `${rect.left}px`;
    layer.style.top = `${rect.top}px`;
    layer.style.width = `${rect.width}px`;
    layer.style.height = `${rect.height}px`;
    layer.style.zIndex = `${stackZIndex(this.host)}`;
    layer.style.clipPath = clipPath;
    // The layer inherits the page theme from <html>; copy only a nested themed section's, so a theme
    // switch on <html> is never pinned by a stale copy.
    const themed = this.host.closest('[data-theme]');
    const theme = themed && themed !== document.documentElement ? themed.getAttribute('data-theme') : null;
    if (theme) layer.setAttribute('data-theme', theme);
    else layer.removeAttribute('data-theme');
  }

  /** Re-reads the content on the next frame; several changes in one frame cost one read. */
  private schedule(): void {
    if (this.frame || this.state !== 'loading') return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.state === 'loading') this.measure();
    });
  }

  private measure(): void {
    const bones = this.bones;
    if (!bones) return;
    this.syncLayer();
    // Unmark first, so blocks hidden by the last read are read as they are now.
    this.covered.forEach((el) => el.removeAttribute(COVERED_ATTR));
    const measured = measureBones(this.host, bones.location.nativeElement);
    this.covered = measured.covered;
    this.covered.forEach((el) => el.setAttribute(COVERED_ATTR, ''));
    this.setInert();
    bones.instance.draw(measured.bones);
  }

  /**
   * The sample content cannot be focused, clicked or read while loading; only the region's busy
   * state and any `[ruSkeletonSkip]` controls stay reachable.
   */
  private setInert(): void {
    if (this.savedTabIndex === undefined) {
      const tag = this.host.localName;
      const hadTab = this.host.getAttribute('tabindex');
      if (FOCUSABLE_TAGS.has(tag) || (hadTab !== null && parseInt(hadTab, 10) >= 0)) {
        this.savedTabIndex = hadTab;
        this.host.setAttribute('tabindex', '-1');
      }
    }
    const mark = (parent: Element) => {
      for (const child of parent.children) {
        if (!(child instanceof HTMLElement) || child.inert) continue;
        if (child.hasAttribute(SKIP_ATTR)) continue;
        if (child.querySelector(`[${SKIP_ATTR}]`)) {
          mark(child);
          continue;
        }
        child.inert = true;
        this.inert.push(child);
      }
    };
    mark(this.host);
  }

  /** Loading ended: the bones dissolve from the `from` side while the content sharpens in behind them. */
  private reveal(): void {
    if (!this.boned) return;
    // Loading may end while the bones still fade in: their cross-fade gives way to the reveal.
    this.stopAnimations();
    this.release();
    const layer = this.bones?.location.nativeElement as HTMLElement | undefined;
    const spread = this.motion.ms(RU_DURATION.move);
    const enter = this.motion.ms(RU_DURATION.enter);
    if (!layer || !enter) {
      this.finish();
      return;
    }
    this.syncLayer();
    // Disable CSS transitions synchronously while reading target colors, so elements with
    // `transition: color` (like list rows) report their true final color instead of `transparent`.
    this.setState('reveal-measure');
    const width = layer.offsetWidth || 1;
    const height = layer.offsetHeight || 1;
    const from = this.from();
    const pieces = revealPieces(this.host, layer);
    const colors = pieces.map((p) => (p.block ? '' : getComputedStyle(p.el).color));
    this.setState('reveal');
    pieces.forEach((piece, i) => {
      const options = { duration: enter, delay: spread * revealAt(piece.box, from, width, height), easing: RU_EASE.out, fill: 'backwards' as const };
      const keyframes = piece.block
        ? [{ opacity: 0, filter: `blur(${BLOCK_BLUR}px)` }, { opacity: 1, filter: 'blur(0px)' }]
        : [
            { color: 'transparent', textShadow: `0 0 ${TEXT_BLUR}px transparent` },
            { offset: 0.25, color: 'transparent', textShadow: `0 0 ${TEXT_BLUR}px ${colors[i]}` },
            { color: colors[i], textShadow: `0 0 0 transparent` },
          ];
      this.track(piece.el.animate(keyframes, options));
    });
    // A soft front passes over the bones in step with the pieces: a bone starts to go as its piece
    // starts to come in, and is gone in a hover's time, while the piece eases in behind it.
    const fade = this.motion.ms(RU_DURATION.hover);
    const front = this.sweepFront(layer, from, width, height, spread, fade);
    this.track(front);
    front.finished.then(() => this.finish(), () => {});
  }

  /**
   * The mask that clears the bones: a linear front from a side, or a growing hole from the middle.
   * Its leading edge travels the region in `spread`, and each bone is gone `fade` after it reaches it.
   */
  private sweepFront(layer: HTMLElement, from: RuSkeletonFrom, width: number, height: number, spread: number, fade: number): Animation {
    const timing = { duration: spread + fade, easing: 'linear', fill: 'forwards' as const };
    if (from === 'center') {
      const reach = Math.hypot(width, height) / 2;
      const band = spread ? (reach * fade) / spread : reach;
      // The hole is a disc excluded from a solid layer; its soft rim is the band.
      const end = 2 * (reach + band);
      Object.assign(layer.style, {
        maskImage: `linear-gradient(#000 0 0), radial-gradient(closest-side, #000 calc(100% - ${band}px), transparent)`,
        maskComposite: 'exclude',
        maskRepeat: 'no-repeat',
        maskPosition: 'center',
      });
      return layer.animate([{ maskSize: '100% 100%, 0px 0px' }, { maskSize: `100% 100%, ${end}px ${end}px` }], timing);
    }
    const vertical = from === 'top' || from === 'bottom';
    const length = vertical ? height : width;
    const band = spread ? (length * fade) / spread : length;
    const toward = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[from];
    // Clear for `length`, then the soft band, then solid for `length`; it slides from solid to clear.
    const travel = length + band;
    const [start, end] = from === 'top' || from === 'left' ? [-travel, 0] : [0, -travel];
    const at = (p: number) => (vertical ? `0 ${p}px` : `${p}px 0`);
    Object.assign(layer.style, {
      maskImage: `linear-gradient(to ${toward}, transparent ${length}px, #000 ${travel}px)`,
      maskSize: vertical ? `100% ${2 * length + band}px` : `${2 * length + band}px 100%`,
      maskRepeat: 'no-repeat',
    });
    return layer.animate([{ maskPosition: at(start) }, { maskPosition: at(end) }], timing);
  }

  /** Lifts the loading state from the content: marks, inert and observers. */
  private release(): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.resize.disconnect();
    this.mutations.disconnect();
    this.covered.forEach((el) => el.removeAttribute(COVERED_ATTR));
    this.covered = [];
    this.inert.forEach((el) => (el.inert = false));
    this.inert = [];
    if (this.savedTabIndex !== undefined) {
      if (this.savedTabIndex === null) this.host.removeAttribute('tabindex');
      else this.host.setAttribute('tabindex', this.savedTabIndex);
      this.savedTabIndex = undefined;
    }
  }

  private finish(): void {
    this.clearDelayTimer();
    this.clearMinTimer();
    this.stopAnimations();
    this.release();
    this.stopTracking();
    this.setState(null);
    if (this.bones) {
      this.appRef.detachView(this.bones.hostView);
      this.bones.destroy();
      this.bones.location.nativeElement.remove();
      this.bones = null;
    }
  }

  private clearDelayTimer(): void {
    if (!this.delayTimer) return;
    clearTimeout(this.delayTimer);
    this.delayTimer = undefined;
  }

  private clearMinTimer(): void {
    if (!this.minTimer) return;
    clearTimeout(this.minTimer);
    this.minTimer = undefined;
  }

  private track(animation: Animation): void {
    this.animations.push(animation);
    const fill = animation.effect?.getTiming().fill;
    // Keep forward-filling animations tracked so `stopAnimations()` always cancels their held end state.
    if (fill !== 'forwards' && fill !== 'both') {
      animation.finished.then(() => (this.animations = this.animations.filter((a) => a !== animation)), () => {});
    }
  }

  private stopAnimations(): void {
    this.animations.forEach((a) => a.cancel());
    this.animations = [];
    const layer = this.bones?.location.nativeElement as HTMLElement | undefined;
    if (layer) Object.assign(layer.style, { maskImage: '', maskSize: '', maskRepeat: '', maskPosition: '', maskComposite: '' });
  }
}
