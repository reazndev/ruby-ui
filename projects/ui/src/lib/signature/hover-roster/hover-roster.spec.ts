import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyRoster, RubyRosterFace } from './hover-roster';
import { fixtureHost } from '../../../fixture-host';

const team = [{ name: 'Tess Ruby' }, { name: 'Deniz Wiker', hue: 'teal' }];

@Component({
  imports: [RubyRoster, RubyRosterFace],
  template: `
    <ruby-roster
      variant="tray"
      label="Design"
      [people]="team"
      (picked)="picked = $event.name"
    >
      <ng-template
        rubyRosterFace
        let-person
        let-index="index"
        let-active="active"
        ><span class="mine">{{ index }}:{{ person.name }}:{{ active }}</span></ng-template
      >
    </ruby-roster>
  `,
})
class RosterHost {
  readonly team = team;
  picked = '';
}

describe('Roster face', () => {
  it('fills each face and keeps the button and its name', () => {
    const fixture = TestBed.createComponent(RosterHost);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('button.item')];
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['Tess Ruby', 'Deniz Wiker']);
    expect(buttons.map((b) => b.querySelector('.face .mine')?.textContent)).toEqual([
      '0:Tess Ruby:false',
      '1:Deniz Wiker:false',
    ]);
    buttons[1].dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(buttons[1].querySelector('.mine')?.textContent).toBe('1:Deniz Wiker:true');
    buttons[1].click();
    expect(fixture.componentInstance.picked).toBe('Deniz Wiker');
  });
});
