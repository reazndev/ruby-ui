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
  untracked,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { RuSkeletonStyleLoader } from '../skeleton-styles';
import { RuBones } from './bones';
import { COVERED_ATTR, measureBones, revealPieces } from './measure';

/** Host state for the global skeleton CSS: `loading` hides the content, `reveal` lets it in. */
const STATE_ATTR = 'data-ru-skeleton';
/** A blurred glyph sharpens into the text: the text shadow's blur radius at the start, in px. */
const TEXT_BLUR = 3;
/** Blocks (buttons, images, avatars) come in from this blur, in px. */
const BLOCK_BLUR = 1.8;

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
 * Turns real content into its own skeleton while `ruSkeleton` is true. The content keeps its layout,
 * invisible, and each line of text, image, icon, avatar and control is drawn as a bone of the same
 * size and corners, so nothing moves when the data arrives. Render the content with sample data
 * while loading (see `skeletonSamples`). One light sweep crosses every bone of the region; it holds
 * still at Instant. When loading ends, the bones dissolve top to bottom and the content sharpens in
 * where each bone was.
 *
 *   <article [ruSkeleton]="loading()">…</article>
 *   <span ruSkeletonSkip>Revenue</span>     stays as it is while loading
 *   <div ruBone="50%">…</div>               one bone for the whole element, with its own radius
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

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  private bones: ComponentRef<RuBones> | null = null;
  private covered: HTMLElement[] = [];
  private inert: HTMLElement[] = [];
  private animations: Animation[] = [];
  private frame = 0;
  /** The first run shows the skeleton as the page renders; later loads fade it in over shown content. */
  private initial = true;
  private readonly resize = new ResizeObserver(() => this.schedule());
  private readonly mutations = new MutationObserver((records) => {
    if (records.some((r) => !this.bones?.location.nativeElement.contains(r.target))) this.schedule();
  });

  constructor() {
    inject(RuSkeletonStyleLoader).load();
    afterRenderEffect({
      write: () => {
        const loading = this.loading();
        untracked(() => (loading ? this.load() : this.reveal()));
        this.initial = false;
      },
    });
    inject(DestroyRef).onDestroy(() => this.finish());
  }

  private get state(): string | null {
    return this.host.getAttribute(STATE_ATTR);
  }

  private setState(state: 'loading' | 'reveal' | null): void {
    if (state) this.host.setAttribute(STATE_ATTR, state);
    else this.host.removeAttribute(STATE_ATTR);
    if (state === 'loading') this.host.setAttribute('aria-busy', 'true');
    else this.host.removeAttribute('aria-busy');
  }

  private load(): void {
    const overContent = !this.initial && this.state === null;
    this.stopAnimations();
    this.setState('loading');
    this.bones ??= this.createBones();
    this.measure();
    this.resize.observe(this.host);
    this.mutations.observe(this.host, { childList: true, subtree: true, characterData: true });
    document.fonts?.ready.then(() => this.schedule());
    if (overContent) {
      this.track(this.bones.location.nativeElement.animate([{ opacity: 0 }, {}], { duration: this.motion.ms(RU_DURATION.hover), easing: RU_EASE.out }));
    }
  }

  private createBones(): ComponentRef<RuBones> {
    const el = document.createElement('ru-bones');
    const ref = createComponent(RuBones, { environmentInjector: this.environmentInjector, elementInjector: this.injector, hostElement: el });
    ref.setInput('ruShape', ref.instance.kind);
    this.appRef.attachView(ref.hostView);
    this.host.append(el);
    ref.changeDetectorRef.detectChanges();
    return ref;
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
    // Unmark first, so blocks hidden by the last read are read as they are now.
    this.covered.forEach((el) => el.removeAttribute(COVERED_ATTR));
    const measured = measureBones(this.host, bones.location.nativeElement);
    this.covered = measured.covered;
    this.covered.forEach((el) => el.setAttribute(COVERED_ATTR, ''));
    this.setInert();
    bones.instance.draw(measured.bones);
  }

  /** The sample content cannot be focused, clicked or read while loading; only the region's busy state is. */
  private setInert(): void {
    const layer = this.bones?.location.nativeElement;
    const children = [...this.host.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== layer && !el.inert);
    children.forEach((el) => (el.inert = true));
    this.inert.push(...children);
  }

  /** Loading ended: the bones dissolve top to bottom while the content sharpens in behind them. */
  private reveal(): void {
    if (this.state !== 'loading') return;
    this.release();
    const layer = this.bones?.location.nativeElement as HTMLElement | undefined;
    const spread = this.motion.ms(RU_DURATION.move);
    const enter = this.motion.ms(RU_DURATION.enter);
    if (!layer || !enter) {
      this.finish();
      return;
    }
    this.setState('reveal');
    const height = layer.offsetHeight || 1;
    const pieces = revealPieces(this.host, layer);
    const colors = pieces.map((p) => (p.block ? '' : getComputedStyle(p.el).color));
    pieces.forEach((piece, i) => {
      const options = { duration: enter, delay: spread * Math.min(1, Math.max(0, piece.y / height)), easing: RU_EASE.out, fill: 'backwards' as const };
      const keyframes = piece.block
        ? [{ opacity: 0, filter: `blur(${BLOCK_BLUR}px)` }, { opacity: 1, filter: 'blur(0px)' }]
        : [
            { color: 'transparent', textShadow: `0 0 ${TEXT_BLUR}px ${colors[i]}` },
            { color: colors[i], textShadow: `0 0 0 transparent` },
          ];
      this.track(piece.el.animate(keyframes, options));
    });
    // A soft front passes down over the bones in step with the pieces: a bone at y starts to go as
    // its piece starts to come in, and is gone in a hover's time, while the piece eases in behind it.
    const fade = this.motion.ms(RU_DURATION.hover);
    const band = spread ? (height * fade) / spread : height;
    Object.assign(layer.style, {
      maskImage: `linear-gradient(transparent ${height}px, #000 ${height + band}px)`,
      maskSize: `100% ${2 * height + band}px`,
      maskRepeat: 'no-repeat',
    });
    const front = layer.animate([{ maskPosition: `0 ${-height - band}px` }, { maskPosition: '0 0px' }], {
      duration: spread + fade,
      easing: 'linear',
      fill: 'forwards',
    });
    this.track(front);
    front.finished.then(() => this.finish(), () => {});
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
  }

  private finish(): void {
    this.release();
    this.setState(null);
    if (this.bones) {
      this.appRef.detachView(this.bones.hostView);
      this.bones.destroy();
      this.bones.location.nativeElement.remove();
      this.bones = null;
    }
  }

  private track(animation: Animation): void {
    this.animations.push(animation);
    animation.finished.then(() => (this.animations = this.animations.filter((a) => a !== animation)), () => {});
  }

  private stopAnimations(): void {
    this.animations.forEach((a) => a.cancel());
    this.animations = [];
    const layer = this.bones?.location.nativeElement as HTMLElement | undefined;
    if (layer) Object.assign(layer.style, { maskImage: '', maskSize: '', maskRepeat: '' });
  }
}
