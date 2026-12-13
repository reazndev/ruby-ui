import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLink } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-act-link-page',
  imports: [SC_KIT, RubyLink, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Link" lede="Inline and standalone text links with a faint underline that darkens on hover.">
      <sc-section title="Inline and wrapping">
        <p>
          Read the <a rubyLink href="#" (click)="$event.preventDefault()">changelog</a> before you update, or review the
          <a rubyLink href="#" (click)="$event.preventDefault()">full migration notes for standalone components and signals</a>.
        </p>
      </sc-section>

      <sc-section title="External">
        <a rubyLink href="https://angular.dev" external>Angular docs</a>
      </sc-section>

      <sc-section title="Tweak">
        <div class="controls">
          <ruby-switch [(checked)]="external">External</ruby-switch>
        </div>
        <div class="tweak">
          <a rubyLink href="https://angular.dev" [external]="external()" (click)="external() ? null : $event.preventDefault()">
            Component guide
          </a>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    p { margin: 0; max-width: 46ch; font-size: 14px; line-height: 1.6; color: var(--fg-2); }
    .tweak { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
  `,
})
export class ActLinkPage {
  protected readonly external = signal(true);
}
