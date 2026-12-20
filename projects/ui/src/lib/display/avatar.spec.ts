import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyAvatar } from './avatar';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [RubyAvatar],
  template: `<ruby-avatar name="Tess Ruby" />
    <ruby-avatar name="Build bot"><b class="face">★</b></ruby-avatar>`,
})
class AvatarHost {}

describe('Avatar face', () => {
  it('shows initials by default and projected content in their place', () => {
    const fixture = TestBed.createComponent(AvatarHost);
    fixture.detectChanges();
    const [plain, custom] = [...fixtureHost(fixture).querySelectorAll('ruby-avatar')];
    expect(plain.querySelector('.ruby-avatar-initials')?.textContent.trim()).toBe('TR');
    expect(custom.querySelector('.ruby-avatar-initials')?.textContent.trim()).toBe('★');
    expect(custom.getAttribute('aria-label')).toBe('Build bot');
  });
});
