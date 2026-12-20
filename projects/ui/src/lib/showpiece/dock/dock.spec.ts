import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';

import { RubyDock, type RubyDockItem, RubyDockItemTemplate } from './dock';
import { fixtureHost } from '../../../fixture-host';
import { rubyChevronRight } from '../../icons/icons';

const APPS: RubyDockItem[] = [
  { id: 'mail', label: 'Mail', icon: rubyChevronRight },
  { id: 'notes', label: 'Notes', icon: rubyChevronRight },
];

@Component({
  imports: [RubyDock, RubyDockItemTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-dock
      aria-label="Apps"
      [items]="apps"
    >
      <ng-template
        rubyDockItem
        let-app
        ><b>{{ app.id }}</b></ng-template
      >
    </ruby-dock>
  `,
})
class CustomDock {
  readonly apps = APPS;
}

it('draws the item icons by default', () => {
  const fixture = TestBed.createComponent(RubyDock);
  fixture.componentRef.setInput('items', APPS);
  fixture.detectChanges();
  const tiles = [...fixtureHost(fixture).querySelectorAll('.ruby-dock-icon')];
  expect(tiles.map((tile) => tile.querySelector('ruby-icon') !== null)).toEqual([true, true]);
});

it('draws a rubyDockItem template on each tile and keeps the named buttons', () => {
  const fixture = TestBed.createComponent(CustomDock);
  fixture.detectChanges();
  const buttons = [
    ...fixtureHost(fixture).querySelectorAll<HTMLButtonElement>('button.ruby-dock-item'),
  ];
  expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['Mail', 'Notes']);
  expect(buttons.map((b) => b.querySelector('.ruby-dock-icon > b')?.textContent)).toEqual([
    'mail',
    'notes',
  ]);
  expect(fixtureHost(fixture).querySelector('ruby-icon')).toBeNull();
});
