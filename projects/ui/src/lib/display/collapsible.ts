import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation } from '@angular/core';
import { NgpCollapsible, NgpCollapsibleContent, NgpCollapsibleTrigger } from 'ng-primitives/collapsible';
import { RuAnimateHeight } from '../effects/animate-height';

/**
 * Shows and hides content with animated height. Behavior and ARIA come from the ng-primitives
 * collapsible; the height comes from `ruAnimateHeight`, so it scales with the global speed.
 *
 *   <div ruCollapsible [(open)]="open">
 *     <button ruCollapsibleTrigger>Details <ru-icon class="ru-chevron" [icon]="ruChevronDown" /></button>
 *     <ru-collapsible-content motion="spring">…</ru-collapsible-content>
 *   </div>
 *
 * Inputs: `open` (two-way), `defaultOpen`, `disabled`. A `.ru-chevron` inside the trigger turns
 * over with the spring when open.
 */
@Directive({
  selector: '[ruCollapsible], ru-collapsible',
  hostDirectives: [
    {
      directive: NgpCollapsible,
      inputs: ['ngpCollapsibleOpen: open', 'ngpCollapsibleDefaultOpen: defaultOpen', 'ngpCollapsibleDisabled: disabled'],
      outputs: ['ngpCollapsibleOpenChange: openChange'],
    },
  ],
  host: { class: 'ru-collapsible' },
})
export class RuCollapsible {}

/** The button that opens and closes its collapsible: an inline row with the label and a chevron. */
@Directive({
  selector: '[ruCollapsibleTrigger]',
  hostDirectives: [NgpCollapsibleTrigger],
  host: { class: 'ru-collapsible-trigger' },
})
export class RuCollapsibleTrigger {}

/**
 * Shared CSS of collapsible and accordion content and of turning chevrons. The inline-row trigger
 * look sits at zero specificity so a component with its own trigger (reasoning) restyles it freely.
 */
export const RU_DISCLOSURE_STYLES = `
  :where(.ru-collapsible-trigger) {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    /* The pill's padding hangs into the margin so the label lines up with the content. */
    margin-left: -8px;
    padding: 6px 8px;
    border: 0;
    border-radius: var(--r);
    background: transparent;
    color: var(--fg);
    font: var(--weight) 14px/1.3 var(--font);
    text-align: left;
    cursor: pointer;
    outline: none;
    transition: background-color var(--t-hover) var(--ease-out);
  }
  :where(.ru-collapsible-trigger:hover:not([data-disabled])) { background-color: var(--hover-fill); }
  :where(.ru-collapsible-trigger) > .ru-chevron {
    color: var(--fg-3);
    transition-property: rotate, color;
  }
  :where(.ru-collapsible-trigger:is(:hover, [data-open])) > .ru-chevron { color: var(--fg); }
  :where(.ru-collapsible-trigger:focus-visible) {
    outline: var(--focus-width) solid var(--focus);
    outline-offset: var(--focus-offset);
  }
  :where(.ru-collapsible-trigger[data-disabled]) {
    opacity: var(--disabled-opacity);
    cursor: not-allowed;
  }
  .ru-disclosure-content {
    display: block;
    overflow: clip;
  }
  .ru-disclosure-inner {
    transition:
      opacity var(--t-enter) var(--ease-out),
      filter var(--t-enter) var(--ease-out);
  }
  /* Closed: the inner box drops to zero height but its content still overflows, so the clipped
     host shrinks over it while ruAnimateHeight runs, then ng-primitives hides it (until-found). */
  .ru-disclosure-content[data-closed] > .ru-disclosure-inner {
    height: 0;
    opacity: 0;
    filter: blur(1.2px);
    transition-duration: var(--t-move);
  }
  .ru-chevron {
    transition: rotate var(--t-morph) var(--ease-spring);
  }
  [data-open] > .ru-chevron {
    rotate: -180deg;
  }
`;

/**
 * The part that opens. `motion`: `ease` (default), `spring` or `fade` (see `ruAnimateHeight`).
 */
@Component({
  selector: 'ru-collapsible-content, [ruCollapsibleContent]',
  template: '<div class="ru-disclosure-inner"><ng-content /></div>',
  hostDirectives: [NgpCollapsibleContent, { directive: RuAnimateHeight, inputs: ['ruAnimateHeight: motion'] }],
  host: { class: 'ru-disclosure-content' },
  styles: RU_DISCLOSURE_STYLES,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuCollapsibleContent {}
