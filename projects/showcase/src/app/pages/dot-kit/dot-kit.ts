import { ChangeDetectionStrategy, Component, DestroyRef, inject, input } from '@angular/core';
import { RuIcon, RuIconData, RuInteractive } from '@ruby/ui';

/** A round ghost icon button for the dot-matrix demos (replay, step, toggle). */
@Component({
  selector: 'button[scDotAction]',
  imports: [RuIcon],
  hostDirectives: [RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-icon [icon]="icon()" />`,
  host: { type: 'button', '[attr.aria-label]': 'label()', '[title]': 'label()' },
  styles: `
    :host {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      padding: 0;
      border: 0;
      border-radius: var(--r);
      background: transparent;
      color: var(--fg-3);
      font-size: 18px;
      cursor: pointer;
      transition:
        background-color var(--t-hover) var(--ease-out),
        color var(--t-hover) var(--ease-out),
        transform var(--t-move) var(--ease-spring);
    }
    :host([data-hover]) { background: var(--hover-fill); color: var(--fg); }
  `,
})
export class ScDotAction {
  readonly icon = input.required<RuIconData>();
  readonly label = input.required<string>();
}

/** Calls `fn` every `ms` until the page is destroyed. */
export function every(ms: number, fn: () => void): void {
  const id = setInterval(fn, ms);
  inject(DestroyRef).onDestroy(() => clearInterval(id));
}
