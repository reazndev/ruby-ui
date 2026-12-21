import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NgpPopoverTrigger } from 'ng-primitives/popover';
import { describe, expect, it, vi } from 'vitest';

import { RubyModelPicker } from './model-picker';
import { fixtureHost } from '../../fixture-host';
import { compareValues, optionRows, type RubyPickOption } from '../pickers/option';
import { RubyOptionTemplate } from '../pickers/option-list';

interface Model {
  readonly id: string;
  readonly context: string;
}

@Component({
  imports: [RubyModelPicker, RubyOptionTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-model-picker
      [models]="models"
      [(model)]="model"
      [compareWith]="byId"
      [loading]="loading()"
      [efforts]="efforts()"
      [(effort)]="effort"
    >
      <ng-template
        [rubyOption]="models"
        let-option
        let-selected="selected"
      >
        <span class="row"
          >{{ option.label }} {{ option.value.context }}{{ selected ? ' *' : '' }}</span
        >
      </ng-template>
    </ruby-model-picker>
  `,
})
class Host {
  readonly models: ReadonlyArray<RubyPickOption<Model>> = [
    { value: { id: 'fast', context: '200K' }, label: 'Fast' },
    { value: { id: 'deep', context: '1M' }, label: 'Deep' },
  ];
  // A fresh object, as a server response gives: only compareWith ties it to the option.
  readonly model = signal<Model | null>({ id: 'deep', context: '1M' });
  readonly loading = signal(false);
  readonly efforts = signal<ReadonlyArray<RubyPickOption<string>>>([]);
  readonly effort = signal<string | null>('low');
  /** Every value compareWith saw that was not a model: skeleton rows must never reach it. */
  readonly strays: unknown[] = [];
  readonly byId = (a: Model, b: Model) => {
    this.strays.push(...[a, b].filter((v) => typeof v !== 'object'));
    return a.id === b.id;
  };
}

async function open() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const trigger = fixtureHost(fixture).querySelector<HTMLButtonElement>('.ruby-model-trigger')!;
  await fixture.debugElement
    .query(By.directive(NgpPopoverTrigger))
    .injector.get(NgpPopoverTrigger)
    .show();
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, trigger, app: fixture.componentInstance };
}

describe('RubyModelPicker', () => {
  it('names the picked model through compareWith', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const trigger = fixtureHost(fixture).querySelector('.ruby-model-trigger')!;
    expect(trigger.getAttribute('aria-label')).toContain('Deep');
  });

  it('draws each row with the rubyOption template', async () => {
    const { fixture } = await open();
    const rows = [...document.querySelectorAll('.ruby-model-panel .row')].map((r) =>
      r.textContent.trim(),
    );
    expect(rows).toEqual(['Fast 200K', 'Deep 1M *']);
    const options = [...document.querySelectorAll('.ruby-model-panel [role="option"]')];
    expect(options.map((o) => o.getAttribute('aria-label'))).toEqual(['Fast', 'Deep']);
    fixture.destroy();
  });

  it('stays open after a pick while there is an effort to set, and closes without one', async () => {
    expect.hasAssertions();
    const { fixture, trigger, app } = await open();
    const pick = async (index: number) => {
      document.querySelectorAll<HTMLElement>('.ruby-model-panel [role="option"]')[index].click();
      fixture.detectChanges();
      await fixture.whenStable();
    };
    app.efforts.set([{ value: 'low', label: 'Low' }]);
    fixture.detectChanges();
    await pick(0);
    expect(app.model()?.id).toBe('fast');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    app.efforts.set([]);
    fixture.detectChanges();
    await pick(1);
    expect(app.model()?.id).toBe('deep');
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'));
    fixture.destroy();
  });

  it('shows skeleton rows in the default look while loading', async () => {
    const { fixture, app } = await open();
    app.loading.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.querySelector('.ruby-model-panel .row')).toBeNull();
    expect(
      document.querySelector('.ruby-model-panel ruby-listbox')?.getAttribute('aria-busy'),
    ).toBe('true');
    expect(app.strays).toEqual([]);
    fixture.destroy();
  });
});

describe('compareValues', () => {
  it('keeps loading rows away from a typed compareWith', () => {
    const byId = (a: Model, b: Model) => a.id === b.id;
    const [first, second] = optionRows<Model>([], '', true);
    const real = { id: 'fast', context: '200K' };
    expect(compareValues(byId, first.value, real)).toBe(false);
    expect(compareValues(byId, real, first.value)).toBe(false);
    expect(compareValues(byId, first.value, first.value)).toBe(true);
    expect(compareValues(byId, first.value, second.value)).toBe(false);
    expect(compareValues(byId, real, { ...real })).toBe(true);
  });
});
