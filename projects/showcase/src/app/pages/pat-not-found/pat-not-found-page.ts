import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RuButton, RuStateView, ruArrowLeft } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-not-found-page',
  imports: [SC_KIT, RuStateView, RuButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Not found page" lede="The 404, built on the state view.">
      <sc-section title="Type only">
        <ru-state-view code="404" heading="This page doesn’t exist">
          <a ruButton [icon]="back" routerLink="/">Go home</a>
        </ru-state-view>
      </sc-section>
    </sc-page>
  `,
  styles: `ru-state-view { width: 100%; }`,
})
export class PatNotFoundPage {
  protected readonly back = ruArrowLeft;
}
