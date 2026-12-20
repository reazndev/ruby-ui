import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { type RubyFooterColumn, RubyFooterLinkTemplate, RubySiteFooter } from './site-footer';
import { fixtureHost } from '../../fixture-host';

const columns: RubyFooterColumn[] = [
  { heading: 'Product', links: [{ label: 'Docs', href: '/docs' }] },
];

@Component({
  imports: [RubySiteFooter, RubyFooterLinkTemplate],
  template: `
    <ruby-site-footer
      [columns]="columns"
      [appearance]="false"
    >
      @if (custom()) {
        <ng-template
          rubyFooterLink
          let-link
          ><b class="custom">{{ link.label }} {{ link.href }}</b></ng-template
        >
      }
    </ruby-site-footer>
  `,
})
class FooterHost {
  readonly columns = columns;
  readonly custom = signal(true);
}

function render(custom: boolean) {
  const fixture = TestBed.createComponent(FooterHost);
  fixture.componentInstance.custom.set(custom);
  fixture.detectChanges();
  const link = fixtureHost(fixture).querySelector('.ruby-footer-col a');
  if (!(link instanceof HTMLAnchorElement)) {
    throw new TypeError('Expected a footer link');
  }
  return link;
}

describe('Site footer link template', () => {
  it('shows the label as the link text without a template', () => {
    const link = render(false);
    expect(link.textContent).toBe('Docs');
    expect(link.hasAttribute('aria-label')).toBe(false);
  });

  it('fills each link with the template and keeps its href and name', () => {
    const link = render(true);
    expect(link.querySelector('.custom')?.textContent).toBe('Docs /docs');
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.getAttribute('aria-label')).toBe('Docs');
  });
});
