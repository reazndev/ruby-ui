import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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

@Component({
  imports: [ReactiveFormsModule, RubyFormFieldImports, RubyFieldImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form">
      <ruby-form-field>
        <ruby-field
          ><input
            rubyInput
            formControlName="password"
        /></ruby-field>
      </ruby-form-field>
      <ruby-form-field>
        <ruby-field
          ><input
            rubyInput
            formControlName="confirm"
        /></ruby-field>
        <p
          rubyError="mismatch"
          id="mismatch"
          [rubyErrorOf]="form"
          >The passwords do not match.</p
        >
      </ruby-form-field>
    </form>
  `,
})
class GroupHost {
  readonly form = new FormGroup(
    { password: new FormControl(''), confirm: new FormControl('') },
    {
      validators: (group) =>
        group.get('password')?.value === group.get('confirm')?.value ? null : { mismatch: true },
    },
  );
}

it('shows a group error under a field once that field is used', () => {
  const fixture = TestBed.createComponent(GroupHost);
  const { form } = fixture.componentInstance;
  const root = fixtureHost(fixture);
  const message = () => {
    fixture.detectChanges();
    return root.querySelector('#mismatch')!;
  };
  const confirm = () => root.querySelectorAll('input')[1];

  form.controls.password.setValue('secret');
  form.controls.password.markAsTouched();
  expect(message().hasAttribute('data-shown')).toBe(false);

  form.controls.confirm.setValue('secre');
  form.controls.confirm.markAsDirty();
  expect(message().hasAttribute('data-shown')).toBe(true);
  expect(confirm().getAttribute('aria-describedby')?.split(' ')).toContain('mismatch');

  form.controls.confirm.setValue('secret');
  expect(message().hasAttribute('data-shown')).toBe(false);
  expect(confirm().getAttribute('aria-describedby')).toBeNull();
});
