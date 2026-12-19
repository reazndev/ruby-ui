import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type AsciiOptions } from '@reazndev/ruby-ui/pixel';
import {
  DEMO,
  NOTCH,
  pickOptions,
  PIXEL_IMPORTS,
  REPLAY_ICON,
} from '@showcase/pages/pixel-shared/pixel-shared';

const BLOCKS = ' .·:░▒▓█';

@Component({
  selector: 'sc-pixel-ascii-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="ASCII"
      lede="Images, video and canvas drawn as characters."
    >
      <sc-versions>
        <sc-version
          name="Color ripple"
          label="default"
        >
          <ruby-aspect-frame ratio="1">
            <figure
              class="px-media"
              rubyAscii
            >
              <img
                [src]="demo.peak"
                alt="Snow peak at dusk"
                width="720"
                height="900"
              />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version
          name="Scramble in"
          label='trigger="view" color="--fg"'
        >
          <ruby-aspect-frame
            ratio="3/2"
            [shape]="notch"
            [shapeTarget]="replayButton"
          >
            <figure
              class="px-media"
              rubyAscii
              trigger="view"
              color="--fg"
              cell="10"
              [pointer]="false"
              #scramble="rubyAscii"
            >
              <img
                [src]="demo.valley"
                alt="Valley in evening light"
                width="960"
                height="640"
              />
            </figure>
            <span
              #replayButton
              rubyFrameAction
              class="px-replay"
            >
              <button
                rubyIconButton
                round
                variant="float"
                [icon]="replayIcon"
                aria-label="Replay"
                (click)="scramble.replay()"
              ></button>
            </span>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Ruby video">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              [rubyAscii]="blocks"
              trigger="hover"
              color="--ruby-900"
              cell="8"
              [pointer]="false"
            >
              <video
                [src]="demo.loop"
                autoplay
                [muted]="true"
                loop
                playsinline
                aria-label="Drifting light blobs"
              ></video>
            </figure>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>

      <sc-section title="Colors">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (c of colors; track c.value) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    rubyAscii
                    [color]="c.value"
                    trigger="none"
                  >
                    <img
                      [src]="demo.peak"
                      alt=""
                      width="720"
                      height="900"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ c.label }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Cell sizes">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (size of cellSizes; track size) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    rubyAscii
                    [cell]="size"
                    trigger="none"
                    [pointer]="false"
                  >
                    <img
                      [src]="demo.peak"
                      alt=""
                      width="720"
                      height="900"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ size }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ color: color(), trigger: trigger(), cell: cell(), pointer: pointer() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Color
            <ruby-select
              [options]="colorOptions"
              [value]="color()"
              (valueChange)="color.set($event ?? 'sampled')"
              aria-label="Color"
          /></label>
          <label class="ctrl"
            >Trigger
            <ruby-select
              [options]="triggerOptions"
              [value]="trigger()"
              (valueChange)="trigger.set($event ?? 'none')"
              aria-label="Trigger"
          /></label>
          <label class="ctrl"
            >Cell
            <ruby-select
              [options]="cellOptions"
              [value]="cell()"
              (valueChange)="cell.set($event ?? '9')"
              aria-label="Cell"
          /></label>
          <ruby-switch [(checked)]="pointer">Pointer ripple</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyAscii
              [color]="color()"
              [trigger]="trigger()"
              [cell]="cell()"
              [pointer]="pointer()"
            >
              <img
                [src]="demo.peak"
                alt="Snow peak at dusk"
                width="720"
                height="900"
              />
            </figure>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelAsciiPage {
  protected readonly demo = DEMO;
  protected readonly notch = NOTCH;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly blocks = BLOCKS;
  protected readonly colors = [
    { value: 'sampled', label: 'Sampled' },
    { value: '--fg', label: 'Ink' },
    { value: '--ruby-900', label: 'Ruby' },
  ];
  protected readonly cellSizes = [6, 12, 18];
  protected readonly colorOptions = pickOptions(
    this.colors.map((c) => c.value),
    (v) => this.colors.find((c) => c.value === v)!.label,
  );
  protected readonly triggerOptions = pickOptions<NonNullable<AsciiOptions['trigger']>>([
    'none',
    'view',
    'hover',
  ]);
  protected readonly cellOptions = pickOptions(['6', '9', '12', '15', '18']);
  protected readonly color = signal('sampled');
  protected readonly trigger = signal<AsciiOptions['trigger']>('none');
  protected readonly cell = signal('9');
  protected readonly pointer = signal(true);
}
