import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButtonSize, RubyHoldButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyTrash2 } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-hold-button-page',
  imports: [SC_KIT, RubyHoldButton, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Hold to confirm" lede="Hold until the sweep fills, then let go. At Instant speed it arms a second press.">
      <sc-section title="Hold until the sweep fills">
        <button rubyHoldButton [icon]="trash" (confirm)="done('Deleted project')">Delete project</button>
      </sc-section>

      <sc-section title="Sizes and disabled">
        <button rubyHoldButton size="sm" (confirm)="done('Removed')">Remove</button>
        <button rubyHoldButton size="lg" [icon]="trash" (confirm)="done('Deleted')">Delete</button>
        <button rubyHoldButton disabled>Delete</button>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-segmented [value]="duration()" (valueChange)="duration.set($event ?? 1200)" aria-label="Duration">
            <button [rubyToggle]="600">600 ms</button>
            <button [rubyToggle]="1200">1200 ms</button>
            <button [rubyToggle]="2000">2000 ms</button>
          </ruby-segmented>
          <ruby-segmented [value]="size()" (valueChange)="size.set($event ?? 'md')" aria-label="Size">
            <button rubyToggle="sm">Sm</button>
            <button rubyToggle="md">Md</button>
            <button rubyToggle="lg">Lg</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="tweak">
          <div class="stage">
            <button
              rubyHoldButton
              [duration]="duration()"
              [size]="size()"
              [disabled]="disabled()"
              [icon]="trash"
              (confirm)="done('Confirmed (' + duration() + 'ms)')"
            >
              Delete project
            </button>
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
  protected readonly trash = rubyTrash2;
  protected readonly log = signal('');
  protected readonly duration = signal(1200);
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
  private n = 0;

  protected done(what: string): void {
    this.log.set(`${what} (${++this.n})`);
  }
}
