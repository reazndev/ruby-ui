import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuHoldButton, ruTrash2 } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-hold-button-page',
  imports: [SC_KIT, RuHoldButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hold to confirm" lede="Hold, then let go. At Instant speed it asks twice instead.">
      <sc-section title="Hold until the sweep fills">
        <button ruHoldButton [icon]="trash" (confirm)="done('Deleted project')">Delete project</button>
      </sc-section>
      <sc-section title="Sizes and disabled">
        <button ruHoldButton size="sm" (confirm)="done('Removed')">Remove</button>
        <button ruHoldButton size="lg" [icon]="trash" (confirm)="done('Deleted')">Delete</button>
        <button ruHoldButton disabled>Delete</button>
      </sc-section>
      <p class="log" aria-live="polite">{{ log() }}</p>
    </sc-page>
  `,
  styles: `.log { margin: 0; min-height: 1em; font-size: 12px; color: var(--fg-3); }`,
})
export class ActHoldButtonPage {
  protected readonly trash = ruTrash2;
  protected readonly log = signal('');
  private n = 0;
  protected done(what: string): void {
    this.log.set(`${what} (${++this.n})`);
  }
}
