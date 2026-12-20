import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyNumberField } from '@reazndev/ruby-ui/fields';
import { RubyVideo } from '@reazndev/ruby-ui/media';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '@showcase/pages/media-shared/media';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-media-video-page',
  imports: [MEDIA_IMPORTS, RubyVideo, RubySwitch, RubySelect, RubyNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Video player"
      lede="Minimal controls on a floating pill; they fade while the video plays and the pointer rests."
    >
      <sc-section title="Player">
        <ruby-video
          class="demo wide"
          src="media/fog-loop.webm"
          poster="media/wide-1.jpg"
          label="Peaks in drifting fog"
          ratio="16/10"
        />
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ loop: loop(), ratio: ratio(), controls: controls(), idleDelay: idleDelay() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="loop">Loop</ruby-switch>
          <label class="ctrl"
            >Ratio
            <ruby-select
              [options]="ratioOptions"
              [value]="ratio()"
              (valueChange)="ratio.set($event ?? '16/9')"
              aria-label="Ratio"
          /></label>
          <ruby-switch [(checked)]="controls">Controls</ruby-switch>
          @if (controls()) {
            <label class="ctrl"
              >Idle delay
              <ruby-number-field
                [value]="idleDelay()"
                (valueChange)="idleDelay.set($event ?? 1800)"
                [min]="0"
                [step]="200"
                [largeStep]="1000"
                aria-label="Idle delay"
            /></label>
          }
        </div>
        <ng-container *rubyLazy>
          <ruby-video
            class="demo wide"
            src="media/fog-loop.webm"
            label="Peaks in drifting fog"
            [ratio]="ratio()"
            [loop]="loop()"
            [controls]="controls()"
            [idleDelay]="idleDelay()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide {
        max-width: 560px;
      }
      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    `,
  ],
})
export class MediaVideoPage {
  protected readonly loop = signal(true);
  protected readonly ratio = signal('16/9');
  protected readonly controls = signal(true);
  /** Milliseconds, the player's own default. */
  protected readonly idleDelay = signal(1800);
  protected readonly ratioOptions = pickOptions(['16/9', '16/10', '1']);
}
