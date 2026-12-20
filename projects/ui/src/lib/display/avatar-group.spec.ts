import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import {
  RubyAvatarGroup,
  RubyAvatarGroupItem,
  RubyAvatarGroupMore,
  type RubyAvatarPerson,
} from './avatar-group';
import { fixtureHost } from '../../fixture-host';

const team: RubyAvatarPerson[] = [{ name: 'Tess Ruby' }, { name: 'Deniz Wiker' }];

@Component({
  imports: [RubyAvatarGroup],
  template: `<ruby-avatar-group
      aria-label="Team"
      [people]="team"
      [total]="5"
    />
    <ruby-avatar-group
      aria-label="Picks"
      [people]="team"
      [total]="5"
      (picked)="log.push($event.name)"
      (pickedMore)="log.push('more')"
    />`,
})
class GroupHost {
  readonly team = team;
  readonly log: string[] = [];
}

describe('Avatar group activation', () => {
  it('keeps pictures without listeners and makes buttons with them', () => {
    const fixture = TestBed.createComponent(GroupHost);
    fixture.detectChanges();
    const [plain, picks] = [...fixtureHost(fixture).querySelectorAll('ruby-avatar-group')];
    const roles = (group: Element) =>
      [...group.querySelectorAll('ruby-avatar')].map((a) => a.getAttribute('role'));
    expect(roles(plain)).toEqual(['img', 'img', 'img']);
    expect(roles(picks)).toEqual(['button', 'button', 'button']);

    const avatars = [...picks.querySelectorAll<HTMLElement>('ruby-avatar')];
    avatars[0].click();
    avatars[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    avatars[2].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(fixture.componentInstance.log).toEqual(['Tess Ruby', 'Deniz Wiker', 'more']);

    plain.querySelector<HTMLElement>('ruby-avatar')?.click();
    expect(fixture.componentInstance.log).toHaveLength(3);
  });
});

@Component({
  imports: [RubyAvatarGroup, RubyAvatarGroupItem, RubyAvatarGroupMore],
  template: `<ruby-avatar-group
    aria-label="Team"
    [people]="team"
    [total]="5"
    (picked)="log.push($event.name)"
  >
    <ng-template
      rubyAvatarGroupItem
      let-person
      let-i="index"
      ><b class="face">{{ i }} {{ person.name }}</b></ng-template
    >
    <ng-template
      rubyAvatarGroupMore
      let-rest
      ><b class="face">{{ rest }}</b></ng-template
    >
  </ruby-avatar-group>`,
})
class TemplateHost {
  readonly team = team;
  readonly log: string[] = [];
}

describe('Avatar group templates', () => {
  it('replaces the faces and keeps names, roles and picks', () => {
    const fixture = TestBed.createComponent(TemplateHost);
    fixture.detectChanges();
    const avatars = [...fixtureHost(fixture).querySelectorAll<HTMLElement>('ruby-avatar')];
    expect(avatars.map((a) => a.querySelector('.face')?.textContent)).toEqual([
      '0 Tess Ruby',
      '1 Deniz Wiker',
      '3',
    ]);
    expect(avatars.map((a) => a.getAttribute('aria-label'))).toEqual([
      'Tess Ruby',
      'Deniz Wiker',
      expect.stringContaining('3'),
    ]);
    expect(avatars.map((a) => a.getAttribute('role'))).toEqual(['button', 'button', 'img']);
    avatars[0].click();
    expect(fixture.componentInstance.log).toEqual(['Tess Ruby']);
  });
});
