import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import {
  RubyCounterPreloader,
  type RubyCounterPreloaderVariant,
  type RubyPreloader,
} from '@reazndev/ruby-ui/showpiece';
import { RubyShapeClip } from '@reazndev/ruby-ui/signature';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import { SHOW2_IMPORTS } from '@showcase/pages/show2-shared/show2';

@Component({
  selector: 'sc-show2-preloaders-page',
  imports: [SHOW2_IMPORTS, NgTemplateOutlet, RubyShapeClip, RubyCounterPreloader, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template
      #mock
      let-pre
      let-i="i"
    >
      <span
        class="cover"
        rubyShape
        ><img
          rubyShapeClip
          [src]="'sig/cover-' + (i + 2) + '.jpg'"
          alt=""
      /></span>
      <div class="foot">
        <b>Ruby Labs</b>
        <button
          rubyIconButton
          round
          size="sm"
          [icon]="replayIcon"
          aria-label="Replay"
          (click)="replay(pre)"
        ></button>
      </div>
    </ng-template>

    <sc-page
      title="Preloaders"
      lede="Cover a page while it loads, then reveal it. Each takes progress and emits done; Instant skips them."
    >
      <sc-section title="Counter">
        <sc-versions id="counter">
          @for (v of counters; track v.variant; let i = $index) {
            <sc-version
              [name]="v.variant"
              [label]="v.label"
            >
              <div
                class="page"
                rubyShape
                rubyLayer="-1"
              >
                <ng-container *ngTemplateOutlet="mock; context: { $implicit: pre, i }" />
                <ruby-counter-preloader
                  #pre
                  rubyShapeClip
                  [variant]="v.variant"
                />
              </div>
            </sc-version>
          }
        </sc-versions>
      </sc-section>

      <sc-section title="Rising fill">
        <ng-container *rubyLazy>
          <sc-versions>
            <sc-version
              name="rise"
              label="Rising fill"
            >
              <div
                class="page"
                rubyShape
                rubyLayer="-1"
              >
                <ng-container *ngTemplateOutlet="mock; context: { $implicit: pre, i: 2 }" />
                <ruby-counter-preloader
                  #pre
                  rubyShapeClip
                  variant="rise"
                />
              </div>
            </sc-version>
          </sc-versions>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ variant: variant() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'corner')"
              aria-label="Variant"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div
            class="page"
            rubyShape
            rubyLayer="-1"
          >
            <ng-container *ngTemplateOutlet="mock; context: { $implicit: pre, i: 0 }" />
            <ruby-counter-preloader
              #pre
              rubyShapeClip
              [variant]="variant()"
            />
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-section {
      width: 100%;
    }
    sc-versions {
      width: 100%;
    }
    .page {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 100%;
      max-width: 420px;
      height: 250px;
      padding: 10px;
      box-sizing: border-box;
      border-radius: var(--r-card);
    }
    sc-version .page {
      max-width: none;
    }
    .cover {
      position: relative;
      flex: 1;
      border-radius: calc(var(--r-card) - 10px);
    }
    .cover img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 4px 0 8px;
      font-size: 14px;
    }
  `,
})
export class Show2PreloadersPage {
  protected readonly replayIcon = rubyRotateCcw;

  protected readonly counters: Array<{ label: string; variant: RubyCounterPreloaderVariant }> = [
    { label: 'Corner count (default)', variant: 'corner' },
    { label: 'Ring iris', variant: 'ring' },
  ];

  protected readonly variantOptions = pickOptions<RubyCounterPreloaderVariant>([
    'corner',
    'ring',
    'rise',
  ]);
  protected readonly variant = signal<RubyCounterPreloaderVariant>('corner');

  protected replay(pre: RubyPreloader): void {
    pre.play();
  }
}
