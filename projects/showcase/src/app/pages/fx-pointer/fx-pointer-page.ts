import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuMagnetic, RuSpotlight, RuTilt, ruArrowUpRight, ruHeart, ruShare2, ruStar } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-pointer-page',
  imports: [FX_IMPORTS, RuTilt, RuSpotlight, RuMagnetic],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tilt, spotlight and magnetic" lede="Surfaces that answer the pointer. Off on touch.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <article class="fx-card project" ruShape ruLayer="1" [ruSpotlight]="v.spot" [ruTilt]="v.tilt">
              <b>Ruby Labs</b>
              <span class="fx-muted">Design system and motion for a tactile product.</span>
              <span class="link">Open <ru-icon [icon]="ruArrowUpRight" /></span>
            </article>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Magnetic">
        <div class="dock" ruShape ruLayer="-2">
          @for (icon of dock; track $index) {
            <button class="fx-btn round" ruShape ruInteractive ruLayer="1" ruPaint="control" ruMagnetic [attr.aria-label]="'Action ' + ($index + 1)">
              <ru-icon [icon]="icon" />
            </button>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .project { width: 100%; max-width: 260px; min-height: 150px; padding: 22px; justify-content: flex-end; box-sizing: border-box; }
      .link { display: inline-flex; align-items: center; gap: 4px; color: var(--ruby-900); font-weight: 500; }
      .dock { display: inline-flex; gap: 14px; padding: 8px; border-radius: var(--r); }
    `,
  ],
})
export class FxPointerPage {
  protected readonly ruArrowUpRight = ruArrowUpRight;
  protected readonly dock = [ruHeart, ruStar, ruShare2];
  protected readonly versions = [
    { name: 'A', label: 'Spotlight', spot: 'glow', tilt: 0 },
    { name: 'B', label: 'Ruby spotlight', spot: 'tint', tilt: 0 },
    { name: 'C', label: 'Tilt and spotlight', spot: 'glow', tilt: 8 },
  ] as const;
}
