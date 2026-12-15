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
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../../foundations/motion/motion';
import { RubySkeletonStyleLoader } from '../skeleton-styles';
import { RubyBones } from './bones';
import { COVERED_ATTR, Rect, SKIP_ATTR, measureBones, revealPieces } from './measure';
import { cancelAnimations } from '../../foundations/dom';

/** Host state for the global skeleton CSS: `pending` hides initial sample data, `loading` shows bones, `reveal` lets content in. */
const STATE_ATTR = 'data-ruby-skeleton';
/** A blurred glyph sharpens into the text: the text shadow's blur radius at the start, in px. */
const TEXT_BLUR = 3;
/** Blocks (buttons, images, avatars) come in from this blur, in px. */
const BLOCK_BLUR = 1.8;
const FOCUSABLE_TAGS = new Set(['a', 'button', 'input', 'select', 'textarea', 'summary']);

/** The side the content comes in from when loading ends; `center` spreads out from the middle. */
export type RubySkeletonFrom = 'top' | 'bottom' | 'left' | 'right' | 'center';

/** How far along the reveal a box starts, 0 to 1: its nearest edge's distance from where the reveal starts. */
function revealAt(box: Rect, from: RubySkeletonFrom, width: number, height: number): number {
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
 *   rows = computed(() => this.data() ?? skeletonSamples(5, (i) => ({ name: 'Deniz Wiker', role: 'Design engineer' })));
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

/** What the bone layer copies from the host's ancestors. Styles, so read once per measure, not per scroll. */
interface Stacking {
  /** Highest positive z-index on the host or its ancestors (minimum 1 = `--z-raised`), so portaled bones match dialogs and popovers. */
  zIndex: number;
  /** Ancestors that clip overflow; the layer is cut to where they overlap. */
  clippers: HTMLElement[];
  /** A nested themed section's theme. The layer inherits <html>'s, so only a nested one is copied. */
  theme: string | null;
}

function readStacking(host: HTMLElement): Stacking {
  const root = document.documentElement;
  let zIndex = 1;
  const clippers: HTMLElement[] = [];
  for (let cur: HTMLElement | null = host; cur && cur !== root; cur = cur.parentElement) {
    const cs = getComputedStyle(cur);
    const z = parseInt(cs.zIndex, 10);
    if (!Number.isNaN(z) && z > zIndex) zIndex = z;
    if (cur !== host && (cs.overflowX !== 'visible' || cs.overflowY !== 'visible')) clippers.push(cur);
  }
  const themed = host.closest('[data-theme]');
  const theme = themed && themed !== root ? themed.getAttribute('data-theme') : null;
  return { zIndex, clippers, theme };
}

/** Where a layer goes: over `rect`, cut by `clipPath`; null hides it. */
type Placement = { rect: DOMRect; clipPath: string } | null;

/**
 * One set of listeners moves the bone layers of every loading region. All hosts are read first,
 * then every layer is written, so regions never force a layout one after another. Scroll events
 * already come at most once per frame and before paint, so the layers move in the same frame.
 */
const tracked = new Set<RubyAutoSkeleton>();
let bodyObserver: ResizeObserver | undefined;

function syncTracked(): void {
  const placements = [...tracked].map((region) => [region, region.readPlacement()] as const);
  placements.forEach(([region, placement]) => region.writePlacement(placement));
}

function remeasureTracked(): void {
  tracked.forEach((region) => region.schedule());
  syncTracked();
}

function track(region: RubyAutoSkeleton): void {
  if (!tracked.size) {
    window.addEventListener('scroll', syncTracked, { capture: true, passive: true });
    window.addEventListener('resize', remeasureTracked, { passive: true });
    bodyObserver = new ResizeObserver(syncTracked);
    bodyObserver.observe(document.body);
  }
  tracked.add(region);
}

function untrack(region: RubyAutoSkeleton): void {
  if (!tracked.delete(region) || tracked.size) return;
  window.removeEventListener('scroll', syncTracked, { capture: true });
  window.removeEventListener('resize', remeasureTracked);
  bodyObserver?.disconnect();
  bodyObserver = undefined;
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
  readonly delay = input(150, { alias: 'rubySkeletonDelay', transform: numberAttribute });
  /** Once bones appear, keep them at least this long (ms) so they never blink. */
  readonly minDuration = input(400, { alias: 'rubySkeletonMinDuration', transform: numberAttribute });
  /** Where the content comes in from when loading ends: a side, or `center` to spread out from the middle. */
  readonly from = input<RubySkeletonFrom>('top', { alias: 'rubySkeletonFrom' });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  private bones: ComponentRef<RubyBones> | null = null;
  private covered: HTMLElement[] = [];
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
    const fade = fadeIn ? this.motion.ms(RUBY_DURATION.hover) : 0;
    this.setState(fade ? 'cover' : 'loading');
    this.shownAt = performance.now();
    this.bones ??= this.createBones();
    track(this);
    this.measure();
    (this.resize ??= new ResizeObserver(() => this.schedule())).observe(this.host);
    (this.mutations ??= new MutationObserver(() => this.schedule())).observe(this.host, { childList: true, subtree: true, characterData: true });
    document.fonts?.ready.then(() => this.schedule());
    if (fade) this.crossFade(this.bones.location.nativeElement, fade);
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
      this.track(piece.el.animate(piece.block ? [{}, { opacity: 0 }] : [{}, { color: 'transparent' }], options)),
    );
    bones.finished.then(() => {
      if (this.state !== 'cover') return;
      this.setState('loading');
      this.stopAnimations();
    }, () => {});
  }

  private createBones(): ComponentRef<RubyBones> {
    const el = document.createElement('ruby-bones');
    const ref = createComponent(RubyBones, { environmentInjector: this.environmentInjector, elementInjector: this.injector, hostElement: el });
    ref.setInput('rubyShape', ref.instance.kind);
    this.appRef.attachView(ref.hostView);
    document.body.append(el);
    ref.changeDetectorRef.detectChanges();
    return ref;
  }

  /** @internal Where the layer goes now: the host's box, cut by clipping ancestors. Reads layout only. */
  readPlacement(): Placement {
    if (!this.bones || !this.host.isConnected) return null;
    const rect = this.host.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return null;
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
    if (right <= left || bottom <= top) return null;
    const inset = [top - rect.top, rect.right - right, rect.bottom - bottom, left - rect.left];
    const clipPath = inset.some((v) => v > 0) ? `inset(${inset.map((v) => `${v}px`).join(' ')})` : '';
    return { rect, clipPath };
  }

  /**
   * @internal Moves the portaled layer over the host, mirroring stacking and a nested theme. Writes
   * only, and only what changed: while scrolling just `left` and `top` move.
   */
  writePlacement(placement: Placement): void {
    const layer = this.bones?.location.nativeElement as HTMLElement | undefined;
    if (!layer) return;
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
    if (layer.getAttribute('data-theme') === theme) return;
    if (theme) layer.setAttribute('data-theme', theme);
    else layer.removeAttribute('data-theme');
  }

  private readonly layerStyle = new Map<string, string>();
  private setLayerStyle(layer: HTMLElement, property: string, value: string): void {
    if (this.layerStyle.get(property) === value) return;
    this.layerStyle.set(property, value);
    layer.style.setProperty(property, value);
  }

  private syncLayer(): void {
    this.writePlacement(this.readPlacement());
  }

  /** @internal Re-reads the content on the next frame; several changes in one frame cost one read. */
  schedule(): void {
    if (this.frame || this.state !== 'loading') return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (this.state === 'loading') this.measure();
    });
  }

  private measure(): void {
    const bones = this.bones;
    if (!bones) return;
    this.stacking = readStacking(this.host);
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
    const spread = this.motion.ms(RUBY_DURATION.move);
    const enter = this.motion.ms(RUBY_DURATION.enter);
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
    const arrivals = pieces.map((piece, i) => {
      const options = { duration: enter, delay: spread * revealAt(piece.box, from, width, height), easing: RUBY_EASE.out, fill: 'backwards' as const };
      const keyframes = piece.block
        ? [{ opacity: 0, filter: `blur(${BLOCK_BLUR}px)` }, { opacity: 1, filter: 'blur(0px)' }]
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
    const front = this.sweepFront(layer, from, width, height, spread, fade);
    this.track(front);
    // Finish only once the last piece has eased in: finishing cancels whatever is still running.
    // A cancel (loading again) rejects, and the new state owns the region.
    Promise.all([front, ...arrivals].map((a) => a.finished)).then(() => this.finish(), () => {});
  }

  /**
   * The mask that clears the bones: a linear front from a side, or a growing hole from the middle.
   * Its leading edge travels the region in `spread`, and each bone is gone `fade` after it reaches it.
   */
  private sweepFront(layer: HTMLElement, from: RubySkeletonFrom, width: number, height: number, spread: number, fade: number): Animation {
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
    this.resize?.disconnect();
    this.mutations?.disconnect();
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
    untrack(this);
    this.stacking = null;
    this.setState(null);
    if (this.bones) {
      this.appRef.detachView(this.bones.hostView);
      this.bones.destroy();
      this.bones.location.nativeElement.remove();
      this.bones = null;
      this.layerStyle.clear();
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
    cancelAnimations(this.animations);
    this.animations = [];
    const layer = this.bones?.location.nativeElement as HTMLElement | undefined;
    if (layer) Object.assign(layer.style, { maskImage: '', maskSize: '', maskRepeat: '', maskPosition: '', maskComposite: '' });
  }
}
