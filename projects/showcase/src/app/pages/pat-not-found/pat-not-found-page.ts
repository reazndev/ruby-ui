import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RU_ASCII_DRAWINGS, RU_STATE_VIEW, RuAsciiDrawing, RuButton, RuDotText, ruArrowLeft } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-not-found-page',
  imports: [SC_KIT, RU_STATE_VIEW, RuAsciiDrawing, RuDotText, RuButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Not found page" lede="The 404, built on the state view.">
      <sc-versions>
        <sc-version name="A" label="Dot matrix">
          <ru-state-view class="page" heading="This page doesn’t exist">
            <ru-dot-text ruStateArt text="404" [dot]="7" />
            <a ruButton variant="primary" [icon]="back" routerLink="/">Go home</a>
          </ru-state-view>
        </sc-version>
        <sc-version name="B" label="ASCII terminal">
          <ru-state-view class="page" look="ascii" heading="This page doesn’t exist">
            <ru-ascii-drawing ruStateArt [art]="art.notFound" />
            <a ruButton variant="primary" [icon]="back" routerLink="/">Go home</a>
          </ru-state-view>
        </sc-version>
        <sc-version name="C" label="Type only">
          <ru-state-view class="page" heading="This page doesn’t exist">
            <span ruStateArt class="big">404</span>
            <a ruButton [icon]="back" routerLink="/">Go home</a>
          </ru-state-view>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .page { min-height: 320px; }
    .big { color: var(--fg); font: 750 88px/0.9 var(--font); letter-spacing: -0.05em; }
  `,
})
export class PatNotFoundPage {
  protected readonly back = ruArrowLeft;
  protected readonly art = RU_ASCII_DRAWINGS;
}
