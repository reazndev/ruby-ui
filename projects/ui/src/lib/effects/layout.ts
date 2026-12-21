import {
  afterEveryRender,
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
} from '@angular/core';

import { resumeAnimation } from './resume-animation';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { easeOut, RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { layoutSize } from '../foundations/shape/box';

// Neighbours share one resize subscription per parent, even in a long list.
const groups = new WeakMap<Element, ReturnType<typeof watchGroup>>();

function watchGroup(parent: Element) {
  const listeners = new Set<(shift: number) => void>();
  const sizes = new WeakMap<Element, number>();
  const resize: RubyMeasure = (entries) => {
    const shift = entries.reduce((sum, entry) => {
      const size = entry.contentRect.width + entry.contentRect.height;
      const before = sizes.get(entry.target);
      sizes.set(entry.target, size);
      return before !== undefined && entry.target.getAnimations().length > 0
        ? sum + Math.abs(size - before)
        : sum;
    }, 0);
    listeners.forEach((follow) => follow(shift));
  };
  let watched = new Set<Element>();
  const sync = () => {
    const next = new Set([parent, ...parent.children]);
    watched.forEach((el) => next.has(el) || rubySizes.unobserve(el, resize));
    next.forEach((el) => watched.has(el) || rubySizes.observe(el, resize));
    watched = next;
  };
  const mutations = new MutationObserver(sync);
  mutations.observe(parent, { childList: true });
  sync();
  return (follow: (shift: number) => void) => {
    listeners.add(follow);
    return () => {
      listeners.delete(follow);
      if (listeners.size !== 0) {
        return;
      }
      mutations.disconnect();
      watched.forEach((el) => rubySizes.unobserve(el, resize));
      groups.delete(parent);
    };
  };
}

interface Flight {
  from: Box;
  to: Box;
  duration: number;
  following: boolean;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function layoutBox(el: HTMLElement): Box {
  const [w, h] = layoutSize(el);
  return { x: el.offsetLeft, y: el.offsetTop, w, h };
}

const sameBox = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) < 1 &&
  Math.abs(a.y - b.y) < 1 &&
  Math.abs(a.w - b.w) < 1 &&
  Math.abs(a.h - b.h) < 1;

const resizes = (a: Box, b: Box) => Math.abs(a.w - b.w) >= 1 || Math.abs(a.h - b.h) >= 1;

/**
 * Animates the host from its old layout box to its new one after every render that moves or
 * resizes it (FLIP): position glides with transforms, size changes animate width and height so
 * content and G2 corners never stretch, and a directional motion blur smears along the path.
 * Reordered list items, a pill that grows, a panel that changes side. A window resize applies at
 * once. At Instant nothing animates. Layout that moves without a render (a neighbour folding
 * itself away) is followed too: steps along the line track it, a wrap to another line glides.
 *
 *   @for (chip of chips(); track chip.id) { <span rubyLayout>{{ chip.label }}</span> }
 */
@Directive({ selector: '[rubyLayout]' })
export class RubyLayout {
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** The last resting box, relative to the offset parent; transforms do not affect it. */
  private box?: Box;
  private parent: Element | null = null;
  private anim?: Animation;
  private flight?: Flight;
  /** Content children at the last layout, to tell which ones a change brought in. */
  private seen = new Set<Element>();
  /** The parent and siblings: when one resizes between renders, this element may have moved. */
  private watching?: Element | null;
  private leave?: () => void;

  constructor() {
    afterEveryRender({ mixedReadWrite: () => this.measure() });
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = this.host.ownerDocument.defaultView!;
      const resync = () => {
        this.anim?.cancel();
        this.anim = undefined;
        this.flight = undefined;
        this.box = undefined;
        rubySizes.schedule(this.settle);
      };
      win.addEventListener('resize', resync);
      destroyRef.onDestroy(() => {
        this.anim?.cancel();
        this.leave?.();
        rubySizes.cancel(this.settle);
        win.removeEventListener('resize', resync);
      });
    });
  }

  /** Where a window resize left the element: the next change still glides from there. */
  private readonly settle: RubyMeasure = () => {
    this.box ??= layoutBox(this.host);
  };

  /**
   * A neighbour resized between renders, so this element may have moved. A step no larger than
   * the neighbours' change (`shift`) follows a neighbour that animates itself (a chip folding
   * away) and is taken as it comes. A jump (wrapping to another line) glides, by transform only:
   * animating size here would resize what the observer watches. A glide under way keeps its start
   * and retargets its end.
   * An element running its own animation (folding, entering) is left to it.
   */
  private follow(shift: number): void {
    const el = this.host;
    const prev = this.box;
    if (!prev || el.offsetParent !== this.parent) {
      return;
    }
    const anim = this.running();
    const flight = anim && this.flight;
    if (anim && (!flight || resizes(flight.from, flight.to))) {
      return;
    }
    const next = layoutBox(el);
    this.box = next;
    if (flight) {
      // A flexible neighbour can change width as it travels. Only position animates here.
      flight.from = { ...flight.from, w: next.w, h: next.h };
      flight.to = next;
      if (!(anim.effect instanceof KeyframeEffect)) {
        return;
      }
      anim.effect.setKeyframes(this.travel(flight.from, next));
      return;
    }
    const jumped = Math.abs(next.x - prev.x) + Math.abs(next.y - prev.y) > shift + 1;
    if (!jumped || this.motion.instant() || el.getAnimations().length > 0) {
      return;
    }
    this.play({ ...prev, w: next.w, h: next.h }, next, [], true);
  }

  /** Keyframes that carry the element from one box to another of the same size. */
  private travel(from: Box, to: Box): Keyframe[] {
    return [
      { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` },
      { transform: 'none' },
    ];
  }

  private watchNeighbours(): void {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const parent = this.host.parentElement;
    if (parent === this.watching) {
      return;
    }
    this.leave?.();
    this.watching = parent;
    if (!parent) {
      return;
    }
    const group = groups.get(parent) ?? watchGroup(parent);
    groups.set(parent, group);
    this.leave = group((shift) => this.follow(shift));
  }

  private measure(): void {
    this.watchNeighbours();
    const el = this.host;
    const prev = this.box;
    const anim = this.running();
    const flight = anim ? this.flight : undefined;

    // A render during a fold must not restart the wrap on every change of available width.
    if (this.following(flight)) {
      this.follow(0);
      return;
    }

    // A fold or unfold owns the size; measuring mid-way would start a resize that fights it.
    if (this.resizingItself()) {
      this.box = undefined;
      return;
    }

    const saved = anim && prev ? this.pause(anim, prev, flight) : undefined;
    const next = layoutBox(el);
    const sameParent = el.offsetParent === this.parent;
    if (saved && prev && sameParent && sameBox(next, prev)) {
      resumeAnimation(saved.animation, saved.start, saved.time);
      return;
    }

    this.update(prev, next, sameParent, saved?.visual ?? prev);
  }

  private following(flight: Flight | undefined): boolean {
    return (
      flight?.following === true &&
      this.host.offsetParent === this.parent &&
      this.host.offsetTop === flight.to.y
    );
  }

  private resizingItself(): boolean {
    return this.host
      .getAnimations()
      .some(
        (a) =>
          a !== this.anim &&
          a.playState === 'running' &&
          a.effect instanceof KeyframeEffect &&
          a.effect.getKeyframes().some((k) => 'width' in k || 'height' in k),
      );
  }

  private running(): Animation | undefined {
    return this.anim?.playState === 'running' ? this.anim : undefined;
  }

  private pause(animation: Animation, prev: Box, flight: Flight | undefined) {
    const { startTime: start, currentTime: time } = animation;
    let visual = prev;
    if (flight) {
      const t =
        flight.duration > 0 ? Math.min(1, Math.max(0, Number(time ?? 0) / flight.duration)) : 1;
      const e = easeOut(t);
      visual = {
        x: flight.from.x + (flight.to.x - flight.from.x) * e,
        y: flight.from.y + (flight.to.y - flight.from.y) * e,
        w: flight.from.w + (flight.to.w - flight.from.w) * e,
        h: flight.from.h + (flight.to.h - flight.from.h) * e,
      };
    }
    // Measure the resting box without the animated width or height.
    animation.cancel();
    return { animation, start, time, visual };
  }

  private update(
    prev: Box | undefined,
    next: Box,
    sameParent: boolean,
    visual: Box | undefined,
  ): void {
    const el = this.host;
    const content = this.content();
    const fresh = content.filter((c) => !this.seen.has(c));
    this.seen = new Set(content);
    this.box = next;
    this.parent = el.offsetParent;
    this.anim = undefined;
    this.flight = undefined;
    if (!prev || !visual || !sameParent || sameBox(next, prev) || this.motion.instant()) {
      return;
    }
    this.play(visual, next, fresh);
  }

  private play(from: Box, to: Box, fresh: Element[], following = false): void {
    const el = this.host;
    const resizing = resizes(from, to);
    let dx = from.x - to.x;
    let dy = from.y - to.y;
    if (resizing) {
      // Alignment (flex-end, center, margin: auto) shifts offsetLeft/offsetTop as width and
      // height change. Measure where layout places the box at `from` size so frame 0 lands on
      // `from.x, from.y` exactly.
      const saved = {
        boxSizing: el.style.boxSizing,
        width: el.style.width,
        height: el.style.height,
        minWidth: el.style.minWidth,
        minHeight: el.style.minHeight,
        maxWidth: el.style.maxWidth,
        maxHeight: el.style.maxHeight,
      };
      Object.assign(el.style, {
        boxSizing: 'border-box',
        width: `${from.w}px`,
        height: `${from.h}px`,
        minWidth: '0px',
        minHeight: '0px',
        maxWidth: 'none',
        maxHeight: 'none',
      });
      dx = from.x - el.offsetLeft;
      dy = from.y - el.offsetTop;
      Object.assign(el.style, saved);
    }

    const duration = this.motion.ms(RUBY_DURATION.morph);
    const hold: Keyframe = resizing
      ? {
          boxSizing: 'border-box',
          minWidth: '0px',
          minHeight: '0px',
          maxWidth: 'none',
          maxHeight: 'none',
          overflow: 'clip',
        }
      : {};
    const frames: Keyframe[] = resizing
      ? [
          {
            transform: `translate(${dx}px, ${dy}px)`,
            width: `${from.w}px`,
            height: `${from.h}px`,
            ...hold,
          },
          { transform: 'none', width: `${to.w}px`, height: `${to.h}px`, ...hold },
        ]
      : this.travel(from, to);

    this.flight = { from, to, duration, following };
    this.anim = el.animate(frames, { duration, easing: this.motion.spring, fill: 'backwards' });

    if (resizing) {
      this.fadeIn(fresh, duration);
    }

    // Only travel smears. Blurring a resize reads as the content stretching, and text stays sharper
    // than a bare surface (motion rule 3).
    const spanX = Math.abs(from.x + from.w / 2 - (to.x + to.w / 2));
    const spanY = Math.abs(from.y + from.h / 2 - (to.y + to.h / 2));
    const cap = el.textContent.trim() !== '' ? 1.2 : 1.8;
    motionBlur(
      el,
      duration * 0.6,
      Math.min(cap, Math.hypot(spanX, spanY) / 60),
      spanX >= spanY ? 'x' : 'y',
    );
  }

  /** Content that arrived with this layout change fades in, so it is not shown squeezed into the old box. */
  private fadeIn(nodes: Element[], duration: number): void {
    nodes.forEach((n) =>
      n.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: duration * 0.5,
        delay: duration * 0.1,
        easing: RUBY_EASE.out,
        fill: 'backwards',
      }),
    );
  }

  /** Element children other than the shape engine's own layers. */
  private content(): Element[] {
    return [...this.host.children].filter((c) => !c.matches('.ruby-shape, .ruby-shape-ring'));
  }
}
