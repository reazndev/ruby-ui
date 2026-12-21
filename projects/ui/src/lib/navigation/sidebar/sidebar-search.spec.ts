import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { RubySidebarImports } from './sidebar';
import { sidebarSearch } from './sidebar-search';
import { fixtureHost } from '../../../fixture-host';
import { RubyMotion } from '../../foundations/motion/motion';

@Component({
  imports: [RubySidebarImports],
  template: `
    <ruby-sidebar [query]="query()">
      <ruby-sidebar-section label="People">
        <button
          rubySidebarItem
          label="Team"
        ></button>
      </ruby-sidebar-section>
      <ruby-sidebar-section
        label="Account"
        [(open)]="account"
      >
        <a
          rubySidebarItem
          href="/billing"
          label="Billing"
          [keywords]="['renewal']"
        ></a>
        <button
          rubySidebarItem
          label="Settings"
        ></button>
      </ruby-sidebar-section>
    </ruby-sidebar>
  `,
})
class SidebarHost {
  readonly query = signal('');
  readonly account = signal(false);
}

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

describe('Sidebar search', () => {
  it('ranks exact labels over related destinations and keeps unrelated words out', () => {
    const score = sidebarSearch('invoices');
    expect(score('Invoices')).toBeGreaterThan(score('Billing'));
    expect(score('Billing')).toBeGreaterThan(0);
    expect(score('Mailing list')).toBe(0);
    expect(sidebarSearch('email')('Mailing list')).toBe(0);
  });

  it('accepts accents, alternate names, word order and missing letters', () => {
    expect(sidebarSearch('cafe')('Café')).toBeGreaterThan(0);
    expect(sidebarSearch('  Log-in  ')('Sign in')).toBeGreaterThan(0);
    expect(sidebarSearch('how do I upload a file')('File upload')).toBeGreaterThan(0);
    expect(sidebarSearch('setings')('Settings')).toBeGreaterThan(0);
    expect(sidebarSearch('  ')('Settings')).toBeGreaterThan(0);
  });

  it('reveals matches in closed sections and restores the saved open state when cleared', () => {
    const fixture = TestBed.createComponent(SidebarHost);
    const host = fixture.componentInstance;
    const root: HTMLElement = fixtureHost(fixture);
    const search = (query: string) => {
      host.query.set(query);
      fixture.detectChanges();
      return [...root.querySelectorAll('.ruby-side-item:not([data-filtered])')].map((item) =>
        item.textContent.trim(),
      );
    };
    expect(search('invoices')).toEqual(['Billing']);
    expect(root.querySelectorAll('.ruby-side-section[data-filtered]')).toHaveLength(1);
    const account = root.querySelectorAll<HTMLElement>('.ruby-side-section')[1];
    expect(account.hasAttribute('data-open')).toBe(true);
    expect(root.querySelector('.ruby-side-item[tabindex="0"]')?.textContent.trim()).toBe('Billing');
    account.querySelector('button')!.click();
    fixture.detectChanges();
    expect(account.hasAttribute('data-closed')).toBe(true);
    expect(host.account()).toBe(false);
    expect(search('renewal')).toEqual(['Billing']);
    expect(account.hasAttribute('data-open')).toBe(true);
    expect(search('Account')).toEqual(['Billing', 'Settings']);
    expect(search('unknown')).toEqual([]);
    expect(search('')).toEqual(['Team', 'Billing', 'Settings']);
    expect(account.hasAttribute('data-closed')).toBe(true);
    expect(root.querySelector('.ruby-side-item[tabindex="0"]')?.textContent.trim()).toBe('Team');
  });
});
