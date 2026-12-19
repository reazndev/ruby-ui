import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { rubyArrowUpRight, rubyGitBranch, rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCardImports, type RubyCorner, RubySurface } from '@reazndev/ruby-ui/layout';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-lay-card-page',
  imports: [
    LAY_IMPORTS,
    RubyCardImports,
    RubySlidingNumber,
    RubySurface,
    RubySwitch,
    RubyAutoSkeleton,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Card"
      lede="A 20px panel with header, body and footer."
    >
      <sc-versions>
        <sc-version
          name="Recessed"
          label="default"
        >
          <ruby-card class="demo">
            <div rubyCardHeader><ruby-icon [icon]="rubyGitBranch" /> Deploy</div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
            <div rubyCardFooter>
              <span class="meta"><span>2h ago</span><span>a1f9c2e</span></span>
            </div>
          </ruby-card>
        </sc-version>

        <sc-version
          name="Ground"
          label='layer="0"'
        >
          <ruby-card
            class="demo"
            layer="0"
          >
            <div rubyCardHeader>Usage <span class="push s">This month</span></div>
            <div
              rubySurface="-1"
              class="well"
            >
              <span class="big">12,480</span>
              <span class="s">of 20,000 credits</span>
            </div>
          </ruby-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Clickable">
        <ng-container *rubyLazy>
          <a
            rubyCard
            class="link"
            href="#"
            interactive
            (click)="$event.preventDefault()"
          >
            <div rubyCardHeader
              >Deploy
              <ruby-icon
                class="push"
                [icon]="rubyArrowUpRight"
            /></div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
          </a>
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-card
            class="link"
            [rubySkeleton]="true"
          >
            <div rubyCardHeader>Deploy</div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Corner action">
        <ng-container *rubyLazy>
          <ruby-card
            class="live"
            notch="top-right"
          >
            <div rubyCardHeader>top-right</div>
            <ruby-sliding-number
              class="num"
              [value]="credits()"
            />
            <span
              rubyCardFooter
              class="s"
              >Resets in 9 days</span
            >
            <button
              rubyCardAction
              rubyIconButton
              round
              variant="secondary"
              size="lg"
              [icon]="rubyPlus"
              aria-label="Add 250 credits"
              (click)="addCredits()"
            ></button>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Top left corner">
        <ng-container *rubyLazy>
          <ruby-card
            class="live"
            notch="top-left"
          >
            <div rubyCardHeader>top-left</div>
            <ruby-sliding-number
              class="num"
              [value]="credits()"
            />
            <span
              rubyCardFooter
              class="s"
              >Resets in 9 days</span
            >
            <button
              rubyCardAction
              rubyIconButton
              round
              variant="secondary"
              size="lg"
              [icon]="rubyPlus"
              aria-label="Add 250 credits"
              (click)="addCredits()"
            ></button>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Bottom left corner">
        <ng-container *rubyLazy>
          <ruby-card
            class="live"
            notch="bottom-left"
          >
            <div rubyCardHeader>bottom-left</div>
            <ruby-sliding-number
              class="num"
              [value]="credits()"
            />
            <span
              rubyCardFooter
              class="s"
              >Resets in 9 days</span
            >
            <button
              rubyCardAction
              rubyIconButton
              round
              variant="secondary"
              size="lg"
              [icon]="rubyPlus"
              aria-label="Add 250 credits"
              (click)="addCredits()"
            ></button>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Bottom right corner">
        <ng-container *rubyLazy>
          <ruby-card
            class="live"
            notch="bottom-right"
          >
            <div rubyCardHeader>bottom-right</div>
            <ruby-sliding-number
              class="num"
              [value]="credits()"
            />
            <span
              rubyCardFooter
              class="s"
              >Resets in 9 days</span
            >
            <button
              rubyCardAction
              rubyIconButton
              round
              variant="secondary"
              size="lg"
              [icon]="rubyPlus"
              aria-label="Add 250 credits"
              (click)="addCredits()"
            ></button>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Notch sizes">
        <ng-container *rubyLazy>
          @for (s of sizes; track s.w) {
            <ruby-card
              [style.width.px]="s.w"
              [style.height.px]="s.h"
            >
              <div rubyCardHeader>{{ s.w }} × {{ s.h }}</div>
              <button
                rubyCardAction
                rubyIconButton
                round
                variant="secondary"
                [size]="s.btn"
                [icon]="rubyPlus"
                aria-label="Add"
              ></button>
            </ruby-card>
          }
        </ng-container>
      </sc-section>

      <sc-section title="Wide notch">
        <ng-container *rubyLazy>
          <ruby-card
            [style.width.px]="wide.w"
            [style.height.px]="wide.h"
          >
            <div rubyCardHeader>{{ wide.w }} × {{ wide.h }}</div>
            <button
              rubyCardAction
              rubyIconButton
              round
              variant="secondary"
              [size]="wide.btn"
              [icon]="rubyPlus"
              aria-label="Add"
            ></button>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          layer: layer(),
          interactive: interactive(),
          loading: loading(),
          corner: corner(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Layer
            <ruby-select
              [options]="layerOptions"
              [value]="layer()"
              (valueChange)="layer.set($event ?? -1)"
              aria-label="Layer"
          /></label>
          <label class="ctrl"
            >Notch
            <ruby-select
              [options]="cornerOptions"
              [value]="corner()"
              (valueChange)="corner.set($event ?? 'top-right')"
              aria-label="Notch"
          /></label>
          <ruby-switch [(checked)]="interactive">Interactive</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-card
            class="live"
            [layer]="layer()"
            [interactive]="interactive()"
            [notch]="corner()"
            [rubySkeleton]="loading()"
          >
            <div rubyCardHeader>Credits</div>
            <ruby-sliding-number
              class="num"
              [value]="credits()"
            />
            <span
              rubyCardFooter
              class="s"
              >Resets in 9 days</span
            >
            <button
              rubyCardAction
              rubyIconButton
              round
              variant="secondary"
              size="lg"
              [icon]="rubyPlus"
              aria-label="Add 250 credits"
              (click)="addCredits()"
            ></button>
          </ruby-card>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .push {
        margin-left: auto;
      }
      .t {
        line-height: 1.2;
      }
      .meta {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 4px 14px;
        color: var(--fg-2);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }
      .well {
        display: grid;
        gap: 2px;
        padding: 14px 16px;
      }
      .big {
        font-size: 28px;
        font-weight: 650;
        letter-spacing: -0.03em;
        font-variant-numeric: tabular-nums;
      }
      .live {
        width: 260px;
        max-width: 100%;
      }
      .num {
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -0.03em;
        line-height: 1.15;
      }
      .link {
        width: min(100%, 300px);
      }
      .link:not(.ruby-interactive) {
        cursor: default;
      }
    `,
  ],
})
export class LayCardPage {
  protected readonly corners: readonly RubyCorner[] = [
    'top-left',
    'top-right',
    'bottom-left',
    'bottom-right',
  ];
  protected readonly sizes = [
    { w: 120, h: 80, btn: 'sm' as const },
    { w: 180, h: 110, btn: 'md' as const },
    { w: 260, h: 150, btn: 'lg' as const },
  ];
  protected readonly wide = { w: 360, h: 96, btn: 'md' as const };
  protected readonly cornerOptions = pickOptions<RubyCorner>(this.corners);
  protected readonly layerOptions: Array<RubyPickOption<-1 | 0>> = [
    { value: -1, label: 'Recessed' },
    { value: 0, label: 'Ground' },
  ];
  protected readonly corner = signal<RubyCorner>('top-right');
  protected readonly credits = signal(12480);
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyGitBranch = rubyGitBranch;
  protected readonly rubyArrowUpRight = rubyArrowUpRight;
  protected readonly layer = signal<-1 | 0>(-1);
  protected readonly interactive = signal(false);
  protected readonly loading = signal(false);

  protected addCredits(): void {
    this.credits.update((credits) => credits + 250);
  }
}
