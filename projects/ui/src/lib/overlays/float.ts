import { DestroyRef, ElementRef, InjectionToken, Provider, ValueProvider, afterRenderEffect, inject } from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { originFrom } from '../foundations/motion/effects';

/** App-wide settings for every floating element (menus, popovers, tooltips, hover cards). */
export interface RuOverlayConfig {
  /**
   * What an open float does when the page scrolls: `block` locks the page, `reposition` follows its
   * trigger, `close` closes it. Unset, each float keeps its own default (menus block, context
   * menus close).
   */
  readonly scrollBehavior?: 'block' | 'reposition' | 'close';
}

const RU_OVERLAY_CONFIG = new InjectionToken<RuOverlayConfig>('RuOverlayConfig', { factory: () => ({}) });

/**
 * Sets the overlay settings for a part of the app; floats opened inside it read them.
 *
 *   providers: [provideRuOverlays({ scrollBehavior: 'reposition' })]
 */
export function provideRuOverlays(config: RuOverlayConfig): Provider {
  return { provide: RU_OVERLAY_CONFIG, useValue: config };
}

/** Space floating-ui keeps between a shifted float and the screen edge. */
const EDGE_PADDING = 8;

/** The part of floating-ui's middleware state that `restingOffset` reads. */
interface OffsetState {
  readonly placement: string;
  readonly elements: { readonly reference: unknown; readonly floating: HTMLElement };
}

/**
 * The translate a trigger's hover sink or press adds on top of its layout position (motion rule 6),
 * or 0 for a virtual reference (a context menu at the pointer).
 */
function sinkOf(reference: unknown): [number, number] {
  if (!(reference instanceof Element) || !reference.classList.contains('ru-interactive')) return [0, 0];
  const transform = getComputedStyle(reference).transform;
  if (!transform || transform === 'none') return [0, 0];
  const m = new DOMMatrixReadOnly(transform);
  return [m.e, m.f];
}

/**
 * A floating-ui `offset` that places the float against the trigger at rest. floating-ui measures
 * the trigger with its transform, and `autoUpdate` re-places the float whenever the trigger moves,
 * so without this a float opened by a click lands against the pressed trigger and then jumps by
 * half a pixel once the press settles into the hover sink.
 */
export function restingOffset(gap: number): number {
  const offset = ({ placement, elements }: OffsetState) => {
    const [tx, ty] = sinkOf(elements.reference);
    if (!tx && !ty) return gap;
    const side = placement.split('-')[0];
    const vertical = side === 'top' || side === 'bottom';
    // floating-ui adds mainAxis away from the trigger and negates crossAxis on top/bottom in RTL.
    const main = side === 'bottom' ? -ty : side === 'top' ? ty : side === 'right' ? -tx : tx;
    let cross = vertical ? -tx : -ty;
    if (vertical && getComputedStyle(elements.floating).direction === 'rtl') cross = -cross;
    return { mainAxis: gap + main, crossAxis: cross };
  };
  // ng-primitives types `offset` as a number or options, but hands it to floating-ui untouched,
  // and floating-ui accepts a function of its state.
  return offset as unknown as number;
}

/**
 * The ng-primitives config provider for one kind of float (`provideMenuConfig`, …) with our own
 * settings, built where the trigger is so it picks up the nearest `provideRuOverlays`. A plain
 * `provideMenuConfig` on a trigger would replace whatever the app provided above it.
 */
export function floatConfig<C extends object>(provide: (config: Partial<C>) => Provider[], own: Partial<C>): Provider {
  const [{ provide: token }] = provide({}) as ValueProvider[];
  return {
    provide: token,
    useFactory: () => {
      const gap = (own as { offset?: unknown }).offset;
      const offset = typeof gap === 'number' ? { offset: restingOffset(gap) } : {};
      const config = { shift: { padding: EDGE_PADDING }, ...own, ...offset, ...inject(RU_OVERLAY_CONFIG) } as Partial<C>;
      return (provide(config) as ValueProvider[])[0].useValue;
    },
  };
}

export interface FloatMotionOptions {
  /**
   * Grow from the centre of the trigger (motion rule 1). Turn it off when the float opens somewhere
   * else, like a context menu at the pointer; it then grows from the corner floating-ui placed.
   */
  fromTrigger?: boolean;
  /** Scale the float starts from (0.92; the tooltip uses 0.94). */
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
 * it points `transform-origin` at the trigger and springs in from a slight scale with a fade.
 * The exit is CSS (`float-exit` in _float.scss) on ng-primitives' `data-exit`, so the portal waits
 * for it. Cooldown swaps (`instantTransition`) and Instant speed skip the entrance.
 */
export function floatMotion(options: FloatMotionOptions = {}): void {
  const host: HTMLElement = inject(ElementRef).nativeElement;
  const overlay = injectOverlay();
  const motion = inject(RuMotion);
  let running: Animation[] = [];
  let shown = false;

  afterRenderEffect(() => {
    if (shown || !overlay.isPositioned()) return;
    shown = true;
    const trigger = options.fromTrigger === false ? null : overlay.triggerInjector.get(ElementRef, null)?.nativeElement;
    if (trigger instanceof Element) originFrom(trigger, host);
    else host.style.transformOrigin = overlay.transformOrigin();
    host.setAttribute('data-ru-in', '');
    if (options.enter?.(host)) return;
    if (motion.instant()) return;
    if (overlay.instantTransition()) return;
    running = [
      host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: motion.ms(RU_DURATION.hover), easing: RU_EASE.out }),
      host.animate([{ transform: `scale(${options.from ?? 0.92})` }, { transform: 'none' }], {
        duration: motion.ms(RU_DURATION.enter),
        easing: motion.spring,
      }),
    ];
  });

  // A close during the entrance hands over to the CSS exit from wherever the entrance got to.
  afterRenderEffect(() => {
    if (!overlay.isClosing()) return;
    running.forEach((a) => a.commitStyles?.());
    running.forEach((a) => a.cancel());
    running = [];
  });

  inject(DestroyRef).onDestroy(() => running.forEach((a) => a.cancel()));
}
