import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyAutocomplete } from './autocomplete';
import { type RubyPickOption } from './option';
import { RubyOptionGroupTemplate, RubyOptionTemplate } from './option-list';
import { fixtureHost } from '../../fixture-host';
import { RubyMotion } from '../foundations/motion/motion';

// setSpeed stores the pick and writes data-speed; specs share one window, so put both back.
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-speed');
});

const COMMANDS: Array<RubyPickOption<string>> = [
  { value: 'deploy', label: 'Deploy', group: 'Release' },
  { value: 'rollback', label: 'Roll back', group: 'Release' },
  { value: 'docs', label: 'Generate docs' },
];

@Component({
  imports: [RubyAutocomplete, RubyOptionTemplate, RubyOptionGroupTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-autocomplete
      aria-label="Command"
      [options]="commands"
      [loading]="loading()"
      [(value)]="command"
    >
      @if (customRow()) {
        <ng-template
          [rubyOption]="commands"
          let-command
          let-picked="selected"
        >
          <i class="row">{{ command.value }}{{ picked ? ' (picked)' : '' }}</i>
        </ng-template>
      }
      <ng-template
        rubyOptionGroup
        let-name
      >
        <span class="group">{{ name }} tasks</span>
      </ng-template>
    </ruby-autocomplete>
  `,
})
class Host {
  readonly commands = COMMANDS;
  readonly customRow = signal(true);
  readonly loading = signal(false);
  readonly command = signal('');
}

async function open(customRow = true) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.customRow.set(customRow);
  fixture.detectChanges();
  const settle = () => fixture.whenStable().then(() => fixture.detectChanges());
  fixtureHost(fixture).querySelector('input')!.click();
  await vi.waitFor(async () => {
    await settle();
    expect(options()).toHaveLength(3);
  });
  return { fixture, settle };
}

const options = () => [...document.querySelectorAll<HTMLElement>('[role="option"]')];

describe('Autocomplete rows', () => {
  beforeEach(() => TestBed.inject(RubyMotion).setSpeed(0));

  it('renders each row from rubyOption with the option and its selected state', async () => {
    expect.hasAssertions();
    const { fixture, settle } = await open();
    expect(options().map((o) => o.textContent.trim())).toEqual(['deploy', 'rollback', 'docs']);
    expect(document.querySelector('.group')?.textContent).toBe('Release tasks');

    // The value is also the query, so a picked value narrows the list to its own row.
    fixture.componentInstance.command.set('rollback');
    await settle();
    expect(options().map((o) => o.textContent.trim())).toEqual(['rollback (picked)']);
  });

  it('names options from their label, keeping the group in front', async () => {
    expect.hasAssertions();
    await open();
    expect(options().map((o) => o.getAttribute('aria-label'))).toEqual([
      'Release, Deploy',
      'Release, Roll back',
      'Generate docs',
    ]);
  });

  it('keeps the default rows and their text names without a template', async () => {
    expect.hasAssertions();
    await open(false);
    expect(document.querySelector('.row')).toBeNull();
    expect(options()[2].querySelector('.ruby-option-label')?.textContent).toBe('Generate docs');
    expect(options()[2].hasAttribute('aria-label')).toBe(false);
    expect(options()[0].getAttribute('aria-label')).toBe('Release, Deploy');
  });

  it('shows skeleton rows instead of the template while loading', async () => {
    expect.hasAssertions();
    const { fixture, settle } = await open();
    fixture.componentInstance.loading.set(true);
    await settle();
    expect(options().length).toBeGreaterThan(0);
    expect(document.querySelector('.row')).toBeNull();
    expect(options().some((o) => o.hasAttribute('aria-label'))).toBe(false);
  });
});
