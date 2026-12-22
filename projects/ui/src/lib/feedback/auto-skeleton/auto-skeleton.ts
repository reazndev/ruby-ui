import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  ApplicationRef,
  booleanAttribute,
  type ComponentRef,
  createComponent,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  Injector,
  input,
  numberAttribute,
  PLATFORM_ID,
  untracked,
} from '@angular/core';

import { RubyBones } from './bones';
import { COVERED_ATTR, measureBones, revealPieces, SKIP_ATTR } from './measure';
import {
  type Placement,
  readStacking,
  showNextFrame,
  type Stacking,
  track,
  untrack,
} from './placement';
import { revealAt, sweepFront } from './reveal';
import { injectRubyDefaults } from '../../foundations/config/defaults';
import { cancelAnimations } from '../../foundations/dom';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { requireElement } from '../../foundations/targets';
import { RubySkeletonStyleLoader } from '../skeleton-styles';

/** Host state for the global skeleton CSS: `pending` hides initial sample data, `loading` shows bones, `reveal` lets content in. */
const STATE_ATTR = 'data-ruby-skeleton';
/** A blurred glyph sharpens into the text: the text shadow's blur radius at the start, in px. */
const TEXT_BLUR = 3;
/** Blocks (buttons, images, avatars) come in from this blur, in px. */
const BLOCK_BLUR = 1.8;
const FOCUSABLE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary']);

/** The side the content comes in from when loading ends; `center` spreads out from the middle. */
export type RubySkeletonFrom = 'top' | 'bottom' | 'left' | 'right' | 'center';

function isSampleFactory<T>(sample: T | ((i: number) => T)): sample is (i: number) => T {
  return typeof sample === 'function';
}

function layerOf(bones: ComponentRef<RubyBones>): HTMLElement {
  return requireElement(bones.location.nativeElement, HTMLElement);
}

/**
 * Sample items for content that does not exist yet, so a list or table can lay out its rows while
 * loading. Each sample's text sets the length of its bar.
 *
 *   rows = computed(() => this.data() ?? skeletonSamples(5, (i) => ({ name: 'Deniz Wiker', role: 'Design engineer' })));
 */
export function skeletonSamples<T>(count: number, sample: T | ((index: number) => T)): T[] {
  if (isSampleFactory(sample)) {
    return Array.from({ length: count }, (_, i) => sample(i));
  }
  return Array.from({ length: count }, () => sample);
}

/**
 * Turns real content into its own skeleton while `rubySkeleton` is true. The content keeps its layout,
 * invisible, and each line of text, image, icon, avatar and control is drawn as a bone of the same
 * size and corners, so nothing moves when the data arrives. Render the content with sample data
 * while loading (see `skeletonSamples`). One light sweep crosses every bone of the region; it holds
 * still at Instant. When loading ends, the bones dissolve from one side (`rubySkeletonFrom`, top by
 * default) and the content sharpens in where each bone was.
 *
 *   <article [rubySkeleton]="loading()">…</article>
 *   <span rubySkeletonSkip>Revenue</span>     stays as it is while loading
 *   <div rubyBone="50%">…</div>               one bone for the whole element, with its own radius
 *
 * A short delay (`rubySkeletonDelay`, default 150 ms) prevents fast loads from flashing bones, and
 * `rubySkeletonMinDuration` (default 400 ms) keeps bones visible long enough not to blink once shown.
 * Both remain active at Instant so reduced-motion users never get rapid flicker. The bone layer is
 * portaled onto `document.body` so the host's child list (`:last-child`) and stacking are untouched.
 *
 * The region is `aria-busy` while loading; the sample content is inert and the bones are hidden
 * from assistive tech.
 */
@Directive({
  selector: '[rubySkeleton]',
  exportAs: 'rubySkeleton',
})
export class RubyAutoSkeleton {
  readonly loading = input(false, { alias: 'rubySkeleton', transform: booleanAttribute });
  /** Wait this long (ms) before showing bones, so fast loads never flash. */
  readonly delay = input(injectRubyDefaults('autoSkeleton').delay ?? 150, {
    alias: 'rubySkeletonDelay',
    transform: numberAttribute,
  });
  /** Once bones appear, keep them at least this long (ms) so they never blink. */
  readonly minDuration = input(injectRubyDefaults('autoSkeleton').minDuration ?? 400, {
    alias: 'rubySkeletonMinDuration',
    transform: numberAttribute,
  });
  /** Where the content comes in from when loading ends: a side, or `center` to spread out from the middle. */
  readonly from = input<RubySkeletonFrom>('top', { alias: 'rubySkeletonFrom' });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  private bones: ComponentRef<RubyBones> | null = null;
  private covered: Element[] = [];
  private inert: HTMLElement[] = [];
  private savedTabIndex: string | null | undefined;
  private animations: Animation[] = [];
  private frame = 0;
  private delayTimer: ReturnType<typeof setTimeout> | undefined;
  private minTimer: ReturnType<typeof setTimeout> | undefined;
  private shownAt = 0;
  private stacking: Stacking | null = null;
  /** The first run hides sample data during the delay; later loads keep existing content calm until delay elapses. */
  private initial = true;

  // Made on first show: the directive also runs on the server, which has neither observer.
  private resize?: ResizeObserver;
  private mutations?: MutationObserver;

  private readonly layerStyle = new Map<string, string>();

  constructor() {
    inject(RubySkeletonStyleLoader).load();
    afterRenderEffect({
      write: () => {
        const loading = this.loading();
        untracked(() => (loading ? this.startLoad() : this.endLoad()));
        this.initial = false;
      },
    });
    inject(DestroyRef).onDestroy(() => this.finish());
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      // The server draws no bones: hide the sample content until the browser takes over.
      effect(() => this.setState(this.loading() ? 'pending' : null));
    }
  }

  private get state(): string | null {
    return this.host.getAttribute(STATE_ATTR);
  }

  /** Bones are up: fully (`loading`) or still fading in over the content (`cover`). */
  private get boned(): boolean {
    const state = this.state;
    return state === 'loading' || state === 'cover';
  }

  private setState(
    state: 'pending' | 'cover' | 'loading' | 'reveal-measure' | 'reveal' | null,
  ): void {
    if (state !== null) {
      this.host.setAttribute(STATE_ATTR, state);
    } else {
      this.host.removeAttribute(STATE_ATTR);
    }
    if (state === 'pending' || state === 'cover' || state === 'loading') {
      this.host.setAttribute('aria-busy', 'true');
    } else {
      this.host.removeAttribute('aria-busy');
    }
  }

  private startLoad(): void {
    this.clearMinTimer();
    const cur = this.state;
    if (this.boned) {
      return;
    }
    if (cur === 'reveal') {
      // Mid-reveal: bones are still on screen, so go straight back to loading without a delay.
      this.showBones(false);
      return;
    }
    const wait = Math.max(0, this.delay());
    if (wait === 0) {
      this.showBones(!this.initial);
      return;
    }
    if (this.delayTimer !== undefined) {
      return;
    }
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
          if (this.delayTimer !== timer) {
            return;
          }
          this.delayTimer = undefined;
          if (this.loading()) {
            this.showBones(fadeIn);
          }
        }),
      wait,
    );
    this.delayTimer = timer;
  }

  private endLoad(): void {
    if (this.delayTimer !== undefined) {
      this.clearDelayTimer();
      this.release();
      this.setState(null);
      return;
    }
    if (!this.boned) {
      // The server rendered it loading, but the data is here on the first run in the browser.
      if (this.state === 'pending') {
        this.setState(null);
      }
      return;
    }
    const min = Math.max(0, this.minDuration());
    const remaining = min - (performance.now() - this.shownAt);
    if (remaining > 0) {
      this.clearMinTimer();
      this.minTimer = setTimeout(() => {
        this.minTimer = undefined;
        if (!this.loading()) {
          this.reveal();
        }
      }, remaining);
      return;
    }
    this.reveal();
  }

  private showBones(fadeIn: boolean): void {
    this.clearDelayTimer();
    this.stopAnimations();
    const fade = fadeIn ? this.motion.ms(RUBY_DURATION.hover) : 0;
    this.setState(fade !== 0 ? 'cover' : 'loading');
    this.shownAt = performance.now();
    this.bones ??= this.createBones();
    track(this);
    this.measure();
    (this.resize ??= new ResizeObserver(() => this.schedule())).observe(this.host);
    (this.mutations ??= new MutationObserver(() => this.schedule())).observe(this.host, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    if ('fonts' in document) {
      document.fonts.ready
        .then(() => this.schedule())
        .catch((error: unknown) => reportError(error));
    }
    if (fade !== 0) {
      this.crossFade(layerOf(this.bones), fade);
    }
  }

  /**
   * A reload: the bones fade in over the content while it fades out beneath them, so the region is
   * never empty. The loading CSS hides content with `!important`, which animations cannot override,
   * so it applies only once the fade is done.
   */
  private crossFade(layer: HTMLElement, duration: number): void {
    const options = { duration, easing: RUBY_EASE.out, fill: 'forwards' as const };
    const bones = layer.animate([{ opacity: 0 }, {}], options);
    this.track(bones);
    revealPieces(this.host, layer).forEach((piece) =>
      this.track(
        piece.el.animate(
          piece.block ? [{}, { opacity: 0 }] : [{}, { color: 'transparent' }],
          options,
        ),
      ),
    );
    bones.finished.then(
      () => {
        if (this.state !== 'cover') {
          return;
        }
        this.setState('loading');
        this.stopAnimations();
      },
      () => {
        /* A cancelled animation has no completion work. */
      },
    );
  }

  private createBones(): ComponentRef<RubyBones> {
    const el = document.createElement('ruby-bones');
    const ref = createComponent(RubyBones, {
      environmentInjector: this.environmentInjector,
      elementInjector: this.injector,
      hostElement: el,
    });
    ref.setInput('rubyShape', ref.instance.kind);
    this.appRef.attachView(ref.hostView);
    document.body.append(el);
    ref.changeDetectorRef.detectChanges();
    return ref;
  }

  /** @internal Where the layer goes now: the host's box, cut by clipping ancestors. Reads layout only. */
  readPlacement(): Placement {
    if (!this.bones || !this.host.isConnected) {
      return null;
    }
    const rect = this.host.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      return null;
    }
    let left = rect.left;
    let top = rect.top;
    let right = rect.right;
    let bottom = rect.bottom;
    for (const clipper of this.stacking?.clippers ?? []) {
      const r = clipper.getBoundingClientRect();
      left = Math.max(left, r.left);
      top = Math.max(top, r.top);
      right = Math.min(right, r.right);
      bottom = Math.min(bottom, r.bottom);
    }
    if (right <= left || bottom <= top) {
      return null;
    }
    const inset = [top - rect.top, rect.right - right, rect.bottom - bottom, left - rect.left];
    const clipPath = inset.some((v) => v > 0)
      ? `inset(${inset.map((v) => `${v}px`).join(' ')})`
      : '';
    return { rect, clipPath };
  }

  /**
   * @internal Moves the portaled layer over the host, mirroring stacking and a nested theme. Writes
   * only, and only what changed: while scrolling just `left` and `top` move.
   */
  writePlacement(placement: Placement): void {
    const layer = this.bones ? layerOf(this.bones) : undefined;
    if (!layer) {
      return;
    }
    if (!placement) {
      this.setLayerStyle(layer, 'visibility', 'hidden');
      return;
    }
    const { rect, clipPath } = placement;
    this.setLayerStyle(layer, 'visibility', 'visible');
    // `left`/`top`, not `translate`: a transform rasterises the bones' edges differently from the
    // content they stand in for. The layer is fixed, so moving it lays out only itself.
    this.setLayerStyle(layer, 'left', `${rect.left}px`);
    this.setLayerStyle(layer, 'top', `${rect.top}px`);
    this.setLayerStyle(layer, 'width', `${rect.width}px`);
    this.setLayerStyle(layer, 'height', `${rect.height}px`);
    this.setLayerStyle(layer, 'z-index', `${this.stacking?.zIndex ?? 1}`);
    this.setLayerStyle(layer, 'clip-path', clipPath);
    const theme = this.stacking?.theme ?? null;
    if (layer.getAttribute('data-theme') === theme) {
      return;
    }
    if (theme !== null && theme !== '') {
      layer.setAttribute('data-theme', theme);
    } else {
      layer.removeAttribute('data-theme');
    }
  }
  private setLayerStyle(layer: HTMLElement, property: string, value: string): void {
    if (this.layerStyle.get(property) === value) {
      return;
    }
    this.layerStyle.set(property, value);
    layer.style.setProperty(property, value);
  }

  private syncLayer(): void {
    this.writePlacement(this.readPlacement());
  }

  /** @internal Re-reads the content on the next frame; several changes in one frame cost one read. */
  schedule(): void {
    if (this.frame !== 0 || this.state !== 'loading') {
      return;
    }
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.state === 'loading') {
        this.measure();
      }
    });
  }

  private measure(): void {
    const bones = this.bones;
    if (!bones) {
      return;
    }
    this.stacking = readStacking(this.host);
    this.syncLayer();
    // Unmark first, so blocks hidden by the last read are read as they are now.
    this.covered.forEach((el) => el.removeAttribute(COVERED_ATTR));
    const measured = measureBones(this.host, layerOf(bones));
    this.covered = measured.covered;
    this.covered.forEach((el) => el.setAttribute(COVERED_ATTR, ''));
    this.setInert();
    bones.instance.draw(measured.bones);
  }

  /**
   * The sample content cannot be focused, clicked or read while loading; only the region's busy
   * state and any `[rubySkeletonSkip]` controls stay reachable.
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
        if (!(child instanceof HTMLElement) || child.inert) {
          continue;
        }
        if (child.hasAttribute(SKIP_ATTR)) {
          continue;
        }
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
    if (!this.boned) {
      return;
    }
    // Loading may end while the bones still fade in: their cross-fade gives way to the reveal.
    this.stopAnimations();
    this.release();
    const layer = this.bones ? layerOf(this.bones) : undefined;
    const spread = this.motion.ms(RUBY_DURATION.move);
    const enter = this.motion.ms(RUBY_DURATION.enter);
    if (!layer || enter === 0) {
      this.finish();
      return;
    }
    this.syncLayer();
    // Disable CSS transitions synchronously while reading target colors, so elements with
    // `transition: color` (like list rows) report their true final color instead of `transparent`.
    this.setState('reveal-measure');
    const width = nonZeroOr(layer.offsetWidth, 1);
    const height = nonZeroOr(layer.offsetHeight, 1);
    const from = this.from();
    const pieces = revealPieces(this.host, layer);
    const colors = pieces.map((p) => (p.block ? '' : getComputedStyle(p.el).color));
    this.setState('reveal');
    const arrivals = pieces.map((piece, i) => {
      const options = {
        duration: enter,
        delay: spread * revealAt(piece.box, from, width, height),
        easing: RUBY_EASE.out,
        fill: 'backwards' as const,
      };
      const keyframes = piece.block
        ? [
            { opacity: 0, filter: `blur(${BLOCK_BLUR}px)` },
            { opacity: 1, filter: 'blur(0px)' },
          ]
        : [
            { color: 'transparent', textShadow: `0 0 ${TEXT_BLUR}px transparent` },
            { offset: 0.25, color: 'transparent', textShadow: `0 0 ${TEXT_BLUR}px ${colors[i]}` },
            { color: colors[i], textShadow: `0 0 0 transparent` },
          ];
      const animation = piece.el.animate(keyframes, options);
      this.track(animation);
      return animation;
    });
    // A soft front passes over the bones in step with the pieces: a bone starts to go as its piece
    // starts to come in, and is gone in a hover's time, while the piece eases in behind it.
    const fade = this.motion.ms(RUBY_DURATION.hover);
    const front = sweepFront(layer, from, width, height, spread, fade);
    this.track(front);
    // Finish only once the last piece has eased in: finishing cancels whatever is still running.
    // A cancel (loading again) rejects, and the new state owns the region.
    Promise.all([front, ...arrivals].map((a) => a.finished)).then(
      () => this.finish(),
      () => {
        /* A cancelled animation has no completion work. */
      },
    );
  }

  /** Lifts the loading state from the content: marks, inert and observers. */
  private release(): void {
    if (this.frame !== 0) {
      cancelAnimationFrame(this.frame);
    }
    this.frame = 0;
    this.resize?.disconnect();
    this.mutations?.disconnect();
    this.covered.forEach((el) => el.removeAttribute(COVERED_ATTR));
    this.covered = [];
    for (const el of this.inert) {
      el.inert = false;
    }
    this.inert = [];
    if (this.savedTabIndex !== undefined) {
      if (this.savedTabIndex === null) {
        this.host.removeAttribute('tabindex');
      } else {
        this.host.setAttribute('tabindex', this.savedTabIndex);
      }
      this.savedTabIndex = undefined;
    }
  }

  private finish(): void {
    this.clearDelayTimer();
    this.clearMinTimer();
    this.stopAnimations();
    this.release();
    untrack(this);
    this.stacking = null;
    this.setState(null);
    if (this.bones) {
      this.appRef.detachView(this.bones.hostView);
      this.bones.destroy();
      layerOf(this.bones).remove();
      this.bones = null;
      this.layerStyle.clear();
    }
  }

  private clearDelayTimer(): void {
    if (this.delayTimer === undefined) {
      return;
    }
    clearTimeout(this.delayTimer);
    this.delayTimer = undefined;
  }

  private clearMinTimer(): void {
    if (this.minTimer === undefined) {
      return;
    }
    clearTimeout(this.minTimer);
    this.minTimer = undefined;
  }

  private track(animation: Animation): void {
    this.animations.push(animation);
    const fill = animation.effect?.getTiming().fill;
    // Keep forward-filling animations tracked so `stopAnimations()` always cancels their held end state.
    if (fill !== 'forwards' && fill !== 'both') {
      animation.finished.then(
        () => (this.animations = this.animations.filter((a) => a !== animation)),
        () => {
          /* A cancelled animation has no completion work. */
        },
      );
    }
  }

  private stopAnimations(): void {
    cancelAnimations(this.animations);
    this.animations = [];
    const layer = this.bones ? layerOf(this.bones) : undefined;
    if (layer) {
      Object.assign(layer.style, {
        maskImage: '',
        maskSize: '',
        maskRepeat: '',
        maskPosition: '',
        maskComposite: '',
      });
    }
  }
}
