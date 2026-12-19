import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type RubyButtonSize, RubyHoldButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { rubyTrash2 } from '@reazndev/ruby-ui/icons';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-act-hold-button-page',
  imports: [SC_KIT, RubyHoldButton, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Hold to confirm"
      lede="Hold until the sweep fills, then let go. At Instant speed it arms a second press."
    >
      <sc-section title="Hold until the sweep fills">
        <button
          rubyHoldButton
          [icon]="trash"
          (confirm)="done('Deleted project')"
          >Delete project</button
        >
      </sc-section>

      <sc-section title="Sizes and disabled">
        <ng-container *rubyLazy>
          <button
            rubyHoldButton
            size="sm"
            (confirm)="done('Removed')"
            >Remove</button
          >
          <button
            rubyHoldButton
            size="lg"
            [icon]="trash"
            (confirm)="done('Deleted')"
            >Delete</button
          >
          <button
            rubyHoldButton
            disabled
            >Delete</button
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ duration: duration(), size: size(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Duration
            <ruby-select
              [options]="durationOptions"
              [value]="duration()"
              (valueChange)="duration.set($event ?? 1200)"
              aria-label="Duration"
          /></label>
          <label class="ctrl"
            >Size
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 'md')"
              aria-label="Size"
          /></label>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <button
            rubyHoldButton
            [duration]="duration()"
            [size]="size()"
            [disabled]="disabled()"
            [icon]="trash"
            (confirm)="done('Confirmed')"
            >Delete project</button
          >
        </ng-container>
      </sc-section>

      <p
        class="log"
        aria-live="polite"
        >{{ log() }}</p
      >
    </sc-page>
  `,
  styles: `
    .log {
      margin: 0;
      min-height: 1em;
      font-size: 12px;
      color: var(--fg-3);
    }
  `,
})
export class ActHoldButtonPage {
  protected readonly trash = rubyTrash2;
  protected readonly log = signal('');
  protected readonly duration = signal(1200);
  protected readonly size = signal<RubyButtonSize>('md');
  protected readonly disabled = signal(false);
  protected readonly durationOptions: Array<RubyPickOption<number>> = [600, 1200, 2000].map(
    (value) => ({ value, label: `${value} ms` }),
  );
  protected readonly sizeOptions = pickOptions<RubyButtonSize>(['sm', 'md', 'lg']);
  private n = 0;

  protected done(what: string): void {
    this.log.set(`${what} (${++this.n})`);
  }
}
