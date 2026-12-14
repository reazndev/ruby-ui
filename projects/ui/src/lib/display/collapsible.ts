import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { NgpCollapsible, NgpCollapsibleContent, NgpCollapsibleTrigger } from 'ng-primitives/collapsible';
import { RubyAnimateHeight } from '../effects/animate-height';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';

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
      inputs: ['ngpCollapsibleOpen: open', 'ngpCollapsibleDefaultOpen: defaultOpen', 'ngpCollapsibleDisabled: disabled'],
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
    margin-left: calc(-1 * var(--ruby-collapsible-padding, 8px));
    padding: 6px var(--ruby-collapsible-padding, 8px);
    border: 0;
    border-radius: var(--ruby-collapsible-radius, var(--r));
    background: transparent;
    color: var(--fg);
    font: var(--weight) var(--ruby-collapsible-font-size, 14px)/1.3 var(--font);
    text-align: left;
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
    transition:
      opacity var(--t-enter) var(--ease-out),
      filter var(--t-enter) var(--ease-out);
  }
  /* Closed: the inner box drops to zero height but its content still overflows, so the clipped
     host shrinks over it while rubyAnimateHeight runs, then ng-primitives hides it (until-found). */
  .ruby-disclosure-content[data-closed] > .ruby-disclosure-inner {
    height: 0;
    opacity: 0;
    filter: blur(1.2px);
    transition-duration: var(--t-move);
  }
  .ruby-chevron {
    transition: rotate var(--t-morph) var(--ease-spring);
  }
  [data-open] > .ruby-chevron {
    rotate: -180deg;
  }
`;

/** The part that opens. Its height follows `rubyAnimateHeight`. */
@Component({
  selector: 'ruby-collapsible-content, [rubyCollapsibleContent]',
  template: '<div class="ruby-disclosure-inner"><ng-content /></div>',
  hostDirectives: [NgpCollapsibleContent, RubyAnimateHeight],
  host: { class: 'ruby-disclosure-content' },
  styles: RUBY_DISCLOSURE_STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyCollapsibleContent {
  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const motion = inject(RubyMotion);
    // Content that starts closed is hidden (until-found) before it is ever drawn, so its CSS
    // transition has no closed style to start from on the first open: fade it in from code.
    let frame = 0;
    const watch = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => settled(host));
      const inner = host.firstElementChild;
      const duration = motion.ms(RUBY_DURATION.enter);
      if (host.hasAttribute('data-closed') || !inner || !duration) return;
      inner.animate([{ opacity: 0, filter: 'blur(1.2px)' }, {}], { duration, easing: RUBY_EASE.out });
    });
    watch.observe(host, { attributes: true, attributeFilter: ['data-closed'] });
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(frame);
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
  // Only the height and the inner fade: looping animations inside the content never finish.
  const motion = () => [host, host.firstElementChild].flatMap((el) => el?.getAnimations() ?? []);
  void Promise.allSettled(motion().map((animation) => animation.finished)).then(() => {
    if (motion().some((animation) => animation.playState === 'running')) return;
    host.dispatchEvent(new AnimationEvent('animationend'));
  });
}

export const RubyCollapsibleImports = [RubyCollapsible, RubyCollapsibleTrigger, RubyCollapsibleContent] as const;
