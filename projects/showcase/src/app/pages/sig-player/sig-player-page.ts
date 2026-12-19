import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubySlideOutPlayer, type RubySlideOutPlayerPaint } from '@reazndev/ruby-ui/signature';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import { SIG_IMPORTS, SIG_STYLES } from '@showcase/pages/sig-shared/sig';

const LENGTH = 214; // seconds

@Component({
  selector: 'sc-sig-player-page',
  imports: [SIG_IMPORTS, RubySlideOutPlayer, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Slide-out player"
      lede="The bar slides out from under the button you pressed."
    >
      <sc-section title="Player">
        <ruby-slide-out-player
          [(playing)]="a"
          [progress]="progress()"
          [time]="time()"
        />
      </sc-section>

      <sc-section title="Neutral button">
        <ng-container *rubyLazy>
          <ruby-slide-out-player
            buttonPaint="control"
            [(playing)]="b"
            [progress]="progress()"
            [time]="time()"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Short bar">
        <ng-container *rubyLazy>
          <ruby-slide-out-player
            [(playing)]="c"
            [progress]="progress()"
            [time]="time()"
            [style.--bar.px]="160"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Long bar">
        <ng-container *rubyLazy>
          <ruby-slide-out-player
            [(playing)]="d"
            [progress]="progress()"
            [time]="time()"
            [style.--bar.px]="300"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ buttonPaint: buttonPaint(), playing: playing() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Button paint
            <ruby-select
              [options]="paintOptions"
              [value]="buttonPaint()"
              (valueChange)="buttonPaint.set($event ?? 'primary')"
              aria-label="Button paint"
          /></label>
          <ruby-switch [(checked)]="playing">Playing</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-slide-out-player
            [buttonPaint]="buttonPaint()"
            [(playing)]="playing"
            [progress]="progress()"
            [time]="time()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    SIG_STYLES,
    `
      .ctrl {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--fg-2);
      }
    `,
  ],
})
export class SigPlayerPage {
  protected readonly paintOptions = pickOptions<RubySlideOutPlayerPaint>(['primary', 'control']);
  protected readonly buttonPaint = signal<RubySlideOutPlayerPaint>('primary');
  protected readonly playing = signal(false);
  protected readonly a = signal(false);
  protected readonly b = signal(false);
  protected readonly c = signal(false);
  protected readonly d = signal(false);
  private readonly seconds = signal(84);
  protected readonly progress = computed(() => this.seconds() / LENGTH);
  protected readonly time = computed(() => {
    const s = this.seconds();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  constructor() {
    const timer = setInterval(() => {
      if (this.playing() || this.a() || this.b() || this.c() || this.d()) {
        this.seconds.update((s) => (s + 1) % LENGTH);
      }
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
