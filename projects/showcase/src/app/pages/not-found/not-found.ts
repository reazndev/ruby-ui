import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RubyLink } from '@reazndev/ruby-ui/actions';
import { ScPage } from '@showcase/kit/kit';

@Component({
  selector: 'sc-not-found',
  imports: [RouterLink, RubyLink, ScPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<sc-page title="Page not found"
    ><a
      rubyLink
      routerLink="/"
      >Browse components</a
    ></sc-page
  >`,
})
export class NotFoundPage {}
