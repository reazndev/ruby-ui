import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  linkedSignal,
  PLATFORM_ID,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  injectCollapsibleState,
  NgpCollapsible,
  NgpCollapsibleContent,
  NgpCollapsibleTrigger,
} from 'ng-primitives/collapsible';

import { RubyAnimateHeight } from '../effects/animate-height';
import { cancelFrame } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero } from '../foundations/numeric';

/**
 * Shows and hides content with animated height. Behavior and ARIA come from the ng-primitives
 * collapsible; the height comes from `rubyAnimateHeight`, so it scales with the global speed.
 *
 *   <div rubyCollapsible [(open)]="open">
 *     <button rubyCollapsibleTrigger>Details <ruby-icon class="ruby-chevron" [icon]="rubyChevronDown" /></button>
 *     <ruby-collapsible-content>…</ruby-collapsible-content>
 *   </div>
 *
 * Inputs: `open` (two-way), `defaultOpen`, `disabled`. A `.ruby-chevron` inside the trigger turns
 * over with the spring when open.
 */
@Directive({
  selector: '[rubyCollapsible], ruby-collapsible',
  hostDirectives: [
    {
      directive: NgpCollapsible,
      inputs: [
        'ngpCollapsibleOpen: open',
        'ngpCollapsibleDefaultOpen: defaultOpen',
        'ngpCollapsibleDisabled: disabled',
      ],
      outputs: ['ngpCollapsibleOpenChange: openChange'],
    },
  ],
  host: { class: 'ruby-collapsible' },
})
export class RubyCollapsible {}

/** The button that opens and closes its collapsible: an inline row with the label and a chevron. */
@Directive({
  selector: '[rubyCollapsibleTrigger]',
  hostDirectives: [NgpCollapsibleTrigger],
  host: { class: 'ruby-collapsible-trigger' },
})
export class RubyCollapsibleTrigger {}

/**
 * Shared CSS of collapsible and accordion content and of turning chevrons. The inline-row trigger
 * look sits at zero specificity so a component with its own trigger (reasoning) restyles it freely.
 */
export const RUBY_DISCLOSURE_STYLES = `
  /* Public knobs (docs/restyling.md): --ruby-collapsible-padding, -gap, -radius, -font-size, on the
     trigger. Each is only read, with today's value as the fallback, so an unset knob changes nothing. */
  :where(.ruby-collapsible-trigger) {
    display: inline-flex;
    align-items: center;
    gap: var(--ruby-collapsible-gap, 6px);
    /* The pill's padding hangs into the margin so the label lines up with the content. */
    margin-inline-start: calc(-1 * var(--ruby-collapsible-padding, 8px));
    padding: 6px var(--ruby-collapsible-padding, 8px);
    border: 0;
    border-radius: var(--ruby-collapsible-radius, var(--r));
    background: transparent;
    color: var(--fg);
    font: var(--weight) var(--ruby-collapsible-font-size, 14px)/1.3 var(--font);
    text-align: start;
    cursor: pointer;
    outline: none;
    transition: background-color var(--t-hover) var(--ease-out);
  }
  :where(.ruby-collapsible-trigger) > .ruby-chevron {
    color: var(--fg-3);
    transition-property: rotate, color;
  }
  :where(.ruby-collapsible-trigger[data-open]) > .ruby-chevron { color: var(--fg); }
  /* Touch screens keep a tapped element hovered, so only a fine pointer paints hover. */
  @media (hover: hover) and (pointer: fine) {
    :where(.ruby-collapsible-trigger:hover:not([data-disabled])) { background-color: var(--hover-fill); }
    :where(.ruby-collapsible-trigger:hover) > .ruby-chevron { color: var(--fg); }
  }
  :where(.ruby-collapsible-trigger:focus-visible) {
    outline: var(--focus-width) solid var(--focus);
    outline-offset: var(--focus-offset);
  }
  :where(.ruby-collapsible-trigger[data-disabled]) {
    opacity: var(--disabled-opacity);
    cursor: not-allowed;
  }
  .ruby-disclosure-content {
    display: block;
    overflow: clip;
  }
  .ruby-disclosure-inner {
    display: flow-root;
  }
  /* Closed: the inner box drops to zero height but its content still overflows, so the clipped
     host shrinks over it while rubyAnimateHeight runs, then ng-primitives hides it (until-found).
     The fade between the two states runs from code (RubyCollapsibleContent). */
  .ruby-disclosure-content[data-closed] > .ruby-disclosure-inner {
    height: 0;
    opacity: 0;
    filter: blur(1.2px);
  }
  .ruby-chevron {
    transition: rotate var(--t-morph) var(--ease-spring);
  }
  [data-open] > .ruby-chevron {
    rotate: -180deg;
  }
`;

/**
 * Content that `ruby-collapsible-content` builds on its first open and keeps after. Use it for
 * heavy content in long lists of closed sections. Until then the browser's find in page cannot
 * reach it.
 *
 *   <ruby-collapsible-content><ng-template rubyCollapsibleLazy>…</ng-template></ruby-collapsible-content>
 */
@Directive({ selector: 'ng-template[rubyCollapsibleLazy]' })
export class RubyCollapsibleLazy {
  readonly template = inject(TemplateRef);
}

/** The ends of the content's fade. */
const OPEN = { opacity: 1, filter: 'blur(0px)' };
const CLOSED = { opacity: 0, filter: 'blur(1.2px)' };

/** The part that opens. Its height follows `rubyAnimateHeight`. */
@Component({
  selector: 'ruby-collapsible-content, [rubyCollapsibleContent]',
  imports: [NgTemplateOutlet],
  template: `<div class="ruby-disclosure-inner"
    ><ng-content />
    @if (opened() && lazy(); as lazy) {
      <ng-container [ngTemplateOutlet]="lazy.template" />
    }
  </div>`,
  hostDirectives: [NgpCollapsibleContent, RubyAnimateHeight],
  host: { class: 'ruby-disclosure-content' },
  styles: RUBY_DISCLOSURE_STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyCollapsibleContent {
  protected readonly lazy = contentChild(RubyCollapsibleLazy);
  private readonly state = injectCollapsibleState();
  /** Latches on the first open, so lazy content is built once and kept. */
  protected readonly opened = linkedSignal<boolean, boolean>({
    source: () => this.state().open(),
    computation: (open, previous) => open || previous?.value === true,
  });

  constructor() {
    // The server has no MutationObserver and draws no motion.
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(RubyMotion);
    // Content that starts closed is hidden (until-found) before it is ever drawn, so a CSS
    // transition would have no closed style to start from on the first open: fade it from code.
    let frame = 0;
    let fade: Animation | undefined;
    const watch = new MutationObserver(() => {
      cancelFrame(frame);
      frame = requestAnimationFrame(() => settled(host));
      const inner = host.firstElementChild;
      const open = !host.hasAttribute('data-closed');
      const duration = motion.ms(open ? RUBY_DURATION.enter : RUBY_DURATION.move);
      if (!inner) {
        return;
      }
      // Turned around midway: go on from what is on screen.
      const { opacity, filter } = getComputedStyle(inner);
      const rest = open ? CLOSED : OPEN;
      const from = fade?.playState === 'running' ? { opacity, filter } : rest;
      fade?.cancel();
      fade =
        isNonZero(duration) && typeof inner.animate === 'function'
          ? inner.animate([from, open ? OPEN : CLOSED], { duration, easing: RUBY_EASE.out })
          : undefined;
    });
    watch.observe(host, { attributes: true, attributeFilter: ['data-closed'] });
    inject(DestroyRef).onDestroy(() => {
      cancelFrame(frame);
      watch.disconnect();
    });
  }
}

/**
 * ng-primitives keeps data-enter and data-exit on the content until a CSS animation ends on it, but
 * the height moves through Web Animations (rubyAnimateHeight), which fire no such event. Once the
 * content's height and its inner box's fade have finished, send that event, so styles that wait
 * for an open or close to finish see it end.
 */
function settled(host: HTMLElement): void {
  // ng-primitives doesn't set a motion marker on initial render. Without one there is nothing
  // for an animationend event to clear, and getAnimations() can force the new page to lay out.
  const pending = () => host.hasAttribute('data-enter') || host.hasAttribute('data-exit');
  if (!pending()) {
    return;
  }
  // Only the height and the inner fade: looping animations inside the content never finish.
  const motion = () => [host, host.firstElementChild].flatMap((el) => el?.getAnimations() ?? []);
  Promise.allSettled(motion().map((animation) => animation.finished))
    .then(() => {
      if (!pending() || motion().some((animation) => animation.playState === 'running')) {
        return;
      }
      host.dispatchEvent(new AnimationEvent('animationend'));
    })
    .catch((error: unknown) => reportError(error));
}

export const RubyCollapsibleImports = [
  RubyCollapsible,
  RubyCollapsibleTrigger,
  RubyCollapsibleContent,
  RubyCollapsibleLazy,
] as const;
