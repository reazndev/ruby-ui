import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, resource } from '@angular/core';
import { RuSpinner } from '@reazndev/ruby-ui';
import { PAGES } from '../registry';

/**
 * Renders a showcase page in place, outside the router. Pages are standalone components that only
 * need the kit, so the lazily loaded component renders as it does on its own route.
 */
@Component({
  selector: 'sc-page-preview',
  imports: [NgComponentOutlet, RuSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (page.value(); as type) {
      <ng-container *ngComponentOutlet="type" />
    } @else if (page.error()) {
      <p>This page did not load.</p>
    } @else {
      <ru-spinner [size]="20" />
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-width: 0; }
    ru-spinner { align-self: center; margin: 24px; }
    p { margin: 0; color: var(--fg-3); font-size: 13px; }
  `,
})
export class ScPagePreview {
  readonly path = input.required<string>();

  protected readonly page = resource({
    params: () => PAGES.find((p) => p.path === this.path()),
    loader: ({ params }) => params.load(),
  });
}
