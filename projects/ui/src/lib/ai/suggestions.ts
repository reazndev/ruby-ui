import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { NgpThreadSuggestion } from 'ng-primitives/ai';

import { RubyStagger } from '../effects/in-view';
import { RubyInteractive } from '../foundations/interactions/interactive';
import { RubyShape } from '../foundations/shape/shape';

/**
 * Starter prompts, usually above the composer of an empty chat: a wrapping row of −1 pills
 * that stagger in when the group first comes into view.
 *
 *   <ruby-suggestions>
 *     <button rubySuggestion="Summarize this thread in five bullets"><ruby-icon [icon]="rubyList" /> Summarize</button>
 *   </ruby-suggestions>
 */
@Component({
  selector: 'ruby-suggestions',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: RubyStagger, inputs: ['rubyStaggerStep: step'] }],
  host: { class: 'ruby-suggestions', role: 'group' },
  styles: `
    /* Public knobs (docs/restyling.md): --ruby-suggestions-height, -padding, -radius, -gap,
       -font-size. Each is only read, with today's value as the fallback. */
    .ruby-suggestions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ruby-suggestions-gap, 8px);
      min-width: 0;
    }

    .ruby-suggestion {
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      height: var(--ruby-suggestions-height, var(--h-md));
      padding: 0 var(--ruby-suggestions-padding, 14px);
      border: 0;
      border-radius: var(--ruby-suggestions-radius, var(--r));
      background: none;
      color: var(--fg);
      font: var(--weight) var(--ruby-suggestions-font-size, 13px)/1.35 var(--font);
      white-space: nowrap;
      cursor: pointer;
      outline: none;
    }
    .ruby-suggestion:has(> ruby-icon) {
      padding-left: calc(var(--ruby-suggestions-padding, 14px) - 3px);
    }
    .ruby-suggestion[data-focus-visible] {
      --s-focus: 1;
    }
    .ruby-suggestion > ruby-icon {
      flex: none;
      font-size: 16px;
      color: var(--fg-3);
      transition: color var(--t-hover) var(--ease-out);
    }
    .ruby-suggestion:is([data-hover], [data-focus-visible]) > ruby-icon {
      color: var(--fg);
    }
    .ruby-suggestion-text {
      min-width: 0;
    }
  `,
})
export class RubySuggestions {}

/**
 * One starter prompt. Clicking it puts `rubySuggestion` (the full prompt) into the thread's composer
 * and focuses it, so the label can stay short.
 */
@Component({
  selector: 'button[rubySuggestion]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    { directive: NgpThreadSuggestion, inputs: ['ngpThreadSuggestion: rubySuggestion'] },
    RubyShape,
    RubyInteractive,
  ],
  host: { class: 'ruby-suggestion ruby-touch', type: 'button', 'data-layer': '-1' },
  template: `
    <ng-content select="ruby-icon" />
    <span class="ruby-suggestion-text ruby-truncate ruby-control-label"><ng-content /></span>
  `,
})
export class RubySuggestion {}

export const RubySuggestionsImports = [RubySuggestions, RubySuggestion] as const;
