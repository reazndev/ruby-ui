import { type FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import {
  afterNextRender,
  afterRenderEffect,
  type AfterRenderRef,
  DestroyRef,
  DOCUMENT,
  inject,
  Injector,
  type Signal,
  signal,
  type TemplateRef,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import { createPortal, type NgpPortal } from 'ng-primitives/portal';

import { cancelAnimations } from '../../foundations/dom';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { RubySpring } from '../../foundations/motion/spring';
import { nonZeroOr } from '../../foundations/numeric';
import { type RubyDrawable, RubyShapeAnimator } from '../../foundations/shape/animator';
import { triggerShade } from '../../overlays/float-grow';

/** A box in viewport pixels with its four corner radii (top-left, top-right, bottom-right, bottom-left). */
export interface RubyBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radii: readonly [number, number, number, number];
}

const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** The element's viewport box, with one radius on every corner (default: its computed top-left radius). */
export function boxOf(el: Element, radius?: number): RubyBox {
  const r = el.getBoundingClientRect();
  const R =
    radius ??
    Math.min(
      nonZeroOr(parseFloat(getComputedStyle(el).borderTopLeftRadius), 0),
      r.width / 2,
      r.height / 2,
    );
  return { x: r.left, y: r.top, width: r.width, height: r.height, radii: [R, R, R, R] };
}

/** The box `p` of the way from `a` to `b`. Sizes and radii never go negative. */
export function mixBox(a: RubyBox, b: RubyBox, p: number): RubyBox {
  const width = Math.max(0, mix(a.width, b.width, p));
  const height = Math.max(0, mix(a.height, b.height, p));
  const cap = Math.min(width, height) / 2;
  const radius = (i: number) => Math.min(cap, Math.max(0, mix(a.radii[i], b.radii[i], p)));
  const radii: RubyBox['radii'] = [radius(0), radius(1), radius(2), radius(3)];
  return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), width, height, radii };
}

/** `box` relative to `origin`'s top-left corner. */
export function boxIn(box: RubyBox, origin: RubyBox): RubyBox {
  return { ...box, x: box.x - origin.x, y: box.y - origin.y };
}

/**
 * Writes a box as `left/top/width/height/border-radius`. The shape engine reads the radius back,
 * so a shaped element keeps its G2 corners at every size along the way.
 */
export function placeBox(el: HTMLElement, box: RubyBox): void {
  const s = el.style;
  s.left = `${box.x}px`;
  s.top = `${box.y}px`;
  s.width = `${box.width}px`;
  s.height = `${box.height}px`;
  s.borderRadius = box.radii.map((r) => `${r}px`).join(' ');
}

/**
 * How far a morph has gone: 0 is the trigger, 1 the open surface. It runs in the
 * shared shape loop, so shaped surfaces redraw in the same frame as the boxes move. Call it in an
 * injection context. At Instant every move lands at once.
 *
 *   private readonly morph = injectMorph();
 *   this.morph.to(1, (p) => placeBox(shell, mixBox(from, to, p)), () => [shape], () => focus());
 */
export function injectMorph(base: number = RUBY_DURATION.morph): RubyMorph {
  return createMorph(base, base);
}

function createMorph(
  enter: number,
  exit: number,
): {
  readonly target: number;
  value: () => number;
  to(
    target: number,
    frame: (p: number) => void,
    shapes: () => Iterable<RubyDrawable>,
    done?: () => void,
  ): void;
  cancel(): void;
} {
  const animator = inject(RubyShapeAnimator);
  const motion = inject(RubyMotion);
  const spring = new RubySpring(0);
  let stop: (() => void) | null = null;
  let settle: (() => void) | null = null;

  return {
    get target(): number {
      return spring.target;
    },
    /** The current progress. */
    value: (): number => spring.at(performance.now()),
    /**
     * Springs to `target`. `frame(p)` writes styles every frame (writes only), then `shapes()` redraw
     * in the same batch; `done` runs once the spring rests. A new call replaces the frame and done.
     */
    to(
      target: number,
      frame: (p: number) => void,
      shapes: () => Iterable<RubyDrawable>,
      done?: () => void,
    ): void {
      spring.to(target, motion.ms(target === 0 ? exit : enter), performance.now());
      settle = done ?? null;
      stop?.();
      stop = animator.drive((now) => {
        frame(spring.at(now));
        if (!spring.settled(now)) {
          return true;
        }
        stop = null;
        const finish = settle;
        settle = null;
        // After this frame's paint, so `done` sees the final layout.
        if (finish) {
          queueMicrotask(finish);
        }
        return false;
      }, shapes);
    },
    /** Stops the frames without finishing (on destroy). */
    cancel(): void {
      stop?.();
      stop = null;
      settle = null;
    },
  };
}

export type RubyMorph = ReturnType<typeof createMorph>;

/** How long (ms) an open surface keeps following its trigger after a resize. */
const FOLLOW_RESIZE = 500;

/** What a trigger that morphs into a portaled surface supplies to `injectMorphLayer`. */
export interface RubyMorphLayerConfig {
  /** The layer portaled into <body> while it is out. Its first element is the layer's root. */
  readonly layer: () => TemplateRef<unknown>;
  /** The element the surface grows out of and folds back into. */
  readonly trigger: () => HTMLElement;
  /** Whether the surface is open. The layer only reads it. */
  readonly open: Signal<boolean>;
  /** The element placed every frame (default: the root). */
  readonly surface?: (root: HTMLElement) => HTMLElement;
  /**
   * Lays the open surface out and returns its viewport box; `from` is the trigger's box. Runs on
   * every open and on resize, so it must not depend on where a frame left things.
   */
  readonly measure: (root: HTMLElement, from: RubyBox) => RubyBox;
  /** Shapes redrawn after each frame. */
  readonly shapes: () => Iterable<RubyDrawable>;
  /** Whose paint the surface starts from and returns to (default: the trigger's); null keeps its own. */
  readonly paintFrom?: () => HTMLElement | null;
  /** Extra writes after the surface is placed at `box`, progress `p` of the way from `from` to `to`. */
  readonly frame?: (p: number, box: RubyBox, from: RubyBox, to: RubyBox) => void;
  /** Share of the way open at which the content shows (`data-on` on the root). */
  readonly contentAt?: number;
  /** The layer entered the page. */
  readonly attached?: (root: HTMLElement) => void;
  /** An open starts (also when it reverses a close). */
  readonly opening?: (root: HTMLElement) => void;
  /** The surface came to rest open. */
  readonly opened?: () => void;
  /** A close starts: the content is leaving. */
  readonly closing?: (root: HTMLElement) => void;
  /** The layer left the page. */
  readonly detached?: () => void;
}

/**
 * Paused animations that paint `surface` like the trigger at time 0 and like itself at time 1, so
 * neither end of the morph changes colour, rim or shadow in one frame. `place` moves them along.
 */
function matchPaint(trigger: Element, surface: Element): Animation[] {
  const from = trigger.querySelector(':scope > .ruby-shape');
  const to = surface.querySelector(':scope > .ruby-shape');
  const shade = triggerShade(trigger);
  if (!from || !to || shade === undefined) {
    return [];
  }
  const timing = { duration: 1, fill: 'both' } as const;
  // The same list of shadows without their colours, so the browser can interpolate it.
  const flat = getComputedStyle(to).filter.replace(
    /(?:rgba?|oklab|oklch|color)\([^)]*\)/g,
    'transparent',
  );
  const animations = [
    to.animate([{ filter: flat }, {}], timing),
    ...Array.from(to.querySelectorAll('.s-top, .s-body, .s-bot'), (stop) =>
      stop.animate([{ stopColor: shade }, {}], timing),
    ),
    ...['.s-hl', '.s-shade'].flatMap((part) => {
      const [own, other] = [to, from].map((shape) => shape.querySelector(part));
      return own && other
        ? [own.animate([{ stopColor: getComputedStyle(other).stopColor }, {}], timing)]
        : [];
    }),
    ...Array.from(to.querySelectorAll('.s-ring'), (ring) =>
      ring.animate([{ stroke: 'transparent' }, {}], timing),
    ),
  ];
  animations.forEach((animation) => animation.pause());
  return animations;
}

function layerGeometry(config: RubyMorphLayerConfig, current: () => HTMLElement | null) {
  const contentAt = config.contentAt ?? 0.55;
  let from: RubyBox | null = null;
  let to: RubyBox | null = null;
  let paint: Animation[] = [];
  let matched = false;
  const measureTrigger = () => (from = boxOf(config.trigger()));
  const paintAt = (r: HTMLElement, p: number): void => {
    if (!matched) {
      matched = true;
      cancelAnimations(paint);
      const trigger = config.paintFrom ? config.paintFrom() : config.trigger();
      paint = trigger ? matchPaint(trigger, surface(r)) : [];
    }
    for (const animation of paint) {
      animation.currentTime = p;
    }
  };
  /** Reads the trigger's paint again, which may have changed since the last move. */
  const rematch = () => (matched = false);
  const reset = () => {
    from = to = null;
    cancelAnimations(paint);
    paint = [];
    matched = false;
  };
  const surface = (r: HTMLElement) => config.surface?.(r) ?? r;

  const place = (p: number): void => {
    const root = current();
    if (!root || !from || !to) {
      return;
    }
    const box = mixBox(from, to, p);
    placeBox(surface(root), box);
    // Content shows only while open: an interrupted open must not bring it back on the way home.
    root.toggleAttribute('data-on', config.open() && p > contentAt);
    paintAt(root, p);
    config.frame?.(p, box, from, to);
  };

  const remeasure = (r: HTMLElement): void => {
    to = config.measure(r, measureTrigger());
  };

  return { surface, place, remeasure, reset, measureTrigger, rematch };
}

interface LayerLifecycle {
  show(): void;
  hide(): void;
  follow(): boolean;
  destroy(): void;
}

function observeLayer(config: RubyMorphLayerConfig, layer: LayerLifecycle): void {
  // A page can lay itself out again a little after the resize event (breakpoints applied from
  // script), so the surface follows its trigger for a short while after each resize.
  let resizing = 0;
  const resize = (): void => {
    const until = performance.now() + FOLLOW_RESIZE;
    cancelAnimationFrame(resizing);
    const follow = (now: number) => {
      if (!layer.follow()) {
        return;
      }
      if (now < until) {
        resizing = requestAnimationFrame(follow);
      }
    };
    resizing = requestAnimationFrame(follow);
  };

  afterRenderEffect({
    write: () => {
      const open = config.open();
      untracked(() => (open ? layer.show() : layer.hide()));
    },
  });
  const win = inject(DOCUMENT).defaultView;
  afterNextRender(() => win?.addEventListener('resize', resize));
  inject(DestroyRef).onDestroy(() => {
    cancelAnimationFrame(resizing);
    win?.removeEventListener('resize', resize);
    layer.destroy();
  });
}

/**
 * A trigger that grows into a surface and folds back into it: the shared choreography of the
 * morphing popover and dialog. `open` true portals the layer, measures the trigger and the open
 * surface, then animates between them. Once there is room, `data-on` reveals the content.
 * On close the content fades as the surface returns to the trigger's current position.
 * The CDK traps focus until the layer closes and restores focus to the trigger.
 *
 *   protected readonly layer = injectMorphLayer({
 *     layer: () => this.template(),
 *     trigger: () => this.trigger().nativeElement,
 *     open: this.open,
 *     measure: (root, from) => ({ x, y, width, height, radii }),
 *     shapes: () => [this.shape()],
 *   });
 *   // template: [class.away]="layer.shown()" hides the trigger while the layer is out.
 */
export function injectMorphLayer(config: RubyMorphLayerConfig): { shown: Signal<boolean> } {
  const doc = inject(DOCUMENT);
  const vcr = inject(ViewContainerRef);
  const injector = inject(Injector);
  const traps = inject(FocusTrapFactory);
  const morph = createMorph(RUBY_DURATION.enter, RUBY_DURATION.move);
  const shown = signal(false);

  let portal: NgpPortal | null = null;
  let root: HTMLElement | null = null;
  let trap: FocusTrap | null = null;
  /** The render in which a folded layer leaves. */
  let leaving: AfterRenderRef | undefined;

  const { surface, place, remeasure, reset, measureTrigger, rematch } = layerGeometry(
    config,
    () => root,
  );

  const grow = (): void => {
    if (!root || !config.open()) {
      return;
    }
    root.style.pointerEvents = '';
    remeasure(root);
    rematch();
    config.opening?.(root);
    morph.to(1, place, config.shapes, () => config.opened?.());
    trap ??= traps.create(surface(root));
    trap.focusInitialElementWhenReady().catch((error: unknown) => reportError(error));
  };

  const show = (): void => {
    leaving?.destroy();
    if (portal) {
      shown.set(true);
      grow();
      return;
    }
    portal = createPortal(config.layer(), vcr, injector).attach(doc.body);
    root = portal.getElements()[0];
    config.attached?.(root);
    // Hiding the trigger renders again; the layer is laid out by then, and its shapes, which are
    // added in the same phase, are in place to be painted like the trigger.
    shown.set(true);
    afterNextRender({ mixedReadWrite: grow }, { injector });
  };

  const hide = (): void => {
    if (!root) {
      return;
    }
    root.removeAttribute('data-on');
    // On its way out it no longer covers the page.
    root.style.pointerEvents = 'none';
    config.closing?.(root);
    // The page may have moved since the trigger opened the panel.
    measureTrigger();
    rematch();
    morph.to(0, (p) => place(Math.max(0, p)), config.shapes, finish);
  };

  const finish = (): void => {
    if (config.open() || !root) {
      return;
    }
    const hadFocus = root.contains(doc.activeElement);
    shown.set(false);
    // The layer leaves in the render that shows the trigger again, so no frame is without both. The
    // trigger can take focus from then on.
    leaving = afterNextRender(
      () => {
        if (config.open()) {
          return;
        }
        teardown();
        if (hadFocus || doc.activeElement === doc.body) {
          config.trigger().focus();
        }
      },
      { injector },
    );
  };

  const teardown = (): void => {
    if (!portal) {
      return;
    }
    trap?.destroy();
    trap = null;
    portal.detach({ immediate: true }).catch((error: unknown) => reportError(error));
    portal = root = null;
    reset();
    config.detached?.();
  };

  observeLayer(config, {
    show,
    hide,
    follow: () => {
      if (!root || !config.open()) {
        return false;
      }
      remeasure(root);
      place(morph.value());
      return true;
    },
    destroy: () => {
      morph.cancel();
      teardown();
    },
  });

  return {
    /** The layer is in the page (opening, open or closing). */
    shown: shown.asReadonly(),
  };
}

export type RubyMorphLayer = ReturnType<typeof injectMorphLayer>;
