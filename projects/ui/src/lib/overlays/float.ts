import { type FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  InjectionToken,
  type Provider,
  untracked,
} from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';

import { closeSurface, growFloat, openTiming, reverseSurface } from './float-grow';
import { floatPosition } from './float-position';
import { triggerElement } from './trigger-element';
import { configToken, configValue } from '../foundations/config/provider';
import { RUBY_CONFIG, type RubyOverlaysConfig } from '../foundations/config/tokens';
import { cancelAnimations } from '../foundations/dom';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { easeOut, RUBY_EASE } from '../foundations/motion/easing';
import { commitRunning, originFrom } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero, nonZeroOr } from '../foundations/numeric';
import { nonEmpty } from '../foundations/text';

/** App-wide settings for every floating element (menus, popovers, tooltips, hover cards). */
export interface RubyOverlayConfig {
  /**
   * What an open float does when the page scrolls: `block` locks the page, `reposition` follows its
   * trigger, `close` closes it. Unset, each float keeps its own default (menus block, context
   * menus close).
   */
  readonly scrollBehavior?: 'block' | 'reposition' | 'close';
}

const RUBY_OVERLAY_CONFIG = new InjectionToken<RubyOverlayConfig>('RubyOverlayConfig', {
  factory: () => ({}),
});

/**
 * Sets the overlay settings for a part of the app; floats opened inside it read them.
 *
 *   providers: [provideRubyOverlays({ scrollBehavior: 'reposition' })]
 */
export function provideRubyOverlays(config: RubyOverlayConfig): Provider {
  return { provide: RUBY_OVERLAY_CONFIG, useValue: config };
}

/** The scale `ruby-float-out` (_float.scss) shrinks to. */
const EXIT_SCALE = 0.96;

/**
 * Space floating-ui keeps between a shifted float and the screen edge, unless
 * `provideRuby({ overlays: { edgePadding } })` sets another.
 */
export const EDGE_PADDING = 8;

/** The part of floating-ui's middleware state that `restingOffset` reads. */
interface OffsetState {
  readonly placement: string;
  readonly elements: { readonly reference: unknown };
  readonly rects: { readonly reference: { readonly width: number; readonly height: number } };
}

/**
 * How far a trigger is pushed in (motion rule 6): its `scale`, or 1 at rest and for a virtual
 * reference (a context menu at the pointer).
 */
function pushOf(reference: unknown): number {
  if (!(reference instanceof Element) || !reference.classList.contains('ruby-interactive')) {
    return 1;
  }
  return nonZeroOr(parseFloat(getComputedStyle(reference).scale), 1);
}

/**
 * A floating-ui `offset` that places the float against the trigger at rest. floating-ui measures
 * the trigger pushed in (scaled about its centre), and `autoUpdate` re-places the float whenever
 * the trigger changes, so without this a float opened by a click lands against the pressed trigger
 * and then jumps once the push eases out. A start-aligned float under a wide button would jump
 * sideways by several pixels.
 *
 * `gap` may be a function of the trigger's size along the placement axis at rest, for floats that
 * tuck under their trigger (a negative gap).
 */
export function restingOffset(gap: number | ((restSize: number) => number)): number {
  const offset = ({ placement, elements, rects }: OffsetState) => {
    const s = pushOf(elements.reference);
    const [side, align] = placement.split('-');
    const vertical = side === 'top' || side === 'bottom';
    const main = (vertical ? rects.reference.height : rects.reference.width) / s;
    const rest = typeof gap === 'number' ? gap : gap(main);
    if (s === 1) {
      return rest;
    }
    // How far each edge moved in: half the size the push took away.
    const inMain = (main * (1 - s)) / 2;
    const inCross =
      (((vertical ? rects.reference.width : rects.reference.height) / s) * (1 - s)) / 2;
    // RTL mirrors both start/end and the cross axis, so the signs hold in either direction.
    let cross;
    if (align === 'start') {
      cross = -inCross;
    } else {
      if (align === 'end') {
        cross = inCross;
      } else {
        cross = 0;
      }
    }
    return { mainAxis: rest + inMain, crossAxis: cross };
  };
  // ng-primitives types `offset` as a number or options, but hands it to floating-ui untouched,
  // and floating-ui accepts a function of its state.
  const callback: unknown = offset;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- ng-primitives forwards this Floating UI callback but declares only numeric offsets.
  return callback as number;
}

/**
 * The ng-primitives config provider for one kind of float (`provideMenuConfig`, …) with our own
 * settings, built where the trigger is so it picks up the nearest `provideRubyOverlays` on top of
 * `provideRuby({ overlays })`. A plain `provideMenuConfig` on a trigger would replace whatever the
 * app provided above it. `own` may read the overlay settings, for floats with app-wide defaults
 * such as the tooltip's delays.
 */
export function floatConfig<C extends object>(
  provide: (config: Partial<C>) => Provider[],
  own: Partial<C> | ((overlays: RubyOverlaysConfig) => Partial<C>),
): Provider {
  const token = configToken<C>(provide({}));
  return {
    provide: token,
    useFactory: () => {
      const overlays: RubyOverlaysConfig = {
        ...inject(RUBY_CONFIG).overlays,
        ...inject(RUBY_OVERLAY_CONFIG),
      };
      const settings = typeof own === 'function' ? own(overlays) : own;
      const mine = settings as { offset?: unknown; shift?: object };
      const offset = typeof mine.offset === 'number' ? { offset: restingOffset(mine.offset) } : {};
      const shift = { padding: overlays.edgePadding ?? EDGE_PADDING, ...mine.shift };
      const scroll =
        nonEmpty(overlays.scrollBehavior) !== undefined
          ? { scrollBehavior: overlays.scrollBehavior }
          : {};
      const config: Partial<C> = { ...settings, shift, ...offset, ...scroll };
      return configValue(provide(config));
    },
  };
}

/** The primitive keeps data-open until detach, so its own toggle still calls hide during exit. */
export function reopenOnClick(show: () => void): void {
  const trigger = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroy = inject(DestroyRef);
  afterNextRender(() => {
    const onClick = () => {
      if (trigger.hasAttribute('data-open') && trigger.getAttribute('aria-expanded') === 'false') {
        queueMicrotask(() => {
          if (!destroy.destroyed) {
            show();
          }
        });
      }
    };
    trigger.addEventListener('click', onClick);
    destroy.onDestroy(() => trigger.removeEventListener('click', onClick));
  });
}

/** @internal Menu and tooltip primitives expose a signal but no change output. */
export function watchFloatOpen(open: () => boolean, changed: { emit(value: boolean): void }): void {
  let previous = false;
  effect(() => {
    const current = open();
    if (previous === current) {
      return;
    }
    previous = current;
    untracked(() => changed.emit(current));
  });
}

export interface FloatMotionOptions {
  /**
   * Grow from the outline of the trigger (motion rule 1). Turn it off when the float opens somewhere
   * else, like a context menu at the pointer; it then grows from the corner floating-ui placed.
   */
  fromTrigger?: boolean;
  /** Fallback scale when there is no trigger (0.92; the tooltip uses 0.94). */
  from?: number;
  /**
   * Runs once the float is placed, at every speed; return true to replace the default entrance, e.g.
   * a tooltip sliding over from the previous trigger or a submenu growing out of its menu.
   */
  enter?: (host: HTMLElement) => boolean;
}

/**
 * Entrance motion for anything ng-primitives floats (popover, menu, tooltip, hover card).
 * Call it in the constructor of the floating component. Once floating-ui has placed the element,
 * the surface grows from the trigger while the host keeps its final size.
 * The host CSS exit keeps the portal mounted while the surface returns to its trigger.
 * Cooldown swaps and Instant speed skip the entrance.
 */
export function floatMotion(options: FloatMotionOptions = {}): void {
  const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const overlay = injectOverlay();
  overlay.updateConfig({ additionalMiddleware: [floatPosition()] });
  const motion = inject(RubyMotion);
  let running: Animation[] = [];
  let growth: Animation[] = [];
  let anchor: Element | undefined;
  let returning = false;
  let shown = false;

  afterRenderEffect(() => {
    if (shown || !overlay.isPositioned()) {
      return;
    }
    shown = true;
    const trigger = options.fromTrigger === false ? null : triggerElement(overlay.triggerInjector);
    if (trigger instanceof Element) {
      originFrom(trigger, host);
    } else {
      host.style.transformOrigin = overlay.transformOrigin();
    }
    host.setAttribute('data-ruby-in', '');
    const custom = options.enter?.(host);
    if (isGrowable(trigger, host)) {
      anchor = trigger;
      host.setAttribute('data-ruby-grow', '');
    }
    if (custom === true) {
      return;
    }
    if (motion.instant() || overlay.instantTransition()) {
      return;
    }
    if (anchor) {
      growth = growFloat(anchor, host, openTiming(motion.ms(RUBY_DURATION.enter)));
      return;
    }
    running = [
      host.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: motion.ms(RUBY_DURATION.hover),
        easing: RUBY_EASE.out,
      }),
      host.animate([{ transform: `scale(${options.from ?? 0.92})` }, { transform: 'none' }], {
        duration: motion.ms(RUBY_DURATION.enter),
        easing: motion.spring,
      }),
    ];
  });

  alignFloat(host, overlay);
  refocusOnReopen(host, overlay);

  let closingSince: number | null = null;
  afterRenderEffect(() => {
    const closing = overlay.isClosing();
    if (anchor && closing !== returning && !motion.instant()) {
      returning = closing;
      const trigger = anchor;
      if (closing) {
        growth = closeSurface(growth, motion.ms(RUBY_DURATION.move), (timing) =>
          growFloat(trigger, host, timing),
        );
      } else {
        reverseSurface(growth, motion.ms(RUBY_DURATION.enter));
      }
      return;
    }
    if (anchor) {
      return;
    }
    if (closing) {
      // Pointer menus hand their entrance over to the CSS exit.
      running.forEach(commitRunning);
      cancelAnimations(running);
      running = [];
      closingSince = performance.now();
      return;
    }
    if (closingSince === null) {
      return;
    }
    // Reopened during the exit: ng-primitives cancels the exit, which would jump the float back to
    // full size. It rises again from where the exit had got to. The styles a cut-short entrance
    // committed go first, or the float would land on them once the rise ends.
    host.style.opacity = '';
    host.style.transform = '';
    const exit = motion.ms(RUBY_DURATION.hover);
    const p = isNonZero(exit) ? easeOut(Math.min(1, (performance.now() - closingSince) / exit)) : 0;
    closingSince = null;
    if (!isNonZero(p)) {
      return;
    }
    running = [
      host.animate(
        [
          { opacity: 1 - p, transform: `scale(${1 - (1 - EXIT_SCALE) * p})` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: exit, easing: RUBY_EASE.out },
      ),
    ];
  });

  inject(DestroyRef).onDestroy(() => cancelAnimations([...running, ...growth]));
}

/**
 * The primitive drops its focus trap when a close begins and sets it again only on a fresh open. A
 * float that comes back during its exit would leave the keyboard outside, so it gets one here.
 */
function refocusOnReopen(host: HTMLElement, overlay: ReturnType<typeof injectOverlay>): void {
  const traps = inject(FocusTrapFactory);
  let trap: FocusTrap | null = null;
  let closing = false;
  const release = () => {
    trap?.destroy();
    trap = null;
  };
  afterRenderEffect(() => {
    if (overlay.isClosing() === closing) {
      return;
    }
    closing = !closing;
    release();
    if (closing || !host.hasAttribute('data-focus-trap')) {
      return;
    }
    trap = traps.create(host);
    const preferred = host.querySelector<HTMLElement>('[autofocus]:not(:disabled)');
    preferred?.focus({ preventScroll: true });
    // A hidden element refuses the focus.
    if (preferred && host.ownerDocument.activeElement === preferred) {
      return;
    }
    if (!trap.focusFirstTabbableElement({ preventScroll: true })) {
      host.focus({ preventScroll: true });
    }
  });
  inject(DestroyRef).onDestroy(release);
}

function isGrowable(trigger: unknown, host: HTMLElement): trigger is Element {
  return (
    trigger instanceof Element &&
    !host.hasAttribute('data-fused') &&
    host.querySelector(':scope > .ruby-float-surface > .ruby-float-clip') !== null
  );
}

function alignFloat(host: HTMLElement, overlay: ReturnType<typeof injectOverlay>): void {
  // Position updates arrive one render after resize. Pin the bottom of a top float
  // to its last measured edge while CSS animates the height of a message inside it.
  let measuredHeight = 0;
  afterRenderEffect((cleanup) => {
    if (overlay.finalPlacement()?.startsWith('top') !== true) {
      return;
    }
    const measure: RubyMeasure = ([entry]) => {
      measuredHeight = entry.borderBoxSize[0].blockSize;
    };
    rubySizes.observe(host, measure);
    cleanup(() => {
      rubySizes.unobserve(host, measure);
      measuredHeight = 0;
    });
  });

  // floating-ui places floats at fractional pixels. While the entrance runs, the float is drawn as
  // its own layer at that spot; when it ends, its text snaps to the pixel grid, a visible 1px jump.
  // Nudging the float onto whole device pixels keeps it where it lands.
  afterRenderEffect(() => {
    const { x, y } = overlay.position();
    if (x === undefined || y === undefined) {
      return;
    }
    const dpr = nonZeroOr(host.ownerDocument.defaultView?.devicePixelRatio, 1);
    const snap = (v: number) => (Math.round(v * dpr) / dpr - v).toFixed(3);
    const vertical =
      overlay.finalPlacement()?.startsWith('top') === true
        ? `calc(${(Math.round((y + (measuredHeight !== 0 ? measuredHeight : host.offsetHeight)) * dpr) / dpr - y).toFixed(3)}px - 100%)`
        : `${snap(y)}px`;
    host.style.setProperty('translate', `${snap(x)}px ${vertical}`);
  });
}
