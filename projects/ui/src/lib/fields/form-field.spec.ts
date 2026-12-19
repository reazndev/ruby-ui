import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyFieldImports } from './field';
import { RubyFormFieldImports } from './form-field';
import { fixtureHost } from '../../fixture-host';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

@Component({
  imports: [ReactiveFormsModule, RubyFormFieldImports, RubyFieldImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-form-field>
      <ruby-field
        ><input
          rubyInput
          [formControl]="name"
      /></ruby-field>
      <p
        rubyDescription
        id="help"
        >Display name</p
      >
      <p
        rubyError="required"
        id="missing"
        >Enter a name.</p
      >
    </ruby-form-field>
  `,
})
class FormHost {
  readonly name = new FormControl('', Validators.required);
}

it('only describes a field with an error while its message is shown', () => {
  const fixture = TestBed.createComponent(FormHost);
  const name = fixture.componentInstance.name;
  const descriptions = () => {
    fixture.detectChanges();
    return fixtureHost(fixture)
      .querySelector('input')!
      .getAttribute('aria-describedby')
      ?.split(' ');
  };
  expect(descriptions()).toEqual(['help']);
  name.markAsTouched();
  expect(descriptions()).toContain('missing');
  name.reset('');
  expect(descriptions()).toEqual(['help']);
  name.markAsDirty();
  expect(descriptions()).toContain('missing');
  name.setValue('Ruby');
  expect(descriptions()).toEqual(['help']);
});
