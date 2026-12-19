import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLink } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-act-link-page',
  imports: [SC_KIT, RubyLink, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Link"
      lede="Inline and standalone text links with a faint underline that darkens on hover."
    >
      <sc-section title="Inline and wrapping">
        <p>
          Read the
          <a
            rubyLink
            href="#"
            (click)="$event.preventDefault()"
            >changelog</a
          >
          before you update, or review the
          <a
            rubyLink
            href="#"
            (click)="$event.preventDefault()"
            >full migration notes for standalone components and signals</a
          >.
        </p>
      </sc-section>

      <sc-section title="External">
        <ng-container *rubyLazy>
          <a
            rubyLink
            href="https://angular.dev"
            external
            >Angular docs</a
          >
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ external: external() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="external">External</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <a
            rubyLink
            href="https://angular.dev"
            [external]="external()"
            >Component guide</a
          >
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    p {
      margin: 0;
      max-width: 46ch;
      font-size: 14px;
      line-height: 1.6;
      color: var(--fg-2);
    }
  `,
})
export class ActLinkPage {
  protected readonly external = signal(false);
}
