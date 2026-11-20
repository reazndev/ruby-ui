import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { NgpThreadSuggestion } from 'ng-primitives/ai';
import { RuInteractive } from '../foundations/interactions';
import { RuShape } from '../foundations/shape';
import { RuStagger } from '../effects/in-view';

/**
 * Starter prompts, usually above the composer of an empty chat: a wrapping row of raised pills
 * that stagger in when the group first comes into view.
 *
 *   <ru-suggestions>
 *     <button ruSuggestion="Summarize this thread in five bullets"><ru-icon [icon]="ruList" /> Summarize</button>
 *   </ru-suggestions>
 */
@Component({
  selector: 'ru-suggestions',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: RuStagger, inputs: ['ruStaggerStep: step'] }],
  host: { class: 'ru-suggestions', role: 'group' },
  styles: `
    .ru-suggestions { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; }

    .ru-suggestion {
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      height: var(--h-md);
      padding: 0 14px;
      border: 0;
      border-radius: var(--r);
      background: none;
      color: var(--fg);
      font: var(--weight) 13px/1.35 var(--font);
      white-space: nowrap;
      cursor: pointer;
      outline: none;
    }
    .ru-suggestion:has(> ru-icon) { padding-left: 11px; }
    .ru-suggestion[data-focus-visible] { --s-focus: 1; }
    .ru-suggestion > ru-icon { flex: none; font-size: 16px; color: var(--fg-3); transition: color var(--t-hover) var(--ease-out); }
    .ru-suggestion:is([data-hover], [data-focus-visible]) > ru-icon { color: var(--accent-fg); }
    .ru-suggestion-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    @media (pointer: coarse) {
      .ru-suggestion::after { content: ''; position: absolute; inset: -4px 0; }
    }
  `,
})
export class RuSuggestions {}

/**
 * One starter prompt. Clicking it puts `ruSuggestion` (the full prompt) into the thread's composer
 * and focuses it, so the label can stay short.
 */
@Component({
  selector: 'button[ruSuggestion]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: NgpThreadSuggestion, inputs: ['ngpThreadSuggestion: ruSuggestion'] }, RuShape, RuInteractive],
  host: { class: 'ru-suggestion', type: 'button', 'data-layer': '1', 'data-paint': 'control' },
  template: `
    <ng-content select="ru-icon" />
    <span class="ru-suggestion-text"><ng-content /></span>
  `,
})
export class RuSuggestion {}
