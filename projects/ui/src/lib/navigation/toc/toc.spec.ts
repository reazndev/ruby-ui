import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

import { RubyToc, type RubyTocItem, RubyTocLinkTemplate } from './toc';
import { fixtureHost } from '../../../fixture-host';

@Component({
  imports: [RubyToc, RubyTocLinkTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-toc [items]="items">
      <ng-template
        rubyTocLink
        let-item
        let-current="current"
        ><b [attr.data-current]="current ? '' : null"
          >{{ item.label }} ({{ item.id }})</b
        ></ng-template
      >
    </ruby-toc>
  `,
})
class CustomToc {
  readonly items: RubyTocItem[] = [
    { id: 'intro', label: 'Intro' },
    { id: 'usage', label: 'Usage', level: 2 },
  ];
}

it('draws a rubyTocLink template inside each link and keeps the link', () => {
  const fixture = TestBed.createComponent(CustomToc);
  fixture.detectChanges();
  const links = [...fixtureHost(fixture).querySelectorAll<HTMLAnchorElement>('.ruby-toc-link')];
  expect(links.map((a) => a.getAttribute('href'))).toEqual(['#intro', '#usage']);
  expect(links.map((a) => a.querySelector('.ruby-toc-label > b')?.textContent)).toEqual([
    'Intro (intro)',
    'Usage (usage)',
  ]);
  // An icon-only template still leaves each link its name.
  expect(links.map((a) => a.getAttribute('aria-label'))).toEqual(['Intro', 'Usage']);
  // With no headings in the page, the first section is current.
  expect(links[0].getAttribute('aria-current')).toBe('location');
  expect(links[0].querySelector('b')?.hasAttribute('data-current')).toBe(true);
  expect(links[1].querySelector('b')?.hasAttribute('data-current')).toBe(false);
});

it('names links by their text when no template is set', () => {
  const fixture = TestBed.createComponent(RubyToc);
  fixture.componentRef.setInput('items', [{ id: 'intro', label: 'Intro' }]);
  fixture.detectChanges();
  const link = fixtureHost(fixture).querySelector('.ruby-toc-link')!;
  expect(link.getAttribute('aria-label')).toBeNull();
  expect(link.textContent.trim()).toBe('Intro');
});
