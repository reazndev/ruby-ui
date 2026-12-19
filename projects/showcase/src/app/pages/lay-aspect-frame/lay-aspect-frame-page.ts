import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { notchShape } from '@reazndev/ruby-ui';
import { RubyLayout } from '@reazndev/ruby-ui/effects';
import { rubyArrowRight, rubyExpand } from '@reazndev/ruby-ui/icons';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-lay-aspect-frame-page',
  imports: [LAY_IMPORTS, RubyAspectFrame, RubyLayout, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Aspect frame"
      lede="Media at a fixed ratio, clipped to the G2 outline."
    >
      <sc-versions>
        <sc-version
          name="G2 frame"
          label="default"
        >
          <ruby-aspect-frame
            class="demo"
            ratio="7/5"
          >
            <img
              src="media/wide-1.jpg"
              alt="Peaks above the fog"
            />
          </ruby-aspect-frame>
        </sc-version>
        <sc-version
          name="Notched action"
          label="shape + rubyFrameAction"
        >
          <ruby-aspect-frame
            class="demo"
            ratio="7/5"
            [shape]="notch"
            [shapeTarget]="open"
          >
            <img
              src="media/hills-after.jpg"
              alt="Valley in evening light"
            />
            <span
              #open
              rubyFrameAction
              class="act"
            >
              <button
                rubyIconButton
                round
                variant="float"
                [icon]="rubyExpand"
                aria-label="Open"
              ></button>
            </span>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Ratios">
        <ng-container *rubyLazy>
          <div class="ratios">
            @for (r of ratios; track r) {
              <ruby-aspect-frame
                class="demo"
                [ratio]="r"
                ><img
                  src="sig/cover-3.jpg"
                  alt=""
              /></ruby-aspect-frame>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Changing ratio">
        <div class="demo">
          <div class="row">
            <button
              rubyButton
              variant="secondary"
              [icon]="rubyArrowRight"
              (click)="next()"
              >Next photo</button
            >
          </div>
          <ruby-aspect-frame
            rubyLayout
            [ratio]="photo().ratio"
          >
            <img
              [src]="photo().src"
              [alt]="photo().alt"
            />
          </ruby-aspect-frame>
        </div>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ ratio: ratio() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Ratio
            <ruby-select
              [options]="ratioOptions"
              [value]="ratio()"
              (valueChange)="ratio.set($event ?? '7/5')"
              aria-label="Ratio"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-aspect-frame
            class="demo"
            [ratio]="ratio()"
            ><img
              src="sig/cover-3.jpg"
              alt=""
          /></ruby-aspect-frame>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .demo {
        max-width: 320px;
      }
      .demo:has(> .row) {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .act {
        display: grid;
        border-radius: 50%;
      }
      .ratios {
        display: flex;
        align-items: flex-start;
        gap: 16px;
        width: 100%;
      }
      .ratios .demo {
        flex: 1 1 0;
        min-width: 0;
        max-width: 200px;
      }
    `,
  ],
})
export class LayAspectFramePage {
  protected readonly notch = notchShape;
  protected readonly ratios = ['1', '7/5', '16/9', '3/4'];
  protected readonly ratioOptions = pickOptions(this.ratios);
  protected readonly ratio = signal('7/5');
  protected readonly rubyExpand = rubyExpand;
  protected readonly rubyArrowRight = rubyArrowRight;

  /** Each photo at its own ratio, so the frame resizes between them. */
  private readonly photos = [
    { src: 'media/wide-1.jpg', alt: 'Peaks above the fog', ratio: '8/5' },
    { src: 'sig/cover-3.jpg', alt: 'Snow peak at dusk', ratio: '4/5' },
    { src: 'media/lake-after.jpg', alt: 'Boat on a glacier lake', ratio: '3/2' },
  ];
  private readonly index = signal(0);
  protected readonly photo = computed(() => this.photos[this.index()]);

  protected next(): void {
    this.index.update((i) => (i + 1) % this.photos.length);
  }
}
