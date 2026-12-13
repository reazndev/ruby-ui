import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmentedImports, RubySlider, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { rubyArrowUpRight, rubyGitBranch, rubyPlus } from '@reazndev/ruby-ui/icons';
import { RubyCardImports, RubyCorner, RubySurface } from '@reazndev/ruby-ui/layout';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-card-page',
  imports: [LAY_IMPORTS, RubyCardImports, RubySlider, RubySlidingNumber, RubySurface, RubySegmentedImports, RubySwitch, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Card" lede="A 20px panel with header, body and footer.">
      <sc-versions>
        <sc-version name="Recessed" label="default">
          <ruby-card class="demo">
            <div rubyCardHeader><ruby-icon [icon]="rubyGitBranch" /> Deploy</div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
            <div rubyCardFooter>
              <span class="meta"><span>2h ago</span><span>a1f9c2e</span></span>
            </div>
          </ruby-card>
        </sc-version>

        <sc-version name="Ground" label='layer="0"'>
          <ruby-card class="demo" layer="0">
            <div rubyCardHeader>Usage <span class="push s">This month</span></div>
            <div rubySurface="-1" class="well">
              <span class="big">12,480</span>
              <span class="s">of 20,000 credits</span>
            </div>
          </ruby-card>
        </sc-version>

      </sc-versions>

      <sc-section title="Try it">
        <div class="controls">
          <ruby-segmented [value]="layer()" (valueChange)="layer.set($event ?? -1)" aria-label="layer">
            <button [rubyToggle]="-1">Recessed</button>
            <button [rubyToggle]="0">Ground</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="interactive">Clickable</ruby-switch>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <div class="tweak">
          <a rubyCard class="link" href="#" [layer]="layer()" [interactive]="interactive()" [rubySkeleton]="loading()" (click)="$event.preventDefault()">
            <div rubyCardHeader>Deploy <ruby-icon class="push" [icon]="rubyArrowUpRight" /></div>
            <span class="t">main → production</span>
            <span class="m">Build passed in 48s. 3 checks green.</span>
          </a>
        </div>
      </sc-section>

      <sc-section title="Corner action">
        <div class="controls">
          <ruby-segmented [value]="corner()" (valueChange)="corner.set($event ?? 'top-right')" aria-label="notch">
            @for (c of corners; track c) {
              <button [rubyToggle]="c">{{ c }}</button>
            }
          </ruby-segmented>
          <ruby-slider class="w" [(value)]="width" [min]="140" [max]="480" [step]="4" label="Width" />
          <ruby-switch [(checked)]="long">Long title</ruby-switch>
        </div>
        <div class="tweak">
          <ruby-card class="live" [notch]="corner()" [style.width.px]="width()">
            <div rubyCardHeader>{{ long() ? 'Credits left on the shared workspace plan' : 'Credits' }}</div>
            <ruby-sliding-number class="num" [value]="credits()" />
            <span class="s">Resets in 9 days</span>
            <button rubyCardAction rubyIconButton round variant="secondary" size="lg" [icon]="rubyPlus" aria-label="Add 250 credits" (click)="addCredits()"></button>
          </ruby-card>
        </div>
      </sc-section>

      <sc-section title="Notch sizes">
        @for (s of sizes; track s.w) {
          <ruby-card [style.width.px]="s.w" [style.height.px]="s.h">
            <div rubyCardHeader>{{ s.w }} × {{ s.h }}</div>
            <button rubyCardAction rubyIconButton round variant="secondary" [size]="s.btn" [icon]="rubyPlus" aria-label="Add"></button>
          </ruby-card>
        }
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .push { margin-left: auto; }
      .t { line-height: 1.2; }
      .meta { display: inline-flex; flex-wrap: wrap; gap: 4px 14px; color: var(--fg-2); font-size: 12px; font-variant-numeric: tabular-nums; }
      .well { display: grid; gap: 2px; padding: 14px 16px; }
      .big { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
      .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
      .live { max-width: 100%; }
      .w { width: 200px; }
      .num { font-size: 30px; font-weight: 650; letter-spacing: -0.03em; line-height: 1.15; }
      .link { width: min(100%, 300px); }
      .link:not(.ruby-interactive) { cursor: default; }
    `,
  ],
})
export class LayCardPage {
  protected readonly corners: readonly RubyCorner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  protected readonly sizes = [
    { w: 120, h: 80, btn: 'sm' as const },
    { w: 180, h: 110, btn: 'md' as const },
    { w: 260, h: 150, btn: 'lg' as const },
    { w: 360, h: 96, btn: 'md' as const },
  ];
  protected readonly corner = signal<RubyCorner>('top-right');
  protected readonly width = signal(300);
  protected readonly long = signal(false);
  protected readonly credits = signal(12480);
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyGitBranch = rubyGitBranch;
  protected readonly rubyArrowUpRight = rubyArrowUpRight;
  protected readonly layer = signal<-1 | 0>(-1);
  protected readonly interactive = signal(true);
  protected readonly loading = signal(false);

  protected addCredits(): void {
    this.credits.update((credits) => credits + 250);
  }
}
