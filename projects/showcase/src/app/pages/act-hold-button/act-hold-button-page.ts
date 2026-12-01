import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuButtonSize,
  RuHoldButton,
  RuSegmented,
  RuSwitch,
  RuToggle,
  ruTrash2,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-hold-button-page',
  imports: [SC_KIT, RuHoldButton, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hold to confirm" lede="Hold until the sweep fills, then let go. At Instant speed it arms a second press.">
      <sc-section title="Hold until the sweep fills">
        <button ruHoldButton [icon]="trash" (confirm)="done('Deleted project')">Delete project</button>
      </sc-section>

      <sc-section title="Sizes and disabled">
        <button ruHoldButton size="sm" (confirm)="done('Removed')">Remove</button>
        <button ruHoldButton size="lg" [icon]="trash" (confirm)="done('Deleted')">Delete</button>
        <button ruHoldButton disabled>Delete</button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <button
              ruHoldButton
              [duration]="duration()"
              [size]="size()"
              [disabled]="disabled()"
              [icon]="trash"
              (confirm)="done('Confirmed (' + duration() + 'ms)')"
            >
              Delete project
            </button>
          </div>
          <div class="controls">
            <ru-segmented [value]="duration()" (valueChange)="duration.set($event ?? 1200)" aria-label="Duration">
              <button [ruToggle]="600">600 ms</button>
              <button [ruToggle]="1200">1200 ms</button>
              <button [ruToggle]="2000">2000 ms</button>
            </ru-segmented>
            <ru-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
              <button ruToggle="sm">Sm</button>
              <button ruToggle="md">Md</button>
              <button ruToggle="lg">Lg</button>
            </ru-segmented>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>

      <p class="log" aria-live="polite">{{ log() }}</p>
    </sc-page>
  `,
  styles: `
    .log { margin: 0; min-height: 1em; font-size: 12px; color: var(--fg-3); }
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .stage { display: flex; align-items: center; min-height: 44px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
  `,
})
export class ActHoldButtonPage {
  protected readonly trash = ruTrash2;
  protected readonly log = signal('');
  protected readonly duration = signal(1200);
  protected readonly size = signal<RuButtonSize>('md');
  protected readonly disabled = signal(false);
  private n = 0;

  protected done(what: string): void {
    this.log.set(`${what} (${++this.n})`);
  }
}
