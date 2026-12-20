import { Dir } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyStepperImports } from './stepper';
import { fixtureHost } from '../../../fixture-host';
import { provideRubyDefaults } from '../../foundations/config/defaults';
import { RubyMotion } from '../../foundations/motion/motion';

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
  imports: [Dir, RubyStepperImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [dir]="direction()">
      <ruby-stepper controls="false">
        <ruby-step label="First" />
        <ruby-step label="Second" />
        <ruby-step label="Third" />
      </ruby-stepper>
    </section>
  `,
})
class Wizard {
  readonly direction = signal<'rtl' | 'ltr'>('ltr');
}

it('tracks live direction changes through the CDK Dir wrapper', () => {
  const fixture = TestBed.createComponent(Wizard);
  fixture.detectChanges();
  fixture.componentInstance.direction.set('rtl');
  fixture.detectChanges();
  const steps = fixtureHost(fixture).querySelectorAll<HTMLElement>('[role="tab"]');
  steps[0].focus();
  steps[0].dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowLeft', keyCode: 37, bubbles: true }),
  );
  expect(document.activeElement).toBe(steps[1]);
});

@Component({
  imports: [RubyStepperImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-stepper
      linear
      [(selectedIndex)]="index"
      (finish)="finished = finished + 1"
      (blocked)="blocked = $event"
    >
      <ruby-step
        label="Details"
        [stepControl]="first"
      />
      <ruby-step
        label="Confirm"
        [stepControl]="last"
      />
    </ruby-stepper>
  `,
})
class LinearWizard {
  readonly first = new FormControl('', Validators.required);
  readonly last = new FormControl('', Validators.required);
  readonly index = signal(0);
  finished = 0;
  blocked = -1;
}

it('writes back refused indices and blocks Finish on an invalid final step', async () => {
  vi.spyOn(TestBed.inject(RubyMotion), 'instant').mockReturnValue(true);
  const fixture = TestBed.createComponent(LinearWizard);
  const wizard = fixture.componentInstance;
  fixture.detectChanges();
  wizard.index.set(1);
  fixture.detectChanges();
  await fixture.whenStable();
  expect(wizard.index()).toBe(0);
  const next = fixtureHost(fixture).querySelector<HTMLButtonElement>('.ruby-steps-next')!;
  next.click();
  expect(wizard.blocked).toBe(0);
  expect(wizard.first.touched).toBe(true);
  wizard.first.setValue('valid');
  next.click();
  fixture.detectChanges();
  expect(wizard.index()).toBe(1);
  next.click();
  expect(wizard.finished).toBe(0);
  expect(wizard.last.touched).toBe(true);
  wizard.last.setValue('valid');
  next.click();
  expect(wizard.finished).toBe(1);
});

@Component({
  imports: [RubyStepperImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyDefaults({ stepper: { controls: false } })],
  template: `
    <ruby-stepper>
      <ruby-step label="Team">
        <ng-template
          rubyStepLabel
          let-label
          ><b>{{ label }} (3)</b></ng-template
        >
      </ruby-step>
      <ruby-step label="Billing" />
    </ruby-stepper>
  `,
})
class LabelledWizard {}

it('draws a rubyStepLabel template in the caption and keeps the groove name', () => {
  // jsdom has no Web Animations; at Instant the step change does not animate.
  vi.spyOn(TestBed.inject(RubyMotion), 'instant').mockReturnValue(true);
  const fixture = TestBed.createComponent(LabelledWizard);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const caption = host.querySelector('.ruby-steps-caption')!;
  expect(caption.querySelector('b')?.textContent).toBe('Team (3)');
  expect(caption.textContent.replace(/\s+/g, ' ').trim()).toBe('1 of 2 · Team (3)');
  expect(host.querySelector('[role="tab"]')?.getAttribute('aria-label')).toBe('Team');
  host.querySelectorAll<HTMLElement>('[role="tab"]')[1].click();
  fixture.detectChanges();
  expect(caption.textContent.replace(/\s+/g, ' ').trim()).toBe('2 of 2 · Billing');
});

it('reads controls from the nearest defaults', () => {
  const fixture = TestBed.createComponent(LabelledWizard);
  fixture.detectChanges();
  expect(fixtureHost(fixture).querySelector('.ruby-steps-foot')).toBeNull();
});
