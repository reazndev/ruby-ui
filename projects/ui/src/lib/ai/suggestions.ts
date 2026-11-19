import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject, input } from '@angular/core';
import { NgpThreadSuggestion } from 'ng-primitives/ai';
import { RuInteractive } from '../foundations/interactions';
import { RuShape } from '../foundations/shape';
import { RuStagger } from '../effects/in-view';
import { RuIcon, ruArrowUpRight } from '../icons';

/**
 * - `chips`: a wrapping row of raised pills.
 * - `cards`: a two-column grid of small raised cards, icon on top.
 * - `list`: quiet full-width rows with a trailing arrow, Linear-style.
 */
export type RuSuggestionsLook = 'chips' | 'cards' | 'list';

/**
 * Starter prompts, usually above the composer of an empty chat. The suggestions stagger in when
 * the group first comes into view.
 *
 *   <ru-suggestions look="cards">
 *     <button ruSuggestion="Summarize this thread in five bullets"><ru-icon [icon]="ruList" /> Summarize</button>
 *   </ru-suggestions>
 */
@Component({
  selector: 'ru-suggestions',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: RuStagger, inputs: ['ruStaggerStep: step'] }],
  host: { class: 'ru-suggestions', role: 'group', '[attr.data-look]': 'look()' },
  styles: `
    .ru-suggestions { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; }
    .ru-suggestions[data-look='cards'] { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
    .ru-suggestions[data-look='list'] { flex-direction: column; flex-wrap: nowrap; gap: 0; }

    .ru-suggestion {
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      padding: 0;
      border: 0;
      background: none;
      color: var(--fg);
      font: var(--weight) 13.5px/1.35 var(--font);
      text-align: start;
      cursor: pointer;
      outline: none;
    }
    .ru-suggestion[data-focus-visible] { --s-focus: 1; }
    .ru-suggestion > ru-icon { flex: none; font-size: 16px; color: var(--fg-3); transition: color var(--t-hover) var(--ease-out); }
    .ru-suggestion:is([data-hover], [data-focus-visible]) > ru-icon:not(.ru-suggestion-go) { color: var(--accent); }
    .ru-suggestion-text { min-width: 0; }

    .ru-suggestions[data-look='chips'] .ru-suggestion { height: calc(34px * var(--density)); padding: 0 14px; border-radius: var(--r); white-space: nowrap; }
    .ru-suggestions[data-look='chips'] .ru-suggestion:has(> ru-icon) { padding-left: 11px; }

    .ru-suggestions[data-look='cards'] .ru-suggestion {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      min-height: 84px;
      padding: 12px 14px;
      border-radius: var(--r-card);
      color: var(--fg-2);
    }
    .ru-suggestions[data-look='cards'] .ru-suggestion:is([data-hover], [data-focus-visible]) { color: var(--fg); }

    .ru-suggestions[data-look='list'] .ru-suggestion {
      width: 100%;
      height: calc(40px * var(--density));
      padding: 0 12px;
      border-radius: 12px;
      color: var(--fg-2);
      transition: color var(--t-hover) var(--ease-out);
    }
    .ru-suggestions[data-look='list'] .ru-suggestion:is([data-hover], [data-focus-visible]) { --s-top: var(--hover-fill); --s-bot: var(--hover-fill); color: var(--fg); }
    .ru-suggestion-go { margin-left: auto; flex: none; font-size: 14px; color: var(--fg-3); opacity: 0; translate: -4px 0; transition: opacity var(--t-hover) var(--ease-out), translate var(--t-move) var(--ease-spring); }
    .ru-suggestion:is([data-hover], [data-focus-visible]) > .ru-suggestion-go { opacity: 1; translate: 0 0; }
    .ru-suggestion-text { overflow: hidden; text-overflow: ellipsis; }
    .ru-suggestions[data-look='list'] .ru-suggestion-text { white-space: nowrap; }
  `,
})
export class RuSuggestions {
  readonly look = input<RuSuggestionsLook>('chips');
}

/**
 * One starter prompt. Clicking it puts `ruSuggestion` (the full prompt) into the thread's composer
 * and focuses it, so the label can stay short.
 */
@Component({
  selector: 'button[ruSuggestion]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: NgpThreadSuggestion, inputs: ['ngpThreadSuggestion: ruSuggestion'] }, RuShape, RuInteractive],
  host: {
    class: 'ru-suggestion',
    type: 'button',
    '[attr.data-layer]': 'group.look() === "list" ? null : 1',
    '[attr.data-paint]': 'group.look() === "chips" ? "control" : group.look() === "cards" ? "surface" : null',
  },
  template: `
    <ng-content select="ru-icon" />
    <span class="ru-suggestion-text"><ng-content /></span>
    @if (group.look() === 'list') {
      <ru-icon class="ru-suggestion-go" [icon]="go" />
    }
  `,
})
export class RuSuggestion {
  protected readonly group = inject(RuSuggestions);
  protected readonly go = ruArrowUpRight;
}
