import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  RuCounterPreloader,
  RuCounterPreloaderVariant,
  RuPixelPreloader,
  RuPreloader,
  RuShapeClip,
  RuWordsPreloader,
  ruRotateCcw,
} from '@reazndev/ruby-ui';
import { SHOW2_IMPORTS } from '../show2-shared/show2';

type Point = { x: number; y: number };

@Component({
  selector: 'sc-show2-preloaders-page',
  imports: [SHOW2_IMPORTS, NgTemplateOutlet, RuShapeClip, RuWordsPreloader, RuPixelPreloader, RuCounterPreloader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #mock let-pre let-i="i">
      <span class="cover" ruShape><img ruShapeClip [src]="'sig/cover-' + (i + 2) + '.jpg'" alt="" /></span>
      <div class="foot">
        <b>Ruby Labs</b>
        <button ruIconButton round size="sm" [icon]="replayIcon" aria-label="Replay" (click)="replay(pre, $event)"></button>
      </div>
    </ng-template>

    <sc-page title="Preloaders" lede="Cover a page while it loads, then reveal it. Each takes progress and emits done; Instant skips them.">
      <sc-section title="Words">
        <div class="page" ruShape ruLayer="1">
          <ng-container *ngTemplateOutlet="mock; context: { $implicit: words, i: 0 }" />
          <ru-words-preloader #words ruShapeClip />
        </div>
      </sc-section>

      <sc-section title="Pixels">
        <div class="page" ruShape ruLayer="1">
          <ng-container *ngTemplateOutlet="mock; context: { $implicit: pixels, i: 1 }" />
          <ru-pixel-preloader #pixels ruShapeClip [origin]="origin()" />
        </div>
      </sc-section>

      <sc-section title="Counter">
        <sc-versions id="counter">
          @for (v of counters; track v.variant; let i = $index) {
            <sc-version [name]="v.variant" [label]="v.label">
              <div class="page" ruShape ruLayer="1">
                <ng-container *ngTemplateOutlet="mock; context: { $implicit: pre, i }" />
                <ru-counter-preloader #pre ruShapeClip [variant]="v.variant" />
              </div>
            </sc-version>
          }
        </sc-versions>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-section { width: 100%; }
    sc-versions { width: 100%; }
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
    sc-version .page { max-width: none; }
    .cover {
      position: relative;
      flex: 1;
      border-radius: calc(var(--r-card) - 10px);
    }
    .cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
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
  protected readonly replayIcon = ruRotateCcw;
  protected readonly origin = signal<Point | null>(null);

  protected readonly counters: { label: string; variant: RuCounterPreloaderVariant }[] = [
    { label: 'Corner count (default)', variant: 'corner' },
    { label: 'Ring iris', variant: 'ring' },
    { label: 'Rising fill', variant: 'rise' },
  ];

  /** Replays a preloader; the pixel dissolve starts from the replay button (origin rule). */
  protected replay(pre: RuPreloader, event: Event): void {
    if (pre instanceof RuPixelPreloader) {
      const button = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const page = (event.currentTarget as HTMLElement).closest('.page')!.getBoundingClientRect();
      this.origin.set({ x: button.left + button.width / 2 - page.left, y: button.top + button.height / 2 - page.top });
    }
    pre.play();
  }
}
